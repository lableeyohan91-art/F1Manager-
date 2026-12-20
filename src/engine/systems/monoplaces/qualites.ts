/**
 * Refonte de l'onglet Technique (fiche docs/systemes/fiche-onglet-technique.md) : lectures pour rendre la voiture « parlante ». Rang de
 * chaque qualité sur la grille, qualités déterminantes au prochain circuit, effet prévu d'un projet sur ces rangs, position d'une pièce
 * sur la grille. Module pur de lecture : aucune écriture, aucun hasard ; mêmes estimations que l'avis du responsable technique.
 */
import { PIECES, POSITION_PIECE, QUALITES_IMPORTANCE, QUALITES_VOITURE, type TypePiece } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Circuit, type Ecurie, type GrandPrix, type PieceVoiture } from '../../model/types';
import { besoinRefroidissement, parametresVoiture, piecesInstallees, type ParametresVoiture } from './physique';
import { avecPiece, efficaciteAttendue, motifRefusProjet, parcourirRechercheDT, versionEnRoute, voitureDeReference } from './conception';
import { teamPrincipal } from '../humain/decision';

export type IdQualite = (typeof QUALITES_VOITURE)[number]['id'];
export interface QualiteVoiture { id: IdQualite; libelle: string; aide: string; valeur: number; rang: number; nombre: number; importance: 0 | 1 | 2 }

const actives = (monde: Monde) => (Object.values(table(monde, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.statut === 'active');
const valeur = (p: ParametresVoiture, param: string) => (p as unknown as Record<string, number>)[param] ?? 0;

/** Prochain Grand Prix non couru (ou undefined). */
export function prochainCircuit(monde: Monde): Circuit | undefined {
  const g = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((x) => !x.termine).sort((a, b) => a.saison - b.saison || a.semaine - b.semaine)[0];
  return g ? (table(monde, TABLES.circuits)[g.circuit] as unknown as Circuit | undefined) : undefined;
}

/**
 * Importance de chaque qualité sur un circuit : influence d'un écart typique de la grille sur le temps au tour (dérivée du circuit × écart
 * type de la qualité sur la grille) ; le refroidissement compte s'il manque de la marge à une voiture moyenne.
 */
function importances(monde: Monde, circuit: Circuit | undefined, params: ParametresVoiture[]): Record<string, 0 | 1 | 2> {
  const res: Record<string, 0 | 1 | 2> = {};
  if (!circuit?.sensibilites) return res;
  const poids = QUALITES_VOITURE.map((q) => {
    const vals = params.map((p) => valeur(p, q.parametre));
    const m = vals.reduce((a, b) => a + b, 0) / vals.length;
    const et = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / vals.length);
    if (q.parametre === 'refroidissement') return { id: q.id, w: besoinRefroidissement(circuit) > m ? Infinity : 0 };
    return { id: q.id, w: Math.abs(circuit.sensibilites!.d1[q.parametre] ?? 0) * et };
  }).filter((x) => x.w > 0).sort((a, b) => b.w - a.w);
  poids.forEach((x, i) => { res[x.id] = i < QUALITES_IMPORTANCE.cruciales ? 2 : i < QUALITES_IMPORTANCE.cruciales + QUALITES_IMPORTANCE.importantes ? 1 : 0; });
  return res;
}

/** Qualités de la voiture d'une écurie, classées sur la grille ; `remplacement` : paramètres supposés de cette voiture (effet prévu). */
export function qualitesVoiture(monde: Monde, idEcurie: string, remplacement?: ParametresVoiture, circuit: Circuit | undefined = prochainCircuit(monde)): QualiteVoiture[] {
  const ecs = actives(monde);
  const params = new Map(ecs.map((x) => [x.id, x.id === idEcurie && remplacement ? remplacement : parametresVoiture(monde, x)]));
  const imp = importances(monde, circuit, [...params.values()]);
  const nous = params.get(idEcurie);
  if (!nous) return [];
  return QUALITES_VOITURE.map((q) => {
    const v = valeur(nous, q.parametre);
    const rang = 1 + [...params.entries()].filter(([id, p]) => id !== idEcurie && q.sens * valeur(p, q.parametre) > q.sens * v + 1e-9).length;
    return { id: q.id, libelle: q.libelle, aide: q.aide, valeur: v, rang, nombre: ecs.length, importance: imp[q.id] ?? 0 };
  });
}

/** Effet prévu d'un projet (pièce, orientation) sur les rangs : qualités avant / après, selon l'efficacité attendue. */
export function effetPrevuProjet(monde: Monde, e: Ecurie, type: TypePiece, concept: number): { avant: QualiteVoiture[]; apres: QualiteVoiture[] } {
  // D-321 : « avant » = la voiture avec la version déjà en route de cette pièce (si elle existe) : l'effet prévu est celui du projet seul.
  const ref = voitureDeReference(monde, e, type);
  const apres = avecPiece(monde, e, type, efficaciteAttendue(monde, e, type, concept), concept);
  return { avant: versionEnRoute(monde, e.id, type) ? qualitesVoiture(monde, e.id, ref) : qualitesVoiture(monde, e.id), apres: qualitesVoiture(monde, e.id, apres) };
}

/** Position d'une pièce sur la grille (efficacité comparée aux pièces du même type montées chez les autres). */
export function positionPiece(monde: Monde, idEcurie: string, type: TypePiece): { rang: number; nombre: number; mot: 'en avance' | 'dans la moyenne' | 'en retard' } | null {
  const toutes = (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.installee && x.type === type);
  const nous = piecesInstallees(monde, idEcurie).find((x) => x.type === type);
  if (!nous || !toutes.length) return null;
  const rang = 1 + toutes.filter((x) => x.ecurie !== idEcurie && x.efficacite > nous.efficacite + 1e-9).length;
  const n = toutes.length;
  return { rang, nombre: n, mot: rang <= Math.ceil(n * POSITION_PIECE.tiers) ? 'en avance' : rang > n - Math.ceil(n * POSITION_PIECE.tiers) ? 'en retard' : 'dans la moyenne' };
}

/**
 * D-344 (mesure D-343 : sans recherche, −407 points sur 10 saisons) — recherche que lancerait le directeur technique cette semaine dans ce
 * pôle, avec exactement sa règle et son tirage (`parcourirRechercheDT`) ; null s'il n'en lancerait pas (place à la conception).
 * Correction du 20/12 : une première version désignait toujours la pièce la plus en retard ; elle concentrait les recherches sur les mêmes
 * pièces et coûtait environ 490 points sur 10 saisons face au choix du directeur technique.
 */
export function rechercheAConseiller(monde: Monde, idEcurie: string, pole: 'aero' | 'conception'): { piece: TypePiece; horizon: string } | null {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e) return null;
  const auteur = teamPrincipal(monde, idEcurie)?.id;
  let res: { piece: TypePiece; horizon: string } | null = null;
  parcourirRechercheDT(monde, e, (prm) => {
    if (auteur && motifRefusProjet(monde, auteur, prm)) return false;
    if (!res && PIECES[prm.type].pole === pole) res = { piece: prm.type, horizon: prm.recherche };
    return true;
  });
  return res;
}
