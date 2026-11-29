/**
 * Duels en qualifications entre coéquipiers (même voiture) : sur N graines, la première saison (grille 2027) puis les suivantes.
 * Pour chaque écurie et chaque paire de coéquipiers : qualifications gagnées par chacun (place sur la grille de départ), écart moyen de
 * places, et niveau des deux pilotes. Usage : npx tsx tools/duels-qualif.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 10), S = Number(process.argv[3] ?? 1);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
type Duel = { ecurie: string; a: string; b: string; na: number; nb: number; va: number; vb: number; ecart: number; n: number };
const duels = new Map<string, Duel>();
const nom = (m: any, id: string) => { const p = eng.table(m, eng.TABLES.personnes)[id] as any; return p ? `${p.prenom} ${p.nom}` : id; };
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const vus = new Set<string>();
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
      if (!gp.termine || vus.has(gp.id)) continue;
      vus.add(gp.id);
      const parEcurie = new Map<string, any[]>();
      for (const r of gp.resultats) if (r.explication?.grille) (parEcurie.get(r.ecurie) ?? parEcurie.set(r.ecurie, []).get(r.ecurie)!).push(r);
      for (const [e, l] of parEcurie) {
        if (l.length !== 2) continue;
        const [x, y] = [...l].sort((u, v) => (u.pilote < v.pilote ? -1 : 1));
        const cle = `${e}|${x.pilote}|${y.pilote}`;
        const d = duels.get(cle) ?? { ecurie: (eng.table(m, eng.TABLES.ecuries)[e] as any)?.nom ?? e, a: nom(m, x.pilote), b: nom(m, y.pilote), na: 0, nb: 0, va: 0, vb: 0, ecart: 0, n: 0 };
        if (x.explication.grille < y.explication.grille) d.va++; else d.vb++;
        d.ecart += y.explication.grille - x.explication.grille;
        const px = eng.table(m, eng.TABLES.personnes)[x.pilote] as any, py = eng.table(m, eng.TABLES.personnes)[y.pilote] as any;
        d.na += eng.niveauMetier(px); d.nb += eng.niveauMetier(py); d.n++;
        duels.set(cle, d);
      }
    }
  }
  process.stderr.write(`graine ${g} faite\n`);
}
console.log(`# Duels en qualifications entre coéquipiers — ${N} graines × ${S} saison(s)\n`);
console.log('| Écurie | Pilote A (niveau) | Pilote B (niveau) | Qualifs gagnées A – B | Part de A | Écart moyen (places, + = A devant) |\n|---|---|---|---|---|---|');
const l = [...duels.values()].filter((d) => d.n >= 10).sort((u, v) => (u.ecurie < v.ecurie ? -1 : 1) || v.n - u.n);
for (const d of l) {
  // A = le mieux noté des deux, pour lire « le meilleur gagne x % ».
  const inv = d.nb > d.na;
  const [A, B, va, vb, na, nb] = inv ? [d.b, d.a, d.vb, d.va, d.nb, d.na] : [d.a, d.b, d.va, d.vb, d.na, d.nb];
  console.log(`| ${d.ecurie} | ${A} (${(na / d.n).toFixed(1)}) | ${B} (${(nb / d.n).toFixed(1)}) | ${va} – ${vb} | ${Math.round((100 * va) / d.n)} % | ${((inv ? -1 : 1) * d.ecart / d.n).toFixed(1)} |`);
}
