/**
 * D-286 — un ordre « Normal » rend la batterie au muret : recharge quand elle est basse et Dépense des derniers tours qu'elle couvre.
 * Avant, le moindre ordre de batterie coupait cette gestion jusqu'à l'arrivée.
 */
import { describe, expect, it } from 'vitest';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { CONSIGNES } from '../src/engine/balance/course';
import { courirSurPiste, type Partant } from '../src/engine/systems/saison/course-piste';
import { CONSIGNES_NEUTRES, meilleureStrategie } from '../src/engine/systems/saison/course-tours';

const tirage = (graine: number) => (cle: string) => new Flux(etatInitialFlux(graine, cle));

/** Voitures bien espacées (pas de lutte) ; la première reçoit les ordres de batterie donnés. */
function partants(batteries: string[]): Partant[] {
  const strategie = meilleureStrategie(50, 1, 25, false);
  return Array.from({ length: 4 }, (_, i) => ({
    id: `p${i}`, base: i * 3, strategie, fReel: 1, consignes: { ...CONSIGNES_NEUTRES },
    depart: 12, depassement: 12, defense: 12, abandonTour: null,
    ...(i === 0 ? { ordres: batteries.map((b, k) => ({ tour: 2 + 4 * k, pilote: 'p0', consignes: { batterie: b } })) } : {}),
  })) as unknown as Partant[];
}
const reserveFinale = (batteries: string[]) =>
  courirSurPiste(['p0', 'p1', 'p2', 'p3'], partants(batteries), 50, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20 }, 0, tirage(7)).voitures.p0!.reserve;

describe('D-286 — « Normal » rend la batterie au muret', () => {
  it('après Dépense puis Normal, le muret vide la batterie dans les derniers tours', () => {
    expect(reserveFinale(['deploiement', 'neutre'])).toBeLessThan(CONSIGNES.batterie.deploiement.energie);
  });
  it('une autre consigne gardée par le joueur reste à lui (le muret ne la touche pas)', () => {
    expect(reserveFinale(['deploiement', 'conservatrice'])).toBeGreaterThan(reserveFinale(['deploiement', 'neutre']));
  });
});
