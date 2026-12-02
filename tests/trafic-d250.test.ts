/**
 * D-250 — informations de trafic du joueur en qualifications : lecture seule, même calcul de gêne que le stratège.
 */
import { describe, expect, it } from 'vitest';
import { apercuQualifications, creerScenarioGrille2026, previsionTrafic, table, TABLES, type GrandPrix } from '../src/engine';
import { AFFICHAGE_TRAFIC, QUALIF_CHRONO } from '../src/engine/balance/course';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-250 — prévision de trafic en qualifications', () => {
  const m = sc.creerMonde(5), mo = sc.creerMoteur();
  mo.avancer(m, 14);
  const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
  const t = 300;
  const a = apercuQualifications(m, gp.id, t)!;
  const pilote = a.pilotes[0]!;
  const D = QUALIF_CHRONO.dureesMin[0]! * 60;
  const departs = [{ departS: 310, tours: 1 }, { departS: 600, tours: 2 }, { departS: D - 10, tours: 2 }];

  it('ne change rien au déroulement (lecture seule) et donne toujours la même réponse', () => {
    const avant = JSON.stringify(apercuQualifications(m, gp.id, 1e9)!.resultat.grille);
    const p1 = previsionTrafic(m, gp.id, t, pilote, departs)!, p2 = previsionTrafic(m, gp.id, t, pilote, departs)!;
    expect(p1).toEqual(p2);
    expect(JSON.stringify(apercuQualifications(m, gp.id, 1e9)!.resultat.grille)).toBe(avant);
  });

  it('affluence sur toute la séance, sorties annoncées des autres seulement, dans l’horizon', () => {
    const p = previsionTrafic(m, gp.id, t, pilote, departs)!;
    expect(p.seance).toBe(0);
    expect(p.affluence).toHaveLength(Math.ceil(D / AFFICHAGE_TRAFIC.pasAffluenceS));
    expect(p.affluence.some((x) => x.enPiste > 0)).toBe(true);
    for (const x of p.sortiesAVenir) {
      expect(x.pilote).not.toBe(pilote);
      expect(x.departS).toBeGreaterThan(t);
      expect(x.departS).toBeLessThanOrEqual(t + AFFICHAGE_TRAFIC.horizonAnnonceMin * 60);
    }
  });

  it('gêne : positive ou nulle, infinie quand les tours ne tiennent pas avant le damier', () => {
    const p = previsionTrafic(m, gp.id, t, pilote, departs)!;
    expect(p.genes[0]).toBeGreaterThanOrEqual(0);
    expect(p.genes[1]).toBeGreaterThanOrEqual(0);
    expect(p.genes[2]).toBe(Infinity);
  });
});
