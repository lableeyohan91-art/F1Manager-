/**
 * D-260 (D) — progression des voitures PENDANT la saison (porteur, graphique Audy du 03/12 : « quand est-ce que ça s'améliore ? »).
 * Pour chaque écurie et chaque saison : rang moyen de la voiture (meilleur des deux pilotes) sur les `K` premiers Grands Prix et sur les
 * `K` derniers. Usage : npx tsx tools/progression-saison.mts <graine> <nb graines> <saisons> [K=5] [réglages] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [g0, ng, S, K] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 3), Number(process.argv[5] ?? 5)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[6] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const debut = m.date.annee;
  const vus = new Set<string>();
  const rangs = new Map<string, Map<string, { manche: number; rang: number }[]>>(); // saison → écurie → rangs
  while (m.date.annee < debut + S) {
    mo.avancerUneSemaine(m);
    for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
      if (!gp.termine || vus.has(gp.id)) continue;
      vus.add(gp.id);
      const parE = new Map<string, number>();
      for (const r of gp.resultats) if (r.rangVoiture) parE.set(r.ecurie, Math.min(parE.get(r.ecurie) ?? 99, r.rangVoiture));
      const s = rangs.get(String(gp.saison)) ?? new Map(); rangs.set(String(gp.saison), s);
      for (const [e, r] of parE) { const l = s.get(e) ?? []; l.push({ manche: gp.manche, rang: r }); s.set(e, l); }
    }
  }
  for (const [saison, s] of rangs) for (const [e, l] of s) {
    l.sort((a, b) => a.manche - b.manche);
    if (l.length < 2 * K) continue;
    const moy = (x: { rang: number }[]) => x.reduce((a, y) => a + y.rang, 0) / x.length;
    sortie.push({ graine: g, saison: Number(saison), ecurie: e, debut: moy(l.slice(0, K)), fin: moy(l.slice(-K)) });
  }
  console.error(`graine ${g} terminée`);
}
console.log(JSON.stringify(sortie));
