/** D-355 (lot 5 du mode autonome) : duel au championnat, calculé depuis les résultats des Grands Prix de la saison. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, duelChampionnat, table, TABLES, type Saison } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-355 — rival de saison', () => {
  it('rival = écurie juste devant (celle derrière pour le leader), écart conforme au classement', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    expect(duelChampionnat(m, 'eq_williams')).toBeNull();
    mo.avancer(m, 20);
    const s = table(m, TABLES.saisons)[`ssn_${m.date.annee}`] as unknown as Saison;
    const cl = [...s.constructeurs].sort((a, b) => b.points - a.points);
    for (const [i, l] of cl.entries()) {
      const d = duelChampionnat(m, l.ecurie)!;
      expect(d).not.toBeNull();
      const pts = (id: string) => s.constructeurs.find((x) => x.ecurie === id)!.points;
      expect(d.ecart).toBe(pts(l.ecurie) - pts(d.rival));
      if (i === 0) { expect(d.devant).toBe(false); expect(d.ecart).toBeGreaterThanOrEqual(0); } else { expect(d.devant).toBe(true); expect(d.ecart).toBeLessThanOrEqual(0); }
      expect(d.historique.length).toBeGreaterThan(0);
      expect(d.historique.at(-1)!.ecart).toBe(d.ecart);
    }
  }, 120_000);
});
