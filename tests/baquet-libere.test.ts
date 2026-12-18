/**
 * D-300 : baquet libéré à la prise de fonction. Le pilote lié à l'ancien team principal part pour de bon ; le directeur sportif propose
 * des profils étudiés (connus à fond) ; le choix bloque le temps tant qu'aucune offre n'est en cours ; le filet de sécurité ne choisit pas
 * à la place du joueur avant la saison.
 */
import { describe, expect, it } from 'vitest';
import {
  creerScenarioGrille2026, decisionsEnAttente, deserialiser, executerCommandeJoueur, pourvoirPostes, serialiser, table, TABLES, teamPrincipal,
  type Monde, type Personne, VERSION_FORMAT,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { BAQUET_LIBERE } from '../src/engine/balance/joueur';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const depart = sc.departs!.find((d) => d.ecurie === 'eq_audi')!;
const personne = (m: Monde, id: string) => table(m, TABLES.personnes)[id] as unknown as Personne;

function partie(graine = 3) {
  const m = sc.creerMonde(graine), moteur = sc.creerMoteur();
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai', pilotePart: depart.pilotePart, listeCourte: depart.listeCourte } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}

describe('D-300 — baquet libéré à la prise de fonction', () => {
  it('grille 2027 du porteur : pilote lié et trois profils prioritaires', () => {
    expect(depart.pilotePart).toBe('per_hulkenbergh');
    const m = sc.creerMonde(3);
    expect(personne(m, 'per_hulkenbergh').ecurie).toBe('eq_audi');
    expect(personne(m, 'per_okon').statut).toBe('libre');
    expect(personne(m, 'per_camaro').ecurie).toBe('eq_haas');
    expect(depart.listeCourte).toEqual(['per_pourchere', 'per_okon', 'per_schumaker']);
  });

  it('le pilote lié part avec l’ancien team principal, puis prend sa retraite ; cinq profils connus à fond', () => {
    const { m } = partie();
    const h = personne(m, 'per_hulkenbergh');
    expect(h.statut).toBe('retraite');
    expect(Object.values(m.evenements).some((x) => x.type === 'contrat.fin' && x.contexte['motif'] === 'clause_liee')).toBe(true);
    const b = m.joueur!.baquet!;
    expect(b.parti).toBe('per_hulkenbergh');
    expect(b.liste.slice(0, 3)).toEqual(['per_pourchere', 'per_okon', 'per_schumaker']);
    expect(b.liste).toHaveLength(BAQUET_LIBERE.tailleListe);
    for (const id of b.liste) expect((table(m, TABLES.connaissances)[`eq_audi:${id}`] as unknown as { niveau: number }).niveau).toBe(BAQUET_LIBERE.niveauConnaissance);
  });

  it('le choix bloque le temps ; un accord le débloque ; un retraité ne revient pas', () => {
    const { m, moteur } = partie();
    const bloque = () => decisionsEnAttente(m).some((d) => d.type === 'baquet_libre' && d.bloquante);
    expect(bloque()).toBe(true);
    const tp = teamPrincipal(m, 'eq_audi')!;
    const offre = (pers: string, salaire: number, duree: number) => moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: pers, salaire, duree, debut: m.date.annee } });
    expect(offre('per_hulkenbergh', 2, 1).ok).toBe(false);
    // D-331 : l'agent répond tout de suite. Une offre insultante est rompue aussitôt : le choix reste bloquant.
    expect(offre('per_okon', 2, 1).ok).toBe(true); // grille 2027 : libre
    expect(bloque()).toBe(true);
    // Une offre à sa valeur : accord, contrat signé, le baquet est pourvu.
    expect(offre('per_schumaker', 12, 2).ok).toBe(true);
    expect(bloque()).toBe(false);
    expect(bloque()).toBe(false);
  });

  it('contre-proposition : le choix reste bloquant et le dit (pilote, somme demandée)', () => {
    const { m, moteur } = partie();
    const tp = teamPrincipal(m, 'eq_audi')!;
    // D-331 : à sa valeur, Pourchère répond tout de suite « pas assez » avec sa demande (écurie peu compétitive).
    expect(moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: 'per_pourchere', salaire: 6.1, duree: 2, debut: m.date.annee } }).ok).toBe(true);
    const o = Object.values(table(m, TABLES.offres)).find((x) => (x as unknown as { personne: string }).personne === 'per_pourchere') as unknown as { statut: string; salaireDemande?: number };
    expect(o.statut).toBe('contre_offre');
    o.salaireDemande = 9.5;
    const d = decisionsEnAttente(m).find((x) => x.type === 'baquet_libre')!;
    expect(d.bloquante).toBe(true);
    expect(d.detail).toContain('Pourchère');
    expect(d.detail).toContain('9.5 M€');
    expect(d.personne).toBe('per_pourchere');
  });

  it('le recrutement d’urgence ne pourvoit pas le baquet à la place du joueur avant la saison', () => {
    const { m } = partie();
    pourvoirPostes(m);
    const titulaires = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === 'eq_audi' && p.poste === 'pilote_titulaire');
    expect(titulaires).toHaveLength(1);
  });

  it('sans paramètres, pas de baquet réservé au joueur (ancien comportement)', () => {
    const m = sc.creerMonde(3), moteur = sc.creerMoteur();
    expect(executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'Camille', nom: 'Essai' } }).ok).toBe(true);
    expect(personne(m, 'per_albonn').statut).toBe('actif');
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
    expect(deserialiser(JSON.stringify(ancien)).versionFormat).toBe(VERSION_FORMAT); // D-302 : format 60 depuis
  });
});
