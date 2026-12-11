/**
 * D-213 (fiche docs/systemes/fiche-trains-pneus-strategies.md) — trains de pneus du week-end : dotation selon le circuit, usure par les essais
 * libres, choix et usure d'un train. Fonctions pures : l'état des trains se déduit des programmes, des sorties et des arrêts (rien de stocké
 * dans la sauvegarde, sauf les choix du joueur).
 */
import { ENVOL, PISTE, STRATEGIES_VARIEES, TRAINS } from '../../balance/course';
import type { Flux } from '../../core/hasard';
import type { Circuit, ProgrammeEssais } from '../../model/types';
import type { Compose, Strategie, Train } from './course-tours';

/** Trains neufs du week-end d'un pilote : dotation, avec un dur de plus (et un tendre de moins) sur un circuit très dur pour les pneus. */
export function dotation(circuit: Pick<Circuit, 'exigences'>): Train[] {
  const d = { ...TRAINS.dotation };
  const deg = circuit.exigences.degradationPneus;
  if (deg >= TRAINS.degradationForte) { d['dur'] = (d['dur'] ?? 0) + 1; d['tendre'] = (d['tendre'] ?? 0) - 1; }
  else if (deg <= TRAINS.degradationFaible) { d['dur'] = (d['dur'] ?? 0) - 1; d['tendre'] = (d['tendre'] ?? 0) + 1; }
  return Object.entries(d).flatMap(([c, n]) => Array.from({ length: Math.max(0, n) }, () => ({ compose: c as Compose, usure: 0 })));
}

/** Indice du train le moins usé d'un composé (neuf de préférence), ou -1. */
export function meilleurTrain(trains: readonly Train[], c: Compose): number {
  let i = -1;
  trains.forEach((t, k) => { if (t.compose === c && (i < 0 || t.usure < trains[i]!.usure)) i = k; });
  return i;
}

/** Les essais libres : chaque séance use le train le moins usé du composé de son programme (il reste usé pour la suite du week-end). */
export function apresEssais(trains: readonly Train[], programmes: readonly ProgrammeEssais[]): Train[] {
  const t = trains.map((x) => ({ ...x }));
  for (const p of programmes) {
    const u = TRAINS.essais[p];
    if (!u) continue;
    const i = meilleurTrain(t, u.compose as Compose);
    if (i >= 0) t[i]!.usure += u.usure;
  }
  return t;
}

/** Résumé des trains d'un pilote pour l'affichage : par composé, neufs et usés. */
export function resumeTrains(trains: readonly Train[]): Record<string, { neufs: number; uses: number[] }> {
  const r: Record<string, { neufs: number; uses: number[] }> = {};
  for (const t of trains) { const x = (r[t.compose] ??= { neufs: 0, uses: [] }); if (t.usure <= 0) x.neufs++; else x.uses.push(Math.round(t.usure)); }
  return r;
}

/** Contexte du choix de stratégie d'une voiture (D-213, § 4 de la fiche). */
export interface ContexteChoix {
  /** Philosophie de l'écurie (> 0 offensive, < 0 prudente ; sans unité, voir `philosophie`). */
  philosophie: number;
  /** Place sur la grille (1 = pole). */
  place: number;
  /** Facilité de dépasser sur ce circuit (sans unité, 0,07 à 0,9). */
  facilite: number;
  /** Erreur habituelle du stratège (1 = référence ; plus grand = moins bon). */
  erreur: number;
  /** Temps d'un tour (s) : les coûts des stratégies sont en % du tour. */
  tempsTourS: number;
}

/**
 * D-283, D-284, D-285 (extrait en D-319) — coût de la position en piste d'une stratégie, en secondes, ajouté par le stratège au temps
 * pur : places perdues à chaque arrêt, premier relais court qui fait ressortir dans le trafic, places perdues ou gagnées à l'envol, d'autant
 * plus coûteuses qu'on double mal (1 − facilité du circuit). Sert au choix du stratège et aux écarts affichés au joueur (D-319).
 */
export function coutPisteS(x: { composes: readonly string[]; relais: readonly number[] }, facilite: number): number {
  const K = STRATEGIES_VARIEES;
  const tours = x.relais.reduce((a, b) => a + b, 0);
  const court = Math.max(0, 1 - (x.relais[0] ?? 0) / (K.partPremierRelais * tours));
  const envolPlaces = (ENVOL[x.composes[0] ?? ''] ?? 0) / PISTE.ecartGrilleS;
  return (1 - facilite) * (K.coutPlaceParArretS * (x.relais.length - 1 + K.envolPlaceFacteur * envolPlaces) + K.premierRelaisCourtS * court);
}

/**
 * D-213 — le stratège choisit parmi les stratégies possibles (triées par coût estimé) : préférences de l'écurie (philosophie), de la grille
 * et du circuit retirées du coût, plus son erreur d'appréciation ; seules les stratégies proches de la meilleure (`toleranceS`, élargie par
 * l'erreur d'un stratège moins bon) sont candidates. Aucun bonus : la course dit qui avait raison.
 */
export function choisirStrategie(possibles: readonly Strategie[], ctx: ContexteChoix, f: Flux): Strategie | null {
  if (!possibles.length) return null;
  const s = (x: Strategie) => (x.cout / 100) * ctx.tempsTourS + coutPisteS(x, ctx.facilite);
  const tri = [...possibles].sort((a, b) => s(a) - s(b));
  const K = STRATEGIES_VARIEES, meilleur = s(tri[0]!), arretsMin = Math.min(...possibles.map((x) => x.relais.length));
  const sigma = K.bruitParCompetence * ctx.erreur;
  let choix: Strategie | null = null, best = Infinity;
  for (const x of tri) {
    // Tirage pour chaque candidat, même hors tolérance : le nombre de tirages ne dépend pas du résultat (déterminisme lisible).
    const bruit = f.normale(0, sigma);
    if (s(x) > meilleur + K.toleranceS + 2 * sigma) continue;
    const arretsEnPlus = x.relais.length - arretsMin;
    let score = s(x) + bruit;
    score -= K.parArretOffensif * ctx.philosophie * arretsEnPlus;
    if (x.composes[0] === 'tendre') score -= K.tendreDepartOffensif * ctx.philosophie;
    if (x.composes[0] === 'dur' && ctx.place >= K.fondGrille) score -= K.departDurFondGrille;
    if (score < best) { best = score; choix = x; }
  }
  return choix;
}

/**
 * D-213 — philosophie de stratégie d'une écurie pour un Grand Prix : base stable (tirée une fois pour l'écurie), dérive d'une saison à
 * l'autre, style du stratège, et, en seconde moitié de saison, objectif au championnat des constructeurs (place à prendre : attaque ;
 * place à défendre seulement : prudence).
 */
export function philosophie(base: Flux, derive: Flux, style: 'prudent' | 'equilibre' | 'offensif', objectif: 'attaque' | 'defense' | null): number {
  const K = STRATEGIES_VARIEES;
  return base.normale(0, K.philosophieSigma) + derive.normale(0, K.deriveSaison)
    + (style === 'offensif' ? K.philosophieStyle : style === 'prudent' ? -K.philosophieStyle : 0)
    + (objectif === 'attaque' ? K.objectifAttaque : objectif === 'defense' ? -K.objectifDefense : 0);
}

/** Objectif au championnat d'une écurie : place devant à portée (attaque), sinon poursuivant à portée (défense), sinon aucun. */
export function objectifChampionnat(classement: readonly { ecurie: string; points: number }[], ecurie: string): 'attaque' | 'defense' | null {
  const tri = [...classement].sort((a, b) => b.points - a.points || (a.ecurie < b.ecurie ? -1 : 1));
  const i = tri.findIndex((l) => l.ecurie === ecurie);
  if (i < 0) return null;
  const pts = tri[i]!.points, ecart = STRATEGIES_VARIEES.ecartPointsObjectif;
  if (i > 0 && tri[i - 1]!.points - pts <= ecart) return 'attaque';
  if (i < tri.length - 1 && pts - tri[i + 1]!.points <= ecart) return 'defense';
  return null;
}
