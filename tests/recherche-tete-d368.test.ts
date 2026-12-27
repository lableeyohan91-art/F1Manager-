/** D-368 (porteur, 27/12) : une écurie de tête ne perd plus d'emplacement de recherche avant la fin de saison. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, ecuriesActives, rechercheConseillee } from '../src/engine';
import { forceEcurie } from '../src/engine/systems/humain/decision';
import { IA_RECHERCHE } from '../src/engine/balance/technique';
import { RECHERCHE_PROJETS } from '../src/engine/balance/monoplaces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-368 — recherche des écuries de tête', () => {
  it('au milieu de saison, l’écurie la plus forte a autant de recherche conseillée qu’une écurie moyenne', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    mo.avancer(m, RECHERCHE_PROJETS.semaineMilieu + 2);
    expect(m.date.semaine).toBeLessThan(RECHERCHE_PROJETS.semaineFin);
    const es = ecuriesActives(m).map((e) => ({ id: e.id, f: forceEcurie(m, e.id) })).sort((a, b) => b.f - a.f);
    const tete = es[0]!, moyenne = es.find((x) => x.f < IA_RECHERCHE.forcePretendant && x.f > IA_RECHERCHE.forceDistancee)!;
    expect(tete.f).toBeGreaterThanOrEqual(IA_RECHERCHE.forcePretendant);
    expect(rechercheConseillee(m, tete.id).parPole).toBe(rechercheConseillee(m, moyenne.id).parPole);
    expect(rechercheConseillee(m, tete.id).parPole).toBeGreaterThan(0);
  }, 300_000);
});
