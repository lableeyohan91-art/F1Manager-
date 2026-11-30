/**
 * D-215 — conseil et carrière des team principals (IA) : avertissements, avertissements levés, renvois, dividendes sur l'argent dormant,
 * reculs de voiture expliqués. Usage : npx tsx tools/diagnostic-conseil.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 10);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const t: Record<string, number> = { avert: 0, leve: 0, renvoi: 0, renvoiSansAvert: 0, dividendes: 0, divMEUR: 0, recul: 0 };
const parRang: Record<string, number> = {};
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  // Événements relevés chaque semaine : ceux de faible importance (avertissement levé…) sont archivés en cours de route (D-220).
  const vus = new Map<string, any>();
  for (let k = 0; k < 52 * S; k++) { mo.avancerUneSemaine(m); for (const e of Object.values(m.evenements) as any[]) if (!vus.has(e.id)) vus.set(e.id, e); }
  const ev = [...vus.values()];
  const avert = ev.filter((e) => e.type === 'conseil.avertissement');
  for (const e of ev) {
    if (e.type === 'conseil.avertissement') t.avert++;
    if (e.type === 'conseil.avertissement_leve') t.leve++;
    if (e.type === 'finances.dividendes') { t.dividendes++; t.divMEUR += Number(e.contexte?.montant ?? e.contexte?.montantMEUR ?? 0); }
    if (e.type === 'voiture.recul') t.recul++;
    if (e.type === 'conseil.licenciement_tp') {
      t.renvoi++;
      const ec = e.acteurs.find((a: any) => a.role === 'auteur')?.id;
      if (!avert.some((a) => a.acteurs.some((x: any) => x.id === ec) && a.date.annee === e.date.annee - 1)) t.renvoiSansAvert++;
      const s = (eng.table(m, eng.TABLES.saisons) as any)[`ssn_${e.date.annee - 1}`];
      const r = s ? s.constructeurs.findIndex((c: any) => c.ecurie === ec) + 1 : 0;
      const k = r <= 4 ? 'top 4' : r <= 8 ? '5e–8e' : '9e+'; parRang[k] = (parRang[k] ?? 0) + 1;
    }
  }
  process.stderr.write(`graine ${g}\n`);
}
const ps = (x: number) => (x / (N * S)).toFixed(2);
console.log(`# Conseil et team principals (IA) — ${N} graines × ${S} saisons\n\n| Indicateur (par saison, 11 écuries) | Valeur |\n|---|---|`);
console.log(`| Avertissements du conseil | ${ps(t.avert)} |\n| Avertissements levés (objectif tenu) | ${ps(t.leve)} |\n| Renvois de team principal | ${ps(t.renvoi)} |\n| … sans avertissement la saison précédente | ${t.renvoiSansAvert} au total |\n| Dividendes pris sur l'argent dormant (nombre) | ${ps(t.dividendes)} |\n| Reculs de voiture expliqués (faits, toutes écuries) | ${ps(t.recul)} |`);
console.log(`\nRenvois selon le classement de l'écurie la saison du renvoi : ${Object.entries(parRang).map(([k, v]) => `${k} : ${v}`).join(' · ') || 'aucun'}`);
