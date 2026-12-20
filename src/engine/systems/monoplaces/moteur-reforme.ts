/**
 * D-253 / D-254 — générations de moteurs (fiche docs/systemes/fiche-moteur-maison.md §5 et §6), sur un calendrier propre au moteur :
 * - rumeur, puis annonce officielle quelques années avant ; de l'annonce à l'entrée en vigueur, chaque motoriste prépare le nouveau
 *   moteur (effort choisi par son usine et payé hors plafond ; par l'IA pour un motoriste sans usine) ;
 * - les clientes choisissent leur motoriste pour la nouvelle génération (places limitées, prix, rumeurs sur la préparation) ;
 * - à l'entrée en vigueur, les cartes sont rebattues : un moteur neuf part d'une base commune abaissée, plus la préparation et un aléa.
 * Commandes communes `moteur.preparation` et `moteur.fournisseur` (joueur et IA). Paramètre `moteur.reforme` (1 par défaut ; 0 = pas de
 * nouvelle génération ni de prix des moteurs clients : ancien fonctionnement).
 */

import { BORNES_CARACTERISTIQUE } from '../../balance/developpement';
import { AXES_MOTEUR, GENERATIONS_MOTEUR as G, LIBELLES_AXES_MOTEUR, PROFIL_MOTEUR, type AxeMoteur, type EffortMoteur } from '../../balance/monoplaces';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { tirageLocal } from '../../core/moteur';
import { TABLES, type Ecurie, type Finances, type GenerationMoteur, type Motoriste, type Personne } from '../../model/types';

const r3 = (x: number) => Math.round(x * 1000) / 1000;
const EFFORTS: EffortMoteur[] = ['aucun', 'prudent', 'soutenu', 'maximal'];
const LIB: Record<EffortMoteur, string> = { aucun: 'aucun effort', prudent: 'un effort prudent', soutenu: 'un effort soutenu', maximal: 'un effort maximal' };
type Executer = (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown;

export const reformeMoteurActive = (monde: Monde) => parametre(monde, 'moteur.reforme', 1) > 0;
export const motoristes = (monde: Monde) => idsTries(table(monde, TABLES.motoristes)).map((id) => table(monde, TABLES.motoristes)[id] as unknown as Motoriste);
const ecuries = (monde: Monde) => idsTries(table(monde, TABLES.ecuries)).map((id) => table(monde, TABLES.ecuries)[id] as unknown as Ecurie).filter((e) => e.statut === 'active');
const generations = (monde: Monde) => (Object.values(table(monde, TABLES.generationsMoteur)) as unknown as GenerationMoteur[]).sort((a, b) => a.annee - b.annee);
const tresorerie = (monde: Monde, id: string) => (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id)?.tresorerieMEUR ?? 0;

/** D-256 : profil centré (somme nulle) à partir de tirages par axe et d'un point fort. */
function profilTire(f: { normale: (m: number, s: number) => number }, ecart: number, fort: AxeMoteur, bonus: number): Record<AxeMoteur, number> {
  const brut = Object.fromEntries(AXES_MOTEUR.map((a) => [a, f.normale(0, ecart) + (a === fort ? bonus : 0)])) as Record<AxeMoteur, number>;
  const moy = AXES_MOTEUR.reduce((x, a) => x + brut[a], 0) / AXES_MOTEUR.length;
  return Object.fromEntries(AXES_MOTEUR.map((a) => [a, r3(brut[a] - moy)])) as Record<AxeMoteur, number>;
}
/** D-256 : profil du moteur (créé au besoin pour un moteur de départ : un point fort tiré au sort). Lecture seule si `creer` est faux. */
export function profilMoteur(monde: Monde, m: Motoriste, creer = false): Record<AxeMoteur, number> {
  if (m.profil) return m.profil;
  if (!reformeMoteurActive(monde)) return Object.fromEntries(AXES_MOTEUR.map((a) => [a, 0])) as Record<AxeMoteur, number>;
  const f = tirageLocal(monde, 'moteur.profil', m.id, 'depart');
  const fort = AXES_MOTEUR[Math.floor(f.suivant() * AXES_MOTEUR.length)]!;
  const p = profilTire(f, PROFIL_MOTEUR.ecartInitial, fort, PROFIL_MOTEUR.pointFortInitial);
  if (creer) m.profil = p;
  return p;
}
/** Point fort d'un profil (l'axe le plus haut). */
export const pointFort = (p: Record<AxeMoteur, number>): AxeMoteur => AXES_MOTEUR.reduce((b, a) => (p[a] > p[b] ? a : b), AXES_MOTEUR[0]);

/** Prochaine génération de moteurs (rumeur ou annoncée). */
export function prochaineGeneration(monde: Monde): GenerationMoteur | undefined {
  if (!reformeMoteurActive(monde)) return undefined;
  return generations(monde).find((g) => g.statut === 'rumeur' || g.statut === 'annoncee');
}
/** Génération annoncée officiellement (période de préparation et de choix des fournisseurs). */
export function generationAnnoncee(monde: Monde): GenerationMoteur | undefined {
  const g = prochaineGeneration(monde);
  return g?.statut === 'annoncee' ? g : undefined;
}

/** Usine d'un motoriste : écurie active qui utilise ce moteur et le fabrique (philosophie technique) ; aucune pour un motoriste partenaire. */
export function usineDe(monde: Monde, idMotoriste: string): Ecurie | undefined {
  return ecuries(monde).find((e) => e.motoriste === idMotoriste && G.motifUsine.test(e.philosophieTechnique ?? ''));
}
/** Motoriste dont cette écurie est l'usine. */
export function motoristeDeUsine(monde: Monde, idEcurie: string): Motoriste | undefined {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e) return undefined;
  const m = table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined;
  return m && usineDe(monde, m.id)?.id === idEcurie ? m : undefined;
}

/** D-254 / D-255 : prix du moteur client (M€ par saison) selon le niveau du motoriste et son effort de préparation (pendant la préparation :
 * l'effort en cours, prix annoncé pour la génération suivante ; ensuite : l'effort qui a produit le moteur en vigueur). */
export function prixMoteur(m: Motoriste): number {
  const effort = m.preparation?.effort ?? m.effortGeneration ?? 'prudent';
  return r3(G.facteurPrixEffort[effort] * Math.max(G.prix.min, Math.min(G.prix.max, G.prix.base + G.prix.parPoint * (m.niveau - G.prix.niveauReference))));
}
/** Prix payé aujourd'hui (moteur en vigueur, sans l'effort de la préparation en cours). */
function prixActuel(m: Motoriste): number {
  return r3(G.facteurPrixEffort[m.effortGeneration ?? 'prudent'] * Math.max(G.prix.min, Math.min(G.prix.max, G.prix.base + G.prix.parPoint * (m.niveau - G.prix.niveauReference))));
}

/**
 * D-255 : part de l'écart au meilleur motoriste comblée à cette intersaison : selon l'année de la génération en vigueur
 * (`rattrapageEre`) ; `null` hors générations (rattrapage annuel constant d'avant).
 */
export function rattrapageMoteur(monde: Monde): number | null {
  if (!reformeMoteurActive(monde)) return null;
  const g = generations(monde).filter((x) => x.statut === 'en_vigueur').at(-1);
  if (!g) return null;
  const k = monde.date.annee - g.annee;
  return k <= 0 ? 0 : G.rattrapageEre[Math.min(k, G.rattrapageEre.length) - 1]!;
}
/** Coût annuel du moteur d'une écurie cliente (0 pour une usine, ou sans la règle). */
export function coutMoteurClient(monde: Monde, idEcurie: string): number {
  if (!reformeMoteurActive(monde) || motoristeDeUsine(monde, idEcurie)) return 0;
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  const m = e ? table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined : undefined;
  return m ? prixActuel(m) : 0;
}

/** Motoriste de chaque écurie pour la génération `g` (contrat signé ; pour une usine, son propre moteur). */
function motoristeSuivant(monde: Monde, e: Ecurie, g: GenerationMoteur): string | undefined {
  if (motoristeDeUsine(monde, e.id)) return e.motoriste;
  return e.motoristeFutur?.generation === g.id ? e.motoristeFutur.motoriste : undefined;
}
/** Places encore libres chez un motoriste pour la génération `g` (usine comprise dans `maxEcuries`). */
export function placesMoteur(monde: Monde, idMotoriste: string, g: GenerationMoteur): number {
  return G.maxEcuries - ecuries(monde).filter((e) => motoristeSuivant(monde, e, g) === idMotoriste).length;
}

/** Préparation en cours d'un motoriste pour la génération annoncée (créée au besoin). */
function preparation(m: Motoriste, g: GenerationMoteur): NonNullable<Motoriste['preparation']> {
  if (!m.preparation || m.preparation.generation !== g.id) m.preparation = { generation: g.id, effort: 'aucun', choisi: false, points: 0, semaines: 0, semainesMax: 0 };
  return m.preparation;
}

/** Coût annuel (M€, hors plafond) de la préparation payée par cette écurie (0 si elle n'est pas une usine ou hors préparation). */
export function coutPreparationMoteur(monde: Monde, idEcurie: string): number {
  const g = generationAnnoncee(monde);
  const m = g ? motoristeDeUsine(monde, idEcurie) : undefined;
  if (!g || !m || m.preparation?.generation !== g.id) return 0;
  return G.efforts[m.preparation.effort].coutMEUR;
}

/** Ce que l'écran montre à l'usine pendant la préparation. */
export function etatPreparationMoteur(monde: Monde, idEcurie: string): { generation: GenerationMoteur; motoriste: Motoriste; effort: EffortMoteur; choisi: boolean; points: number; coutMEUR: number; risqueEchec: number; orientation?: AxeMoteur } | null {
  const g = generationAnnoncee(monde), m = motoristeDeUsine(monde, idEcurie);
  if (!g || !m) return null;
  const p = m.preparation?.generation === g.id ? m.preparation : undefined;
  const effort = p?.effort ?? 'aucun';
  return { generation: g, motoriste: m, effort, choisi: !!p?.choisi, points: r3(p?.points ?? 0), coutMEUR: G.efforts[effort].coutMEUR, risqueEchec: p && p.semaines ? G.echecMaximal * (p.semainesMax / p.semaines) : 0, ...(p?.orientation ? { orientation: p.orientation } : {}) };
}

/**
 * D-254 : ce qu'une écurie sait de la préparation de chaque motoriste (rumeurs : points réels + erreur propre à cette écurie et à cette
 * saison ; le sien exactement s'il est son usine). Mêmes informations pour l'IA et le joueur.
 */
export function rumeurPreparation(monde: Monde, idEcurie: string, m: Motoriste): number {
  const g = generationAnnoncee(monde);
  if (!g) return 0;
  const vrai = m.preparation?.generation === g.id ? m.preparation.points : 0;
  if (motoristeDeUsine(monde, idEcurie)?.id === m.id) return r3(vrai);
  return r3(Math.max(0, vrai + tirageLocal(monde, 'moteur.rumeur', g.id, idEcurie, m.id, monde.date.annee).normale(0, G.erreurRumeur)));
}

/** D-254 : offre de chaque motoriste pour une cliente (prix, places, niveau, rumeur sur la préparation). */
export function offresMoteur(monde: Monde, idEcurie: string): { motoriste: Motoriste; prixMEUR: number; places: number; rumeur: number; actuel: boolean; choisi: boolean }[] {
  const g = generationAnnoncee(monde), e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!g || !e) return [];
  return motoristes(monde).map((m) => ({ motoriste: m, prixMEUR: prixMoteur(m), places: placesMoteur(monde, m.id, g), rumeur: rumeurPreparation(monde, idEcurie, m), actuel: e.motoriste === m.id, choisi: e.motoristeFutur?.generation === g.id && e.motoristeFutur.motoriste === m.id }));
}

function auteurAutorise(monde: Monde, auteur: string, idEcurie: string): boolean {
  const p = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  return !!p && p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'team_principal' || p.poste === 'directeur_technique');
}

/** `moteur.preparation` : { ecurie, effort } ; l'usine d'un motoriste choisit l'effort de préparation du moteur de la génération annoncée. */
export const commandePreparationMoteur: DefinitionCommande = {
  type: 'moteur.preparation',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    if (!auteurAutorise(monde, c.auteur, id)) return 'Seuls le team principal et le directeur technique décident du programme moteur.';
    if (!generationAnnoncee(monde)) return 'Aucune nouvelle génération de moteurs n’est annoncée.';
    if (!motoristeDeUsine(monde, id)) return 'Seule l’usine d’un motoriste prépare le nouveau moteur (les clientes reçoivent celui de leur fournisseur).';
    const o = c.parametres['orientation'];
    if (o !== undefined && !AXES_MOTEUR.includes(String(o) as AxeMoteur)) return 'Point fort : puissance, reprise, energie ou sobriete.';
    return EFFORTS.includes(String(c.parametres['effort']) as EffortMoteur) ? null : 'Effort : aucun, prudent, soutenu ou maximal.';
  },
  appliquer({ monde }, c) {
    const id = String(c.parametres['ecurie']), effort = String(c.parametres['effort']) as EffortMoteur;
    const g = generationAnnoncee(monde)!, m = motoristeDeUsine(monde, id)!;
    const p = preparation(m, g);
    const avant = p.effort;
    p.effort = effort; p.choisi = true;
    if (c.parametres['orientation'] !== undefined) p.orientation = String(c.parametres['orientation']) as AxeMoteur;
    ajouterEvenement(monde, {
      type: 'moteur.preparation', acteurs: [{ id, role: 'ecurie' }, { id: m.id, role: 'motoriste' }, { id: c.auteur, role: 'decideur' }], importance: effort === 'maximal' ? 2 : 1, visibilite: 'prive',
      causes: [], contexte: { generation: g.id, effort, avant, coutMEUR: G.efforts[effort].coutMEUR },
      texte: `${m.nom} prépare son moteur ${g.annee} avec ${LIB[effort]} (${G.efforts[effort].coutMEUR} M€ par an, hors plafond)${p.orientation ? `, point fort visé : ${LIBELLES_AXES_MOTEUR[p.orientation].toLowerCase()}` : ''}.`,
    });
  },
};

/** `moteur.fournisseur` : { ecurie, motoriste } ; une cliente signe avec un motoriste pour la génération annoncée (définitif). */
export const commandeFournisseurMoteur: DefinitionCommande = {
  type: 'moteur.fournisseur',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? ''), mot = String(c.parametres['motoriste'] ?? '');
    if (!auteurAutorise(monde, c.auteur, id)) return 'Seuls le team principal et le directeur technique signent avec un motoriste.';
    const g = generationAnnoncee(monde);
    if (!g) return 'Aucune nouvelle génération de moteurs n’est annoncée.';
    if (motoristeDeUsine(monde, id)) return 'Une usine garde son propre moteur.';
    const e = table(monde, TABLES.ecuries)[id] as unknown as Ecurie;
    if (e.motoristeFutur?.generation === g.id) return 'Le contrat moteur de cette génération est déjà signé.';
    if (!table(monde, TABLES.motoristes)[mot]) return 'Motoriste inconnu.';
    return placesMoteur(monde, mot, g) > 0 ? null : `Ce motoriste fournit déjà ${G.maxEcuries} écuries.`;
  },
  appliquer({ monde }, c) {
    signer(monde, String(c.parametres['ecurie']), String(c.parametres['motoriste']), c.auteur, false);
  },
};

function signer(monde: Monde, idEcurie: string, idMotoriste: string, auteur: string | undefined, obligatoire: boolean): void {
  const g = generationAnnoncee(monde)!, e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie, m = table(monde, TABLES.motoristes)[idMotoriste] as unknown as Motoriste;
  e.motoristeFutur = { generation: g.id, motoriste: idMotoriste, ...(obligatoire ? { obligatoire: true } : {}) };
  ajouterEvenement(monde, {
    type: 'moteur.fournisseur', acteurs: [{ id: idEcurie, role: 'ecurie' }, { id: idMotoriste, role: 'motoriste' }, ...(auteur ? [{ id: auteur, role: 'decideur' }] : [])], importance: e.motoriste !== idMotoriste ? 3 : 1, visibilite: 'public',
    causes: [], contexte: { generation: g.id, avant: e.motoriste, apres: idMotoriste, obligatoire, prixMEUR: prixMoteur(m) },
    texte: obligatoire ? `${e.nom} n’a pas signé à temps : ${m.nom} est tenu de lui fournir ses moteurs à partir de ${g.annee}.`
      : e.motoriste === idMotoriste ? `${e.nom} reste avec ${m.nom} pour la génération de moteurs ${g.annee}.` : `${e.nom} change de motoriste : moteurs ${m.nom} à partir de ${g.annee}.`,
  });
}

/** Choix de l'effort par l'IA (même commande pour une usine ; directement pour un motoriste sans usine) : selon l'argent et un tirage propre. */
export function effortIA(monde: Monde, m: Motoriste, g: GenerationMoteur, tresorerieMEUR: number | null): EffortMoteur {
  // Outil de mesure (mode développeur) : effort imposé à ce motoriste (0 aucun, 1 prudent, 2 soutenu, 3 maximal).
  const impose = monde.parametres?.[`moteur.effortImpose.${m.id}`];
  if (impose !== undefined && EFFORTS[impose]) return EFFORTS[impose]!;
  const u = tirageLocal(monde, 'moteur.preparation', g.id, m.id).suivant();
  const voulu: EffortMoteur = u < G.partsIA.maximal ? 'maximal' : u < G.partsIA.maximal + G.partsIA.soutenu ? 'soutenu' : 'prudent';
  if (tresorerieMEUR === null) return voulu;
  const ordre: EffortMoteur[] = ['maximal', 'soutenu', 'prudent'];
  for (const e of ordre.slice(ordre.indexOf(voulu))) if (tresorerieMEUR >= G.tresorerieParCout * G.efforts[e].coutMEUR) return e;
  return 'aucun';
}

/** Semaines écoulées depuis une date (année, semaine) ; négatif avant. */
function semainesDepuis(annee: number, semaine: number, a0: number, s0: number): number {
  return (annee - a0) * 52 + (semaine - s0);
}

/**
 * D-344 — conseil du directeur technique à l'écurie du joueur (même règle que l'IA, même tirage) : effort de préparation de son usine,
 * ou motoriste de la cliente. Lu par l'écran (« conseillé ») et appliqué sans décision du joueur (GENERATIONS_MOTEUR.delaiConseilJoueur).
 */
export function conseilMoteur(monde: Monde, idEcurie: string): { effort?: EffortMoteur; motoriste?: string } {
  const g = generationAnnoncee(monde);
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!g || !e) return {};
  const m = motoristeDeUsine(monde, idEcurie);
  if (m) return { effort: effortIA(monde, m, g, tresorerie(monde, idEcurie)) };
  return { motoriste: fournisseurIA(monde, e) };
}

/** Choix du fournisseur par l'IA : niveau, rumeur sur la préparation, prix, fidélité, parmi les motoristes qui ont de la place et qu'elle peut payer. */
export function fournisseurIA(monde: Monde, e: Ecurie): string | undefined {
  const g = generationAnnoncee(monde);
  if (!g) return undefined;
  const t = tresorerie(monde, e.id);
  const note = (o: ReturnType<typeof offresMoteur>[number]) => (1 - 0.8) * o.motoriste.niveau + 0.8 * o.rumeur - G.pointsParMEUR * o.prixMEUR + (o.actuel ? G.bonusFidelite : 0);
  const offres = offresMoteur(monde, e.id);
  const possibles = offres.filter((o) => o.places > 0 && t >= G.tresorerieParPrix * o.prixMEUR).sort((a, b) => note(b) - note(a) || (a.motoriste.id < b.motoriste.id ? -1 : 1));
  // D-255 : on ne quitte son fournisseur que pour un gain net (au moins `seuilChangement` point estimé).
  const actuel = possibles.find((o) => o.actuel);
  if (actuel && possibles[0] && note(possibles[0]) - note(actuel) < G.seuilChangement) return actuel.motoriste.id;
  return possibles[0]?.motoriste.id;
}

/** Calendrier : crée la prochaine génération (rumeur) et l'annonce officiellement le moment venu. */
function calendrier(monde: Monde): void {
  const { annee, semaine } = monde.date;
  let g = prochaineGeneration(monde);
  if (!g) {
    const derniere = generations(monde).at(-1);
    const f = tirageLocal(monde, 'moteur.calendrier', String(derniere?.annee ?? 0));
    const cible = derniere ? derniere.annee + G.ecartMin + Math.floor(f.suivant() * (G.ecartMax - G.ecartMin + 1)) : Math.max(G.premiere, annee + G.annonceAvant + 1);
    g = { id: `gen_moteur_${cible}`, annee: cible, statut: 'rumeur', intensite: r3(G.intensite[0] + f.suivant() * (G.intensite[1] - G.intensite[0])) };
    table(monde, TABLES.generationsMoteur)[g.id] = g as unknown as Entite;
  }
  if (g.statut === 'rumeur' && annee >= g.annee - G.rumeurAvant && !Object.values(monde.evenements).some((ev) => ev.type === 'moteur.rumeur' && ev.contexte?.['generation'] === g!.id)) {
    const fl = tirageLocal(monde, 'moteur.rumeur.date', g.id).suivant() < 0.5 ? 1 : 0;
    ajouterEvenement(monde, {
      type: 'moteur.rumeur', acteurs: [], importance: 2, visibilite: 'public', causes: [], contexte: { generation: g.id },
      texte: `Rumeur dans le paddock : une nouvelle génération de moteurs serait à l’étude pour ${g.annee - fl}–${g.annee + 1 - fl}.`,
    });
  }
  if (g.statut === 'rumeur' && (annee > g.annee - G.annonceAvant || (annee === g.annee - G.annonceAvant && semaine >= G.semaineAnnonce))) {
    g.statut = 'annoncee';
    ajouterEvenement(monde, {
      type: 'moteur.annonce', acteurs: [], importance: 4, visibilite: 'public', causes: [], contexte: { generation: g.id, intensite: g.intensite },
      texte: `Officiel : nouvelle génération de moteurs en ${g.annee}. Les motoristes lancent leur préparation ; les écuries clientes ont jusqu’à l’été ${g.annee - G.limiteAvant} pour choisir leur fournisseur.`,
    });
  }
}

/**
 * Chaque semaine : calendrier ; pendant la préparation, décisions de l'IA (effort, fournisseur), points de préparation, limite de
 * signature ; à l'année de la génération, entrée en vigueur. `iaDecide` : l'écurie est dirigée par l'IA (ou délègue la technique).
 */
export function gererGenerationsMoteur(monde: Monde, iaDecide: (e: Ecurie) => boolean, auteurDe: (e: Ecurie) => string | undefined, executer: Executer): void {
  if (!reformeMoteurActive(monde)) return;
  for (const m of motoristes(monde)) profilMoteur(monde, m, true);
  calendrier(monde);
  const g = generationAnnoncee(monde);
  if (!g) return;
  const { annee, semaine } = monde.date;
  if (annee >= g.annee) { entreeEnVigueur(monde, g); return; }
  // Préparation (effort revu chaque début de saison).
  for (const m of motoristes(monde)) {
    const p = preparation(m, g);
    const usine = usineDe(monde, m.id);
    if ((!p.choisi || semaine === 1) && (!usine || iaDecide(usine))) {
      const effort = effortIA(monde, m, g, usine ? tresorerie(monde, usine.id) : null);
      const auteur = usine ? auteurDe(usine) : undefined;
      if (usine && auteur) { if (effort !== p.effort || !p.choisi) executer({ type: 'moteur.preparation', auteur, parametres: { ecurie: usine.id, effort } }); }
      else if (!usine) { p.effort = effort; p.choisi = true; }
    }
    // D-344 : usine du joueur qui dirige la technique, sans décision : le choix de son directeur technique s'applique après le délai.
    const parDefaut = !!usine && !iaDecide(usine) && !p.choisi && semainesDepuis(annee, semaine, g.annee - G.annonceAvant, G.semaineAnnonce) >= G.delaiConseilJoueur;
    if (parDefaut) {
      const effort = effortIA(monde, m, g, tresorerie(monde, usine!.id));
      const orientation = p.orientation ?? AXES_MOTEUR[Math.floor(tirageLocal(monde, 'moteur.orientation', g.id, m.id).suivant() * AXES_MOTEUR.length)]!;
      const auteur = auteurDe(usine!);
      if (auteur) {
        executer({ type: 'moteur.preparation', auteur, parametres: { ecurie: usine!.id, effort, orientation } });
        ajouterEvenement(monde, {
          type: 'moteur.choix_par_defaut', acteurs: [{ id: usine!.id, role: 'ecurie' }], importance: 2, visibilite: 'prive', causes: [],
          contexte: { generation: g.id, effort, orientation },
          texte: `Sans décision de votre part, votre directeur technique a choisi la préparation du moteur ${g.annee} : effort ${effort}, point fort visé : ${LIBELLES_AXES_MOTEUR[orientation].toLowerCase()}. Vous pouvez la changer (Technique → Recherche et avenir → Moteurs).`,
        });
      }
    }
    // D-256 : point fort visé : l'IA (et un motoriste sans usine) le tire au sort une fois pour la génération ; le joueur le choisit.
    if (!p.orientation && (!usine || iaDecide(usine))) p.orientation = AXES_MOTEUR[Math.floor(tirageLocal(monde, 'moteur.orientation', g.id, m.id).suivant() * AXES_MOTEUR.length)]!;
    p.points = r3(p.points + G.efforts[p.effort].gainParAn / 52);
    if (p.effort !== 'aucun') p.semaines++;
    if (p.effort === 'maximal') p.semainesMax++;
  }
  // Fournisseurs : l'IA signe l'année `choixIAAvant` avant la génération ; à la limite, fourniture obligatoire pour les retardataires.
  const clientes = ecuries(monde).filter((e) => !motoristeDeUsine(monde, e.id) && e.motoristeFutur?.generation !== g.id);
  if (annee > g.annee - G.choixIAAvant || (annee === g.annee - G.choixIAAvant && semaine >= G.semaineAnnonce)) {
    for (const e of clientes) {
      // D-344 : cliente du joueur qui dirige la technique : sans signature, le choix de son directeur technique s'applique après le délai.
      const joueurSansChoix = !iaDecide(e);
      if (joueurSansChoix && semainesDepuis(annee, semaine, g.annee - G.choixIAAvant, G.semaineAnnonce) < G.delaiConseilJoueur) continue;
      const mot = fournisseurIA(monde, e), auteur = auteurDe(e);
      if (mot && auteur) {
        executer({ type: 'moteur.fournisseur', auteur, parametres: { ecurie: e.id, motoriste: mot } });
        if (joueurSansChoix && e.motoristeFutur?.generation === g.id) ajouterEvenement(monde, {
          type: 'moteur.choix_par_defaut', acteurs: [{ id: e.id, role: 'ecurie' }, { id: mot, role: 'motoriste' }], importance: 2, visibilite: 'prive', causes: [],
          contexte: { generation: g.id, motoriste: mot },
          texte: `Sans décision de votre part, votre directeur technique a signé avec ${(table(monde, TABLES.motoristes)[mot] as unknown as Motoriste | undefined)?.nom ?? mot} pour les moteurs ${g.annee}.`,
        });
      }
    }
  }
  if (annee > g.annee - G.limiteAvant || (annee === g.annee - G.limiteAvant && semaine >= G.semaineLimite)) {
    for (const e of ecuries(monde).filter((x) => !motoristeDeUsine(monde, x.id) && x.motoristeFutur?.generation !== g.id)) {
      const avecPlace = motoristes(monde).filter((m) => placesMoteur(monde, m.id, g) > 0);
      const garde = avecPlace.find((m) => m.id === e.motoriste);
      const choix = garde ?? avecPlace.sort((a, b) => placesMoteur(monde, b.id, g) - placesMoteur(monde, a.id, g) || prixMoteur(a) - prixMoteur(b) || (a.id < b.id ? -1 : 1))[0];
      if (choix) signer(monde, e.id, choix.id, undefined, !garde);
    }
  }
}

/** Entrée en vigueur : un moteur neuf part d'une base commune abaissée, plus la préparation et le pari ; les clientes changent de fournisseur. */
function entreeEnVigueur(monde: Monde, g: GenerationMoteur): void {
  const ms = motoristes(monde);
  const base = ms.reduce((a, m) => a + m.niveau, 0) / Math.max(1, ms.length) - G.baisseBase;
  const i = g.intensite;
  // Préparation de chacun (échec éventuel compris), puis avance RELATIVE à la moyenne des motoristes : mieux préparé que les autres =
  // devant, moins bien = derrière ; la préparation de tous ne fait pas monter les niveaux (sinon tout le monde finit au plafond).
  const prep = new Map(ms.map((m) => {
    const f = tirageLocal(monde, 'moteur.generation', g.id, m.id);
    const p = m.preparation?.generation === g.id ? m.preparation : undefined;
    let points = p?.points ?? 0;
    const echec = f.chance(p && p.semaines ? G.echecMaximal * (p.semainesMax / p.semaines) : 0);
    if (echec) points *= 1 - G.perteEchec;
    const fort = p?.orientation ?? AXES_MOTEUR[Math.floor(f.suivant() * AXES_MOTEUR.length)]!;
    return [m.id, { points, echec, alea: f.normale(0, G.aleaSigma), effort: p?.effort ?? 'aucun' as const, profil: profilTire(f, PROFIL_MOTEUR.ecartGeneration, fort, PROFIL_MOTEUR.bonusOrientation) }];
  }));
  const moyennePrep = [...prep.values()].reduce((a, x) => a + x.points, 0) / Math.max(1, ms.length);
  for (const m of ms) {
    const { points: prepa, echec, alea, effort, profil } = prep.get(m.id)!;
    m.profil = profil;
    const avant = m.niveau;
    m.niveau = r3(Math.max(BORNES_CARACTERISTIQUE.min, Math.min(BORNES_CARACTERISTIQUE.max, (1 - i) * avant + i * (base + prepa - moyennePrep + alea))));
    m.effortGeneration = effort;
    delete m.preparation; delete m.aduoReport;
    const usine = usineDe(monde, m.id);
    ajouterEvenement(monde, {
      type: 'moteur.reforme', acteurs: [{ id: m.id, role: 'motoriste' }, ...(usine ? [{ id: usine.id, role: 'ecurie' }] : [])], importance: 3, visibilite: 'public',
      causes: [], contexte: { generation: g.id, avant: r3(avant), apres: m.niveau, intensite: i, preparation: r3(prepa), echec, alea: r3(alea), profil },
      texte: `Nouveau moteur ${m.nom} ${g.annee} : ${echec ? 'le programme le plus ambitieux a mal tourné ; ' : ''}niveau ${m.niveau.toFixed(1).replace('.', ',')}, point fort : ${LIBELLES_AXES_MOTEUR[pointFort(profil)].toLowerCase()}.`,
    });
  }
  // Les clientes passent chez le fournisseur choisi pour cette génération.
  for (const e of ecuries(monde)) {
    if (e.motoristeFutur?.generation === g.id) { e.motoriste = e.motoristeFutur.motoriste; delete e.motoristeFutur; }
  }
  for (const x of generations(monde)) if (x.statut === 'en_vigueur') x.statut = 'terminee';
  g.statut = 'en_vigueur';
}
