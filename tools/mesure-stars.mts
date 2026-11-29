/**
 * D-216 (C) — une star accepte-t-elle l'offre d'une petite écurie ? Pour les 5 meilleurs pilotes et les 3 dernières écuries (classement
 * de l'année précédente), offre au salaire de sa valeur de marché (×1, ×1,3, ×1,6), 2 ans, avec ou sans statut de n°1 : part des réponses
 * « accepte » au premier tour, avec et sans l'exigence des stars (malus mis à 0). Usage : npx tsx tools/mesure-stars.mts <graines>
 */
const N = Number(process.argv[2] ?? 6);
const eng = await import('../src/engine/index.ts');
const bal = await import('../src/engine/balance/contrats.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const resultat: Record<string, { ok: number; n: number }> = {};
const malusInitial = bal.STAR_EXIGEANTE.malus;
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 52 + 26); // une saison terminée (classement connu), au milieu de la suivante
  const s = (Object.values(eng.table(m, eng.TABLES.saisons)) as any[]).filter((x) => x.termine).sort((a, b) => b.annee - a.annee)[0];
  const petites = s.constructeurs.slice(-3).map((c: any) => c.ecurie);
  const stars = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire').sort((a, b) => eng.niveauMetier(b) - eng.niveauMetier(a)).slice(0, 5);
  for (const malus of [0, malusInitial]) {
    bal.STAR_EXIGEANTE.malus = malus;
    for (const p of stars) for (const ec of petites) for (const k of [1, 1.3, 1.6]) for (const n1 of [false, true]) {
      const tp = eng.teamPrincipal(m, ec);
      const o = { organisation: ec, decideur: tp.id, poste: 'pilote_titulaire', salaireMEUR: eng.valeurMarche(m, p) * k, dureeAnnees: 2, promesses: n1 ? ['statut_n1'] : [], prolongation: false };
      const r = eng.repondre(m, p, o, `mesure-${g}-${p.id}-${ec}-${k}-${n1}`, true);
      const cle = `${malus ? 'avec' : 'sans'} règle · salaire ×${k}${n1 ? ' + n°1' : ''}`;
      const x = (resultat[cle] ??= { ok: 0, n: 0 });
      x.n++; if (r.type === 'accepte') x.ok++;
    }
  }
  bal.STAR_EXIGEANTE.malus = malusInitial;
  process.stderr.write(`graine ${g}\n`);
}
console.log(`# Stars et petites écuries — ${N} graines (5 meilleurs pilotes × 3 dernières écuries)\n\n| Cas | Acceptée au premier tour |\n|---|---|`);
for (const [k, v] of Object.entries(resultat).sort()) console.log(`| ${k} | ${Math.round((100 * v.ok) / v.n)} % (${v.ok}/${v.n}) |`);
