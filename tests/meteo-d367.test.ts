/**
 * D-367 (porteur, 25/12 : « go pour la pénalité et l'IA corrigée ») : intermédiaires et pneus pluie bien plus lents sur le sec (comparaison
 * aux vraies courses), radar qui n'invente plus de pluie sur une piste sèche, pneu de l'arrêt prévu adapté à la piste.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, humidite, table, TABLES, type GrandPrix } from '../src/engine';
import { meilleurPneu, penaliteHumidite, radar } from '../src/engine/systems/saison/course-piste';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const PLUIE = ['intermediaire', 'pluie'];

describe('D-367 — pneus de pluie sur le sec', () => {
  it('perte proche du réel : 12 % du tour sur piste sèche, 5 à 7 % presque sèche ; pneus pluie toujours plus lents que les intermédiaires sur le sec', () => {
    expect(penaliteHumidite('intermediaire', 0)).toBeCloseTo(12, 5);
    const presque = penaliteHumidite('intermediaire', 0.1);
    expect(presque).toBeGreaterThan(5); expect(presque).toBeLessThan(7);
    for (let h = 0; h <= 0.25; h += 0.01) expect(penaliteHumidite('pluie', h)).toBeGreaterThan(penaliteHumidite('intermediaire', h));
    expect(meilleurPneu(0, 30)).not.toBe('intermediaire');
    expect(meilleurPneu(0.9, 30)).toBe('pluie');
  });

  it('radar sur une course sèche : aucune pluie annoncée', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    m.parametres = { ...(m.parametres ?? {}), 'course.meteoForcee': 0 };
    const a = apercuGrandPrix(m, prochainGp(m).id, 10)!;
    for (let t = 1; t < a.tours - 6; t += 5) for (const x of radar(a.etat, t, 6, 1.5, 'eq_alpine')) expect(x).toBe(0);
  });

  it('course partie sous la pluie qui sèche : à l’arrivée, aucune voiture de l’IA ne roule en pneus de pluie sur piste sèche depuis 8 tours', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    m.parametres = { ...(m.parametres ?? {}), 'course.meteoForcee': 1, 'course.pluieDebutPct': 30, 'course.pluieIntensite': 0.7 };
    const gp = prochainGp(m), a = apercuGrandPrix(m, gp.id, 999)!, T = a.tours;
    expect(humidite(a.etat, T - 8)).toBeLessThan(0.15);
    // Voitures encore en pneus de pluie 8 tours avant l'arrivée et à l'arrivée (piste sèche) : il n'y en a plus.
    const avant = apercuGrandPrix(m, gp.id, T - 8)!;
    const coinces = Object.entries(a.etat.voitures).filter(([id, v]) => v.enCourse && PLUIE.includes(v.composes[v.relais]!) && PLUIE.includes(avant.etat.voitures[id]!.composes[avant.etat.voitures[id]!.relais]!));
    expect(coinces.map(([id]) => id)).toEqual([]);
  }, 300_000);
});
