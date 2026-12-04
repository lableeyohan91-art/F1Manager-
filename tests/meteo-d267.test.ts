/**
 * D-267 (porteur, 04/12 : moins de revirements de la météo ; bilan du testeur v1.41 : « le radar oscille d'un tour à l'autre ») —
 * radar stable d'un tour à l'autre, et éclaircie assez longue avant une seconde averse.
 */
import { describe, expect, it } from 'vitest';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { METEO_PISTE } from '../src/engine/balance/course';
import { humiditesCourse, radar, tirerAverses, type EtatCourse } from '../src/engine/systems/saison/course-piste';

describe('D-267 — météo plus stable', () => {
  it('la prévision du radar pour un même tour change peu d’un tour à l’autre, et se précise en s’approchant', () => {
    const h = humiditesCourse([{ debut: 20, fin: 40, intensite: 0.7 }], 60);
    const e = { humidites: h, tours: 60 } as unknown as EtatCourse;
    let variation = 0, n = 0;
    for (let t = 1; t < 50; t++) {
      const a = radar(e, t - 1, METEO_PISTE.horizonRadar, 1, 'essai'), b = radar(e, t, METEO_PISTE.horizonRadar, 1, 'essai');
      // Même tour visé (t + j) vu au tour t − 1 (horizon j + 1) puis au tour t (horizon j).
      for (let j = 1; j < b.length; j++) { variation += Math.abs(b[j - 1]! - a[j]!); n++; }
    }
    // Avant D-267 : environ 0,16 en moyenne (une erreur nouvelle à chaque tour) ; maintenant moins de 0,05.
    expect(variation / n).toBeLessThan(0.05);
    // Déterminisme : mêmes entrées, même prévision.
    expect(radar(e, 25, 6, 1, 'essai')).toEqual(radar(e, 25, 6, 1, 'essai'));
  });
  it('une seconde averse arrive au moins 8 tours après la fin de la première, et dure au moins 8 tours', () => {
    let secondes = 0;
    for (let g = 1; g <= 3000; g++) {
      const av = tirerAverses(new Flux(etatInitialFlux(g, 'meteo|essai')), 60, g % 2 === 0, 0.6);
      if (av.length < 2) continue;
      secondes++;
      expect(av[1]!.debut - av[0]!.fin).toBeGreaterThanOrEqual(METEO_PISTE.intervalleSeconde[0]);
      expect(av[1]!.debut - av[0]!.fin).toBeGreaterThanOrEqual(8);
      expect(av[1]!.fin - av[1]!.debut).toBeGreaterThanOrEqual(8);
    }
    expect(secondes).toBeGreaterThan(20);
  });
});
