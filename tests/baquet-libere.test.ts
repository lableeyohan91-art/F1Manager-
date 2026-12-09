/**
 * D-300 : baquet libéré à la prise de fonction. Le pilote lié à l'ancien team principal part pour de bon ; le directeur sportif propose
 * des profils étudiés (connus à fond) ; le choix bloque le temps tant qu'aucune offre n'est en cours ; le filet de sécurité ne choisit pas
 * à la place du joueur avant la saison.
 */
import { describe, expect, it } from 'vitest';
import {
  creerScenarioGrille2026, decisionsEnAttente, deserialiser, executerCommandeJoueur, pourvoirPostes, serialiser, table, TABLES, teamPrincipal,
  type Monde, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { BAQUET_LIBERE } from '../src/engine/balance/joueur';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const depart = sc.departs!.find((d) => d.ecurie === 'eq_audi')!;
const personne = (m: Monde, id: string) => table(m, TABLES.personnes)[id] as unknown as Personne;

function partie(graine = 3) {
  const m = sc.creerMonde(graine), moteur = sc.creerMoteur();
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai', piloteLie: depart.piloteLie, listeCourte: depart.listeCourte } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}

describe('D-300 — baquet libéré à la prise de fonction', () => {
  it('les données du départ citent le pilote lié et trois profils prioritaires', () => {
    expect(depart.piloteLie).toBe('per_hulkenbergh');
    expect(depart.listeCourte).toEqual(['per_pourchere', 'per_okon', 'per_schumaker']);
  });

  it('le pilote lié part sans retour possible ; cinq profils connus à fond, prioritaires en tête', () => {
    const { m } = partie();
    const h = personne(m, 'per_hulkenbergh');
    expect(h.statut).toBe('libre');
    expect(h.dernierDepart?.motif).toBe('clause_liee');
    const b = m.joueur!.baquet!;
    expect(b.parti).toBe('per_hulkenbergh');
    expect(b.liste.slice(0, 3)).toEqual(['per_pourchere', 'per_okon', 'per_schumaker']);
    expect(b.liste).toHaveLength(BAQUET_LIBERE.tailleListe);
    for (const id of b.liste) expect((table(m, TABLES.connaissances)[`eq_audi:${id}`] as unknown as { niveau: number }).niveau).toBe(BAQUET_LIBERE.niveauConnaissance);
  });

  it('le choix bloque le temps ; une offre en cours le débloque ; le pilote parti refuse de revenir', () => {
    const { m, moteur } = partie();
    const bloque = () => decisionsEnAttente(m).some((d) => d.type === 'baquet_libre' && d.bloquante);
    expect(bloque()).toBe(true);
    const tp = teamPrincipal(m, 'eq_audi')!;
    const offre = (pers: string) => moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: pers, salaire: 2, duree: 1, debut: m.date.annee } });
    expect(offre('per_hulkenbergh').ok).toBe(false);
    expect(offre('per_okon').ok).toBe(false); // sous contrat ailleurs : pas d'arrivée immédiate
    expect(offre('per_pourchere').ok).toBe(true);
    expect(bloque()).toBe(false);
  });

  it('le recrutement d’urgence ne pourvoit pas le baquet à la place du joueur avant la saison', () => {
    const { m } = partie();
    pourvoirPostes(m);
    const titulaires = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === 'eq_audi' && p.poste === 'pilote_titulaire');
    expect(titulaires).toHaveLength(1);
  });

  it('sans paramètres, la prise de fonction ne touche pas aux pilotes (ancien comportement)', () => {
    const m = sc.creerMonde(3), moteur = sc.creerMoteur();
    expect(executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai' } }).ok).toBe(true);
    expect(personne(m, 'per_hulkenbergh').statut).toBe('actif');
    expect(m.joueur!.baquet).toBeUndefined();
  });

  it('format 59 : le baquet survit à la sauvegarde ; une sauvegarde 58 se relit', () => {
    const { m } = partie();
    const relu = deserialiser(serialiser(m));
    expect(relu.joueur!.baquet).toEqual(m.joueur!.baquet);
    const ancien = JSON.parse(serialiser(m)) as { entete: { versionFormat: number }; monde: { versionFormat: number; joueur: Record<string, unknown> } };
    ancien.entete.versionFormat = 58;
    ancien.monde.versionFormat = 58;
    delete ancien.monde.joueur['baquet'];
    expect(deserialiser(JSON.stringify(ancien)).versionFormat).toBe(59);
  });
});
