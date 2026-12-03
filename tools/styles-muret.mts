/**
 * D-262 (porteur : « fais tester : si l'agressif n'est que punitif, il faut un 4e niveau ») — ce que rapporte et coûte chaque style de
 * muret pour une écurie de l'IA : même monde, mêmes graines ; le style de l'écurie suivie est imposé (prudent, équilibré, offensif) ou
 * laissé dynamique ; les autres écuries gardent leur comportement normal. Sortie : points par saison et points par course.
 * Usage : npx tsx tools/styles-muret.mts <écurie> <style|dynamique> <graine> <nb graines> <saisons> [réglages] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, STYLE, g0, ng, S] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4] ?? 1), Number(process.argv[5] ?? 1), Number(process.argv[6] ?? 3)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[7] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const e = eng.table(m, eng.TABLES.ecuries)[ID];
  if (STYLE !== 'dynamique') e.styleStrategie = STYLE;
  const saisons: { annee: number; points: number; rang: number; courses: number[] }[] = [];
  for (let k = 0; k < S; k++) {
    const annee = m.date.annee;
    mo.avancer(m, 53);
    const s = eng.table(m, eng.TABLES.saisons)[`ssn_${annee}`];
    if (!s) continue;
    const cl = [...s.constructeurs].sort((a: any, b: any) => b.points - a.points);
    const gps = s.calendrier.map((id: string) => eng.table(m, eng.TABLES.grandsPrix)[id]).filter((x: any) => x?.resultats);
    const courses = gps.map((gp: any) => (gp.resultats as any[]).filter((r) => r.ecurie === ID).reduce((t, r) => t + (r.points ?? 0), 0));
    saisons.push({ annee, points: cl.find((x: any) => x.ecurie === ID)?.points ?? 0, rang: cl.findIndex((x: any) => x.ecurie === ID) + 1, courses });
  }
  sortie.push({ graine: g, ecurie: ID, style: STYLE, saisons });
  process.stderr.write(`graine ${g} terminée\n`);
}
console.log(JSON.stringify(sortie));
