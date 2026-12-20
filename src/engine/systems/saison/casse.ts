/**
 * D-340 — risque d'accident d'un pilote et note « casse » (fiche `docs/systemes/fiche-d239-note-casse.md`).
 * Un seul calcul, lu par la course (tirage de l'accident), par l'affichage (fiche, rapport de recrutement) et par l'IA au recrutement.
 * Paramètre de laboratoire `casse.pilote` (1 par défaut) : 0 = facteur propre au pilote neutralisé (ancien calcul : régularité seule).
 */
import { CASSE_RECRUTEMENT, INCIDENT, NOTE_CASSE, RISQUE_PILOTE } from '../../balance/course';
import { CASSE, FABRICATION, PIECES } from '../../balance/monoplaces';
import { NOTE_DEFAUT, NOTE_MAX } from '../../balance/personnages';
import { parametre, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type GrandPrix, type Personne } from '../../model/types';

const borner = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Part de l'effet d'inexpérience qui s'applique (1 : pilote peu régulier ; 0 : très régulier, exempté). */
export function partInexperience(regularite: number): number {
  const K = RISQUE_PILOTE;
  return borner((K.regulariteExempte - regularite) / (K.regulariteExempte - K.regulariteSansExemption), 0, 1);
}

/** Facteur d'accident propre au pilote : inexpérience (sauf très réguliers) × goût du risque. 1 avec `casse.pilote` = 0. */
export function facteurAccidentPilote(monde: Monde, p: Personne): number {
  if (parametre(monde, 'casse.pilote', 1) <= 0) return 1;
  const K = RISQUE_PILOTE;
  const gp = p.carriere?.experience?.gp ?? 0;
  const inexp = 1 + K.debutant * Math.max(0, 1 - gp / K.gpApprentissage) * partInexperience(p.competences['regularite'] ?? NOTE_DEFAUT);
  const risque = borner(1 + K.parPointRisque * ((p.traits['risque'] ?? NOTE_DEFAUT) - K.risqueReference), K.risqueMin, K.risqueMax);
  return inexp * risque;
}

/** Risque d'accident d'une course type (sec, circuit de référence, conduite neutre), probabilité par course. */
export function risqueAccidentType(monde: Monde, p: Personne): number {
  return (INCIDENT.base + (NOTE_MAX - (p.competences['regularite'] ?? NOTE_DEFAUT)) * INCIDENT.parPoint) * facteurAccidentPilote(monde, p);
}

/** Note « casse » : A (casse presque jamais) à E (casse souvent). */
export function lettreCasse(risque: number): 'A' | 'B' | 'C' | 'D' | 'E' {
  const i = NOTE_CASSE.seuils.findIndex((s) => risque < s);
  return (['A', 'B', 'C', 'D', 'E'] as const)[i < 0 ? 4 : i]!;
}

/** Coût moyen des pièces cassées par un accident (M€), en approche de fabrication de l'IA. */
export function coutMoyenCasseMEUR(): number {
  const a = FABRICATION.approches[NOTE_CASSE.approche].cout;
  return Object.entries(CASSE.probabilites).reduce((s, [type, pr]) => s + pr * ((PIECES as Record<string, { coutUnitaireMEUR: number }>)[type]?.coutUnitaireMEUR ?? 0) * a, 0);
}

/** Bilan affiché : lettre, accidents attendus par saison, coût en pièces (M€), effet d'inexpérience encore actif. */
export function bilanCasse(monde: Monde, p: Personne, gpSaison: number): { lettre: ReturnType<typeof lettreCasse>; risque: number; accidentsSaison: number; coutSaisonMEUR: number; debutant: boolean } {
  const risque = risqueAccidentType(monde, p);
  const accidentsSaison = risque * gpSaison;
  const debutant = parametre(monde, 'casse.pilote', 1) > 0 && (p.carriere?.experience?.gp ?? 0) < RISQUE_PILOTE.gpApprentissage && partInexperience(p.competences['regularite'] ?? NOTE_DEFAUT) > 0;
  return { lettre: lettreCasse(risque), risque, accidentsSaison, coutSaisonMEUR: accidentsSaison * coutMoyenCasseMEUR(), debutant };
}

/** Terme du score de recrutement de l'IA (≤ 0) : argent des casses et points perdus sur abandon. 0 avec `casse.recrutement` = 0. */
export function termeCasseRecrutement(monde: Monde, e: Ecurie, p: Personne, niveau: number, gpSaison: number): number {
  if (parametre(monde, 'casse.recrutement', 1) <= 0 || !p.poste.startsWith('pilote')) return 0;
  const accidents = risqueAccidentType(monde, p) * gpSaison;
  const budgetPoste = Math.max(1, e.budgetMEUR * 0.05);
  const argent = (accidents * coutMoyenCasseMEUR()) / budgetPoste;
  const points = (niveau / NOTE_MAX) * (accidents / Math.max(1, gpSaison));
  return -(CASSE_RECRUTEMENT.poidsArgent * argent + CASSE_RECRUTEMENT.poidsPoints * points);
}

/** Accidents réels d'un pilote dans une saison (abandons « incident » des Grands Prix courus), recomptés depuis les résultats gardés. */
export function accidentsReels(monde: Monde, pilote: string, saison: number): number {
  let n = 0;
  for (const g of Object.values(monde.tables[TABLES.grandsPrix] ?? {}) as unknown as GrandPrix[]) {
    if (g.saison !== saison || !g.termine) continue;
    if (g.resultats?.some((r) => r.pilote === pilote && r.abandon === 'incident')) n++;
  }
  return n;
}
