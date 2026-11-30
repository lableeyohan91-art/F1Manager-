/**
 * Bilan joueur n°2 (porteur, 30/11) : une offre peut proposer le poste de pilote de réserve ; à la signature, le pilote prend ce poste.
 * Une seule place de réserviste par écurie ; un titulaire en place ne redescend pas volontiers réserviste.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, evaluerOffre, executerCommandeJoueur, motifRefusOffre, table, TABLES, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Offre pour un poste de réserviste', () => {
  it('le poste de réserve est ouvert aux offres, avec ses règles', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_haas', prenom: 'A', nom: 'B' } });
    const moi = m.joueur!.personne;
    const ps = Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
    const jeune = ps.find((p) => p.statut === 'libre' && p.poste.startsWith('pilote'))!;
    expect(jeune).toBeDefined();
    const prm = { ecurie: 'eq_haas', personne: jeune.id, poste: 'pilote_reserve', salaire: 1, duree: 2, debut: m.date.annee + 1 };
    const motif = motifRefusOffre(m, moi, prm);
    // Soit l'offre est permise, soit elle bute sur une règle ordinaire (place occupée, fenêtre…), jamais sur « poste non ouvert ».
    expect(motif ?? '').not.toContain('Poste non ouvert');
    // Une clause de sortie ou le statut de n°1 ne concernent que le baquet de titulaire.
    expect(motifRefusOffre(m, moi, { ...prm, clauseSortie: 'podium_1' })).toContain('Clause de sortie');
    expect(motifRefusOffre(m, moi, { ...prm, statutN1: true })).toContain('n°1');
  }, 60_000);

  it('un titulaire en place juge moins bien une offre de réserviste que la même offre de titulaire', () => {
    const m = sc.creerMonde(5);
    const ps = Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
    const t = ps.find((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire' && p.ecurie !== 'eq_haas')!;
    const base = { organisation: 'eq_haas', decideur: 'eq_haas', salaireMEUR: 5, dureeAnnees: 2, promesses: [] as string[], prolongation: false };
    const uT = evaluerOffre(m, t, { ...base, poste: 'pilote_titulaire' }).utilite;
    const uR = evaluerOffre(m, t, { ...base, poste: 'pilote_reserve' }).utilite;
    expect(uR).toBeLessThan(uT);
  });
});
