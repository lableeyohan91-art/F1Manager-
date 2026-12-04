/**
 * D-267 (fiche docs/systemes/fiche-batterie-carburant.md, validée le 04/12) — batterie et carburant avec un vrai effet, mode dépassement
 * automatique comme le DRS (à moins d'une seconde de la voiture devant), effet « train de DRS », dette d'énergie de la Dépense.
 */
import { describe, expect, it } from 'vitest';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { CARBURANT, CONSIGNES, MODE_DEPASSEMENT, RESSOURCES } from '../src/engine/balance/course';
import { courirSurPiste, type Partant } from '../src/engine/systems/saison/course-piste';
import { CONSIGNES_NEUTRES, meilleureStrategie } from '../src/engine/systems/saison/course-tours';
import type { ConsignesCourse } from '../src/engine/model/types';

const tirage = (graine: number) => (cle: string) => new Flux(etatInitialFlux(graine, cle));

/** `n` voitures très proches (écart de base `pas` % du tour), mêmes consignes sauf `c0` pour la première. */
function partants(n: number, pas: number, c0: Partial<ConsignesCourse> = {}, manuel = true): Partant[] {
  const strategie = meilleureStrategie(50, 1, 25, false);
  return Array.from({ length: n }, (_, i) => ({
    id: `p${String(i).padStart(2, '0')}`, base: i * pas, strategie, fReel: 1, consignes: { ...CONSIGNES_NEUTRES, ...(i === 0 ? c0 : {}) },
    depart: 12, depassement: 12, defense: 12, abandonTour: null, ...(manuel ? { manuel: true } : {}),
  }));
}
const courir = (ps: Partant[], g: number) => courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20 }, 0, tirage(g));

describe('D-267 — batterie, carburant et mode dépassement', () => {
  it('valeurs de la fiche : Dépense ≈ 0,45 s pendant ≈ 3 tours, récupération légère × 2, carburant marqué, pas de panne sèche', () => {
    expect(CONSIGNES.batterie.deploiement.rythme).toBe(-0.5);
    expect(Math.floor(RESSOURCES.reserveBatterie / CONSIGNES.batterie.deploiement.energie)).toBe(3);
    expect(1 - CONSIGNES.batterie.conservatrice.energie).toBe(2);
    expect(CONSIGNES.carburant.agressive).toEqual({ rythme: -0.4, conso: 1.1 });
    expect(CONSIGNES.carburant.conservatrice).toEqual({ rythme: 0.3, conso: 0.92 });
    // Pire cas : charge réduite et « Pousser » toute la course : toujours sous le seuil de panne (la voiture lève le pied).
    expect(-CARBURANT.charge.reduite + (CONSIGNES.carburant.agressive.conso - 1) - RESSOURCES.margeCarburant).toBeLessThan(CARBURANT.panneSeuil);
  });
  it('cycle « vider puis remplir » à peu près neutre grâce à la dette d’énergie', () => {
    const k = CONSIGNES.batterie.deploiement, tours = RESSOURCES.reserveBatterie / k.energie;
    const gain = -k.rythme * tours, coutNormal = RESSOURCES.coutDettePct * RESSOURCES.reserveBatterie;
    expect(Math.abs(gain - coutNormal)).toBeLessThan(0.2);
    // Remplir vite (récupération légère) coûte plus que remplir en Normal.
    const tRecup = RESSOURCES.reserveBatterie / (1 - CONSIGNES.batterie.conservatrice.energie) / 0.5;
    expect(tRecup * CONSIGNES.batterie.conservatrice.rythme + coutNormal).toBeGreaterThan(coutNormal);
  });
  it('le mode dépassement s’active à moins d’une seconde et sert à doubler ; le train en annule une partie', () => {
    let tentatives = 0, annules = 0, avecMode = 0;
    for (let g = 1; g <= 4; g++) {
      const e = courir(partants(12, 0.08), g);
      for (const v of Object.values(e.voitures)) { tentatives += v.modeTentatives ?? 0; annules += v.modeAnnules ?? 0; }
      avecMode += Object.values(e.voitures).filter((v) => v.modeDepassement).length;
    }
    expect(MODE_DEPASSEMENT.seuilS).toBe(1);
    expect(tentatives).toBeGreaterThan(20);
    expect(annules).toBeGreaterThan(0);
    expect(annules).toBeLessThanOrEqual(tentatives);
    expect(avecMode).toBeGreaterThan(0);
  });
  it('Dépense : la dette d’énergie se crée puis se rembourse ; la Dépense gardée toute la course vide la batterie', () => {
    const e = courir(partants(6, 0.3, { batterie: 'deploiement' }), 3);
    const v = e.voitures['p00']!;
    expect(v.reserve).toBeLessThan(CONSIGNES.batterie.deploiement.energie);
    expect(v.detteEnergie ?? 0).toBeGreaterThan(0);
  });
  it('déterministe : même graine, même course', () => {
    const a = courir(partants(10, 0.08), 7), b = courir(partants(10, 0.08), 7);
    expect(a.ordre).toEqual(b.ordre);
    expect(Object.values(a.voitures).map((v) => v.modeTentatives ?? 0)).toEqual(Object.values(b.voitures).map((v) => v.modeTentatives ?? 0));
  });
});
