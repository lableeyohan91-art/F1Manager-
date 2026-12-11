/**
 * D-320 (audit v1.74, points 2 et 5) — la carte « Recommandée par le stratège » dit pourquoi il la préfère quand elle n'est pas la plus
 * rapide affichée ; estimation des éléments mécaniques hors quota d'ici la fin de saison (alerte du joueur).
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, strategiesProposees, table, TABLES, type Ecurie, type GrandPrix } from '../src/engine';
import { MECANIQUE } from '../src/engine/balance/monoplaces';
import { besoinMecaFinSaison } from '../src/engine/systems/monoplaces/mecanique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-320 : raison de la recommandation du stratège', () => {
  it('une carte recommandée plus lente que la meilleure porte une raison, la plus rapide n’en porte pas', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    let avecEcart = 0, avecRaison = 0;
    for (let k = 0; k < 6; k++) {
      const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.saison - b.saison || a.manche - b.manche)[0]!;
      const a = apercuGrandPrix(m, gp.id, 0);
      if (a && !a.pluie) for (const p of a.partants) {
        const rec = strategiesProposees(a, p.id)[0];
        if (!rec || p.strategieImposee) continue;
        if (rec.ecartS <= 0.05) expect(rec.raison).toBeUndefined();
        else { avecEcart++; if (rec.raison) avecRaison++; }
      }
      while (!gp.termine) mo.avancerUneSemaine(m);
    }
    expect(avecEcart).toBeGreaterThan(0);
    expect(avecRaison / avecEcart).toBeGreaterThan(0.8);
  });
});

describe('D-320 : éléments hors quota d’ici la fin de saison', () => {
  it('rien sans Grand Prix restant ; en début de saison, coût = éléments au-delà du quota × prix', () => {
    const m = sc.creerMonde(2);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    expect(besoinMecaFinSaison(m, e, 0)).toEqual({ elements: 0, coutMEUR: 0 });
    const b = besoinMecaFinSaison(m, e, 24);
    // Un élément neuf fait 0,8 × vieGP Grands Prix avant d'être changé : 24 GP demandent ceil(24 / vieGP / 0,8) éléments par voiture.
    let attendu = 0;
    for (const t of ['moteur', 'electrique', 'boite'] as const) {
      const d = MECANIQUE.types[t];
      const total = 1 + Math.max(0, Math.ceil((24 / d.vieGP - (1 - MECANIQUE.seuilRisque)) / (1 - MECANIQUE.seuilRisque) - 1e-9));
      attendu += 2 * Math.max(0, total - d.quota) * d.prixMEUR;
    }
    expect(b.coutMEUR).toBeCloseTo(attendu, 1);
    expect(b.coutMEUR).toBeGreaterThan(0);
  });
});
