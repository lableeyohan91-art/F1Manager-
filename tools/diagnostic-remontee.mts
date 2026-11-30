/**
 * D-219 — remontée des petites écuries : les 3 écuries classées dernières après la 1re saison remontent-elles, et attirent-elles des stars ?
 * Suivi sur l'état du monde (classements constructeurs, contrats) ; aucun événement compté (archivage). Lancer sur deux copies (règle
 * active / neutralisée), mêmes graines. Usage : npx tsx tools/diagnostic-remontee.mts <racine> <graines> <saisons>
 */
import { resolve } from 'node:path';
const racine = resolve(process.argv[2] ?? '.');
const N = Number(process.argv[3] ?? 4), S = Number(process.argv[4] ?? 12);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const t = { ecuries: 0, meilleurRang: 0, top5: 0, saisonsTop5: 0, saisonsJugees: 0, rangFinal: 0, starsSaisons: 0, gainFinal: 0 };
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const annee0 = m.date.annee;
  const saisons = eng.table(m, eng.TABLES.saisons) as any;
  let fond: string[] = [];
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    if (!fond.length && saisons[`ssn_${annee0}`]?.termine) fond = saisons[`ssn_${annee0}`].constructeurs.slice(-3).map((c: any) => c.ecurie);
    if (!fond.length || m.date.semaine !== 30) continue;
    // Milieu de saison : les 5 meilleurs pilotes en activité courent-ils chez une des écuries suivies ?
    const pil = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire');
    const top5 = pil.map((p) => ({ p, n: eng.niveauMetier(p) })).sort((a, b) => b.n - a.n).slice(0, 5);
    for (const x of top5) if (fond.includes(x.p.ecurie)) t.starsSaisons++;
  }
  const s1 = saisons[`ssn_${annee0}`];
  for (const e of fond) {
    t.ecuries++;
    const r0 = s1.constructeurs.findIndex((c: any) => c.ecurie === e) + 1;
    let best = r0, top = false, rf = r0;
    for (let a = annee0 + 1; a < annee0 + S; a++) {
      const s = saisons[`ssn_${a}`]; if (!s?.termine) continue;
      const r = s.constructeurs.findIndex((c: any) => c.ecurie === e) + 1; if (r <= 0) continue;
      t.saisonsJugees++; best = Math.min(best, r); rf = r; if (r <= 5) { t.saisonsTop5++; top = true; }
    }
    t.meilleurRang += best; t.rangFinal += rf; t.gainFinal += r0 - rf; if (top) t.top5++;
  }
  process.stderr.write(`graine ${g} faite\n`);
}
console.log(`# Remontée des 3 dernières écuries de la 1re saison — ${N} graines × ${S} saisons (${racine})\n`);
console.log('| Indicateur | Valeur |\n|---|---|');
console.log(`| Écuries suivies | ${t.ecuries} |`);
console.log(`| Meilleur rang atteint ensuite (moyenne) | ${(t.meilleurRang / t.ecuries).toFixed(2)} |`);
console.log(`| Écuries passées au moins une fois dans le top 5 | ${t.top5} sur ${t.ecuries} |`);
console.log(`| Part des saisons dans le top 5 | ${(100 * t.saisonsTop5 / t.saisonsJugees).toFixed(1)} % |`);
console.log(`| Rang à la dernière saison (moyenne) | ${(t.rangFinal / t.ecuries).toFixed(2)} |`);
console.log(`| Places gagnées entre la 1re et la dernière saison (moyenne) | ${(t.gainFinal / t.ecuries).toFixed(2)} |`);
console.log(`| Saisons-star (un pilote du top 5 chez elles, mi-saison), par écurie suivie | ${(t.starsSaisons / t.ecuries).toFixed(2)} |`);
