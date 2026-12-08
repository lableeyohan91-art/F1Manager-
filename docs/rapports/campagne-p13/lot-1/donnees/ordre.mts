// Stabilité de l'ordre des voitures : corrélation de rang (Spearman) entre 2027 et chaque saison ; rang moyen par écurie ; écart et top 3.
const racine = process.argv[2], N = Number(process.argv[3] ?? 4), S = Number(process.argv[4] ?? 10);
const prm = process.argv[5] ? JSON.parse(process.argv[5]) : {};
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { ECART_VOITURE_PAR_POINT } = await import(`${racine}/src/engine/balance/course.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const rho: number[][] = [], ecart: number[][] = [], top3: number[][] = [], rangs: Record<string, number[][]> = {};
const rang = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k], i) => [k, i + 1]));
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g); m.parametres = { ...(m.parametres ?? {}), ...prm }; const mo = sc.creerMoteur();
  let r0: Record<string, number> | undefined;
  for (let s = 0; s < S; s++) {
    mo.avancer(m, 52);
    const sai = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
    const idx = sai.indiceDebut as Record<string, number>; const r = rang(idx);
    r0 ??= r;
    const ks = Object.keys(r).filter((k) => r0![k]); const n = ks.length;
    const d2 = ks.reduce((a, k) => a + (r[k]! - r0![k]!) ** 2, 0);
    (rho[s] ??= []).push(1 - (6 * d2) / (n * (n * n - 1)));
    const v = Object.values(idx).sort((a, b) => b - a);
    (ecart[s] ??= []).push((v[0]! - v.at(-1)!) * ECART_VOITURE_PAR_POINT); (top3[s] ??= []).push((v[0]! - v[2]!) * ECART_VOITURE_PAR_POINT);
    for (const k of ks) ((rangs[k] ??= [])[s] ??= []).push(r[k]!);
  }
}
const moy = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('saison | Spearman vs 2027 | écart 1re–dernière % | écart 1re–3e %');
for (let s = 0; s < S; s++) console.log(`${2027 + s} | ${moy(rho[s]!).toFixed(2)} | ${moy(ecart[s]!).toFixed(2)} | ${moy(top3[s]!).toFixed(2)}`);
console.log('\nrang moyen : écurie | 2027 | 2030 | 2033 | 2036');
for (const [k, v] of Object.entries(rangs).sort((a, b) => moy(a[1][0]!) - moy(b[1][0]!))) console.log(`${k} | ${[0, 3, 6, 9].map((s) => v[s] ? moy(v[s]!).toFixed(1) : '-').join(' | ')}`);
