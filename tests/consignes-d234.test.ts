/**
 * D-234 — consignes de course : les nouvelles commandes ont un effet réel et les ordres sont validés (mêmes règles pour tous).
 */
import { describe, expect, it } from 'vitest';
import { motifConsigne, VALEURS_CONSIGNES } from '../src/engine/systems/saison/course-tours';
import { CONSIGNES, TACTIQUES } from '../src/engine/balance/course';

describe('D-234 — consignes de course', () => {
  it('valide les valeurs des nouvelles consignes', () => {
    expect(motifConsigne('batterie', 'deploiement')).toBeNull();
    expect(motifConsigne('batterie', 'recuperation')).toBeNull();
    expect(motifConsigne('duel', false)).toBeNull();
    expect(motifConsigne('attaque', 'forte')).toBeNull();
    expect(motifConsigne('defense', 'rythme')).toBeNull();
    expect(motifConsigne('defense', 'acharnee')).not.toBeNull();
    expect(motifConsigne('inconnue', 'x')).not.toBeNull();
    expect(Object.keys(VALEURS_CONSIGNES)).toEqual(expect.arrayContaining(['conduite', 'pneus', 'carburant', 'batterie', 'duel', 'attaque', 'defense']));
  });
  it('chaque option a un effet (aucune n’est décorative)', () => {
    expect(CONSIGNES.batterie.deploiement.rythme).toBeLessThan(0);
    expect(CONSIGNES.batterie.recuperation.rythme).toBeGreaterThan(0);
    expect(CONSIGNES.batterie.recuperation.energie).toBeLessThan(0);
    for (const k of ['forte', 'basse'] as const) expect(TACTIQUES.attaque[k].bonus).not.toBe(0);
    for (const k of ['toujours', 'rythme'] as const) expect(TACTIQUES.defense[k].bonus).not.toBe(0);
    expect(TACTIQUES.defense.toujours.perteS).toBeGreaterThan(0);
  });
});
