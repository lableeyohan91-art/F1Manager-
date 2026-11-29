/**
 * Phase 14 (D-217) — carrière du manager joueur : sans poste après un départ, offres, nouveau poste, refus, retraite, offre en poste,
 * réputation, migration d'une partie terminée par un renvoi.
 */
import { describe, expect, it } from 'vitest';
import {
  contratEmploi, creerScenarioGrille2026, deserialiser, ecuriesActives, executerCommandeJoueur, exigenceEcurie, rangAttendu, reputationManager,
  serialiser, systemeCarriereJoueur, table, TABLES, teamPrincipal, type Ecurie, type Monde, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ID = 'eq_williams';
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

function partie() {
  const m = sc.creerMonde(4), moteur = sc.creerMoteur();
  executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Camille', nom: 'Essai' } });
  const moi = m.joueur!.personne;
  const cmd = (type: string, parametres: Record<string, unknown> = {}) => executerCommandeJoueur(moteur, m, { type, auteur: moi, parametres });
  return { m, moteur, moi, cmd };
}

/** Le manager perd son poste (comme après un renvoi : l'écurie n'est plus pilotée). */
function perdrePoste(m: Monde, moteur: ReturnType<typeof sc.creerMoteur>) {
  ecurie(m, ID).pilotee = false;
  moteur.avancer(m, 1);
}

describe('Phase 14 — carrière du manager joueur', () => {
  it('perdre son poste ne termine plus la partie : sans poste, libre, jamais recruté par l’IA', () => {
    const { m, moteur, moi } = partie();
    perdrePoste(m, moteur);
    expect(m.joueur!.etat).toBe('sans_poste');
    const p = table(m, TABLES.personnes)[moi] as unknown as Personne;
    expect(p.statut).toBe('libre');
    expect(m.joueur!.carriere!.at(-1)!.fin).toBe(m.date.annee);
    expect(teamPrincipal(m, ID)?.id).not.toBe(moi); // un successeur est nommé
    moteur.avancer(m, 6);
    expect((table(m, TABLES.personnes)[moi] as unknown as Personne).statut).toBe('libre');
  }, 60_000);

  it('sans offre depuis longtemps, une écurie fait une offre ; accepter donne le poste (l’ancien team principal part)', () => {
    const { m, moteur, moi, cmd } = partie();
    perdrePoste(m, moteur);
    m.joueur!.sansPosteDepuis = { annee: m.date.annee - 1, semaine: m.date.semaine };
    for (let i = 0; i < 4 && !(m.joueur!.offres ?? []).length; i++) moteur.avancer(m, 1);
    const o = m.joueur!.offres![0]!;
    expect(o).toBeDefined();
    const ancien = teamPrincipal(m, o.ecurie);
    expect(cmd('joueur.prendre_poste', { ecurie: o.ecurie })).toEqual({ ok: true });
    expect(m.joueur!.etat).toBe('actif');
    expect(m.joueur!.ecurie).toBe(o.ecurie);
    expect(ecurie(m, o.ecurie).pilotee).toBe(true);
    expect(teamPrincipal(m, o.ecurie)!.id).toBe(moi);
    if (ancien) expect(contratEmploi(m, ancien.id)?.organisation).not.toBe(o.ecurie);
    expect(m.joueur!.carriere!.at(-1)!.ecurie).toBe(o.ecurie);
  }, 60_000);

  it('refuser une offre : l’écurie ne revient pas dans la saison ; la retraite termine la partie', () => {
    const { m, moteur, cmd } = partie();
    perdrePoste(m, moteur);
    m.joueur!.sansPosteDepuis = { annee: m.date.annee - 1, semaine: m.date.semaine };
    for (let i = 0; i < 4 && !(m.joueur!.offres ?? []).length; i++) moteur.avancer(m, 1);
    const id = m.joueur!.offres![0]!.ecurie;
    expect(cmd('joueur.refuser_offre', { ecurie: id })).toEqual({ ok: true });
    m.joueur!.sansPosteDepuis = { annee: m.date.annee - 1, semaine: m.date.semaine };
    moteur.avancer(m, 4);
    expect((m.joueur!.offres ?? []).some((x) => x.ecurie === id)).toBe(false);
    expect(cmd('joueur.retraite')).toEqual({ ok: true });
    expect(m.joueur!.etat).toBe('retraite');
    expect(cmd('joueur.retraite').ok).toBe(false);
  }, 60_000);

  it('réputation : places gagnées sur le rang attendu et titres, moins les renvois ; une grande écurie exige plus', () => {
    const { m } = partie();
    expect(reputationManager(m)).toBe(0);
    m.joueur!.saisons = [{ annee: 2027, ecurie: ID, rang: 3, attendu: 7, titre: false }, { annee: 2028, ecurie: ID, rang: 1, attendu: 6, titre: true }];
    m.joueur!.carriere!.push({ ecurie: 'eq_haas', debut: 2025, fin: 2026, motif: 'renvoi' });
    expect(reputationManager(m)).toBe(4 + 5 + 3 - 2);
    const tri = ecuriesActives(m).map((e) => ({ e: e.id, a: rangAttendu(m, e.id), x: exigenceEcurie(m, e.id) })).sort((a, b) => a.a - b.a);
    expect(tri[0]!.x).toBeGreaterThan(tri.at(-1)!.x);
  });

  it('en poste et reconnu, une écurie mieux dotée dont le patron est averti l’approche après la saison', () => {
    const { m, moteur } = partie();
    m.joueur!.saisons = [{ annee: 2026, ecurie: ID, rang: 1, attendu: 9, titre: true }];
    const cible = ecuriesActives(m).filter((e) => e.id !== ID).sort((a, b) => rangAttendu(m, a.id) - rangAttendu(m, b.id))[0]!;
    m.date = { annee: m.date.annee, semaine: 50 };
    cible.avertissementConseil = { annee: m.date.annee, objectif: 1, personne: teamPrincipal(m, cible.id)!.id };
    void moteur;
    systemeCarriereJoueur.executer({ monde: m, date: { ...m.date } } as never);
    expect((m.joueur!.offres ?? []).some((o) => o.ecurie === cible.id)).toBe(true);
  }, 60_000);

  it('une partie au format 42 terminée par un renvoi reprend : manager sans poste et libre', () => {
    const { m, moi } = partie();
    const brut = JSON.parse(serialiser(m));
    brut.entete.versionFormat = 42; brut.monde.versionFormat = 42;
    brut.monde.joueur.etat = 'licencie';
    delete brut.monde.joueur.carriere; delete brut.monde.joueur.saisons;
    brut.monde.tables.personnes[moi].statut = 'retraite';
    const w = deserialiser(JSON.stringify(brut));
    expect(w.joueur!.etat).toBe('sans_poste');
    expect((table(w, TABLES.personnes)[moi] as unknown as Personne).statut).toBe('libre');
    expect(w.joueur!.carriere![0]!.motif).toBe('renvoi');
  });
});
