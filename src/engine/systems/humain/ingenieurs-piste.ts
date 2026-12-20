/**
 * D-302 (lot 1) — ingénieurs de piste (fiche docs/systemes/fiche-ingenieurs-de-piste.md, §9).
 * - chaque écurie a deux ingénieurs de piste (postes individualisés) ; chaque pilote titulaire en a un, affecté par la commande commune
 *   `equipe.binome` (le joueur pour son écurie, toujours lui ; l'IA pour les autres, avec la même validation) ;
 * - un binôme a une synergie (0–100) qui grandit à chaque Grand Prix couru ensemble, plus vite si les deux communiquent bien ;
 * - aux essais libres, la note « réglages » de l'ingénieur réduit l'erreur de réglage et sa note « analyse » l'erreur d'estimation de
 *   l'usure, d'autant plus que la synergie est forte ; un pilote sans ingénieur règle moins bien sa voiture.
 */
import { BINOMES_REELS, INGENIEURS_PISTE as I, RADIO_INGENIEUR as R, SYNERGIE } from '../../balance/ingenieurs';
import { PHASES_SAISON } from '../../balance/calendrier';
import { NOTE_DEFAUT } from '../../balance/personnages';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { tirageLocal, type Systeme } from '../../core/moteur';
import { TABLES, type BinomeSynergie, type Ecurie, type GrandPrix, type Personne } from '../../model/types';
import { ecurieDuJoueur } from '../joueur/acces';
import { ecuriesActives } from '../saison/performance';
import { personneDe, pourvoirPostes } from './contrats';
import { lireEvenement } from '../memoire';
import { POSTES_INDIVIDUALISES } from '../../balance/monde';

const POSTE = 'ingenieur_piste' as const;
const NOMBRE = POSTES_INDIVIDUALISES.find((x) => x.poste === POSTE)?.nombre ?? 0;
const borner = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const idBinome = (pilote: string, ingenieur: string) => `bin_${pilote}_${ingenieur}`;
const binomes = (monde: Monde) => table(monde, TABLES.binomes) as unknown as Record<string, BinomeSynergie>;
const personnes = (monde: Monde) => Object.values(table(monde, TABLES.personnes)) as unknown as Personne[];

/** Ingénieurs de piste actifs d'une écurie (par identifiant). */
export function ingenieursPiste(monde: Monde, idEcurie: string): Personne[] {
  return personnes(monde).filter((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === POSTE).sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** Pilotes titulaires actifs d'une écurie (par identifiant). */
function titulaires(monde: Monde, idEcurie: string): Personne[] {
  return personnes(monde).filter((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** Ingénieur de piste affecté au pilote, s'il est toujours ingénieur de piste actif dans la même écurie (sinon : aucun). */
export function ingenieurDe(monde: Monde, idPilote: string): Personne | undefined {
  const p = personneDe(monde, idPilote);
  if (!p?.ecurie) return undefined;
  const e = table(monde, TABLES.ecuries)[p.ecurie] as unknown as Ecurie | undefined;
  const ing = e?.binomes?.[p.id] ? personneDe(monde, e.binomes[p.id]!) : undefined;
  return ing && ing.statut === 'actif' && ing.ecurie === p.ecurie && ing.poste === POSTE ? ing : undefined;
}

/** Synergie (0–100) du binôme, 0 s'ils n'ont jamais travaillé ensemble. */
export function synergie(monde: Monde, idPilote: string, idIngenieur: string): number {
  return binomes(monde)[idBinome(idPilote, idIngenieur)]?.synergie ?? 0;
}

/** Palier affiché d'une synergie (Nouveau binôme, Bonne entente, Binôme soudé, Légendaire). */
export function palierSynergie(s: number): string {
  return SYNERGIE.paliers.find((x) => s >= x.min)?.libelle ?? SYNERGIE.paliers[SYNERGIE.paliers.length - 1]!.libelle;
}

/** Multiplicateurs (sans unité) de l'erreur de réglage et de l'erreur d'estimation de l'usure d'un pilote, selon son ingénieur. */
export function effetsIngenieur(monde: Monde, p: Personne): { reglages: number; analyse: number; ingenieur?: string; synergie: number } {
  const ing = ingenieurDe(monde, p.id);
  if (!ing) return { reglages: I.sansIngenieurReglages, analyse: I.sansIngenieurAnalyse, synergie: 0 };
  const s = synergie(monde, p.id, ing.id);
  const poids = I.poidsSansSynergie + (1 - I.poidsSansSynergie) * (s / 100);
  const facteur = (note: number, effet: number) => borner(1 - effet * ((note - I.noteReference) / I.echelleNote) * poids, I.facteurMin, I.facteurMax);
  return {
    reglages: facteur(ing.competences['reglages'] ?? NOTE_DEFAUT, I.effetReglages),
    analyse: facteur(ing.competences['analyse'] ?? NOTE_DEFAUT, I.effetAnalyse),
    ingenieur: ing.id, synergie: s,
  };
}

/**
 * D-338 (lot 2) — l'ingénieur pendant la course : multiplicateur (sans unité) du risque d'erreur sous pression (note sang-froid de
 * l'ingénieur) et baisse (probabilité) de la désobéissance aux consignes (note communication), selon la synergie (`RADIO_INGENIEUR`).
 * Paramètre de laboratoire `ingenieurs.radio` = 0 : aucun effet (1 et 0).
 */
export function radioIngenieur(monde: Monde, p: Personne): { calme: number; moinsDesobeir: number } {
  if (parametre(monde, 'ingenieurs.radio', 1) <= 0) return { calme: 1, moinsDesobeir: 0 };
  const ing = ingenieurDe(monde, p.id);
  if (!ing) return { calme: R.calmeSansIngenieur, moinsDesobeir: 0 };
  const s = synergie(monde, p.id, ing.id);
  const poids = I.poidsSansSynergie + (1 - I.poidsSansSynergie) * (s / 100);
  return {
    calme: borner(1 - R.calmeParPoint * ((ing.traits['sangFroid'] ?? NOTE_DEFAUT) - I.noteReference) * poids, R.calmeMin, R.calmeMax),
    moinsDesobeir: R.desobeissanceParPointCommunication * ((ing.competences['communication'] ?? NOTE_DEFAUT) - I.noteReference) + R.desobeissanceParSynergie * (s / 100),
  };
}

/**
 * D-338 (lot 2) — conflit dans un binôme après une consigne d'équipe vécue (`cause` : événement de la course) : la synergie baisse
 * (place cédée : `perteCede` ; désobéissance : `perteDesobeissance`, et souvenir « conflit » de l'ingénieur envers son pilote).
 * Événement `equipe.binome.conflit` avec ses causes. Sans ingénieur affecté : rien.
 */
export function conflitBinome(monde: Monde, idPilote: string, nature: 'cede' | 'desobeissance', cause: string): void {
  const ing = ingenieurDe(monde, idPilote);
  if (!ing) return;
  const b = binomes(monde)[idBinome(idPilote, ing.id)];
  if (!b) return;
  const perte = nature === 'cede' ? R.perteCede : R.perteDesobeissance;
  const avant = b.synergie;
  b.synergie = Math.max(0, Math.round((b.synergie - perte) * 10) / 10);
  const ev = ajouterEvenement(monde, {
    type: 'equipe.binome.conflit', acteurs: [{ id: idPilote, role: 'pilote' }, { id: ing.id, role: 'ingenieur' }], importance: 1, visibilite: 'prive', causes: [cause],
    contexte: { nature, synergieAvant: avant, synergieApres: b.synergie, cause: nature === 'cede' ? 'place_cedee' : 'desobeissance' },
  });
  if (nature === 'desobeissance') lireEvenement(monde, ing.id, idPilote, 'conflit', ev.id);
}

/** Clé du dernier Grand Prix couru (saison × 100 + manche ; 0 si aucun). */
function cleDernierGp(monde: Monde): number {
  let k = 0;
  for (const g of Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]) if (g.termine) k = Math.max(k, g.saison * 100 + g.manche);
  return k;
}

/** Crée (ou retrouve) la fiche de synergie d'un binôme qui se forme : un binôme reformé reprend sa synergie, érodée pendant la séparation. */
function formerBinome(monde: Monde, pilote: string, ingenieur: string, depart: number): void {
  const t = binomes(monde);
  const id = idBinome(pilote, ingenieur);
  const dernier = cleDernierGp(monde);
  if (t[id]) { t[id]!.dernier = dernier; return; }
  t[id] = { id, pilote, ingenieur, synergie: depart, grandsPrix: 0, dernier };
}

/* ===================================================================== Commande commune */

export function motifRefusBinome(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const e = table(monde, TABLES.ecuries)[String(prm['ecurie'] ?? '')] as unknown as Ecurie | undefined;
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  const a = personneDe(monde, auteur);
  if (!a || a.statut !== 'actif' || a.ecurie !== e.id || !['team_principal', 'directeur_sportif'].includes(a.poste ?? '')) return 'Seuls le team principal et le directeur sportif affectent les ingénieurs de piste.';
  const p = personneDe(monde, String(prm['pilote'] ?? ''));
  if (!p || p.statut !== 'actif' || p.ecurie !== e.id || p.poste !== 'pilote_titulaire') return 'Pilote titulaire inconnu dans cette écurie.';
  const ing = personneDe(monde, String(prm['ingenieur'] ?? ''));
  if (!ing || ing.statut !== 'actif' || ing.ecurie !== e.id || ing.poste !== POSTE) return 'Ingénieur de piste inconnu dans cette écurie.';
  return null;
}

/**
 * Affecte l'ingénieur au pilote. S'il suivait déjà l'autre titulaire, les deux pilotes échangent leurs ingénieurs (l'autre reprend
 * l'ancien ingénieur de ce pilote, s'il en avait un). Événement `equipe.binome`.
 */
export function appliquerBinome(monde: Monde, auteur: string, idEcurie: string, pilote: string, ingenieur: string): void {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie;
  const b = (e.binomes ??= {});
  const ancien = ingenieurDe(monde, pilote)?.id;
  if (ancien === ingenieur) return;
  for (const autre of Object.keys(b).sort()) {
    if (autre === pilote || b[autre] !== ingenieur) continue;
    if (ancien) { b[autre] = ancien; formerBinome(monde, autre, ancien, SYNERGIE.nouveau); } else delete b[autre];
  }
  b[pilote] = ingenieur;
  formerBinome(monde, pilote, ingenieur, SYNERGIE.nouveau);
  ajouterEvenement(monde, {
    type: 'equipe.binome', acteurs: [{ id: idEcurie, role: 'ecurie' }, { id: pilote, role: 'pilote' }, { id: ingenieur, role: 'ingenieur' }, { id: auteur, role: 'decideur' }],
    importance: 1, visibilite: 'prive', contexte: { synergie: Math.round(synergie(monde, pilote, ingenieur)), ...(ancien ? { ancien } : {}) },
  });
}

/** D-302 : affectation d'un ingénieur de piste à un pilote titulaire (joueur ; l'IA passe par la même validation). */
export const commandeBinome: DefinitionCommande = {
  type: 'equipe.binome',
  valider: (monde, c) => motifRefusBinome(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    appliquerBinome(monde, c.auteur, String(c.parametres['ecurie']), String(c.parametres['pilote']), String(c.parametres['ingenieur']));
  },
};

/** Pilotes titulaires de l'écurie sans ingénieur de piste affecté (lu par la décision du joueur et par l'IA). */
export function pilotesSansIngenieur(monde: Monde, idEcurie: string): Personne[] {
  return titulaires(monde, idEcurie).filter((p) => !ingenieurDe(monde, p.id));
}

/** IA : affecte à chaque titulaire sans ingénieur le meilleur ingénieur libre de l'écurie (notes, puis synergie déjà acquise). */
function affecterIa(monde: Monde, e: Ecurie): void {
  const decideur = personnes(monde).filter((p) => p.statut === 'actif' && p.ecurie === e.id && (p.poste === 'team_principal' || p.poste === 'directeur_sportif'))
    .sort((a, b) => (a.poste === b.poste ? (a.id < b.id ? -1 : 1) : a.poste === 'team_principal' ? -1 : 1))[0];
  if (!decideur) return;
  for (const p of pilotesSansIngenieur(monde, e.id)) {
    const pris = new Set(titulaires(monde, e.id).map((t) => ingenieurDe(monde, t.id)?.id).filter(Boolean));
    const choix = ingenieursPiste(monde, e.id).filter((x) => !pris.has(x.id))
      .map((x) => ({ x, score: ((x.competences['reglages'] ?? NOTE_DEFAUT) + (x.competences['analyse'] ?? NOTE_DEFAUT)) / 2 + I.choixIaPointsParSynergie * synergie(monde, p.id, x.id) }))
      .sort((a, b) => b.score - a.score || (a.x.id < b.x.id ? -1 : 1))[0];
    if (!choix) return;
    const prm = { ecurie: e.id, pilote: p.id, ingenieur: choix.x.id };
    if (!motifRefusBinome(monde, decideur.id, prm)) appliquerBinome(monde, decideur.id, e.id, p.id, choix.x.id);
  }
}

/** Affectations périmées (pilote qui n'est plus titulaire de l'écurie, ingénieur parti) : retirées, pour qu'aucun ingénieur ne compte deux fois. */
function nettoyerAffectations(monde: Monde, e: Ecurie): void {
  if (!e.binomes) return;
  for (const pilote of Object.keys(e.binomes).sort()) {
    const p = personneDe(monde, pilote);
    if (!p || p.statut !== 'actif' || p.ecurie !== e.id || p.poste !== 'pilote_titulaire' || !ingenieurDe(monde, pilote)) delete e.binomes[pilote];
  }
}

/** Synergie : + un gain par Grand Prix couru ensemble depuis le dernier compté (rendements décroissants, selon la communication). */
function faireGrandirSynergies(monde: Monde, annee: number): void {
  // Seuls les Grands Prix de la saison (et de la précédente, pour la semaine de passage) peuvent être nouveaux : le système passe chaque semaine.
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && g.saison >= annee - 1).sort((a, b) => a.saison - b.saison || a.manche - b.manche);
  if (!gps.length) return;
  for (const e of ecuriesActives(monde)) for (const p of titulaires(monde, e.id)) {
    const ing = ingenieurDe(monde, p.id);
    const rec = ing && binomes(monde)[idBinome(p.id, ing.id)];
    if (!ing || !rec) continue;
    const com = ((p.competences['communication'] ?? NOTE_DEFAUT) + (ing.competences['communication'] ?? NOTE_DEFAUT)) / 2;
    const gain = SYNERGIE.gainParGp * Math.max(0, 1 + SYNERGIE.gainCommunicationParPoint * (com - I.noteReference));
    for (const g of gps) {
      const cle = g.saison * 100 + g.manche;
      if (cle <= rec.dernier || !g.resultats.some((r) => r.pilote === p.id)) continue;
      rec.synergie = Math.round(Math.min(100, rec.synergie + gain * (1 - rec.synergie / 100)) * 100) / 100;
      rec.grandsPrix++;
      rec.dernier = cle;
    }
  }
}

/** Fin de saison : les binômes séparés s'érodent, les plus faibles sont oubliés ; au plus `parPilote` binômes gardés par pilote. */
function eroderSynergies(monde: Monde): void {
  const t = binomes(monde);
  const actifs = new Set<string>();
  for (const e of ecuriesActives(monde)) for (const p of titulaires(monde, e.id)) { const ing = ingenieurDe(monde, p.id); if (ing) actifs.add(idBinome(p.id, ing.id)); }
  const parPilote = new Map<string, BinomeSynergie[]>();
  for (const id of idsTries(t as unknown as Record<string, Entite>)) {
    const b = t[id]!;
    if (!personneDe(monde, b.pilote) || !personneDe(monde, b.ingenieur)) { delete t[id]; continue; }
    if (!actifs.has(id)) b.synergie = Math.round(b.synergie * (1 - SYNERGIE.erosionSepares) * 100) / 100;
    if (!actifs.has(id) && b.synergie < SYNERGIE.oubli) { delete t[id]; continue; }
    parPilote.set(b.pilote, [...(parPilote.get(b.pilote) ?? []), b]);
  }
  for (const liste of parPilote.values()) {
    liste.sort((a, b) => Number(actifs.has(b.id)) - Number(actifs.has(a.id)) || b.synergie - a.synergie || (a.id < b.id ? -1 : 1));
    for (const b of liste.slice(SYNERGIE.parPilote)) delete t[b.id];
  }
}

/**
 * Système hebdomadaire (avant les Grands Prix de la semaine) : ingénieurs manquants recrutés (anciennes sauvegardes, départs),
 * affectations de l'IA, synergie des Grands Prix courus, érosion en fin de saison.
 */
export const systemeIngenieursPiste: Systeme = {
  nom: 'equipe.ingenieursPiste',
  executer({ monde, date }) {
    if (NOMBRE > 0 && ecuriesActives(monde).some((e) => ingenieursPiste(monde, e.id).length < NOMBRE)) pourvoirPostes(monde, true, [POSTE]);
    const joueur = ecurieDuJoueur(monde);
    for (const e of ecuriesActives(monde)) {
      nettoyerAffectations(monde, e);
      if (e.id !== joueur) affecterIa(monde, e);
    }
    faireGrandirSynergies(monde, date.annee);
    if (date.semaine === PHASES_SAISON.finDeSaison.debut) eroderSynergies(monde);
  },
};

/** Monde de départ : chaque titulaire reçoit un ingénieur de son écurie, avec une synergie tirée (binômes déjà formés en 2026). */
export function initialiserBinomes(monde: Monde, reels: readonly { pilote: string; ingenieur: string; saisons: number }[] = []): void {
  // D-341 : binômes réels d'abord (synergie selon les saisons passées ensemble), puis les autres comme avant.
  const pris = new Set<string>();
  for (const b of reels) {
    const p = personneDe(monde, b.pilote), ing = personneDe(monde, b.ingenieur);
    if (!p?.ecurie || !ing || ing.ecurie !== p.ecurie) continue;
    const e = table(monde, TABLES.ecuries)[p.ecurie] as unknown as Ecurie | undefined;
    if (!e) continue;
    (e.binomes ??= {})[p.id] = ing.id;
    formerBinome(monde, p.id, ing.id, Math.min(BINOMES_REELS.max, BINOMES_REELS.base + BINOMES_REELS.parSaison * b.saisons));
    pris.add(p.id); pris.add(ing.id);
  }
  for (const e of ecuriesActives(monde)) {
    const ings = ingenieursPiste(monde, e.id).filter((x) => !pris.has(x.id));
    titulaires(monde, e.id).filter((x) => !pris.has(x.id)).forEach((p, i) => {
      const ing = ings[i];
      if (!ing) return;
      (e.binomes ??= {})[p.id] = ing.id;
      const f = tirageLocal(monde, 'ingenieurs.depart', p.id, ing.id);
      formerBinome(monde, p.id, ing.id, Math.round(SYNERGIE.departMin + f.suivant() * (SYNERGIE.departMax - SYNERGIE.departMin)));
    });
  }
}
