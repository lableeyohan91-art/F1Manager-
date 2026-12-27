/** D-368 : comparaison des projets de recherche en cours avec les rivaux (information du joueur). */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, ecuriesActives, projets, recherchesRivaux } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-368 — recherche des rivaux', () => {
  it('compte les projets de recherche en cours, chez nous et chez les autres', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(m, 40);
    const tous = projets(m).filter((p) => p.recherche);
    expect(tous.length).toBeGreaterThan(0);
    const r = recherchesRivaux(m, 'eq_haas'), n = ecuriesActives(m).length;
    const nous = tous.filter((p) => p.ecurie === 'eq_haas').length;
    expect(r.nous).toBe(nous);
    expect(r.moyenne).toBeCloseTo((tous.length - nous) / (n - 1), 1);
    expect(r.max).toBeGreaterThanOrEqual(r.moyenne);
  }, 300_000);
});
