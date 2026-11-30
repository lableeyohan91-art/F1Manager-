/**
 * D-220 — avertissements du conseil suivis sur l'état des écuries (les événements peu importants sont archivés en cours de route et ne
 * peuvent pas être comptés à la fin) : places exigées, places réellement gagnées, objectifs tenus. 4 graines × 8 saisons.
 * Usage : npx tsx tools/diagnostic-avertissements.mts
 */
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const ex: Record<string, number> = {}, gain: Record<string, number> = {}, rangs: Record<string, number> = {}; let n = 0, ok = 0, ecAtt = 0;
for (let g = 1; g <= 4; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const av = new Map<string, any>();
  for (let k = 0; k < 52 * 8; k++) {
    mo.avancerUneSemaine(m);
    for (const e of Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]) if (e.avertissementConseil) av.set(e.id + e.avertissementConseil.annee, { ec: e.id, ...e.avertissementConseil, att: eng.rangAttendu(m, e.id) });
  }
  const saisons = eng.table(m, eng.TABLES.saisons) as any;
  for (const a of av.values()) {
    const s0 = saisons[`ssn_${a.annee - 1}`], s1 = saisons[`ssn_${a.annee}`];
    if (!s1?.termine || !s0) continue;
    const r0 = s0.constructeurs.findIndex((c: any) => c.ecurie === a.ec) + 1, r1 = s1.constructeurs.findIndex((c: any) => c.ecurie === a.ec) + 1;
    n++; ecAtt += r0 - a.att; if (r1 <= a.objectif) ok++;
    ex[r0 - a.objectif] = (ex[r0 - a.objectif] ?? 0) + 1; gain[r0 - r1] = (gain[r0 - r1] ?? 0) + 1; rangs[r0] = (rangs[r0] ?? 0) + 1;
  }
}
console.log('jugés', n, 'tenus', ok, 'écart moyen rang-attendu', (ecAtt / n).toFixed(2));
console.log('places exigées', ex); console.log('places gagnées', gain); console.log('rang au moment de l avertissement', rangs);
