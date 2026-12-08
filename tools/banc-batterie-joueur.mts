/**
 * D-267 (fiche batterie et carburant, §6) — mesure de contrôle : un joueur qui place bien la Dépense et le carburant gagne-t-il des places ?
 * Même monde, mêmes graines ; l'écurie est celle du joueur, tout est délégué, les courses sont regardées en mode assisté. Variantes :
 *   BASE : aucun ordre (le muret gère seul la lutte : batterie en duel, attaque, défense) ;
 *   BATT : le joueur place la Dépense : pour revenir sur la voiture devant (entre `rapprocheMinS` et `rapprocheMaxS` s, batterie pleine),
 *          au tour de sortie des stands (undercut) et dans les derniers tours que la réserve couvre ; Normal le reste du temps ;
 *   CARB : le joueur pousse le carburant dans la fin de course que sa marge permet (consommation × 1,10), Équilibrer avant ;
 *   LES2 : BATT et CARB ensemble ;
 *   BATT2 : Dépense seulement au tour de sortie des stands (undercut) et dans les derniers tours que la réserve couvre (pas pour se
 *           rapprocher : la batterie reste pleine pour le mode dépassement et les duels) ;
 *   FIN : Dépense seulement dans les derniers tours que la réserve couvre ; « Normal » avant, donc le muret garde la batterie pour les
 *         duels (piste du rapport D-286).
 * Usage : npx tsx tools/banc-batterie-joueur.mts <écurie> <variante> <graine> <nb graines> [nb de Grands Prix par graine] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const bal = await import(`${racine}/src/engine/balance/course.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, V, g0, ng, NGP] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4] ?? 1), Number(process.argv[5] ?? 1), Number(process.argv[6] ?? 24)];
const DOMAINES: string[] = [...eng.DOMAINES_DELEGATION];
/** Fenêtre de rapprochement (s) : assez près pour revenir à moins d'une seconde en ≈ 3 tours de Dépense, trop loin pour le mode dépassement. */
const rapprocheMinS = 1, rapprocheMaxS = 2.5;
const eDep = bal.CONSIGNES.batterie.deploiement.energie, plein = bal.RESSOURCES.reserveBatterie - 0.25;
const surcout = bal.CONSIGNES.carburant.agressive.conso - 1;

function course(m: any, gp: any): number {
  const ordres: any[] = [];
  gp.direct = { ordres, assistees: [ID] };
  const a0 = eng.apercuGrandPrix(m, gp.id, 0);
  if (!a0 || V === 'BASE') return 0;
  const ids = Object.entries(a0.ecuries).filter(([, e]) => e === ID).map(([id]) => id);
  const bat = new Map<string, string>(), carb = new Map<string, string>();
  for (let k = 0; k < a0.tours - 1; k++) {
    const a = eng.apercuGrandPrix(m, gp.id, k)!;
    if (a.etat.neutralisation) continue;
    const o = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse);
    for (const id of ids) {
      const v = a.etat.voitures[id]; if (!v?.enCourse) continue;
      const i = o.indexOf(id), restants = a0.tours - k;
      const av = i > 0 ? v.temps - a.etat.voitures[o[i - 1]].temps : Infinity;
      if (V === 'BATT' || V === 'LES2' || V === 'BATT2' || V === 'FIN') {
        const fin = restants <= Math.floor(v.reserve / eDep) && v.reserve >= eDep;
        const rapproche = V !== 'BATT2' && V !== 'FIN' && av >= rapprocheMinS && av <= rapprocheMaxS && v.reserve >= plein;
        const sortieStands = V !== 'FIN' && v.dernierArret === k && v.reserve >= eDep;
        const encours = V !== 'BATT2' && V !== 'FIN' && bat.get(id) === 'deploiement' && v.reserve >= eDep && (av >= rapprocheMinS || fin);
        const voulu = fin || rapproche || sortieStands || encours ? 'deploiement' : 'neutre';
        if ((bat.get(id) ?? 'neutre') !== voulu) { ordres.push({ tour: k + 1, pilote: id, consignes: { batterie: voulu } }); bat.set(id, voulu); }
      }
      if (V === 'CARB' || V === 'LES2') {
        const tb = eng.tableauPilote(a, id);
        const c = carb.get(id) ?? 'neutre';
        // Marge affichée avec la consigne en cours ; la ramener à « Équilibrer » si on pousse déjà.
        const marge = tb.carburantMargeTours + (c === 'agressive' ? surcout * restants : 0);
        const voulu = marge >= surcout * restants ? 'agressive' : 'neutre';
        if ((carb.get(id) ?? 'neutre') !== voulu) { ordres.push({ tour: k + 1, pilote: id, consignes: { carburant: voulu } }); carb.set(id, voulu); }
      }
    }
  }
  return ordres.length;
}

const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: V } });
  const tp = eng.teamPrincipal(m, ID).id;
  for (const d of DOMAINES) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: true } });
  const vus = new Set<string>(); const courses: any[] = []; let ordres = 0;
  const debut = m.date.annee;
  while (m.date.annee === debut && courses.length < NGP) {
    const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine);
    if (gp) ordres += course(m, gp);
    mo.avancerUneSemaine(m);
    for (const x of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
      if (!x.termine || vus.has(x.id)) continue;
      vus.add(x.id);
      const rs = x.resultats.filter((r: any) => r.ecurie === ID);
      courses.push({ manche: x.manche, circuit: x.circuit, positions: rs.map((r: any) => r.position), abandons: rs.map((r: any) => r.abandon ?? null), points: rs.reduce((s: number, r: any) => s + r.points, 0) });
    }
  }
  sortie.push({ graine: g, ecurie: ID, variante: V, ordres, courses });
  console.error(`graine ${g} terminée`);
}
console.log(JSON.stringify(sortie));
