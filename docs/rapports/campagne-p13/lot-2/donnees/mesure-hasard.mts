// Mesure du hasard en course (lecture seule) : graines × saisons, statistiques des résultats des Grands Prix.
import { creerScenarioGrille2026, table, TABLES } from '/home/user/f1manager-/src/engine';
import { lireDonneesGrille2026 } from '/home/user/f1manager-/src/platform/node/donnees';
const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const [g0, ng, ns] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 2), Number(process.argv[4] ?? 5)];
const res: any[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g); m.parametres = { ...(m.parametres ?? {}), ...Object.fromEntries((process.argv[5] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; })) }; const mo = sc.creerMoteur(); const vus = new Set<string>();
  for (let w = 0; w < ns * 52; w++) {
    mo.avancer(m, 1);
    for (const gp of Object.values(table(m, TABLES.grandsPrix)) as any[]) {
      if (!gp.termine || vus.has(gp.id)) continue; vus.add(gp.id);
      res.push({ pluie: !!gp.pluie, neut: (gp.neutralisations ?? []).map((n: any) => n.type), r: gp.resultats.map((r: any) => ({ id: r.pilote, e: r.ecurie, pos: r.position, ab: r.abandon, gr: r.explication?.grille, rv: r.rangVoiture, v: r.explication?.voiture, p: r.explication?.pilote, a: r.explication?.alea })) });
    }
  }
}
console.log(JSON.stringify(res));
