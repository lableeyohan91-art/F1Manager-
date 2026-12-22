/** D-358 (lot 5 du mode autonome) : bulletin de mi-saison, seulement juste après la course qui passe la moitié du calendrier. */
import { describe, expect, it } from 'vitest';
import { bulletinMiSaison, creerScenarioGrille2026, table, TABLES, type GrandPrix } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-358 — bulletin de mi-saison', () => {
  it('absent au début, présent juste après la mi-saison, absent ensuite', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 12);
    expect(bulletinMiSaison(m, 'eq_williams')).toBeNull();
    const gps = () => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === m.date.annee).sort((a, b) => a.manche - b.manche);
    const mi = Math.ceil(gps().length / 2);
    let vu = false;
    for (let i = 0; i < 40 && !gps()[gps().length - 1]!.termine; i++) {
      mo.avancer(m, 1);
      const b = bulletinMiSaison(m, 'eq_williams');
      if (b) {
        vu = true;
        expect(b.manches).toBeGreaterThanOrEqual(mi);
        expect(b.pilotes.length).toBe(2);
        expect(b.rang).toBeGreaterThan(0);
        expect(b.voiture.maintenant).toBeGreaterThan(0);
      }
      if (gps().filter((g) => g.termine).length > mi + 1) expect(b).toBeNull();
    }
    expect(vu).toBe(true);
  }, 180_000);
});
