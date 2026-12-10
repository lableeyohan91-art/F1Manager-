/**
 * D-300 — accueil par le directeur sportif en début de partie (porteur, 09/12 : « il vient nous voir, fenêtre avec sa tête, il nous
 * parle ; passer la présentation ou suivant ; il nous fait visiter les grands principes »). Fiche
 * `docs/systemes/fiche-accueil-directeur-sportif.md`. Interface seulement : la visite lit les données de la partie et change d'écran comme
 * le ferait un clic ; elle ne modifie rien.
 * D-303 (porteur, 10/12) : quand un baquet est à pourvoir, la visite commence par le choix du pilote, en tutoriel guidé : la case à
 * regarder est encadrée (marque `data-visite` sur l'écran) et certaines étapes attendent l'action demandée (changer de rapport, ouvrir une
 * fiche, envoyer l'offre) ; « Suivant » reste possible. À la première réponse d'un pilote, le directeur sportif revient avec une bulle.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { baquetAuJoueur, financesDe, placesLibres, plafond, positionPiece, TABLES, table, type Monde, type OffreMarche, type Personne } from '../../engine';
import { PIECES, TYPES_PIECES } from '../../engine/balance/monoplaces';
import { dateCourse } from './dates';
import { imagePortrait, PRENOMS_FEMININS } from './Portrait';
import { ecurieJoueur, meur, nom, nomCircuit, personne, prochainGP, type Partie } from './partie';
import type { Ecran, Navigation } from './Jeu';

/** Portraits dédiés au directeur sportif (images du porteur, 09/12, `public/images/personnages/`). */
const PORTRAITS_DEDIES: { h?: string; f?: string } = { h: 'ds-h', f: 'ds-f' };

interface Contexte {
  prenom: string; ecurie: string; ds: string; titre: string; objectif?: string;
  /** Team principal remplacé par le joueur (événement `joueur.prise_de_fonction`). */
  ancien?: string;
  pilotes: string[];
  piece?: { libelle: string; rang: number; nombre: number };
  gp?: { circuit: string; date: string };
  budget?: string; plafond: string;
  /** D-300 : baquet libéré à la prise de fonction (pilote parti avec l'ancien team principal), à pourvoir par le joueur. */
  baquet?: { parti?: string; retraite?: boolean; coequipier?: string; annee: number; profils: string[]; offre?: string };
}

/** D-303 : ce que l'étape attend du joueur, relu régulièrement ; l'étape suivante vient seule quand c'est fait. */
type Attente = 'onglet' | 'fiche' | 'offre';

interface Etape {
  /** Écran ouvert par l'étape (sans écran : on reste où l'on est, par exemple sur la fiche ouverte par le joueur). */
  ecran?: Ecran;
  texte: (c: Contexte) => string;
  /** Étape montrée seulement si la condition est vraie. */
  si?: (c: Contexte) => boolean;
  /** D-303 : case encadrée (valeur de la marque `data-visite`). */
  cible?: string;
  attendre?: Attente;
  /** D-303 : si aucune fiche n'est ouverte (le joueur a cliqué « Suivant »), la visite ouvre celle du premier profil étudié. */
  ficheParDefaut?: boolean;
  /** D-306 : étape qui montre le rapport (dans sa fenêtre) : si aucun n'est ouvert, la visite ouvre celui du premier profil. */
  rapportParDefaut?: boolean;
  /**
   * D-308 (porteur, 10/12 : « trop tôt pour avoir toute l'interface du jeu ; juste une image, et Suivant nous emmène au marché ») :
   * étape d'arrivée montrée sur une image plein écran aux couleurs du jeu, sans l'interface derrière (chemin dans `public/images/`).
   */
  scene?: string;
  /**
   * D-305 (porteur, 10/12 : « ça va trop vite, laisse-nous choisir le pilote et après on passe au bureau ») : la visite se met en pause,
   * réduite à un bandeau discret ; le joueur choisit son pilote à son rythme, puis demande la suite (une offre doit être partie).
   */
  pause?: boolean;
}

const avecBaquet = (c: Contexte) => !!c.baquet;
const sansBaquet = (c: Contexte) => !c.baquet;

/**
 * Les étapes de la visite (texte validé par le porteur le 09/12, D-300). D-303 (10/12) : avec un baquet à pourvoir, le choix du pilote
 * vient d'abord, guidé case par case, puis la visite des autres écrans ; sans baquet, la visite d'origine.
 */
export const ETAPES_VISITE: Etape[] = [
  // Porteur (09/12) : « ajoute du narratif : l'ancien team principal nous a quittés… ». Raison neutre, celle du moteur (le conseil met
  // fin à son contrat), et sans le nommer : le personnage peut être inspiré d'une personne réelle, à qui l'on ne prête pas un renvoi
  // inventé.
  { ecran: 'tableau', scene: 'moments/moments-07', texte: (c) => `Salut ${c.prenom}, bienvenue chez ${c.ecurie} ! Moi, c'est ${c.ds}, ${c.titre} : le dimanche, je serai à côté de toi au muret. ${c.ancien ? `Tu arrives en pleine tempête : le conseil vient de remercier ton prédécesseur, et c'est à toi qu'il confie les clés.` : `Le propriétaire t'a confié les clés.`} Je te fais le tour du propriétaire ?` },
  // --- D-303 : le choix du pilote, guidé.
  { si: avecBaquet, scene: 'moments/moments-05', texte: (c) => `Côté pilotes, il y a urgence : ${!c.baquet!.parti ? 'un baquet est vide' : `le contrat de ${c.baquet!.parti} était lié à la présence de ton prédécesseur : il est parti avec lui${c.baquet!.retraite ? ' et en a profité pour raccrocher le casque' : ', pour de bon'}`}. ${c.baquet!.coequipier ? `Il nous reste ${c.baquet!.coequipier}. ` : ''}La première chose à faire, c'est donc de choisir ton pilote.` },
  { ecran: 'marche', si: avecBaquet, cible: 'rapports', texte: (c) => `L'équipe de recrutement t'a préparé des rapports sur ${c.baquet!.profils.length > 1 ? `${c.baquet!.profils.length} pilotes` : 'un pilote'}, étudiés à fond. Chacun a sa lettre de recommandation, de A (on fonce) à D (bof).` },
  { ecran: 'marche', si: (c) => (c.baquet?.profils.length ?? 0) > 1, cible: 'rapports-onglets', attendre: 'onglet', texte: () => `Chaque ligne est un pilote, avec sa lettre. Clique sur un nom : son rapport complet s'ouvre dans une fenêtre.` },
  { ecran: 'marche', si: avecBaquet, cible: 'rapport', rapportParDefaut: true, texte: () => `Comment lire un rapport : le niveau d'aujourd'hui, le potentiel (avec sa marge : on n'est jamais sûr à 100 %), les + et les −, et à droite la comparaison avec nos pilotes. Les flèches en haut passent d'un pilote à l'autre. Regarde aussi la situation : libre tout de suite, ou sous contrat ailleurs (il faudra payer son écurie).` },
  { ecran: 'marche', si: avecBaquet, cible: 'faire-offre', rapportParDefaut: true, attendre: 'fiche', texte: () => `Un profil te plaît ? Clique sur « Faire une offre » : ça ouvre sa fiche.` },
  { si: avecBaquet, cible: 'fiche', ficheParDefaut: true, texte: () => `Sa fiche : son niveau sur 20, le potentiel estimé par nos ingénieurs, sa situation et sa valeur sur le marché, c'est-à-dire à peu près le salaire qu'il attend.` },
  { si: avecBaquet, cible: 'formulaire-offre', ficheParDefaut: true, texte: () => `Ton offre : le salaire par an et la durée du contrat. Il compare ton offre à ce qu'il vaut : trop bas, il refuse ou fait une contre-proposition. Promettre le statut de n°1 peut le convaincre, mais il faudra tenir parole.` },
  { si: avecBaquet, cible: 'envoyer-offre', ficheParDefaut: true, attendre: 'offre', texte: () => `Quand tu es prêt, envoie l'offre. La réponse viendra dans les semaines qui suivent.` },
  { ecran: 'marche', si: avecBaquet, cible: 'cibles', texte: (c) => `${c.baquet!.offre ? `Offre envoyée à ${c.baquet!.offre}. ` : ''}Tu as quelqu'un d'autre en tête ? Tous les pilotes sont dans cette liste : tu peux faire une offre à n'importe lequel, même en dehors de nos rapports.` },
  { si: avecBaquet, pause: true, texte: (c) => c.baquet!.offre ? `Prends ton temps : compare les rapports, fais d'autres offres si tu veux. Quand tu es prêt, je te montre ton bureau.` : `Prends ton temps pour choisir ton pilote : lis les rapports, ouvre les fiches, puis envoie ton offre. Ensuite, je te montre ton bureau.` },
  // --- La visite des écrans (D-300).
  { ecran: 'tableau', texte: (c) => `${c.objectif ? `Le propriétaire attend ${c.objectif} cette saison. ` : ''}Ici, c'est ton bureau. Tu y vois le prochain Grand Prix, notre classement et les décisions qui t'attendent. Le bouton « Continuer » fait avancer le temps de 7 jours (tu peux changer ça dans les Réglages) ; il s'arrête plus tôt si une pièce, une recherche ou une décision t'attend. Rien ne bouge tant que tu ne cliques pas.` },
  { ecran: 'equipe', si: sansBaquet, texte: (c) => `${c.pilotes.length >= 2 ? `Nos pilotes : ${c.pilotes[0]} et ${c.pilotes[1]}.` : 'Nos pilotes et tout le personnel sont ici.'} Tu suis leur moral, leurs contrats et toute l'équipe. Un pilote heureux va plus vite : pense à lui parler de temps en temps.` },
  { ecran: 'technique', texte: (c) => `La voiture. ${c.piece ? `Sur la grille, notre point faible, c'est ${c.piece.libelle} (${c.piece.rang}e sur ${c.piece.nombre}).` : 'Ici, tu vois où chaque pièce se situe face aux autres écuries.'} Tu lances ici les nouvelles pièces ; chaque projet coûte de l'argent et du temps à la soufflerie, alors choisis bien.` },
  { ecran: 'calendrier', texte: (c) => `${c.gp ? `Premier rendez-vous : le Grand Prix de ${c.gp.circuit}, ${c.gp.date}.` : 'Tous nos rendez-vous de la saison sont ici.'} Avant chaque course, tu choisis la stratégie. Pendant la course, tu peux tout piloter en direct, ou me laisser faire.` },
  { ecran: 'finances', texte: (c) => `Le nerf de la guerre : ${c.budget ? `${c.budget} de budget de développement cette année, sous un plafond de ${c.plafond}` : `un plafond de dépenses de ${c.plafond}`}. Les sponsors paient selon nos résultats. Si on dépense tout en janvier, on finira la saison avec une voiture de l'an dernier.` },
  { ecran: 'actualites', texte: () => `La presse, les agents et les sponsors t'écrivent ici. Certains messages attendent une réponse : si tu ne réponds pas, quelqu'un décide à ta place.` },
  { ecran: 'tableau', cible: 'continuer', texte: (c) => !c.baquet ? `Voilà, tu sais l'essentiel. Le reste, tu l'apprendras en roulant. Je suis au muret si tu as besoin de moi. Allez, on va leur montrer qui est ${c.ecurie} !`
    : c.baquet.offre ? `Voilà, tu sais l'essentiel. Ton offre à ${c.baquet.offre} est partie : appuie sur « Continuer », et je reviens te voir dès qu'il répond. Allez, on va leur montrer qui est ${c.ecurie} !`
    : `Voilà, tu sais l'essentiel. Il reste ta première tâche : décider qui sera notre pilote aux côtés de ${c.baquet.coequipier ?? 'notre titulaire'} en ${c.baquet.annee}. Le temps ne repartira pas tant qu'une offre n'est pas partie. Allez, on va leur montrer qui est ${c.ecurie} !` },
];

/** D-303 : offres du joueur pour le baquet à pourvoir (pilote titulaire de la saison du baquet), de la plus ancienne à la plus récente. */
export function offresBaquet(m: Monde): OffreMarche[] {
  const j = m.joueur, b = j?.baquet;
  if (!j || !b) return [];
  return (Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[])
    .filter((o) => o.ecurie === j.ecurie && o.decideur === j.personne && o.poste === 'pilote_titulaire' && o.debut === b.annee)
    .sort((a, z) => a.annee - z.annee || a.semaine - z.semaine || (a.id < z.id ? -1 : 1));
}

/** Le guide : directeur sportif en poste, sinon directeur technique (fiche § 4). */
export function guideVisite(m: Monde): Personne | undefined {
  const e = ecurieJoueur(m);
  if (!e) return undefined;
  const equipe = Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[];
  const au = (poste: string) => equipe.find((p) => p.ecurie === e.id && p.statut === 'actif' && p.poste === poste);
  return au('directeur_sportif') ?? au('directeur_technique');
}

/** Nom du pilote de la dernière offre envoyée pour le baquet (D-303). */
function dernierOffre(m: Monde): string | undefined {
  const o = offresBaquet(m).at(-1);
  return o ? nom(personne(m, o.personne)) : undefined;
}

/** Article devant le nom de la pièce (« l'aileron avant », « les pontons »). */
const ARTICLE_PIECE: Record<string, string> = { chassis: 'le ', aileron_avant: "l'", aileron_arriere: "l'", pontons: 'les ', fond_plat: 'le ', suspensions: 'les ' };

export function contexteVisite(m: Monde): Contexte {
  const e = ecurieJoueur(m)!;
  const j = m.joueur ? personne(m, m.joueur.personne) : undefined;
  const g = guideVisite(m);
  const fi = financesDe(m, e.id);
  const obj = fi?.objectifProprietaire?.annee === m.date.annee ? fi.objectifProprietaire : undefined;
  const equipe = Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[];
  const pilotes = equipe.filter((p) => p.ecurie === e.id && p.statut === 'actif' && p.poste === 'pilote_titulaire').map((p) => nom(p));
  let piece: Contexte['piece'];
  for (const t of TYPES_PIECES) {
    const pos = positionPiece(m, e.id, t);
    if (pos && (!piece || pos.rang > piece.rang)) piece = { libelle: ARTICLE_PIECE[t] + PIECES[t].libelle.toLowerCase(), rang: pos.rang, nombre: pos.nombre };
  }
  const gp = prochainGP(m);
  const arrivee = Object.values(m.evenements).find((x) => x.type === 'joueur.prise_de_fonction' && x.acteurs.some((a) => a.id === j?.id));
  const idAncien = arrivee?.acteurs.find((a) => a.role === 'remplace')?.id;
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  return {
    prenom: j?.prenom ?? 'patron', ecurie: e.nom, ds: g ? nom(g) : 'ton équipe',
    titre: g?.poste === 'directeur_technique' ? (femme ? 'ta directrice technique' : 'ton directeur technique') : femme ? 'ta directrice sportive' : 'ton directeur sportif',
    ancien: idAncien ? nom(personne(m, idAncien)) : undefined,
    objectif: obj ? (obj.place === 1 ? 'le titre' : `une ${obj.place}e place ou mieux au championnat`) : undefined,
    pilotes, piece,
    gp: gp ? { circuit: nomCircuit(m, gp.circuit), date: `le ${dateCourse({ annee: gp.saison, semaine: gp.semaine })}` } : undefined,
    budget: fi && fi.budget.developpementMEUR > 0 ? meur(fi.budget.developpementMEUR) : undefined, plafond: meur(plafond(m)),
    ...(m.joueur?.baquet && baquetAuJoueur(m, e.id) && placesLibres(m, e.id, 'pilote_titulaire', m.date.annee) > 0
      ? { baquet: { annee: m.joueur.baquet.annee, profils: m.joueur.baquet.liste.filter((id) => !!personne(m, id) && personne(m, id)!.statut !== 'retraite'), ...(dernierOffre(m) ? { offre: dernierOffre(m) } : {}), ...(m.joueur.baquet.parti ? { parti: nom(personne(m, m.joueur.baquet.parti)), retraite: personne(m, m.joueur.baquet.parti)?.statut === 'retraite' } : {}), ...(pilotes[0] ? { coequipier: pilotes[0] } : {}) } } : {}),
  };
}

export function Visite({ partie, nav, fermer }: { partie: Partie; nav: Navigation; fermer: () => void }) {
  const [i, setI] = useState(0);
  const m = partie.monde;
  const ctx = contexteVisite(m);
  // D-303 : la liste des étapes est fixée à l'ouverture (l'offre envoyée en cours de visite ne doit pas décaler la numérotation).
  const [etapes] = useState(() => ETAPES_VISITE.filter((x) => !x.si || x.si(ctx)));
  const etape = etapes[Math.min(i, etapes.length - 1)]!;
  const derniere = i >= etapes.length - 1;
  const suivant = () => setI((k) => Math.min(k + 1, etapes.length - 1));
  // Changement d'écran ; sur les étapes de la fiche, ouverture de celle du premier profil étudié si le joueur n'en a ouvert aucune.
  useEffect(() => {
    if (etape.ecran) nav.aller(etape.ecran);
    else if (etape.ficheParDefaut && !document.querySelector('[data-visite="fiche"]') && ctx.baquet?.profils[0]) nav.ouvrirPersonne(ctx.baquet.profils[0]);
  }, [i]);
  // D-303 : case encadrée et action attendue, relues régulièrement (l'écran peut changer après un clic du joueur). Le cadre est dessiné
  // par-dessus la page, à la position de la case (un contour posé sur la case elle-même était coupé par les colonnes qui défilent).
  const fait = useRef(false);
  const [cadre, setCadre] = useState<Cadre | null>(null);
  useEffect(() => {
    fait.current = false;
    let marque: Element | null = null, defile = false, ongletDepart: string | null = null, dernier = '', rapportOuvert = false;
    const offresDepart = offresBaquet(partie.monde).length;
    const placer = () => {
      const c = marque ? cadreVisible(marque) : null;
      const k = c ? `${c.top}|${c.left}|${c.width}|${c.height}` : '';
      if (k !== dernier) { dernier = k; setCadre(c); }
    };
    const tic = () => {
      if (etape.rapportParDefaut && !rapportOuvert && !document.querySelector('[data-visite="rapport"]')) {
        const ligne = document.querySelector<HTMLButtonElement>('[data-visite="rapports-onglets"] button');
        if (ligne) { ligne.click(); rapportOuvert = true; }
      }
      const el = etape.cible ? document.querySelector(`[data-visite="${etape.cible}"]`) : null;
      if (el !== marque) { marque?.classList.remove('visite-cible'); marque = el; defile = false; el?.classList.add('visite-cible'); }
      if (el && !defile) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); defile = true; }
      placer();
      if (fait.current || !etape.attendre) return;
      let ok = false;
      if (etape.attendre === 'onglet') {
        const vu = document.querySelector('[data-visite="rapports-onglets"]')?.getAttribute('data-vu') ?? null;
        if (ongletDepart === null) ongletDepart = vu; else ok = !!vu && vu !== ongletDepart;
      } else if (etape.attendre === 'fiche') ok = !!document.querySelector('[data-visite="formulaire-offre"]');
      else ok = offresBaquet(partie.monde).length > offresDepart;
      if (ok) { fait.current = true; suivant(); }
    };
    tic();
    const t = setInterval(tic, 250);
    window.addEventListener('scroll', placer, true); window.addEventListener('resize', placer);
    return () => { clearInterval(t); window.removeEventListener('scroll', placer, true); window.removeEventListener('resize', placer); marque?.classList.remove('visite-cible'); setCadre(null); };
  }, [i]);
  // D-305 : pause pendant le choix du pilote ; la suite n'est possible qu'une fois une offre partie (le temps ne peut pas avancer avant).
  const [aOffre, setAOffre] = useState(() => offresBaquet(m).length > 0);
  useEffect(() => {
    if (!etape.pause) return;
    const t = setInterval(() => setAOffre(offresBaquet(partie.monde).length > 0), 400);
    return () => clearInterval(t);
  }, [i]);
  if (etape.pause) return <Pause partie={partie} texte={etape.texte({ ...ctx, ...(ctx.baquet && aOffre && !ctx.baquet.offre ? { baquet: { ...ctx.baquet, offre: dernierOffre(m) } } : {}) })} pret={aOffre} suite={suivant} retour={() => setI(i - 1)} fermer={fermer} />;
  return <Tuile partie={partie} etape={`${i + 1} / ${etapes.length}`} texte={etape.texte(ctx)} cle={i} cadre={cadre} scene={etape.scene}>
    {!derniere && <button class="btn" onClick={fermer}>{i === 0 ? 'Passer la présentation' : 'Passer'}</button>}
    <span class="actions">
      {i > 0 && <button class="btn" onClick={() => setI(i - 1)}>‹ Précédent</button>}
      <button class="btn principal" onClick={() => (derniere ? fermer() : suivant())}>{derniere ? "C'est parti ›" : 'Suivant ›'}</button>
    </span>
  </Tuile>;
}

/** D-305 : bandeau de pause (visage, phrase, « Montre-moi le bureau »), en bas à droite, sans cacher l'écran. */
function Pause({ partie, texte, pret, suite, retour, fermer }: { partie: Partie; texte: string; pret: boolean; suite: () => void; retour: () => void; fermer: () => void }) {
  const g = guideVisite(partie.monde);
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  const dedie = femme ? PORTRAITS_DEDIES.f : PORTRAITS_DEDIES.h;
  const img = dedie ? `${import.meta.env.BASE_URL}images/personnages/${dedie}.webp` : g ? imagePortrait(g) : null;
  return (
    <div class="visite-pause" role="status" aria-label="Le directeur sportif attend">
      <div class="visite-pause-visage">{img ? <img src={img} alt="" /> : <span aria-hidden="true">👤</span>}</div>
      <div class="visite-pause-corps">
        <p class="petit">{texte}</p>
        <div class="visite-pause-actions">
          <button class="btn" onClick={retour} title="Revoir l'explication précédente">‹</button>
          <button class="btn" onClick={fermer}>Passer la visite</button>
          <button class="btn principal" disabled={!pret} onClick={suite} title={pret ? '' : 'Envoie d’abord une offre à un pilote'}>{pret ? 'Montre-moi le bureau ›' : 'Offre à envoyer…'}</button>
        </div>
      </div>
    </div>
  );
}

/** Position à l'écran du cadre de la case encadrée (px). */
interface Cadre { top: number; left: number; width: number; height: number }

/** Partie visible de la case : entre le haut de l'écran et la tuile du directeur sportif ; rien si elle est hors de vue. */
function cadreVisible(el: Element): Cadre | null {
  const r = el.getBoundingClientRect(), marge = 4;
  const bas = Math.min(window.innerHeight, (document.querySelector('.visite-tuile')?.getBoundingClientRect().top ?? window.innerHeight) - 8);
  const top = Math.max(r.top - marge, 0), fin = Math.min(r.bottom + marge, bas);
  const left = Math.max(r.left - marge, 0), droite = Math.min(r.right + marge, window.innerWidth);
  if (fin - top < 12 || droite - left < 12 || r.width === 0) return null;
  return { top: Math.round(top), left: Math.round(left), width: Math.round(droite - left), height: Math.round(fin - top) };
}

/** La tuile du directeur sportif (visage, nom, texte, boutons), commune à la visite et à la bulle de réponse (D-303). */
function Tuile({ partie, etape, texte, cle, cadre, scene, children }: { partie: Partie; etape?: string; texte: string; cle: number | string; cadre?: Cadre | null; scene?: string; children: ComponentChildren }) {
  const g = guideVisite(partie.monde);
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  const dedie = femme ? PORTRAITS_DEDIES.f : PORTRAITS_DEDIES.h;
  const img = dedie ? `${import.meta.env.BASE_URL}images/personnages/${dedie}.webp` : g ? imagePortrait(g) : null;
  return (
    <>
    {scene && <div class="visite-scene" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/${scene}.webp)` }} aria-hidden="true" />}
    {cadre && <div class="visite-cadre" style={{ top: `${cadre.top}px`, left: `${cadre.left}px`, width: `${cadre.width}px`, height: `${cadre.height}px` }} aria-hidden="true" />}
    <div class="visite" role="dialog" aria-label="Le directeur sportif vous parle">
      <div class="visite-tuile">
        <div class="visite-visage">{img ? <img src={img} alt="" /> : <span aria-hidden="true">👤</span>}</div>
        <div class="visite-corps">
          <div class="visite-tete"><strong>{g ? nom(g) : 'Votre équipe'}</strong><span class="muted petit">{g?.poste === 'directeur_technique' ? (femme ? 'Directrice technique' : 'Directeur technique') : femme ? 'Directrice sportive' : 'Directeur sportif'}{etape ? ` · ${etape}` : ''}</span></div>
          <p key={cle} class="visite-texte">{texte}</p>
          <div class="visite-actions">{children}</div>
        </div>
      </div>
    </div>
    </>
  );
}

/**
 * D-303 (porteur, 10/12 : « oui, une bulle ») : à la première réponse d'un pilote à une offre pour le baquet à pourvoir, le directeur
 * sportif revient avec une bulle. Une seule fois : la première offre qui a reçu une réponse (acceptée, refusée, contre-proposition ou
 * expirée). Texte selon la réponse.
 */
export function reponseBaquet(m: Monde): { offre: OffreMarche; texte: string } | null {
  const o = offresBaquet(m).find((x) => x.statut !== 'en_attente' && x.statut !== 'retiree');
  if (!o) return null;
  const p = nom(personne(m, o.personne));
  const texte = o.statut === 'acceptee' ? `Bonne nouvelle : ${p} a dit oui ! Le contrat est signé, il sera notre pilote en ${o.debut}. Pense à lui donner un ingénieur de piste dans l'écran Équipe.`
    : o.statut === 'contre_offre' ? `${p} a répondu par une contre-proposition${o.salaireDemande ? ` : il demande ${o.salaireDemande} M€ par an` : ''}. Va voir sa fiche dans le Marché : tu peux lui refaire une offre à ce prix, négocier autre chose, ou essayer un autre pilote.`
    : o.statut === 'expiree' ? `${p} n'a jamais répondu : l'offre a expiré. Pas grave, retourne au Marché : les autres rapports t'attendent, ou fais une offre à quelqu'un d'autre.`
    : `${p} a dit non. Ça arrive, même aux meilleurs. Retourne au Marché : tu peux lui faire une meilleure offre (salaire plus haut, contrat plus long, statut de n°1) ou essayer un autre profil.`;
  return { offre: o, texte };
}

/** Bulle de réponse (D-303) : affichée une fois par partie et par offre (mémoire propre à l'appareil, sauvegarde inchangée). */
export function BulleReponse({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const r = reponseBaquet(m);
  const cle = r ? `apex.bulleBaquet.${m.graine}.${r.offre.id}` : '';
  const [fermee, setFermee] = useState<string | null>(null);
  if (!r || fermee === cle) return null;
  try { if (localStorage.getItem(cle)) return null; } catch { /* stockage indisponible : la bulle reste affichable */ }
  const fermer = () => { try { localStorage.setItem(cle, '1'); } catch { /* rien */ } setFermee(cle); };
  return <Tuile partie={partie} texte={r.texte} cle={cle}>
    <span />
    <span class="actions">
      {r.offre.statut !== 'acceptee' && <button class="btn" onClick={() => { fermer(); nav.aller('marche'); }}>Aller au Marché</button>}
      <button class="btn principal" onClick={fermer}>Compris ›</button>
    </span>
  </Tuile>;
}
