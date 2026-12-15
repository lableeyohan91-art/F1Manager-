/**
 * Phase 12a — pièces des voitures : création de départ, installation, historique borné (D-170).
 */

import { CONVERSION_DEPART, EFFICACITE_REFERENCE, FABRICATION, FRONTIERE, PIECES, TYPES_PIECES, type TypePiece } from '../../balance/monoplaces';
import { savoir } from '../technique/acces';
import { invaliderVoitures } from './physique';
import { idsTries, table, type Entite, type Monde } from '../../core/monde';
import { TABLES, type PieceVoiture, type Voiture, type VoitureDonnees } from '../../model/types';

/** Versions conservées par écurie et par type de pièce (volumes bornés) : l'installée et les plus récentes. */
export const VERSIONS_CONSERVEES = 4;

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const r2 = (x: number) => Math.round(x * 100) / 100;

/**
 * Pièces de départ d'une voiture, à partir de ses notes de voitures.csv (conversion unique, CONVERSION_DEPART) : efficacité selon les
 * notes liées à la pièce ; concept des ailerons selon l'écart entre virages rapides et vitesse de pointe (une voiture rapide en ligne
 * droite part d'ailerons « faible traînée »).
 */
export function piecesDepart(d: VoitureDonnees): Omit<PieceVoiture, 'id'>[] {
  const brut = d as unknown as Record<string, number>;
  // D-175 : sans note de motricité (anciennes données, migration), la note des virages lents.
  const note = (k: string) => brut[k] ?? (k === 'motricite' ? brut['viragesLents'] : undefined) ?? CONVERSION_DEPART.noteReference;
  const c = CONVERSION_DEPART;
  return TYPES_PIECES.map((type) => {
    const notes = c.notes[type];
    const moyenne = notes.reduce((a, k) => a + note(k), 0) / notes.length;
    const moy = (ks: readonly string[]) => ks.reduce((a, k) => a + note(k), 0) / ks.length;
    const concept = borner(c.conceptParPoint * (moy(c.conceptPlus[type]) - moy(c.conceptMoins[type])), -c.conceptMax, c.conceptMax);
    return { ecurie: d.ecurie, type, version: 1, efficacite: r2(EFFICACITE_REFERENCE + c.parPoint * (moyenne - c.noteReference)), concept: r2(concept), reglement: '', saison: 0, installee: true, stock: FABRICATION.stockDepart };
  });
}

/** Ajoute une version de pièce à la table (identifiant stable : écurie, type, version). */
export function ajouterPiece(monde: Monde, p: Omit<PieceVoiture, 'id'>): PieceVoiture {
  const id = `pce_${p.ecurie.replace(/^eq_/, '')}_${p.type}_${p.version}`;
  const piece: PieceVoiture = { id, ...p };
  table(monde, TABLES.pieces)[id] = piece as unknown as Entite;
  invaliderVoitures(monde);
  return piece;
}

/** Création, à la naissance du monde (ou à la migration d'une ancienne partie), de la voiture et de ses six pièces. */
export function creerVoitureEtPieces(monde: Monde, d: VoitureDonnees): void {
  const v: Voiture = { id: d.id, ecurie: d.ecurie, fiabilite: d.fiabilite, gestionPneus: d.gestionPneus, verification: d.verification };
  table(monde, TABLES.voitures)[v.id] = v as unknown as Entite;
  const pieces = piecesDepart(d).map((p) => ajouterPiece(monde, p));
  // Savoir de départ cohérent avec les pièces (FRONTIERE.margeDepart) : sinon toutes les écuries auraient la même frontière.
  const parDomaine = new Map<string, number[]>();
  for (const p of pieces) {
    const part = Math.min(FRONTIERE.partMaxDepart, Math.max(0, (p.efficacite + FRONTIERE.margeDepart - FRONTIERE.min) / FRONTIERE.etendue));
    const s = -FRONTIERE.echelleSavoir * Math.log(1 - part);
    for (const dom of PIECES[p.type as TypePiece].domaines) parDomaine.set(dom, [...(parDomaine.get(dom) ?? []), s]);
  }
  for (const [dom, liste] of parDomaine) savoir(monde, d.ecurie, dom).fondamental = r2(liste.reduce((a, b) => a + b, 0) / liste.length);
}

/** Versions d'une pièce d'une écurie, de la plus ancienne à la plus récente. */
export function versions(monde: Monde, idEcurie: string, type: TypePiece): PieceVoiture[] {
  const t = table(monde, TABLES.pieces);
  return idsTries(t).map((id) => t[id] as unknown as PieceVoiture).filter((p) => p.ecurie === idEcurie && p.type === type).sort((a, b) => a.version - b.version);
}

/** Installe une version (une seule installée par type) et borne l'historique. */
export function installer(monde: Monde, piece: PieceVoiture): void {
  const liste = versions(monde, piece.ecurie, piece.type as TypePiece);
  for (const p of liste) { p.installee = p.id === piece.id; delete p.sur; }
  invaliderVoitures(monde);
  const t = table(monde, TABLES.pieces);
  const aGarder = new Set([piece.id, ...liste.filter((p) => p.conceptionSeule || p.sur?.length).map((p) => p.id), ...liste.slice(-VERSIONS_CONSERVEES).map((p) => p.id)]);
  for (const p of liste) if (!aGarder.has(p.id)) delete t[p.id];
}

/** D-237 : la version est-elle montée sur la voiture `n` (1 ou 2) ? Sans `sur` (ancien format), une version installée équipe les deux. */
export const surVoiture = (p: PieceVoiture, n: number) => (p.sur ? p.sur.includes(n) : p.installee);

/** D-237 : pièces montées sur une voiture de l'écurie (1 ou 2). */
export function piecesVoiture(monde: Monde, idEcurie: string, n: number): PieceVoiture[] {
  return (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.ecurie === idEcurie && surVoiture(p, n));
}

/**
 * D-237 : monte une version sur une seule voiture ; la version qui y était passe sur l'autre voiture seulement (ou au garage).
 * `installee` suit la voiture 1 (référence des estimations).
 */
export function monterSur(monde: Monde, piece: PieceVoiture, n: number): void {
  const liste = versions(monde, piece.ecurie, piece.type as TypePiece);
  for (const p of liste) {
    const voitures = [1, 2].filter((k) => surVoiture(p, k) && !(k === n && p.id !== piece.id));
    if (p.id === piece.id && !voitures.includes(n)) voitures.push(n);
    p.sur = voitures.sort();
    // D-238 : un exemplaire neuf monté sur la voiture `n` remplace la pièce réparée en urgence.
    if (p.abimeeSur?.includes(n)) { p.abimeeSur = p.abimeeSur.filter((k) => k !== n); if (!p.abimeeSur.length) delete p.abimeeSur; }
    p.installee = voitures.includes(1);
  }
  invaliderVoitures(monde);
  elaguer(monde, piece.ecurie, piece.type as TypePiece, liste);
}

/** D-237 : historique borné : garde les versions montées, en réserve ou à fabriquer, et les `VERSIONS_CONSERVEES` plus récentes. */
export function elaguer(monde: Monde, idEcurie: string, type: TypePiece, liste = versions(monde, idEcurie, type)): void {
  const t = table(monde, TABLES.pieces);
  // Les réserves d'une version ancienne (ni montée ni parmi les plus récentes) sont abandonnées : volumes bornés.
  const montees = new Set(liste.filter((p) => p.sur?.length || p.installee || p.conceptionSeule).map((p) => p.id));
  const aGarder = new Set([...montees, ...liste.slice(-VERSIONS_CONSERVEES).map((p) => p.id)]);
  // D-334 : tant qu'un paquet ambitieux attend son verdict, les réserves sont gardées (pour pouvoir revenir en arrière).
  if (liste.some((p) => p.verdict)) for (const p of liste) if ((p.stock ?? 0) > 0) aGarder.add(p.id);
  for (const p of liste) if (!aGarder.has(p.id)) delete t[p.id];
}
