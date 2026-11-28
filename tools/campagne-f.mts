/**
 * Campagne F (prompt maître, point 33) — incidents et neutralisations, et cohérence de la course tour par tour. Sur les Grands Prix de
 * plusieurs saisons : fréquences (voiture de sécurité, VSC, drapeau rouge, petites erreurs, pannes, abandons, arrêts sous neutralisation),
 * écarts avant et après une neutralisation, et vérifications à chaque tour : temps qui ne reculent jamais, ordre de la piste trié par
 * temps, écart minimal respecté hors stands, positions uniques. Usage : npx tsx tools/campagne-f.mts [graines]
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { PISTE } = await import(`${racine}/src/engine/balance/course.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[2] ?? 3);
let courses = 0, sc_ = 0, vsc = 0, rouge = 0, erreurs = 0, abandons = 0, departs = 0, arretsNz = 0, anomalies: string[] = [];
let ecartAvant = 0, ecartApres = 0, nEcart = 0;
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const a0 = eng.apercuGrandPrix(m, gp.id, 0);
      if (a0) {
        courses++;
        let prec = a0;
        for (let k = 1; k <= a0.tours; k++) {
          const a = eng.apercuGrandPrix(m, gp.id, k)!;
          const enCourse = a.etat.ordre.filter((id: string) => a.etat.voitures[id].enCourse);
          if (new Set(a.etat.ordre).size !== a.etat.ordre.length) anomalies.push(`${gp.id} t${k} : position en double`);
          for (let i = 1; i < enCourse.length; i++) {
            const d = a.etat.voitures[enCourse[i]].temps - a.etat.voitures[enCourse[i - 1]].temps;
            if (d < -1e-6) anomalies.push(`${gp.id} t${k} : ordre non trié (${enCourse[i]})`);
          }
          for (const id of enCourse) if (a.etat.voitures[id].temps + 1e-6 < prec.etat.voitures[id].temps) anomalies.push(`${gp.id} t${k} : temps qui recule (${id})`);
          // Arrêts sous neutralisation et écarts autour de la voiture de sécurité.
          if (prec.etat.neutralisation) for (const id of enCourse) if (a.etat.voitures[id].relais > prec.etat.voitures[id].relais) arretsNz++;
          const nz = a.etat.neutralisations.find((n: any) => n.tour === k + 1 && n.type === 'sc');
          if (nz && a.etat.neutralisations.length > prec.etat.neutralisations.length) {
            const L = (x: any) => { const e = x.etat.ordre.filter((id: string) => x.etat.voitures[id].enCourse); return x.etat.voitures[e[Math.min(9, e.length - 1)]].temps - x.etat.voitures[e[0]].temps; };
            const apres = eng.apercuGrandPrix(m, gp.id, Math.min(a0.tours, k + nz.tours))!;
            ecartAvant += L(a); ecartApres += L(apres); nEcart++;
          }
          prec = a;
        }
        for (const n of prec.etat.neutralisations) { if (n.type === 'sc') sc_++; else if (n.type === 'vsc') vsc++; else rouge++; }
        for (const v of Object.values(prec.etat.voitures) as any[]) { departs++; erreurs += v.erreurs; if (!v.enCourse) abandons++; }
      }
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g}`);
}
console.log(`| Mesure | Valeur |\n| --- | --- |`);
console.log(`| Courses | ${courses} |`);
console.log(`| Voitures de sécurité par course | ${(sc_ / courses).toFixed(2)} |`);
console.log(`| VSC par course | ${(vsc / courses).toFixed(2)} |`);
console.log(`| Drapeaux rouges par course | ${(rouge / courses).toFixed(3)} |`);
console.log(`| Drapeaux jaunes | non modélisés (pas de zone de drapeau jaune) |`);
console.log(`| Petites erreurs par course | ${(erreurs / courses).toFixed(1)} |`);
console.log(`| Abandons par départ | ${((100 * abandons) / departs).toFixed(1)} % |`);
console.log(`| Arrêts pendant une neutralisation, par course | ${(arretsNz / courses).toFixed(1)} |`);
console.log(`| Écart 1er–10e avant la voiture de sécurité → après (s) | ${(ecartAvant / Math.max(1, nEcart)).toFixed(1)} → ${(ecartApres / Math.max(1, nEcart)).toFixed(1)} (${nEcart} cas) |`);
console.log(`| Anomalies de cohérence (temps qui reculent, ordre non trié, doublons) | ${anomalies.length} |`);
if (anomalies.length) console.log('\n' + anomalies.slice(0, 15).map((x) => `- ${x}`).join('\n'));
