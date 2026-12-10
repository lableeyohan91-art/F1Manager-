import { describe, expect, it } from 'vitest';
import { partUtileRecuperation } from '../src/engine/systems/saison/course-piste';
import { RESSOURCES } from '../src/engine/balance/course';

// D-304 : « Récupération légère » ne coûte rien quand la batterie est pleine.
const partant = (batterie: string) => ({ consignes: { batterie } }) as unknown as Parameters<typeof partUtileRecuperation>[1];

describe('D-304 : récupération et batterie pleine', () => {
  it('batterie pleine : aucun coût de rythme', () => {
    expect(partUtileRecuperation(RESSOURCES.reserveBatterie, partant('conservatrice'))).toBe(0);
    expect(partUtileRecuperation(RESSOURCES.reserveBatterie, partant('recuperation'))).toBe(0);
  });
  it('batterie vide : coût entier', () => {
    expect(partUtileRecuperation(0, partant('conservatrice'))).toBe(1);
    expect(partUtileRecuperation(0, partant('recuperation'))).toBe(1);
  });
  it('presque pleine : coût au prorata, croissant quand la réserve baisse', () => {
    const a = partUtileRecuperation(RESSOURCES.reserveBatterie - 0.7, partant('conservatrice'));
    const b = partUtileRecuperation(RESSOURCES.reserveBatterie - 0.9, partant('conservatrice'));
    expect(a).toBeGreaterThan(0); expect(a).toBeLessThan(1); expect(b).toBeGreaterThan(a);
  });
});
