/**
 * D-262 — course jouée ou simulée : l'écurie du joueur qui simule suit un plan simple (aucune réaction en course) ; jouée en direct,
 * elle est pilotée par le joueur (mode manuel) ; les écuries de l'IA gardent leur stratège automatique.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, type Ecurie, type GrandPrix, type Monde } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: Monde) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.semaine - b.semaine)[0]!;

describe('D-262 — course simulée ou jouée', () => {
  it('simulée : plan simple pour l’écurie du joueur seulement ; jouée : pilotée par le joueur ; laboratoire : stratège automatique', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 14);
    (table(m, TABLES.ecuries)['eq_alpine'] as unknown as Ecurie).pilotee = true;
    const gp = prochainGp(m);
    const partants = () => apercuGrandPrix(m, gp.id, 0)!.partants;
    const ecurieDe = (p: { id: string }) => apercuGrandPrix(m, gp.id, 0)!.ecuries[p.id];
    const simules = partants();
    for (const p of simules) expect(Boolean(p.planSimple)).toBe(ecurieDe(p) === 'eq_alpine');
    gp.direct = { ordres: [], pilotees: ['eq_alpine'] };
    for (const p of partants()) { expect(p.planSimple).toBeUndefined(); expect(Boolean(p.manuel)).toBe(ecurieDe(p) === 'eq_alpine'); }
    delete gp.direct;
    m.parametres['course.planSimpleJoueur'] = 0;
    for (const p of partants()) expect(p.planSimple).toBeUndefined();
  }, 120_000);
});
