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
    expect(r.max).toBeGreaterThanOrEqual(r.mediane);
    // Avec un horizon, seules les recherches pour cet horizon comptent (contrôle qualité du 27/12).
    const h = tous[0]!.recherche!, rh = recherchesRivaux(m, 'eq_haas', h);
    expect(rh.nous + rh.moyenne * (n - 1)).toBeCloseTo(tous.filter((p) => p.recherche === h).length, 0);
  }, 300_000);
});
