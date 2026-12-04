/**
 * Outil de mesure (D-267, point 4) : météo des Grands Prix telle que le jeu la tire (calendrier réel, climat du mois), sur de nombreuses
 * graines, et stabilité du radar. Usage : npx tsx tools/mesurer-meteo.mts [graines par Grand Prix = 300]
 * Indicateurs : part des courses pluvieuses, nombre d'averses, revirements (passages sec ↔ mouillé au seuil de la piste mouillée),
 * changements du mot affiché (sèche, humide, mouillée, détrempée), plus courte éclaircie entre deux averses, et, pour le radar :
 * changement moyen de la prévision d'un même tour d'un tour à l'autre, erreur moyenne à 1, 3 et 6 tours, et « volte-face » (la
 * prévision à 3 tours passe d'un côté à l'autre du seuil de la piste mouillée et revient).
 */
import { creerScenarioGrille2026, table, TABLES, type Circuit, type GrandPrix } from '../src/engine';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { METEO, METEO_PISTE } from '../src/engine/balance/course';
import { PROBABILITE_PLUIE } from '../src/engine/balance/circuits';
import { humiditesCourse, radar, tirerAverses, type EtatCourse } from '../src/engine/systems/saison/course-piste';
import { toursCourse } from '../src/engine/systems/saison/course-tours';
import { moisDeSemaine } from '../src/engine/systems/saison/calendrier';
import { motHumidite } from '../src/engine/systems/saison/propositions';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const G = Number(process.argv[2] ?? 300);
const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const m = sc.creerMonde(1), mo = sc.creerMoteur();
for (let s = 0; s < 60 && !Object.keys(table(m, TABLES.grandsPrix)).length; s++) mo.avancer(m, 1);
const gps = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).sort((a, b) => a.manche - b.manche);
const circuits = table(m, TABLES.circuits) as unknown as Record<string, Circuit>;

let courses = 0, pluvieuses = 0, deuxAverses = 0, revirements = 0, mots = 0, maxRev = 0;
const distRev: Record<number, number> = {};
let eclairciesCourtes = 0, eclaircies = 0;
let radarCourses = 0, variation = 0, nVar = 0, voltes = 0;
const erreur = [0, 0, 0], nErr = [0, 0, 0], HORIZONS = [1, 3, 6];
for (const gp of gps) {
  const c = circuits[gp.circuit]!;
  const pluie = c.pluieMensuelle ? c.pluieMensuelle[moisDeSemaine(gp.semaine) - 1]! : (PROBABILITE_PLUIE[c.climatPluie] ?? 0.1);
  const tours = toursCourse(c);
  for (let g = 1; g <= G; g++) {
    const fm = new Flux(etatInitialFlux(g, `meteo|${gp.id}`));
    const depart = fm.chance(pluie * METEO.partDepart);
    const av = tirerAverses(fm, tours, depart, pluie);
    courses++;
    if (!av.length) { distRev[0] = (distRev[0] ?? 0) + 1; continue; }
    pluvieuses++; if (av.length > 1) deuxAverses++;
    for (let i = 1; i < av.length; i++) { eclaircies++; if (av[i]!.debut - av[i - 1]!.fin < 8) eclairciesCourtes++; }
    const h = humiditesCourse(av, tours);
    let r = 0, w = 0;
    for (let t = 1; t <= tours; t++) {
      if ((h[t]! >= METEO_PISTE.seuilMouille) !== (h[t - 1]! >= METEO_PISTE.seuilMouille)) r++;
      if (motHumidite(h[t]!) !== motHumidite(h[t - 1]!)) w++;
    }
    revirements += r; mots += w; maxRev = Math.max(maxRev, r); distRev[r] = (distRev[r] ?? 0) + 1;
    // Radar (stratège moyen : bruit 1), sur un échantillon de courses pluvieuses.
    if (g <= 60) {
      radarCourses++;
      const e = { humidites: h, tours } as unknown as EtatCourse;
      const prev: number[][] = [];
      let cote: boolean[] = [];
      for (let t = 0; t < tours; t++) {
        const r6 = radar(e, t, METEO_PISTE.horizonRadar, 1, 'mesure');
        prev[t] = r6;
        if (t > 0) for (let j = 1; j < r6.length; j++) { variation += Math.abs(r6[j - 1]! - prev[t - 1]![j]!); nVar++; }
        HORIZONS.forEach((k, i) => { if (t + k <= tours) { erreur[i]! += Math.abs(r6[k - 1]! - h[t + k]!); nErr[i]!++; } });
        cote.push(r6[2]! >= METEO_PISTE.seuilMouille);
      }
      for (let t = 2; t < cote.length; t++) if (cote[t] === cote[t - 2] && cote[t] !== cote[t - 1]) voltes++;
      cote = [];
    }
  }
}
const pct = (x: number, n: number) => `${((100 * x) / Math.max(1, n)).toFixed(1)} %`;
const saisons = courses / gps.length; // une graine = une saison de ce calendrier
console.log(`Courses tirées : ${courses} (${gps.length} Grands Prix × ${G} graines)`);
console.log(`Courses avec de la pluie : ${pct(pluvieuses, courses)} ; dont avec deux averses : ${pct(deuxAverses, pluvieuses)}`);
console.log(`Éclaircies de moins de 8 tours entre deux averses : ${pct(eclairciesCourtes, eclaircies)} (${eclaircies} éclaircies)`);
console.log(`Revirements sec ↔ mouillé par course pluvieuse : ${(revirements / Math.max(1, pluvieuses)).toFixed(2)} ; maximum ${maxRev}`);
console.log(`Changements du mot affiché par course pluvieuse : ${(mots / Math.max(1, pluvieuses)).toFixed(2)}`);
console.log(`Répartition des revirements : ${Object.entries(distRev).map(([k, v]) => `${k} : ${v}`).join(' · ')}`);
const aPlus4 = Object.entries(distRev).filter(([k]) => Number(k) >= 4).reduce((s, [, v]) => s + v, 0);
console.log(`Courses à 4 revirements ou plus : ${aPlus4}, soit une tous les ${(saisons / Math.max(1, aPlus4)).toFixed(1)} saisons`);
console.log(`Radar (${radarCourses} courses pluvieuses) : changement moyen de la prévision d'un même tour d'un tour à l'autre ${variation / Math.max(1, nVar) >= 0 ? (variation / Math.max(1, nVar)).toFixed(3) : '?'}`);
console.log(`Radar : erreur moyenne à 1 tour ${(erreur[0]! / nErr[0]!).toFixed(3)}, à 3 tours ${(erreur[1]! / nErr[1]!).toFixed(3)}, à 6 tours ${(erreur[2]! / nErr[2]!).toFixed(3)}`);
console.log(`Radar : volte-face de la prévision à 3 tours (seuil de la piste mouillée) par course pluvieuse : ${(voltes / Math.max(1, radarCourses)).toFixed(2)}`);
