/**
 * Campagne G (prompt maître, point 34) — la valeur des décisions du joueur. Sur des courses comparables (mêmes mondes, mêmes Grands Prix,
 * mêmes tirages), une écurie du milieu (Haas) est conduite selon cinq profils ; les autres écuries gardent l'IA. Rien n'est écrit dans le
 * monde pendant la comparaison : chaque profil est joué par l'aperçu de la course (même calcul que la vraie course).
 *   A : stratégie automatique (aucun ordre ; l'ingénieur et le stratège gèrent)
 *   B : suit les conseils de l'ingénieur → identique à A tant qu'il n'existe pas de conseil distinct du stratège (écart signalé)
 *   C : joueur attentif, avec la seule information visible à l'écran (positions, écarts, tours faits sur les pneus, plan de son écurie)
 *   D : prise de risque (toutes consignes agressives, style offensif)
 *   E : stratégie volontairement mauvaise (arrêt au tour 3 pour des durs, puis tout en conservateur)
 *   Lot 5 (10/12) : profils du mode assisté, comme un vrai joueur qui lit les propositions du stratège à l'écran :
 *   P0 : mode assisté, refuse toutes les propositions ; P : accepte les propositions recommandées (au plus 4 au choix, comme
 *   `joueur-contre-ia`) ; PB : comme P, et gère la batterie au contact (dépense au contact, recharge sinon).
 *   D-307 (10/12) : PX : comme P, sans limite de décisions au choix ; PT : accepte toutes les propositions, recommandées ou non
 *   (mesure de la valeur du tri fait par le stratège).
 * Usage : [PROFILS=A,C,D,E,P0,P,PB] npx tsx tools/campagne-g.mts [graines] [sortie.json] [première graine]
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [N, sortie, G0] = [Number(process.argv[2] ?? 50), process.argv[3] ?? 'campagne-g.json', Number(process.argv[4] ?? 1)];
const PROFILS = new Set((process.env.PROFILS ?? 'A,C,D,E').split(','));
const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
const ECURIE = 'eq_haas';
type Ligne = { profil: string; graine: number; gp: string; pilote: string; grille: number; position: number | null; points: number };
const lignes: Ligne[] = [];

function resultat(m: any, gp: any, a: any, profil: string, graine: number) {
  const fin = a.etat.ordre.filter((id: string) => a.etat.voitures[id].enCourse);
  const saison = m.tables['saisons'][`ssn_${gp.saison}`];
  for (const [id, ec] of Object.entries(a.ecuries)) if (ec === ECURIE) {
    const pos = fin.indexOf(id);
    lignes.push({ profil, graine, gp: gp.id, pilote: id, grille: a.grille.indexOf(id) + 1, position: pos >= 0 ? pos + 1 : null, points: pos >= 0 ? (saison.bareme[pos] ?? 0) : 0 });
  }
}

/** Profil C : décisions d'un joueur attentif pour le tour k+1, à partir de l'aperçu à la fin du tour k (information de l'écran). */
function decisionsC(a: any, nous: string[], memo: Map<string, any>): any[] {
  const ordres: any[] = [], k = a.tour, o = a.etat.ordre;
  for (const id of nous) {
    const v = a.etat.voitures[id]; if (!v.enCourse) continue;
    const mem = memo.get(id) ?? { bloque: 0, batterie: 'neutre', arretNz: -1 }; memo.set(id, mem);
    const i = o.indexOf(id), devant = o[i - 1], derriere = o[i + 1];
    const ecartDevant = devant ? v.temps - a.etat.voitures[devant].temps : Infinity;
    const ecartDerriere = derriere ? a.etat.voitures[derriere].temps - v.temps : Infinity;
    mem.bloque = ecartDevant < 1.2 ? mem.bloque + 1 : 0;
    const restants = v.plan.length - 1 - v.relais, fait = (v.tourRelais + 1) / v.plan[v.relais];
    const suivant = v.composes[v.relais + 1] ?? v.composes[v.relais];
    const V = process.env.CVAR ?? 'nsb';
    // 1. Neutralisation : arrêt « à moitié prix » si le relais est assez avancé.
    if (V.includes('n') && a.etat.neutralisation && a.etat.neutralisation.type !== 'rouge' && restants > 0 && fait >= 0.4 && mem.arretNz !== a.etat.neutralisations.length) {
      ordres.push({ tour: k + 1, pilote: id, arret: suivant }); mem.arretNz = a.etat.neutralisations.length; continue;
    }
    // 2. Undercut : bloqué derrière depuis 3 tours, relais presque fini.
    if (V.includes('s') && !a.etat.neutralisation && restants > 0 && mem.bloque >= 3 && fait >= 0.75 && v.composes[v.relais] !== 'pluie') { ordres.push({ tour: k + 1, pilote: id, arret: suivant }); mem.bloque = 0; continue; }
    // 3. Batterie : la dépenser au contact (attaque ou défense), la recharger sinon.
    // Variante « d » (03/12) : déploiement au contact si la réserve le permet, neutre sinon (sans lever le pied pour recharger).
    const voulu = V.includes('d') ? (ecartDevant < 1 || ecartDerriere < 1 ? 'deploiement' : 'neutre') : ecartDevant < 1 || ecartDerriere < 1 ? 'agressive' : 'conservatrice';
    if ((V.includes('b') || V.includes('d')) && voulu !== mem.batterie) { ordres.push({ tour: k + 1, pilote: id, consignes: { batterie: voulu } }); mem.batterie = voulu; }
  }
  return ordres;
}

for (let g = G0; g < G0 + N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const e = m.tables['ecuries'][ECURIE];
  const t0 = performance.now();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const nous = () => (eng.pilotesTitulaires(m) as any[]).filter((p) => p.ecurie === ECURIE).map((p) => p.id);
      const jouer = (profil: string, ordres: any[], style?: string) => {
        const avantStyle = e.styleStrategie; if (style) e.styleStrategie = style;
        gp.direct = { ordres };
        const a = eng.apercuGrandPrix(m, gp.id, 999);
        if (a) resultat(m, gp, a, profil, g);
        delete gp.direct; if (style) { if (avantStyle) e.styleStrategie = avantStyle; else delete e.styleStrategie; }
      };
      if (PROFILS.has('A')) jouer('A', []);
      const ids = nous();
      if (PROFILS.has('D')) jouer('D', ids.map((id) => ({ tour: 1, pilote: id, consignes: { conduite: 'agressive', pneus: 'agressive', batterie: 'agressive', carburant: 'agressive' } })), 'offensif');
      if (PROFILS.has('E')) jouer('E', ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { conduite: 'conservatrice', pneus: 'conservatrice', batterie: 'conservatrice', carburant: 'conservatrice' } }, { tour: 3, pilote: id, arret: 'dur' }]));
      for (const P of ['P0', 'P', 'PB', 'PX', 'PT']) if (PROFILS.has(P)) {
        const ordres: any[] = [];
        gp.direct = { ordres, assistees: [ECURIE] };
        const tours = eng.toursCourse(m.tables['circuits'][gp.circuit]);
        const vues = new Set<string>(), batterie = new Map<string, string>(); let acceptees = 0;
        for (let k = 0; k < tours - 1; k++) {
          const a = eng.apercuGrandPrix(m, gp.id, k); if (!a) break;
          if (P !== 'P0') for (const p of eng.propositionsCourse(a, ECURIE)) {
            if (vues.has(p.cle) || (auChoix(p.type) && acceptees >= 4 && P !== 'PX' && P !== 'PT')) continue;
            vues.add(p.cle);
            if (!p.recommande) continue;
            ordres.push({ tour: k + 1, pilote: p.pilote, ...p.ordre }); if (auChoix(p.type)) acceptees++;
          }
          if (P === 'PB') for (const id of ids) {
            const v = a.etat.voitures[id]; if (!v.enCourse) continue;
            const o = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse), i = o.indexOf(id);
            const av = i > 0 ? v.temps - a.etat.voitures[o[i - 1]].temps : Infinity, ar = o[i + 1] ? a.etat.voitures[o[i + 1]].temps - v.temps : Infinity;
            const voulu = av < 1 || ar < 1 ? 'agressive' : 'conservatrice';
            if (batterie.get(id) !== voulu) { ordres.push({ tour: k + 1, pilote: id, consignes: { batterie: voulu } }); batterie.set(id, voulu); }
          }
        }
        const aP = eng.apercuGrandPrix(m, gp.id, 999); if (aP) resultat(m, gp, aP, P, g);
        delete gp.direct;
      }
      // Profil C : tour par tour.
      if (PROFILS.has('C')) {
      const ordres: any[] = [], memo = new Map();
      gp.direct = { ordres };
      const tours = eng.toursCourse(m.tables['circuits'][gp.circuit]);
      for (let k = 0; k < tours; k++) { const a = eng.apercuGrandPrix(m, gp.id, k); if (!a) break; ordres.push(...decisionsC(a, ids, memo)); }
      const aC = eng.apercuGrandPrix(m, gp.id, 999); if (aC) resultat(m, gp, aC, 'C', g);
      delete gp.direct;
      }
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g} : ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  writeFileSync(sortie, JSON.stringify(lignes));
}
