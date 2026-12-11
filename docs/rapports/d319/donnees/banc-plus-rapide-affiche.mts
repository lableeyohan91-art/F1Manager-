// Plan recommandé par le stratège contre plan annoncé le plus rapide : place finale d'une voiture quand on lui impose le plus rapide.
// Arguments : graine de départ, nombre de graines, nombre de Grands Prix par graine, voitures testées par GP, racine, sortie JSON.
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const r = resolve(process.argv[6] ?? '.');
const eng: any = await import(`${r}/src/engine/index.ts`);
const P: any = await import(`${r}/src/engine/systems/saison/propositions.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const [g0, ng, ngp, nv] = process.argv.slice(2).map(Number);
const res: any[] = [];
const place = (a: any, id: string) => { const v = Object.values(a.etat.voitures) as any[]; const tri = v.sort((x, y) => (y.enCourse ? 1 : 0) - (x.enCourse ? 1 : 0) || (y.tour - x.tour) || x.temps - y.temps); return tri.findIndex((x) => x.id === id) + 1; };
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 3);
  for (let k = 0; k < ngp; k++) {
    const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => !x.termine).sort((a, b) => a.saison - b.saison || a.manche - b.manche)[0];
    const a0 = eng.apercuGrandPrix(m, gp.id, 0);
    if (a0 && !a0.pluie) {
      const fin = eng.apercuGrandPrix(m, gp.id, a0.tours);
      const ids = a0.partants.map((p: any) => p.id).sort();
      let n = 0;
      for (let i = 0; i < ids.length && n < nv; i++) {
        const id = ids[(i * 7 + k * 3 + g) % ids.length];
        const props = P.strategiesProposees(a0, id);
        if (props.length < 2) continue;
        const rec = props[0], vite = [...props].sort((x: any, y: any) => x.ecartS - y.ecartS)[0];
        if (rec.composes.join() === vite.composes.join() && rec.relais.join() === vite.relais.join()) { res.push({ g, gp: gp.id, id, differe: false }); continue; }
        gp.direct = { ordres: [], strategies: { [id]: { composes: vite.composes, relais: vite.relais } } };
        const a1 = eng.apercuGrandPrix(m, gp.id, a0.tours);
        delete gp.direct;
        res.push({ g, gp: gp.id, id, differe: true, ecartAnnonceS: rec.ecartS - vite.ecartS, arretsRec: rec.relais.length - 1, arretsVite: vite.relais.length - 1, depart: a0.partants.findIndex((p: any) => p.id === id) + 1, avant: place(fin, id), apres: place(a1, id) });
        n++;
      }
    }
    while (!gp.termine) mo.avancerUneSemaine(m);
  }
}
writeFileSync(process.argv[7], JSON.stringify(res));
const d = res.filter((x) => x.differe);
console.log('cas', res.length, 'différents', d.length, 'gain moyen de places', (d.reduce((a, x) => a + x.avant - x.apres, 0) / Math.max(1, d.length)).toFixed(2));
