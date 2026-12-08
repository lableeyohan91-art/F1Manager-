// Fondamentaux par écurie : compétence des cadres (DT + responsables aéro/conception), usure, budget dev utile, installations, indice.
const racine = process.argv[2], N = Number(process.argv[3] ?? 3), S = Number(process.argv[4] ?? 10);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { budgetDeveloppementUtile } = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const acc: Record<string, Record<number, number[][]>> = {};
const postes: Record<string, string> = { directeur_technique: 'conception', responsable_aero: 'aerodynamique', responsable_conception: 'conception' };
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g); const mo = sc.creerMoteur();
  for (let s = 0; s < S; s++) {
    mo.avancer(m, 52);
    const idx = (eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any).indiceDebut as Record<string, number>;
    const pers = Object.values(eng.table(m, eng.TABLES.personnes)) as any[];
    const inst = Object.values(eng.table(m, eng.TABLES.installations)) as any[];
    for (const id of Object.keys(idx)) {
      const cad = pers.filter((p) => p.statut === 'actif' && p.ecurie === id && postes[p.poste]);
      const comp = cad.length ? cad.reduce((a, p) => a + (p.competences[postes[p.poste]!] ?? 10), 0) / cad.length : 10;
      const motiv = cad.length ? cad.reduce((a, p) => a + p.etat.motivation, 0) / cad.length : 0;
      const us = cad.length ? cad.reduce((a, p) => a + eng.usureSucces(m, p).usure, 0) / cad.length : 0;
      const ins = inst.filter((i) => i.ecurie === id); const niv = ins.length ? ins.reduce((a, i) => a + i.niveau, 0) / ins.length : 0;
      const bud = budgetDeveloppementUtile(m, id);
      ((acc[id] ??= {})[s] ??= []).push([idx[id]!, comp, motiv, us, bud, niv]);
    }
  }
}
const moy = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('écurie | saison | indice | compétence cadres | motivation | usure | budget dev utile M€ | niveau installations');
for (const [id, v] of Object.entries(acc)) for (const s of [0, 3, 6, 9]) if (v[s]) {
  const c = v[s]!; console.log(`${id} | ${2027 + s} | ${[0, 1, 2, 3, 4, 5].map((k) => moy(c.map((x) => x[k]!)).toFixed(k === 3 ? 2 : 1)).join(' | ')}`);
}
