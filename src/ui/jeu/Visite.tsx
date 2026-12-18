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
import { baquetAuJoueur, estDelegue, fabrications, financesDe, planPresident, projets, rangSemaine, placesLibres, plafond, positionPiece, TABLES, table, type Monde, type OffreMarche, type Personne } from '../../engine';
import { FABRICATION, PIECES, TYPES_PIECES } from '../../engine/balance/monoplaces';
import { dateCourse } from './dates';
import { imagePortrait, PRENOMS_FEMININS } from './Portrait';
import { commander, ecurieJoueur, meur, nom, nomCircuit, personne, prochainGP, type Partie } from './partie';
import type { Ecran, Navigation } from './Jeu';

/** Portraits dédiés au directeur sportif (images du porteur, 09/12, `public/images/personnages/`). */
const PORTRAITS_DEDIES: { h?: string; f?: string } = { h: 'ds-h', f: 'ds-f' };

interface Contexte {
  prenom: string; ecurie: string; ds: string; titre: string; objectif?: string;
  /** Team principal remplacé par le joueur (événement `joueur.prise_de_fonction`). */
  ancien?: string;
  pilotes: string[];
  piece?: { type: string; libelle: string; rang: number; nombre: number; aero: boolean };
  gp?: { circuit: string; date: string };
  budget?: string; plafond: string;
  /** D-300 : baquet libéré à la prise de fonction (pilote parti avec l'ancien team principal), à pourvoir par le joueur. */
  /** D-313 : directeur technique (nom, titre), développement délégué, durée estimée du dernier projet lancé (semaines). */
  dt: string; dtTitre: string; delegue: boolean; projetSemaines?: number;
  /** D-314 : paliers du plan du président (fin de saison, place). */
  plan?: { annee: number; place: number }[];
  /** D-331 : `statut` : où en est la dernière offre (l'agent répond tout de suite, sauf offres concurrentes ou accord d'employeur). */
  baquet?: { parti?: string; retraite?: boolean; coequipier?: string; annee: number; profils: string[]; offre?: string; statut?: OffreMarche['statut'] };
}

/** D-303 : ce que l'étape attend du joueur, relu régulièrement ; l'étape suivante vient seule quand c'est fait. */
type Attente = 'onglet' | 'fiche' | 'offre' | 'semaine' | 'fabrication' | 'projet';

interface Etape {
  /** Écran ouvert par l'étape (sans écran : on reste où l'on est, par exemple sur la fiche ouverte par le joueur). */
  ecran?: Ecran;
  texte: (c: Contexte) => string;
  /** Étape montrée seulement si la condition est vraie. */
  si?: (c: Contexte) => boolean;
  /** D-303 : case encadrée (valeur de la marque `data-visite`). */
  cible?: string;
  /** Porteur (15/12) : seule la case encadrée (en rouge) et le bandeau restent cliquables ; le reste de l'écran est bloqué. */
  bloquer?: boolean;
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
  /**
   * D-312 : étape montrée dans le bandeau discret de la pause (le joueur garde la main) ; elle passe seule à la suivante quand l'action
   * attendue est faite (`attendre`).
   */
  discret?: boolean;
  /** D-313 : c'est le directeur technique qui parle (sinon le directeur sportif). */
  dt?: boolean;
  /** D-314 : c'est le président du groupe propriétaire qui parle. */
  president?: boolean;
  /** D-313 : boutons de réponse à la place de « Suivant » ('delegation' : qui pilote le développement). */
  choix?: 'delegation';
  /** D-313 : étape passée si la condition est vraie au moment où elle arrive (la liste, elle, est fixée à l'ouverture). */
  sauter?: (c: Contexte) => boolean;
  /** D-313 : cases cliquées par la visite, dans l'ordre, à l'arrivée sur l'étape (comme le ferait le joueur : onglet, pièce). */
  clics?: (c: Contexte) => string[];
  /** D-313 : bandeau discret avec un bouton pour passer à la suite (étape sans action attendue). */
  bouton?: string;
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
  { si: avecBaquet, scene: 'moments/moments-07', texte: (c) => `Côté pilotes, il y a urgence : ${!c.baquet!.parti ? 'un baquet est vide' : `le contrat de ${c.baquet!.parti} était lié à la présence de ton prédécesseur : il est parti avec lui${c.baquet!.retraite ? ' et en a profité pour raccrocher le casque' : ', pour de bon'}`}. ${c.baquet!.coequipier ? `Il nous reste ${c.baquet!.coequipier}. ` : ''}Première chose à faire : choisir ton pilote. L'équipe de recrutement a étudié à fond ${c.baquet!.profils.length > 1 ? `${c.baquet!.profils.length} pilotes` : 'un pilote'} pour toi : je t'emmène voir leurs rapports.` },
  // D-312 (porteur, 10/12 : « trop d'étapes ; 3 maximum avant de pouvoir cliquer ; laisser le joueur consulter les profils, puis
  // expliquer l'offre quand il clique sur Faire une offre, en synthétisant ») : après les deux images, le joueur a la main ; le directeur
  // sportif parle dans un bandeau discret, et l'explication suivante ne vient que quand le joueur agit.
  { ecran: 'marche', si: avecBaquet, cible: 'rapports', discret: true, attendre: 'fiche', texte: () => `Voici les rapports. Clique sur un nom pour lire le sien ; les flèches passent d'un pilote à l'autre. Un profil te plaît ? « Faire une offre ».` },
  { si: avecBaquet, cible: 'formulaire-offre', discret: true, attendre: 'offre', texte: () => `Ton offre se fait en étapes. D'abord son rôle : titulaire, et son statut (n°1, pas de hiérarchie, ou n°2). Puis le contrat : un salaire par an et une durée. Son agent te répond tout de suite : trop bas, il te dit combien il veut, mais chaque offre ratée use sa patience, et à bout de patience il rompt pour la saison. Promettre le n°1 aide, mais il faudra tenir parole. « Proposer les conditions » quand tu es prêt.` },
  { si: avecBaquet, pause: true, texte: (c) => !c.baquet!.offre ? `Prends ton temps pour choisir ton pilote : lis les rapports, puis envoie ton offre. Ensuite, clique sur « Suite ».`
    : c.baquet!.statut === 'acceptee' ? `Affaire conclue : ${c.baquet!.offre} a signé ! Quand tu es prêt, clique sur « Suite ».`
    // D-331 : l'agent a répondu tout de suite (demande, rupture), ou attend la semaine prochaine (autres offres en cours).
    : `${c.baquet!.statut === 'en_attente' ? `Offre envoyée à ${c.baquet!.offre} : il a d'autres offres, il répondra la semaine prochaine.` : c.baquet!.statut === 'refusee' ? `${c.baquet!.offre} a rompu la négociation : il ne reviendra pas cette saison.` : `Tu négocies avec ${c.baquet!.offre} : sa demande est dans sa fenêtre d'offre.`} Tu peux faire d'autres offres, même à un pilote absent de nos rapports : tous sont dans l'onglet « Base de données » du Marché. Quand tu es prêt, clique sur « Suite ».` },
  // Porteur (15/12) : avant de passer au directeur technique, le directeur sportif envoie le joueur le voir (avec ou sans baquet).
  { scene: 'moments/moments-07', texte: (c) => `Bon, il est temps que tu passes à l'usine. Va voir ${c.dt}, notre ${c.dtTitre} : ${c.dtTitre.startsWith('directrice') ? 'elle' : 'lui'} aussi doit te briefer sur notre fonctionnement.` },
  // --- D-313 (porteur, 10/12 : « le directeur sportif passe la main au directeur technique » ; « présenter au mieux les mécaniques
  // existantes » ; option A) : la visite des écrans du bureau est retirée ; le directeur technique demande d'abord qui pilote le
  // développement (délégation existante : sans réponse, il lance ses projets au premier « Continuer »), puis, la semaine passée (le budget
  // de l'année n'est fixé qu'après la première semaine), fabrication d'une réserve et premier développement.
  // Porteur (15/12 : « il devrait nous amener à l'usine où on a tous nos stocks, nous présenter le stock […] demande aux ingénieurs de
  // fabriquer plus de stock, puis accompagnement là-dedans ») : le directeur technique commence à l'atelier, par le stock réel (chaque
  // pièce montée sur les deux voitures, un seul exemplaire de rechange pour les deux) ; sans rechange, une pièce cassée est réparée en
  // urgence et la voiture perd de la performance (D-238). Puis la délégation, la semaine imposée, et la commande guidée case par case.
  { ecran: 'technique', dt: true, clics: () => ['tech-fabrication', 'fab-aileron_avant'], cible: 'fab-versions', texte: (c) => `Bonjour ${c.prenom}, moi c'est ${c.dt}, ${c.dtTitre}. Bienvenue à l'usine ! ${c.gp ? `Premier Grand Prix : ${c.gp.circuit}, ${c.gp.date}. ` : ''}Je commence par notre stock. La voiture est neuve : chaque pièce est montée sur les deux voitures, et on n'a qu'un seul exemplaire de rechange de chaque pièce, pour les deux voitures. Au premier accident, on remplace la pièce cassée ; au deuxième, plus rien en réserve : la pièce est rafistolée en urgence et la voiture perd en performance jusqu'à ce qu'une neuve sorte de l'atelier. Il va falloir demander à nos ingénieurs de fabriquer du stock.` },
  { ecran: 'technique', dt: true, choix: 'delegation', texte: () => `Avant ça, une question : le développement de la voiture (quelles pièces redessiner, quand, avec combien de soufflerie), tu le pilotes toi-même, ou tu me le laisses ? Tu pourras changer d'avis à tout moment.` },
  { dt: true, cible: 'continuer', discret: true, bloquer: true, attendre: 'semaine', texte: () => `Le budget de l'année est fixé après la première semaine : on ne peut rien commander avant. Clique sur « Continuer » : le temps avance d'une semaine, et on passe la commande.` },
  { ecran: 'technique', dt: true, clics: () => ['tech-fabrication', 'fab-aileron_avant'], cible: 'fab-quantite', discret: true, bouton: 'Suite ›', texte: () => `On commence par l'aileron avant : c'est la pièce qui casse le plus souvent. D'abord la quantité : avec 2, chaque voiture a un exemplaire de rechange en plus de notre réserve. C'est ce que je te conseille ; 3 ou 4 font plus de réserve, mais coûtent plus cher.` },
  { dt: true, cible: 'fab-approche', discret: true, bouton: 'Suite ›', texte: () => `Ensuite l'approche. « Normale » : ${FABRICATION.approches.normale.jours} jours par pièce, sans surcoût et avec peu de risque de pièce ratée ; on a le temps avant la première course. « Accélérée » et « Urgente » vont plus vite, mais coûtent plus cher, fatiguent l'atelier et ratent plus souvent : à garder pour les urgences.` },
  { dt: true, cible: 'fab-confirmer', discret: true, bloquer: true, attendre: 'fabrication', texte: () => `Tout est prêt : confirme la commande. Les autres pièces se commandent de la même façon, quand tu veux.` },
  { dt: true, sauter: (c) => c.delegue, clics: (c) => (c.piece ? ['tech-nouveau', 'porte-conception', `projet-${c.piece.type}`] : ['tech-nouveau', 'porte-conception']), cible: 'soufflerie', discret: true, attendre: 'projet', texte: (c) => `C'est commandé. Maintenant, le développement : nos ingénieurs redessinent une pièce, puis on la fabrique. ${c.piece ? `On est ${c.piece.rang}e sur ${c.piece.nombre} sur ${c.piece.libelle} : c'est par là qu'on commence.` : ''} ${c.piece?.aero ? `Mets « Beaucoup » de soufflerie : ce projet recevra plus d'heures que les autres, la pièce sera meilleure. Puis « Suivant » jusqu'à « Confirmer ».` : `Suis les étapes jusqu'à « Confirmer ».`}` },
  { dt: true, sauter: (c) => !c.delegue, clics: () => ['tech-projets'], cible: 'projets-en-cours', discret: true, bouton: 'Suite ›', texte: (c) => `C'est commandé. Le développement, c'est moi qui m'en occupe : voici mes projets de la saison${c.piece ? `, dont ${c.piece.libelle}, notre point faible (${c.piece.rang}e sur ${c.piece.nombre})` : ''}. Je règle leur soufflerie au mieux. Tu peux reprendre la main ici quand tu veux.` },
  { ecran: 'technique', dt: true, texte: (c) => `${!c.delegue && c.projetSemaines ? `Projet lancé : il sera conçu dans ${c.projetSemaines} semaine${c.projetSemaines > 1 ? 's' : ''} environ ; ensuite, il faudra le fabriquer, comme tout à l'heure. ` : ''}Dans « Recherche et avenir », on prépare aussi la voiture de l'an prochain. Le reste (calendrier, finances, messages), tu le découvriras en jouant : « Continuer » s'arrête dès qu'une pièce, une course ou une décision t'attend.${c.plan ? ' Dernière chose : le président du groupe veut te voir.' : ' Bonne saison !'}` },
  // D-314 (porteur, 11/12 : « Q3 ok ») : le président rappelle son plan en une phrase, sur l'écran Direction où il est affiché.
  { ecran: 'direction', president: true, si: (c) => !!c.plan, cible: 'plan-president', texte: (c) => {
    const p = c.plan ?? [];
    const place = (x?: { place: number }) => (!x ? '' : x.place === 1 ? 'champion' : `${x.place}e`);
    return `Bienvenue chez ${c.ecurie}, ${c.prenom}. Mon plan est simple : ${place(p[0])} à la fin de ${p[0]?.annee}, ${place(p[1])} fin ${p[1]?.annee}, et fin ${p[2]?.annee}, ${p[2] && p[2].place <= 3 ? `${place(p[2])} ou mieux, pour se battre pour le titre` : `${place(p[2])} ou mieux`}. Chaque palier atteint augmentera notre apport. Tu retrouveras ces objectifs ici, dans Direction.${c.baquet?.offre && c.baquet.statut === 'en_attente' ? ` Et dès que ${c.baquet.offre} répond, ${c.ds} revient te voir.` : ''} Bonne saison !`;
  } },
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

/** D-313 : le directeur technique de l'écurie du joueur (sinon le guide habituel). */
export function directeurTechnique(m: Monde): Personne | undefined {
  const e = ecurieJoueur(m);
  if (!e) return undefined;
  return (Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[]).find((p) => p.ecurie === e.id && p.statut === 'actif' && p.poste === 'directeur_technique') ?? guideVisite(m);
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
    if (pos && (!piece || pos.rang > piece.rang)) piece = { type: t, libelle: ARTICLE_PIECE[t] + PIECES[t].libelle.toLowerCase(), rang: pos.rang, nombre: pos.nombre, aero: PIECES[t].pole === 'aero' };
  }
  const gp = prochainGP(m);
  const arrivee = Object.values(m.evenements).find((x) => x.type === 'joueur.prise_de_fonction' && x.acteurs.some((a) => a.id === j?.id));
  const idAncien = arrivee?.acteurs.find((a) => a.role === 'remplace')?.id;
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  const dt = directeurTechnique(m);
  const dernierProjet = projets(m, e.id).filter((p) => !p.recherche).at(-1);
  return {
    dt: dt ? nom(dt) : 'ton directeur technique', dtTitre: dt && PRENOMS_FEMININS.has(dt.prenom) ? 'directrice technique' : 'directeur technique',
    delegue: estDelegue(m, e, 'recherche'),
    ...(planPresident(m, e.id) ? { plan: planPresident(m, e.id)!.paliers.map((x) => ({ annee: x.annee, place: x.place })) } : {}),
    ...(dernierProjet ? { projetSemaines: Math.max(1, Math.round(dernierProjet.joursRestants / 7)) } : {}),
    prenom: j?.prenom ?? 'patron', ecurie: e.nom, ds: g ? nom(g) : 'ton équipe',
    titre: g?.poste === 'directeur_technique' ? (femme ? 'ta directrice technique' : 'ton directeur technique') : femme ? 'ta directrice sportive' : 'ton directeur sportif',
    ancien: idAncien ? nom(personne(m, idAncien)) : undefined,
    objectif: obj ? (obj.place === 1 ? 'le titre' : `une ${obj.place}e place ou mieux au championnat`) : undefined,
    pilotes, piece,
    gp: gp ? { circuit: nomCircuit(m, gp.circuit), date: `le ${dateCourse({ annee: gp.saison, semaine: gp.semaine })}` } : undefined,
    budget: fi && fi.budget.developpementMEUR > 0 ? meur(fi.budget.developpementMEUR) : undefined, plafond: meur(plafond(m)),
    ...(m.joueur?.baquet && baquetAuJoueur(m, e.id) && placesLibres(m, e.id, 'pilote_titulaire', m.date.annee) > 0
      ? { baquet: { annee: m.joueur.baquet.annee, profils: m.joueur.baquet.liste.filter((id) => !!personne(m, id) && personne(m, id)!.statut !== 'retraite'), ...(dernierOffre(m) ? { offre: dernierOffre(m), statut: offresBaquet(m).at(-1)!.statut } : {}), ...(m.joueur.baquet.parti ? { parti: nom(personne(m, m.joueur.baquet.parti)), retraite: personne(m, m.joueur.baquet.parti)?.statut === 'retraite' } : {}), ...(pilotes[0] ? { coequipier: pilotes[0] } : {}) } } : {}),
  };
}

/**
 * D-313 : état de la visite gardé par l'écran de jeu, pour qu'elle survive au « Continuer » (la visite est retirée de l'écran pendant
 * le calcul de la semaine) : étape en cours, liste des étapes fixée à l'ouverture, semaine de départ d'une attente « semaine ».
 */
export interface EtatVisite { i: number; etapes?: Etape[]; semaineDepart?: number }

export function Visite({ partie, nav, fermer, etat, permettreContinuer }: { partie: Partie; nav: Navigation; fermer: () => void; etat: EtatVisite; permettreContinuer: (oui: boolean) => void }) {
  const [i, setIEtat] = useState(etat.i);
  const setI = (k: number | ((x: number) => number)) => setIEtat((x) => { const n = typeof k === 'function' ? k(x) : k; etat.i = n; return n; });
  const m = partie.monde;
  const ctx = contexteVisite(m);
  // D-303 : la liste des étapes est fixée à l'ouverture (l'offre envoyée en cours de visite ne doit pas décaler la numérotation).
  const [etapes] = useState(() => (etat.etapes ??= ETAPES_VISITE.filter((x) => !x.si || x.si(ctx))));
  const etape = etapes[Math.min(i, etapes.length - 1)]!;
  const derniere = i >= etapes.length - 1;
  const suivant = () => setI((k) => Math.min(k + 1, etapes.length - 1));
  // D-313 : étape sans objet (selon un choix fait pendant la visite) : on passe à la suivante.
  const saute = !!etape.sauter?.(ctx);
  useEffect(() => { if (saute) suivant(); }, [i, saute]);
  // D-313 : le bouton « Continuer » n'est utilisable que pendant l'étape qui l'attend.
  useEffect(() => { permettreContinuer(etape.attendre === 'semaine'); return () => permettreContinuer(false); }, [i]);
  // Changement d'écran ; sur les étapes de la fiche, ouverture de celle du premier profil étudié si le joueur n'en a ouvert aucune.
  useEffect(() => {
    if (saute) return;
    if (etape.ecran) nav.aller(etape.ecran);
    else if (etape.ficheParDefaut && !document.querySelector('[data-visite="fiche"]') && ctx.baquet?.profils[0]) nav.ouvrirPersonne(ctx.baquet.profils[0]);
  }, [i]);
  // D-303 : case encadrée et action attendue, relues régulièrement (l'écran peut changer après un clic du joueur). Le cadre est dessiné
  // par-dessus la page, à la position de la case (un contour posé sur la case elle-même était coupé par les colonnes qui défilent).
  const fait = useRef(false);
  const [cadre, setCadre] = useState<Cadre | null>(null);
  useEffect(() => {
    fait.current = false;
    if (saute) return;
    let marque: Element | null = null, defile = false, ongletDepart: string | null = null, dernier = '', rapportOuvert = false;
    const offresDepart = offresBaquet(partie.monde).length;
    const idEcurie = ecurieJoueur(partie.monde)?.id ?? '';
    const fabsDepart = fabrications(partie.monde, idEcurie).length;
    const projetsDepart = projets(partie.monde, idEcurie).length + (ecurieJoueur(partie.monde)?.fileProjets?.length ?? 0);
    if (etape.attendre === 'semaine' && etat.semaineDepart === undefined) etat.semaineDepart = rangSemaine(partie.monde.date);
    const clics = etape.clics?.(contexteVisite(partie.monde)) ?? [];
    let k = 0;
    const placer = () => {
      const c = marque ? cadreVisible(marque) : null;
      const cle = c ? `${c.top}|${c.left}|${c.width}|${c.height}` : '';
      if (cle !== dernier) { dernier = cle; setCadre(c); }
    };
    const tic = () => {
      // D-313 : clics de la visite (onglet, pièce), un par passage, dès que la case est à l'écran.
      if (k < clics.length) {
        const c = document.querySelector<HTMLElement>(`[data-visite="${clics[k]}"]`);
        if (c) { c.click(); k++; }
      }
      if (etape.rapportParDefaut && !rapportOuvert && !document.querySelector('[data-visite="rapport"]')) {
        const ligne = document.querySelector<HTMLButtonElement>('[data-visite="rapports-onglets"] button');
        if (ligne) { ligne.click(); rapportOuvert = true; }
      }
      const el = etape.cible ? document.querySelector(`[data-visite="${etape.cible}"]`) : null;
      if (el !== marque) { marque?.classList.remove('visite-cible'); marque = el; defile = false; el?.classList.add('visite-cible'); }
      if (el && !defile) { el.scrollIntoView({ behavior: 'smooth', block: 'start' }); defile = true; }
      placer();
      if (fait.current || !etape.attendre) return;
      const mo = partie.monde;
      let ok = false;
      if (etape.attendre === 'onglet') {
        const vu = document.querySelector('[data-visite="rapports-onglets"]')?.getAttribute('data-vu') ?? null;
        if (ongletDepart === null) ongletDepart = vu; else ok = !!vu && vu !== ongletDepart;
      } else if (etape.attendre === 'fiche') ok = !!document.querySelector('[data-visite="formulaire-offre"]');
      else if (etape.attendre === 'semaine') ok = rangSemaine(mo.date) > (etat.semaineDepart ?? Infinity);
      else if (etape.attendre === 'fabrication') ok = fabrications(mo, idEcurie).length > fabsDepart;
      else if (etape.attendre === 'projet') ok = projets(mo, idEcurie).length + (ecurieJoueur(mo)?.fileProjets?.length ?? 0) > projetsDepart;
      else ok = offresBaquet(mo).length > offresDepart;
      if (ok) { fait.current = true; suivant(); }
    };
    tic();
    const t = setInterval(tic, 250);
    window.addEventListener('scroll', placer, true); window.addEventListener('resize', placer);
    return () => { clearInterval(t); window.removeEventListener('scroll', placer, true); window.removeEventListener('resize', placer); marque?.classList.remove('visite-cible'); setCadre(null); };
  }, [i, saute]);
  // D-305 : pause pendant le choix du pilote ; la suite n'est possible qu'une fois une offre partie (le temps ne peut pas avancer avant).
  const [aOffre, setAOffre] = useState(() => offresBaquet(m).length > 0);
  useEffect(() => {
    if (!etape.pause) return;
    const t = setInterval(() => setAOffre(offresBaquet(partie.monde).length > 0), 400);
    return () => clearInterval(t);
  }, [i]);
  const qui = etape.dt ? directeurTechnique(m) : undefined;
  const president = !!etape.president;
  if (saute) return null;
  // D-313 : pas de retour en arrière depuis les étapes du directeur technique (la semaine écoulée ne se rejoue pas).
  if (etape.discret && etape.bloquer) return <><Bloqueur cadre={cadre} /><Pause partie={partie} qui={qui} texte={etape.texte(ctx)} fermer={fermer} /></>;
  // Porteur (15/12, accompagnement de la commande) : les étapes discrètes encadrent aussi la case dont elles parlent.
  if (etape.discret) return <>{cadre && <div class="visite-cadre" style={{ top: `${cadre.top}px`, left: `${cadre.left}px`, width: `${cadre.width}px`, height: `${cadre.height}px` }} aria-hidden="true" />}<Pause partie={partie} qui={qui} texte={etape.texte(ctx)} retour={i > 0 && !etape.dt ? () => setI(i - 1) : undefined} fermer={fermer} {...(etape.bouton ? { pret: true, suite: suivant, libelle: etape.bouton } : {})} /></>;
  if (etape.pause) return <Pause partie={partie} texte={etape.texte({ ...ctx, ...(ctx.baquet && aOffre && !ctx.baquet.offre ? { baquet: { ...ctx.baquet, offre: dernierOffre(m), statut: offresBaquet(m).at(-1)!.statut } } : {}) })} pret={aOffre} suite={suivant} libelle="Suite ›" retour={() => setI(i - 1)} fermer={fermer} />;
  const deleguer = (actif: boolean) => {
    const e = ecurieJoueur(m);
    if (e) commander(partie, 'joueur.deleguer', { ecurie: e.id, domaine: 'recherche', actif });
    nav.rafraichir(); suivant();
  };
  return <Tuile partie={partie} qui={qui} president={president} etape={`${i + 1} / ${etapes.length}`} texte={etape.texte(ctx)} cle={i} cadre={cadre} scene={etape.scene}>
    {!derniere && <button class="btn" onClick={fermer}>{i === 0 ? 'Passer la présentation' : 'Passer'}</button>}
    <span class="actions">
      {i > 0 && !etape.dt && <button class="btn" onClick={() => setI(i - 1)}>‹ Précédent</button>}
      {etape.choix === 'delegation' ? (
        <>
          <button class="btn" onClick={() => deleguer(true)}>Je te le laisse</button>
          <button class="btn principal" onClick={() => deleguer(false)}>Je le pilote</button>
        </>
      ) : <button class="btn principal" onClick={() => (derniere ? fermer() : suivant())}>{derniere ? "C'est parti ›" : 'Suivant ›'}</button>}
    </span>
  </Tuile>;
}

/** D-305 : bandeau de pause (visage, phrase, bouton de suite), en bas à droite, sans cacher l'écran. */
function Pause({ partie, qui, texte, pret, suite, libelle, retour, fermer }: { partie: Partie; qui?: Personne; texte: string; pret?: boolean; suite?: () => void; libelle?: string; retour?: () => void; fermer: () => void }) {
  const { img, role } = visage(partie.monde, qui);
  // Hauteur du bandeau, pour qu'une fenêtre ouverte (rapport, confirmation) se place dessous au lieu d'être couverte : sinon son bouton
  // « Fermer », en haut, est caché par le bandeau remonté en haut de l'écran (retour du porteur, 11/12).
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, racine = document.documentElement;
    if (!el) return;
    const maj = () => racine.style.setProperty('--visite-pause-h', `${Math.ceil(el.getBoundingClientRect().height)}px`);
    maj();
    const obs = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(maj) : undefined;
    obs?.observe(el);
    return () => { obs?.disconnect(); racine.style.removeProperty('--visite-pause-h'); };
  }, []);
  return (
    <div class="visite-pause" ref={ref} role="status" aria-label={`${role} attend`}>
      <div class="visite-pause-visage">{img ? <img src={img} alt="" /> : <span aria-hidden="true">👤</span>}</div>
      <div class="visite-pause-corps">
        <p class="petit">{texte}</p>
        <div class="visite-pause-actions">
          {retour && <button class="btn" onClick={retour} title="Revoir l'explication précédente">‹</button>}
          <button class="btn" onClick={fermer}>Passer la visite</button>
          {/* D-312 : sans `suite`, bandeau d'explication : la visite avance seule quand le joueur a fait l'action. */}
          {suite && <button class="btn principal" disabled={!pret} onClick={suite} title={pret ? '' : 'Envoie d’abord une offre à un pilote'}>{pret ? libelle ?? 'Suite ›' : 'Offre à envoyer…'}</button>}
        </div>
      </div>
    </div>
  );
}

/** Visage et rôle de la personne qui parle : portraits dédiés du directeur sportif, portrait du personnage sinon (D-313). */
function visage(m: Monde, qui?: Personne): { g?: Personne; img: string | null; role: string; femme: boolean } {
  const g = qui ?? guideVisite(m);
  const femme = !!g && PRENOMS_FEMININS.has(g.prenom);
  const dt = g?.poste === 'directeur_technique';
  const dedie = dt ? undefined : femme ? PORTRAITS_DEDIES.f : PORTRAITS_DEDIES.h;
  const img = dedie ? `${import.meta.env.BASE_URL}images/personnages/${dedie}.webp` : g ? imagePortrait(g) : null;
  return { g, img, femme, role: dt ? (femme ? 'La directrice technique' : 'Le directeur technique') : femme ? 'La directrice sportive' : 'Le directeur sportif' };
}

/**
 * Porteur (15/12 : « on l'encadre en rouge et on bloque les autres fonctions ») : quatre panneaux transparents couvrent tout l'écran
 * sauf la case encadrée ; le bandeau de la visite reste au-dessus (« Passer la visite »). Sans case visible, tout l'écran est couvert.
 */
function Bloqueur({ cadre }: { cadre: Cadre | null }) {
  const arreter = (e: Event) => { e.preventDefault(); e.stopPropagation(); };
  if (!cadre) return <div class="visite-bloqueur" style={{ inset: 0 }} onClick={arreter} aria-hidden="true" />;
  const { top, left, width, height } = cadre;
  return (
    <>
      <div class="visite-bloqueur" style={{ top: 0, left: 0, right: 0, height: `${top}px` }} onClick={arreter} aria-hidden="true" />
      <div class="visite-bloqueur" style={{ top: `${top + height}px`, left: 0, right: 0, bottom: 0 }} onClick={arreter} aria-hidden="true" />
      <div class="visite-bloqueur" style={{ top: `${top}px`, left: 0, width: `${left}px`, height: `${height}px` }} onClick={arreter} aria-hidden="true" />
      <div class="visite-bloqueur" style={{ top: `${top}px`, left: `${left + width}px`, right: 0, height: `${height}px` }} onClick={arreter} aria-hidden="true" />
      <div class="visite-cadre visite-cadre-rouge" style={{ top: `${top}px`, left: `${left}px`, width: `${width}px`, height: `${height}px` }} aria-hidden="true" />
    </>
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
function Tuile({ partie, qui, president, etape, texte, cle, cadre, scene, children }: { partie: Partie; qui?: Personne; president?: boolean; etape?: string; texte: string; cle: number | string; cadre?: Cadre | null; scene?: string; children: ComponentChildren }) {
  const { g, img, role } = president ? { g: undefined, img: `${import.meta.env.BASE_URL}images/personnages/president.webp`, role: 'Le président du groupe' } : visage(partie.monde, qui);
  return (
    <>
    {scene && <div class="visite-scene" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/${scene}.webp)` }} aria-hidden="true" />}
    {cadre && <div class="visite-cadre" style={{ top: `${cadre.top}px`, left: `${cadre.left}px`, width: `${cadre.width}px`, height: `${cadre.height}px` }} aria-hidden="true" />}
    <div class="visite" role="dialog" aria-label={`${role} vous parle`}>
      <div class="visite-tuile">
        <div class="visite-visage">{img ? <img src={img} alt="" /> : <span aria-hidden="true">👤</span>}</div>
        <div class="visite-corps">
          <div class="visite-tete"><strong>{g ? nom(g) : president ? 'Le président' : 'Votre équipe'}</strong><span class="muted petit">{role.replace(/^(Le|La) /, '').replace(/^./, (x) => x.toUpperCase())}{etape ? ` · ${etape}` : ''}</span></div>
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
    : o.statut === 'contre_offre' ? `${p} a répondu par une contre-proposition${o.salaireDemande ? ` : il demande ${o.salaireDemande} M€ par an` : ''}. Va voir sa fiche dans le Marché : tu peux lui refaire une offre à ce prix (ou un peu moins, au risque d'user la patience de son agent), changer autre chose, ou essayer un autre pilote.`
    : o.statut === 'expiree' ? `${p} n'a jamais répondu : l'offre a expiré. Pas grave, retourne au Marché : les autres rapports t'attendent, ou fais une offre à quelqu'un d'autre.`
    : `${p} a dit non. Ça arrive, même aux meilleurs, mais il ne reviendra pas sur sa décision cette saison. Retourne au Marché et essaie un autre profil : les autres rapports t'attendent. La raison de son refus est dans la boîte de réception du Marché.`;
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
