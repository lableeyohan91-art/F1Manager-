/**
 * Audit du 04/12 (point 4) — l'écran de course garde les aperçus en mémoire par tour (`CourseDirect.tsx`). C'est sûr seulement si
 * aucune des lectures faites par l'écran ne modifie l'aperçu, et si un aperçu ne modifie pas les compteurs du monde.
 */
import { describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import * as eng from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

describe('aperçu de course : lectures sans effet', () => {
  it('tableau, arrêt maintenant, propositions, radar et briefing laissent l’aperçu et le monde intacts', () => {
    const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(resolve('.')));
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    const gpCourant = () => (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as unknown as eng.GrandPrix[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine);
    while (!gpCourant()) mo.avancerUneSemaine(m);
    const gp = gpCourant()!;
    const compteurs = JSON.stringify(m.compteurs);
    for (const t of [0, 1, 25]) {
      const a = eng.apercuGrandPrix(m, gp.id, t)!;
      const avant = JSON.stringify(a);
      const ecurie = Object.values(a.ecuries)[0]!;
      for (const id of Object.keys(a.ecuries)) { eng.tableauPilote(a, id); if (t > 0) eng.siArretMaintenant(a, id); }
      eng.propositionsCourse(a, ecurie, (x: string) => x);
      eng.radarEcurie(a, ecurie);
      // D-360 : le briefing dit toujours ce que le circuit fait aux pneus.
      expect(eng.briefingCourse(a, ecurie, (x: string) => x, 0.1).some((l: string) => /pneus/i.test(l) && /Pneus : (conservatrice|agressive|neutre)/.test(l))).toBe(true);
      expect(JSON.stringify(a)).toBe(avant);
      expect(JSON.stringify(eng.apercuGrandPrix(m, gp.id, t))).toBe(avant);
    }
    expect(JSON.stringify(m.compteurs)).toBe(compteurs);
  });
});
