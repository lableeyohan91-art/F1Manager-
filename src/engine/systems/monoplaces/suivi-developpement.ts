/**
 * D-274 — relevé du développement de la saison, pour le bilan de fin de saison (versions conçues, fabriquées, jamais fabriquées, casses).
 * Aucune règle de jeu : de simples compteurs, une seule saison gardée par voiture (volume borné).
 */
import { table, type Monde } from '../../core/monde';
import { TABLES, type PieceVoiture, type SuiviDeveloppement, type Voiture } from '../../model/types';

const r2 = (x: number) => Math.round(x * 100) / 100;

export function voitureDe(monde: Monde, idEcurie: string): Voiture | undefined {
  return (Object.values(table(monde, TABLES.voitures)) as unknown as Voiture[]).find((v) => v.ecurie === idEcurie);
}

/** Relevé de la saison en cours (recréé au changement d'année). */
export function suiviDeveloppement(monde: Monde, idEcurie: string): SuiviDeveloppement | undefined {
  const v = voitureDe(monde, idEcurie);
  if (!v) return undefined;
  if (!v.devAnnee || v.devAnnee.annee !== monde.date.annee) {
    // Le relevé de la saison écoulée est gardé jusqu'à l'émission de son bilan (ordre des systèmes de la semaine 1 indifférent).
    if (v.devAnnee && v.devAnnee.annee === monde.date.annee - 1) v.devPrecedent = v.devAnnee;
    v.devAnnee = { annee: monde.date.annee, debut: {}, concues: {}, coutConcues: {}, fabriquees: {}, coutFabriquees: {}, departsAbimes: 0, cassees: 0 };
  }
  return v.devAnnee;
}

/** Une version vient d'être conçue (coût du projet gardé sur la version). */
export function noterConception(monde: Monde, piece: PieceVoiture, coutMEUR: number): void {
  piece.coutConceptionMEUR = r2(coutMEUR);
  const s = suiviDeveloppement(monde, piece.ecurie);
  if (!s) return;
  s.concues[piece.type] = (s.concues[piece.type] ?? 0) + 1;
  s.coutConcues[piece.type] = r2((s.coutConcues[piece.type] ?? 0) + coutMEUR);
}

/** Première fabrication d'une version conçue cette saison. */
export function noterFabrication(monde: Monde, piece: PieceVoiture): void {
  if (!piece.conceptionSeule || piece.saison !== monde.date.annee || piece.coutConceptionMEUR === undefined) return;
  const s = suiviDeveloppement(monde, piece.ecurie);
  if (!s) return;
  s.fabriquees[piece.type] = (s.fabriquees[piece.type] ?? 0) + 1;
  s.coutFabriquees[piece.type] = r2((s.coutFabriquees[piece.type] ?? 0) + piece.coutConceptionMEUR);
}
