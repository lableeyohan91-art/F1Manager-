/**
 * Prompt maître, partie XIV (points 39 et 40) — les pièces servent-elles en course ? Sur les mêmes Grands Prix (mêmes mondes, mêmes
 * tirages), la pièce montée d'un type est améliorée de +2 ou +5 points d'efficacité pour Haas, ou rendue fragile ; on mesure la place
 * moyenne, les points et les pannes. Rien n'est gardé dans le monde (la pièce est remise en l'état après chaque aperçu).
 * Usage : npx tsx tools/campagne-pieces.mts [graines]
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[2] ?? 2);
const ECURIE = 'eq_haas';
const agg = new Map<string, { n: number; pos: number; pts: number; pannes: number }>();
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const saison = m.tables['saisons'][`ssn_${gp.saison}`];
      const pieces = (Object.values(m.tables['pieces']) as any[]).filter((p) => p.ecurie === ECURIE && p.installee);
      const variantes: [string, () => () => void][] = [['référence', () => () => {}]];
      for (const p of pieces) for (const d of [2, 5]) variantes.push([`${p.type} +${d}`, () => { const e0 = p.efficacite; p.efficacite = e0 + d; return () => { p.efficacite = e0; }; }]);
      variantes.push(['une pièce fragile (fond plat)', () => { const p = pieces.find((x) => x.type === 'fond_plat') ?? pieces[0]; const f0 = p.fragile; p.fragile = true; return () => { if (f0) p.fragile = f0; else delete p.fragile; }; }]);
      for (const [nom, appliquer] of variantes) {
        const annuler = appliquer();
        eng.invaliderVoitures(m); // les paramètres de la voiture sont gardés en cache : on les fait recalculer
        const a = eng.apercuGrandPrix(m, gp.id, 999);
        annuler(); eng.invaliderVoitures(m);
        if (!a) continue;
        const fin = a.etat.ordre.filter((id: string) => a.etat.voitures[id].enCourse);
        const res = gp.resultats; // vide avant la course
        for (const [id, ec] of Object.entries(a.ecuries)) if (ec === ECURIE) {
          const pos = fin.indexOf(id);
          const x = agg.get(nom) ?? { n: 0, pos: 0, pts: 0, pannes: 0 };
          x.n++; x.pos += pos >= 0 ? pos + 1 : 22; x.pts += pos >= 0 ? (saison.bareme[pos] ?? 0) : 0; x.pannes += pos < 0 ? 1 : 0;
          agg.set(nom, x);
        }
        void res;
      }
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g}`);
}
const ref = agg.get('référence')!;
console.log('| Variante | Place moyenne | Gain (places) | Points | Abandons |\n| --- | --- | --- | --- | --- |');
for (const [nom, x] of [...agg].sort((a, b) => a[1].pos / a[1].n - b[1].pos / b[1].n)) console.log(`| ${nom} | ${(x.pos / x.n).toFixed(2)} | ${(ref.pos / ref.n - x.pos / x.n).toFixed(2)} | ${x.pts} | ${((100 * x.pannes) / x.n).toFixed(0)} % |`);
