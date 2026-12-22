/**
 * Rapport de joueur externe (29/11) — un budget de développement plus haut ne doit pas donner MOINS de pièces ni une voiture moins bonne
 * (avant : réserve et recherche calculées sur le budget fixé, même au-delà de la place sous le plafond).
 */
import { describe, expect, it } from 'vitest';
import { budgetDeveloppementUtile, creerScenarioGrille2026, teamPrincipal, type Evenement } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const EC = 'eq_alpine';

/** Trois saisons d'Alpyne avec un budget de développement imposé chaque mois de janvier ; pièces terminées comptées au fil des semaines. */
function saisons(montant: number) {
  const m = sc.creerMonde(1), mo = sc.creerMoteur();
  const vues = new Set<string>();
  let utile = 0;
  for (let an = 0; an < 3; an++) {
    mo.avancer(m, 1);
    const tp = teamPrincipal(m, EC)!;
    expect(mo.commandes.executer(m, { type: 'budget.developpement', auteur: tp.id, source: 'exterieur', parametres: { ecurie: EC, montant } }).ok).toBe(true);
    utile = budgetDeveloppementUtile(m, EC);
    for (let k = 0; k < 51; k += 4) {
      mo.avancer(m, Math.min(4, 51 - k));
      for (const ev of Object.values(m.evenements) as Evenement[]) // D-242 : la recherche prend des emplacements : on compte les projets menés à bien (conception et recherche).
      if ((ev.type === 'conception.terminee' || ev.type === 'recherche.terminee') && ev.acteurs.some((x) => x.id === EC)) vues.add(ev.id);
    }
  }
  return { utile, pieces: vues.size };
}

describe('Rapport de joueur externe — budget de développement', () => {
  it('le budget utilisable ne dépasse jamais le budget fixé, et un budget plus haut ne donne pas moins de pièces', () => {
    const bas = saisons(110), haut = saisons(185);
    expect(bas.utile).toBeLessThanOrEqual(110 + 1e-9);
    expect(haut.utile).toBeLessThanOrEqual(185 + 1e-9);
    // Les deux budgets dépassent la place sous le plafond : le budget utilisable est le même, aux frais fixes près, qui divergent un peu
    // d'une partie à l'autre (embauches, recruteurs D-249) : tolérance 0,5 M€.
    expect(haut.utile).toBeGreaterThanOrEqual(bas.utile - 0.5);
    // 10/12 (D-302) : les deux budgets donnent le même budget utilisable, donc le nombre de pièces ne diffère que par le hasard des deux
    // parties (mesuré, graines 1 à 3 : avant 87/89, 81/81, 85/85 ; après 93/91, 79/79, 84/84). Tolérance de 3 pièces : le défaut
    // surveillé (moitié moins de pièces avec plus de budget) reste détecté.
    // 22/12 (lot 3 étape A, D-361) : 6 pièces. Mesure graines 1 à 4, 110 / 185 M€ : avant 89/90, 93/94, 96/96, 95/95 ; après 90/85,
    // 89/88, 97/97, 95/95. Sur la graine 1, les deux parties divergent (budget utilisable 93,7 contre 93,4 M€, frais fixes) : écart de
    // hasard, pas le défaut (qui ferait perdre environ 45 pièces).
    expect(haut.pieces).toBeGreaterThanOrEqual(bas.pieces - 6);
  }, 900_000); // mesuré le 29/11 : ancien code 52 pièces à 110 M€ contre 26 à 185 M€ ; corrigé 53 contre 57
});
