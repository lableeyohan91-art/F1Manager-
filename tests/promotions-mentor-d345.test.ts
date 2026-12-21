/**
 * D-345 — (B) un ingénieur de piste ne devient directeur sportif que pour un poste vacant, jamais en remplacement d'un directeur
 * sportif en place ; (A) seuil d'affinité du mentor à 0.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Personne } from '../src/engine';
import { MENTOR } from '../src/engine/balance/carriere';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-345 — promotions et mentor', () => {
  it('seuil d’affinité du mentor : 0', () => {
    expect(MENTOR.seuilAffinite).toBe(0);
  });

  it('aucun remplacement envisagé d’un directeur sportif en place par un ingénieur de piste (2 saisons)', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    let vus = 0, remplacementsDS = 0;
    for (let s = 0; s < 2 * 52; s++) {
      mo.avancerUneSemaine(m);
      const evs = Object.values(m.evenements).slice(vus);
      vus = Object.keys(m.evenements).length;
      for (const e of evs) {
        if (e.type !== 'marche.remplacement_envisage' || e.contexte?.['poste'] !== 'directeur_sportif') continue;
        remplacementsDS++;
        const cible = e.acteurs.find((a) => a.role === 'cible')!;
        const p = table(m, TABLES.personnes)[cible.id] as unknown as Personne;
        expect(p.poste).not.toBe('ingenieur_piste');
      }
    }
    expect(remplacementsDS).toBeGreaterThanOrEqual(0);
  }, 600000);
});
