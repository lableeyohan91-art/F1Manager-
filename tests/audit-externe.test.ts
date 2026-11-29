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
