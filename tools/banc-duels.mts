/**
 * D-278 — banc des duels. Usage : npx tsx tools/banc-duels.mts [graines=6] [écurie=eq_alpine]
 *
 * 1. Dépassements par course (toutes les voitures), ancien tirage (`DUEL2.actif` = 0) contre duel en face-à-face, mêmes graines.
 * 2. Contrefactuel : l'écurie choisie impose toute la saison un plan d'attaque, ou une réponse en défense, à ses deux pilotes ; les autres
 *    laissent le pilote décider. Points et place moyenne comparés à « auto » (même graine, même monde).
 * 3. Table des plans contre les réponses (tours de duel, part des places prises), relevée sur les 4 premières courses de chaque graine.
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const bal = await import(`${racine}/src/engine/balance/course.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ng = Number(process.argv[2] ?? 6), ecurie = process.argv[3] ?? 'eq_alpine';
const fr = (x: number, d = 2) => x.toFixed(d).replace('.', ',');

type Gp = { id: string; termine: boolean; manche: number; resultats: { ecurie: string; position: number | null; points: number; explication?: { depassements?: number } }[] };
const gps = (m: any) => (Object.values(m.tables['grandsprix']) as Gp[]);

function saison(g: number, consigne: Record<string, string> | null, stats?: Record<string, { n: number; passe: number }>) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  if (consigne) {
    const e = m.tables['ecuries'][ecurie] as { consignesCourse?: Record<string, unknown> };
    const pilotes = (Object.values(m.tables['personnes']) as { id: string; ecurie?: string; poste?: string; statut: string }[]).filter((p) => p.ecurie === ecurie && p.poste === 'pilote_titulaire' && p.statut === 'actif');
    e.consignesCourse = Object.fromEntries(pilotes.map((p) => [p.id, { conduite: 'neutre', batterie: 'neutre', carburant: 'neutre', pneus: 'neutre', ...consigne }]));
  }
  if (stats) {
    // Relevé de la table des plans : on rejoue les 4 premières courses jusqu'au dernier tour (aperçu), avant de les courir.
    for (let k = 0; k < 4; k++) {
      let gp: Gp | undefined;
      for (let s = 0; s < 60 && !gp; s++) {
        gp = gps(m).filter((x) => !x.termine).sort((a, b) => a.manche - b.manche)[0];
        const a0 = gp && eng.apercuGrandPrix(m, gp.id, 0);
        if (!a0) { gp = undefined; mo.avancer(m, 1); }
      }
      if (!gp) break;
      const a = eng.apercuGrandPrix(m, gp.id, 0)!;
      const fin = eng.apercuGrandPrix(m, gp.id, a.tours)!;
      for (const [cle, x] of Object.entries((fin.etat as any).statsDuels ?? {}) as [string, { n: number; passe: number }][]) {
        const s = (stats[cle] ??= { n: 0, passe: 0 }); s.n += x.n; s.passe += x.passe;
      }
      mo.avancer(m, 1);
    }
  }
  mo.avancer(m, 50);
  const finis = gps(m).filter((x) => x.termine);
  const rs = finis.flatMap((x) => x.resultats.filter((r) => r.ecurie === ecurie));
  const classes = rs.filter((r) => r.position);
  return {
    pts: rs.reduce((a, r) => a + r.points, 0),
    pos: classes.reduce((a, r) => a + r.position!, 0) / Math.max(1, classes.length),
    depParCourse: finis.reduce((a, x) => a + x.resultats.reduce((b, r) => b + (r.explication?.depassements ?? 0), 0), 0) / Math.max(1, finis.length),
  };
}

const out: string[] = [`# Banc des duels (D-278) — ${ng} graines × 1 saison, écurie ${ecurie}`, ''];
// 1. Ancien contre nouveau.
const dep: Record<string, number[]> = { ancien: [], duel: [] };
for (let g = 1; g <= ng; g++) {
  bal.DUEL2.actif = 0; dep.ancien!.push(saison(g, null).depParCourse);
  bal.DUEL2.actif = 1; dep.duel!.push(saison(g, null).depParCourse);
  process.stderr.write(`dépassements, graine ${g}\n`);
}
const moy = (x: number[]) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
out.push('## Dépassements par course (toutes les voitures)', '', '| Règle | Dépassements par course |', '| --- | --- |');
out.push(`| Ancien tirage (bonus de duel) | ${fr(moy(dep.ancien!), 1)} |`, `| Duel en face-à-face | ${fr(moy(dep.duel!), 1)} |`, '');

// 2. Contrefactuel des plans imposés.
const variantes: Record<string, Record<string, string>> = {
  auto: {}, freinage: { planDuel: 'freinage' }, croisement: { planDuel: 'croisement' }, pression: { planDuel: 'pression' }, tout_donner: { planDuel: 'tout_donner' },
  couvrir: { reponseDuel: 'couvrir' }, sortie: { reponseDuel: 'sortie' }, rythme: { reponseDuel: 'rythme' }, batterie: { reponseDuel: 'batterie' },
};
const res: Record<string, { pts: number[]; pos: number[] }> = {};
const stats: Record<string, { n: number; passe: number }> = {};
for (let g = 1; g <= ng; g++) {
  for (const [nom, v] of Object.entries(variantes)) {
    const r = saison(g, nom === 'auto' ? {} : v, nom === 'auto' ? stats : undefined);
    (res[nom] ??= { pts: [], pos: [] }); res[nom]!.pts.push(r.pts); res[nom]!.pos.push(r.pos);
  }
  process.stderr.write(`variantes, graine ${g}\n`);
}
out.push(`## Plan ou réponse imposé toute la saison (${ecurie}), contre « auto »`, '', '| Variante | Points (moyenne) | Écart de points | Place moyenne | Écart de place |', '| --- | --- | --- | --- | --- |');
for (const [nom, r] of Object.entries(res)) {
  const dp = moy(r.pts) - moy(res['auto']!.pts), dq = moy(r.pos) - moy(res['auto']!.pos);
  out.push(`| ${nom} | ${fr(moy(r.pts), 1)} | ${dp >= 0 ? '+' : ''}${fr(dp, 1)} | ${fr(moy(r.pos))} | ${dq >= 0 ? '+' : ''}${fr(dq)} |`);
}
// 3. Table des plans.
out.push('', '## Plans contre réponses (toutes les voitures, 4 premières courses par graine)', '', '| Plan \\ réponse | couvrir | sortie | rythme | batterie | ensemble |', '| --- | --- | --- | --- | --- | --- |');
for (const plan of ['freinage', 'croisement', 'pression', 'tout_donner']) {
  const cells = ['couvrir', 'sortie', 'rythme', 'batterie'].map((rep) => { const x = stats[`${plan}|${rep}`]; return x ? `${fr((100 * x.passe) / x.n, 0)} % (${x.n})` : '—'; });
  const tot = Object.entries(stats).filter(([k]) => k.startsWith(plan + '|')).reduce((a, [, x]) => ({ n: a.n + x.n, passe: a.passe + x.passe }), { n: 0, passe: 0 });
  out.push(`| ${plan} | ${cells.join(' | ')} | ${tot.n ? `${fr((100 * tot.passe) / tot.n, 0)} % (${tot.n})` : '—'} |`);
}
console.log(out.join('\n'));
