/**
 * Prompt maître, « objectif final » — les 10 scénarios émergent-ils naturellement ? On simule des saisons sans rien imposer et on compte,
 * dans les résultats (explications des Grands Prix), les situations qui correspondent à chaque scénario. Les scénarios qui dépendent d'une
 * décision du JOUEUR (4, 5, et le choix de 6) ne peuvent pas apparaître dans des saisons jouées par l'IA seule : ils sont mesurés par les
 * campagnes C, E et G. Usage : npx tsx tools/scenarios-emergents.mts [graines] [saisons]
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [N, S] = [Number(process.argv[2] ?? 5), Number(process.argv[3] ?? 10)];
const c: Record<string, number> = {}; const ex: Record<string, string> = {};
const noter = (k: string, texte: string) => { c[k] = (c[k] ?? 0) + 1; ex[k] ??= texte; };
let courses = 0, saisons = 0, petitesQuiGagnent = 0, petitesTop3 = 0, favoriMajorite = 0;
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const rangDepart = new Map<string, number>();
  mo.avancer(m, 52 * S);
  const nomP = (id: string) => (m.tables['personnes'][id] as any)?.nom ?? id;
  const gps = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).filter((x) => x.termine && x.resultats.length);
  const parSaison = new Map<number, any[]>(); for (const x of gps) parSaison.set(x.saison, [...(parSaison.get(x.saison) ?? []), x]);
  for (const [annee, liste] of parSaison) {
    saisons++;
    const s = m.tables['saisons'][`ssn_${annee}`] as any;
    if (!s) continue;
    if (!rangDepart.size) s.constructeurs.forEach((l: any, i: number) => rangDepart.set(l.ecurie, i + 1));
    // 8. Révolution technique : écurie partie dans la seconde moitié qui finit dans les 3 premiers constructeurs.
    s.constructeurs.forEach((l: any, i: number) => { if ((rangDepart.get(l.ecurie) ?? 0) >= 7 && i < 3) { petitesTop3++; noter('8. La révolution technique', `${l.ecurie} ${i + 1}e des constructeurs en ${annee} (partie ${rangDepart.get(l.ecurie)}e)`); } });
    // 9. Le favori reste favori : la meilleure voiture moyenne de la saison gagne la majorité des courses.
    const vict = new Map<string, number>(); for (const x of liste) { const w = x.resultats.find((r: any) => r.position === 1); if (w) vict.set(w.ecurie, (vict.get(w.ecurie) ?? 0) + 1); }
    const rang1 = new Map<string, number>(); for (const x of liste) for (const r of x.resultats) if (r.rangVoiture === 1) rang1.set(r.ecurie, (rang1.get(r.ecurie) ?? 0) + 1);
    const meilleure = [...rang1].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (meilleure && (vict.get(meilleure) ?? 0) > liste.length / 2) { favoriMajorite++; noter('9. Le favori reste favori', `${meilleure} gagne ${vict.get(meilleure)} courses sur ${liste.length} en ${annee}`); }
    for (const x of liste) {
      courses++;
      const fin = x.resultats.filter((r: any) => r.position);
      const sc_ = (x.neutralisations ?? []).some((n: any) => n.type !== 'vsc');
      const niveaux = s.niveauxPilotes ?? {};
      const rangNiveau = (id: string) => Object.entries(niveaux).sort((a: any, b: any) => b[1] - a[1]).findIndex(([k]) => k === id) + 1;
      const pil = [...x.resultats].sort((a: any, b: any) => (b.explication?.pilote ?? 0) - (a.explication?.pilote ?? 0));
      for (const r of fin) {
        const gri = r.explication?.grille ?? 0, gain = gri - r.position, dec = r.explication?.decisions ?? 0;
        if (dec > 0 && gri >= 6 && gri <= 12 && gain >= 3) noter('1. Le pari gagnant (undercut du stratège)', `${nomP(r.pilote)} ${gri}e → ${r.position}e, ${x.circuit} ${annee}`);
        if (dec > 0 && gain <= -2) noter('2. Le pari raté', `${nomP(r.pilote)} ${gri}e → ${r.position}e, ${x.circuit} ${annee}`);
        if (sc_ && gri >= 12 && r.position <= 10) noter('3. Le coup de chance (neutralisation, de loin dans les points)', `${nomP(r.pilote)} ${gri}e → ${r.position}e, ${x.circuit} ${annee}`);
        if (x.changementsMeteo && gain >= 5) noter('6. La surprise météo (+5 places dans une course mixte)', `${nomP(r.pilote)} ${gri}e → ${r.position}e, ${x.circuit} ${annee}`);
        if (gri >= 15 && r.position <= 3) noter('10. La course mémorable (de 15e ou plus loin au podium)', `${nomP(r.pilote)} ${gri}e → ${r.position}e, ${x.circuit} ${annee}`);
        const rn = rangNiveau(r.pilote), rc = pil.findIndex((p: any) => p.pilote === r.pilote) + 1;
        if (rn >= 10 && rc <= 3 && r.position <= 5) noter('7. Le pilote spécialiste (10e ou moins bien noté, top 5 sur un circuit à ses qualités)', `${nomP(r.pilote)} (${rn}e niveau) ${r.position}e, ${x.circuit} ${annee}`);
      }
      const w = fin[0]; if (w && (rangDepart.get(w.ecurie) ?? 0) >= 7) petitesQuiGagnent++;
    }
  }
  console.error(`graine ${g}`);
}
console.log(`${courses} courses, ${saisons} saisons (${N} graines × ${S} saisons), l'IA seule.\n`);
console.log('| Scénario | Fréquence | Exemple |\n| --- | --- | --- |');
for (const k of Object.keys(c).sort((a, b) => parseInt(a) - parseInt(b))) {
  const saisonniers = k.startsWith('8.') || k.startsWith('9.');
  console.log(`| ${k} | ${saisonniers ? `${c[k]} sur ${saisons} saisons` : `${((100 * c[k]!) / courses).toFixed(1)} pour 100 courses`} | ${ex[k]} |`);
}
console.log(`\nVictoires d'une écurie partie dans la seconde moitié : ${((100 * petitesQuiGagnent) / courses).toFixed(1)} % des courses.`);
console.log('Scénarios 4 (mauvaise gestion des pneus) et 5 (batterie gardée puis utilisée) : décisions du joueur, mesurées par les campagnes C et G.');
