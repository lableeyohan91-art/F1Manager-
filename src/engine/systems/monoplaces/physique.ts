/**
 * Phase 12a — performance physique d'une voiture sur un circuit (docs/systemes/phase-12-conception-detaillee.md §4, D-170).
 *
 * Paramètres de la voiture (en % de la voiture de référence du profil de vitesse) = somme des effets de ses pièces installées
 * (efficacité et concept) + puissance du motoriste − perte de puissance quand le refroidissement ne suffit pas.
 * Écart de temps au tour (%) = Σ (d1 × x + ½ × d2 × x²) / temps de référence, avec les sensibilités du circuit calculées par le profil de
 * vitesse sur son tracé réel (tools/circuits/sensibilites-voiture.mts). Module pur de lecture : aucune écriture, aucun hasard.
 */

import { PROFIL_MOTEUR } from '../../balance/monoplaces';
import { profilMoteur } from './moteur-reforme';
import { CASSE, COMPROMIS, EFFICACITE_REFERENCE, FATIGUE, MOTORISTE_PUISSANCE, PARAMETRES_SENSIBILITE, PIECES, REFROIDISSEMENT, SENSIBILITES_MOYENNES, type ParametreVoiture, type TypePiece } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Circuit, type Ecurie, type Motoriste, type PieceVoiture } from '../../model/types';

export type ParametresVoiture = Record<ParametreVoiture, number> & { refroidissement: number };

/** Pièces installées sur la voiture d'une écurie (une par type au plus). */
export function piecesInstallees(monde: Monde, idEcurie: string, voiture = 1): PieceVoiture[] {
  // D-237 : une version peut n'équiper qu'une voiture (`sur`) ; sans `sur` (ancien format), une version installée équipe les deux.
  return (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.ecurie === idEcurie && (p.sur ? p.sur.includes(voiture) : p.installee));
}

/** Effet d'une pièce sur les paramètres (en %, et en points de marge pour le refroidissement). */
export function effetPiece(type: TypePiece, efficacite: number, concept: number): Partial<ParametresVoiture> {
  const def = PIECES[type];
  const res: Partial<ParametresVoiture> = {};
  const ajouter = (k: string, x: number) => { (res as Record<string, number>)[k] = ((res as Record<string, number>)[k] ?? 0) + x; };
  for (const [k, x] of Object.entries(def.gain)) ajouter(k, (x as number) * (efficacite - EFFICACITE_REFERENCE));
  for (const [k, x] of Object.entries(def.compromis)) ajouter(k, (x as number) * concept * COMPROMIS.echelle);
  return res;
}

/**
 * Cache de calcul (jamais sauvegardé, sans effet sur les résultats) : paramètres de chaque voiture, valables pour la semaine en cours
 * tant qu'aucune pièce n'a changé. Toute écriture sur les pièces appelle `invaliderVoitures`.
 */
const cache = new WeakMap<Monde, { cle: string; voitures: Map<string, ParametresVoiture>; indices: Map<string, number> }>();
function cacheDe(monde: Monde) {
  const cle = `${monde.date.annee}-${monde.date.semaine}`;
  let c = cache.get(monde);
  if (!c || c.cle !== cle) { c = { cle, voitures: new Map(), indices: new Map() }; cache.set(monde, c); }
  return c;
}
export function invaliderVoitures(monde: Monde): void { cache.delete(monde); }
/** Valeur mise en cache pour la semaine (indices moyens, etc.). */
export function enCache(monde: Monde, cle: string, calcul: () => number): number {
  const c = cacheDe(monde);
  const v = c.indices.get(cle);
  if (v !== undefined) return v;
  const x = calcul();
  c.indices.set(cle, x);
  return x;
}

/** Paramètres de la voiture d'une écurie (écarts à la référence, en %), hors circuit. Copie : le résultat peut être modifié. */
export function parametresVoiture(monde: Monde, e: Ecurie, voiture = 1): ParametresVoiture {
  const c = cacheDe(monde);
  const cle = voiture === 1 ? e.id : `${e.id}|${voiture}`;
  let p = c.voitures.get(cle);
  if (!p) { p = calculerParametres(monde, e, voiture); c.voitures.set(cle, p); }
  return { ...p };
}

function calculerParametres(monde: Monde, e: Ecurie, voiture: number): ParametresVoiture {
  const res = Object.fromEntries(PARAMETRES_SENSIBILITE.map((k) => [k, 0])) as ParametresVoiture;
  res.refroidissement = REFROIDISSEMENT.margeReference;
  for (const p of piecesInstallees(monde, e.id, voiture)) {
    if (!(p.type in PIECES)) continue;
    // D-238 : une pièce cassée et réparée en urgence perd de l'efficacité sur cette voiture.
    const eff = p.efficacite - (p.abimeeSur?.includes(voiture) ? CASSE.penaliteEfficacite : 0);
    for (const [k, x] of Object.entries(effetPiece(p.type as TypePiece, eff, p.concept))) (res as Record<string, number>)[k]! += x as number;
  }
  const niveau = (table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined)?.niveau ?? MOTORISTE_PUISSANCE.niveauReference;
  res.puissance += MOTORISTE_PUISSANCE.pourcentParPoint * (niveau - MOTORISTE_PUISSANCE.niveauReference);
  // D-256 : profil du moteur (point fort) : puissance, reprise (motricité), sobriété (masse) ; l'énergie agit en course (recharge).
  const mot = table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined;
  if (mot) {
    const pr = profilMoteur(monde, mot);
    res.puissance += MOTORISTE_PUISSANCE.pourcentParPoint * pr.puissance;
    res.muMotricite += PROFIL_MOTEUR.motriciteParPoint * pr.reprise;
    res.masseKg += PROFIL_MOTEUR.masseParPoint * pr.sobriete;
  }
  return res;
}

/** Besoin de refroidissement d'un circuit (points) : chaleur du mois et altitude. Mois de 1 à 12 ; sans mois, moyenne de l'année. */
export function besoinRefroidissement(circuit: Pick<Circuit, 'temperatureMensuelle' | 'altitudeM'>, mois?: number): number {
  const t = circuit.temperatureMensuelle;
  const temp = !t ? REFROIDISSEMENT.temperatureNeutreC : mois ? t[mois - 1]! : t.reduce((a, b) => a + b, 0) / t.length;
  return (temp - REFROIDISSEMENT.temperatureNeutreC) * REFROIDISSEMENT.parDegre + Math.max(0, circuit.altitudeM) / REFROIDISSEMENT.altitudeParPoint;
}

/** Perte de puissance (%) quand la marge de refroidissement de la voiture ne couvre pas le besoin du circuit. */
export function perteRefroidissement(marge: number, besoin: number): number {
  return Math.max(0, besoin - marge) * REFROIDISSEMENT.perteParPoint;
}

/**
 * Écart de temps au tour (% ; positif = plus lent que la voiture de référence) d'une voiture de paramètres donnés sur un circuit.
 */
export function ecartTempsPct(p: ParametresVoiture, circuit: Pick<Circuit, 'sensibilites' | 'temperatureMensuelle' | 'altitudeM'>, mois?: number): number {
  // Circuit sans sensibilités propres (partie antérieure au format 31) : sensibilités moyennes des 30 circuits.
  const s = circuit.sensibilites ?? SENSIBILITES_MOYENNES;
  let dt = 0;
  for (const k of PARAMETRES_SENSIBILITE) {
    const x = k === 'puissance' ? p.puissance - perteRefroidissement(p.refroidissement, besoinRefroidissement(circuit, mois)) : p[k];
    dt += (s.d1[k] ?? 0) * x + 0.5 * (s.d2[k] ?? 0) * x * x;
  }
  return (100 * dt) / s.tempsS;
}

/** Écart de temps au tour (%) de la voiture d'une écurie sur un circuit. */
export function ecartTempsEcurie(monde: Monde, e: Ecurie, circuit: Circuit, mois?: number): number {
  return ecartTempsPct(parametresVoiture(monde, e), circuit, mois);
}

/** Phase 12b : fiabilité de la voiture, moins la fragilité des pièces montées dont le défaut caché n'a pas été corrigé. */
export function fiabiliteVoiture(monde: Monde, e: Ecurie, fiabiliteNote: number, voiture = 1): number {
  return fiabiliteNote - FATIGUE.fragiliteFiabilite * piecesInstallees(monde, e.id, voiture).filter((p) => p.fragile).length;
}
