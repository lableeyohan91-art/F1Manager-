/**
 * D-265 / D-267 — copie de la campagne E qui relève en plus, pour chaque course, les abandons, les sorties de piste dues aux pneus et
 * les neutralisations de toutes les voitures (mesure avant/après du risque de sortie et du radar stabilisé).
 * Campagne E (prompt maître, point 32) — météo. Scénarios imposés (paramètres d'expérience `course.meteoForcee`, `course.pluieDebutPct`,
 * `course.pluieFinPct`) sur les Grands Prix d'une saison ; une écurie du milieu (Haas) essaie trois façons de réagir, sur les mêmes
 * courses : réaction automatique (stratège), anticipation (pneus pluie 2 tours avant l'arrivée de la pluie), pneus gardés (pneus secs
 * gardés pendant l'averse ; abandon du pari après 5 tours si la pluie dure). Rien n'est écrit dans le monde (aperçu de la course).
 * Limites : pas d'intensité de pluie ni de prévision météo dans le moteur (pluie légère/forte, prévision exacte/fausse non testables).
 * Usage : npx tsx tools/campagne-pluie.mts [graines] [sortie.json]
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [N, sortie] = [Number(process.argv[2] ?? 2), process.argv[3] ?? 'campagne-e.json'];
const ECURIE = 'eq_haas';
const scenarios: Record<string, { depart: number; debut: number; fin: number }> = {
  'sec permanent': { depart: 0, debut: -1, fin: -1 },
  'averse courte (30 → 38 %)': { depart: 0, debut: 30, fin: 38 },
  'averse prolongée (30 → 60 %)': { depart: 0, debut: 30, fin: 60 },
  'pluie jusqu’à la fin (dès 60 %)': { depart: 0, debut: 60, fin: -1 },
  'séchage (départ sous la pluie, sec à 40 %)': { depart: 1, debut: 40, fin: -1 },
};
const lignes: any[] = [], course: any[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const saison = m.tables['saisons'][`ssn_${gp.saison}`];
      const avantP = { ...(m.parametres ?? {}) };
      for (const [nom, sc0] of Object.entries(scenarios)) {
        m.parametres = { ...avantP, ...(process.env.INTENSITE ? { 'course.pluieIntensite': Number(process.env.INTENSITE) } : {}), 'course.meteoForcee': sc0.depart, 'course.pluieDebutPct': sc0.debut, 'course.pluieFinPct': sc0.fin };
        const a0 = eng.apercuGrandPrix(m, gp.id, 0); if (!a0) continue;
        const ids = Object.entries(a0.ecuries).filter(([, ec]) => ec === ECURIE).map(([id]) => id);
        const t1 = a0.changementsMeteo[0], t2 = a0.changementsMeteo[1];
        const profils: Record<string, any[]> = { 'réaction automatique': [] };
        if (t1 !== undefined && t1 > 3) {
          profils['anticipation (2 tours avant)'] = ids.map((id) => ({ tour: t1 - 2, pilote: id, arret: sc0.depart ? 'moyen' : 'pluie' }));
          const abandon = t2 !== undefined && t2 - t1 <= 5 ? [] : ids.map((id) => ({ tour: t1 + 5, pilote: id, arret: sc0.depart ? 'moyen' : 'pluie' }));
          profils['pneus gardés (pari)'] = [...ids.map((id) => ({ tour: t1, pilote: id, garderPneus: true })), ...abandon];
        }
        for (const [p, ordres] of Object.entries(profils)) {
          gp.direct = { ordres };
          const a = eng.apercuGrandPrix(m, gp.id, 999)!;
          delete gp.direct;
          const fin = a.etat.ordre.filter((id: string) => a.etat.voitures[id].enCourse);
          for (const id of ids) { const pos = fin.indexOf(id); lignes.push({ scenario: nom, profil: p, graine: g, gp: gp.id, pilote: id, position: pos >= 0 ? pos + 1 : null, points: pos >= 0 ? (saison.bareme[pos] ?? 0) : 0, grille: a.grille.indexOf(id) + 1 }); }
          if (p === 'réaction automatique') {
            const vs = Object.values(a.etat.voitures) as any[];
            course.push({ scenario: nom, graine: g, gp: gp.id, abandons: vs.filter((v) => !v.enCourse).length, sorties: vs.reduce((s, v) => s + (v.sorties ?? 0), 0), sc: a.etat.neutralisations.filter((n: any) => n.type === 'sc' || n.type === 'rouge').length, vsc: a.etat.neutralisations.filter((n: any) => n.type === 'vsc').length, arrets: vs.reduce((s, v) => s + v.relais, 0) });
          }
        }
      }
      m.parametres = avantP;
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g}`);
  writeFileSync(sortie, JSON.stringify({ lignes, course }));
}
