/** D-356 (lot 5 du mode autonome) : débrief du directeur sportif, tiré des résultats déjà enregistrés. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, debriefCourse, debriefRecent, table, TABLES, type GrandPrix } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-356 — débrief après la course', () => {
  it('une phrase par pilote, le rang de la voiture, et rien de plus de deux semaines après la course', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(m, 20);
    const gps = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && g.saison === m.date.annee);
    const n = gps[0]!.resultats.length;
    for (const g of gps) for (const r of g.resultats) expect(r.rangVoiture).toBeLessThanOrEqual(n / 2);
    const d = debriefCourse(m, gps.at(-1)!, 'eq_williams');
    expect(d.phrases[0]).toMatch(/plus rapide du plateau/);
    expect(d.phrases.length).toBeGreaterThanOrEqual(3);
    expect(d.auteur).toBeTruthy();
    expect(d.phrases.join(' ')).not.toMatch(/plan automatique/);
    const der = gps.sort((a, b) => b.manche - a.manche)[0]!;
    if (m.date.semaine - der.semaine <= 2) expect(debriefRecent(m, 'eq_williams')).not.toBeNull();
  }, 120_000);
});
