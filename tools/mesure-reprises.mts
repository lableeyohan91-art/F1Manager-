/**
 * D-279 — allers-retours : part des dépassements en piste repris par la voiture dépassée dans les `DUEL2.toursReprise` tours.
 * Usage : npx tsx tools/mesure-reprises.mts [graines=6] [courses=8]
 * Chaque course est rejouée jusqu'au dernier tour (aperçu), sans rien écrire, avec l'ancien tirage (`DUEL2.actif` = 0) puis le duel.
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const bal = await import(`${racine}/src/engine/balance/course.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ng = Number(process.argv[2] ?? 6), nc = Number(process.argv[3] ?? 8);
const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
type Gp = { id: string; termine: boolean; manche: number };
const tot: Record<string, { courses: number; passes: number; reprises: number }> = { ancien: { courses: 0, passes: 0, reprises: 0 }, duel: { courses: 0, passes: 0, reprises: 0 } };
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  for (let k = 0; k < nc; k++) {
    let gp: Gp | undefined;
    for (let s = 0; s < 60 && !gp; s++) {
      gp = (Object.values(m.tables['grandsprix']) as Gp[]).filter((x) => !x.termine).sort((a, b) => a.manche - b.manche)[0];
      if (!gp || !eng.apercuGrandPrix(m, gp.id, 0)) { gp = undefined; mo.avancer(m, 1); }
    }
    if (!gp) break;
    const tours = eng.apercuGrandPrix(m, gp.id, 0)!.tours;
    for (const [nom, actif] of [['ancien', 0], ['duel', 1]] as const) {
      bal.DUEL2.actif = actif;
      const r = (eng.apercuGrandPrix(m, gp.id, tours)!.etat as any).reprises ?? { passes: 0, reprises: 0 };
      const x = tot[nom]!; x.courses++; x.passes += r.passes; x.reprises += r.reprises;
    }
    bal.DUEL2.actif = 1;
    mo.avancer(m, 1);
  }
  process.stderr.write(`graine ${g}\n`);
}
const out = [`# Allers-retours (D-279) — ${ng} graines × ${nc} courses`, '', `Un aller-retour : la voiture dépassée reprend la place dans les ${bal.DUEL2.toursReprise} tours. Dépassements en piste seulement (hors arrêts, hors consignes d'équipe).`, '',
  '| Règle | Dépassements en piste par course | Allers-retours par course | Part des dépassements repris |', '| --- | --- | --- | --- |'];
for (const [nom, x] of Object.entries(tot)) out.push(`| ${nom === 'ancien' ? 'Ancien tirage' : 'Duel en face-à-face'} | ${fr(x.passes / x.courses)} | ${fr(x.reprises / x.courses)} | ${fr((100 * x.reprises) / Math.max(1, x.passes), 0)} % |`);
console.log(out.join('\n'));
