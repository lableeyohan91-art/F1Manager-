/**
 * Porteur (30/11) : « j'aimerais peut-être jouer avec Cadillac : dis-moi leurs évolutions sur 30 carrières de 10 ans ». Cadillac menée par
 * l'IA (pas le joueur) : classement constructeurs, points, podiums, victoires, trésorerie, pilotes, team principal, saison par saison.
 * Usage : npx tsx tools/diagnostic-cadillac.mts <graines> <saisons> [écurie]
 */
const N = Number(process.argv[2] ?? 30), S = Number(process.argv[3] ?? 10), ID = process.argv[4] ?? 'eq_cadillac';
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
type Ligne = { rang: number; points: number; podiums: number; victoires: number; treso: number; pilotes: string; tp: string };
const parts: Ligne[][] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const res: Ligne[] = [];
  let annee = m.date.annee;
  for (let k = 0; k < 52 * S + 2; k++) {
    mo.avancerUneSemaine(m);
    const s = (eng.table(m, eng.TABLES.saisons) as any)[`ssn_${annee}`];
    if (s?.termine && res.length < annee - (m.date.annee - res.length) + 1 && !res[annee - 2027]) {
      const i = s.constructeurs.findIndex((x: any) => x.ecurie === ID);
      const lp = s.pilotes.filter((x: any) => x.ecurie === ID);
      const P = eng.table(m, eng.TABLES.personnes) as any;
      const tp = (Object.values(P) as any[]).find((p) => p.ecurie === ID && p.poste === 'team_principal' && p.statut === 'actif');
      res[annee - 2027] = { rang: i + 1, points: s.constructeurs[i]?.points ?? 0, podiums: lp.reduce((a: number, x: any) => a + (x.podiums ?? 0), 0), victoires: lp.reduce((a: number, x: any) => a + (x.victoires ?? 0), 0),
        treso: Math.round(eng.financesDe(m, ID)?.tresorerieMEUR ?? 0), pilotes: lp.map((x: any) => P[x.pilote]?.nom ?? '?').join(' + '), tp: tp ? tp.nom : '—' };
      annee++;
    }
    if (res.filter(Boolean).length >= S) break;
  }
  parts.push(res);
  process.stderr.write(`partie ${g} : ${res.map((x) => x?.rang ?? '?').join(' ')}\n`);
}
const moy = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN);
const med = (l: number[]) => { const t = [...l].sort((a, b) => a - b); return t.length ? t[Math.floor(t.length / 2)]! : NaN; };
console.log(`# Cadillac (IA) — ${N} carrières de ${S} saisons\n`);
console.log('| Saison | Rang moyen | Rang médian | Meilleur / pire | Top 5 (part) | Points moyens | Podiums (moy.) | Victoires (total) | Trésorerie moyenne (M€) |\n|---|---|---|---|---|---|---|---|---|');
for (let a = 0; a < S; a++) {
  const l = parts.map((p) => p[a]).filter(Boolean) as Ligne[];
  if (!l.length) continue;
  const r = l.map((x) => x.rang);
  console.log(`| ${2027 + a} | ${moy(r).toFixed(1)} | ${med(r)} | ${Math.min(...r)} / ${Math.max(...r)} | ${Math.round((100 * r.filter((x) => x <= 5).length) / r.length)} % | ${moy(l.map((x) => x.points)).toFixed(0)} | ${moy(l.map((x) => x.podiums)).toFixed(1)} | ${l.reduce((s, x) => s + x.victoires, 0)} | ${moy(l.map((x) => x.treso)).toFixed(0)} |`);
}
const fin = parts.map((p) => p[S - 1]).filter(Boolean) as Ligne[];
const titres = parts.reduce((s, p) => s + p.filter((x) => x?.rang === 1).length, 0);
console.log(`\nTitres constructeurs sur ${N * S} saisons : ${titres}. Carrières où Cadillac finit dans le top 5 la dernière saison : ${fin.filter((x) => x.rang <= 5).length}/${fin.length} ; dernière : ${fin.filter((x) => x.rang === 11).length}/${fin.length}.`);
console.log('\n## Quelques carrières (rang par saison, pilotes de la dernière saison)\n');
parts.slice(0, 10).forEach((p, i) => console.log(`- Partie ${i + 1} : ${p.map((x) => x?.rang ?? '?').join(' → ')} · ${p[S - 1]?.pilotes ?? ''} · team principal ${p[S - 1]?.tp ?? ''}`));
