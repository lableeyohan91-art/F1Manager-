// Décomposition de la place sous le plafond, semaine 10 de chaque saison, graines 1 à N.
const racine = process.argv[2], N = Number(process.argv[3] ?? 2), S = Number(process.argv[4] ?? 6);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { budgetDeveloppementUtile } = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const acc: Record<string, Record<number, number[][]>> = {};
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g); const mo = sc.creerMoteur();
  mo.avancer(m, 10);
  for (let s = 0; s < S; s++) {
    for (const e of Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]) {
      const fi = eng.financesDe(m, e.id); if (!fi?.budget?.plafondVise) continue;
      const f = eng.depensesFixes(m, e);
      ((acc[e.id] ??= {})[s] ??= []).push([fi.budget.plafondVise, f.personnelPlafonne, f.departements, f.operations, f.entretien, f.moteurPlafonne ?? 0, fi.budget.developpementMEUR, budgetDeveloppementUtile(m, e.id)]);
    }
    mo.avancer(m, 52);
  }
}
const moy = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('écurie | saison | plafond visé | personnel plafonné | départements | opérations | entretien | prépa moteur | budget dev fixé | dev utile');
for (const [id, v] of Object.entries(acc)) for (const s of Object.keys(v).map(Number)) { const c = v[s]!; console.log(`${id} | ${2027 + s} | ${[0,1,2,3,4,5,6,7].map((k) => moy(c.map((x) => x[k]!)).toFixed(1)).join(' | ')}`); }
