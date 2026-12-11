// D-319 : part des voitures dont le choix du stratège diffère du coût complet minimal, selon les ingrédients retirés.
import { resolve } from 'node:path';
const r = resolve('.');
const eng: any = await import(`${r}/src/engine/index.ts`);
const CT: any = await import(`${r}/src/engine/systems/saison/course-tours.ts`);
const TR: any = await import(`${r}/src/engine/systems/saison/trains.ts`);
const B: any = await import(`${r}/src/engine/balance/course.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const K = B.STRATEGIES_VARIEES, orig = { ...K };
const variantes: Record<string, any> = {
  actuel: {}, sansPlanEcurie: { plan: 0 }, sansBruit: { bruitParCompetence: 0 }, sansPhilo: { parArretOffensif: 0, tendreDepartOffensif: 0 },
  sansFondGrille: { departDurFondGrille: 0 }, sansTolerance: { toleranceS: 0 },
  toutRetire: { plan: 0, bruitParCompetence: 0, parArretOffensif: 0, tendreDepartOffensif: 0, departDurFondGrille: 0 },
};
const cle = (s: any) => s.composes.join() + '|' + s.relais.join();
for (const [nom, v] of Object.entries(variantes)) {
  Object.assign(K, orig, v); delete (K as any).plan;
  let n = 0, d = 0; const strats = new Set<string>(); let arr = 0;
  for (let g = 1; g <= 4; g++) {
    const m = sc.creerMonde(g), mo = sc.creerMoteur();
    if (v.plan === 0) (m as any).parametres = { ...((m as any).parametres ?? {}), 'strategie.planEcurie': 0 };
    mo.avancer(m, 3);
    for (let k = 0; k < 8; k++) {
      const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => !x.termine).sort((a, b) => a.saison - b.saison || a.manche - b.manche)[0];
      const a0 = eng.apercuGrandPrix(m, gp.id, 0);
      if (a0 && !a0.pluie) for (const p of a0.partants) {
        if (!p.trains || p.strategieImposee) continue;
        const f = p.fEstime ?? p.fReel;
        const perte = (((a0.etat.perteVoieS ?? B.ARRETS.perteVoieS) + CT.arretEquipe(p.equipe).immobilisationS) / a0.tempsS) * 100;
        const poss = CT.strategiesPossibles(a0.tours, f, perte, p.trains, a0.tempsS);
        if (!poss.length) continue;
        const tot = (s: any) => (s.cout / 100) * a0.tempsS + TR.coutPisteS(s, a0.circuitPiste.facilite);
        const S = poss.reduce((a: any, b: any) => (tot(b) < tot(a) ? b : a));
        n++; if (cle(S) !== cle(p.strategie)) d++; strats.add(gp.id + p.strategie.composes.join()); arr += p.strategie.relais.length - 1;
      }
      while (!gp.termine) mo.avancerUneSemaine(m);
    }
  }
  console.log(nom.padEnd(16), 'diffère du coût complet :', (100 * d / n).toFixed(0) + ' %', ' arrêts moyens', (arr / n).toFixed(2), ' n', n, ' stratégies distinctes (somme par GP)', strats.size);
}
