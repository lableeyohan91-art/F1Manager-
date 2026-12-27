/**
 * Phase 10 — le joueur (docs/systemes/phase-10-joueur.md, D-147).
 *
 * - Prise de fonction : le joueur devient le team principal d'une écurie (personne marquée `joueur`, traits et valeurs neutres).
 * - Délégations : chaque domaine (pilotes, personnel, recherche, stands, académie, politique) est décidé soit par le joueur,
 *   soit par son équipe avec exactement les règles de l'IA (D-012).
 * - Budget de développement : proposé par la direction financière (règle de l'IA), modifiable par le joueur.
 * - Décisions en attente : consultation sans effet sur l'état, pour l'interface.
 * - Licenciement par le conseil (D-089) : la partie est terminée (la suite en phase 14).
 */

import { deNom, posteEnMots } from '../../core/textes';
import { assurerPlanPresident } from '../economie/president';
import { conseilMoteur, etatPreparationMoteur, generationAnnoncee, motoristeDeUsine } from '../monoplaces/moteur-reforme';
import { architectureConseillee } from '../monoplaces/architecture';
import { CHANGEMENT_ARCHITECTURE, GENERATIONS_MOTEUR } from '../../balance/monoplaces';
import { besoinMecaFinSaison, penaliteSiNeuf, usureActive, vieMontee } from '../monoplaces/mecanique';
import { ajoutBudgetPossible, budgetMaxDeveloppement, enveloppeRestante } from '../monoplaces/depenses';
import { conseilBudgetFabrication, gainSurVoiture } from '../monoplaces/fabrication';
import { MECANIQUE, TYPES_MECA } from '../../balance/monoplaces';
import { PIECES, type TypePiece } from '../../balance/monoplaces';
import type { PieceVoiture } from '../../model/types';
import { RAPPEL_BUDGET_PIECES, BAQUET_LIBERE, BUDGET_JOUEUR, DELEGATION_RECHERCHE_DEFAUT, DELEGATION_STANDS_DEFAUT, DELEGATIONS_DEFAUT, MANAGER_JOUEUR, URGENCE_SEMAINES } from '../../balance/joueur';
import { DEVELOPPEMENT_MINIMUM } from '../../balance/finances';
import { previsionFinances } from '../economie/previsions';
import { COMPETENCES_PAR_POSTE, COMPETENCES_TRANSVERSALES } from '../../balance/personnages';
import { DEMANDE_AUGMENTATION, SEMAINE_FIN_CONTRATS, SEMAINE_NEGOCIATIONS } from '../../balance/contrats';
import { DEMANDES_DEPART } from '../../balance/departs';
import { CALENDRIER_REGLEMENT } from '../../balance/technique';
import { AUTRES_VOTES, FEDERATION } from '../../balance/politique';
import { FENETRE } from '../../balance/marche';
import type { Commande, DefinitionCommande, ResultatCommande } from '../../core/commandes';
import { ajouterSemaines, rangSemaine, type DateJeu } from '../../core/calendrier';
import { ajouterEvenement } from '../../core/evenements';
import { engageablePar } from '../juniors/academies';
import { idsTries, table, type Entite, type Monde } from '../../core/monde';
import type { Moteur, Systeme } from '../../core/moteur';
import { TABLES, type Connaissance, type Contrat, type Ecurie, type Personne, type Poste } from '../../model/types';
import { genererPersonne } from '../../generation/construction';
import { baquetAuJoueur, contratEmploi, creerContrat, deciderProlongation, liberer, nePasProlonger, pourvoirPostes, TABLE_NEGOCIATIONS, type NegociationEnCours } from '../humain/contrats';
import { repondreAugmentation } from '../humain/interactions';
import { repondreDepart } from '../humain/departs';
import { commandePersonnaliserEcurie } from './livree';
import { commandePrendrePoste, commandeRefuserOffre, commandeRetraiteManager, systemeCarriereJoueur } from './carriere';
import { offresMarche, reprendreProlongationsPilotes } from '../marche';
import { MERCATO } from '../../balance/marche';
import { niveauMetier, teamPrincipal, valeurMarche } from '../humain/decision';
import { assezAgePourLaF1 } from '../carriere/profil';
import { prendreRetraite } from '../carriere';
import { placesLibres } from '../humain/effectifs';
import { ingenieursPiste, pilotesSansIngenieur } from '../humain/ingenieurs-piste';
import { financesDe, offresSponsors, operationsSponsors, plafond } from '../economie';
import { equipeStands } from '../stands';
import { dilemmes } from '../monoplaces/dilemmes';
import { propositions } from '../technique';
import { federation } from '../politique';
import { POSTES_INDIVIDUALISES } from '../../balance/monde';
import { ecuriesActives } from '../saison/performance';
import { domainePoste, ecurieDuJoueur, iaDecide, type DomaineDelegue } from './acces';
import type { Conference } from '../../model/types';
import { LIBELLES_QUESTIONS } from '../medias/libelles';

export * from './acces';

const r1 = (x: number) => Math.round(x * 10) / 10;
const nomDe = (p: Personne) => `${p.prenom} ${p.nom}`;
const ecurieDe = (monde: Monde, id: string) => table(monde, TABLES.ecuries)[id] as unknown as Ecurie | undefined;
const personneDe = (monde: Monde, id: string) => table(monde, TABLES.personnes)[id] as unknown as Personne | undefined;

/** Domaines que le joueur peut déléguer (les deux derniers ont leur drapeau propre, phases 8b et 8d). */
export const DOMAINES_DELEGATION = ['pilotes', 'personnel', 'recherche', 'stands', 'academie', 'politique', 'communication', 'commercial'] as const;
export type DomaineJoueur = (typeof DOMAINES_DELEGATION)[number];

/** Le domaine est-il délégué (décidé par l'équipe avec les règles de l'IA) ? */
export function estDelegue(monde: Monde, e: Ecurie, domaine: DomaineJoueur): boolean {
  if (domaine === 'recherche') return !!e.delegationRecherche;
  if (domaine === 'stands') { const eq = equipeStands(monde, e.id); return eq ? !!eq.delegation : !!e.delegations?.stands; }
  return iaDecide(e, domaine);
}

/** Le manager incarné par le joueur, s'il dirige une écurie. */
export function managerJoueur(monde: Monde): Personne | undefined {
  return monde.joueur ? personneDe(monde, monde.joueur.personne) : undefined;
}

/* ------------------------------------------------------------------ Commandes */

const texte = (x: unknown) => (typeof x === 'string' ? x.trim() : '');

export const commandePrendreEcurie: DefinitionCommande = {
  type: 'joueur.prendre_ecurie',
  valider(monde, c) {
    if (monde.joueur) return 'Une écurie est déjà dirigée par le joueur dans cette partie.';
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || e.statut !== 'active' || !ecuriesActives(monde).some((x) => x.id === e.id)) return 'Écurie inconnue.';
    if ((Object.values(table(monde, TABLES.ecuries)) as unknown as Ecurie[]).some((x) => x.pilotee)) return 'Une écurie est déjà dirigée par un joueur.';
    const prenom = texte(c.parametres['prenom']), nom = texte(c.parametres['nom']);
    if (!prenom || !nom) return 'Indiquer le prénom et le nom du manager.';
    if (prenom.length > 30 || nom.length > 30) return 'Prénom et nom : 30 caractères au plus.';
    const portrait = c.parametres['portrait'];
    if (portrait !== undefined && (typeof portrait !== 'string' || !MANAGER_JOUEUR.portrait.test(portrait))) return 'Visage du manager inconnu.';
    const age = c.parametres['age'];
    if (age !== undefined && (!Number.isInteger(age) || (age as number) < MANAGER_JOUEUR.ageMin || (age as number) > MANAGER_JOUEUR.ageMax)) return `Âge : de ${MANAGER_JOUEUR.ageMin} à ${MANAGER_JOUEUR.ageMax} ans.`;
    // D-300 : pilote parti (retraité, ou titulaire dont le contrat tombe avec l'ancien team principal) et profils étudiés.
    const lie = c.parametres['pilotePart'];
    if (lie !== undefined) {
      const pl = typeof lie === 'string' ? personneDe(monde, lie) : undefined;
      if (!pl || !pl.poste.startsWith('pilote') || (pl.statut === 'actif' && pl.ecurie !== e.id)) return 'Pilote parti : un pilote retraité, libre, ou titulaire de l’écurie.';
    }
    const liste = c.parametres['listeCourte'];
    if (liste !== undefined && (!Array.isArray(liste) || liste.length > BAQUET_LIBERE.tailleListe || liste.some((x) => typeof x !== 'string'))) return `Profils étudiés : ${BAQUET_LIBERE.tailleListe} identifiants au plus.`;
    return null;
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie'])) as Ecurie;
    const annee = monde.date.annee;
    const ancien = teamPrincipal(monde, e.id);
    const ancienContrat = ancien ? contratEmploi(monde, ancien.id) : undefined;
    // Le manager : une personne comme les autres (relations, jugement du conseil), aux couches cachées neutres.
    const p = genererPersonne(monde, 'team_principal', e, 'actif');
    p.joueur = true;
    p.prenom = texte(c.parametres['prenom']);
    p.nom = texte(c.parametres['nom']);
    const nat = texte(c.parametres['nationalite']);
    if (nat) p.nationalite = nat.slice(0, 3).toUpperCase();
    if (typeof c.parametres['portrait'] === 'string') p.portrait = c.parametres['portrait'];
    p.anneeNaissance = annee - (typeof c.parametres['age'] === 'number' ? (c.parametres['age'] as number) : MANAGER_JOUEUR.age);
    p.dateNaissance = String(p.anneeNaissance);
    for (const k of Object.keys(p.traits)) p.traits[k] = MANAGER_JOUEUR.trait;
    for (const k of Object.keys(p.valeurs)) p.valeurs[k] = MANAGER_JOUEUR.valeur;
    p.competences = {};
    for (const k of [...(COMPETENCES_PAR_POSTE['team_principal'] ?? []), ...COMPETENCES_TRANSVERSALES]) p.competences[k] = MANAGER_JOUEUR.competence;
    p.potentiel = MANAGER_JOUEUR.competence;
    p.aspirations = [];
    const arrivee = ajouterEvenement(monde, {
      type: 'joueur.prise_de_fonction', acteurs: [{ id: p.id, role: 'personne' }, { id: e.id, role: 'organisation' }, ...(ancien ? [{ id: ancien.id, role: 'remplace' }] : [])],
      importance: 4, visibilite: 'public', contexte: { ancien: ancien?.id ?? null },
      texte: `${nomDe(p)} prend la tête ${deNom(e.nom)}${ancien ? `, à la place ${deNom(nomDe(ancien))}` : ''}.`,
    });
    // L'ancien team principal part (rupture à l'initiative de l'employeur : indemnité versée, comme pour l'IA).
    if (ancien && ancienContrat) liberer(monde, ancien, ancienContrat, 'rupture_employeur', [arrivee.id]);
    creerContrat(monde, p, e.id, 'team_principal', annee, MANAGER_JOUEUR.dureeContratAnnees, ancienContrat?.salaireMEUR ?? valeurMarche(monde, p), false);
    const baquet = libererBaquet(monde, e, c.parametres['pilotePart'], c.parametres['listeCourte'], arrivee.id);
    e.pilotee = true;
    e.delegations = { ...DELEGATIONS_DEFAUT, stands: DELEGATION_STANDS_DEFAUT };
    e.delegationRecherche = DELEGATION_RECHERCHE_DEFAUT;
    const eq = equipeStands(monde, e.id);
    if (eq) eq.delegation = DELEGATION_STANDS_DEFAUT;
    monde.joueur = { personne: p.id, ecurie: e.id, depuis: { ...monde.date }, etat: 'actif', saisons: [], carriere: [{ ecurie: e.id, debut: annee }], ...(baquet ? { baquet } : {}) };
    // D-314 : le président fixe son plan dès la prise de fonction (le tutoriel et l'écran Direction l'affichent).
    assurerPlanPresident(monde, e);
  },
};

/**
 * D-300 : baquet libre à la prise de fonction (porteur, 09/12) : le contrat du pilote parti était lié à l'ancien team principal ; il part
 * avec lui, sans indemnité, puis prend sa retraite. Le directeur sportif
 * a déjà étudié des profils pour le remplacer : ceux des données d'abord (s'ils sont encore pilotes), puis les meilleurs pilotes libres,
 * jusqu'à BAQUET_LIBERE.tailleListe ; l'écurie les connaît à fond (estimations exactes au marché).
 */
function libererBaquet(monde: Monde, e: Ecurie, lie: unknown, listeBrute: unknown, cause: string): EtatJoueurBaquet | undefined {
  const pl = typeof lie === 'string' ? personneDe(monde, lie) : undefined;
  const cl = pl ? contratEmploi(monde, pl.id) : undefined;
  // Porteur (09/12) : son contrat était lié à l'ancien team principal ; il part avec lui (sans indemnité), puis met fin à sa carrière.
  if (pl && cl && cl.organisation === e.id) {
    liberer(monde, pl, cl, 'clause_liee', [cause]);
    prendreRetraite(monde, pl, 'clause_liee');
  }
  if ((!pl && !Array.isArray(listeBrute)) || placesLibres(monde, e.id, 'pilote_titulaire', monde.date.annee) <= 0) return undefined;
  const pilote = (p: Personne | undefined): p is Personne => !!p && !p.joueur && p.statut !== 'retraite' && p.id !== pl?.id && p.ecurie !== e.id && p.poste.startsWith('pilote') && assezAgePourLaF1(monde, p);
  const liste = (Array.isArray(listeBrute) ? listeBrute : []).map((x) => personneDe(monde, String(x))).filter(pilote).map((p) => p.id);
  const libres = idsTries(table(monde, TABLES.personnes)).map((id) => personneDe(monde, id)).filter(pilote)
    .filter((p) => p.statut === 'libre' && !liste.includes(p.id) && niveauMetier(p) >= BAQUET_LIBERE.noteMinimale && engageablePar(monde, p, e)) // D-316 : pas les affiliés d'une autre académie
    .sort((a, b) => niveauMetier(b) - niveauMetier(a) || (a.id < b.id ? -1 : 1));
  for (const p of libres) { if (liste.length >= BAQUET_LIBERE.tailleListe) break; liste.push(p.id); }
  const t = table(monde, TABLES.connaissances);
  for (const id of liste) {
    const cle = `${e.id}:${id}`;
    const k = (t[cle] as unknown as Connaissance | undefined) ?? { id: cle, ecurie: e.id, personne: id, niveau: 0 };
    k.niveau = BAQUET_LIBERE.niveauConnaissance;
    t[cle] = k as unknown as Entite;
  }
  return { annee: monde.date.annee, ...(pl ? { parti: pl.id } : {}), liste };
}

type EtatJoueurBaquet = NonNullable<NonNullable<Monde['joueur']>['baquet']>;

function validerJoueur(monde: Monde, auteur: string, idEcurie: string): string | null {
  if (!monde.joueur || monde.joueur.etat !== 'actif') return 'Aucune écurie dirigée par le joueur.';
  if (monde.joueur.ecurie !== idEcurie) return 'Le joueur ne dirige pas cette écurie.';
  const tp = teamPrincipal(monde, idEcurie);
  if (!tp || tp.id !== auteur) return 'Seul le team principal de l’écurie peut faire cela.';
  return null;
}

export const commandeDeleguerJoueur: DefinitionCommande = {
  type: 'joueur.deleguer',
  valider(monde, c) {
    const v = validerJoueur(monde, c.auteur, String(c.parametres['ecurie'] ?? ''));
    if (v) return v;
    if (!(DOMAINES_DELEGATION as readonly string[]).includes(String(c.parametres['domaine']))) return `Domaine inconnu (${DOMAINES_DELEGATION.join(', ')}).`;
    // Audit 10.9 : sans écran de commande pour l'académie (places, missions de repérage), la reprendre la figerait : elle reste
    // confiée à l'équipe jusqu'à l'arrivée de cet écran.
    if (c.parametres['domaine'] === 'academie' && c.parametres['actif'] === false) return 'L’académie reste confiée à votre équipe : ses commandes arriveront avec son écran.';
    return typeof c.parametres['actif'] === 'boolean' ? null : 'Préciser actif : vrai ou faux.';
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie'])) as Ecurie;
    const domaine = String(c.parametres['domaine']) as DomaineJoueur;
    const actif = c.parametres['actif'] === true;
    if (domaine === 'recherche') e.delegationRecherche = actif;
    else {
      (e.delegations ??= {})[domaine as DomaineDelegue | 'stands'] = actif;
      const eq = domaine === 'stands' ? equipeStands(monde, e.id) : undefined;
      if (eq) eq.delegation = actif;
    }
    if (actif && (domaine === 'pilotes' || domaine === 'personnel')) reprendreDossiers(monde, e, domaine, c.auteur);
    // Audit 10.18 : changer une délégation est inscrit comme un fait.
    ajouterEvenement(monde, { type: 'joueur.delegation', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: e.id, role: 'organisation' }], importance: 1, visibilite: 'prive', contexte: { domaine, actif } });
  },
};

/**
 * Audit de la phase 10 (arbitrage du porteur) : en déléguant les pilotes ou le personnel, le joueur confie aussi ses négociations
 * en cours (elles sont abandonnées, avec un fait qui le dit) ; son équipe reprend les fins de contrat de la saison si leur moment
 * habituel est déjà passé (personnel : semaine des négociations ; pilotes : ouverture du marché).
 */
function reprendreDossiers(monde: Monde, e: Ecurie, domaine: 'pilotes' | 'personnel', auteur: string): void {
  const negos = table(monde, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>;
  for (const id of Object.keys(negos).sort()) {
    const c = table(monde, TABLES.contrats)[id] as unknown as Contrat | undefined;
    if (!c || c.organisation !== e.id || domainePoste(c.poste) !== domaine) continue;
    delete negos[id];
    const p = personneDe(monde, c.personne);
    ajouterEvenement(monde, {
      type: 'negociation.confiee', acteurs: [{ id: auteur, role: 'auteur' }, { id: c.personne, role: 'personne' }, { id: e.id, role: 'organisation' }],
      importance: 1, visibilite: 'prive', contexte: { contrat: id, domaine },
      texte: `La négociation avec ${p ? nomDe(p) : c.personne} est confiée à l'équipe (domaine délégué).`,
    });
  }
  const tp = teamPrincipal(monde, e.id);
  if (!tp) return;
  if (domaine === 'personnel' && monde.date.semaine > SEMAINE_NEGOCIATIONS && monde.date.semaine < SEMAINE_FIN_CONTRATS) {
    for (const c of (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).filter((x) => x.organisation === e.id && x.type === 'emploi' && x.statut === 'actif' && x.fin === monde.date.annee && !x.nonProlonge && domainePoste(x.poste) === 'personnel' && x.personne !== tp.id).sort((a, b) => (a.id < b.id ? -1 : 1))) {
      deciderProlongation(monde, c, tp);
    }
  }
  if (domaine === 'pilotes') reprendreProlongationsPilotes(monde, e.id);
}

/** Borne haute du budget de développement que le joueur peut fixer (M€). */
export function budgetMaxJoueur(monde: Monde): number {
  return budgetMaxDeveloppement(monde);
}

export const commandeBudgetDeveloppement: DefinitionCommande = {
  type: 'budget.developpement',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    const tp = teamPrincipal(monde, id);
    if (!tp || tp.id !== c.auteur) return 'Seul le team principal fixe le budget de développement.';
    if (!financesDe(monde, id)) return 'Écurie sans comptes.';
    const m = c.parametres['montant'];
    if (typeof m !== 'number' || !Number.isFinite(m)) return 'Montant invalide.';
    if (m < DEVELOPPEMENT_MINIMUM) return `Le développement ne descend pas sous ${DEVELOPPEMENT_MINIMUM} M€ par an.`;
    if (m > budgetMaxJoueur(monde)) return `Au plus ${budgetMaxJoueur(monde)} M€ par an.`;
    // D-166 : modifiable à tout moment ; la progression suit l'argent réellement payé (le contournement du constat 5.1 n'a plus d'intérêt).
    return null;
  },
  appliquer({ monde }, c) {
    const id = String(c.parametres['ecurie']);
    const fi = financesDe(monde, id)!;
    const avant = fi.budget.developpementMEUR;
    fi.budget.developpementMEUR = r1(Number(c.parametres['montant']));
    fi.budget.strategie = 'choix_du_team_principal';
    // Audit 10.2 : le choix vaut pour la saison en cours, ou pour la suivante si le budget annuel n'est pas encore bâti ; le budget
    // annuel le garde au lieu de l'écraser.
    fi.budget.choixTP = { annee: monde.date.annee, montantMEUR: fi.budget.developpementMEUR };
    ajouterEvenement(monde, {
      type: 'finances.budget_modifie', acteurs: [{ id: c.auteur, role: 'auteur' }, { id, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { avant, apres: fi.budget.developpementMEUR },
      texte: `Budget de développement porté de ${avant} à ${fi.budget.developpementMEUR} M€ pour ${monde.date.annee}.`,
    });
  },
};

/* ------------------------------------------------------------------ D-168 : « ne pas répondre » */

/**
 * Le team principal choisit de ne pas répondre à une demande (augmentation, départ, contre-proposition de fin de contrat).
 * C'est une décision : la personne la vit comme un refus (mêmes conséquences que le silence au bout du délai), tout de suite.
 */
export const commandeIgnorerDemande: DefinitionCommande = {
  type: 'demande.ignorer',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    const tp = teamPrincipal(monde, id);
    if (!tp || tp.id !== c.auteur) return 'Seul le team principal répond aux demandes.';
    const contrat = contratEmploi(monde, String(c.parametres['personne'] ?? ''));
    if (!contrat || contrat.organisation !== id) return 'Cette personne ne travaille pas pour l’écurie.';
    const demande = c.parametres['demande'];
    if (demande === 'augmentation') return contrat.demandeAugmentation !== undefined ? null : 'Aucune demande d’augmentation en attente.';
    if (demande === 'depart') return contrat.demandeDepart && !contrat.demandeDepart.refusee ? null : 'Aucune demande de départ en attente.';
    if (demande === 'contre_offre') return (table(monde, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>)[contrat.id] ? null : 'Aucune contre-proposition en attente.';
    return 'Demande inconnue (augmentation, depart ou contre_offre).';
  },
  appliquer({ monde }, c) {
    const id = String(c.parametres['ecurie']);
    const tp = teamPrincipal(monde, id)!;
    const contrat = contratEmploi(monde, String(c.parametres['personne']))!;
    const p = table(monde, TABLES.personnes)[contrat.personne] as unknown as Personne;
    const demande = String(c.parametres['demande']);
    const evt = ajouterEvenement(monde, {
      type: 'demande.sans_reponse', acteurs: [{ id: tp.id, role: 'auteur' }, { id: p.id, role: 'cible' }, { id, role: 'organisation' }], importance: 1, visibilite: 'prive',
      contexte: { demande }, texte: `${tp.prenom} ${tp.nom} laisse sans réponse la demande ${deNom(p.prenom)} ${p.nom}.`,
    });
    if (demande === 'augmentation') repondreAugmentation(monde, tp, p, false, false);
    else if (demande === 'depart') repondreDepart(monde, tp, p, false);
    else {
      delete (table(monde, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>)[contrat.id];
      nePasProlonger(monde, contrat, tp.id, 'contre-proposition laissée sans réponse', [evt.id]);
    }
  },
};

/* ------------------------------------------------------------------ Décisions en attente (consultation) */

export interface DecisionEnAttente {
  type: 'budget_pieces' | 'baquet_libre' | 'rachat' | 'proposition_personnel' | 'contre_offre' | 'augmentation' | 'depart' | 'fin_contrat' | 'poste_vacant' | 'offre_marche' | 'vote_reglement' | 'election' | 'vote_federation' | 'conference' | 'offre_sponsor' | 'operation_sponsor' | 'dilemme_technique' | 'a_fabriquer' | 'piece_abimee' | 'element_use' | 'preparation_moteur' | 'sans_ingenieur' | 'budget_mecanique' | 'architecture';
  /** Phase 11c : offre de contrat ou opération exceptionnelle d'un sponsor. */
  offreSponsor?: string;
  /** D-216 (B1) : offre de rachat d'un de nos contrats, en attente de notre accord. */
  offreMarche?: string;
  /** Phase 12b : dilemme technique (alerte d'un responsable, événement de conception). */
  dilemme?: string;
  operation?: string;
  /** Phase 11 : question de la presse en attente (identifiant de la conférence). */
  conference?: string;
  titre: string;
  detail: string;
  /** Ce qui se passe sans décision du joueur. */
  consequence: string;
  echeance?: DateJeu;
  urgente: boolean;
  /**
   * D-168 : décision qui bloque l'avance du temps tant que le joueur n'a pas répondu (accepter, refuser ou « ne pas répondre »),
   * comme dans Football Manager. Seules les demandes de personnes d'un domaine NON délégué bloquent.
   */
  bloquante: boolean;
  personne?: string;
  contrat?: string;
  poste?: Poste;
}

const rang = (d: DateJeu) => rangSemaine(d);

/**
 * D-368 : ajout possible au budget de développement annuel (M€) : place sous le plafond et budget maximal, et trésorerie gardée au-dessus
 * de `RAPPEL_BUDGET_PIECES.margeTresorerieMEUR`, aujourd'hui comme dans la prévision de fin d'année. Contrôle qualité (27/12) : la hausse
 * peut être dépensée tout de suite en pièces (budget libre), elle n'est donc pas étalée sur les écritures restantes. 0 sans Grand Prix
 * restant cette saison (relever le budget ne servirait plus).
 */
export function ajoutBudgetJoueur(monde: Monde, idEcurie: string): number {
  const prev = previsionFinances(monde, idEcurie);
  if (!prev || prev.periodesRestantes <= 0) return 0;
  const restants = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as { saison: number; termine?: boolean }[]).filter((g) => g.saison === monde.date.annee && !g.termine).length;
  if (restants === 0) return 0;
  // Le budget de pièces déjà libre peut être dépensé à tout moment, puis payé : il compte comme déjà engagé (sinon le rappel proposerait
  // encore la même somme juste après la hausse, avant l'écriture comptable).
  const parTresorerie = Math.min(prev.tresorerie.maintenant, prev.tresorerie.finAvantDividendes) - RAPPEL_BUDGET_PIECES.margeTresorerieMEUR - Math.max(0, enveloppeRestante(monde, idEcurie));
  return Math.round(Math.max(0, Math.min(ajoutBudgetPossible(monde, idEcurie), parTresorerie)) * 10) / 10;
}

/** Ce qui attend une décision du joueur pour son écurie (aucun effet sur l'état). */
export function decisionsEnAttente(monde: Monde, idEcurie = ecurieDuJoueur(monde)): DecisionEnAttente[] {
  if (!idEcurie) return [];
  const e = ecurieDe(monde, idEcurie);
  if (!e) return [];
  const res: DecisionEnAttente[] = [];
  const maintenant = rang(monde.date);
  const urgente = (d?: DateJeu) => !!d && rang(d) - maintenant <= URGENCE_SEMAINES;
  const annee = monde.date.annee;
  const contrats = (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).filter((c) => c.organisation === idEcurie && c.type === 'emploi');
  const negos = table(monde, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>;
  const tp = teamPrincipal(monde, idEcurie);
  // D-300 : baquet libéré à la prise de fonction : choix bloquant tant qu'aucune offre n'attend de réponse (une offre en cours laisse
  // avancer le temps, la réponse vient au passage suivant du marché).
  if (baquetAuJoueur(monde, idEcurie) && placesLibres(monde, idEcurie, 'pilote_titulaire', annee) > 0) {
    const enCours = offresMarche(monde).some((o) => o.ecurie === idEcurie && o.poste === 'pilote_titulaire' && o.debut === annee && o.statut === 'en_attente');
    if (!enCours) {
      const parti = monde.joueur?.baquet?.parti ? personneDe(monde, monde.joueur.baquet.parti) : undefined;
      const raison = parti ? `${nomDe(parti)} est parti avec l’ancien team principal${parti.statut === 'retraite' ? ', puis a pris sa retraite' : ''}. ` : '';
      // Contrôle de nuit (09/12) : un pilote qui fait une contre-proposition n'a pas répondu ; le joueur doit le savoir ici même.
      const contre = offresMarche(monde).find((o) => o.ecurie === idEcurie && o.poste === 'pilote_titulaire' && o.debut === annee && o.statut === 'contre_offre');
      const cp = contre ? personneDe(monde, contre.personne) : undefined;
      const detail = cp && contre
        ? `${raison}${nomDe(cp)} fait une contre-proposition : ${contre.salaireDemande !== undefined ? `il demande ${contre.salaireDemande} M€ par an (votre offre : ${contre.salaireMEUR} M€).` : `le salaire lui convient, ce sont les autres conditions qui coincent${contre.raisons?.length ? ` (${contre.raisons.slice(0, 2).join(' ; ')})` : ''}.`} Faites-lui une nouvelle offre, ou faites une offre à un autre pilote.`
        : `${raison}Le directeur sportif a étudié des profils : faites une offre à l’un d’eux, ou à un autre pilote libre.`;
      res.push({ type: 'baquet_libre', titre: `Choisir notre pilote ${annee}`, detail, consequence: 'Le temps ne peut pas avancer tant qu’aucune offre n’est en cours.', urgente: true, bloquante: true, poste: 'pilote_titulaire', ...(cp ? { personne: cp.id } : {}) });
    }
  }
  for (const c of contrats) {
    if (c.statut !== 'actif') continue;
    const p = personneDe(monde, c.personne);
    if (!p || p.id === tp?.id) continue;
    const delegue = iaDecide(e, domainePoste(c.poste));
    const n = negos[c.id];
    if (n) {
      const ech = { annee, semaine: SEMAINE_FIN_CONTRATS };
      res.push({ type: 'contre_offre', titre: `${nomDe(p)} : contre-proposition`, detail: `Demande ${n.salaireDemande} M€ par an sur ${n.dureeAnnees} an(s).`, consequence: 'Sans nouvelle offre, le contrat se termine à son échéance.', echeance: ech, urgente: urgente(ech), bloquante: !delegue, personne: p.id, contrat: c.id, poste: c.poste });
    }
    if (c.demandeAugmentation !== undefined && !delegue) {
      res.push({ type: 'augmentation', titre: `${nomDe(p)} demande une augmentation`, detail: `Salaire actuel ${c.salaireMEUR} M€, demande ${c.demandeAugmentation} M€.`, consequence: `Sans réponse en ${DEMANDE_AUGMENTATION.delaiReponseSemaines} semaines, la demande vaut refus.`, urgente: false, bloquante: true, personne: p.id, contrat: c.id, poste: c.poste });
    }
    if (c.demandeDepart && !c.demandeDepart.refusee && !delegue) {
      // Audit de la phase 10 : calendrier du moteur (avant : semaine 44 + 8 semaines donnait la semaine 52 de l'année suivante).
      const ech = ajouterSemaines(c.demandeDepart.depuis, DEMANDES_DEPART.delaiReponseSemaines);
      res.push({ type: 'depart', titre: `${nomDe(p)} demande à partir`, detail: `Départ à l’amiable contre une indemnité de ${c.demandeDepart.indemnite} M€.`, consequence: `Sans réponse en ${DEMANDES_DEPART.delaiReponseSemaines} semaines, la demande vaut refus.`, echeance: ech, urgente: urgente(ech), bloquante: true, personne: p.id, contrat: c.id, poste: c.poste });
    }
    // Bilan Cadilac : une personne qui a annoncé sa retraite n'est plus à prolonger (avant : décision proposée et laissée en attente).
    if (c.fin === annee && !c.nonProlonge && !n && !delegue && p.retraiteAnnoncee === undefined && monde.date.semaine < SEMAINE_FIN_CONTRATS) {
      const ech = { annee, semaine: SEMAINE_FIN_CONTRATS };
      res.push({ type: 'fin_contrat', titre: `Contrat ${deNom(nomDe(p))} : fin ${annee}`, detail: `${posteEnMots(c.poste)}, ${c.salaireMEUR} M€ par an.`, consequence: 'Sans prolongation, la personne part en fin de saison.', echeance: ech, urgente: urgente(ech), bloquante: false, personne: p.id, contrat: c.id, poste: c.poste });
    }
  }
  // D-302 : pilote titulaire sans ingénieur de piste (le joueur affecte toujours lui-même ses ingénieurs).
  for (const p of pilotesSansIngenieur(monde, idEcurie)) {
    res.push({ type: 'sans_ingenieur', titre: `${nomDe(p)} n’a pas d’ingénieur de piste`, detail: ingenieursPiste(monde, idEcurie).length ? 'Affectez-lui un ingénieur de piste (écran Équipe, carte « Binômes »).' : 'Aucun ingénieur de piste dans l’équipe : recrutez-en un sur le marché du personnel.', consequence: 'Sans ingénieur, sa voiture est moins bien réglée aux essais libres et l’usure des pneus moins bien estimée.', urgente: false, bloquante: false, personne: p.id, poste: 'ingenieur_piste' });
  }
  // Postes encore à pourvoir pour la saison suivante (contrats et pré-accords comptés).
  const suivante = annee + 1;
  for (const { poste } of POSTES_INDIVIDUALISES) {
    if (poste === 'team_principal' || iaDecide(e, domainePoste(poste))) continue;
    const libres = placesLibres(monde, idEcurie, poste as Poste, suivante);
    // Audit de la phase 10 : seulement tant que le marché permet d'agir (avant : affiché jusqu'en semaine 49, échéance dépassée).
    if (libres > 0 && monde.date.semaine <= FENETRE.fin) {
      const ech = { annee, semaine: FENETRE.fin };
      res.push({ type: 'poste_vacant', titre: `${libres > 1 ? `${libres} places` : 'Une place'} à pourvoir en ${suivante} : ${posteEnMots(String(poste))}`, detail: MERCATO.ouvertToutLAnnee ? 'Le marché est ouvert toute l’année ; les autres écuries recrutent surtout de l’été à l’automne.' : 'Recrutement possible pendant l’ouverture du marché.', consequence: 'Sans recrutement, un remplaçant est engagé d’office en fin de saison.', echeance: ech, urgente: urgente(ech), bloquante: false, poste: poste as Poste });
    }
  }
  // D-216 (B1) : offres de rachat de nos contrats (pilotes ou personnel non délégués) : bloquantes, comme une demande de départ.
  for (const o of offresMarche(monde)) {
    if (o.beneficiaireIndemnite !== idEcurie || o.accordEmployeur !== 'en_attente' || o.statut !== 'en_attente' || iaDecide(e, domainePoste(o.poste))) continue;
    const p = personneDe(monde, o.personne);
    const acheteur = ecurieDe(monde, o.ecurie);
    if (!p || !acheteur) continue;
    const ech = ajouterSemaines({ annee: o.annee, semaine: o.semaine }, MERCATO.delaiOffreSemaines);
    res.push({ type: 'rachat', titre: `${acheteur.nom} veut racheter ${nomDe(p)}`, detail: `Indemnité proposée : ${o.indemniteMEUR} M€. Contrat offert : ${o.salaireMEUR} M€ par an sur ${o.dureeAnnees} an(s), à partir de ${o.debut}.`, consequence: 'Sans réponse, l’offre expire et la personne reste.', echeance: ech, urgente: urgente(ech), bloquante: true, personne: p.id, offreMarche: o.id, poste: o.poste });
  }
  // D-216 (B2) : remplacements proposés par l'équipe déléguée (personnel).
  for (const pp of e.propositionsPersonnel ?? []) {
    const c = personneDe(monde, pp.personne), r = pp.remplace ? personneDe(monde, pp.remplace) : undefined;
    if (!c || (pp.remplace && !r)) continue;
    // D-341 : un ingénieur de piste veut suivre le pilote que nous venons de signer.
    const suivi = pp.suitPilote ? personneDe(monde, pp.suitPilote) : undefined;
    if (suivi) {
      res.push({ type: 'proposition_personnel', titre: `${nomDe(c)} souhaite suivre ${nomDe(suivi)} chez vous`, detail: `Ingénieur de piste pour ${pp.debut}, ${pp.salaireMEUR} M€ par an sur ${pp.dureeAnnees} an(s)${r ? `, à la place ${deNom(nomDe(r))}` : ''}.`, consequence: 'Sans réponse, rien ne change.', urgente: false, bloquante: false, personne: c.id, poste: pp.poste });
      continue;
    }
    if (!r) continue;
    res.push({ type: 'proposition_personnel', titre: `Votre équipe propose de remplacer ${nomDe(r)}`, detail: `Par ${nomDe(c)} (${posteEnMots(pp.poste)}) pour ${pp.debut}, ${pp.salaireMEUR} M€ par an.`, consequence: 'Sans réponse, rien ne change.', urgente: false, bloquante: false, personne: c.id, poste: pp.poste });
  }
  // Offres du marché : contre-propositions reçues.
  for (const o of Object.values(table(monde, TABLES.offres)) as unknown as { id: string; ecurie: string; personne: string; statut: string; salaireMEUR: number; salaireDemande?: number; patience?: number }[]) {
    if (o.ecurie !== idEcurie || o.statut !== 'contre_offre') continue;
    const p = personneDe(monde, o.personne);
    if (!p) continue;
    // D-331 : la demande chiffrée de l'agent et sa patience restante.
    res.push({ type: 'offre_marche', titre: `${nomDe(p)} fait une contre-proposition`, detail: `Votre offre : ${o.salaireMEUR} M€ par an.${o.salaireDemande ? ` Il demande ${o.salaireDemande} M€.` : ''}${o.patience !== undefined ? ` Patience de son agent : ${o.patience}.` : ''}`, consequence: 'Sans nouvelle offre, la négociation s’arrête à la clôture du marché.', urgente: false, bloquante: false, personne: p.id });
  }
  // Votes (domaine politique non délégué).
  if (!iaDecide(e, 'politique')) {
    const props = propositions(monde);
    if (props.length && !props[0]!.votes?.[idEcurie] && monde.date.semaine <= CALENDRIER_REGLEMENT.semaineVote) {
      const ech = { annee, semaine: CALENDRIER_REGLEMENT.semaineVote };
      res.push({ type: 'vote_reglement', titre: 'Vote sur le prochain règlement', detail: `${props.length} réforme(s) proposée(s), ou prolongation du règlement actuel.`, consequence: 'Sans vote, l’écurie s’abstient.', echeance: ech, urgente: urgente(ech), bloquante: false });
    }
    const f = federation(monde);
    if (f && annee === f.finMandat && monde.date.semaine <= FEDERATION.semaineElection && !f.election?.votes[idEcurie]) {
      const ech = { annee, semaine: FEDERATION.semaineElection };
      res.push({ type: 'election', titre: 'Élection à la présidence de la fédération', detail: 'Une voix par écurie.', consequence: 'Sans vote, l’écurie s’abstient.', echeance: ech, urgente: urgente(ech), bloquante: false });
    }
    if (f?.vote && f.vote.annee === annee && monde.date.semaine <= AUTRES_VOTES.semaine && f.vote.votes[idEcurie] === undefined) {
      const ech = { annee, semaine: AUTRES_VOTES.semaine };
      res.push({ type: 'vote_federation', titre: 'Vote de la fédération', detail: `Sujet : ${f.vote.sujet === 'plafondMEUR' ? 'plafond budgétaire' : f.vote.sujet === 'grandsPrix' ? 'nombre de Grands Prix' : 'restrictions aérodynamiques'}, valeur proposée ${f.vote.valeur}.`, consequence: 'Sans vote, l’écurie s’abstient.', echeance: ech, urgente: urgente(ech), bloquante: false });
    }
  }
  // Phase 11 : questions de la presse (communication non déléguée).
  for (const c of Object.values(table(monde, TABLES.conferences)) as unknown as Conference[]) {
    if (c.ecurie !== idEcurie) continue;
    res.push({ type: 'conference', titre: 'La presse vous interroge', detail: LIBELLES_QUESTIONS[c.question], consequence: 'Sans réponse, le service de communication esquive la question.', echeance: c.echeance, urgente: urgente(c.echeance), bloquante: false, conference: c.id, ...(c.sujet && personneDe(monde, c.sujet) ? { personne: c.sujet } : {}) });
  }
  // Phase 11c : offres de contrat et opérations exceptionnelles des sponsors (domaine commercial non délégué).
  if (!iaDecide(e, 'commercial')) {
    for (const o of offresSponsors(monde, idEcurie)) {
      const s = table(monde, TABLES.sponsors)[o.sponsor] as unknown as { nom: string } | undefined;
      res.push({ type: 'offre_sponsor', titre: `${s?.nom ?? 'Un sponsor'} : offre de sponsor ${o.rang === 'titre' ? 'titre' : 'principal'}`, detail: `${o.variantes.length} variante${o.variantes.length > 1 ? 's' : ''}, de ${Math.min(...o.variantes.map((v) => v.fixeMEUR))} à ${Math.max(...o.variantes.map((v) => v.fixeMEUR))} M€ de fixe par an.`, consequence: 'Sans réponse, votre directeur commercial choisit à l’échéance.', echeance: o.echeance, urgente: urgente(o.echeance), bloquante: false, offreSponsor: o.id });
    }
    for (const op of operationsSponsors(monde, idEcurie)) {
      if (op.statut !== 'proposee') continue;
      const s = table(monde, TABLES.sponsors)[op.sponsor] as unknown as { nom: string } | undefined;
      const p = op.pilote ? personneDe(monde, op.pilote) : undefined;
      res.push({ type: 'operation_sponsor', titre: `${s?.nom ?? 'Un sponsor'} propose une opération publicitaire`, detail: `${op.exploit === 'victoire' ? 'Première victoire' : op.exploit === 'podium' ? 'Premier podium' : 'Premier top 5'} depuis longtemps : ${p ? `avec ${nomDe(p)}` : 'pilote au choix'}, de ${Math.min(...op.formats.map((f) => f.montantMEUR))} à ${Math.max(...op.formats.map((f) => f.montantMEUR))} M€.`, consequence: 'Sans réponse avant le prochain Grand Prix, l’équipe décide.', echeance: op.echeance, urgente: urgente(op.echeance), bloquante: false, operation: op.id, ...(p ? { personne: p.id } : {}) });
    }
  }
  // Phase 12b : dilemmes techniques ; bloquants (D-170 Q10, interprétation « bloquant » à confirmer) quand la recherche n'est pas
  // déléguée (sinon le directeur technique les a déjà tranchés et ils n'apparaissent pas).
  for (const d of dilemmes(monde, idEcurie)) {
    res.push({ type: 'dilemme_technique', titre: d.famille === 'alerte' ? 'Alerte de votre responsable technique' : d.famille === 'imitation' ? 'Une piste chez un concurrent' : 'Décision technique', detail: d.texte, consequence: 'Sans réponse, la recommandation du responsable s’applique.', echeance: d.echeance, urgente: urgente(d.echeance), bloquante: true, dilemme: d.id });
  }
  // D-237 : versions conçues qui attendent leur fabrication (recherche non déléguée : sinon le directeur technique s'en charge).
  if (!(e.pilotee && e.delegationRecherche)) {
    const enFab = new Set((Object.values(table(monde, TABLES.fabrications)) as unknown as { ecurie: string; type: string }[]).filter((f) => f.ecurie === idEcurie).map((f) => f.type));
    // Audit v1.26 (e) : une version jugée moins bonne que ce que portent les deux voitures n'est plus présentée « à fabriquer » sans fin
    // (elle reste à l'atelier, visible dans l'onglet Fabrication).
    for (const p of (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.ecurie === idEcurie && x.conceptionSeule && !enFab.has(x.type)
      && Math.max(gainSurVoiture(monde, e, x, 1), gainSurVoiture(monde, e, x, 2)) > 0)) {
      res.push({ type: 'a_fabriquer', titre: `${PIECES[p.type as TypePiece]?.libelle ?? p.type} v${p.version} : prête à fabriquer`, detail: 'La version est conçue mais n’est sur aucune voiture.', consequence: 'Lancez sa fabrication dans Technique → Fabrication.', urgente: false, bloquante: false });
    }
  }
  // D-238 : pièces cassées en course et réparées en urgence (voiture moins performante tant qu'un exemplaire neuf n'est pas monté).
  for (const p of (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.ecurie === idEcurie && x.abimeeSur?.length)) {
    res.push({ type: 'piece_abimee', titre: `${PIECES[p.type as TypePiece]?.libelle ?? p.type} v${p.version} réparée en urgence (voiture ${p.abimeeSur!.join(' et ')})`, detail: 'Cassée dans un accident, sans pièce de réserve : la voiture est moins performante.', consequence: `Fabriquez un nouvel exemplaire (Technique → Fabrication), ou montez une pièce de réserve.${((c) => (c ? ` ${c}` : ''))(conseilBudgetFabrication(monde, idEcurie, p.type as TypePiece, p.abimeeSur!.length, 'normale'))}`, urgente: true, bloquante: false });
  }
  // D-245 : moteur, électrique ou boîte en fin de vie (le joueur dirige la technique ; sinon l'ingénieur change lui-même).
  const em = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (em && !em.delegationRecherche && usureActive(monde)) for (const n of [1, 2]) for (const t of TYPES_MECA) {
    const vie = vieMontee(monde, em, n, t);
    if (vie >= MECANIQUE.seuilRisque) continue;
    const pen = penaliteSiNeuf(monde, em, n, t);
    res.push({ type: 'element_use', titre: `${MECANIQUE.types[t].libelle} de la voiture ${n} usé (${Math.round(vie * 100)} %)`, detail: 'Sous 20 % de vie, le risque de panne monte fortement et la voiture perd du temps.', consequence: `Changez-le (Préparation des qualifications → Voitures, ou Technique) : un élément neuf ${pen ? `coûte ${pen} places de pénalité sur la grille` : 'est encore dans le quota'}, ou remontez un ancien élément.`, urgente: true, bloquante: false });
  }
  // D-320 : le budget de pièces ne couvre plus les éléments hors quota estimés d'ici la fin de saison (dépense obligatoire, payée même
  // budget vide). Information seule : rien ne change dans la simulation.
  if (em && usureActive(monde)) {
    const restants = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as { saison: number; termine?: boolean }[]).filter((g) => g.saison === monde.date.annee && !g.termine).length;
    const besoin = besoinMecaFinSaison(monde, em, restants), libre = enveloppeRestante(monde, idEcurie);
    if (besoin.coutMEUR > 0 && libre < besoin.coutMEUR) {
      const f = (x: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
      res.push({ type: 'budget_mecanique', titre: `Budget de pièces : il manque environ ${f(besoin.coutMEUR - Math.max(0, libre))} M€ pour les moteurs d'ici la fin de saison`,
        detail: `Il faudra encore environ ${besoin.elements} élément${besoin.elements > 1 ? 's' : ''} hors quota (moteur, électrique, boîte : ${f(besoin.coutMEUR)} M€ estimés, plus en cas d'accident) ; il reste ${f(libre)} M€ au budget de pièces. Ces remplacements sont payés même si le budget est vide.`,
        consequence: 'Gardez de la marge (moins de nouvelles pièces), ou relevez le budget de pièces (Finances). Sinon le budget passera sous zéro en fin de saison.', urgente: false, bloquante: false });
    }
  }
  // D-368 (testeur v1.99.28) : budget de pièces presque vide alors que le plafond et la trésorerie laissent de la place (information).
  if (em?.pilotee) {
    const R = RAPPEL_BUDGET_PIECES, libre = enveloppeRestante(monde, idEcurie), ajout = ajoutBudgetJoueur(monde, idEcurie);
    if (libre < R.libreMaxMEUR && ajout >= R.ajoutMinMEUR) {
      const f = (x: number) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
      res.push({ type: 'budget_pieces', titre: `Vous pouvez ajouter ${f(ajout)} M€ à la voiture cette année`,
        detail: `Il reste ${f(Math.max(0, libre))} M€ au budget de pièces. Le plafond de dépenses et la trésorerie permettent de relever le budget de développement d'environ ${f(ajout)} M€ (en gardant au moins ${R.margeTresorerieMEUR} M€ de trésorerie, aujourd'hui et en fin d'année, une fois le budget de pièces actuel dépensé).`,
        consequence: 'Sans changement, le développement de la voiture ralentit faute de budget de pièces. À régler dans Finances, « Budget de développement ».', urgente: false, bloquante: false });
    }
  }
  // D-344 : le directeur technique changerait d'architecture (même règle que l'IA) ; le joueur qui dirige la technique décide.
  const archi = em && em.pilotee && !em.delegationRecherche ? architectureConseillee(monde, em) : undefined;
  if (archi) res.push({ type: 'architecture', titre: `Votre directeur technique conseille de passer à l’architecture « ${archi.famille} »`, detail: `Les écuries qui l’ont adoptée ont environ ${archi.avance.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} point${archi.avance >= 2 ? 's' : ''} d’efficacité d’avance sur les pièces concernées, à force égale. Chantier de ${CHANGEMENT_ARCHITECTURE.dureeSemaines} semaines, ${CHANGEMENT_ARCHITECTURE.coutMEUR} M€, une seule fois par règlement.`, consequence: 'À vous de décider (Technique → Voiture → Architecture actuelle). Sans décision, rien ne change.', urgente: false, bloquante: false });
  // D-253 / D-254 : génération de moteurs annoncée : effort de préparation (usine) ou fournisseur à choisir (cliente).
  const prep = em && !em.delegationRecherche ? etatPreparationMoteur(monde, idEcurie) : null;
  if (prep && !prep.choisi) res.push({ type: 'preparation_moteur', titre: `Moteur ${prep.generation.annee} : choisir l'effort de préparation`, detail: 'À l’entrée en vigueur, les moteurs repartent d’une base commune, plus l’avance préparée, plus le hasard du pari technique.', consequence: `Votre directeur technique conseille : effort ${conseilMoteur(monde, idEcurie).effort ?? 'prudent'}. Sans décision ${GENERATIONS_MOTEUR.delaiConseilJoueur} semaines après l’annonce, c’est son choix qui s’applique (Technique → Recherche et avenir → Moteurs).`, urgente: false, bloquante: false });
  const gen = generationAnnoncee(monde);
  if (em && gen && !motoristeDeUsine(monde, idEcurie) && em.motoristeFutur?.generation !== gen.id) res.push({ type: 'preparation_moteur', titre: `Moteur ${gen.annee} : choisir notre motoriste`, detail: `Chaque motoriste fournit ${GENERATIONS_MOTEUR.maxEcuries} écuries au plus ; on choisit avant de savoir qui aura le meilleur moteur (rumeurs).`, consequence: `${(() => { const c = conseilMoteur(monde, idEcurie).motoriste; const n = c ? (table(monde, TABLES.motoristes)[c] as unknown as { nom: string } | undefined)?.nom : undefined; return n ? `Votre directeur technique conseille ${n}. ` : ''; })()}Sans signature ${GENERATIONS_MOTEUR.delaiConseilJoueur} semaines après l’ouverture des signatures (mi-mai ${gen.annee - GENERATIONS_MOTEUR.choixIAAvant}), il signe lui-même (Technique → Recherche et avenir → Moteurs).`, urgente: false, bloquante: false, echeance: { annee: gen.annee - GENERATIONS_MOTEUR.limiteAvant, semaine: GENERATIONS_MOTEUR.semaineLimite } });
  return res.sort((a, b) => Number(b.bloquante) - Number(a.bloquante) || Number(b.urgente) - Number(a.urgente) || (a.echeance ? rang(a.echeance) : 1e9) - (b.echeance ? rang(b.echeance) : 1e9));
}

/* ------------------------------------------------------------------ Suivi : fin de partie */

/** Le joueur a perdu son poste (licenciement par le conseil, rachat, contrat non prolongé) : il est sans poste (phase 14). */
export const systemeSuiviJoueur: Systeme = {
  nom: 'joueur.suivi',
  executer({ monde }) {
    const j = monde.joueur;
    if (!j || j.etat !== 'actif') return;
    const e = ecurieDe(monde, j.ecurie);
    const p = personneDe(monde, j.personne);
    if (e?.pilotee && p && p.statut === 'actif' && p.ecurie === j.ecurie) return;
    // Phase 14 (D-217) : la partie continue ; le manager est sans poste et attend des offres.
    j.etat = 'sans_poste';
    j.sansPosteDepuis = { ...monde.date };
    j.offres = [];
    let fin: string | undefined;
    // Audit 10.11 : la décision du conseil prime sur le simple fait « fin de contrat » qui la suit (sinon l'écran de fin de partie
    // n'expliquait pas le renvoi).
    const ids = Object.keys(monde.evenements).reverse();
    fin = ids.find((id) => monde.evenements[id]!.type === 'conseil.licenciement_joueur')
      ?? ids.find((id) => { const ev = monde.evenements[id]!; return ev.type === 'contrat.fin' && ev.acteurs.some((a) => a.id === j.personne); });
    if (e) { e.pilotee = false; delete e.delegations; e.delegationRecherche = false; delete e.consignesCourse; delete e.styleStrategie; delete e.programmesEssais; const fj = financesDe(monde, e.id); if (fj) delete fj.reserveCassesMEUR; /* réglages du joueur non laissés à l'IA (23/12, réserve des casses : audit final 25/12) */ const eq = equipeStands(monde, e.id); if (eq) eq.delegation = false; }
    if (p) {
      // Le manager redevient libre (jamais recruté par l'IA : il choisit lui-même ses offres, phase 14).
      if (p.statut === 'actif') { const c = contratEmploi(monde, p.id); if (c) liberer(monde, p, c, 'licenciement', fin ? [fin] : []); }
      p.statut = 'libre';
      p.ecurie = '';
    }
    const der = (j.carriere ??= [{ ecurie: j.ecurie, debut: j.depuis.annee }]).at(-1)!;
    if (der.fin === undefined) { der.fin = monde.date.annee; der.motif = fin && monde.evenements[fin]?.type === 'conseil.licenciement_joueur' ? 'renvoi' : 'depart'; }
    // Le poste de team principal est pourvu tout de suite, comme après tout licenciement.
    if (e && !teamPrincipal(monde, e.id)) pourvoirPostes(monde, true);
    const evt = ajouterEvenement(monde, {
      type: 'joueur.sans_poste', acteurs: [{ id: j.personne, role: 'personne' }, { id: j.ecurie, role: 'organisation' }], importance: 4, visibilite: 'public',
      causes: fin ? [fin] : [], texte: `${p ? nomDe(p) : 'Le manager'} quitte la tête ${deNom(e?.nom ?? 'son écurie')} et attend des offres.`,
    });
    j.evenementFin = evt.id;
  },
};

/** Personnes de l'écurie du joueur, triées par poste (pour l'interface). */
export function effectifJoueur(monde: Monde, idEcurie: string): Personne[] {
  const ordre = POSTES_INDIVIDUALISES.map((x) => x.poste as string);
  return idsTries(table(monde, TABLES.personnes)).map((id) => personneDe(monde, id)!).filter((p) => p.statut === 'actif' && p.ecurie === idEcurie)
    .sort((a, b) => (ordre.indexOf(a.poste) + 1 || 99) - (ordre.indexOf(b.poste) + 1 || 99) || (a.nom < b.nom ? -1 : 1));
}

/**
 * Commande du joueur exécutée tout de suite (entre deux semaines), pour une réponse immédiate à l'écran. Elle est journalisée
 * à la date courante : quand on rejoue, elle est réappliquée au début de la même semaine, donc au même moment de la simulation.
 */
export function executerCommandeJoueur(moteur: Moteur, monde: Monde, commande: Omit<Commande, 'source'>): ResultatCommande {
  const c: Commande = { ...commande, source: 'exterieur' };
  const r = moteur.commandes.executer(monde, c);
  if (r.ok) monde.journalCommandes.push({ date: { ...monde.date }, commande: structuredClone(c) });
  return r;
}

export function installerJoueur(moteur: Moteur): Moteur {
  moteur.ajouterSysteme(systemeSuiviJoueur);
  moteur.ajouterSysteme(systemeCarriereJoueur);
  moteur.commandes.enregistrer(commandePrendrePoste).enregistrer(commandeRefuserOffre).enregistrer(commandeRetraiteManager);
  moteur.commandes.enregistrer(commandePersonnaliserEcurie).enregistrer(commandePrendreEcurie).enregistrer(commandeDeleguerJoueur).enregistrer(commandeBudgetDeveloppement).enregistrer(commandeIgnorerDemande);
  return moteur;
}

export * from './livree';
export * from './carriere';
