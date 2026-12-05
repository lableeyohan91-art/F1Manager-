/** Audit du 04/12 (point 4) : coût d'un aperçu de course selon le tour, et vérification qu'un aperçu ne modifie pas les compteurs du monde. */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const m = sc.creerMonde(1), mo = sc.creerMoteur();
let gp: any;
while (!(gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine))) mo.avancerUneSemaine(m);
const avant = JSON.stringify(m.compteurs);
const a0 = eng.apercuGrandPrix(m, gp.id, 0);
for (const t of [0, 10, 30, a0.tours]) {
  const d = performance.now(); for (let i = 0; i < 5; i++) eng.apercuGrandPrix(m, gp.id, t);
  console.log(`tour ${t} : ${((performance.now() - d) / 5).toFixed(1)} ms par aperçu`);
}
console.log('compteurs du monde inchangés :', avant === JSON.stringify(m.compteurs), 'tours :', a0.tours);
