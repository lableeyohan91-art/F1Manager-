/**
 * Nuit du 03/12 (porteur : « comparer tous les types de conduite, toutes les options qu'on peut avoir en course, les unes avec les
 * autres ») — banc complet des consignes de course : une écurie applique une consigne (ou une combinaison) à ses deux titulaires toute
 * la saison, les autres écuries gardent leur comportement normal ; même graine, même monde (comparaison contrefactuelle).
 * Sortie JSON, course par course : points, place, abandon, pluie au départ ou en course, circuit, stratégie suivie (composés), place de départ.
 * Usage : npx tsx tools/banc-course-complet.mts <écurie> <graine> <nb graines> [réglages k=v,...] > sortie.json
 * Variante unique : VARIANTES=neutre,conduiteAgressive (sinon toutes).
 * MODE (facultatif) : « ia » (défaut : écurie de l'IA ; son muret gère lui-même batterie en duel, attaque et défense pendant la course) ;
 * « simule » : l'écurie est celle du joueur, tout délégué, courses simulées (plan simple : les consignes d'avant-course tiennent toute la
 * course) ; « manuel » : courses jouées en mode manuel sans aucun ordre (le plan préparé s'exécute, rien d'automatique).
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, g0, ng] = [process.argv[2] ?? 'eq_alpine', Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 5)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[5] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const N = 'neutre';
const MODE = process.env.MODE ?? 'ia';
const DOMAINES: string[] = [...eng.DOMAINES_DELEGATION];
const variantes: Record<string, Record<string, unknown>> = {
  neutre: {},
  conduiteAgressive: { conduite: 'agressive' }, conduiteConservatrice: { conduite: 'conservatrice' },
  pneusAgressifs: { pneus: 'agressive' }, pneusConservateurs: { pneus: 'conservatrice' },
  carburantAgressif: { carburant: 'agressive' }, carburantConservateur: { carburant: 'conservatrice' },
  batterieAgressive: { batterie: 'agressive' }, batterieConservatrice: { batterie: 'conservatrice' },
  batterieDeploiement: { batterie: 'deploiement' }, batterieRecuperation: { batterie: 'recuperation' },
  sansDuel: { duel: false }, attaqueForte: { attaque: 'forte' }, attaqueBasse: { attaque: 'basse' },
  defenseToujours: { defense: 'toujours' }, defenseRythme: { defense: 'rythme' },
  chargeReduite: { charge: 'reduite' }, chargeReserve: { charge: 'reserve' },
  conduiteAgrPneusCons: { conduite: 'agressive', pneus: 'conservatrice' }, conduiteConsPneusAgr: { conduite: 'conservatrice', pneus: 'agressive' },
  conduiteConsPneusCons: { conduite: 'conservatrice', pneus: 'conservatrice' }, conduiteAgrPneusAgr: { conduite: 'agressive', pneus: 'agressive' },
  toutAgressif: { conduite: 'agressive', pneus: 'agressive', carburant: 'agressive', batterie: 'agressive' },
  toutConservateur: { conduite: 'conservatrice', pneus: 'conservatrice', carburant: 'conservatrice', batterie: 'conservatrice' },
};
const filtre = process.env.VARIANTES?.split(',');
if (filtre) for (const k of Object.keys(variantes)) if (!filtre.includes(k)) delete variantes[k];
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  for (const [nom, v] of Object.entries(variantes)) {
    const m = sc.creerMonde(g), mo = sc.creerMoteur();
    m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
    const annee = m.date.annee;
    if (MODE !== 'ia') {
      eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: 'Banc' } });
      const tp = eng.teamPrincipal(m, ID).id;
      for (const d of DOMAINES) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: true } });
    }
    // Consigne remise chaque semaine (un changement de titulaire en cours de saison est couvert).
    for (let w = 0; w < 53; w++) {
      const tit = Object.values(eng.table(m, eng.TABLES.personnes)).filter((p: any) => p.statut === 'actif' && p.ecurie === ID && p.poste === 'pilote_titulaire');
      eng.table(m, eng.TABLES.ecuries)[ID].consignesCourse = Object.fromEntries(tit.map((p: any) => [p.id, { conduite: N, batterie: N, carburant: N, pneus: N, ...v }]));
      if (MODE === 'manuel') {
        const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine);
        if (gp) gp.direct = { ordres: [], pilotees: [ID] };
      }
      mo.avancer(m, 1);
    }
    const s = eng.table(m, eng.TABLES.saisons)[`ssn_${annee}`];
    const gps = (s?.calendrier ?? []).map((id: string) => eng.table(m, eng.TABLES.grandsPrix)[id]).filter((x: any) => x?.resultats);
    const courses = gps.map((gp: any) => {
      const rs = (gp.resultats as any[]).filter((r) => r.ecurie === ID);
      return {
        circuit: gp.circuit, pluie: !!gp.pluie || !!gp.changementsMeteo?.length,
        points: rs.reduce((t, r) => t + (r.points ?? 0), 0),
        places: rs.map((r) => r.position), abandons: rs.filter((r) => r.abandon).map((r) => r.abandon),
        strategies: rs.map((r) => r.explication?.strategie ?? null), grilles: rs.map((r) => r.explication?.grille ?? null),
      };
    });
    const cl = [...(s?.constructeurs ?? [])].sort((a: any, b: any) => b.points - a.points);
    sortie.push({ graine: g, ecurie: ID, variante: nom, mode: MODE, rang: cl.findIndex((x: any) => x.ecurie === ID) + 1, courses });
  }
  process.stderr.write(`graine ${g} terminée\n`);
}
console.log(JSON.stringify(sortie));
