/** Lot 4 (22/12) : prévision du radar en mots, même échelle que l'état de la piste. */
import { describe, expect, it } from 'vitest';
import { motHumidite, radarEnMots } from '../src/engine';
import { METEO_PISTE } from '../src/engine/balance/course';

describe('Radar en mots', () => {
  it('donne le premier tour où l’état prévu change, ou rien si stable', () => {
    const sec = 0, mouille = (METEO_PISTE.seuilMouille + METEO_PISTE.seuilDetrempe) / 2;
    expect(motHumidite(mouille)).toBe('mouillée');
    expect(radarEnMots(sec, [sec, sec, mouille, mouille], 10)).toEqual({ mot: 'mouillée', dans: 3, auTour: 13 });
    expect(radarEnMots(sec, [sec, sec, sec], 10)).toBeNull();
    expect(radarEnMots(mouille, [sec], 4)).toEqual({ mot: 'sèche', dans: 1, auTour: 5 });
    // Piste sèche annoncée « humide » : rien (aucun effet sur les pneus).
    const humide = (METEO_PISTE.seuilHumide + METEO_PISTE.seuilMouille) / 2;
    expect(radarEnMots(sec, [humide, humide, humide], 10)).toBeNull();
    // Un seul tour prévu différent, isolé (bruit du radar) : rien d'annoncé.
    expect(radarEnMots(sec, [mouille, sec, sec, sec], 10)).toBeNull();
  });
});
