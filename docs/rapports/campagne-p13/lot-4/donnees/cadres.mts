// Lot 4 : compétence des cadres techniques par écurie et par saison ; où travaillent les meilleurs cadres.
const racine = process.env.RACINE ?? '/home/user/f1manager-';
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[2] ?? 12), S = Number(process.argv[3] ?? 10);
const POSTES = ['directeur_technique', 'responsable_aero', 'responsable_conception'];
const out: any[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const graine: any = { graine: g, saisons: [] };
  for (let s = 0; s <= S; s++) {
    const annee = m.date.annee;
    const pers = Object.values(m.tables['personnes']) as any[];
    const moy = (p: any) => { const v = ['aerodynamique', 'conception'].map((k) => p.competences?.[k]).filter((x) => typeof x === 'number') as number[]; return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };
    const cadres = pers.filter((p) => p.statut === 'actif' && POSTES.includes(p.poste));
    const parEcurie: Record<string, number[]> = {};
    for (const p of cadres) if (p.ecurie) (parEcurie[p.ecurie] ??= []).push(moy(p));
    const sansPoste = pers.filter((p) => POSTES.includes(p.poste) && p.statut !== 'actif' && p.statut !== 'retraite' && !p.ecurie).map(moy).filter((x) => !isNaN(x)).sort((a, b) => b - a).slice(0, 5);
    const prec = m.tables['saisons']?.[`ssn_${annee - 1}`] as any;
    const rang: Record<string, number> = {};
    prec?.constructeurs?.forEach((c: any, i: number) => (rang[c.ecurie] = i + 1));
    const top = cadres.filter((p) => p.ecurie).map((p) => ({ e: p.ecurie, c: moy(p), age: p.age ?? null })).sort((a, b) => b.c - a.c).slice(0, 6).map((x) => ({ ...x, rang: rang[x.e] ?? null }));
    graine.saisons.push({ annee, parEcurie: Object.fromEntries(Object.entries(parEcurie).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length])), sansPoste, top });
    if (s < S) mo.avancer(m, 52);
  }
  out.push(graine);
  console.error(`graine ${g} faite`);
}
console.log(JSON.stringify(out));
