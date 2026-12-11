// D-319 : quelle règle de choix du plan fait gagner des places ? Pour des voitures tirées, impose chaque règle et compare la place finale.
// Arguments : graine de départ, nombre de graines, GP par graine, voitures par GP, racine, sortie JSON.
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const r = resolve(process.argv[6] ?? '.');
const eng: any = await import(`${r}/src/engine/index.ts`);
const CT: any = await import(`${r}/src/engine/systems/saison/course-tours.ts`);
const TR: any = await import(`${r}/src/engine/systems/saison/trains.ts`);
const B: any = await import(`${r}/src/engine/balance/course.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const [g0, ng, ngp, nv] = process.argv.slice(2).map(Number);
const res: any[] = [];
const place = (a: any, id: string) => { const v = Object.values(a.etat.voitures) as any[]; const tri = v.sort((x, y) => (y.enCourse ? 1 : 0) - (x.enCourse ? 1 : 0) || (y.tour - x.tour) || x.temps - y.temps); return tri.findIndex((x) => x.id === id) + 1; };
const cle = (s: any) => s.composes.join() + '|' + s.relais.join();
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 3);
  for (let k = 0; k < ngp; k++) {
    const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => !x.termine).sort((a, b) => a.saison - b.saison || a.manche - b.manche)[0];
    const a0 = eng.apercuGrandPrix(m, gp.id, 0);
    if (a0 && !a0.pluie) {
      const fin = eng.apercuGrandPrix(m, gp.id, a0.tours);
      const fac = a0.circuitPiste.facilite;
      const ids = a0.partants.map((p: any) => p.id).sort();
      for (let i = 0, n = 0; i < ids.length && n < nv; i++) {
        const id = ids[(i * 7 + k * 3 + g) % ids.length];
        const p = a0.partants.find((x: any) => x.id === id);
        if (!p.trains || p.strategieImposee) continue;
        const f = p.fEstime ?? p.fReel;
        const perte = (((a0.etat.perteVoieS ?? B.ARRETS.perteVoieS) + CT.arretEquipe(p.equipe).immobilisationS) / a0.tempsS) * 100;
        const poss = CT.strategiesPossibles(a0.tours, f, perte, p.trains, a0.tempsS);
        if (!poss.length) continue;
        const pur = (s: any) => (s.cout / 100) * a0.tempsS, tot = (s: any) => pur(s) + TR.coutPisteS(s, fac);
        const rec = p.strategie, nr = rec.relais.length;
        const argmin = (l: any[], c: (s: any) => number) => l.reduce((a, b) => (c(b) < c(a) ? b : a));
        const meme = poss.filter((s: any) => s.relais.length === nr);
        const regles: Record<string, any> = { T: poss[0], S: argmin(poss, tot), M: meme.length ? argmin(meme, pur) : rec, SM: meme.length ? argmin(meme, tot) : rec };
        const avant = place(fin, id), cache: Record<string, number> = { [cle(rec)]: avant };
        const out: any = { g, gp: gp.id, id, fac, arretsRec: nr - 1, avant };
        for (const [nom, s] of Object.entries(regles)) {
          if (!(cle(s) in cache)) {
            gp.direct = { ordres: [], strategies: { [id]: { composes: [...s.composes], relais: [...s.relais] } } };
            cache[cle(s)] = place(eng.apercuGrandPrix(m, gp.id, a0.tours), id);
            delete gp.direct;
          }
          out[nom] = cache[cle(s)]; out[nom + 'arrets'] = s.relais.length - 1; out[nom + 'diff'] = cle(s) !== cle(rec);
        }
        res.push(out); n++;
      }
    }
    while (!gp.termine) mo.avancerUneSemaine(m);
  }
}
writeFileSync(process.argv[7], JSON.stringify(res));
console.log('cas', res.length);
