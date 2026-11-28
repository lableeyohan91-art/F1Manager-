/**
 * Prompt maître, partie XIII (point 37) — déterminisme et interrupteurs de banc d'essai : même graine, même saison ; erreurs, pannes,
 * accidents, météo variable et aléa de forme se désactivent séparément.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, serialiser, table, TABLES, type GrandPrix } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const saison = (graine: number, parametres: Record<string, number> = {}) => {
  const m = sc.creerMonde(graine);
  m.parametres = { ...(m.parametres ?? {}), ...parametres };
  sc.creerMoteur().avancer(m, 30);
  return { m, gps: (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine) };
};

describe('Partie XIII — déterminisme et interrupteurs', () => {
  it('même graine, même partie (sauvegardes identiques)', () => {
    expect(serialiser(saison(8).m)).toBe(serialiser(saison(8).m));
  }, 300_000);
  it('erreurs, pannes, accidents et pluie se coupent séparément', () => {
    const r = saison(8, { 'course.erreurs': 0, 'course.pannes': 0, 'course.incidents': 0, 'course.meteoForcee': 0 }).gps;
    expect(r.length).toBeGreaterThan(3);
    for (const g of r) {
      expect(g.pluie).toBe(false);
      expect(g.changementsMeteo).toBeUndefined();
      for (const x of g.resultats) {
        expect(x.explication?.erreurs ?? 0).toBe(0);
        expect(['mecanique', 'incident']).not.toContain(x.abandon);
      }
    }
    const p = saison(8, { 'course.pannes': 0 }).gps.flatMap((g) => g.resultats);
    expect(p.some((x) => x.abandon === 'mecanique')).toBe(false);
  }, 300_000);
});
