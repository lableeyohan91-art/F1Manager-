/**
 * Porteur (30/11) : « les contrats d'un an, on en a beaucoup ? ce n'est pas la norme ». Durée des contrats de pilote titulaire signés
 * pendant la partie (hors contrats de départ), relevée chaque semaine pour ne pas rater ceux qui sont ensuite archivés.
 * Usage : npx tsx tools/diagnostic-durees-contrats.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 4), S = Number(process.argv[3] ?? 10);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const vus = new Map<string, { duree: number; age: number; niveau: number; prolongation: boolean }>();
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const P = () => eng.table(m, eng.TABLES.personnes) as any;
  const contrats = () => (Object.values(eng.table(m, eng.TABLES.contrats)) as any[]).filter((c) => c.type === 'emploi' && c.poste === 'pilote_titulaire');
  // Dernière fin connue de chaque contrat (les contrats de départ sont connus, pas comptés).
  const fins = new Map<string, number>(contrats().map((c) => [c.id, c.fin]));
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    for (const c of contrats()) {
      const avant = fins.get(c.id);
      if (avant === c.fin) continue;
      fins.set(c.id, c.fin);
      const p = P()[c.personne];
      if (!p) continue;
      const info = { age: m.date.annee - p.anneeNaissance, niveau: eng.niveauMetier(p) };
      // Prolongation : le même contrat est allongé (années ajoutées) ; nouvelle signature : saisons couvertes du début à la fin.
      if (avant !== undefined) vus.set(`${g}|${c.id}|${c.fin}`, { duree: c.fin - avant, prolongation: true, ...info });
      else vus.set(`${g}|${c.id}`, { duree: c.fin - c.debut + 1, prolongation: false, ...info });
    }
  }
  process.stderr.write(`graine ${g}\n`);
}
const l = [...vus.values()];
const t = (f: (x: typeof l[0]) => boolean) => { const s = l.filter(f); const r = [1, 2, 3, 4].map((d) => s.filter((x) => (d === 4 ? x.duree >= 4 : x.duree === d)).length); const n = s.length || 1; return `${s.length} | ${r.map((x) => `${Math.round((100 * x) / n)} %`).join(' | ')}`; };
console.log(`# Durée des contrats de titulaire signés en cours de partie — ${N} graines × ${S} saisons\n`);
console.log('| Contrats | Nombre | 1 an | 2 ans | 3 ans | 4 ans et + |\n|---|---|---|---|---|---|');
console.log(`| Tous | ${t(() => true)} |`);
console.log(`| Prolongations (même écurie) | ${t((x) => x.prolongation)} |`);
console.log(`| Nouvelles signatures | ${t((x) => !x.prolongation)} |`);
console.log(`| Pilotes établis (niveau ≥ 15) | ${t((x) => x.niveau >= 15)} |`);
console.log(`| Pilotes de 30 ans et plus | ${t((x) => x.age >= 30)} |`);
console.log(`| Jeunes (25 ans et moins) | ${t((x) => x.age <= 25)} |`);
