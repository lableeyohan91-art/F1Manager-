/**
 * Audit du testeur sur la v1.74, point 3a (« le budget de pièces repasse sous zéro en fin d'année ») : budget retenu qui suit les
 * hausses, dépenses imposées payées d'abord sur la réserve pour les casses, budget nul (et non très négatif) tant que le budget de l'année n'est pas fixé.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, financesDe, table, TABLES, type Ecurie, type Monde } from '../src/engine';
import { budgetDeveloppementUtile, depenserImpose, detailBudgetPieces, enveloppeRestante, reserveCassesRestante } from '../src/engine/systems/monoplaces/depenses';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecuries = (m: Monde) => (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');

describe('Audit v1.74 (3a) — budget de pièces jamais négatif sans décision', () => {
  it('semaine 1, budget de l’année pas encore fixé : budget libre nul pour toutes les écuries', () => {
    const m = sc.creerMonde(1);
    for (const e of ecuries(m)) expect(enveloppeRestante(m, e.id) + reserveCassesRestante(m, e.id)).toBe(0);
  });

  it('une dépense imposée puise d’abord dans la réserve pour les casses, sans toucher au budget libre', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    const e = ecuries(m)[0]!;
    const libre = detailBudgetPieces(m, e.id).libre, reserve = reserveCassesRestante(m, e.id);
    expect(reserve).toBeGreaterThan(0.3);
    depenserImpose(m, e.id, 0.3);
    expect(reserveCassesRestante(m, e.id)).toBeCloseTo(reserve - 0.3, 6);
    expect(detailBudgetPieces(m, e.id).libre).toBeCloseTo(libre, 6);
  }, 120_000);

  it('le budget retenu suit les hausses du budget utile (avant : seule la valeur de la semaine 1 était protégée)', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    const e = ecuries(m)[0]!;
    const fi = financesDe(m, e.id)!;
    detailBudgetPieces(m, e.id);
    const d = fi.depensesTechniques!;
    expect(d.utileMEUR).toBeGreaterThanOrEqual(budgetDeveloppementUtile(m, e.id) - 0.01);
    d.utileMEUR = d.utileMEUR! - 10; // valeur retenue plus basse (comme la semaine 1 avant la hausse de la semaine 2)
    detailBudgetPieces(m, e.id);
    expect(d.utileMEUR).toBeGreaterThanOrEqual(budgetDeveloppementUtile(m, e.id) - 0.01);
  }, 120_000);
});
