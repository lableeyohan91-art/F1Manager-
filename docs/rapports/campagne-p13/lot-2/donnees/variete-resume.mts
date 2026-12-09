const racine = process.cwd();
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
let n = 0, unique = 0, somDep = 0, somStrat = 0, test = 0; const parDep: Record<string, number> = {}; let voit = 0;
for (const g of [1, 2, 3, 4]) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur(); let courses = 0;
  while (courses < 12) {
    mo.avancerUneSemaine(m);
    const gp = Object.values(eng.table(m, eng.TABLES.grandsPrix)).find((x: any) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine) as any;
    if (!gp) continue;
    const a = eng.apercuGrandPrix(m, gp.id, 0);
    if (!a || a.pluie) continue;
    courses++; n++;
    const st = new Set<string>(), dp = new Set<string>();
    for (const id of a.etat.ordre) { const c = a.etat.voitures[id].composes; st.add(c.join('-')); dp.add(c[0]); parDep[c[0]] = (parDep[c[0]] ?? 0) + 1; voit++; }
    somStrat += st.size; somDep += dp.size; if (dp.size === 1) unique++; if (st.size >= 3) test++;
  }
}
const pc = (x: number) => (100 * x / voit).toFixed(0) + ' %';
console.log(`courses ${n} | stratégies distinctes ${(somStrat / n).toFixed(2)} | pneus de départ distincts ${(somDep / n).toFixed(2)} | courses où toute la grille part sur le même pneu ${unique} | courses ≥3 stratégies ${test} | départs tendre ${pc(parDep.tendre ?? 0)} moyen ${pc(parDep.moyen ?? 0)} dur ${pc(parDep.dur ?? 0)}`);
