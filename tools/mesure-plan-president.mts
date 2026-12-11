/**
 * D-314 — mesure du plan du président (monde sans joueur, toutes les écuries menées par l'IA). Pour chaque graine : les paliers jugés
 * (écurie, n°, objectif, rang, atteint, prime), puis par saison le classement constructeurs et la trésorerie de chaque écurie.
 * Usage : npx tsx tools/mesure-plan-president.mts <graine de départ> <nombre de graines> <saisons> [réglages « nom=valeur,… »] > sortie.json
 * Avant/après (D-076) : « president.bonusPalier=0 » (plan sans effet) contre la valeur par défaut.
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [g0, ng, S] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 10)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[5] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const a0 = m.date.annee;
  const saisons: unknown[] = [];
  const paliers: unknown[] = [];
  const vus = new Set(Object.keys(m.evenements));
  while (m.date.annee < a0 + S || m.date.semaine < 2) {
    mo.avancerUneSemaine(m);
    if (m.date.semaine === 2) {
      const s = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
      if (s?.termine) saisons.push({ annee: s.annee, rangs: s.constructeurs.map((c: any) => c.ecurie),
        treso: Object.fromEntries(eng.ecuriesActives(m).map((e: any) => [e.id, Math.round(eng.financesDe(m, e.id)?.tresorerieMEUR ?? 0)])) });
    }
    for (const [id, ev] of Object.entries(m.evenements) as [string, any][]) {
      if (vus.has(id)) continue; vus.add(id);
      if (ev.type === 'president.palier') paliers.push({ annee: m.date.annee - 1, ecurie: ev.acteurs[0].id, ...ev.contexte });
    }
  }
  sortie.push({ graine: g, saisons, paliers });
}
console.log(JSON.stringify(sortie));
