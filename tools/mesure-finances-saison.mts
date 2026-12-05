/**
 * D-277 — finances de fin de saison de toutes les écuries (trésorerie, dette, crises, coupes de trésorerie).
 *
 *   npx tsx tools/mesure-finances-saison.mts [graines=5] [saisons=5] [racine=.]
 *
 * Mesure de l'extérieur : le même outil sert avant et après une modification (racine = copie du code d'avant).
 */
import { resolve } from 'node:path';
const [N, Sn] = [Number(process.argv[2] ?? 5), Number(process.argv[3] ?? 5)];
const racine = resolve(process.argv[4] ?? '.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
let n = 0, treso = 0, neg = 0, crise = 0, coupes = 0, dette = 0;
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur(); const debut = m.date.annee;
  while (m.date.annee < debut + Sn) {
    if (m.date.semaine === 52) for (const fi of Object.values(eng.table(m, eng.TABLES.finances)) as any[]) {
      n++; treso += fi.tresorerieMEUR; if (fi.tresorerieMEUR < 0) neg++; if (fi.etatCrise === 'crise' || fi.etatCrise === 'administration') crise++; dette += fi.detteMEUR ?? 0;
    }
    mo.avancerUneSemaine(m);
  }
  coupes += (Object.values(m.evenements) as any[]).filter((x) => x.type === 'finances.coupe_budget').length;
}
console.log(JSON.stringify({ saisonsEcuries: n, tresorerieMoyenne: +(treso / n).toFixed(1), partTresorerieNegative: +(100 * neg / n).toFixed(1), partEnCrise: +(100 * crise / n).toFixed(1), detteMoyenne: +(dette / n).toFixed(1), coupesParSaisonEcurie: +(coupes / n).toFixed(2) }));
