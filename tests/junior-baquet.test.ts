/**
 * 11/12 (porteur : un junior « qui demande vraiment rien à l'année » pour un baquet de F1 « ne doit pas arriver ») : un junior ou un
 * réserviste à qui l'on offre un baquet de titulaire juge l'offre comme un titulaire débutant (D-311), joueur comme IA.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, table, TABLES, teamPrincipal, valeurMarche, valeurTitulaire, type Personne } from '../src/engine';
import { repondre, valeurOffre } from '../src/engine/systems/humain/decision';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Junior à qui l’on offre un baquet de titulaire', () => {
  it('sa valeur de référence est celle d’un titulaire débutant, et une offre au salaire de junior est refusée', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    const d = sc.departs!.find((x) => x.ecurie === 'eq_audi')!;
    expect(executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'A', nom: 'B', pilotePart: d.pilotePart, listeCourte: d.listeCourte } }).ok).toBe(true);
    const juniors = m.joueur!.baquet!.liste.map((id) => table(m, TABLES.personnes)[id] as unknown as Personne).filter((p) => p.poste === 'pilote_junior');
    expect(juniors.length).toBeGreaterThan(0);
    const decideur = teamPrincipal(m, 'eq_audi')!.id;
    for (const p of juniors) {
      const offre = (salaireMEUR: number) => ({ organisation: 'eq_audi', decideur, poste: 'pilote_titulaire' as const, salaireMEUR, dureeAnnees: 2, promesses: [], prolongation: false });
      expect(valeurOffre(m, p, offre(1))).toBeCloseTo(valeurTitulaire(m, p), 6);
      expect(valeurTitulaire(m, p)).toBeGreaterThan(5 * valeurMarche(m, p));
      expect(repondre(m, p, offre(valeurMarche(m, p)), 'essai', false).type).toBe('refuse');
    }
  });
});
