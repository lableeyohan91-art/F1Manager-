/** D-368 (testeur v1.99.28) : décision en attente quand le budget de pièces est presque vide et que le plafond laisse de la place. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, decisionsEnAttente, executerCommandeJoueur, financesDe, previsionFinances, teamPrincipal } from '../src/engine';
import { ajoutBudgetJoueur } from '../src/engine/systems/joueur';
import { enveloppeRestante } from '../src/engine/systems/monoplaces/depenses';
import { RAPPEL_BUDGET_PIECES } from '../src/engine/balance/joueur';
import { DEVELOPPEMENT_MINIMUM } from '../src/engine/balance/finances';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-368 — budget de pièces inutilisé', () => {
  it('budget de développement au minimum : le rappel apparaît, avec un ajout possible ; relever le budget le fait disparaître', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    expect(executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_haas', prenom: 'Joueur', nom: 'Test' } }).ok).toBe(true);
    mo.avancer(m, 3);
    const tp = teamPrincipal(m, 'eq_haas')!.id;
    expect(mo.commandes.executer(m, { type: 'budget.developpement', auteur: tp, source: 'exterieur', parametres: { ecurie: 'eq_haas', montant: DEVELOPPEMENT_MINIMUM } }).ok).toBe(true);
    let vu = false;
    for (let k = 0; k < 30 && !vu; k++) { mo.avancer(m, 1); vu = decisionsEnAttente(m).some((d) => d.type === 'budget_pieces'); }
    expect(vu).toBe(true);
    expect(enveloppeRestante(m, 'eq_haas')).toBeLessThan(RAPPEL_BUDGET_PIECES.libreMaxMEUR);
    const ajout = ajoutBudgetJoueur(m, 'eq_haas');
    expect(ajout).toBeGreaterThanOrEqual(RAPPEL_BUDGET_PIECES.ajoutMinMEUR);
    // Contrôle qualité (27/12) : jamais plus que ce que la trésorerie permet, aujourd'hui et en fin d'année, marge gardée.
    const prev = previsionFinances(m, 'eq_haas')!;
    expect(ajout).toBeLessThanOrEqual(Math.min(prev.tresorerie.maintenant, prev.tresorerie.finAvantDividendes) - RAPPEL_BUDGET_PIECES.margeTresorerieMEUR - Math.max(0, enveloppeRestante(m, 'eq_haas')) + 0.05);
    const dev = financesDe(m, 'eq_haas')!.budget.developpementMEUR;
    expect(mo.commandes.executer(m, { type: 'budget.developpement', auteur: tp, source: 'exterieur', parametres: { ecurie: 'eq_haas', montant: Math.floor(dev + ajout) } }).ok).toBe(true);
    expect(ajoutBudgetJoueur(m, 'eq_haas')).toBeLessThan(RAPPEL_BUDGET_PIECES.ajoutMinMEUR);
    expect(decisionsEnAttente(m).some((d) => d.type === 'budget_pieces')).toBe(false);
  }, 300_000);

  it('plus de rappel quand la saison n’a plus de Grand Prix', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    expect(executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_haas', prenom: 'Joueur', nom: 'Test' } }).ok).toBe(true);
    mo.avancer(m, 3);
    const tp = teamPrincipal(m, 'eq_haas')!.id;
    expect(mo.commandes.executer(m, { type: 'budget.developpement', auteur: tp, source: 'exterieur', parametres: { ecurie: 'eq_haas', montant: DEVELOPPEMENT_MINIMUM } }).ok).toBe(true);
    while (m.date.semaine < 50) mo.avancer(m, 1);
    expect(ajoutBudgetJoueur(m, 'eq_haas')).toBe(0);
    expect(decisionsEnAttente(m).some((d) => d.type === 'budget_pieces')).toBe(false);
  }, 300_000);
});
