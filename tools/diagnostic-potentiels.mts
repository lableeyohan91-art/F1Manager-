/**
 * D-231 (porteur, 30/11) : échelle des potentiels (19–20 générationnel, 18 champion possible, 17 très bon, 15–16 bon, 13–14 moyen).
 * Mesure avant / après, mêmes graines : potentiels au départ (pilotes réels et générés), puis au fil des saisons : niveau des meilleurs,
 * champions (pilote réel ou généré, niveau), pilotes générés qui atteignent 17 / 18 / 19 de niveau.
 * Usage : npx tsx tools/diagnostic-potentiels.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 5), S = Number(process.argv[3] ?? 15);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const moy = (l: number[]) => (l.length ? l.reduce((s, x) => s + x, 0) / l.length : NaN);
const departGen: Record<number, number> = {};
const champions: { genere: boolean; niveau: number; age: number }[] = [];
const top3: Record<number, number[]> = {}, moyGrille: Record<number, number[]> = {};
const atteint = { 17: 0, 18: 0, 19: 0 } as Record<number, number>;
const suivis: Record<string, Record<number, number[]>> = {};
const SUIVIS = ['Verstapen', 'Hadjard', 'Antoneli', 'Leclerq', 'Noris', 'Linblad'];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const P = () => Object.values(eng.table(m, eng.TABLES.personnes)) as any[];
  for (const p of P()) if (p.poste.startsWith('pilote') && p.statut !== 'retraite' && p.origine === 'generee' && p.potentiel >= 16) departGen[p.potentiel] = (departGen[p.potentiel] ?? 0) + 1;
  const maxNiv = new Map<string, number>();
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    if (m.date.semaine !== 3) continue;
    const a = m.date.annee - 2027;
    const tit = P().filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire');
    const nv = tit.map((p) => eng.niveauMetier(p)).sort((x, y) => y - x);
    (top3[a] ??= []).push(moy(nv.slice(0, 3))); (moyGrille[a] ??= []).push(moy(nv));
    for (const p of P()) if (p.poste.startsWith('pilote') && p.origine === 'generee') maxNiv.set(p.id, Math.max(maxNiv.get(p.id) ?? 0, eng.niveauMetier(p)));
    for (const p of P()) if (SUIVIS.includes(p.nom) && p.statut !== 'retraite') ((suivis[p.nom] ??= {})[a] ??= []).push(eng.niveauMetier(p));
    const prec = (eng.table(m, eng.TABLES.saisons) as any)[`ssn_${m.date.annee - 1}`];
    const ch = prec?.pilotes?.slice().sort((x: any, y: any) => y.points - x.points)[0];
    const pc = ch && (eng.table(m, eng.TABLES.personnes) as any)[ch.pilote];
    if (pc) champions.push({ genere: pc.origine === 'generee', niveau: eng.niveauMetier(pc), age: m.date.annee - 1 - pc.anneeNaissance });
  }
  for (const v of maxNiv.values()) for (const s of [17, 18, 19]) if (v >= s) atteint[s]!++;
  process.stderr.write(`graine ${g}\n`);
}
console.log(`# Potentiels — ${N} graines × ${S} saisons\n`);
console.log(`Pilotes générés au départ, par potentiel (total des ${N} graines) : ${Object.entries(departGen).map(([k, v]) => `${k} → ${v}`).join(', ')}\n`);
console.log(`Pilotes générés ayant atteint au moins (niveau, sur ${S} saisons, total des graines) : 17 → ${atteint[17]}, 18 → ${atteint[18]}, 19 → ${atteint[19]}\n`);
console.log(`Champions : ${champions.length} titres ; pilotes générés : ${champions.filter((c) => c.genere).length} ; niveau moyen ${moy(champions.map((c) => c.niveau)).toFixed(1)} ; âge moyen ${moy(champions.map((c) => c.age)).toFixed(1)}\n`);
console.log('| Saison | Niveau moyen des 3 meilleurs | Niveau moyen de la grille | ' + SUIVIS.join(' | ') + ' |\n|---|---|---|' + SUIVIS.map(() => '---').join('|') + '|');
for (const a of Object.keys(top3).map(Number).sort((x, y) => x - y)) if (a % 2 === 0 || a === 1) console.log(`| ${2027 + a} | ${moy(top3[a]!).toFixed(2)} | ${moy(moyGrille[a]!).toFixed(2)} | ${SUIVIS.map((n) => { const l = suivis[n]?.[a]; return l?.length ? moy(l).toFixed(1) : '—'; }).join(' | ')} |`);
