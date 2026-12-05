/**
 * D-278 (lot 1) — duels en face-à-face : plan de l'attaquant contre réponse du défenseur, à l'aveugle ; consignes « planDuel » et
 * « reponseDuel » (même commande pour le joueur et l'IA) ; relevé des tours de duel.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, type GrandPrix } from '../src/engine';
import { effetFaceAFace } from '../src/engine/systems/saison/course-piste';
import { motifConsigne } from '../src/engine/systems/saison/course-tours';
import { DUEL2 } from '../src/engine/balance/course';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-278 — face-à-face', () => {
  it('chaque plan bat certaines réponses et perd contre d’autres', () => {
    expect(effetFaceAFace('freinage', 'couvrir')).toBeLessThan(0);
    expect(effetFaceAFace('freinage', 'rythme')).toBeGreaterThan(0);
    expect(effetFaceAFace('croisement', 'couvrir')).toBeGreaterThan(0);
    expect(effetFaceAFace('croisement', 'sortie')).toBeLessThan(0);
    expect(effetFaceAFace('pression', 'couvrir')).toBe(0);
    // Aucune réponse ne bat tous les plans d'attaque ; aucun plan ne bat toutes les réponses.
    for (const rep of ['couvrir', 'sortie', 'rythme', 'batterie'] as const)
      expect((['freinage', 'croisement', 'tout_donner'] as const).some((p) => effetFaceAFace(p, rep) > 0)).toBe(true);
    for (const p of ['freinage', 'croisement'] as const)
      expect((['couvrir', 'sortie', 'rythme', 'batterie'] as const).some((r) => effetFaceAFace(p, r) <= 0)).toBe(true);
    expect(DUEL2.actif).toBe(1);
  });

  it('les consignes de duel sont validées (auto compris)', () => {
    expect(motifConsigne('planDuel', 'croisement')).toBeNull();
    expect(motifConsigne('planDuel', 'auto')).toBeNull();
    expect(motifConsigne('reponseDuel', 'batterie')).toBeNull();
    expect(motifConsigne('planDuel', 'couvrir')).not.toBeNull();
    expect(motifConsigne('reponseDuel', 'n_importe_quoi')).not.toBeNull();
  });

  it('une course jouée contient des tours de duel, et la même graine rejoue le même duel', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    let gp: GrandPrix | undefined;
    for (let s = 0; s < 60 && !gp; s++) {
      gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0];
      if (!gp || !apercuGrandPrix(m, gp.id, 0)) { gp = undefined; mo.avancer(m, 1); }
    }
    expect(gp).toBeDefined();
    const tours = apercuGrandPrix(m, gp!.id, 0)!.tours;
    const a = apercuGrandPrix(m, gp!.id, tours)!, b = apercuGrandPrix(m, gp!.id, tours)!;
    const st = (a.etat as { statsDuels?: Record<string, { n: number; passe: number }> }).statsDuels ?? {};
    const n = Object.values(st).reduce((x, y) => x + y.n, 0);
    expect(n).toBeGreaterThan(0);
    for (const x of Object.values(st)) expect(x.passe).toBeLessThanOrEqual(x.n);
    expect(JSON.stringify((b.etat as { statsDuels?: unknown }).statsDuels)).toBe(JSON.stringify(st));
  }, 300_000);
});
