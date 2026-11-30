/**
 * D-225 — qualifications et trafic : tours gênés, duels de coéquipiers (écart de niveau ≥ 1), défaites dues au seul trafic, Verstapen face
 * à Hadjard, victoires depuis la pole. Nécessite une copie du moteur qui expose le résultat des qualifications (globalThis.__rq, voir le
 * rapport docs/rapports/qualifs-trafic/rapport.md). Usage : npx tsx tools/diagnostic-qualifs-trafic.mts <racine de la copie>
 */
const R = process.argv[2];
const eng = await import(`${R}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${R}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(R));
const G = globalThis as any;
let tours = 0, trafic = 0, duels = 0, gagnes = 0, rb = 0, rbG = 0, gps = 0, poleVict = 0, perduesTrafic = 0;
for (let g = 1; g <= 8; g++) {
  G.__rq = {};
  const m = sc.creerMonde(g), mo = sc.creerMoteur(); const vus = new Set<string>();
  for (let k = 0; k < 52; k++) {
    mo.avancerUneSemaine(m);
    for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
      if (!gp.termine || vus.has(gp.id) || !G.__rq[gp.id]) continue; vus.add(gp.id);
      const rq = G.__rq[gp.id]; gps++;
      for (const s of rq.seances) for (const so of s.sorties) for (const t of so.tours) { tours++; if (t.trafic) trafic++; }
      const vainqueur = gp.resultats.find((r: any) => r.position === 1)?.pilote;
      if (vainqueur && vainqueur === rq.grille[0]) poleVict++;
      const P = eng.table(m, eng.TABLES.personnes) as any;
      const parE = new Map<string, string[]>();
      for (const id of rq.grille) { const e = P[id]?.ecurie; if (e) (parE.get(e) ?? parE.set(e, []).get(e)!).push(id); }
      for (const [e, ids] of parE) {
        if (ids.length !== 2) continue;
        const [a, b] = ids.sort((x, y) => eng.niveauMetier(P[y]) - eng.niveauMetier(P[x]));
        if (eng.niveauMetier(P[a]) - eng.niveauMetier(P[b]) < 1) continue; // duels avec un vrai écart de niveau
        const ok = rq.grille.indexOf(a) < rq.grille.indexOf(b);
        duels++; if (ok) gagnes++;
        if (e === 'eq_redbull') { rb++; if (ok) rbG++; }
        if (!ok) {
          const s = [...rq.seances].reverse().find((x: any) => x.participants.includes(a) && x.participants.includes(b));
          const ta = s ? s.sorties.filter((x: any) => x.pilote === a).flatMap((x: any) => x.tours).filter((t: any) => t.tempsPct !== null) : [];
          if (ta.length && ta.every((t: any) => t.trafic)) perduesTrafic++;
        }
      }
    }
  }
  process.stderr.write(`g${g} `);
}
const pc = (a: number, b: number) => `${(100 * a / Math.max(1, b)).toFixed(1)} %`;
console.log(`\n| Indicateur (8 graines × 1 saison, ${gps} GP) | Valeur |\n|---|---|`);
console.log(`| Tours lancés | ${tours} |\n| Tours gênés par le trafic | ${pc(trafic, tours)} |`);
console.log(`| Duels (écart de niveau ≥ 1) gagnés par le meilleur | ${pc(gagnes, duels)} (${duels}) |`);
console.log(`| … dont défaites où tous ses tours étaient gênés | ${perduesTrafic} sur ${duels - gagnes} |`);
console.log(`| Verstapen devant Hadjard | ${pc(rbG, rb)} (${rb}) |`);
console.log(`| Victoires depuis la pole | ${pc(poleVict, gps)} |`);
