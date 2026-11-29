/**
 * D-203, lot 12 — campagne G refaite pour le chantier gameplay : la valeur des décisions du joueur, sur des courses comparables (mêmes
 * mondes, mêmes Grands Prix, mêmes tirages). Haas est jouée selon cinq profils ; les autres écuries gardent leur IA (stratège qui projette).
 *   A : automatique (le stratège gère, comme l'IA)
 *   B : assisté, suit les conseils (accepte les propositions recommandées, au plus 4 par course ; la météo reste automatique)
 *   C : assisté attentif (B + batterie dépensée au contact, rechargée sinon)
 *   D : prise de risque (accepte toutes les propositions, même déconseillées ; consignes agressives ; style offensif)
 *   E : volontairement mauvais (manuel, arrêt au tour 3 pour des durs, tout en conservateur, ne réagit à rien)
 * Rien n'est écrit dans le monde (aperçu de la course). Usage : npx tsx tools/campagne-gameplay.mts [graine début] [graine fin] [sortie.json]
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [g0, g1, sortie] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 2), process.argv[4] ?? 'campagne-gameplay.json'];
const ECURIE = 'eq_haas', BUDGET = 4;
const lignes: any[] = [];
const place = (a: any, id: string) => { const f = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse); const p = f.indexOf(id); return p >= 0 ? p + 1 : null; };

function jouerAssiste(m: any, gp: any, profil: 'B' | 'C' | 'D'): { a: any; ordres: any[] } {
  const ordres: any[] = [];
  gp.direct = { ordres, assistees: [ECURIE] };
  const a0 = eng.apercuGrandPrix(m, gp.id, 0)!;
  const ids = Object.entries(a0.ecuries).filter(([, e]) => e === ECURIE).map(([id]) => id);
  if (profil === 'D') for (const id of ids) ordres.push({ tour: 1, pilote: id, consignes: { conduite: 'agressive', pneus: 'agressive', batterie: 'agressive', carburant: 'agressive' } });
  const vues = new Set<string>(); let acceptees = 0; const batterie = new Map<string, string>();
  for (let k = 0; k < a0.tours - 1; k++) {
    const a = eng.apercuGrandPrix(m, gp.id, k)!;
    // Comme l'écran (audit externe, I3) : seules les décisions au choix du stratège comptent dans le budget, pas les alertes.
    const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
    for (const p of eng.propositionsCourse(a, ECURIE, (x: string) => x, profil === 'D')) {
      if (vues.has(p.cle)) continue;
      if (profil !== 'D' && auChoix(p.type) && acceptees >= BUDGET) continue;
      vues.add(p.cle);
      if (profil !== 'D' && !p.recommande) continue;
      ordres.push({ tour: k + 1, pilote: p.pilote, ...p.ordre }); if (auChoix(p.type)) acceptees++;
    }
    if (profil === 'C') for (const id of ids) {
      const v = a.etat.voitures[id]; if (!v.enCourse) continue;
      const o = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse), i = o.indexOf(id);
      const av = i > 0 ? v.temps - a.etat.voitures[o[i - 1]].temps : Infinity, ar = o[i + 1] ? a.etat.voitures[o[i + 1]].temps - v.temps : Infinity;
      const voulu = av < 1 || ar < 1 ? 'agressive' : 'conservatrice';
      if (batterie.get(id) !== voulu) { ordres.push({ tour: k + 1, pilote: id, consignes: { batterie: voulu } }); batterie.set(id, voulu); }
    }
  }
  const a = eng.apercuGrandPrix(m, gp.id, 999)!;
  delete gp.direct;
  return { a, ordres };
}

for (let g = g0; g <= g1; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const e = m.tables['ecuries'][ECURIE];
  const t0 = performance.now();
  while (m.date.annee === 2027 && m.date.semaine < 50) {
    const gp = (Object.values(m.tables['grandsprix'] ?? {}) as any[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
    if (gp) {
      const saison = m.tables['saisons'][`ssn_${gp.saison}`];
      const noter = (profil: string, a: any, ordres: any[]) => {
        for (const [id, ec] of Object.entries(a.ecuries)) if (ec === ECURIE) {
          const pos = place(a, id);
          lignes.push({ profil, graine: g, gp: gp.id, circuit: gp.circuit, pilote: id, grille: a.grille.indexOf(id) + 1, position: pos, points: pos ? (saison.bareme[pos - 1] ?? 0) : 0,
            ordres: ordres.filter((o) => o.pilote === id && (o.arret || o.prolonger || o.garderPneus)).length, pluie: !!a.etat.averses?.length, neutralisations: a.etat.neutralisations.length });
        }
      };
      noter('A', eng.apercuGrandPrix(m, gp.id, 999)!, []);
      for (const p of ['B', 'C'] as const) { const r = jouerAssiste(m, gp, p); noter(p, r.a, r.ordres); }
      const avant = e.styleStrategie; e.styleStrategie = 'offensif';
      const rD = jouerAssiste(m, gp, 'D'); noter('D', rD.a, rD.ordres);
      if (avant) e.styleStrategie = avant; else delete e.styleStrategie;
      const a0 = eng.apercuGrandPrix(m, gp.id, 0)!;
      const ids = Object.entries(a0.ecuries).filter(([, x]) => x === ECURIE).map(([id]) => id);
      gp.direct = { pilotees: [ECURIE], ordres: ids.flatMap((id) => [{ tour: 1, pilote: id, consignes: { conduite: 'conservatrice', pneus: 'conservatrice', batterie: 'conservatrice', carburant: 'conservatrice' } }, { tour: 3, pilote: id, arret: 'dur' }]) };
      noter('E', eng.apercuGrandPrix(m, gp.id, 999)!, gp.direct.ordres); delete gp.direct;
    }
    mo.avancerUneSemaine(m);
  }
  console.error(`graine ${g} : ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  writeFileSync(sortie, JSON.stringify(lignes));
}
