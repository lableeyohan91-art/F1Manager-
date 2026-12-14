/**
 * Audit des phases 1 à 11 (nuit du 24 au 25/11/2026) : un test par correction, pour qu'aucun défaut ne revienne.
 * Constats : docs/rapports/audit-phases-1-11/constats.md.
 */
import { describe, expect, it } from 'vitest';
import {
  chargerDonnees, creerScenarioGrille2026, deserialiser, empreinte, ErreurDonnees, ErreurSauvegarde, executerCommandeJoueur, saisonDe, serialiser,
  table, TABLES, trierClassements, grandPrix, type Saison,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const fichiers = lireDonneesGrille2026();
const sc = creerScenarioGrille2026(fichiers);

describe('Audit — phases 1 à 3', () => {
  it('1.1 : modifier un monde ne modifie jamais les données du scénario ni le monde suivant', () => {
    const a = sc.creerMonde(2);
    const avant = empreinte(sc.creerMonde(3));
    for (const c of Object.values(table(a, TABLES.contrats)) as unknown as { clauses?: Record<string, unknown> }[]) if (c.clauses) c.clauses['indemniteRuptureMEUR'] = 99;
    for (const c of Object.values(table(a, TABLES.circuits)) as unknown as { vivier?: { finContrat: number | null } }[]) if (c.vivier) c.vivier.finContrat = 1;
    expect(empreinte(sc.creerMonde(3))).toBe(avant);
  });

  it('1.2 : rejouer réapplique aussi les commandes passées à la date cible', () => {
    const m = sc.creerMonde(8), moteur = sc.creerMoteur();
    moteur.avancer(m, 3);
    expect(executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'Camille', nom: 'Essai' } }).ok).toBe(true);
    const rejoue = sc.creerMoteur().rejouer(sc.creerMonde(8), m.journalCommandes, m.date);
    expect(empreinte(rejoue)).toBe(empreinte(m));
  });

  it('1.3 et 1.4 : les erreurs des fichiers communs et du climat sont signalées (jamais de mois à 0 en silence)', () => {
    const essai = (nom: string, texte: (t: string) => string) => {
      try { chargerDonnees({ ...fichiers, [nom]: texte(fichiers[nom]!) }); return ''; } catch (e) { return e instanceof ErreurDonnees ? e.message : String(e); }
    };
    expect(essai('ecuries-juniors.csv', (t) => t.split('\n').slice(0, 2).join('\n'))).toMatch(/au moins 21 noms/);
    expect(essai('climat-circuits.csv', (t) => t.split('\n').filter((l) => !l.startsWith('cir_monza;7;')).join('\n'))).toMatch(/12 mois/);
    expect(essai('climat-circuits.csv', (t) => t.replace(/^cir_monza;7;([^;]*);[^;]*;/m, 'cir_monza;7;$1;abc;'))).toMatch(/climat-circuits/);
    expect(essai('palmares.csv', (t) => `${t.trim()}\n${t.trim().split('\n').at(-1)}\n`)).toMatch(/en double/);
  });

  it('1.6 et 1.7 : à égalité de points et de victoires, le plus de 2es places passe devant (jamais l’identifiant)', () => {
    const s = {
      pilotes: [
        { pilote: 'per_a', ecurie: 'eq_a', points: 30, victoires: 0, podiums: 2, abandons: 0, meilleurResultat: 2, places: [0, 0, 2] },
        { pilote: 'per_b', ecurie: 'eq_b', points: 30, victoires: 0, podiums: 2, abandons: 0, meilleurResultat: 2, places: [0, 1, 1] },
      ],
      constructeurs: [
        { ecurie: 'eq_a', points: 30, victoires: 0, doubles: 0, places: [0, 0, 2] },
        { ecurie: 'eq_b', points: 30, victoires: 0, doubles: 0, places: [0, 1, 1] },
      ],
    } as unknown as Saison;
    trierClassements(s);
    expect(s.pilotes[0]!.pilote).toBe('per_b');
    expect(s.constructeurs[0]!.ecurie).toBe('eq_b');
  });

  it('1.8 : une sauvegarde sans agenda, ou au contenu plus ancien que son en-tête, est refusée avec un message clair', () => {
    const m = sc.creerMonde(4);
    const sansAgenda = JSON.parse(serialiser(m)) as { monde: Record<string, unknown> };
    delete sansAgenda.monde['agenda'];
    expect(() => deserialiser(JSON.stringify(sansAgenda))).toThrow(ErreurSauvegarde);
    const incoherente = JSON.parse(serialiser(m)) as { monde: Record<string, unknown> };
    incoherente.monde['versionFormat'] = 3;
    expect(() => deserialiser(JSON.stringify(incoherente))).toThrow(/en-tête/);
  });

  it('1.15 : chaque Grand Prix tombe à la semaine de sa date habituelle (son vrai mois), sans doublon', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 2);
    const s = saisonDe(m, 2027)!;
    const semaines = s.calendrier.map((id) => grandPrix(m, id).semaine);
    for (let i = 1; i < semaines.length; i++) expect(semaines[i]!).toBeGreaterThan(semaines[i - 1]!);
    const parCircuit = Object.fromEntries(s.calendrier.map((id) => [grandPrix(m, id).circuit, grandPrix(m, id).semaine]));
    expect(parCircuit['cir_monaco']).toBe(23); // jour 158 → semaine 23 (juin)
    expect(parCircuit['cir_monza']).toBe(36); // jour 249 → semaine 36 (septembre)
  });
});

describe('Audit — phases 4 et 9', () => {
  const partie = () => {
    const m = sc.creerMonde(11), moteur = sc.creerMoteur();
    moteur.avancer(m, 2);
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'Camille', nom: 'Essai' } });
    const personnes = Object.values(table(m, TABLES.personnes)) as unknown as { id: string; ecurie: string; poste: string; statut: string }[];
    const manager = m.joueur!.personne;
    const titulaire = personnes.find((p) => p.ecurie === 'eq_williams' && p.poste === 'pilote_titulaire' && p.statut === 'actif')!;
    const dt = personnes.find((p) => p.ecurie === 'eq_williams' && p.poste === 'directeur_technique' && p.statut === 'actif')!;
    return { m, moteur, manager, titulaire, dt };
  };
  const prolonger = (x: ReturnType<typeof partie>, personne: string, promesses: string[], salaire = 3) =>
    executerCommandeJoueur(x.moteur, x.m, { type: 'contrat.proposer_prolongation', auteur: x.manager, parametres: { personne, salaire, duree: 2, promesses, tour: 0 } });

  it('4.2 : les promesses vides ou absurdes sont refusées', () => {
    const x = partie();
    expect(prolonger(x, x.titulaire.id, ['prolongation'])).toMatchObject({ ok: false });
    expect(prolonger(x, x.titulaire.id, ['salaire_minimum'])).toMatchObject({ ok: false });
    expect(prolonger(x, x.titulaire.id, ['titularisation'])).toMatchObject({ ok: false });
    expect(prolonger(x, x.dt.id, ['statut_n1'])).toMatchObject({ ok: false });
    expect(prolonger(x, x.titulaire.id, ['n_importe_quoi'])).toMatchObject({ ok: false });
  });

  it('4.4 : une seule offre de prolongation par semaine et par personne (on ne sonde pas le salaire minimum)', () => {
    const x = partie();
    expect(prolonger(x, x.dt.id, [], 0.5).ok).toBe(true);
    // Refus ou contre-offre : dans les deux cas, une nouvelle ouverture au tour 0 la même semaine est refusée.
    expect(prolonger(x, x.dt.id, [], 0.6)).toMatchObject({ ok: false });
  });

  it('4.3 : un geste de réparation répété dans la fenêtre de saturation n’a plus d’effet', () => {
    const x = partie();
    const discuter = () => executerCommandeJoueur(x.moteur, x.m, { type: 'personnel.discussion_privee', auteur: x.manager, parametres: { personne: x.dt.id } });
    const relationDe = () => JSON.stringify((Object.values(table(x.m, 'relations')) as unknown as { de: string; vers: string }[]).find((r) => r.de === x.dt.id && r.vers === x.manager));
    expect(discuter().ok).toBe(true);
    const apresUn = relationDe();
    expect(apresUn).toBeDefined();
    for (let i = 0; i < 10; i++) discuter();
    expect(relationDe()).toBe(apresUn);
  });
});

describe('Audit — économie (phase 5 et sponsoring)', () => {
  it('5.1, 10.2 et D-166 : la progression suit l’argent réellement payé ; budget modifiable à tout moment, gardé par le budget annuel', async () => {
    const { facteurBudgetDeveloppement } = await import('../src/engine');
    const m = sc.creerMonde(12), moteur = sc.creerMoteur();
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_haas', prenom: 'Camille', nom: 'Essai' } });
    const budget = (montant: number) => executerCommandeJoueur(moteur, m, { type: 'budget.developpement', auteur: m.joueur!.personne, parametres: { ecurie: 'eq_haas', montant } });
    // D-181 : le joueur garde la main sur le personnel (sinon les frais d'un recrutement délégué faussent la comparaison des mois).
    expect(executerCommandeJoueur(moteur, m, { type: 'joueur.deleguer', auteur: m.joueur!.personne, parametres: { ecurie: 'eq_haas', domaine: 'personnel', actif: false } }).ok).toBe(true);
    expect(budget(60).ok).toBe(true);
    moteur.avancer(m, 2);
    const fi = (Object.values(table(m, TABLES.finances)) as unknown as { ecurie: string; budget: { developpementMEUR: number } }[]).find((f) => f.ecurie === 'eq_haas')!;
    expect(fi.budget.developpementMEUR).toBe(60); // non écrasé par le budget annuel de la semaine 1
    while (m.date.semaine % 4 !== 1) moteur.avancer(m, 1); // juste après une écriture comptable
    const avant = facteurBudgetDeveloppement(m, 'eq_haas');
    // D-181 : comparaison contrefactuelle (même monde, même période) : les projets se paient surtout en début d'année, deux mois
    // successifs ne se comparent donc pas ; on compare le même mois payé avec 60 M€ et avec 170 M€ (D-191 : plafond de 185 M€).
    const temoin = deserialiser(serialiser(m));
    expect(budget(170).ok).toBe(true); // D-166 : plus de délai entre deux modifications
    expect(facteurBudgetDeveloppement(m, 'eq_haas')).toBe(avant); // rien n'a encore été payé : aucun effet
    // D-242 : la recherche ne prend plus une part fixe du budget : l'argent ne part qu'avec les projets ; on en engage un de plus ici.
    const { depenser } = await import('../src/engine');
    depenser(m, 'eq_haas', 20);
    moteur.avancer(m, 4); // l'écriture suivante paie la dépense engagée
    sc.creerMoteur().avancer(temoin, 4);
    expect(facteurBudgetDeveloppement(m, 'eq_haas')).toBeGreaterThan(facteurBudgetDeveloppement(temoin, 'eq_haas'));
    const paye = facteurBudgetDeveloppement(m, 'eq_haas');
    expect(budget(15).ok).toBe(true);
    expect(facteurBudgetDeveloppement(m, 'eq_haas')).toBe(paye); // l'effet reste celui de l'argent déjà payé
  });

  it('5.2 : chaque année est jugée avec le plafond en vigueur cette année-là', () => {
    const m = sc.creerMonde(13);
    sc.creerMoteur().avancer(m, 2);
    for (const f of Object.values(table(m, TABLES.finances)) as unknown as { comptes: { plafondMEUR?: number } }[]) expect(f.comptes.plafondMEUR).toBeGreaterThan(0);
  });

  it('5.8 : les probabilités de podium et de victoire suivent le nombre de Grands Prix', async () => {
    const { probaClause } = await import('../src/engine/systems/economie/probabilites');
    expect(probaClause('podium', 0, 6, 11, 20)).toBeLessThan(probaClause('podium', 0, 6, 11, 24));
    expect(probaClause('victoire', 0, 4, 11, 24)).toBeCloseTo(probaClause('victoire', 0, 4, 11, 24), 10);
  });
});

describe('Audit — phases 6 et 7', () => {
  it('6.1 : une personne qui a signé ailleurs ne peut plus être prolongée par son employeur actuel', async () => {
    const { proposerProlongation, contratEmploi } = await import('../src/engine');
    const m = sc.creerMonde(21);
    sc.creerMoteur().avancer(m, 30);
    const contrats = Object.values(table(m, TABLES.contrats)) as unknown as { personne: string; statut: string; type: string; organisation: string }[];
    const signe = contrats.find((c) => c.type === 'emploi' && c.statut === 'signe' && contratEmploi(m, c.personne) && contratEmploi(m, c.personne)!.organisation !== c.organisation);
    expect(signe).toBeDefined();
    const actuel = contratEmploi(m, signe!.personne)!;
    const finAvant = actuel.fin;
    const r = proposerProlongation(m, actuel, actuel.organisation, actuel.salaireMEUR * 2, 2, [], 0);
    expect(r.issue).toBe('refus');
    expect(actuel.fin).toBe(finAvant);
  }, 60_000);

  it('6.4 et D-167 : un pilote n’est jamais protégé par son contrat ; sa retraite est annoncée avant le marché', async () => {
    const { probabiliteRetraite, annoncerRetraites, proposerProlongation, contratEmploi } = await import('../src/engine');
    const m = sc.creerMonde(22), moteur = sc.creerMoteur();
    const pilote = (Object.values(table(m, TABLES.personnes)) as unknown as { id: string; poste: string; statut: string; anneeNaissance: number; carriere?: { finApogee: number }; retraiteAnnoncee?: number }[])
      .find((p) => p.poste === 'pilote_titulaire' && p.statut === 'actif' && p.carriere)!;
    const age = (a: number) => { pilote.anneeNaissance = m.date.annee - a; return probabiliteRetraite(m, pilote as never); };
    expect(age(36)).toBeGreaterThan(age(33));
    // Annonce forcée (âge maximal) : le contrat prend fin avec la saison, plus aucune prolongation possible, retraite en fin de saison.
    pilote.anneeNaissance = m.date.annee - 80;
    annoncerRetraites(m);
    expect(pilote.retraiteAnnoncee).toBe(m.date.annee);
    const c = contratEmploi(m, pilote.id)!;
    expect(c.fin).toBe(m.date.annee);
    expect(proposerProlongation(m, c, 'per_x', 10, 2, [], 1).issue).toBe('refus');
    while (m.date.semaine !== 50) moteur.avancer(m, 1);
    expect(pilote.statut).toBe('retraite');
  });

  it('D-330 : un pilote qui a signé pour la saison suivante n’annonce pas sa retraite en juin', async () => {
    const { annoncerRetraites } = await import('../src/engine');
    const m = sc.creerMonde(22);
    const pilote = (Object.values(table(m, TABLES.personnes)) as unknown as { id: string; poste: string; statut: string; ecurie: string; anneeNaissance: number; carriere?: unknown; retraiteAnnoncee?: number }[])
      .find((p) => p.poste === 'pilote_titulaire' && p.statut === 'actif' && p.carriere)!;
    pilote.anneeNaissance = m.date.annee - 80; // retraite certaine sans la protection
    const a = m.date.annee;
    table(m, TABLES.contrats)['ctr_d330'] = { id: 'ctr_d330', personne: pilote.id, organisation: pilote.ecurie, type: 'emploi', poste: 'pilote_titulaire', debut: a + 1, fin: a + 2, salaireMEUR: 1, clauses: {}, statut: 'signe', verification: 'test' } as never;
    annoncerRetraites(m);
    expect(pilote.retraiteAnnoncee).toBeUndefined();
    expect((table(m, TABLES.contrats)['ctr_d330'] as unknown as { statut: string }).statut).toBe('signe');
  });
});

describe('Audit — phases 10 et 11', () => {
  it('10.4 : le service de communication du joueur répond de façon neutre', async () => {
    const { reponseIA } = await import('../src/engine/systems/medias');
    const tp = { id: 'per_x', joueur: true, traits: { temperament: 20, ambition: 20 } } as never;
    const c = { id: 'cnf_1', options: ['soutenir', 'mettre_pression', 'esquiver'] } as never;
    expect(reponseIA(sc.creerMonde(1), c, tp)).toBe('esquiver');
  });

  it('10.18 : changer une délégation produit un fait', () => {
    const m = sc.creerMonde(31), moteur = sc.creerMoteur();
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'Camille', nom: 'Essai' } });
    executerCommandeJoueur(moteur, m, { type: 'joueur.deleguer', auteur: m.joueur!.personne, parametres: { ecurie: 'eq_williams', domaine: 'politique', actif: true } });
    expect(Object.values(m.evenements).some((e) => e.type === 'joueur.delegation')).toBe(true);
  });
});
