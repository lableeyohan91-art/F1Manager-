/** D-360 (lot 4, A1) : l'effet de la consigne de pneus suit la charge du circuit ; neutre inchangé ; valeurs d'avant à charge moyenne. */
import { describe, expect, it } from 'vitest';
import { CONSIGNES, PNEUS_SELON_CIRCUIT } from '../src/engine/balance/course';
import { chargeCircuit, usureConsignePneus } from '../src/engine/systems/saison/course-tours';
import { creerScenarioGrille2026, table, TABLES, type Circuit } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

describe('D-360 — consigne de pneus selon le circuit', () => {
  it('à charge moyenne, les valeurs validées (D-263) ; neutre toujours 1 ; bornes et sens respectés', () => {
    for (const n of ['agressive', 'neutre', 'conservatrice'] as const) expect(usureConsignePneus(n, 1)).toBe(CONSIGNES.pneus[n].usure);
    for (const c of [0.1, 0.5, 1, 1.5, 2.6, 5]) expect(usureConsignePneus('neutre', c)).toBe(1);
    // Ménager protège davantage quand le circuit use plus ; pousser coûte moins quand il use moins.
    expect(usureConsignePneus('conservatrice', 2)).toBeLessThan(usureConsignePneus('conservatrice', 1));
    expect(usureConsignePneus('conservatrice', 0.3)).toBeGreaterThan(usureConsignePneus('conservatrice', 1));
    expect(usureConsignePneus('agressive', 0.3)).toBeLessThan(usureConsignePneus('agressive', 1));
    const k = PNEUS_SELON_CIRCUIT;
    expect(usureConsignePneus('conservatrice', 10)).toBe(k.usureConservatriceMin);
    expect(usureConsignePneus('conservatrice', 0)).toBeLessThanOrEqual(k.usureConservatriceMax);
    expect(usureConsignePneus('agressive', 10)).toBe(k.usureAgressiveMax);
    expect(usureConsignePneus('agressive', 0)).toBeGreaterThanOrEqual(k.usureAgressiveMin);
    // Ménager reste moins usant que neutre, pousser plus usant, sur tout circuit.
    for (const c of [0, 0.5, 1, 2, 4]) { expect(usureConsignePneus('conservatrice', c)).toBeLessThan(1); expect(usureConsignePneus('agressive', c)).toBeGreaterThan(1); }
  });

  it('la charge vaut 1 pour une dégradation 3 sans chaleur et suit la dégradation sur les circuits du jeu', () => {
    const m = creerScenarioGrille2026(lireDonneesGrille2026()).creerMonde(1);
    const cs = Object.values(table(m, TABLES.circuits)) as unknown as Circuit[];
    const c3 = cs.find((c) => c.exigences.degradationPneus === 3)!;
    expect(chargeCircuit({ ...c3, temperatureMensuelle: undefined } as Circuit)).toBeCloseTo(1, 10);
    const tri = [...cs].sort((a, b) => a.exigences.degradationPneus - b.exigences.degradationPneus);
    expect(chargeCircuit(tri[0]!)).toBeLessThan(chargeCircuit(tri.at(-1)!));
  });
});
