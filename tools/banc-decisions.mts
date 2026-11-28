/**
 * D-203, lot 1 — banc contrefactuel AU POINT DE DÉCISION. Trois écuries du milieu suivent la gestion automatique (stratège, arrêts sous
 * neutralisation, météo). On parcourt chaque course tour par tour ; à chaque situation proposée au joueur (undercut, couverture, arrêt
 * sous neutralisation, météo, overcut), on joue la course deux fois avec les mêmes tirages : automatique seul, et automatique + la
 * décision prise à ce tour. Différence de place et de temps à l'arrivée ; les cas où la décision ne change rien (l'automatique faisait
 * déjà pareil) sont comptés à part.
 * Usage : npx tsx tools/banc-decisions.mts [graines] [sortie.json]
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [N, sortie] = [Number(process.argv[2] ?? 3), process.argv[3] ?? 'banc-decisions.json'];
const ECURIES = ['eq_haas', 'eq_alpine', 'eq_williams'];
const lignes: any[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      gp.direct = { ordres: [] };
      const a0 = eng.apercuGrandPrix(m, gp.id, 0);
      if (a0) {
        const fin0 = eng.apercuGrandPrix(m, gp.id, 999)!;
        const place = (a: any, id: string) => { const f = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse); const p = f.indexOf(id); return p >= 0 ? p + 1 : 23; };
        const vues = new Set<string>();
        for (let k = 1; k < a0.tours - 1; k++) {
          const a = eng.apercuGrandPrix(m, gp.id, k)!;
          for (const ec of ECURIES) for (const p of eng.propositionsCourse(a, ec, (x: string) => x, true)) {
            if (vues.has(p.cle)) continue; vues.add(p.cle);
            gp.direct.ordres = [{ tour: k + 1, pilote: p.pilote, ...p.ordre }];
            const avec = eng.apercuGrandPrix(m, gp.id, 999)!;
            gp.direct.ordres = [];
            const sans = fin0;
            const L = (x: any) => x.etat.voitures[x.etat.ordre[0]].temps;
            lignes.push({ graine: g, gp: gp.id, circuit: gp.circuit, tour: k, tours: a0.tours, type: p.type, pilote: p.pilote, ecurie: ec,
              placeAvant: a.etat.ordre.indexOf(p.pilote) + 1, sans: place(sans, p.pilote), avec: place(avec, p.pilote),
              tempsGagne: (sans.etat.voitures[p.pilote].temps - L(sans)) - (avec.etat.voitures[p.pilote].temps - L(avec)),
              neutralisation: a.etat.neutralisation?.type ?? null, estimation: p.estimation, recommande: p.recommande, identique: JSON.stringify(avec.etat.voitures[p.pilote].plan) === JSON.stringify(sans.etat.voitures[p.pilote].plan) && avec.etat.voitures[p.pilote].temps === sans.etat.voitures[p.pilote].temps });
          }
        }
      }
      delete gp.direct;
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g} : ${lignes.length} décisions`);
  writeFileSync(sortie, JSON.stringify(lignes));
}
