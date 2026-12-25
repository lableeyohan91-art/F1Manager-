/** Courses avec averse suivies tour par tour : pneus montés selon l'humidité, arrêts, abandons. Usage : tsx sonde-pluie.mts <racine> <graine> <saisons> <sortie.json> */
import { writeFileSync } from 'node:fs';
const [racine, gS, sS, sortie] = process.argv.slice(2) as string[];
const eng = await import(`${racine}/src/engine/index.ts`);
const cp = await import(`${racine}/src/engine/systems/saison/course-piste.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const m = sc.creerMonde(Number(gS)), mo = sc.creerMoteur();
const debut = m.date.annee, courses: any[] = [];
const PLUIE = new Set(['intermediaire', 'pluie']);
while (m.date.annee < debut + Number(sS)) {
  const gps = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((g) => !g.termine && g.saison === m.date.annee && g.semaine === m.date.semaine);
  for (const gp of gps) {
    const a0 = eng.apercuGrandPrix(m, gp.id, 0);
    if (!a0 || !(a0.etat.averses?.length || a0.etat.departPluie)) continue;
    const T = a0.tours, c: any = { gp: gp.id, graine: gS, tours: T, depart: !!a0.etat.departPluie, h: [] as number[], voitures: {} as Record<string, any> };
    for (let t = 1; t <= T; t++) {
      const a = eng.apercuGrandPrix(m, gp.id, t); if (!a) break;
      const h = cp.humidite(a.etat, t); c.h.push(+h.toFixed(3));
      for (const [id, v] of Object.entries(a.etat.voitures) as any[]) {
        const x = (c.voitures[id] ??= { comp: [] as string[], arrets: 0, fini: true, abandon: null });
        if (!v.enCourse) { x.fini = false; continue; }
        x.comp.push(v.composes[v.relais]);
      }
    }
    const fin = eng.apercuGrandPrix(m, gp.id, T)!;
    for (const [id, v] of Object.entries(fin.etat.voitures) as any[]) if (c.voitures[id]) { c.voitures[id].arrets = v.relais; c.voitures[id].fini = v.enCourse; }
    courses.push(c);
  }
  mo.avancer(m, 1);
}
writeFileSync(sortie, JSON.stringify(courses));
