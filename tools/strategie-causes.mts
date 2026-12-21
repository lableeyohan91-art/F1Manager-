/**
 * Diagnostic D-284/D-285, suite (21/12/2026) : mesure DIRECTE des deux causes supposées de l'erreur du stratège sur l'écart 1 arrêt /
 * 2 arrêts (rapport docs/rapports/yas-enquete/rapport.md, §4) :
 *   1. la falaise des pneus (vie réelle tirée au hasard, fixe dans le calcul du stratège) et les arrêts avancés en course ;
 *   2. le coût d'un arrêt en piste (places perdues, temps derrière d'autres voitures) face au forfait 8 s × (1 − facilité).
 * Méthode reprise de `yas-marina-diagnostic.mts` : la dernière manche de la saison est déplacée sur le circuit étudié ; même graine, la
 * course est rejouée avec le meilleur 1 arrêt puis le meilleur 2 arrêts du stratège imposés aux deux voitures d'une écurie. Deux écuries
 * par graine : McLaren (comparaison avec l'enquête précédente) et une écurie qui tourne avec la graine (toute la grille).
 * Une sonde de LECTURE (tools/strategie-causes-sonde.mjs) relève chaque tour, en mémoire seulement : le jeu n'est pas modifié.
 * Seules les courses sèches et sans neutralisation sont décomposées (les autres sont comptées puis écartées).
 * Usage (une ligne JSON par graine) :
 *   npx tsx tools/strategie-causes.mts <circuits séparés par des virgules | tous> [graineDebut=1] [graineFin=100] > sortie.ndjson
 */
import { register } from 'node:module';
import { resolve } from 'node:path';
register('./strategie-causes-sonde.mjs', import.meta.url);
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const ct = await import(`${racine}/src/engine/systems/saison/course-tours.ts`);
const tr = await import(`${racine}/src/engine/systems/saison/trains.ts`);
const cp = await import(`${racine}/src/engine/systems/saison/course-piste.ts`);
const B = await import(`${racine}/src/engine/balance/course.ts`);
const { ARRETS, COMPOSES, PNEUS_COURSE, PNEUS_VARIABLES, PISTE } = B;

const donnees = lireDonneesGrille2026(racine);
const sc = eng.creerScenarioGrille2026(donnees);
const arg = process.argv[2] ?? 'cir_yasmarina';
const g0 = Number(process.argv[3] ?? 1), g1 = Number(process.argv[4] ?? 100);
const ECURIES = ['eq_mercedes', 'eq_ferrari', 'eq_mclaren', 'eq_redbull', 'eq_aston', 'eq_alpine', 'eq_williams', 'eq_racingbulls', 'eq_audi', 'eq_haas', 'eq_cadillac'];
const r3 = (x: number) => Math.round(x * 1000) / 1000;

/* ------------------------------------------------------------------ sonde : relevé tour par tour (lecture seule) */
type Tour = {
  t: number; n: number; relais: number; compose: string; eq: number; vie: number; vieNom: number; u0: number; consigneTrain: number;
  p2: number; p3: number; p4: number; p5: number; s: number; pit: number; arret: boolean; neutralise: boolean;
  air?: number; block?: number; alea?: number; devant?: string; pos?: number; plan?: string; decisions?: number; ecartDevant?: number;
};
type Rel = { start: number; fBase: number; fEst: number; fReel: number; tours: Tour[]; eqClean: number; u0: number; planInit: number[]; composesInit: string[] };
let REL: Map<string, Rel> = new Map();
let ORDRES: string[][] = [];
const G = globalThis as any;
G.__sondeDebut = (e: any, partants: any[]) => {
  REL = new Map(); ORDRES = [];
  for (const p of partants) {
    const v = e.voitures[p.id];
    REL.set(p.id, { start: v.temps, fBase: p.fBase, fEst: p.fEstime ?? p.fReel, fReel: p.fReel, tours: [], eqClean: v.usureEq ?? 0, u0: v.usureEq ?? 0, planInit: [...v.plan], composesInit: [...v.composes] });
  }
};
G.__sondeTdt = (e: any, v: any, p: any, pneus: number, eq: number, vie: number, n: number, fc: number, s: number, pit: number, arret: boolean) => {
  const r = REL.get(v.id); if (!r) return;
  const compose = v.composes[v.relais] as keyof typeof COMPOSES, k = COMPOSES[compose] as any;
  const last = r.tours[r.tours.length - 1];
  if (n === 1) { r.eqClean = eq; r.u0 = eq; }
  else if (last && last.neutralise) r.eqClean += eq - last.eq; // tour neutralisé : pas de tour « en piste », usure réelle reprise
  const fBase = p.fBase ?? p.fReel, F = PNEUS_COURSE.falaise;
  const vieNom = (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, fBase))) * Math.sqrt(v.consigneTrain ?? 1);
  const ch = (k.chauffe as readonly number[])[n - 1] ?? 0, eqC = r.eqClean;
  const p4 = pneus - F * Math.max(0, eq + 1 - vie) + F * Math.max(0, eq + 1 - vieNom);
  const p3 = k.ecart + k.usure * fBase * eqC + ch * fc + F * Math.max(0, eqC + 1 - vieNom);
  const p2 = p3 - ch * fc + ch;
  r.tours.push({ t: e.tour + 1, n, relais: v.relais, compose, eq, vie, vieNom, u0: r.u0, consigneTrain: v.consigneTrain ?? 1, p2, p3, p4, p5: pneus, s, pit, arret, neutralise: true });
};
G.__sondeTour = (e: any, partants: Map<string, any>, circuit: any, prevOrdre: string[], ecartDevant: Map<string, number>, propre: Map<string, any>, t: number) => {
  ORDRES[t] = [...prevOrdre];
  prevOrdre.forEach((id, i) => {
    const r = REL.get(id); if (!r) return;
    const x = r.tours[r.tours.length - 1]!; if (x.t !== t) return;
    const pr = propre.get(id)!, v = e.voitures[id], p = partants.get(id);
    const ed = ecartDevant.get(id) ?? Infinity;
    x.neutralise = false;
    x.air = ed < PISTE.seuilAirS ? circuit.airPerturbe : 0;
    x.block = v.temps - pr.fin;
    x.alea = pr.tourS - x.s - x.air;
    x.devant = i > 0 ? prevOrdre[i - 1] : undefined; x.pos = i + 1; x.ecartDevant = Number.isFinite(ed) ? r3(ed) : undefined;
    x.plan = v.plan.join('-'); x.decisions = v.decisions;
    if (!pr.arret) r.eqClean += cp.facteurConsigneUsure(p.consignes);
  });
};

/* ------------------------------------------------------------------ analyse d'une voiture après la course */
function relaisDe(r: Rel, T: number) {
  const out: any[] = [];
  let cur: Tour[] = [];
  const fin = (tours: Tour[], parArret: boolean) => {
    if (!tours.length) return;
    const a = tours[0]!, c = a.compose as keyof typeof COMPOSES, k = COMPOSES[c] as any, l = tours.length, u0 = a.u0;
    const sum = (f: (x: Tour) => number) => tours.reduce((s, x) => s + f(x), 0) * T / 100;
    const vieP = Math.max(0, k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, r.fEst)) - u0);
    out.push({
      compose: c, u0: r3(u0), l, debut: a.t, parArret,
      viePrevue: r3(vieP), vieNominale: r3(Math.max(0, (a.vieNom - u0) / a.consigneTrain)), vieReelle: r3(Math.max(0, (a.vie - u0) / a.consigneTrain)),
      toursFalaisePrevus: Math.max(0, l - vieP), toursFalaiseReels: tours.filter((x) => x.eq + 1 > x.vie).length,
      predEstS: r3(ct.coutRelaisDepuis(c, l, r.fEst, u0) * T / 100), predReelS: r3(ct.coutRelaisDepuis(c, l, r.fReel, u0) * T / 100),
      p2S: r3(sum((x) => x.p2)), p3S: r3(sum((x) => x.p3)), p4S: r3(sum((x) => x.p4)), p5S: r3(sum((x) => x.p5)),
      airS: r3(tours.reduce((s, x) => s + (x.air ?? 0), 0)), blockS: r3(tours.reduce((s, x) => s + (x.block ?? 0), 0)),
      toursAir: tours.filter((x) => (x.air ?? 0) > 0).length,
    });
  };
  for (const x of r.tours) { cur.push(x); if (x.arret) { fin(cur, true); cur = []; } }
  fin(cur, false);
  return out;
}

function bilanVoiture(id: string, fin: any, T: number, ctx: { perte: number; trains: any; fac: number }) {
  const r = REL.get(id)!, v = fin.etat.voitures[id];
  const S = (f: (x: Tour) => number) => r.tours.reduce((s, x) => s + f(x), 0);
  const comps = {
    depart: r.start, pneus: S((x) => x.p5) * T / 100, arrets: S((x) => x.pit), air: S((x) => x.air ?? 0), block: S((x) => x.block ?? 0),
    autre: S((x) => x.s - x.p5 * T / 100 - x.pit), alea: S((x) => x.alea ?? 0),
    // sous-composantes des pneus (s) : P2 = calcul « propre » (usure sans trafic, vie nominale, chauffe sans température), P3 = + chauffe
    // selon la température, P4 = + usure réelle (air perturbé, défense), P5 = réel (vie tirée).
    p2: S((x) => x.p2) * T / 100, p3: S((x) => x.p3) * T / 100, p4: S((x) => x.p4) * T / 100,
  };
  const somme = comps.depart + comps.pneus + comps.arrets + comps.air + comps.block + comps.autre + comps.alea;
  const rel = relaisDe(r, T);
  const exec = { composes: rel.map((x) => x.compose), relais: rel.map((x) => x.l) };
  const plan = { composes: r.composesInit, relais: r.planInit };
  const coutM = (x: { composes: string[]; relais: number[] }, f: number) => (ct.coutStrategie(x, f, ctx.perte, ctx.trains, T) / 100) * T;
  const ordre = (fin.etat.ordre as string[]).filter((k) => fin.etat.voitures[k].enCourse);
  // Arrêts avancés : arrêt réel au tour cumulé plus tôt que le plan de départ (même rang d'arrêt).
  const cumul = (a: number[]) => a.slice(0, -1).map((_, i) => a.slice(0, i + 1).reduce((s, y) => s + y, 0));
  const tP = cumul(plan.relais), tE = cumul(exec.relais);
  return {
    temps: r3(v.temps), ecartFermeture: r3(v.temps - somme), enCourse: v.enCourse, place: ordre.includes(id) ? ordre.indexOf(id) + 1 : ordre.length + 1,
    comps: Object.fromEntries(Object.entries(comps).map(([k, x]) => [k, r3(x)])),
    plan, exec, arretsPlan: tP, arretsReels: tE, decisions: v.decisions, depassements: v.depassements,
    // Écart de coût (calcul du stratège) entre ce qui a été roulé et le plan de départ : ce que les changements de plan coûtent selon son modèle.
    deviationModeleS: r3(coutM(exec, r.fEst) - coutM(plan, r.fEst)), deviationPisteS: r3(tr.coutPisteS(exec, ctx.fac) - tr.coutPisteS(plan, ctx.fac)),
    relais: rel,
  };
}

/** Arrêts de toutes les voitures d'une course (cause 2) : places perdues à la sortie, temps passé derrière les voitures passées devant. */
function arretsDe(fin: any, T: number, perteVoie: number) {
  const out: any[] = [];
  const ordreFinal = (fin.etat.ordre as string[]);
  const ordreApres = (t: number) => ORDRES[t + 1] ?? ordreFinal;
  for (const [id, r] of REL) {
    const tours = r.tours;
    tours.forEach((x, j) => {
      if (!x.arret || x.neutralise) return;
      const t = x.t, avant = ORDRES[t]!, apres = ordreApres(t).filter((k) => fin.etat.voitures[k]?.enCourse || ORDRES[t + 1]?.includes(k));
      const iA = avant.indexOf(id), iB = apres.indexOf(id);
      if (iA < 0 || iB < 0) return;
      const stoppeurs = new Set(avant.filter((k) => REL.get(k)!.tours.find((y) => y.t === t)?.arret));
      // Voitures qui étaient derrière et passent devant grâce à l'arrêt (hors voitures qui s'arrêtent au même tour).
      const sautes = avant.slice(iA + 1).filter((k) => !stoppeurs.has(k) && apres.indexOf(k) >= 0 && apres.indexOf(k) < iB);
      // Densité : voitures à moins d'une perte d'arrêt derrière, au moment de l'arrêt.
      const tps = (k: string) => (fin.etat.voitures[k] ? REL.get(k)!.tours.find((y) => y.t === t - 1) : undefined);
      void tps;
      // Temps perdu ensuite derrière une voiture « sautée » (bloqué + air perturbé quand elle est juste devant), jusqu'à l'arrêt suivant.
      let perteSautes = 0, toursDerriere = 0, repris = 0;
      const S = new Set(sautes);
      for (let q = j + 1; q < tours.length; q++) {
        const y = tours[q]!;
        if (y.neutralise) break;
        if (y.devant && S.has(y.devant)) { perteSautes += (y.block ?? 0) + (y.air ?? 0); toursDerriere++; }
        if (y.arret) break;
      }
      const finRelais = (() => { let q = j + 1; while (q < tours.length && !tours[q]!.arret) q++; return Math.min(q, tours.length - 1); })();
      const ordreFin = ORDRES[(tours[finRelais]?.t ?? t) + 1] ?? ordreFinal;
      for (const k of sautes) if (ordreFin.indexOf(id) >= 0 && ordreFin.indexOf(k) > ordreFin.indexOf(id)) repris++;
      const fen = (a: number, b: number) => tours.filter((y) => y.t >= a && y.t <= b && !y.neutralise).reduce((s, y) => s + (y.block ?? 0) + (y.air ?? 0), 0);
      out.push({
        pilote: id, t, part: r3(t / fin.tours), posAvant: iA + 1, posApres: iB + 1, simultanes: stoppeurs.size - 1, sautes: sautes.length,
        perteSautesS: r3(perteSautes), toursDerriereSautes: toursDerriere, sautesReprisAvantArretSuivant: repris,
        traficApres8S: r3(fen(t + 1, t + 8)), traficAvant8S: r3(fen(t - 8, t - 1)), perteVoieS: perteVoie,
        planInit: r.planInit, avance: (() => { const c = r.planInit.slice(0, -1).map((_, i) => r.planInit.slice(0, i + 1).reduce((s, y) => s + y, 0)); const rang = tours.slice(0, j + 1).filter((y) => y.arret).length - 1; return c[rang] !== undefined ? c[rang]! - t : null; })(),
      });
    });
  }
  return out;
}

/* ------------------------------------------------------------------ boucle principale */
const circuits = arg === 'tous' ? Object.keys(sc.creerMonde(1).tables['circuits']).filter((c) => c.startsWith('cir_')) : arg.split(',');
for (const circuit of circuits) for (let g = g0; g <= g1; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  const gps = (Object.values(m.tables['grandsprix']) as any[]).sort((a, b) => a.manche - b.manche);
  const der = gps[gps.length - 1]; der.circuit = circuit;
  const a0: any = eng.apercuGrandPrix(m, der.id, 0);
  if (!a0) { console.log(JSON.stringify({ circuit, graine: g, cas: 'introuvable' })); continue; }
  if (a0.pluie) { console.log(JSON.stringify({ circuit, graine: g, cas: 'pluie' })); continue; }
  const tours = a0.tours as number, T = a0.tempsS as number, fac = a0.circuitPiste.facilite as number, perteVoie = a0.circuitPiste.perteVoieS as number;
  const casDe = (f: any) => (f.etat.changementsMeteo ?? []).length || (f.etat.humidites ?? []).some((h: number) => h > 0) ? 'pluie' : (f.etat.neutralisations ?? []).length ? 'neutralisation' : 'calme';
  // Course de référence : chaque stratège choisit (aucun plan imposé).
  const base: any = eng.apercuGrandPrix(m, der.id, tours);
  const cas = casDe(base);
  if (cas !== 'calme') { console.log(JSON.stringify({ circuit, graine: g, cas, tours })); continue; }
  const ctxDe = (p: any) => ({ perte: ((perteVoie + ct.arretEquipe(p.equipe).immobilisationS) / T) * 100, trains: p.trains, fac });
  const partants0 = new Map((base.partants as any[]).map((p) => [p.id, p]));
  const baseVoitures: Record<string, any> = {};
  for (const id of REL.keys()) { const b = bilanVoiture(id, base, T, ctxDe(partants0.get(id))); baseVoitures[id] = { ecurie: base.ecuries[id], grille: base.grille.indexOf(id) + 1, fEst: r3(REL.get(id)!.fEst), fReel: r3(REL.get(id)!.fReel), raison: partants0.get(id).raisonStrategie ?? null, ...b }; }
  const baseArrets = arretsDe(base, T, perteVoie);
  // Écuries étudiées : McLaren et une écurie qui tourne avec la graine.
  let rot = ECURIES[g % ECURIES.length]!; if (rot === 'eq_mclaren') rot = ECURIES[(g + 1) % ECURIES.length]!;
  const etudes: any[] = [];
  for (const ecurie of ['eq_mclaren', rot]) {
    const nos = (a0.partants as any[]).filter((p) => a0.ecuries[p.id] === ecurie);
    const tp = eng.teamPrincipal(m, ecurie)!.id;
    const plans: Record<string, Record<string, any>> = {}, prevu: Record<string, Record<string, any>> = {};
    for (const p of nos) {
      const c = ctxDe(p);
      const coutTot = (s: any, f: number) => (ct.coutStrategie(s, f, c.perte, p.trains, T) / 100) * T + tr.coutPisteS(s, fac);
      const poss = ct.strategiesPossibles(tours, p.fEstime ?? p.fReel, c.perte, p.trains, T) as any[];
      const best = (n: number) => poss.filter((x) => x.relais.length === n).sort((a, b) => coutTot(a, p.fEstime) - coutTot(b, p.fEstime))[0]!;
      plans[p.id] = { m1: best(2), m2: best(3) };
      prevu[p.id] = {};
      for (const [k, x] of Object.entries(plans[p.id]!)) {
        const pur = (ct.coutStrategie(x, p.fEstime, c.perte, p.trains, T) / 100) * T, envol = (ct.envolPct(x.composes[0], T) / 100) * T, arrets = (c.perte / 100) * T * (x.relais.length - 1);
        prevu[p.id]![k] = { total: r3(pur + tr.coutPisteS(x, fac)), pneus: r3(pur - envol - arrets), envol: r3(envol), arrets: r3(arrets), piste: r3(tr.coutPisteS(x, fac)),
          pneusReel: r3((ct.coutStrategie(x, p.fReel, c.perte, p.trains, T) / 100) * T - envol - arrets) };
      }
    }
    const reel: Record<string, Record<string, any>> = {};
    let casRejeu = 'calme';
    for (const k of ['m1', 'm2']) {
      for (const p of nos) {
        const pl = plans[p.id]![k];
        const r = mo.commandes.executer(m, { type: 'course.strategie', auteur: tp, source: 'exterieur', parametres: { grandPrix: der.id, ecurie, pilote: p.id, composes: pl.composes, relais: pl.relais } });
        if (!r.ok) throw new Error(`${k} : ${JSON.stringify(r)}`);
      }
      const fin: any = eng.apercuGrandPrix(m, der.id, tours);
      const c2 = casDe(fin); if (c2 !== 'calme') casRejeu = c2;
      const pf = new Map((fin.partants as any[]).map((p) => [p.id, p]));
      for (const p of nos) (reel[p.id] ??= {})[k] = { cas: c2, ...bilanVoiture(p.id, fin, T, ctxDe(pf.get(p.id))) };
    }
    for (const p of nos) mo.commandes.executer(m, { type: 'course.strategie', auteur: tp, source: 'exterieur', parametres: { grandPrix: der.id, ecurie, pilote: p.id, composes: null } });
    for (const p of nos) etudes.push({ ecurie, pilote: p.id, grille: base.grille.indexOf(p.id) + 1, casRejeu, plans: plans[p.id], prevu: prevu[p.id], reel: reel[p.id], choix: baseVoitures[p.id].plan });
  }
  // Contrôle (CONTROLE=1) : après les remises à zéro, la course de référence doit se rejouer à l'identique (déterminisme).
  if (process.env.CONTROLE) { const b2: any = eng.apercuGrandPrix(m, der.id, tours); for (const id of Object.keys(baseVoitures)) if (Math.abs(b2.etat.voitures[id].temps - base.etat.voitures[id].temps) > 1e-9) throw new Error(`course de référence non reproduite (${id})`); }
  console.log(JSON.stringify({ circuit, graine: g, cas, tours, tempsS: T, facilite: fac, perteVoie, base: { voitures: baseVoitures, arrets: baseArrets }, etudes }));
  process.stderr.write(`${circuit} graine ${g} faite\n`);
}
