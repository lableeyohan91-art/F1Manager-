/**
 * Campagnes C et D (prompt maître, points 30 et 31) — consignes et stratégies d'arrêts, sur des courses comparables : une écurie du
 * milieu (Haas) essaie chaque profil sur les mêmes Grands Prix (mêmes mondes, mêmes tirages) ; les autres écuries gardent leur IA
 * réactive (stratège, 13d). Rien n'est écrit dans le monde : chaque profil est joué par l'aperçu de la course.
 * C : les 81 combinaisons fixes (conduite × batterie × carburant × pneus) et des consignes variables.
 * D : arrêt anticipé ou retardé, styles du stratège.
 * Usage : npx tsx tools/campagne-cd.mts [graines] [sortie.json]
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [N, sortie] = [Number(process.argv[2] ?? 3), process.argv[3] ?? 'campagne-cd.json'];
const ECURIE = 'eq_haas';
const NIV = ['agressive', 'neutre', 'conservatrice'];
const lignes: any[] = [];
type Gen = (ids: string[], tours: number, plan: Map<string, number[]>, composes: Map<string, string[]>) => any[];
const profils: Record<string, { ordres: Gen; style?: string }> = {};
for (const c of NIV) for (const b of NIV) for (const f of NIV) for (const pn of NIV)
  profils[`C:${c[0]}${b[0]}${f[0]}${pn[0]}`] = { ordres: (ids) => ids.map((id) => ({ tour: 1, pilote: id, consignes: { conduite: c, batterie: b, carburant: f, pneus: pn } })) };
profils['Cv:attaque ponctuelle (tours 1-10)'] = { ordres: (ids) => ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { conduite: 'agressive' } }, { tour: 11, pilote: id, consignes: { conduite: 'neutre' } }]) };
profils['Cv:économie ponctuelle (tours 1-15)'] = { ordres: (ids) => ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { carburant: 'conservatrice' } }, { tour: 16, pilote: id, consignes: { carburant: 'neutre' } }]) };
profils['Cv:préservation des pneus 1re moitié'] = { ordres: (ids, t) => ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { pneus: 'conservatrice' } }, { tour: Math.round(t / 2), pilote: id, consignes: { pneus: 'neutre' } }]) };
profils['Cv:attaque finale (10 derniers tours)'] = { ordres: (ids, t) => ids.map((id) => ({ tour: t - 9, pilote: id, consignes: { conduite: 'agressive', batterie: 'agressive', pneus: 'agressive' } })) };
profils['Cv:batterie gardée puis attaque finale'] = { ordres: (ids, t) => ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { batterie: 'conservatrice' } }, { tour: t - 9, pilote: id, consignes: { batterie: 'agressive' } }]) };
// Arrêt anticipé avec le composé prévu par la stratégie (correction du 29/11 : la 1re version imposait des moyens).
for (const d of [-10, -5, -2]) profils[`D:arrêt anticipé de ${-d} tours`] = { ordres: (ids, _t, plan, comp) => ids.flatMap((id) => { const p = plan.get(id)!; return p.length > 1 && p[0]! + d >= 2 ? [{ tour: p[0]! + d, pilote: id, arret: comp.get(id)![1] }] : []; }) };
for (const d of [2, 5, 10]) profils[`D:arrêt retardé de ${d} tours`] = { ordres: (ids) => ids.map((id) => ({ tour: 1, pilote: id, prolonger: d })) };
for (const st of ['prudent', 'equilibre', 'offensif']) profils[`D:style ${st}`] = { ordres: () => [], style: st };
profils['réf:aucun ordre'] = { ordres: () => [] };

for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const e = m.tables['ecuries'][ECURIE];
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const a0 = eng.apercuGrandPrix(m, gp.id, 0);
      if (a0) {
        const ids = Object.entries(a0.ecuries).filter(([, ec]) => ec === ECURIE).map(([id]) => id);
        const plan = new Map(ids.map((id) => [id, a0.etat.voitures[id].plan]));
        const composes = new Map(ids.map((id) => [id, a0.etat.voitures[id].composes]));
        const saison = m.tables['saisons'][`ssn_${gp.saison}`];
        for (const [nom, pr] of Object.entries(profils)) {
          if (process.env.FILTRE && !nom.startsWith(process.env.FILTRE) && !nom.startsWith('réf')) continue;
          const avant = e.styleStrategie; if (pr.style) e.styleStrategie = pr.style;
          gp.direct = { ordres: pr.ordres(ids, a0.tours, plan, composes) };
          const a = eng.apercuGrandPrix(m, gp.id, 999)!;
          delete gp.direct; if (pr.style) { if (avant) e.styleStrategie = avant; else delete e.styleStrategie; }
          const fin = a.etat.ordre.filter((id: string) => a.etat.voitures[id].enCourse);
          for (const id of ids) {
            const pos = fin.indexOf(id), v = a.etat.voitures[id];
            lignes.push({ profil: nom, graine: g, gp: gp.id, pilote: id, grille: a.grille.indexOf(id) + 1, position: pos >= 0 ? pos + 1 : null, points: pos >= 0 ? (saison.bareme[pos] ?? 0) : 0, erreurs: v.erreurs, arrets: v.relais });
          }
        }
      }
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g}`);
  writeFileSync(sortie, JSON.stringify(lignes));
}
