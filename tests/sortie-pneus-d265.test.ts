/**
 * D-265 (porteur, 04/12) — sortie de piste avec un pneu inadapté à l'humidité : slicks sur piste mouillée, intermédiaires sur piste
 * détrempée. Les pneus pluie et les pneus adaptés ne font courir aucun risque supplémentaire ; une course sèche n'en a aucun.
 */
import { describe, expect, it } from 'vitest';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { SORTIE_PNEUS } from '../src/engine/balance/course';
import { courirSurPiste, probaSortie, risqueSortiePct, type Partant } from '../src/engine/systems/saison/course-piste';
import { CONSIGNES_NEUTRES, meilleureStrategie } from '../src/engine/systems/saison/course-tours';

const tirage = (graine: number) => (cle: string) => new Flux(etatInitialFlux(graine, cle));

function partants(n: number, manuel: boolean): Partant[] {
  const strategie = meilleureStrategie(50, 1, 25, false);
  return Array.from({ length: n }, (_, i) => ({
    id: `p${String(i).padStart(2, '0')}`, base: i * 0.1, strategie, fReel: 1, consignes: CONSIGNES_NEUTRES,
    depart: 12, depassement: 12, defense: 12, abandonTour: null, ...(manuel ? { manuel: true } : {}),
  }));
}

/** Sorties et abandons sur `graines` courses de 50 tours, avec une averse forte du tour 10 au tour 35 (ou sans averse). */
function compter(manuel: boolean, averse: boolean, graines = 6): { sorties: number; abandons: number } {
  let sorties = 0, abandons = 0;
  for (let g = 1; g <= graines; g++) {
    const ps = partants(10, manuel);
    const e = courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20, ...(averse ? { averses: [{ debut: 10, fin: 35, intensite: 0.8 }] } : {}) }, 0, tirage(g));
    for (const v of Object.values(e.voitures)) { sorties += v.sorties ?? 0; if (v.derniereSortie?.abandon) abandons++; }
  }
  return { sorties, abandons };
}

describe('D-265 — sortie de piste avec un pneu inadapté', () => {
  it('ordres de grandeur de la fiche : slicks ≈ 0,3 % par tour (humide), 3 % (mouillée), 14 % (forte pluie)', () => {
    expect(probaSortie('moyen', 0.25)).toBeCloseTo(0.0033, 3);
    expect(probaSortie('moyen', 0.45)).toBeCloseTo(0.03, 3);
    expect(probaSortie('tendre', 0.8)).toBeCloseTo(0.14, 2);
    // Sur 5 tours en piste mouillée : environ 14 %.
    expect(1 - (1 - probaSortie('dur', 0.45)) ** 5).toBeCloseTo(0.14, 2);
  });
  it('aucun risque avec un pneu adapté, des pneus pluie, ou des intermédiaires sous leur seuil', () => {
    expect(probaSortie('moyen', 0.1)).toBe(0);
    expect(probaSortie('pluie', 1)).toBe(0);
    expect(probaSortie('intermediaire', 0.6)).toBe(0);
    expect(probaSortie('intermediaire', 0.95)).toBeGreaterThan(0);
    expect(probaSortie('intermediaire', 0.95)).toBeLessThan(probaSortie('moyen', 0.95));
  });
  it('le pilote doué sous la pluie et la conduite prudente réduisent le risque, bornés', () => {
    const ref = probaSortie('moyen', 0.6);
    expect(probaSortie('moyen', 0.6, 20)).toBeCloseTo(ref * SORTIE_PNEUS.facteurPiloteMin, 6);
    expect(probaSortie('moyen', 0.6, 0)).toBeCloseTo(ref * SORTIE_PNEUS.facteurPiloteMax, 6);
    expect(probaSortie('moyen', 0.6, 10, 0.7)).toBeLessThan(ref);
  });
  it('le muret compte le risque : la perte attendue avec des slicks sous la pluie dépasse celle des pneus pluie', () => {
    expect(risqueSortiePct('moyen', 0.6, 90)).toBeGreaterThan(risqueSortiePct('pluie', 0.6, 90));
    expect(risqueSortiePct('pluie', 0.6, 90)).toBe(0);
  });
  it('rester en slicks sous une averse fait sortir des voitures, dont certaines abandonnent ; le muret qui change de pneus en évite', () => {
    const slicks = compter(true, true), muret = compter(false, true);
    expect(slicks.sorties).toBeGreaterThan(10);
    expect(slicks.abandons).toBeGreaterThan(0);
    expect(muret.sorties).toBeLessThan(slicks.sorties / 2);
  });
  it('course sèche : aucune sortie due aux pneus', () => {
    expect(compter(true, false).sorties).toBe(0);
    expect(compter(false, false).sorties).toBe(0);
  });
});
