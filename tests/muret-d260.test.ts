import { describe, expect, it } from 'vitest';
import { MURET, STRATEGE } from '../src/engine/balance/course';

/** D-260 (A2) : la réactivité du muret et la lecture des neutralisations suivent la compétence du directeur sportif, bornées. */
describe('D-260 : muret selon la compétence', () => {
  const reaction = (c: number) => Math.min(MURET.reactionMax, Math.max(MURET.reactionMin, MURET.reactionBase + MURET.reactionParPoint * (c - STRATEGE.reference)));
  it('un directeur sportif plus compétent réagit plus souvent, sans jamais être parfait', () => {
    expect(reaction(18)).toBeGreaterThan(reaction(8));
    expect(reaction(20)).toBeLessThan(1);
    expect(reaction(0)).toBeGreaterThanOrEqual(MURET.reactionMin);
  });
  it("l'assistance en duel a un coût par tour au contact", () => {
    expect(MURET.veilleDuel).toBeGreaterThan(0);
  });
});
