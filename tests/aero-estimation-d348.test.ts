/**
 * D-348 (porteur 21/12, « A : écran juste ») : les heures de soufflerie annoncées pour un projet aéro comptent la durée attendue, le pôle
 * aéro plein et le niveau de soufflerie choisi. Avant : environ 1,8 fois les heures réellement reçues.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Ecurie } from '../src/engine';
import { ressourcesPrevues } from '../src/engine/systems/monoplaces/conception';
import type { ProjetConception } from '../src/engine/model/types';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-348 — heures de soufflerie annoncées', () => {
  it('les heures annoncées au lancement sont proches des heures reçues (à 30 % près en moyenne)', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    const suivi = new Map<string, { prevues: number; recues: number }>();
    const finis: { prevues: number; recues: number }[] = [];
    for (let k = 0; k < 30; k++) {
      mo.avancerUneSemaine(m);
      const T = table(m, TABLES.projetsConception) as unknown as Record<string, ProjetConception>;
      for (const p of Object.values(T)) {
        if (p.recherche !== undefined) continue;
        const s = suivi.get(p.id);
        if (s) { s.recues = p.heures ?? 0; continue; }
        // Comme l'écran avant le clic : le projet n'existe pas encore.
        const e = (table(m, TABLES.ecuries) as unknown as Record<string, Ecurie>)[p.ecurie]!;
        delete T[p.id];
        const prevues = ressourcesPrevues(m, e, p.type as never).heures;
        T[p.id] = p;
        if (prevues > 0) suivi.set(p.id, { prevues, recues: p.heures ?? 0 });
      }
      for (const [id, s] of suivi) {
        const p = T[id];
        if (!p || p.fabricationJoursRestants !== undefined) { finis.push(s); suivi.delete(id); }
      }
    }
    expect(finis.length).toBeGreaterThan(20);
    const moy = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
    const ratio = moy(finis.map((x) => x.prevues)) / moy(finis.map((x) => x.recues));
    expect(ratio).toBeGreaterThan(0.77);
    expect(ratio).toBeLessThan(1.3);
  }, 120_000);

  it('niveau « aucune » : aucune heure annoncée ; « beaucoup » : plus que « peu »', () => {
    const m = sc.creerMonde(5);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    expect(ressourcesPrevues(m, e, 'aileron_avant', 1, 'aucune').heures).toBe(0);
    expect(ressourcesPrevues(m, e, 'aileron_avant', 1, 'beaucoup').heures).toBeGreaterThan(ressourcesPrevues(m, e, 'aileron_avant', 1, 'peu').heures);
    expect(ressourcesPrevues(m, e, 'suspensions').heures).toBe(0);
  });
});
