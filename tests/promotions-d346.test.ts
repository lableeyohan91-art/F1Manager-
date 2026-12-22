/**
 * D-346 (porteur 21/12, « Ajouter C2 ») : un ingénieur de piste ne devient directeur sportif qu'avec un leadership d'au moins 14 et
 * 40 ans au moins. Fixe les valeurs décidées (le test D-341 suit les constantes, quelles qu'elles soient).
 */
import { describe, expect, it } from 'vitest';
import { CARRIERE_INGENIEUR_PISTE } from '../src/engine/balance/ingenieurs';

describe('D-346 — exigences de promotion', () => {
  it('leadership ≥ 14 et 40 ans au moins', () => {
    expect(CARRIERE_INGENIEUR_PISTE.leadershipMin).toBe(14);
    expect(CARRIERE_INGENIEUR_PISTE.ageMin).toBe(40);
  });
});
