import { describe, expect, it } from 'vitest';
import { ENVOL } from '../src/engine/balance/course';
import { coutStrategie, envolPct, strategiesPossibles } from '../src/engine/systems/saison/course-tours';

// D-285 : le pneu de départ compte à l'envol, et le stratège le sait.
describe('D-285 — envol selon le pneu de départ', () => {
  it('le tendre gagne, le dur perd, le moyen sert de référence', () => {
    expect(ENVOL.tendre!).toBeLessThan(0);
    expect(ENVOL.moyen).toBe(0);
    expect(ENVOL.dur!).toBeGreaterThan(0);
  });

  it('sans temps au tour, aucun changement (anciens calculs)', () => {
    expect(envolPct('dur')).toBe(0);
    const s = { composes: ['dur', 'moyen'], relais: [30, 27] };
    expect(coutStrategie(s, 1, 22)).toBeCloseTo(coutStrategie(s, 1, 22, undefined, undefined), 9);
  });

  it('le coût estimé distingue deux plans miroirs : partir en durs coûte l\'envol en plus', () => {
    const t = 90, a = { composes: ['dur', 'moyen'], relais: [30, 27] }, b = { composes: ['moyen', 'dur'], relais: [27, 30] };
    const sans = coutStrategie(a, 1, 22) - coutStrategie(b, 1, 22);
    const avec = coutStrategie(a, 1, 22, undefined, t) - coutStrategie(b, 1, 22, undefined, t);
    expect(avec - sans).toBeCloseTo((ENVOL.dur! / t) * 100, 9);
  });

  it('les stratégies possibles comptent l\'envol', () => {
    const t = 90, sans = strategiesPossibles(57, 1.2, 22), avec = strategiesPossibles(57, 1.2, 22, undefined, t);
    const cle = (x: { composes: readonly string[] }) => x.composes.join('-');
    const dur = avec.find((x) => x.composes[0] === 'dur')!, durSans = sans.find((x) => cle(x) === cle(dur))!;
    expect(dur.cout - durSans.cout).toBeCloseTo((ENVOL.dur! / t) * 100, 6);
  });
});
