/**
 * D-338 (ingénieurs de piste, lot 2) — mesure avant/après, monde tout IA, une graine, S saisons.
 * Par saison : écuries victorieuses, erreurs de pilotage (total et sous pression non séparées), places cédées et désobéissances aux
 * consignes, conflits de binôme, articles de presse nés d'une désobéissance, synergie moyenne des binômes en cours, points par écurie.
 * Usage : npx tsx tools/mesure-radio-ingenieurs.mts <graine> <saisons> → JSON sur la sortie standard.
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [G, S] = [Number(process.argv[2]), Number(process.argv[3] ?? 10)];
const m = sc.creerMonde(G), mo = sc.creerMoteur();
const vus = new Set<string>(), articlesVus = new Set<string>(), gpVus = new Set<string>();
const saisons: any[] = [];
for (let s = 0; s < S; s++) {
  const c = { cede: 0, desobeit: 0, desobeitPodium: 0, conflits: 0, articlesDesobeissance: 0, articles: 0, erreurs: 0, resultats: 0, abandons: 0 };
  const ptsE: Record<string, number> = {}, victoires: Record<string, number> = {};
  for (let w = 0; w < 52; w++) {
    mo.avancer(m, 1);
    for (const [id, e] of Object.entries(m.evenements) as [string, any][]) {
      if (vus.has(id)) continue;
      vus.add(id);
      if (e.type === 'course.consigneEquipe.cede') c.cede++;
      else if (e.type === 'course.consigneEquipe.desobeissance') { c.desobeit++; if ((e.importance ?? 0) >= 3) c.desobeitPodium++; }
      else if (e.type === 'equipe.binome.conflit') c.conflits++;
    }
    for (const [id, a] of Object.entries(m.tables['articles'] ?? {}) as [string, any][]) {
      if (articlesVus.has(id)) continue;
      articlesVus.add(id);
      c.articles++;
      if ((m.evenements as any)[a.source]?.type === 'course.consigneEquipe.desobeissance') c.articlesDesobeissance++;
    }
    for (const [id, g] of Object.entries(m.tables['grandsprix'] ?? {}) as [string, any][]) {
      if (gpVus.has(id) || !g.termine) continue;
      gpVus.add(id);
      for (const r of g.resultats) {
        c.resultats++; if (r.abandon) c.abandons++;
        c.erreurs += r.explication?.erreurs ?? 0;
        ptsE[r.ecurie] = (ptsE[r.ecurie] ?? 0) + r.points;
        if (r.position === 1) victoires[r.ecurie] = (victoires[r.ecurie] ?? 0) + 1;
      }
    }
  }
  const ecuries = Object.values(m.tables['ecuries']) as any[];
  const syn: number[] = [];
  for (const e of ecuries) for (const [pil, ing] of Object.entries(e.binomes ?? {})) {
    const b = (Object.values(m.tables['binomes'] ?? {}) as any[]).find((x) => x.pilote === pil && x.ingenieur === ing);
    if (b) syn.push(b.synergie);
  }
  saisons.push({ annee: m.date.annee - 1, ...c, ecuriesVictorieuses: Object.keys(victoires).length, victoires, points: ptsE,
    synergieMoyenne: syn.length ? syn.reduce((a, b) => a + b, 0) / syn.length : null, binomes: syn.length });
}
console.log(JSON.stringify({ graine: G, saisons }));
