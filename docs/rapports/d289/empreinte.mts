// Empreinte des résultats de course (2 graines × 2 saisons), sans les champs de l'ancien modèle. Usage : npx tsx empreinte.mts <racine>
const racine = process.argv[2];
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ANCIENS = ['pneus', 'carburant', 'batterie', 'consignes', 'arrets', 'tours'];
const out: unknown[] = [];
for (const g of [1, 2]) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 52 * 2);
  for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
    if (!gp.resultats) continue;
    out.push({ g, gp: gp.id, r: gp.resultats.map((r: any) => { const e = { ...(r.explication ?? {}) }; for (const k of ANCIENS) delete e[k]; return { ...r, explication: e }; }) });
  }
  out.push({ g, finances: Object.values(eng.table(m, eng.TABLES.finances ?? 'finances') ?? {}).length });
}
console.log(JSON.stringify(out));
