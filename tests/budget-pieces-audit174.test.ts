/**
 * Audit du testeur sur la v1.74, point 3a (« le budget de pièces repasse sous zéro en fin d'année ») : budget retenu qui suit les
 * hausses, budget nul (et non très négatif) tant que le budget de l'année n'est pas fixé.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, financesDe, table, TABLES, type Ecurie, type Monde } from '../src/engine';
import { budgetDeveloppementUtile, detailBudgetPieces, enveloppeRestante, noterBudgetUtile, reserveCassesRestante } from '../src/engine/systems/monoplaces/depenses';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecuries = (m: Monde) => (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');

describe('Audit v1.74 (3a) — budget de pièces jamais négatif sans décision', () => {
  it('semaine 1, budget de l’année pas encore fixé : budget libre nul pour toutes les écuries', () => {
    const m = sc.creerMonde(1);
    for (const e of ecuries(m)) expect(enveloppeRestante(m, e.id) + reserveCassesRestante(m, e.id)).toBe(0);
  });

  it('le budget retenu suit les hausses du budget utile (avant : seule la valeur de la semaine 1 était protégée)', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    const e = ecuries(m)[0]!;
    const fi = financesDe(m, e.id)!;
    detailBudgetPieces(m, e.id);
    const d = fi.depensesTechniques!;
    expect(d.utileMEUR).toBeGreaterThanOrEqual(budgetDeveloppementUtile(m, e.id) - 0.01);
    d.utileMEUR = d.utileMEUR! - 10; // valeur retenue plus basse (comme la semaine 1 avant la hausse de la semaine 2)
    // Audit des lots (22/12, point 10) : lire le budget ne modifie plus le monde ; c'est la note hebdomadaire du moteur qui suit la hausse.
    const lu = d.utileMEUR;
    detailBudgetPieces(m, e.id);
    expect(d.utileMEUR).toBe(lu);
    noterBudgetUtile(m, e.id);
    expect(d.utileMEUR).toBeGreaterThanOrEqual(budgetDeveloppementUtile(m, e.id) - 0.01);
  }, 120_000);
});
