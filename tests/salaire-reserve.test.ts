/** Audit de santé (25/12, porteur : « oui ») : un réserviste est payé comme un réserviste, même s'il a été titulaire. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, ecuriesActives, table, TABLES, type Contrat } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Salaire des pilotes de réserve', () => {
  it('après 4 saisons : chaque écurie a un réserviste, et aucun réserviste signé par l’IA ne touche plus de 5 M€', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    mo.avancer(m, 52 * 4);
    const cs = (Object.values(table(m, TABLES.contrats)) as unknown as Contrat[]).filter((c) => c.type === 'emploi' && c.poste === 'pilote_reserve' && c.statut === 'actif');
    expect(new Set(cs.map((c) => c.organisation)).size).toBe(ecuriesActives(m).length);
    expect(Math.max(...cs.filter((c) => c.debut >= 2028).map((c) => c.salaireMEUR))).toBeLessThanOrEqual(5);
  }, 900_000);
});
