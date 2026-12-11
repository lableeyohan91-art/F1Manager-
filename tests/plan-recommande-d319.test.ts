/**
 * D-319 (audit v1.74, point 5) — les écarts affichés entre les plans comptent les places perdues en piste à chaque arrêt, comme le
 * stratège quand il choisit : un plan à plus d'arrêts ne paraît plus meilleur qu'il n'est.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, strategiesProposees, table, TABLES, type GrandPrix } from '../src/engine';
import { ARRETS } from '../src/engine/balance/course';
import { arretEquipe, coutStrategie, strategiesPossibles } from '../src/engine/systems/saison/course-tours';
import { coutPisteS } from '../src/engine/systems/saison/trains';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-319 : écarts des plans avec les places perdues en piste', () => {
  it('les cartes 1 et 2 arrêts sont les meilleures au coût complet, et leurs écarts le comptent', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    let verifiees = 0;
    for (let k = 0; k < 6 && verifiees < 10; k++) {
      const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.saison - b.saison || a.manche - b.manche)[0]!;
      const a = apercuGrandPrix(m, gp.id, 0);
      if (a && !a.pluie) for (const p of a.partants.slice(0, 4)) {
        if (!p.trains) continue;
        const f = p.fEstime ?? p.fReel;
        const perte = (((a.etat.perteVoieS ?? ARRETS.perteVoieS) + arretEquipe(p.equipe).immobilisationS) / a.tempsS) * 100;
        const complet = (s: { composes: readonly string[]; relais: readonly number[] }) => (coutStrategie(s, f, perte, p.trains, a.tempsS) / 100) * a.tempsS + coutPisteS(s, a.circuitPiste.facilite);
        const poss = strategiesPossibles(a.tours, f, perte, p.trains, a.tempsS);
        const cartes = strategiesProposees(a, p.id);
        const best = Math.min(...cartes.map(complet));
        for (const c of cartes) expect(c.ecartS).toBeCloseTo(complet(c) - best, 0);
        const un = cartes.find((c) => c.nom === '1 arrêt');
        const min1 = Math.min(...poss.filter((x) => x.relais.length === 2).map(complet));
        if (un) { expect(complet(un)).toBeCloseTo(min1, 6); verifiees++; }
      }
      while (!gp.termine) mo.avancerUneSemaine(m);
    }
    expect(verifiees).toBeGreaterThan(0);
  });
});
