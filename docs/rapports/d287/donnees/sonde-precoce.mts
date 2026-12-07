// Compte les coups précoces (offres IA lancées avant la semaine 26) et leur issue. Usage : npx tsx sonde-precoce.mts <racine> <graines> <saisons>
const racine = process.argv[2], N = Number(process.argv[3] ?? 4), S = Number(process.argv[4] ?? 6);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const issues: Record<string, number> = {}; let n = 0; const lignes: string[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur(); const vus = new Map<string, any>();
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    for (const [id, o] of Object.entries(eng.table(m, eng.TABLES.offres)) as [string, any][]) {
      if (o.semaine < 26 && o.annee === m.date.annee && o.poste === 'pilote_titulaire' && !vus.has(id)) { vus.set(id, o); n++; }
      if (vus.has(id)) vus.set(id, o);
    }
  }
  for (const o of vus.values()) {
    issues[o.statut] = (issues[o.statut] ?? 0) + 1;
    const p = eng.table(m, eng.TABLES.personnes)[o.personne] as any;
    lignes.push(`graine ${g} ${o.annee} s${o.semaine} ${o.ecurie} → ${p?.nom ?? o.personne} : ${o.statut}`);
  }
}
console.log(`coups précoces : ${n} sur ${N}×${S} saisons (${(n / (N * S)).toFixed(2)} par saison)`); console.log(issues); console.log(lignes.join('\n'));
