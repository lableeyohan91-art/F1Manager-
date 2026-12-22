/** D-357 (lot 2 du mode autonome) : « Ce que ferait votre directeur technique » — mêmes règles que l'IA, lecture seule. */
import { describe, expect, it } from 'vitest';
import { conseilsDirecteurTechnique, creerScenarioGrille2026, projets, rythmeConseille } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-357 — conseils du directeur technique', () => {
  it('signale un rythme différent de sa règle, plus rien une fois aligné, sans modifier le monde', () => {
    const m = sc.creerMonde(4), mo = sc.creerMoteur();
    mo.avancer(m, 10);
    const id = 'eq_williams';
    const p = projets(m, id).find((x) => x.fabricationJoursRestants === undefined)!;
    expect(p).toBeTruthy();
    const voulu = rythmeConseille(m, id, p);
    p.rythme = voulu === 'allege' ? 'normal' : 'allege';
    const avant = JSON.stringify(m);
    const c = conseilsDirecteurTechnique(m, id);
    expect(JSON.stringify(m)).toBe(avant);
    expect(c.some((x) => x.domaine === 'rythme')).toBe(true);
    p.rythme = voulu;
    expect(conseilsDirecteurTechnique(m, id).filter((x) => x.domaine === 'rythme' && x.texte.startsWith(c.find((y) => y.domaine === 'rythme')!.texte.split(' :')[0]!)).length).toBeLessThan(c.filter((x) => x.domaine === 'rythme').length);
    for (const x of c) { expect(x.texte.length).toBeGreaterThan(10); expect(x.ou).toMatch(/^Technique/); }
  }, 120_000);
});
