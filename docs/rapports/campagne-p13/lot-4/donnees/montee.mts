// Lot 4 : d'où vient la montée du niveau des cadres techniques ? On suit les personnes en poste chaque saison.
const racine = process.env.RACINE ?? '/home/user/f1manager-';
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 10);
const POSTES = ['directeur_technique', 'responsable_aero', 'responsable_conception'];
const moy = (p: any) => { const v = ['aerodynamique', 'conception'].map((k) => p.competences?.[k]).filter((x) => typeof x === 'number') as number[]; return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
const res: any = { restes: [], entrants: [], sortants: [], ages: [] };
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  let avant = new Map<string, number>();
  for (let s = 0; s <= S; s++) {
    const pers = Object.values(m.tables['personnes']) as any[];
    const en = pers.filter((p) => p.statut === 'actif' && p.ecurie && POSTES.includes(p.poste));
    const maint = new Map(en.map((p) => [p.id, moy(p)]));
    const an = m.date.annee;
    if (s > 0) {
      for (const [id, c] of maint) { if (avant.has(id)) res.restes.push({ an, d: c - avant.get(id)!, c0: avant.get(id) }); else res.entrants.push({ an, c }); }
      for (const [id, c] of avant) if (!maint.has(id)) { const p = m.tables['personnes'][id] as any; res.sortants.push({ an, c, statut: p?.statut, poste: p?.poste }); }
    }
    for (const p of en) res.ages.push({ an, age: an - (p.naissance ?? p.anneeNaissance ?? an) });
    avant = maint;
    if (s < S) mo.avancer(m, 52);
  }
  console.error(`graine ${g} faite`);
}
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
console.log('Cadres restés en poste : variation moyenne par an', mean(res.restes.map((r: any) => r.d)).toFixed(2), `(${res.restes.length} cas)`);
for (const b of [[0, 13], [13, 15], [15, 17], [17, 21]]) { const x = res.restes.filter((r: any) => r.c0 >= b[0] && r.c0 < b[1]); console.log(`  partant de ${b[0]}–${b[1]} : ${mean(x.map((r: any) => r.d)).toFixed(2)} (${x.length})`); }
console.log('Entrants (nouveaux en poste) : compétence moyenne', mean(res.entrants.map((r: any) => r.c)).toFixed(2), `(${res.entrants.length})`);
console.log('Sortants : compétence moyenne', mean(res.sortants.map((r: any) => r.c)).toFixed(2), `(${res.sortants.length})`, JSON.stringify(res.sortants.reduce((a: any, r: any) => ((a[r.statut] = (a[r.statut] ?? 0) + 1), a), {})));
const parAn = new Map<number, number[]>(); for (const a of res.ages) (parAn.get(a.an) ?? parAn.set(a.an, []).get(a.an)!).push(a.age);
console.log('Âge moyen des cadres par saison', [...parAn].map(([an, v]) => `${an}:${mean(v).toFixed(1)}`).join(' '));
