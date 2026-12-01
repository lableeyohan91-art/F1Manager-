/**
 * D-242 — banc de la recherche : savoir produit (fondamental + saison suivante + règlements) par écurie, et rang constructeurs, mêmes graines.
 * Usage : npx tsx tools/banc-recherche.mts <graines> <saisons>
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ng, ns] = [Number(process.argv[2] ?? 4), Number(process.argv[3] ?? 3)];
const acc: Record<string, { savoir: number[]; rang: number[]; recherches: number[] }> = {};
const total = (m: any, id: string) => (Object.values(m.tables['savoirs'] ?? {}) as any[]).filter((s) => s.ecurie === id)
  .reduce((a, s) => a + s.fondamental + (s.pourSaisonSuivante ?? 0) + Object.values(s.parReglement ?? {}).reduce((x: number, y: any) => x + y, 0), 0);
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  for (let s = 0; s < ns; s++) {
    const annee = m.date.annee;
    mo.avancer(m, 52);
    const saison = eng.table(m, eng.TABLES.saisons)[`ssn_${annee}`] as { constructeurs: { ecurie: string }[] } | undefined;
    const evts = Object.values(m.evenements) as any[];
    for (const e of eng.ecuriesActives(m)) {
      const a = (acc[e.id] ??= { savoir: [], rang: [], recherches: [] });
      a.savoir.push(total(m, e.id));
      a.rang.push((saison?.constructeurs.findIndex((x) => x.ecurie === e.id) ?? -1) + 1);
      a.recherches.push(evts.filter((x) => (x.type === 'recherche.lancement' || x.type === 'recherche.programme') && x.date.annee === annee && x.acteurs.some((y: any) => y.id === e.id)).length);
    }
  }
  console.error(`graine ${g}`);
}
const moy = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
console.log(`| Écurie (${ng} graines × ${ns} saisons) | Savoir total (fin de saison) | Recherches lancées / saison | Rang constructeurs |`);
console.log('| --- | --- | --- | --- |');
for (const [id, a] of Object.entries(acc).sort()) console.log(`| ${id} | ${moy(a.savoir).toFixed(1)} | ${moy(a.recherches).toFixed(1)} | ${moy(a.rang).toFixed(1)} |`);
