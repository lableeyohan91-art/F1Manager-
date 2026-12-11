/**
 * 11/12 (porteur : un junior « qui demande vraiment rien à l'année » pour un baquet de F1 « ne doit pas arriver ») : un junior ou un
 * réserviste à qui l'on offre un baquet de titulaire juge l'offre comme un titulaire débutant (D-311), joueur comme IA.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, table, TABLES, teamPrincipal, valeurMarche, valeurTitulaire, type Personne } from '../src/engine';
import { niveauMetier, repondre, valeurOffre } from '../src/engine/systems/humain/decision';
import { affiliationDe, engageablePar } from '../src/engine/systems/juniors/academies';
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

  it('D-316 : au départ, les académies ont déjà recruté les grands espoirs ; la liste du joueur ne propose aucun affilié d’une autre écurie', () => {
    for (const g of [1, 2, 3]) {
      const m = sc.creerMonde(g), mo = sc.creerMoteur();
      const juniors = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.poste === 'pilote_junior');
      expect(juniors.filter((p) => affiliationDe(m, p.id)).length).toBeGreaterThan(40);
      // Aucun espoir de potentiel 16 ou plus, en âge de courir (15 ans ou plus), n'est libre de toute académie (porteur : « on ira
      // les chercher en académie »). Ceux de 14 ans avaient 13 ans au recrutement de l'hiver : les académies les prennent en semaine 2.
      expect(juniors.filter((p) => p.statut === 'libre' && !affiliationDe(m, p.id) && p.potentiel >= 16 && m.date.annee - p.anneeNaissance >= 15)).toEqual([]);
      const d = sc.departs!.find((x) => x.ecurie === 'eq_audi')!;
      executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'A', nom: 'B', pilotePart: d.pilotePart, listeCourte: d.listeCourte } });
      const e = table(m, TABLES.ecuries)['eq_audi'] as never;
      for (const id of m.joueur!.baquet!.liste) {
        const p = table(m, TABLES.personnes)[id] as unknown as Personne;
        expect(engageablePar(m, p, e)).toBe(true);
        if (p.poste === 'pilote_junior') expect(niveauMetier(p)).toBeLessThan(15);
      }
    }
  });
});
