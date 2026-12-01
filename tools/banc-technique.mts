/**
 * D-237 — banc de la technique (conception, fabrication) : mêmes graines avant/après. Pour chaque écurie : versions montées par saison,
 * efficacité moyenne des pièces montées, rang constructeurs ; pour la grille : écart entre la 1re et la dernière voiture (% du tour).
 * Usage : npx tsx tools/banc-technique.mts <graines> <saisons>
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ng, ns] = [Number(process.argv[2] ?? 4), Number(process.argv[3] ?? 3)];
const acc: Record<string, { montees: number[]; eff: number[]; rang: number[] }> = {};
const ecarts: number[] = [], depenses: number[] = [];
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  for (let s = 0; s < ns; s++) {
    const annee = m.date.annee;
    mo.avancer(m, 52);
    const evts = Object.values(m.evenements) as { type: string; date: { annee: number }; contexte: Record<string, unknown>; acteurs: { id: string; role: string }[] }[];
    const saison = eng.table(m, eng.TABLES.saisons)[`ssn_${annee}`] as { constructeurs: { ecurie: string }[] } | undefined;
    const ecs = eng.ecuriesActives(m);
    const idx: number[] = [];
    for (const e of ecs) {
      const a = (acc[e.id] ??= { montees: [], eff: [], rang: [] });
      // Versions montées sur la voiture 1 : ancien système (conception terminée et installée) ou nouveau (exemplaire monté sur la voiture 1).
      a.montees.push(evts.filter((x) => ((x.type === 'conception.terminee' && x.contexte['installee'] === true) || (x.type === 'fabrication.montee' && x.contexte['voiture'] === 1)) && x.date.annee === annee && x.acteurs.some((y) => y.id === e.id)).length);
      const p = eng.piecesInstallees(m, e.id);
      a.eff.push(p.reduce((s2: number, x: { efficacite: number }) => s2 + x.efficacite, 0) / Math.max(1, p.length));
      a.rang.push((saison?.constructeurs.findIndex((x) => x.ecurie === e.id) ?? -1) + 1);
      idx.push(eng.indiceMoyen(m, e));
    }
    ecarts.push(Math.max(...idx) - Math.min(...idx));
  }
  console.error(`graine ${g}`);
}
const moy = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
console.log(`| Écurie (${ng} graines × ${ns} saisons) | Versions montées / saison | Efficacité moyenne des pièces | Rang constructeurs |`);
console.log('| --- | --- | --- | --- |');
for (const [id, a] of Object.entries(acc).sort()) console.log(`| ${id} | ${moy(a.montees).toFixed(1)} | ${moy(a.eff).toFixed(2)} | ${moy(a.rang).toFixed(1)} |`);
console.log(`\nÉcart d'indice entre la meilleure et la moins bonne voiture (moyenne des fins de saison) : ${moy(ecarts).toFixed(2)}`);
void depenses;
