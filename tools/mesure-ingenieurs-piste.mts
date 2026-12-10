/** D-302 : mesure avant/après des ingénieurs de piste (N graines × S saisons, à partir de la graine G0). Usage : npx tsx tools/mesure-ingenieurs-piste.mts <racine du dépôt> <N> <S> <sortie.json> [G0] */
const [racine, N, S, sortie] = [process.argv[2]!, Number(process.argv[3]), Number(process.argv[4]), process.argv[5]!];
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { serialiser } = await import(`${racine}/src/engine/core/sauvegarde.ts`);
const fs = await import('node:fs');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const res: any[] = [];
const G0 = Number(process.argv[6] ?? 1);
for (let g = G0; g < G0 + N; g++) {
  const t0 = performance.now();
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const coh0 = eng.verifierCoherence ? eng.verifierCoherence(m).length : -1;
  let prec: Set<string> | null = null;
  const saisons: any[] = [];
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    if (m.date.semaine !== 3) continue;
    const ps = Object.values(eng.table(m, eng.TABLES.personnes)) as any[];
    const tit = new Set(ps.filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire').map((p) => `${p.ecurie}|${p.id}`));
    const ann = m.date.annee - 1;
    const gps = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => x.saison === ann && x.termine);
    const pts: Record<string, number> = {}, ptsE: Record<string, number> = {};
    let reg = 0, nreg = 0, ab = 0, nres = 0, ecartVainq: number[] = [];
    const vainqueurs = new Set<string>();
    for (const gp of gps) for (const r of gp.resultats) {
      pts[r.pilote] = (pts[r.pilote] ?? 0) + r.points; ptsE[r.ecurie] = (ptsE[r.ecurie] ?? 0) + r.points;
      nres++; if (r.abandon) ab++;
      if (r.position === 1) vainqueurs.add(r.pilote);
      if (r.position === 2 && r.ecartPct != null) ecartVainq.push(r.ecartPct);
      if (r.explication) { reg += r.explication.reglage ?? 0; nreg++; }
    }
    const cl = Object.entries(pts).sort((a, b) => b[1] - a[1]); const ce = Object.entries(ptsE).sort((a, b) => b[1] - a[1]);
    const ip = ps.filter((p) => p.statut === 'actif' && p.poste === 'ingenieur_piste');
    saisons.push({ annee: ann, gps: gps.length, champion: cl[0]?.[0], ecartTitre: (cl[0]?.[1] ?? 0) - (cl[1]?.[1] ?? 0), championE: ce[0]?.[0], ecartTitreE: (ce[0]?.[1] ?? 0) - (ce[1]?.[1] ?? 0),
      vainqueurs: vainqueurs.size, abandonsPct: nres ? (100 * ab) / nres : 0, reglageMoyPct: nreg ? reg / nreg : 0, ecart2e: ecartVainq.length ? ecartVainq.reduce((a, b) => a + b, 0) / ecartVainq.length : 0,
      changements: prec ? [...tit].filter((x) => !prec!.has(x)).length : null, personnes: ps.length, actifs: ps.filter((p) => p.statut === 'actif').length,
      ingenieursPiste: ip.length, ingenieursPisteLibres: ps.filter((p) => p.statut === 'libre' && p.poste === 'ingenieur_piste').length,
      binomes: (Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]).reduce((s, e) => s + Object.keys(e.binomes ?? {}).length, 0),
      synergies: (Object.values(eng.table(m, 'binomes')) as any[]).map((b) => b.synergie) });
    prec = tit;
  }
  const coh = eng.verifierCoherence ? eng.verifierCoherence(m) : [];
  res.push({ graine: g, secondes: (performance.now() - t0) / 1000, tailleKo: serialiser(m).length / 1024, coherenceDepart: coh0, coherenceFin: coh.length, problemes: coh.slice(0, 5), saisons });
  process.stderr.write(`graine ${g} ${((performance.now() - t0) / 1000).toFixed(0)} s\n`);
  fs.writeFileSync(sortie, JSON.stringify(res, null, 1));
}
