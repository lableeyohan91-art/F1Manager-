/**
 * D-318 (audit v1.74, point 4) — le conseil de recherche montré au joueur est la règle de l'IA : plus de recherche quand une réforme
 * entre en vigueur la saison suivante, pièces les plus touchées en tête.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Ecurie, type Reglement } from '../src/engine';
import { PIECES } from '../src/engine/balance/monoplaces';
import { rechercheConseillee } from '../src/engine/systems/monoplaces/conception';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-318 — conseil de recherche', () => {
  it('une réforme annoncée pour la saison suivante augmente le conseil et désigne les pièces touchées', () => {
    const m = sc.creerMonde(2);
    sc.creerMoteur().avancer(m, 2);
    const e = Object.values(table(m, TABLES.ecuries))[3] as unknown as Ecurie;
    const sans = rechercheConseillee(m, e.id);
    const r = (Object.values(table(m, TABLES.reglements)) as unknown as Reglement[]).find((x) => x.statut !== 'en_vigueur' && x.statut !== 'termine') ?? (Object.values(table(m, TABLES.reglements)) as unknown as Reglement[])[0]!;
    const avant = { statut: r.statut, debut: r.debut };
    r.statut = 'annonce' as Reglement['statut']; r.debut = m.date.annee + 1;
    if (!Object.keys(r.intensites ?? {}).length) r.intensites = { aero_avant: 1 } as Reglement['intensites'];
    const avec = rechercheConseillee(m, e.id);
    expect(avec.reforme?.id).toBe(r.id);
    expect(avec.horizon).toBe(r.id);
    expect(avec.parPole).toBeGreaterThanOrEqual(sans.parPole);
    const touche = (t: keyof typeof PIECES) => PIECES[t].domaines.reduce((a, d) => a + (r.intensites[d] ?? 0), 0);
    for (let i = 1; i < avec.pieces.length; i++) expect(touche(avec.pieces[i - 1]!)).toBeGreaterThanOrEqual(touche(avec.pieces[i]!));
    Object.assign(r, avant);
  }, 120_000);
});
