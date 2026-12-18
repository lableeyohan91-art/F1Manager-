/**
 * D-216 (B1 et A) — un contrat en cours ne se rompt jamais seul : l'écurie intéressée offre une indemnité à l'employeur, qui accepte ou
 * refuse (le joueur décide s'il gère le domaine, sinon la règle de l'IA) ; boîte de réception du marché.
 */
import { describe, expect, it } from 'vitest';
import {
  contratEmploi, creerScenarioGrille2026, indemniteExigee, prixDeVente, decisionsEnAttente, deserialiser, executerCommandeJoueur, financesDe, iaCede, messagesMarche, niveauMetier, offresMarche,
  serialiser, table, TABLES, teamPrincipal, valeurTitulaire, VERSION_FORMAT, type Contrat, type Ecurie, type Finances, type Monde, type OffreMarche, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { VENTE_SOUS_CONTRAT } from '../src/engine/balance/marche';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ID = 'eq_williams';
const contrats = (m: Monde) => Object.values(table(m, TABLES.contrats)) as unknown as Contrat[];
const evts = (m: Monde, type: string) => Object.values(m.evenements).filter((e) => e.type === type);

/** Partie du joueur chez Williams (pilotes non délégués) ; un acheteur de l'IA avec un baquet libre l'an prochain et de l'argent. */
function partie(acheteur: string) {
  const m = sc.creerMonde(3), moteur = sc.creerMoteur();
  executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Camille', nom: 'Essai' } });
  const cA = contrats(m).find((x) => x.organisation === acheteur && x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
  cA.fin = m.date.annee;
  cA.nonProlonge = true;
  (financesDe(m, acheteur) as Finances).tresorerieMEUR = 500;
  const cible = contrats(m).find((x) => x.organisation === ID && x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
  cible.fin = Math.max(cible.fin, m.date.annee + 2);
  const p = table(m, TABLES.personnes)[cible.personne] as unknown as Personne;
  const tpA = teamPrincipal(m, acheteur)!.id;
  const r = moteur.commandes.executer(m, { type: 'marche.offre', auteur: tpA, source: 'ia', parametres: { ecurie: acheteur, personne: p.id, salaire: Math.round(valeurTitulaire(m, p) * 3), duree: 3, debut: m.date.annee + 1 } });
  expect(r).toEqual({ ok: true });
  const o = offresMarche(m).find((x) => x.personne === p.id && x.ecurie === acheteur)!;
  const manager = teamPrincipal(m, ID)!.id;
  const repondre = (accepter: boolean) => executerCommandeJoueur(moteur, m, { type: 'marche.reponse_rachat', auteur: manager, parametres: { offre: o.id, accepter } });
  return { m, moteur, p, o, cible, repondre, tpA };
}

describe('D-216 (B1) — rachat d’un contrat : accord de l’employeur', () => {
  it('le joueur gère ses pilotes : l’offre attend sa réponse (décision bloquante), la personne ne répond pas avant', () => {
    const { m, moteur, o, p, repondre, tpA } = partie('eq_mclaren');
    expect(o.indemniteMEUR).toBeGreaterThan(0);
    expect(o.beneficiaireIndemnite).toBe(ID);
    expect(o.accordEmployeur).toBe('en_attente');
    const d = decisionsEnAttente(m).find((x) => x.type === 'rachat');
    expect(d?.bloquante).toBe(true);
    expect(d?.offreMarche).toBe(o.id);
    expect(messagesMarche(m, ID).some((x) => x.type === 'marche.offre_rachat')).toBe(true);
    // Le temps passe : ni l'IA ni la personne ne répondent à la place du joueur.
    moteur.avancer(m, 4);
    expect(o.statut).toBe('en_attente');
    expect(o.accordEmployeur).toBe('en_attente');
    // Seul le team principal de l'employeur répond.
    expect(moteur.commandes.executer(m, { type: 'marche.reponse_rachat', auteur: tpA, source: 'ia', parametres: { offre: o.id, accepter: true } }).ok).toBe(false);
    expect(repondre(false)).toEqual({ ok: true });
    expect(o.statut).toBe('refusee');
    expect(contratEmploi(m, p.id)?.organisation).toBe(ID);
    expect(evts(m, 'marche.rachat_refuse')).toHaveLength(1);
    expect(decisionsEnAttente(m).some((x) => x.type === 'rachat')).toBe(false);
    expect(repondre(true).ok).toBe(false); // plus rien en attente
    // L'acheteur est prévenu (sa boîte de réception).
    expect(messagesMarche(m, 'eq_mclaren').some((x) => x.type === 'marche.rachat_refuse')).toBe(true);
  }, 60_000);

  it('accepter laisse la personne répondre ; l’indemnité n’est versée qu’à la signature ; aucun contrat neuf n’a de clause de rachat', () => {
    const { m, moteur, o, repondre } = partie('eq_ferrari');
    const fW = financesDe(m, ID) as Finances;
    const avant = fW.comptes.transfertsRecus ?? 0;
    expect(repondre(true)).toEqual({ ok: true });
    expect(o.accordEmployeur).toBe('accepte');
    // D-331 : sans autre offre en cours, la personne répond dès l'accord de son écurie (l'indemnité n'est versée que si elle signe).
    for (let i = 0; i < 8 && o.statut === 'en_attente'; i++) moteur.avancer(m, 1);
    expect(o.statut).not.toBe('en_attente'); // la personne a répondu
    expect(fW.comptes.transfertsRecus ?? 0).toBeCloseTo(o.statut === 'acceptee' ? avant + o.indemniteMEUR : avant, 5);
    for (const c of contrats(m).filter((x) => x.statut === 'signe')) expect(c.clauses.rachatMEUR).toBeUndefined();
  }, 60_000);

  it('D-226 — règle de l’IA : le prix dépend de la valeur du pilote ; payer assez convainc ; une écurie en crise vend', () => {
    const m = sc.creerMonde(5);
    const e = 'eq_mclaren', acheteur = table(m, TABLES.ecuries)['eq_ferrari'] as unknown as Ecurie;
    const titulaires = contrats(m).filter((x) => x.organisation === e && x.poste === 'pilote_titulaire' && x.statut === 'actif')
      .map((c) => ({ c, p: table(m, TABLES.personnes)[c.personne] as unknown as Personne }))
      .sort((a, b) => niveauMetier(b.p) - niveauMetier(a.p));
    const debut = m.date.annee + 1;
    const base = (i: number) => indemniteExigee(m, titulaires[i]!.c, acheteur, debut);
    const offre = (i: number, indemnite: number) => ({ personne: titulaires[i]!.p.id, beneficiaireIndemnite: e, poste: 'pilote_titulaire', ecurie: acheteur.id, debut, indemniteMEUR: indemnite } as unknown as OffreMarche);
    // Le meilleur pilote : refusé à l'indemnité de base, cédé contre une très grosse somme.
    expect(iaCede(m, offre(0, base(0)))).toBe(false);
    expect(iaCede(m, offre(0, base(0) * VENTE_SOUS_CONTRAT.multipleMaxOffre))).toBe(true);
    // Il coûte plus cher (par rapport à sa base) que le second.
    expect(prixDeVente(m, offre(0, 0))! / base(0)).toBeGreaterThan(prixDeVente(m, offre(1, 0))! / base(1));
    // Crise financière : même le meilleur se vend à l'indemnité de base.
    (financesDe(m, e) as Finances).etatCrise = 'crise';
    expect(iaCede(m, offre(0, base(0)))).toBe(true);
  });

  it('D-226 — après un refus, l’employeur annonce son prix ; on peut revenir avec plus, pas avec autant', () => {
    const m = sc.creerMonde(5), moteur = sc.creerMoteur();
    const e = 'eq_mclaren', acheteur = 'eq_ferrari';
    (financesDe(m, acheteur) as Finances).tresorerieMEUR = 500;
    const cA = contrats(m).find((x) => x.organisation === acheteur && x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
    cA.fin = m.date.annee; cA.nonProlonge = true;
    const meilleur = contrats(m).filter((x) => x.organisation === e && x.poste === 'pilote_titulaire' && x.statut === 'actif')
      .map((c) => table(m, TABLES.personnes)[c.personne] as unknown as Personne).sort((a, b) => niveauMetier(b) - niveauMetier(a))[0]!;
    const tpA = teamPrincipal(m, acheteur)!.id;
    const prm = { ecurie: acheteur, personne: meilleur.id, salaire: Math.round(valeurTitulaire(m, meilleur) * 3), duree: 3, debut: m.date.annee + 1 };
    expect(moteur.commandes.executer(m, { type: 'marche.offre', auteur: tpA, source: 'ia', parametres: prm })).toEqual({ ok: true });
    for (let i = 0; i < 3 && !offresMarche(m).some((o) => o.personne === meilleur.id && o.statut === 'refusee'); i++) moteur.avancer(m, 1);
    const refusee = offresMarche(m).find((o) => o.personne === meilleur.id && o.ecurie === acheteur && o.statut === 'refusee')!;
    expect(refusee.refusEmployeur).toBeDefined();
    expect(refusee.refusEmployeur!.prixAnnonceMEUR).toBeGreaterThan(refusee.indemniteMEUR);
    const r1 = moteur.commandes.verifier(m, { type: 'marche.offre', auteur: tpA, source: 'ia', parametres: prm });
    expect(r1.ok ? '' : r1.motif).toContain('plus élevée');
    const r2 = moteur.commandes.verifier(m, { type: 'marche.offre', auteur: tpA, source: 'ia', parametres: { ...prm, indemnite: Math.max(refusee.refusEmployeur!.prixAnnonceMEUR!, indemniteExigee(m, contratEmploi(m, meilleur.id)!, table(m, TABLES.ecuries)[acheteur] as unknown as Ecurie, prm.debut)) } });
    expect(r2.ok ? '' : r2.motif).not.toContain('refusé');
  }, 120_000);

  it('une sauvegarde au format 41 est migrée', () => {
    const m = sc.creerMonde(2);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":41'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
  });
});

describe('D-216 (B2) — délégation du personnel : l’équipe propose, le joueur décide', () => {
  it('sur une saison, aucun remplacement du personnel du joueur n’est signé sans lui ; une proposition s’accepte ou se refuse', () => {
    const m = sc.creerMonde(6), moteur = sc.creerMoteur();
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Camille', nom: 'Essai' } });
    moteur.avancer(m, 52);
    const signesSansLui = contrats(m).filter((c) => c.organisation === ID && c.remplace && !c.choixJoueur);
    expect(signesSansLui).toEqual([]);
    // Une proposition (créée à la main) : refuser l'écarte ; accepter envoie l'offre, marquée comme celle du joueur.
    const e = table(m, TABLES.ecuries)[ID] as unknown as { propositionsPersonnel?: unknown[] };
    const enPlace = contrats(m).find((c) => c.organisation === ID && c.statut === 'actif' && c.poste === 'directeur_financier')!;
    const candidat = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'libre' && p.poste === 'directeur_financier')!;
    const prop = { poste: 'directeur_financier', personne: candidat.id, remplace: enPlace.personne, salaireMEUR: 1, dureeAnnees: 2, debut: m.date.annee + 1, annee: m.date.annee, semaine: m.date.semaine };
    const manager = teamPrincipal(m, ID)!.id;
    const repondre = (accepter: boolean) => executerCommandeJoueur(moteur, m, { type: 'personnel.proposition', auteur: manager, parametres: { ecurie: ID, poste: 'directeur_financier', accepter } });
    e.propositionsPersonnel = [prop];
    expect(decisionsEnAttente(m).some((d) => d.type === 'proposition_personnel')).toBe(true);
    expect(repondre(false)).toEqual({ ok: true });
    expect(e.propositionsPersonnel).toEqual([]);
    e.propositionsPersonnel = [prop];
    const r = repondre(true);
    if (r.ok) expect(offresMarche(m).find((o) => o.personne === candidat.id && o.ecurie === ID)?.parJoueur).toBe(true);
    else expect((r as { motif: string }).motif.length).toBeGreaterThan(0);
  }, 300_000);
});

describe('D-216 (F) — recrue sans contrat engagée tout de suite', () => {
  it('une personne sans contrat peut signer pour la saison en cours et rejoint l’écurie à la signature ; une personne sous contrat non', () => {
    const m = sc.creerMonde(7), moteur = sc.creerMoteur();
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Camille', nom: 'Essai' } });
    const manager = teamPrincipal(m, ID)!.id;
    // Un baquet libre cette saison (un titulaire licencié) ; les candidats : pilotes sans contrat.
    const poste = 'pilote_titulaire';
    const libresDe = (_: string) => (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'libre' && !p.joueur && p.poste.startsWith('pilote') && m.date.annee - p.anneeNaissance >= 19 && m.date.annee - p.anneeNaissance <= 34).sort((a, b) => (a.id < b.id ? -1 : 1));
    const enPlace = contrats(m).find((c) => c.organisation === ID && c.statut === 'actif' && c.poste === poste)!;
    expect(executerCommandeJoueur(moteur, m, { type: 'contrat.licencier', auteur: manager, parametres: { personne: enPlace.personne } }).ok).toBe(true);
    const sousContrat = contrats(m).find((c) => c.organisation !== ID && c.statut === 'actif' && c.poste === poste)!;
    const offre = (personne: string, salaire: number) => executerCommandeJoueur(moteur, m, { type: 'marche.offre', auteur: manager, parametres: { ecurie: ID, personne, poste, salaire, duree: 2, debut: m.date.annee } });
    expect(offre(sousContrat.personne, 5).ok).toBe(false);
    let arrive: Personne | undefined;
    for (const p of libresDe(poste).filter((p) => p.id !== enPlace.personne).slice(0, 8)) {
      const r0 = offre(p.id, Math.round(valeurTitulaire(m, p) * 3 + 3));
      if (!r0.ok) continue;
      for (let i = 0; i < 4; i++) moteur.avancer(m, 1);
      const o = offresMarche(m).find((x) => x.personne === p.id && x.ecurie === ID);
      if (o?.statut === 'acceptee') { arrive = p; break; }
      if (o?.statut === 'contre_offre' && o.salaireDemande && offre(p.id, o.salaireDemande).ok) {
        for (let i = 0; i < 4; i++) moteur.avancer(m, 1);
        if (offresMarche(m).find((x) => x.personne === p.id && x.ecurie === ID)?.statut === 'acceptee') { arrive = p; break; }
      }
    }
    expect(arrive).toBeDefined();
    expect(arrive!.ecurie).toBe(ID);
    expect(contratEmploi(m, arrive!.id)?.organisation).toBe(ID);
  }, 300_000);
});
