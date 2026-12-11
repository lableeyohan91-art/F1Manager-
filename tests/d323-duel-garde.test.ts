/**
 * D-323 (audit v1.74, point 7) : un choix du panneau de duel est gardé pour la suite du même duel (même adversaire, duel ininterrompu),
 * jusqu'à un autre choix ou « auto » ; un choix donné pour un seul tour passe avant.
 */
import { describe, expect, it } from 'vitest';
import { choixDuelEnVigueur, type OrdreCourse } from '../src/engine';

const o = (tour: number, duelTour: OrdreCourse['duelTour']): OrdreCourse => ({ tour, pilote: 'p1', duelTour });

describe('D-323 — choix de duel gardé', () => {
  const ordres = [o(10, { plan: 'croisement', garder: true, adversaire: 'b' })];

  it('vaut pour les tours suivants du même duel, contre le même adversaire', () => {
    expect(choixDuelEnVigueur(ordres, 'p1', 'plan', 10, 'b', 3)).toBe('croisement');
    expect(choixDuelEnVigueur(ordres, 'p1', 'plan', 13, 'b', 6)).toBe('croisement');
    expect(choixDuelEnVigueur(ordres, 'p1', 'plan', 13, 'c', 6)).toBeUndefined(); // autre adversaire
    expect(choixDuelEnVigueur(ordres, 'p1', 'plan', 9, 'b', 3)).toBeUndefined(); // avant l'ordre
  });

  it('cesse quand le duel a été interrompu (compteur remis à zéro)', () => {
    // Duel repris au tour 12 : au tour 14, le compteur vaut au plus 2 (< 14 − 10 + 1).
    expect(choixDuelEnVigueur(ordres, 'p1', 'plan', 14, 'b', 2)).toBeUndefined();
  });

  it('un choix pour un seul tour passe avant ; « auto » rend la main ; un nouveau choix gardé remplace l’ancien', () => {
    const x = [...ordres, o(12, { plan: 'freinage' })];
    expect(choixDuelEnVigueur(x, 'p1', 'plan', 12, 'b', 5)).toBe('freinage');
    expect(choixDuelEnVigueur(x, 'p1', 'plan', 13, 'b', 6)).toBe('croisement');
    const y = [...ordres, o(12, { plan: 'auto', garder: true, adversaire: 'b' })];
    expect(choixDuelEnVigueur(y, 'p1', 'plan', 13, 'b', 6)).toBe('auto');
    const z = [...ordres, o(12, { plan: 'tout_donner', garder: true, adversaire: 'b' })];
    expect(choixDuelEnVigueur(z, 'p1', 'plan', 13, 'b', 6)).toBe('tout_donner');
  });

  it('les rôles sont séparés : une réponse gardée ne touche pas au plan', () => {
    const x = [o(10, { reponse: 'couvrir', garder: true, adversaire: 'c' })];
    expect(choixDuelEnVigueur(x, 'p1', 'reponse', 12, 'c', 5)).toBe('couvrir');
    expect(choixDuelEnVigueur(x, 'p1', 'plan', 12, 'c', 5)).toBeUndefined();
  });
});
