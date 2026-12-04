/**
 * Phase 13b (D-194, D-195) — qualifications Q1/Q2/Q3, départ, course sur la piste (positions, dépassements, arrêts), données des fiches
 * de circuits (difficulté de dépassement, perte de la voie des stands).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Circuit, type GrandPrix } from '../src/engine';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { METEO, NEUTRALISATIONS, PISTE } from '../src/engine/balance/course';
import { avancerTour, courirSurPiste, fatigue, initialiserCourse, qualifier, type Partant } from '../src/engine/systems/saison/course-piste';
import { CONSIGNES_NEUTRES, meilleureStrategie } from '../src/engine/systems/saison/course-tours';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const tirage = (graine: number) => (cle: string) => new Flux(etatInitialFlux(graine, cle));

function partants(n: number, ecartPct: number): Partant[] {
  const strategie = meilleureStrategie(50, 1, 25, false);
  return Array.from({ length: n }, (_, i) => ({
    id: `p${String(i).padStart(2, '0')}`, base: i * ecartPct, strategie, fReel: 1, consignes: CONSIGNES_NEUTRES,
    depart: 12, depassement: 12, defense: 12, abandonTour: null,
  }));
}

describe('Phase 13b — qualifications', () => {
  it('vrai format : 22 voitures → Q1 élimine 6, Q2 en élimine 6, 10 en Q3 ; grille complète et sans doublon', () => {
    const q = qualifier(Array.from({ length: 22 }, (_, i) => ({ id: `p${i}`, rythme: -i * 0.2, regularite: 15 })), 0.05, tirage(1));
    expect(q.grille.length).toBe(22);
    expect(new Set(q.grille).size).toBe(22);
    // Écarts de rythme nets : les 10 plus rapides forment le haut de la grille.
    expect(q.grille.slice(0, 10).sort()).toEqual(Array.from({ length: 10 }, (_, i) => `p${i}`).sort());
  });
});

describe('Phase 13b — course sur la piste', () => {
  it('une voiture nettement plus rapide partie dernière remonte ; positions et abandons cohérents', () => {
    const ps = partants(10, 0.3);
    ps[9] = { ...ps[9]!, base: -1.5 };
    const grille = ps.map((p) => p.id);
    const e = courirSurPiste(grille, ps, 50, 90, { facilite: 1, airPerturbe: 0.2, perteVoieS: 20 }, 0, tirage(2));
    expect(e.ordre.indexOf('p09')).toBeLessThan(3);
    expect(e.voitures['p09']!.depassements).toBeGreaterThan(5);
  });
  it('un circuit difficile (Monaco) laisse moins dépasser qu’un circuit facile (Monza), à voitures égales', () => {
    const compter = (facilite: number) => {
      let n = 0;
      for (let g = 1; g <= 5; g++) {
        const ps = partants(12, 0).map((p, i) => ({ ...p, base: (11 - i) * 0.15 })); // grille à l'envers du rythme
        const e = courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { facilite, airPerturbe: 0.2, perteVoieS: 20 }, 0, tirage(g));
        n += Object.values(e.voitures).reduce((s, v) => s + v.depassements, 0);
      }
      return n;
    };
    expect(compter(PISTE.faciliteParDifficulte[4]!)).toBeLessThan(compter(PISTE.faciliteParDifficulte[0]!) / 2);
  });
  it('déterminisme : mêmes tirages, même course', () => {
    const ps = partants(8, 0.1);
    const a = courirSurPiste(ps.map((p) => p.id), ps, 40, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20 }, 0.3, tirage(7));
    const b = courirSurPiste(ps.map((p) => p.id), ps, 40, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20 }, 0.3, tirage(7));
    expect(a).toEqual(b);
  });
});

describe('Phase 13b — données des fiches et saison', () => {
  it('chaque circuit reçoit sa difficulté de dépassement et sa perte de voie des stands (Monaco difficile, Monza facile)', () => {
    const m = sc.creerMonde(1);
    const cs = Object.values(table(m, TABLES.circuits)) as unknown as Circuit[];
    expect(cs.every((c) => c.course && c.course.perteVoieS > 5)).toBe(true);
    expect(cs.find((c) => c.id === 'cir_monaco')!.course!.difficulteDepassement).toBe(5);
    expect(cs.find((c) => c.id === 'cir_monza')!.course!.difficulteDepassement).toBe(1);
  });
  it('une saison : chaque résultat porte sa place de grille ; la pole est unique', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 20);
    const gps = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine);
    expect(gps.length).toBeGreaterThan(0);
    for (const g of gps) {
      const places = g.resultats.map((r) => r.explication?.grille);
      expect(places.every((x) => typeof x === 'number')).toBe(true);
      expect(places.filter((x) => x === 1).length).toBe(1);
    }
  }, 120_000);
});

describe('Phase 13c-1 — neutralisations', () => {
  const circuitPiste = { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20, risque: 3 };
  const lancer = (type: 'sc' | 'vsc' | 'rouge', tours: number) => {
    const ps = partants(8, 0.4);
    const parId = new Map(ps.map((p) => [p.id, p]));
    const e = initialiserCourse(ps.map((p) => p.id), ps, 50, 90, tirage(4));
    e.debrisTour = null;
    for (let t = 0; t < 10; t++) avancerTour(e, parId, circuitPiste, 0, tirage(4));
    const avant = e.ordre.map((id) => e.voitures[id]!.temps);
    e.neutralisation = { type, toursRestants: tours };
    e.neutralisations.push({ type, tour: e.tour + 1, tours, cause: 'debris' });
    const dep = Object.values(e.voitures).reduce((a, v) => a + v.depassements, 0);
    for (let t = 0; t < tours; t++) avancerTour(e, parId, circuitPiste, 0, tirage(4));
    return { e, avant, apres: e.ordre.map((id) => e.voitures[id]!.temps), dep, dep2: Object.values(e.voitures).reduce((a, v) => a + v.depassements, 0) };
  };
  it('voiture de sécurité : le peloton se regroupe, aucun dépassement, puis la course reprend', () => {
    const { e, avant, apres, dep, dep2 } = lancer('sc', 4);
    expect(dep2).toBe(dep);
    expect(apres[apres.length - 1]! - apres[0]!).toBeLessThan((avant[avant.length - 1]! - avant[0]!) / 2);
    expect(e.neutralisation).toBeUndefined();
  });
  it('VSC : les écarts sont conservés (hors arrêts)', () => {
    const { avant, apres } = lancer('vsc', 1);
    expect(apres[1]! - apres[0]!).toBeCloseTo(avant[1]! - avant[0]!, 6);
  });
  it('nuit du 03/12 (bug) : le regroupement ne rend pas les tours de retard (un seul sous voiture de sécurité, aucun sous drapeau rouge)', () => {
    for (const [type, rendus] of [['sc', NEUTRALISATIONS.sc.toursRendus], ['rouge', NEUTRALISATIONS.rouge.toursRendus]] as const) {
      const ps = partants(8, 0.4);
      const parId = new Map(ps.map((p) => [p.id, p]));
      const e = initialiserCourse(ps.map((p) => p.id), ps, 50, 90, tirage(4));
      e.debrisTour = null;
      for (let t = 0; t < 10; t++) avancerTour(e, parId, circuitPiste, 0, tirage(4));
      const dernier = e.ordre[e.ordre.length - 1]!;
      e.voitures[dernier]!.temps = e.voitures[e.ordre[0]!]!.temps + 3.5 * 90; // trois tours et demi de retard
      e.neutralisation = { type, toursRestants: 2 };
      e.neutralisations.push({ type, tour: e.tour + 1, tours: 2, cause: 'debris' });
      for (let t = 0; t < 2; t++) avancerTour(e, parId, circuitPiste, 0, tirage(4));
      const retard = e.voitures[dernier]!.temps - e.voitures[e.ordre[0]!]!.temps;
      expect(Math.floor(retard / 90)).toBe(3 - rendus);
    }
  });
  it('drapeau rouge : pneus neufs pour tous', () => {
    const { e } = lancer('rouge', 2);
    for (const v of Object.values(e.voitures)) expect(v.tourRelais).toBeLessThanOrEqual(2);
  });
  it('un accident sur un circuit à risque déclenche souvent une neutralisation', () => {
    let n = 0;
    for (let g = 1; g <= 20; g++) {
      const ps = partants(10, 0.2).map((p, i) => (i === 5 ? { ...p, abandonTour: 20, abandonCause: 'incident' as const } : p));
      const e = courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { ...circuitPiste, risque: 5 }, 0, tirage(g));
      if (e.neutralisations.some((x) => x.cause === 'incident' && x.tour === 21)) n++;
    }
    const p = NEUTRALISATIONS.scAccidentBase + 4 * NEUTRALISATIONS.scAccidentParRisque;
    expect(n / 20).toBeGreaterThan((p + (1 - p) * NEUTRALISATIONS.vscAccident) * 0.6);
  });
});

describe('Phase 13c-2 — la pluie arrive pendant la course', () => {
  const pluieAu = (intelligence: number, g: number) => {
    const ps = partants(6, 0.1).map((p) => ({ ...p, intelligence }));
    const e = courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { facilite: 0.5, airPerturbe: 0.2, perteVoieS: 20, changementsMeteo: [20] }, 0, tirage(g));
    return e;
  };
  it('toutes les voitures passent à des pneus de pluie (intermédiaires ou pluie) peu après l’arrivée de la pluie', () => {
    const e = pluieAu(10, 1);
    // D-265 : une voiture peut sortir de la piste en slicks avant d'avoir changé (abandon, cause enregistrée) : elle est exclue.
    for (const v of Object.values(e.voitures)) if (!v.derniereSortie?.abandon) expect(v.composes.some((c) => c === 'pluie' || c === 'intermediaire')).toBe(true);
  });
  it('un pilote à forte intelligence de course réagit en moyenne plus tôt', () => {
    const tourPluie = (ia: number) => {
      let somme = 0, n = 0;
      for (let g = 1; g <= 10; g++) {
        const e = pluieAu(ia, g);
        for (const v of Object.values(e.voitures)) { const k = v.composes.findIndex((c) => c === 'pluie' || c === 'intermediaire'); somme += v.plan.slice(0, k).reduce((a, b) => a + b, 0); n++; }
      }
      return somme / n;
    };
    expect(tourPluie(18)).toBeLessThan(tourPluie(4));
    expect(tourPluie(4)).toBeLessThanOrEqual(20 + METEO.delaiMax);
  });
});

describe('Phase 13c-3 — fatigue', () => {
  it('aucune fatigue avant la mi-course ; elle grandit ensuite, moins pour un pilote en grande condition, plus sur un circuit exigeant', () => {
    const p = partants(1, 0)[0]!;
    const e = { tours: 60, exigencePhysique: 5 } as never;
    expect(fatigue(e, { ...p, condition: 12 }, 20)).toBe(0);
    expect(fatigue(e, { ...p, condition: 12 }, 60)).toBeGreaterThan(fatigue(e, { ...p, condition: 12 }, 45));
    expect(fatigue(e, { ...p, condition: 18 }, 60)).toBeLessThan(fatigue(e, { ...p, condition: 8 }, 60));
    expect(fatigue({ tours: 60, exigencePhysique: 2 } as never, p, 60)).toBe(0);
  });
});

describe('Phase 13d — décisions du stratège', () => {
  it('un stratège offensif tente l’undercut quand son pilote est bloqué ; sans style, aucune décision', () => {
    const compter = (style?: 'offensif') => {
      let n = 0;
      for (let g = 1; g <= 10; g++) {
        // Deux voitures presque égales, la plus rapide derrière (0,3 %), dépassement presque impossible : elle reste bloquée (lot 2 : suivre de près use plus les pneus).
        const ps = partants(2, 0).map((p, i) => ({ ...p, base: i === 0 ? 0.3 : 0, ecurie: `e${i}`, ...(style ? { style, lecture: 1 } : {}) }));
        const e = courirSurPiste(ps.map((p) => p.id), ps, 50, 90, { facilite: 0.05, airPerturbe: 0, perteVoieS: 20 }, 0, tirage(g));
        n += Object.values(e.voitures).reduce((a, v) => a + v.decisions, 0);
      }
      return n;
    };
    expect(compter()).toBe(0);
    expect(compter('offensif')).toBeGreaterThan(0);
  });
});

describe('D-203, lot 10 — humidité et pneus', () => {
  it('chaque pneu a sa plage : secs au sec, intermédiaires sur piste humide, pluie sur piste détrempée', async () => {
    const { meilleurPneu, humiditesCourse } = await import('../src/engine/systems/saison/course-piste');
    expect(meilleurPneu(0, 20)).toBe('moyen');
    expect(meilleurPneu(0.35, 20)).toBe('intermediaire');
    expect(meilleurPneu(0.9, 20)).toBe('pluie');
    const h = humiditesCourse([{ debut: 10, fin: 20, intensite: 0.9 }], 40);
    expect(h[9]).toBe(0);
    expect(h[19]!).toBeGreaterThan(0.8);
    expect(h[30]!).toBeLessThan(h[20]!);
  });
});
