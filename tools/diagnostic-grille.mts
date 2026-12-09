/**
 * Porteur (30/11) : « combien de changements de pilote par an ? entre 1 et 3, c'est bien » ; « qui a le plus gros potentiel, et comment
 * déclinent les anciens (Bottas, Pérez) ? ». Changements = baquets de titulaire occupés par un autre pilote qu'au début de la saison
 * précédente (relevé semaine 3). Usage : npx tsx tools/diagnostic-grille.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 12);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const SUIVIS = ['Botas', 'Pérès', 'Alonzo', 'Hammilton', 'Verstapen', 'Hadjard', 'Antoneli', 'Linblad'];
const changements: number[][] = [];
const niveaux: Record<string, Record<number, number[]>> = {};
let potentiels = '';
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const parSaison: number[] = [];
  let prec: Set<string> | null = null;
  if (g === 1) {
    const ps = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]).filter((p) => p.poste.startsWith('pilote') && p.statut !== 'retraite');
    potentiels = ps.map((p) => ({ n: `${p.prenom} ${p.nom}`, age: m.date.annee - p.anneeNaissance, niv: eng.niveauMetier(p), pot: p.potentiel, est: eng.potentielEstime(m, null, p).centre }))
      .sort((a, b) => b.pot - a.pot).slice(0, 15)
      .map((x) => `| ${x.n} | ${x.age} | ${x.niv.toFixed(1)} | ${x.pot.toFixed(1)} | ${x.est.toFixed(1)} |`).join('\n');
  }
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    if (m.date.semaine !== 3) continue;
    const ps = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]);
    const tit = new Set(ps.filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire').map((p) => `${p.ecurie}|${p.id}`));
    if (prec) parSaison.push([...tit].filter((x) => !prec!.has(x)).length);
    prec = tit;
    // Nuit du 09/12 : seulement tant qu'il est pilote (un reconverti en directeur sportif a un niveau de dirigeant, pas de pilote).
    for (const p of ps) if (SUIVIS.includes(p.nom) && p.statut !== 'retraite' && p.poste.startsWith('pilote')) ((niveaux[p.nom] ??= {})[m.date.annee] ??= []).push(eng.niveauMetier(p));
  }
  changements.push(parSaison);
  process.stderr.write(`graine ${g}\n`);
}
const moy = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : NaN);
console.log(`# Grille — ${N} graines × ${S} saisons\n`);
console.log(`Changements de baquet titulaire par saison (sur 22) : moyenne ${moy(changements.flat()).toFixed(1)} ; min ${Math.min(...changements.flat())} ; max ${Math.max(...changements.flat())}`);
console.log(`Par saison (moyenne des graines) : ${changements[0]!.map((_, i) => moy(changements.map((l) => l[i]!).filter((x) => x !== undefined)).toFixed(1)).join(', ')}\n`);
console.log('## Plus gros potentiels au départ (graine 1)\n\n| Pilote | Âge | Niveau | Potentiel (vrai) | Potentiel estimé (paddock) |\n|---|---|---|---|---|\n' + potentiels);
const annees = [...new Set(SUIVIS.flatMap((n) => Object.keys(niveaux[n] ?? {}).map(Number)))].sort();
console.log('\n## Niveau en début de saison (moyenne des graines où il est encore en activité ; entre parenthèses : nombre de graines)\n\n| Année | ' + SUIVIS.join(' | ') + ' |\n|---|' + SUIVIS.map(() => '---').join('|') + '|');
for (const a of annees) console.log(`| ${a} | ${SUIVIS.map((n) => { const l = niveaux[n]?.[a]; return l?.length ? `${moy(l).toFixed(1)} (${l.length})` : '—'; }).join(' | ')} |`);
