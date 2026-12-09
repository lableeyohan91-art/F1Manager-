/**
 * D-300 — accueil par le directeur sportif en début de partie (porteur, 09/12 : « il vient nous voir, fenêtre avec sa tête, il nous
 * parle ; passer la présentation ou suivant ; il nous fait visiter les grands principes »). Fiche
 * `docs/systemes/fiche-accueil-directeur-sportif.md`. Interface seulement : la visite lit les données de la partie et change d'écran comme
 * le ferait un clic ; elle ne modifie rien.
 */
import { useEffect, useState } from 'preact/hooks';
import { baquetAuJoueur, financesDe, placesLibres, plafond, positionPiece, type Monde, type Personne } from '../../engine';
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
  baquet?: { parti?: string; retraite?: boolean; coequipier?: string; annee: number };
}

interface Etape { ecran: Ecran; texte: (c: Contexte) => string; /** Étape montrée seulement si la condition est vraie. */ si?: (c: Contexte) => boolean }

/** Les étapes de la visite (texte validé par le porteur le 09/12, D-300) ; l'étape du marché n'apparaît que si un baquet est à pourvoir. */
export const ETAPES_VISITE: Etape[] = [
  // Porteur (09/12) : « ajoute du narratif : l'ancien team principal nous a quittés… ». Raison neutre, celle du moteur (le conseil met
  // fin à son contrat), et sans le nommer : le personnage peut être inspiré d'une personne réelle, à qui l'on ne prête pas un renvoi
  // inventé.
  { ecran: 'tableau', texte: (c) => `Salut ${c.prenom}, bienvenue chez ${c.ecurie} ! Moi, c'est ${c.ds}, ${c.titre} : le dimanche, je serai à côté de toi au muret. ${c.ancien ? `Tu arrives en pleine tempête : le conseil vient de remercier ton prédécesseur, et c'est à toi qu'il confie les clés.` : `Le propriétaire t'a confié les clés.`} Je te fais le tour du propriétaire ?` },
  { ecran: 'tableau', texte: (c) => `${c.objectif ? `Le propriétaire attend ${c.objectif} cette saison. ` : ''}Ici, c'est ton bureau. Tu y vois le prochain Grand Prix, notre classement et les décisions qui t'attendent. Le bouton « Continuer » fait avancer le temps de 7 jours (tu peux changer ça dans les Réglages) ; il s'arrête plus tôt si une pièce, une recherche ou une décision t'attend. Rien ne bouge tant que tu ne cliques pas.` },
  { ecran: 'equipe', texte: (c) => `${c.baquet ? `Côté pilotes, il y a urgence : ${!c.baquet.parti ? 'un baquet est vide' : `le contrat de ${c.baquet.parti} était lié à la présence de ton prédécesseur : il est parti avec lui${c.baquet.retraite ? ' et en a profité pour raccrocher le casque' : ', pour de bon'}`}. ${c.baquet.coequipier ? `Il nous reste ${c.baquet.coequipier}.` : ''}` : c.pilotes.length >= 2 ? `Nos pilotes : ${c.pilotes[0]} et ${c.pilotes[1]}.` : 'Nos pilotes et tout le personnel sont ici.'} Tu suis leur moral, leurs contrats et toute l'équipe. Un pilote heureux va plus vite : pense à lui parler de temps en temps.` },
  { ecran: 'technique', texte: (c) => `La voiture. ${c.piece ? `Sur la grille, notre point faible, c'est ${c.piece.libelle} (${c.piece.rang}e sur ${c.piece.nombre}).` : 'Ici, tu vois où chaque pièce se situe face aux autres écuries.'} Tu lances ici les nouvelles pièces ; chaque projet coûte de l'argent et du temps à la soufflerie, alors choisis bien.` },
  { ecran: 'calendrier', texte: (c) => `${c.gp ? `Premier rendez-vous : le Grand Prix de ${c.gp.circuit}, ${c.gp.date}.` : 'Tous nos rendez-vous de la saison sont ici.'} Avant chaque course, tu choisis la stratégie. Pendant la course, tu peux tout piloter en direct, ou me laisser faire.` },
  { ecran: 'finances', texte: (c) => `Le nerf de la guerre : ${c.budget ? `${c.budget} de budget de développement cette année, sous un plafond de ${c.plafond}` : `un plafond de dépenses de ${c.plafond}`}. Les sponsors paient selon nos résultats. Si on dépense tout en janvier, on finira la saison avec une voiture de l'an dernier.` },
  { ecran: 'actualites', texte: () => `La presse, les agents et les sponsors t'écrivent ici. Certains messages attendent une réponse : si tu ne réponds pas, quelqu'un décide à ta place.` },
  { ecran: 'marche', si: (c) => !!c.baquet, texte: (c) => `Le marché des transferts. On a déjà étudié certains profils pour remplacer ${c.baquet?.parti ?? 'notre pilote'} : nos rapports sont en haut de l'écran, avec les notes et mes conseils, les + et les −. Tu peux aussi contacter quelqu'un d'autre si tu as d'autres idées.` },
  { ecran: 'tableau', texte: (c) => c.baquet ? `Voilà, tu sais l'essentiel. Ta première tâche, c'est aujourd'hui, dès ton premier jour : décider qui sera notre pilote aux côtés de ${c.baquet.coequipier ?? 'notre titulaire'} en ${c.baquet.annee}. Le temps ne repartira pas tant qu'une offre n'est pas partie. Je suis au muret si tu as besoin de moi. Allez, on va leur montrer qui est ${c.ecurie} !` : `Voilà, tu sais l'essentiel. Le reste, tu l'apprendras en roulant. Je suis au muret si tu as besoin de moi. Allez, on va leur montrer qui est ${c.ecurie} !` },
];

/** Le guide : directeur sportif en poste, sinon directeur technique (fiche § 4). */
export function guideVisite(m: Monde): Personne | undefined {
  const e = ecurieJoueur(m);
  if (!e) return undefined;
  const equipe = Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[];
  const au = (poste: string) => equipe.find((p) => p.ecurie === e.id && p.statut === 'actif' && p.poste === poste);
  return au('directeur_sportif') ?? au('directeur_technique');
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
      ? { baquet: { annee: m.joueur.baquet.annee, ...(m.joueur.baquet.parti ? { parti: nom(personne(m, m.joueur.baquet.parti)), retraite: personne(m, m.joueur.baquet.parti)?.statut === 'retraite' } : {}), ...(pilotes[0] ? { coequipier: pilotes[0] } : {}) } } : {}),
  };
}

export function Visite({ partie, nav, fermer }: { partie: Partie; nav: Navigation; fermer: () => void }) {
  const [i, setI] = useState(0);
  const m = partie.monde;
  const ctx = contexteVisite(m);
  const etapes = ETAPES_VISITE.filter((x) => !x.si || x.si(ctx));
  const etape = etapes[Math.min(i, etapes.length - 1)]!;
  useEffect(() => { nav.aller(etape.ecran); }, [i]);
  const g = guideVisite(m);
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  const dedie = femme ? PORTRAITS_DEDIES.f : PORTRAITS_DEDIES.h;
  const img = dedie ? `${import.meta.env.BASE_URL}images/personnages/${dedie}.webp` : g ? imagePortrait(g) : null;
  const derniere = i >= etapes.length - 1;
  return (
    <div class="visite" role="dialog" aria-label="Présentation de l'écurie par le directeur sportif">
      <div class="visite-tuile">
        <div class="visite-visage">{img ? <img src={img} alt="" /> : <span aria-hidden="true">👤</span>}</div>
        <div class="visite-corps">
          <div class="visite-tete"><strong>{g ? nom(g) : 'Votre équipe'}</strong><span class="muted petit">{g?.poste === 'directeur_technique' ? (femme ? 'Directrice technique' : 'Directeur technique') : femme ? 'Directrice sportive' : 'Directeur sportif'} · {i + 1} / {etapes.length}</span></div>
          <p key={i} class="visite-texte">{etape.texte(ctx)}</p>
          <div class="visite-actions">
            {!derniere && <button class="btn" onClick={fermer}>{i === 0 ? 'Passer la présentation' : 'Passer'}</button>}
            <span class="actions">
              {i > 0 && <button class="btn" onClick={() => setI(i - 1)}>‹ Précédent</button>}
              <button class="btn principal" onClick={() => (derniere ? fermer() : setI(i + 1))}>{derniere ? "C'est parti ›" : 'Suivant ›'}</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
