/**
 * D-287 — coups précoces : hors du pic du mercato, l'IA peut lancer (rarement) une offre à un pilote d'exception pour la saison
 * suivante. Le test mesure sur quelques saisons : il y en a, toutes visent la saison suivante, et aucune n'est lancée avant la
 * semaine COUPS_PRECOCES.semaineMin.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { COUPS_PRECOCES, FENETRE } from '../src/engine/balance/marche';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
type O = { ecurie: string; personne: string; debut: number; annee: number; semaine: number };

describe('D-287 — coups précoces de l’IA hors du pic', () => {
  it('quelques offres IA avant le pic, pour la saison suivante, jamais avant la semaine minimale', () => {
    const precoces: O[] = [];
    for (const g of [3, 11]) {
      const m = sc.creerMonde(g), moteur = sc.creerMoteur();
      const vues = new Set<string>();
      for (let k = 0; k < 52 * 3; k++) {
        moteur.avancerUneSemaine(m);
        for (const [id, o] of Object.entries(table(m, TABLES.offres) as unknown as Record<string, O>)) {
          if (vues.has(id)) continue;
          vues.add(id);
          if (o.semaine < FENETRE.debut && o.annee === m.date.annee) precoces.push(o);
        }
      }
    }
    expect(precoces.length).toBeGreaterThan(0);
    for (const o of precoces) {
      expect(o.debut).toBe(o.annee + 1);
      expect(o.semaine).toBeGreaterThanOrEqual(COUPS_PRECOCES.semaineMin);
    }
  }, 600_000);
});
