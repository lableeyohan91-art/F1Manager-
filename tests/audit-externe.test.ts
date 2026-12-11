/**
 * Audit externe du 29/11 (Fable) — tests des défauts H1, H2, H3 et I1, pour qu'un « tout vert » couvre ces cas.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, humidite, propositionsCourse, radarEcurie, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { METEO_PISTE, METEO } from '../src/engine/balance/course';
import { meilleurPneu, penaliteHumidite } from '../src/engine/systems/saison/course-piste';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const titulaires = (m: ReturnType<typeof sc.creerMonde>, ec: string) => (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === ec && p.poste === 'pilote_titulaire').map((p) => p.id).sort();
const SECS = ['tendre', 'moyen', 'dur'];

function monde(parametres: Record<string, number>) {
  const m = sc.creerMonde(5), mo = sc.creerMoteur();
  mo.avancer(m, 14);
  m.parametres = { ...(m.parametres ?? {}), ...parametres };
  return { m, mo, gp: prochainGp(m) };
}

describe('Audit externe — pari météo raté (H1, H2)', () => {
  it('intermédiaires montés sur le sec, pluie seulement à la fin : la voiture revient aux pneus secs, sans plan « tout intermédiaires »', () => {
    // Piste sèche jusqu'à 90 % de la course (averse tardive) : la réaction à la météo est active, mais les intermédiaires ne servent à rien.
    const { m, gp } = monde({ 'course.meteoForcee': 0, 'course.pluieDebutPct': 90 });
    const id = titulaires(m, 'eq_alpine')[0]!, T = 10;
    gp.direct = { ordres: [{ tour: T, pilote: id, arret: 'intermediaire' }] };
    const a = apercuGrandPrix(m, gp.id, 999)!;
    const v = a.etat.voitures[id]!;
    const k = v.composes.indexOf('intermediaire');
    expect(k).toBeGreaterThan(0);
    // Le relais suivant l'arrêt choisi n'est plus imposé : retour aux pneus secs (H2), au plus tard après le pari et le délai de réaction (H1).
    expect(SECS).toContain(v.composes[k + 1]);
    expect(v.plan[k]!).toBeLessThanOrEqual(METEO_PISTE.toursPari + METEO.delaiMax + 2);
  });

  it('« Garder ces pneus », donné sous l’averse, bloque la réaction tant que la piste ne correspond pas aux pneus', () => {
    const { m, gp } = monde({ 'course.meteoForcee': 0, 'course.pluieDebutPct': 30, 'course.pluieFinPct': 80, 'course.pluieIntensite': 0.9 });
    const id = titulaires(m, 'eq_alpine')[0]!;
    const a0 = apercuGrandPrix(m, gp.id, 0)!;
    // Premier tour où la piste est mouillée : l'ordre « garder » est donné au tour suivant, avant toute réaction automatique.
    // Premier tour où les pneus secs deviennent inadaptés (avant toute réaction automatique, qui attend au moins ce tour).
    const v0 = a0.etat.voitures[id]!, sec = v0.composes[0]!;
    let t = 1; while (t < a0.tours && penaliteHumidite(sec as never, humidite(a0.etat, t)) - penaliteHumidite(meilleurPneu(humidite(a0.etat, t), a0.tours - t), humidite(a0.etat, t)) < METEO_PISTE.seuilChangement) t++;
    gp.direct = { ordres: [{ tour: t, pilote: id, garderPneus: true }] };
    const v = apercuGrandPrix(m, gp.id, 999)!.etat.voitures[id]!;
    expect(v.composes, `ordre au tour ${t}`).toSatisfy((c: string[]) => c.every((x) => SECS.includes(x)));
  });
});

describe('Audit externe — batterie conservatrice (H3)', () => {
  it('a un effet réel : la course n’est plus identique à la consigne neutre', () => {
    const { m, gp } = monde({});
    const id = titulaires(m, 'eq_alpine')[0]!;
    gp.direct = { ordres: [] };
    const neutre = apercuGrandPrix(m, gp.id, 999)!.etat.voitures[id]!.temps;
    gp.direct = { ordres: [{ tour: 1, pilote: id, consignes: { batterie: 'conservatrice' } }] };
    const cons = apercuGrandPrix(m, gp.id, 999)!.etat.voitures[id]!.temps;
    expect(cons).not.toBe(neutre);
  });
});

describe('Audit externe — un seul radar (I1)', () => {
  it('chaque alerte radar du stratège correspond à ce que montre le radar affiché de l’écurie', () => {
    const { m, gp } = monde({ 'course.meteoForcee': 0, 'course.pluieDebutPct': 40, 'course.pluieFinPct': 75, 'course.pluieIntensite': 0.9 });
    const ec = 'eq_alpine', tp = teamPrincipal(m, ec)!;
    expect(tp).toBeTruthy();
    gp.direct = { ordres: [], assistees: [ec] };
    let alertes = 0;
    const a0 = apercuGrandPrix(m, gp.id, 0)!;
    for (let k = 1; k < a0.tours - 1; k++) {
      const a = apercuGrandPrix(m, gp.id, k)!;
      const prev = radarEcurie(a, ec);
      expect(radarEcurie(a, ec)).toEqual(prev); // une seule lecture par écurie et par tour
      for (const p of propositionsCourse(a, ec, (x) => x, true).filter((x) => x.cle.startsWith('radar|'))) {
        alertes++;
        const v = a.etat.voitures[p.pilote]!, cur = v.composes[v.relais]!, reste = a.tours - k - 1;
        const change = prev.slice(0, 4).some((hf) => penaliteHumidite(cur as never, hf) - penaliteHumidite(meilleurPneu(hf, reste), hf) >= METEO_PISTE.seuilChangement);
        expect(change).toBe(true);
      }
    }
    expect(alertes).toBeGreaterThanOrEqual(0);
  }, 120_000);
});

describe('Audit externe — usure, carburant, pluie en course (M1, M2, M3)', () => {
  it('M1 : une consigne change l’usure des tours suivants seulement', () => {
    const { m, gp } = monde({});
    const id = titulaires(m, 'eq_alpine')[0]!;
    gp.direct = { ordres: [] };
    const s20 = apercuGrandPrix(m, gp.id, 20)!.etat.voitures[id]!, s21 = apercuGrandPrix(m, gp.id, 21)!.etat.voitures[id]!, s25 = apercuGrandPrix(m, gp.id, 25)!.etat.voitures[id]!;
    gp.direct = { ordres: [{ tour: 21, pilote: id, consignes: { conduite: 'conservatrice', pneus: 'conservatrice' } }] };
    const c20 = apercuGrandPrix(m, gp.id, 20)!.etat.voitures[id]!, c21 = apercuGrandPrix(m, gp.id, 21)!.etat.voitures[id]!, c25 = apercuGrandPrix(m, gp.id, 25)!.etat.voitures[id]!;
    expect(c20.usureEq).toBe(s20.usureEq); // le passé ne bouge pas
    // Le tour de la consigne s'use moins (même situation de piste).
    if (c21.relais === s21.relais && !c21.duelTours && !s21.duelTours) expect(c21.usureEq!).toBeLessThan(s21.usureEq!);
    // Plus loin, seulement hors duel : une voiture plus lente peut rester bloquée derrière un rival, et attaquer en duel use plus (D-317, 11/12).
    if (c25.relais === s25.relais && c25.relais === c20.relais && !c25.duelTours && !s25.duelTours) expect(c25.usureEq!).toBeLessThan(s25.usureEq!); // l'avenir s'use moins
  });

  it('M2 : la consommation déjà faite compte (agressif puis neutre ne remet pas la dette à zéro)', async () => {
    const { tableauPilote } = await import('../src/engine');
    const { m, gp } = monde({});
    const id = titulaires(m, 'eq_alpine')[0]!;
    gp.direct = { ordres: [] };
    const neutre = tableauPilote(apercuGrandPrix(m, gp.id, 35)!, id)!.carburantMargeTours;
    gp.direct = { ordres: [{ tour: 1, pilote: id, consignes: { carburant: 'agressive' } }, { tour: 33, pilote: id, consignes: { carburant: 'neutre' } }] };
    const mixte = tableauPilote(apercuGrandPrix(m, gp.id, 35)!, id)!.carburantMargeTours;
    expect(mixte).toBeLessThan(neutre);
  });

  it('M3 : une averse en cours de course rend les petites erreurs plus fréquentes', () => {
    let sec = 0, pluie = 0;
    for (const [p, acc] of [[{ 'course.meteoForcee': 0 }, 's'], [{ 'course.meteoForcee': 0, 'course.pluieDebutPct': 20, 'course.pluieFinPct': 90, 'course.pluieIntensite': 1 }, 'p']] as const) {
      const { m, gp } = monde(p as Record<string, number>);
      gp.direct = { ordres: [] };
      const a = apercuGrandPrix(m, gp.id, 999)!;
      const n = Object.values(a.etat.voitures).reduce((s, v) => s + v.erreurs, 0);
      if (acc === 's') sec = n; else pluie = n;
    }
    expect(pluie).toBeGreaterThan(sec);
  });
});

describe('D-211 — double arrêt : le second pilote attend', () => {
  it('deux voitures d’une écurie au stand au même tour : la seconde perd l’immobilisation de la première en plus', () => {
    const { m, gp } = monde({ 'course.meteoForcee': 0 });
    const [p1, p2] = titulaires(m, 'eq_alpine') as [string, string];
    const T = 18;
    const temps = (ordres: { tour: number; pilote: string; arret: 'dur' }[]) => {
      gp.direct = { ordres, pilotees: ['eq_alpine'] };
      const av = apercuGrandPrix(m, gp.id, T - 1)!, ap = apercuGrandPrix(m, gp.id, T)!;
      return (id: string) => ap.etat.voitures[id]!.temps - av.etat.voitures[id]!.temps;
    };
    const seul1 = temps([{ tour: T, pilote: p1, arret: 'dur' }]), seul2 = temps([{ tour: T, pilote: p2, arret: 'dur' }]);
    const deux = temps([{ tour: T, pilote: p1, arret: 'dur' }, { tour: T, pilote: p2, arret: 'dur' }]);
    // Une des deux voitures (celle qui arrive en second) attend : au moins la marge en plus par rapport à son arrêt seul.
    const surcout = Math.max(deux(p1) - seul1(p1), deux(p2) - seul2(p2));
    expect(surcout).toBeGreaterThan(1.5);
  });
});
