/** Mesure joueur sur saisons (23/12) : quand le joueur quitte l'écurie, l'IA qui la reprend ne garde pas ses réglages. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, financesDe, table, TABLES, type Ecurie } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Départ du joueur', () => {
  it('retraite : consignes de course, style de stratégie et programmes d’essais du joueur effacés', () => {
    const m = sc.creerMonde(8), mo = sc.creerMoteur();
    mo.avancer(m, 3);
    expect(executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_haas', prenom: 'Camille', nom: 'Essai' } }).ok).toBe(true);
    const e = table(m, TABLES.ecuries)['eq_haas'] as unknown as Ecurie;
    const pilote = Object.values(table(m, TABLES.personnes)).find((p) => (p as { ecurie?: string; poste?: string }).ecurie === 'eq_haas' && (p as { poste?: string }).poste === 'pilote_titulaire') as { id: string };
    expect(executerCommandeJoueur(mo, m, { type: 'course.consignes', auteur: m.joueur!.personne, parametres: { ecurie: 'eq_haas', pilote: pilote.id, pneus: 'conservatrice' } }).ok).toBe(true);
    expect(e.consignesCourse?.[pilote.id]?.pneus).toBe('conservatrice');
    e.styleStrategie = 'offensif';
    financesDe(m, 'eq_haas')!.reserveCassesMEUR = 4.5;
    e.programmesEssais = { [pilote.id]: ['reglages', 'reglages', 'reglages'] };
    expect(executerCommandeJoueur(mo, m, { type: 'joueur.retraite', auteur: m.joueur!.personne, parametres: {} }).ok).toBe(true);
    expect(e.pilotee).toBe(false);
    expect(e.consignesCourse).toBeUndefined();
    expect(e.styleStrategie).toBeUndefined();
    expect(e.programmesEssais).toBeUndefined();
    expect(financesDe(m, 'eq_haas')!.reserveCassesMEUR).toBeUndefined();
  });
});
