/**
 * D-216 (G) — mode « Assisté » : combien de propositions le stratège présente-t-il par course regardée ? Même règle que l'écran :
 * alertes (météo, neutralisation) sans limite, décisions au choix (undercut, couverture, overcut) au plus 4, une seule présentation par clé.
 * Le joueur refuse tout (cas le plus défavorable : rien ne change la course). Usage : npx tsx tools/mesure-assiste.mts <courses>
 */
const N = Number(process.argv[2] ?? 50);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
const parCourse: number[] = [], parType = new Map<string, number>();
let courses = 0, graine = 1, avecToutes = 0;
while (courses < N) {
  const m = sc.creerMonde(graine++), mo = sc.creerMoteur();
  for (let k = 0; k < 52 && courses < N; k++) {
    const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((g) => !g.termine && g.saison === m.date.annee && g.semaine === m.date.semaine);
    if (gp) {
      for (const e of eng.ecuriesActives(m).slice(0, 4)) { // 4 écuries par course : grande, moyenne, petite
        const vues = new Set<string>(); let faites = 0, n = 0, toutes = 0;
        const a0 = eng.apercuGrandPrix(m, gp.id, 0);
        if (!a0) continue;
        for (let t = 0; t <= a0.tours; t++) {
          const a = eng.apercuGrandPrix(m, gp.id, t)!;
          toutes += eng.propositionsCourse(a, e.id, (x: string) => x, true).filter((p: any) => !vues.has('tous' + p.cle) && (vues.add('tous' + p.cle), true)).length;
          const p = eng.propositionsCourse(a, e.id).find((x: any) => !vues.has(x.cle) && (!auChoix(x.type) || faites < 4));
          if (p) { vues.add(p.cle); n++; if (auChoix(p.type)) faites++; parType.set(p.type, (parType.get(p.type) ?? 0) + 1); }
        }
        parCourse.push(n); if (toutes > 0) avecToutes++;
      }
      courses++;
      process.stderr.write(`course ${courses}\n`);
    }
    mo.avancerUneSemaine(m);
  }
}
const moy = parCourse.reduce((a, b) => a + b, 0) / parCourse.length;
const zero = parCourse.filter((x) => x === 0).length;
console.log(`# Mode assisté — ${courses} courses × 4 écuries (${parCourse.length} cas)\n`);
console.log(`- Propositions présentées par course (moyenne) : ${moy.toFixed(2)}`);
console.log(`- Courses sans aucune proposition : ${zero} (${Math.round((100 * zero) / parCourse.length)} %)`);
console.log(`- Occasions (y compris déconseillées) existantes dans ${Math.round((100 * avecToutes) / parCourse.length)} % des cas`);
console.log(`- Par type : ${[...parType].map(([k, v]) => `${k} ${v}`).join(', ')}`);
