/**
 * Phase 7a — marché des transferts des pilotes titulaires (docs/systemes/phase-7-marche-du-travail.md, D-116, D-117).
 *
 * - Fenêtre principale (semaines 26 à 48) : tous les deux semaines, les personnes répondent aux offres reçues, puis les écuries
 *   (IA) font de nouvelles offres d'après leur plan de personnel. Le joueur passe par les mêmes commandes, validées par les mêmes règles.
 * - Offres concurrentes : la personne compare toutes ses offres (utilité de la phase 4) ; jusqu'à trois tours de contre-offres.
 * - Débauchage (D-216, B1) : un contrat en cours ne se rompt jamais seul. L'écurie intéressée offre à l'employeur l'indemnité qu'il exige ;
 *   l'employeur accepte ou refuse (le joueur décide s'il gère le domaine, sinon la règle de l'IA). La personne ne répond qu'après l'accord
 *   de son employeur. Une IA qui refuse de céder un pilier tente de le prolonger en l'augmentant (contre-attaque). Un affilié d'académie
 *   se rachète de la même façon (levée de l'option prioritaire).
 * - Pré-accords : contrats qui commencent l'année suivante, ou celle d'après. Ils restent « signés » jusqu'à la semaine 50 de l'année
 *   qui précède leur début, où ils prennent effet (activerContratsSignes, appelée par les fins de contrat).
 * Le remplacement provisoire D-066 (pourvoirPostes) ne sert plus que de filet de sécurité en semaine 50.
 */

import { causesConnues, dernierFait, noterFaitDepart } from '../humain/causes';
import { AGE_MINIMAL_F1 } from '../../balance/carriere';
import { PRIME_CONTINUITE, PRIMES_PILOTES, SEMAINE_FIN_CONTRATS, STAR_NEGOCIATION, UTILITE } from '../../balance/contrats';
import { SOUVENIRS_DEPARTS } from '../../balance/departs';
import { CANDIDATURES, DEPART_GROUPE, PERSONNEL_MARCHE, RACHAT, RACHAT_EMPLOYEUR, VENTE_SOUS_CONTRAT, CONTRE_ATTAQUE, COUPS_PRECOCES, FENETRE, HORIZON, INERTIE_CONTRAT, MERCATO, NEGOCIATION_DIRECTE, OFFRE_MARCHE, PLAN_MARCHE, PREDATEUR, TOURS_MARCHE } from '../../balance/marche';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement, type Evenement } from '../../core/evenements';
import { nouvelIdentifiant } from '../../core/identifiants';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { tirageLocal, type Systeme } from '../../core/moteur';
import { TABLES, type ClauseSortie, type Contrat, type GrandPrix, type Saison, type Departement, type Ecurie, type Finances, type OffreMarche, type Personne, type Poste } from '../../model/types';
import { potentielEstime } from '../carriere/estimation';
import { changerMetier, niveauReconverti } from '../carriere/profil';
import { lireEvenement } from '../memoire';
import { ecuriesActives } from '../saison/performance';
import { affiliationDe } from '../juniors/academies';
import { TABLE_PROMESSES, type Promesse } from '../humain/promesses';
import {
  age, contexteScore, ecurie, evaluerOffre, forceEcurie, type ContexteScore, niveauMetier, repondre, scoreCandidat, teamPrincipal, texteRaisons, utiliteAlternative, valeurMarche, valeurOffre, type Offre,
} from '../humain/decision';
import { dureeMaxEffectif, lireConditions, motifRefusConseil, nombrePlaces, occupantsPour } from '../humain/effectifs';
import { candidatPour, contratEmploi, deciderProlongation, dureeContrat, liberer, nePasProlonger, proposerProlongation } from '../humain/contrats';
import { candidaturesSpontanees, commandeCandidature, planPersonnel, suivreSonPilote } from './personnel';
import { offrePiloteSoutenu } from './pilote-soutenu';
import { agentDe, apportCommercialPour, bonusPilotePayant, systemeCommercial, transfererSponsors } from './commercial';
import { AGENTS, PILOTES_PAYANTS } from '../../balance/commercial';
import { domainePoste, iaDecide } from '../joueur/acces';

const arrondi = (x: number) => Math.round(x * 10) / 10;
const POSTE_MARCHE: Poste = 'pilote_titulaire';
const NOMBRE_TITULAIRES = 2;
/** Phase 7b : postes ouverts au marché (pilotes titulaires et personnel technique et dirigeant). */
/** Bilan joueur n°2 (porteur, 30/11) : le poste de pilote de réserve s'ouvre aussi aux offres (une place par écurie). */
export const POSTES_MARCHE: readonly Poste[] = [POSTE_MARCHE, 'pilote_reserve', ...PERSONNEL_MARCHE.postes];
const estPilote = (poste: Poste) => poste === POSTE_MARCHE;

const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
// Performance (audit n°4) : tri par identifiant seulement là où l'ordre compte (prise d'effet), pas pour les recherches.
const contrats = (m: Monde) => Object.values(table(m, TABLES.contrats)) as unknown as Contrat[];
const contratsTries = (m: Monde) => idsTries(table(m, TABLES.contrats)).map((id) => table(m, TABLES.contrats)[id] as unknown as Contrat);
const finances = (m: Monde, idEcurie: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === idEcurie);
const nom = (m: Monde, id: string) => {
  const p = table(m, TABLES.personnes)[id] as unknown as Personne | undefined;
  return p ? `${p.prenom} ${p.nom}` : (ecurie(m, id)?.nom ?? id);
};

/** Valeur de marché comme pilote titulaire (un jeune ou un réserviste vaut ce que vaut le poste qu'on lui offre). */
export function valeurTitulaire(monde: Monde, p: Personne): number {
  return p.poste === POSTE_MARCHE ? valeurMarche(monde, p) : valeurMarche(monde, { ...p, poste: POSTE_MARCHE });
}

/** Phase 7b : valeur de marché au poste visé. */
export function valeurAuPoste(monde: Monde, p: Personne, poste: Poste): number {
  return p.poste === poste ? valeurMarche(monde, p) : valeurMarche(monde, { ...p, poste });
}

/** Années consécutives après `depuis` pour lesquelles l'écurie a encore une place de titulaire (pour borner une prolongation). */
export function anneesLibres(monde: Monde, idEcurie: string, depuis: number, max = 5, personne?: string): number {
  return personne ? dureeMaxEffectif(monde, idEcurie, personne, POSTE_MARCHE, depuis, max) : dureeMaxEffectif(monde, idEcurie, '', POSTE_MARCHE, depuis, max);
}

export function offresMarche(monde: Monde): OffreMarche[] {
  const t = table(monde, TABLES.offres);
  return idsTries(t).map((id) => t[id] as unknown as OffreMarche);
}

export function enFenetre(monde: Monde): boolean {
  if (parametre(monde, 'marche.toutLAnnee', MERCATO.ouvertToutLAnnee) > 0) return true;
  return monde.date.semaine >= FENETRE.debut && monde.date.semaine <= FENETRE.fin;
}

/** D-193 : pic d'activité de l'IA (l'ancienne fenêtre). */
export function enPicIA(monde: Monde): boolean {
  return monde.date.semaine >= FENETRE.debut && monde.date.semaine <= FENETRE.fin;
}

/** D-193 : une offre sans accord expire après MERCATO.delaiOffreSemaines semaines, ou dès que la saison qu'elle visait a commencé. */
export function expirerOffres(monde: Monde): void {
  const maintenant = monde.date.annee * 52 + monde.date.semaine;
  for (const o of offresMarche(monde)) {
    if (o.statut !== 'en_attente' && o.statut !== 'contre_offre') continue;
    if (maintenant - (o.annee * 52 + o.semaine) < MERCATO.delaiOffreSemaines && o.debut >= monde.date.annee && !(o.debut === monde.date.annee && o.annee < monde.date.annee)) continue;
    o.statut = 'expiree';
    ajouterEvenement(monde, {
      type: 'marche.offre_expiree', acteurs: [{ id: o.personne, role: 'personne' }, { id: o.decideur, role: 'auteur' }, { id: o.ecurie, role: 'organisation' }],
      importance: 1, visibilite: 'prive', contexte: { offre: o.id, salaire: o.salaireMEUR, debut: o.debut, salaireDemande: o.salaireDemande ?? null, poste: o.poste },
      texte: `L'offre de ${nom(monde, o.ecurie)} à ${nom(monde, o.personne)} expire sans accord.`,
    });
  }
}

/** Contrat signé (pas encore commencé) d'une personne. */
export function contratSigne(monde: Monde, idPersonne: string): Contrat | undefined {
  return contrats(monde).find((c) => c.personne === idPersonne && c.type === 'emploi' && c.statut === 'signe');
}

/** Pilotes titulaires assurés pour une saison donnée : contrats en cours qui la couvrent, plus contrats signés (règle commune, audit n°3). */
export function titulairesPour(monde: Monde, idEcurie: string, annee: number): string[] {
  return occupantsPour(monde, idEcurie, POSTE_MARCHE, annee);
}

/** Places de titulaire encore à pourvoir pour une saison (sans compter les offres en attente). */
export function besoinsPour(monde: Monde, idEcurie: string, annee: number): number {
  return Math.max(0, NOMBRE_TITULAIRES - titulairesPour(monde, idEcurie, annee).length);
}

/** Nombre d'offres simultanées en attente permises par le département recrutement. */
export function approchesMax(monde: Monde, idEcurie: string): number {
  const dep = (Object.values(table(monde, TABLES.departements)) as unknown as Departement[]).find((d) => d.ecurie === idEcurie && d.type === 'recrutement');
  return PLAN_MARCHE.approchesBase + Math.round((PLAN_MARCHE.approchesParNiveau * (dep?.niveauMoyen ?? 10)) / 20);
}

/** Indemnité exigée par une écurie pour libérer un pilote sous contrat (sans clause de rachat). */
export function indemniteExigee(monde: Monde, c: Contrat, acheteur: Ecurie, debut: number): number {
  const restant = Math.max(1, c.fin - debut + 1);
  const coequipiers = contrats(monde).filter((x) => x.type === 'emploi' && x.statut === 'actif' && x.organisation === c.organisation && x.poste === POSTE_MARCHE && x.personne !== c.personne);
  const p = table(monde, TABLES.personnes)[c.personne] as unknown as Personne;
  // Majoration « meilleur pilote » pour les pilotes ; un responsable est toujours le seul à son poste : majoration appliquée.
  const meilleur = c.poste !== POSTE_MARCHE || coequipiers.every((x) => niveauMetier(table(monde, TABLES.personnes)[x.personne] as unknown as Personne) <= niveauMetier(p));
  const majoration = 1 + (meilleur ? RACHAT.majorationMeilleur : 0) + RACHAT.majorationParPointPredateur * (acheteur.reputationPredateur ?? 0);
  return arrondi(Math.max(RACHAT.minimumMEUR, c.salaireMEUR * restant * RACHAT.multipleIndemnite * majoration));
}

/* ===================================================================== D-219 : stars et clause de sortie */

/** Rang de la star (1 à STAR_NEGOCIATION.nombreStars) parmi les pilotes en activité, ou 0 si ce n'est pas une star. */
export function rangStar(monde: Monde, p: Personne): number {
  if (!p.poste.startsWith('pilote') || p.statut === 'retraite') return 0;
  const tri = personnes(monde).filter((x) => x.statut === 'actif' && x.poste.startsWith('pilote') && !x.joueur)
    .map((x) => ({ id: x.id, n: niveauMetier(x) })).sort((a, b) => b.n - a.n || (a.id < b.id ? -1 : 1));
  const i = tri.slice(0, STAR_NEGOCIATION.nombreStars).findIndex((x) => x.id === p.id);
  return i + 1;
}

/** Rang de référence d'une écurie pour une star : classement constructeurs de la dernière saison terminée (sinon, rang de la voiture). */
export function rangReference(monde: Monde, idEcurie: string): number {
  const s = (Object.values(table(monde, TABLES.saisons)) as unknown as Saison[]).filter((x) => x.termine).sort((a, b) => b.annee - a.annee)[0];
  const r = s ? s.constructeurs.findIndex((c) => c.ecurie === idEcurie) + 1 : 0;
  if (r > 0) return r;
  const n = ecuriesActives(monde).length;
  return Math.round(1 + (1 - forceEcurie(monde, idEcurie)) * (n - 1));
}

/** D-219 : « X ne souhaite pas négocier avec votre écurie » (null : il écoute). Pas pour son écurie actuelle. */
export function motifRefusStar(monde: Monde, p: Personne, idEcurie: string): string | null {
  const r = rangStar(monde, p);
  if (!r || p.ecurie === idEcurie) return null;
  const seuil = STAR_NEGOCIATION.seuils[r - 1] ?? STAR_NEGOCIATION.seuils.at(-1)!;
  const rang = rangReference(monde, idEcurie);
  return rang > seuil ? `${p.prenom} ${p.nom} ne souhaite pas négocier avec votre écurie (${rang}e : il ne parle qu’aux ${seuil} premières).` : null;
}

/**
 * D-219 bis (porteur : « que ce soit le pilote qui impose ça ») — clause exigée par une star d'une écurie juste à la limite de son seuil :
 * au seuil même, « un podium la 1re saison » ; dans la zone au-dessus (STAR_NEGOCIATION.zoneClause), au moins « deux podiums en deux
 * saisons ». null : pas d'exigence (écurie bien classée, pilote non star, ou son écurie actuelle).
 */
export function clauseExigee(monde: Monde, p: Personne, idEcurie: string): ClauseSortie | null {
  const r = rangStar(monde, p);
  if (!r || p.ecurie === idEcurie) return null;
  const seuil = STAR_NEGOCIATION.seuils[r - 1] ?? STAR_NEGOCIATION.seuils.at(-1)!;
  const rang = rangReference(monde, idEcurie);
  if (rang === seuil) return 'podium_1';
  if (rang < seuil && rang > seuil - STAR_NEGOCIATION.zoneClause) return 'podiums_2';
  return null;
}

/** Une clause offerte satisfait-elle l'exigence ? « Un podium la 1re saison » protège plus le pilote : elle vaut aussi pour l'autre. */
const clauseSuffit = (exigee: ClauseSortie, offerte: unknown) => offerte === 'podium_1' || (exigee === 'podiums_2' && offerte === 'podiums_2');
const LIBELLE_CLAUSE: Record<ClauseSortie, string> = { podium_1: 'un podium la 1re saison', podiums_2: 'deux podiums sur les deux premières saisons' };

/** D-219 : la clause de sortie d'un contrat est-elle ouverte (de la fin de la saison jugée jusqu'au premier Grand Prix suivant) ? */
export function sortieLibre(monde: Monde, c: Contrat): boolean {
  const j = c.clauses.sortieLibreJusqua;
  if (!j) return false;
  if (monde.date.annee < j.annee) return true;
  if (monde.date.annee > j.annee) return false;
  return !(Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).some((g) => g.saison === j.annee && g.termine);
}

const podiumsDe = (monde: Monde, idPilote: string, annees: number[]) => (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[])
  .filter((g) => annees.includes(g.saison) && g.termine).reduce((n, g) => n + g.resultats.filter((r) => r.pilote === idPilote && r.position !== null && r.position <= 3).length, 0);

/** D-219 : jugement des clauses de sortie à la fin de la saison ; fermeture des fenêtres passées. */
export const systemeClausesSortie: Systeme = {
  nom: 'marche.clauses_sortie',
  executer({ monde }) {
    const s = table(monde, TABLES.saisons)[`ssn_${monde.date.annee}`] as unknown as Saison | undefined;
    for (const c of contrats(monde)) {
      if (c.type !== 'emploi' || c.statut !== 'actif') continue;
      if (c.clauses.sortieLibreJusqua && !sortieLibre(monde, c)) delete c.clauses.sortieLibreJusqua;
      const cl = c.clauses.sortieResultats;
      if (!cl || !s?.termine) continue;
      const derniere = cl.type === 'podium_1' ? cl.debut : cl.debut + 1;
      if (monde.date.annee !== derniere) continue;
      const annees = cl.type === 'podium_1' ? [cl.debut] : [cl.debut, cl.debut + 1];
      const podiums = podiumsDe(monde, c.personne, annees), requis = cl.type === 'podium_1' ? STAR_NEGOCIATION.podiumsPodium1 : STAR_NEGOCIATION.podiumsPodiums2;
      delete c.clauses.sortieResultats;
      if (podiums >= requis || c.fin <= monde.date.annee) continue;
      c.clauses.sortieLibreJusqua = { annee: monde.date.annee + 1, semaine: 0 };
      ajouterEvenement(monde, {
        type: 'marche.clause_sortie', acteurs: [{ id: c.personne, role: 'personne' }, { id: c.organisation, role: 'organisation' }], importance: 3, visibilite: 'public',
        contexte: { contrat: c.id, podiums, requis, type: cl.type },
        texte: `${nom(monde, c.personne)} n'a pas eu ses podiums avec ${nom(monde, c.organisation)} (${podiums} sur ${requis}) : sa clause de sortie lui permet de partir librement d'ici le premier Grand Prix de ${monde.date.annee + 1}.`,
      });
    }
  },
};

export interface Disponibilite {
  indemniteMEUR: number;
  beneficiaire?: string;
  /** Vrai si la personne est encore sous contrat (ou affiliée) à la date de début : il s'agit d'un débauchage. */
  debauchage: boolean;
}

/** Une personne peut-elle signer avec cette écurie pour la saison `debut`, et à quel prix pour son employeur actuel ? */
/**
 * Performance (audit n°4, mesuré : le marché parcourait tous les contrats pour chaque candidat, chaque écurie et chaque tour) :
 * index des contrats courants par personne, construit une fois par tour de marché. Lecture seule : il n'est utilisé
 * que pour noter les candidats ; toute offre reste validée sur l'état réel par la commande.
 */
export interface IndexContrats { emploi: Map<string, Contrat>; signe: Set<string>; affiliation: Map<string, Contrat> }
export function indexerContrats(monde: Monde): IndexContrats {
  const idx: IndexContrats = { emploi: new Map(), signe: new Set(), affiliation: new Map() };
  for (const c of contrats(monde)) {
    if (c.type === 'emploi' && c.statut === 'actif') idx.emploi.set(c.personne, c);
    if (c.type === 'emploi' && c.statut === 'signe') idx.signe.add(c.personne);
    if (c.type === 'affiliation' && c.statut === 'actif') idx.affiliation.set(c.personne, c);
  }
  return idx;
}

export function disponibilite(monde: Monde, p: Personne, e: Ecurie, debut: number, idx?: IndexContrats, poste: Poste = POSTE_MARCHE): Disponibilite | string {
  if (p.statut === 'retraite') return 'Cette personne a pris sa retraite.';
  if (p.retraiteAnnoncee !== undefined) return 'Cette personne a annoncé sa retraite en fin de saison.'; // D-167
  if (estPilote(poste)) {
    if (!p.poste.startsWith('pilote')) return 'Seul un pilote peut occuper un baquet de titulaire.';
    if (debut - p.anneeNaissance < AGE_MINIMAL_F1) return `Trop jeune pour la F1 à cette date (âge minimal ${AGE_MINIMAL_F1} ans).`;
  } else if (!candidatPour(p, poste, monde.date.annee)) return `Cette personne n’a pas le profil pour le poste de ${poste.replace(/_/g, ' ')}.`;
  // D-300 : parti avec l'ancien team principal (contrat lié à sa présence) : ne reviendra pas.
  if (p.dernierDepart?.motif === 'clause_liee' && p.dernierDepart.organisation === e.id) return 'Parti avec l’ancien team principal : il ne reviendra pas dans l’écurie.';
  if (idx ? idx.signe.has(p.id) : contratSigne(monde, p.id)) return 'Cette personne a déjà signé ailleurs pour la suite.';
  const c = idx ? idx.emploi.get(p.id) : contratEmploi(monde, p.id);
  if (c && c.organisation === e.id && p.poste === poste) return 'Déjà à ce poste dans l’écurie : passer par une prolongation.';
  if (c && c.organisation === e.id) return { indemniteMEUR: 0, debauchage: false }; // promotion interne
  // D-219 : clause de sortie ouverte : il part sans indemnité ni accord (seulement à l'intersaison).
  if (c && c.organisation !== e.id && c.fin >= debut && sortieLibre(monde, c)) return { indemniteMEUR: 0, debauchage: false };
  if (c && c.organisation !== e.id && c.fin >= debut) {
    // D-216 (B1) : plus de clause de rachat qui s'impose ; l'indemnité exigée est offerte à l'employeur, qui accepte ou refuse
    // (commande marche.reponse_rachat, mêmes règles pour le joueur et l'IA).
    return { indemniteMEUR: indemniteExigee(monde, c, e, debut), beneficiaire: c.organisation, debauchage: true };
  }
  const aff = idx ? idx.affiliation.get(p.id) : affiliationDe(monde, p.id);
  if (aff && aff.organisation !== e.id && aff.organisation !== e.ecuriePartenaire) {
    return { indemniteMEUR: arrondi(aff.clauses.rachatMEUR ?? Math.max(RACHAT.minimumMEUR, (aff.clauses.financementAnnuelMEUR ?? 0) * RACHAT.multipleAffiliation)), beneficiaire: aff.organisation, debauchage: true };
  }
  return { indemniteMEUR: 0, debauchage: false };
}

/**
 * Règles d'un engagement de pilote titulaire (audit n°3), communes à la création de l'offre et à sa signature :
 * nombres finis, durée entière, salaire validé après arrondi, disponibilité de la personne, effectif sur toute la durée,
 * trésorerie et état financier pour l'indemnité, arbitrage du conseil pour les engagements salariaux élevés.
 */
export function motifRefusEngagement(monde: Monde, e: Ecurie, p: Personne, salaireBrut: unknown, dureeBrute: unknown, debut: number, poste: Poste = POSTE_MARCHE, remplace?: string): string | null {
  const cond = lireConditions(salaireBrut, dureeBrute);
  if (typeof cond === 'string') return cond;
  const d = disponibilite(monde, p, e, debut, undefined, poste);
  if (typeof d === 'string') return d;
  // Effectif (audit n°3) ; phase 7b : la personne remplacée libère sa place.
  for (let y = debut; y < debut + cond.duree; y++) {
    if (occupantsPour(monde, e.id, poste, y).filter((id) => id !== p.id && id !== remplace).length >= nombrePlaces(poste)) return `Effectif complet : aucune place de ${poste.replace(/_/g, ' ')} libre en ${y}.`;
  }
  const fi = finances(monde, e.id);
  if (d.indemniteMEUR > 0 && fi && (fi.etatCrise === 'crise' || fi.etatCrise === 'administration')) return 'L’écurie est en difficulté financière : pas de débauchage possible.';
  if (d.indemniteMEUR > 0 && fi && fi.tresorerieMEUR < d.indemniteMEUR) return `Trésorerie insuffisante pour verser l’indemnité (${d.indemniteMEUR} M€).`;
  return estPilote(poste) ? motifRefusConseil(monde, e, p.id, cond.salaire, debut, debut + cond.duree - 1) : null;
}

/** Règles communes au joueur et à l'IA pour faire une offre (commande « marche.offre »). */
export function motifRefusOffre(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const e = ecurie(monde, String(prm['ecurie'] ?? ''));
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  const tp = teamPrincipal(monde, e.id);
  if (!tp || tp.id !== auteur) return 'Seul le team principal de l’écurie peut faire une offre.';
  if (!enFenetre(monde)) return `Le marché n’est ouvert que de la semaine ${FENETRE.debut} à la semaine ${FENETRE.fin}.`; // si MERCATO.ouvertToutLAnnee = 0
  const p = table(monde, TABLES.personnes)[String(prm['personne'] ?? '')] as unknown as Personne | undefined;
  if (!p) return 'Personne inconnue.';
  if (p.joueur) return 'Le manager du joueur n’est pas sur le marché.';
  const debut = prm['debut'];
  // D-216 (F) : une personne sans aucun contrat (ni emploi, ni affiliation, ni contrat signé) peut rejoindre l'écurie tout de suite.
  const immediat = debut === monde.date.annee;
  // D-219 : un pilote dont la clause de sortie est ouverte peut aussi arriver tout de suite (avant le premier Grand Prix).
  const ce = contratEmploi(monde, p.id);
  const libreParClause = !!ce && sortieLibre(monde, ce) && ce.organisation !== prm['ecurie'];
  if (immediat && !libreParClause && (ce || affiliationDe(monde, p.id) || contratSigne(monde, p.id) || p.statut !== 'libre')) return 'Seule une personne sans contrat peut rejoindre l’écurie tout de suite.';
  if (!immediat && debut !== monde.date.annee + 1 && debut !== monde.date.annee + 2) return 'Un contrat commence cette saison (personne sans contrat), la suivante, ou celle d’après (pré-accord).';
  if (prm['statutN1'] !== undefined && typeof prm['statutN1'] !== 'boolean') return 'Statut de n°1 : vrai ou faux.';
  const poste = (prm['poste'] ?? POSTE_MARCHE) as Poste;
  if (!POSTES_MARCHE.includes(poste)) return 'Poste non ouvert au marché.';
  if (prm['statutN1'] === true && !estPilote(poste)) return 'Le statut de n°1 ne concerne que les pilotes.';
  // D-325 : statut de n°2, pour un baquet de titulaire seulement, et jamais en même temps que le n°1.
  if (prm['statutN2'] !== undefined && typeof prm['statutN2'] !== 'boolean') return 'Statut de n°2 : vrai ou faux.';
  if (prm['statutN2'] === true && poste !== 'pilote_titulaire') return 'Le statut de n°2 ne concerne que les pilotes titulaires.';
  if (prm['statutN2'] === true && prm['statutN1'] === true) return 'Un pilote ne peut pas être à la fois n°1 et n°2.';
  // D-326 : primes de victoire et de podium, pour un pilote titulaire, dans les bornes.
  for (const [cle, max, libelle] of [['primeVictoire', PRIMES_PILOTES.victoireMaxMEUR, 'par victoire'], ['primePodium', PRIMES_PILOTES.podiumMaxMEUR, 'par podium']] as const) {
    const v = prm[cle];
    if (v === undefined) continue;
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max) return `Prime ${libelle} : de 0 à ${max} M€.`;
    if (v > 0 && poste !== 'pilote_titulaire') return 'Les primes de résultats ne concernent que les pilotes titulaires.';
  }
  // D-219 : clause de sortie sur résultats (pilotes) ; une star ne négocie pas avec une écurie trop mal classée.
  if (prm['clauseSortie'] !== undefined && (!estPilote(poste) || (prm['clauseSortie'] !== 'podium_1' && prm['clauseSortie'] !== 'podiums_2'))) return 'Clause de sortie : podium_1 ou podiums_2, pour un pilote.';
  if (estPilote(poste)) {
    const refusStar = motifRefusStar(monde, p, e.id);
    if (refusStar) return refusStar;
    const ex = clauseExigee(monde, p, e.id);
    if (ex && !clauseSuffit(ex, prm['clauseSortie'])) return `${p.prenom} ${p.nom} n’accepte de négocier qu’avec une clause de sortie : s’il n’a pas ${LIBELLE_CLAUSE[ex]}, il pourra partir.`;
  }
  const remplace = prm['remplace'] === undefined ? undefined : String(prm['remplace']);
  if (remplace !== undefined) {
    if (estPilote(poste)) return 'Le remplacement d’un titulaire en place ne concerne que le personnel.';
    const cr = contratEmploi(monde, remplace);
    if (!cr || cr.organisation !== e.id || cr.poste !== poste) return 'La personne à remplacer n’occupe pas ce poste dans l’écurie.';
  }
  const refus = motifRefusEngagement(monde, e, p, prm['salaire'], prm['duree'], debut, poste, remplace);
  if (refus) return refus;
  // D-226 : l'acheteur peut proposer plus que l'indemnité de base, pour convaincre l'employeur.
  if (prm['indemnite'] !== undefined) {
    const d = disponibilite(monde, p, e, Number(debut), undefined, poste);
    const v = prm['indemnite'];
    if (typeof d === 'string' || !d.beneficiaire) return 'Indemnité : seulement pour une personne sous contrat.';
    if (typeof v !== 'number' || !Number.isFinite(v)) return 'Indemnité : un montant en M€.';
    if (v < d.indemniteMEUR) return `Indemnité : au moins ${d.indemniteMEUR} M€ (indemnité de base).`;
    if (v > d.indemniteMEUR * VENTE_SOUS_CONTRAT.multipleMaxOffre) return `Indemnité : au plus ${arrondi(d.indemniteMEUR * VENTE_SOUS_CONTRAT.multipleMaxOffre)} M€.`;
    const fi = finances(monde, e.id);
    if (fi && fi.tresorerieMEUR < v) return `Trésorerie insuffisante pour verser l’indemnité (${v} M€).`;
  }
  const miennes = offresMarche(monde).filter((o) => o.ecurie === e.id && (o.statut === 'en_attente' || o.statut === 'contre_offre'));
  const existante = miennes.find((o) => o.personne === p.id);
  if (existante && existante.statut === 'en_attente') return 'Une offre est déjà en attente de réponse.';
  // D-331 : en direct, c'est la patience de l'agent qui limite la négociation, pas le nombre de tours.
  if (existante && existante.patience === undefined && existante.tour + 1 >= TOURS_MARCHE && !(existante.accordEmployeur !== 'en_attente' && reponseDirectePossible(monde, existante))) return 'Dernier tour de négociation déjà joué.';
  if (!existante && miennes.length >= approchesMax(monde, e.id)) return 'Le département recrutement n’a plus de capacité d’approche disponible.';
  // D-226 : un refus de l'employeur (pas de la personne) laisse revenir avec une indemnité plus élevée, au plus `relancesMax` fois.
  const refusees = offresMarche(monde).filter((o) => o.ecurie === e.id && o.personne === p.id && o.statut === 'refusee');
  if (refusees.some((o) => !o.refusEmployeur)) return 'Cette personne a déjà refusé une offre de l’écurie cette saison.';
  if (refusees.length) {
    if (refusees.length > VENTE_SOUS_CONTRAT.relancesMax) return 'Son écurie a déjà refusé plusieurs offres cette saison.';
    const derniere = Math.max(...refusees.map((o) => o.refusEmployeur!.indemniteMEUR));
    if (typeof prm['indemnite'] !== 'number' || prm['indemnite'] <= derniere) return `Son écurie a refusé ${derniere} M€ : proposez une indemnité plus élevée.`;
  }
  return null;
}

/** Crée l'offre (ou relance la négociation après une contre-offre). */
function enregistrerOffre(monde: Monde, auteur: string, prm: Record<string, unknown>): OffreMarche {
  const e = ecurie(monde, String(prm['ecurie'])) as Ecurie;
  const p = table(monde, TABLES.personnes)[String(prm['personne'])] as unknown as Personne;
  const debut = Number(prm['debut']);
  const poste = (prm['poste'] ?? POSTE_MARCHE) as Poste;
  const d = disponibilite(monde, p, e, debut, undefined, poste) as Disponibilite;
  const existante = offresMarche(monde).find((o) => o.ecurie === e.id && o.personne === p.id && o.statut === 'contre_offre');
  const o: OffreMarche = existante ?? {
    id: nouvelIdentifiant(monde, 'off'), ecurie: e.id, decideur: auteur, personne: p.id, poste, salaireMEUR: 0, dureeAnnees: 0, debut,
    statutN1: false, indemniteMEUR: 0, tour: -1, annee: monde.date.annee, semaine: 0, statut: 'en_attente',
  };
  const cond = lireConditions(prm['salaire'], prm['duree']) as { salaire: number; duree: number };
  o.salaireMEUR = cond.salaire;
  o.dureeAnnees = cond.duree;
  o.debut = debut;
  o.statutN1 = prm['statutN1'] === true;
  if (prm['statutN2'] === true) o.statutN2 = true; else delete o.statutN2;
  const pv = typeof prm['primeVictoire'] === 'number' ? arrondi(prm['primeVictoire']) : 0, pp = typeof prm['primePodium'] === 'number' ? arrondi(prm['primePodium']) : 0;
  if (pv > 0) o.primeVictoireMEUR = pv; else delete o.primeVictoireMEUR;
  if (pp > 0) o.primePodiumMEUR = pp; else delete o.primePodiumMEUR;
  if (prm['clauseSortie'] === 'podium_1' || prm['clauseSortie'] === 'podiums_2') o.clauseSortie = prm['clauseSortie'] as ClauseSortie; else delete o.clauseSortie;
  if (prm['remplace'] !== undefined) o.remplace = String(prm['remplace']);
  o.indemniteMEUR = d.beneficiaire && typeof prm['indemnite'] === 'number' ? Math.max(d.indemniteMEUR, arrondi(prm['indemnite'])) : d.indemniteMEUR;
  if (d.beneficiaire) o.beneficiaireIndemnite = d.beneficiaire;
  // D-216 (B1) : un rachat attend l'accord de l'employeur (déjà donné lors d'un tour précédent de la négociation : il reste acquis).
  const nouvelleDemande = !!d.beneficiaire && o.accordEmployeur !== 'accepte';
  if (nouvelleDemande) o.accordEmployeur = 'en_attente';
  o.tour += 1;
  o.semaine = monde.date.semaine;
  o.statut = 'en_attente';
  delete o.salaireDemande;
  table(monde, TABLES.offres)[o.id] = o as unknown as Entite;
  // Jalon A : une offre répond souvent à une candidature spontanée de la personne auprès de cette écurie.
  const candidature = dernierFait(monde, (x) => x.type === 'marche.candidature' && x.acteurs.some((a) => a.id === p.id) && x.acteurs.some((a) => a.id === e.id && a.role === 'organisation'), 0);
  o.evenement = ajouterEvenement(monde, {
    type: 'marche.offre', acteurs: [{ id: p.id, role: 'personne' }, { id: auteur, role: 'auteur' }, { id: e.id, role: 'organisation' }], causes: causesConnues(monde, candidature),
    importance: d.debauchage ? 2 : 1, visibilite: 'prive',
    contexte: { offre: o.id, salaire: o.salaireMEUR, duree: o.dureeAnnees, debut, indemnite: o.indemniteMEUR, tour: o.tour },
  }).id;
  if (nouvelleDemande) {
    ajouterEvenement(monde, {
      type: 'marche.offre_rachat', acteurs: [{ id: p.id, role: 'personne' }, { id: auteur, role: 'auteur' }, { id: e.id, role: 'organisation' }, { id: d.beneficiaire!, role: 'cedant' }],
      importance: 2, visibilite: 'prive', causes: [o.evenement], contexte: { offre: o.id, indemnite: o.indemniteMEUR, salaire: o.salaireMEUR, debut },
      texte: `${e.nom} veut racheter le contrat de ${nom(monde, p.id)} à ${nom(monde, d.beneficiaire!)} : indemnité proposée ${o.indemniteMEUR} M€ (arrivée en ${debut}).`,
    });
  }
  return o;
}

/* ===================================================================== D-216 (B1) : accord de l'employeur */

/** Contrat qui lie la personne à l'organisation qui recevrait l'indemnité (emploi, ou affiliation d'académie). */
function contratCede(monde: Monde, o: OffreMarche): Contrat | undefined {
  const c = contratEmploi(monde, o.personne);
  if (c && c.organisation === o.beneficiaireIndemnite) return c;
  const aff = affiliationDe(monde, o.personne);
  return aff && aff.organisation === o.beneficiaireIndemnite ? aff : undefined;
}

/** Qui répond pour l'employeur : son team principal (écurie), ou l'organisation elle-même (académie hors écurie). */
function decideurCedant(monde: Monde, o: OffreMarche): string | undefined {
  const b = o.beneficiaireIndemnite;
  if (!b) return undefined;
  return ecurie(monde, b) ? teamPrincipal(monde, b)?.id : b;
}

/** Règles communes au joueur et à l'IA pour répondre à une offre de rachat. */
export function motifRefusReponseRachat(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const o = table(monde, TABLES.offres)[String(prm['offre'] ?? '')] as unknown as OffreMarche | undefined;
  if (!o) return 'Offre inconnue.';
  if (o.accordEmployeur !== 'en_attente' || o.statut !== 'en_attente') return 'Aucune offre de rachat en attente de votre réponse.';
  if (typeof prm['accepter'] !== 'boolean') return 'Réponse attendue : accepter (vrai) ou refuser (faux).';
  if (decideurCedant(monde, o) !== auteur) return 'Seul le team principal de l’écurie employeuse répond à une offre de rachat.';
  if (!contratCede(monde, o)) return 'Cette personne n’est plus sous contrat avec vous.';
  return null;
}

/**
 * Réponse de l'employeur. Accepter : la personne peut maintenant répondre à l'offre (l'indemnité n'est versée qu'à sa signature).
 * Refuser : l'offre tombe ; la personne, si elle voulait partir, en garde un souvenir de conflit envers son team principal.
 */
export const commandeReponseRachat: DefinitionCommande = {
  type: 'marche.reponse_rachat',
  valider: (monde, c) => motifRefusReponseRachat(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    const o = table(monde, TABLES.offres)[String(c.parametres['offre'])] as unknown as OffreMarche;
    const p = table(monde, TABLES.personnes)[o.personne] as unknown as Personne;
    const accepte = c.parametres['accepter'] === true;
    const acteurs = [{ id: p.id, role: 'personne' }, { id: c.auteur, role: 'auteur' }, { id: o.beneficiaireIndemnite!, role: 'cedant' }, { id: o.ecurie, role: 'organisation' }];
    if (accepte) {
      o.accordEmployeur = 'accepte';
      ajouterEvenement(monde, {
        type: 'marche.rachat_accepte', acteurs, importance: 2, visibilite: 'prive', causes: causesConnues(monde, o.evenement),
        contexte: { offre: o.id, indemnite: o.indemniteMEUR },
        texte: `${nom(monde, o.beneficiaireIndemnite!)} accepte de libérer ${nom(monde, p.id)} pour ${o.indemniteMEUR} M€ si l'offre de ${nom(monde, o.ecurie)} le convainc.`,
      });
      reponseEnDirect(monde, o); // D-331 : la personne répond tout de suite, si personne d'autre ne négocie
      return;
    }
    o.statut = 'refusee';
    o.raisons = ['− son écurie refuse de le libérer'];
    // D-226 : l'employeur décidé par l'IA annonce son prix (arrondi au-dessus), ou dit qu'il n'est pas à vendre.
    const cedant = ecurie(monde, o.beneficiaireIndemnite ?? '');
    const prix = !cedant || iaDecide(cedant, domainePoste(o.poste)) ? prixDeVente(monde, o) : null;
    const annonce = prix !== null && prix <= indemniteBase(monde, o) * VENTE_SOUS_CONTRAT.multipleMaxOffre ? Math.ceil(prix / VENTE_SOUS_CONTRAT.arrondiPrixMEUR) * VENTE_SOUS_CONTRAT.arrondiPrixMEUR : null;
    o.refusEmployeur = { indemniteMEUR: o.indemniteMEUR, prixAnnonceMEUR: annonce };
    const evt = ajouterEvenement(monde, {
      type: 'marche.rachat_refuse', acteurs, importance: 2, visibilite: 'prive', causes: causesConnues(monde, o.evenement),
      contexte: { offre: o.id, indemnite: o.indemniteMEUR, prixAnnonce: annonce },
      texte: `${nom(monde, o.beneficiaireIndemnite!)} refuse de libérer ${nom(monde, p.id)} : l'offre de ${nom(monde, o.ecurie)} (${o.indemniteMEUR} M€) est rejetée. ${annonce !== null ? `Son prix : environ ${annonce} M€.` : 'Il n’est pas à vendre.'}`,
    });
    // « Selon son envie de partir » : l'offre le séduisait plus que rester (même seuil que sa propre réponse).
    const ce = contratEmploi(monde, p.id);
    if (ce && ce.organisation === o.beneficiaireIndemnite && evaluerOffre(monde, p, versOffre(o)).utilite - utiliteRester(monde, p, ce) - INERTIE_CONTRAT >= 0) {
      noterFaitDepart(p, evt.id);
      lireEvenement(monde, p.id, c.auteur, 'conflit', evt.id, { facteur: SOUVENIRS_DEPARTS.conflitRefusDepart });
    }
  },
};

/** Règle de l'IA (RACHAT_EMPLOYEUR) : céder, sauf un pilier ; un pilier se cède quand même si les finances sont en crise. */
export function iaCede(monde: Monde, o: OffreMarche): boolean {
  const prix = prixDeVente(monde, o);
  return prix !== null && o.indemniteMEUR >= prix;
}

/**
 * D-226 : prix auquel l'employeur (IA) accepte de libérer la personne visée par l'offre (M€) ; 0 pour une écurie en crise ; null si
 * l'offre ne vise pas un contrat d'emploi. Même règle pour toutes les écuries décidées par l'IA.
 */
/** Indemnité de base (D-216) du contrat visé par une offre, pour son acheteur et sa date de début. */
function indemniteBase(monde: Monde, o: OffreMarche): number {
  const c = contratCede(monde, o);
  const acheteur = ecurie(monde, o.ecurie);
  return c && acheteur ? indemniteExigee(monde, c, acheteur, o.debut) : o.indemniteMEUR;
}

export function prixDeVente(monde: Monde, o: OffreMarche): number | null {
  const c = contratCede(monde, o);
  if (!c || c.type !== 'emploi') return 0;
  const fi = finances(monde, c.organisation);
  if (fi && (fi.etatCrise === 'crise' || fi.etatCrise === 'administration')) return 0;
  const acheteur = ecurie(monde, o.ecurie);
  if (!acheteur) return null;
  const V = VENTE_SOUS_CONTRAT;
  const p = table(monde, TABLES.personnes)[o.personne] as unknown as Personne;
  const niveau = niveauMetier(p);
  let facteur: number;
  if (estPilote(c.poste)) {
    const coequipier = contrats(monde).find((x) => x.type === 'emploi' && x.statut === 'actif' && x.organisation === c.organisation && x.poste === POSTE_MARCHE && x.personne !== p.id);
    const nc = coequipier ? niveauMetier(table(monde, TABLES.personnes)[coequipier.personne] as unknown as Personne) : 0;
    facteur = niveau >= nc ? V.meilleur : niveau + PRIME_CONTINUITE.pilote < nc ? V.moinsBon : V.second;
  } else facteur = niveau >= RACHAT_EMPLOYEUR.niveauPilierPersonnel ? V.pilier : V.second;
  const remplacant = personnes(monde).some((x) => x.id !== p.id && x.statut === 'libre' && !x.joueur && (x.poste === c.poste || (estPilote(c.poste) && x.poste.startsWith('pilote')))
    && niveauMetier(x) >= niveau - V.margeRemplacant && !contratSigne(monde, x.id));
  facteur *= remplacant ? V.avecRemplacant : V.sansRemplacant;
  if (fi && fi.tresorerieMEUR < V.tresorerieBesoinMEUR) facteur *= V.besoinArgent;
  return arrondi(indemniteExigee(monde, c, acheteur, o.debut) * facteur);
}

/** Les employeurs décidés par l'IA (écuries de l'IA, domaine délégué du joueur, académies) répondent aux offres de rachat reçues. */
function reponsesEmployeursIA(monde: Monde, commander: Commander): void {
  for (const o of offresMarche(monde)) {
    if (o.accordEmployeur !== 'en_attente' || o.statut !== 'en_attente') continue;
    const b = ecurie(monde, o.beneficiaireIndemnite ?? '');
    if (b && !iaDecide(b, domainePoste(o.poste))) continue; // le joueur décide lui-même
    const auteur = decideurCedant(monde, o);
    if (!auteur) continue;
    const cede = iaCede(monde, o);
    const r = commander({ type: 'marche.reponse_rachat', auteur, parametres: { offre: o.id, accepter: cede } });
    // Une IA qui garde un pilier courtisé tente de le prolonger en l'augmentant (contre-attaque).
    if (r.ok && !cede) {
      const c = contratEmploi(monde, o.personne);
      const p = table(monde, TABLES.personnes)[o.personne] as unknown as Personne;
      if (c && c.organisation === o.beneficiaireIndemnite) contreAttaque(monde, p, c, [o]);
    }
  }
}

/**
 * Levier B (prototype, D-179) : engagement direct d'un pilote soutenu — la personne et son groupe proposent, l'écurie accepte ; mêmes règles
 * d'engagement que le marché (effectif, disponibilité, conseil). Retourne le motif de refus, ou l'événement de signature.
 */
export function engagerPiloteSoutenu(monde: Monde, e: Ecurie, p: Personne, auteur: string, salaire: number, duree: number, debut: number): Evenement | string {
  const refus = motifRefusEngagement(monde, e, p, salaire, duree, debut);
  if (refus) return refus;
  const d = disponibilite(monde, p, e, debut);
  if (typeof d !== 'string' && d.beneficiaire) return 'Sous contrat : un rachat passe par une offre à son employeur (D-216).';
  const o = enregistrerOffre(monde, auteur, { ecurie: e.id, personne: p.id, salaire, duree, debut, statutN1: true });
  return signer(monde, o, p, ['pilote soutenu par un grand groupe de son pays'], 1);
}

export const commandeOffre: DefinitionCommande = {
  type: 'marche.offre',
  valider: (monde, c) => motifRefusOffre(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    const o = enregistrerOffre(monde, c.auteur, c.parametres);
    // D-216 (B2) : une offre faite par le joueur lui-même (et non par son équipe déléguée) : sa recrue ne sera pas remplacée par la délégation.
    if (c.source === 'exterieur') o.parJoueur = true;
    reponseEnDirect(monde, o); // D-331
  },
};

/**
 * D-216 (B2) — réponse du joueur à un remplacement proposé par son équipe déléguée (personnel) : accepter envoie l'offre (mêmes règles
 * que toute offre) ; refuser l'écarte pour la saison.
 */
export const commandePropositionPersonnel: DefinitionCommande = {
  type: 'personnel.proposition',
  valider(monde, c) {
    const e = ecurie(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e) return 'Écurie inconnue.';
    const tp = teamPrincipal(monde, e.id);
    if (!tp || tp.id !== c.auteur) return 'Seul le team principal répond à son équipe.';
    const p = (e.propositionsPersonnel ?? []).find((x) => x.poste === c.parametres['poste']);
    if (!p) return 'Aucune proposition pour ce poste.';
    if (typeof c.parametres['accepter'] !== 'boolean') return 'Réponse attendue : accepter (vrai) ou refuser (faux).';
    if (c.parametres['accepter']) return motifRefusOffre(monde, c.auteur, { ecurie: e.id, personne: p.personne, poste: p.poste, salaire: p.salaireMEUR, duree: p.dureeAnnees, debut: p.debut, remplace: p.remplace });
    return null;
  },
  appliquer({ monde }, c) {
    const e = ecurie(monde, String(c.parametres['ecurie'])) as Ecurie;
    const p = e.propositionsPersonnel!.find((x) => x.poste === c.parametres['poste'])!;
    e.propositionsPersonnel = e.propositionsPersonnel!.filter((x) => x !== p);
    if (c.parametres['accepter'] === true) {
      const o = enregistrerOffre(monde, c.auteur, { ecurie: e.id, personne: p.personne, poste: p.poste, salaire: p.salaireMEUR, duree: p.dureeAnnees, debut: p.debut, remplace: p.remplace });
      o.parJoueur = true;
      reponseEnDirect(monde, o); // D-331
    }
    ajouterEvenement(monde, {
      type: 'personnel.proposition_reponse', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: p.personne, role: 'cible' }, ...(p.remplace ? [{ id: p.remplace, role: 'en_place' }] : []), { id: e.id, role: 'organisation' }],
      importance: 1, visibilite: 'prive', contexte: { poste: p.poste, accepte: c.parametres['accepter'] === true },
      texte: c.parametres['accepter'] === true
        ? `Proposition acceptée : offre envoyée à ${nom(monde, p.personne)}${p.remplace ? ` pour remplacer ${nom(monde, p.remplace)}` : ''}.`
        : p.remplace ? `Proposition écartée : ${nom(monde, p.remplace)} reste ${p.poste.replace(/_/g, ' ')}.` : `Proposition écartée : ${nom(monde, p.personne)} ne sera pas engagé.`,
    });
  },
};

export const commandeRetirerOffre: DefinitionCommande = {
  type: 'marche.retirer_offre',
  valider(monde, c) {
    const o = table(monde, TABLES.offres)[String(c.parametres['offre'] ?? '')] as unknown as OffreMarche | undefined;
    if (!o) return 'Offre inconnue.';
    if (o.statut !== 'en_attente' && o.statut !== 'contre_offre') return 'Cette offre n’est plus en cours.';
    const tp = teamPrincipal(monde, o.ecurie);
    if (!tp || tp.id !== c.auteur) return 'Seul le team principal de l’écurie peut retirer son offre.';
    return null;
  },
  appliquer({ monde }, c) {
    (table(monde, TABLES.offres)[String(c.parametres['offre'])] as unknown as OffreMarche).statut = 'retiree';
  },
};

/* ===================================================================== Signature */

function verser(monde: Monde, de: string, a: string | undefined, montant: number): void {
  if (montant <= 0) return;
  const fd = finances(monde, de);
  if (fd) { fd.tresorerieMEUR -= montant; fd.comptes.indemnites += montant; }
  const fa = a ? finances(monde, a) : undefined;
  if (fa) { fa.tresorerieMEUR += montant; fa.comptes.transfertsRecus = (fa.comptes.transfertsRecus ?? 0) + montant; }
}

/** La personne accepte : contrat « signé » (prise d'effet en semaine 50 de l'année précédant son début), indemnité versée. */
function signer(monde: Monde, o: OffreMarche, p: Personne, raisons: string[], nbOffres: number): Evenement {
  const e = ecurie(monde, o.ecurie) as Ecurie;
  const ancien = contratEmploi(monde, p.id);
  const aff = affiliationDe(monde, p.id);
  verser(monde, e.id, o.beneficiaireIndemnite, o.indemniteMEUR);
  const debauche = o.indemniteMEUR > 0 && !!ancien && ancien.organisation === o.beneficiaireIndemnite;
  if (aff && o.beneficiaireIndemnite === aff.organisation && o.indemniteMEUR > 0) { aff.statut = 'rompu'; aff.motifFin = 'rachat'; }
  if (debauche) e.reputationPredateur = (e.reputationPredateur ?? 0) + PREDATEUR.parDebauchage;
  const c: Contrat = {
    id: nouvelIdentifiant(monde, 'ctr'), personne: p.id, organisation: e.id, type: 'emploi', poste: o.poste, debut: o.debut, fin: o.debut + o.dureeAnnees - 1,
    salaireMEUR: o.salaireMEUR, clauses: { ...(o.statutN1 ? { statutN1: true } : {}), ...(o.statutN2 ? { statutN2: true } : {}), ...(o.primeVictoireMEUR ? { primeVictoireMEUR: o.primeVictoireMEUR } : {}), ...(o.primePodiumMEUR ? { primePodiumMEUR: o.primePodiumMEUR } : {}), ...(o.clauseSortie ? { sortieResultats: { type: o.clauseSortie, debut: o.debut } } : {}) },
    ...(o.parJoueur ? { choixJoueur: true } : {}),
    statut: 'signe', verification: 'contrat simulé (marché 7)',
    ...(o.remplace ? { remplace: o.remplace } : {}),
    // Phase 7b (D-117) : un membre du personnel débauché sert une période de non-concurrence au début de son nouveau contrat.
    ...(debauche && !estPilote(o.poste) ? { nonConcurrenceSemaines: PERSONNEL_MARCHE.nonConcurrenceSemaines } : {}),
  };
  table(monde, TABLES.contrats)[c.id] = c as unknown as Entite;
  o.statut = 'acceptee';
  // D-216 (F) : recrue sans contrat engagée pour la saison en cours : elle rejoint l'écurie tout de suite.
  // D-219 : signé à l'intersaison (après la semaine des fins de contrat) pour la saison suivante : il rejoint aussi sa nouvelle écurie tout de suite.
  const immediate = o.debut === monde.date.annee || (o.debut === monde.date.annee + 1 && monde.date.semaine > SEMAINE_FIN_CONTRATS);
  o.raisons = raisons;
  const evt = ajouterEvenement(monde, {
    type: 'marche.signature', acteurs: [{ id: p.id, role: 'personne' }, { id: o.decideur, role: 'auteur' }, { id: e.id, role: 'organisation' }, ...(o.beneficiaireIndemnite ? [{ id: o.beneficiaireIndemnite, role: 'cedant' }] : [])],
    // Jalon A : une signature ailleurs s'explique par ce qui poussait la personne à partir (nouveau défi, départ refusé, leader suivi…).
    importance: 3, visibilite: 'public', causes: causesConnues(monde, o.evenement, p.ecurie && p.ecurie !== e.id ? p.dernierFaitDepart : undefined),
    contexte: {
      contrat: c.id, offre: o.id, salaire: o.salaireMEUR, debut: o.debut, fin: c.fin, indemnite: o.indemniteMEUR, debauchage: debauche, offresConcurrentes: nbOffres, raisons,
      // D-131 : apport commercial net attendu par l'écurie au moment de la signature (mesure des recrutements motivés par l'argent).
      ...(estPilote(o.poste) ? { apportNet: Math.round(apportCommercialPour(monde, e, p, o.debut).netNouveau * 10) / 10 } : {}),
    },
    texte: `${nom(monde, p.id)} signe avec ${e.nom} comme ${o.poste.replace(/_/g, ' ')} à partir de ${o.debut} (${o.salaireMEUR} M€/an, jusqu'en ${c.fin})${o.indemniteMEUR > 0 ? ` ; indemnité de ${o.indemniteMEUR} M€ versée à ${nom(monde, o.beneficiaireIndemnite ?? '')}` : ''}.`,
  });
  // Un débauchage abîme les relations entre l'ancien employeur et l'acheteur, et avec le partant.
  if (debauche && ancien) {
    const tpAncien = teamPrincipal(monde, ancien.organisation);
    if (tpAncien) {
      lireEvenement(monde, tpAncien.id, o.decideur, 'conflit', evt.id, { facteur: 0.6 });
      lireEvenement(monde, tpAncien.id, p.id, 'perte', evt.id, { facteur: 0.5 });
    }
  }
  lireEvenement(monde, p.id, o.decideur, 'gratitude', evt.id, { facteur: 0.5 });
  for (const autre of offresMarche(monde)) {
    if (autre.personne === p.id && autre.id !== o.id && (autre.statut === 'en_attente' || autre.statut === 'contre_offre')) refuserOffre(monde, autre, [`− a signé avec ${e.nom}`]);
  }
  if (immediate) activerContrat(monde, c);
  return evt;
}

/* ===================================================================== Réponses des personnes */

/** D-216 (A) : une offre refusée par la personne est un fait (boîte de réception du marché de l'écurie qui l'a faite). */
function refuserOffre(monde: Monde, o: OffreMarche, raisons: string[]): void {
  o.statut = 'refusee';
  o.raisons = raisons;
  ajouterEvenement(monde, {
    type: 'marche.offre_refusee', acteurs: [{ id: o.personne, role: 'personne' }, { id: o.decideur, role: 'auteur' }, { id: o.ecurie, role: 'organisation' }],
    importance: 1, visibilite: 'prive', causes: o.evenement ? [o.evenement] : [], contexte: { offre: o.id, salaire: o.salaireMEUR, raisons, poste: o.poste },
    texte: `${nom(monde, o.personne)} refuse l'offre de ${nom(monde, o.ecurie)} (${o.salaireMEUR} M€ par an)${raisons.length ? ` : ${raisons.map((r) => r.replace(/^[−+]\s*/, '')).slice(0, 2).join(', ')}` : ''}.`,
  });
}

function versOffre(o: OffreMarche): Offre {
  return { organisation: o.ecurie, decideur: o.decideur, poste: o.poste, salaireMEUR: o.salaireMEUR, dureeAnnees: o.dureeAnnees, promesses: o.statutN1 ? ['statut_n1'] : [], prolongation: false, ...(o.clauseSortie ? { clauseSortie: o.clauseSortie } : {}), ...(o.statutN2 ? { statutN2: true } : {}), ...(o.primeVictoireMEUR ? { primeVictoireMEUR: o.primeVictoireMEUR } : {}), ...(o.primePodiumMEUR ? { primePodiumMEUR: o.primePodiumMEUR } : {}) };
}

/** D-326 : primes de résultats d'un contrat, sous la forme attendue par une offre. */
function primesDu(c: Contrat): Pick<Offre, 'primeVictoireMEUR' | 'primePodiumMEUR'> {
  return { ...(c.clauses.primeVictoireMEUR ? { primeVictoireMEUR: c.clauses.primeVictoireMEUR } : {}), ...(c.clauses.primePodiumMEUR ? { primePodiumMEUR: c.clauses.primePodiumMEUR } : {}) };
}

/** Utilité de rester (pilote sous contrat à la date de début) : son contrat actuel, vu comme une prolongation aux mêmes conditions. */
function utiliteRester(monde: Monde, p: Personne, c: Contrat): number {
  const tp = teamPrincipal(monde, c.organisation);
  return evaluerOffre(monde, p, { organisation: c.organisation, decideur: tp?.id ?? c.organisation, poste: c.poste, salaireMEUR: c.salaireMEUR, dureeAnnees: Math.max(1, c.fin - monde.date.annee), promesses: [], prolongation: true, ...primesDu(c) }).utilite;
}

/** Contre-attaque de l'employeur (IA) : il prolonge et augmente un pilote courtisé qu'il juge précieux. */
function contreAttaque(monde: Monde, p: Personne, c: Contrat, offres: OffreMarche[]): boolean {
  const e = ecurie(monde, c.organisation);
  if (!e || !iaDecide(e, domainePoste(c.poste)) || !POSTES_MARCHE.includes(c.poste)) return false;
  const tp = teamPrincipal(monde, e.id);
  if (!tp) return false;
  if (estPilote(c.poste)) {
    const coequipier = contrats(monde).find((x) => x.type === 'emploi' && x.statut === 'actif' && x.organisation === e.id && x.poste === POSTE_MARCHE && x.personne !== p.id);
    const niveauCoequipier = coequipier ? niveauMetier(table(monde, TABLES.personnes)[coequipier.personne] as unknown as Personne) : 0;
    // On se bat pour son meilleur pilote (ou un pilote presque aussi bon), pas pour celui qu'on remplacerait volontiers.
    if (niveauMetier(p) + PRIME_CONTINUITE.pilote < niveauCoequipier) return false;
  }
  // La prolongation ne peut pas empiéter sur des saisons où le poste est déjà promis à d'autres (pré-accords).
  const dureeMax = Math.min(dureeContrat(monde, p), dureeMaxEffectif(monde, e.id, p.id, c.poste, Math.max(c.fin, monde.date.annee)));
  if (dureeMax < 1) return false;
  const meilleure = Math.max(...offres.map((o) => o.salaireMEUR));
  const salaire = arrondi(Math.min(meilleure * CONTRE_ATTAQUE.surenchere, valeurAuPoste(monde, p, c.poste) * CONTRE_ATTAQUE.plafondValeur));
  if (salaire <= c.salaireMEUR) return false;
  const causes = offres.map((o) => o.id);
  let res = proposerProlongation(monde, c, tp.id, salaire, dureeMax, [], 0);
  if (res.issue === 'contre_offre' && res.salaireDemande !== undefined && res.salaireDemande <= valeurAuPoste(monde, p, c.poste) * CONTRE_ATTAQUE.plafondValeur) {
    res = proposerProlongation(monde, c, tp.id, res.salaireDemande, dureeMax, [], 1, [res.evenement.id]);
  }
  if (res.issue !== 'accord') return false;
  for (const o of offres) refuserOffre(monde, o, ['+ a prolongé avec son écurie']);
  ajouterEvenement(monde, { type: 'marche.contre_attaque', acteurs: [{ id: p.id, role: 'personne' }, { id: tp.id, role: 'auteur' }, { id: e.id, role: 'organisation' }], importance: 2, visibilite: 'public', causes: [res.evenement.id], contexte: { offres: causes, salaire },
    texte: `${e.nom} garde ${nom(monde, p.id)} : prolongation et augmentation à ${salaire} M€ par an face aux offres reçues.` });
  return true;
}

/** Les personnes répondent aux offres reçues avant cette semaine (le délai laisse aux concurrents et à l'employeur le temps de réagir). */
function repondreAuxOffres(monde: Monde, cloture = false): void {
  const parPersonne = new Map<string, OffreMarche[]>();
  for (const o of offresMarche(monde)) {
    if (o.statut !== 'en_attente' || (o.annee === monde.date.annee && o.semaine >= monde.date.semaine)) continue;
    if (o.accordEmployeur === 'en_attente') continue; // D-216 (B1) : la personne attend l'accord de son employeur
    const l = parPersonne.get(o.personne) ?? [];
    l.push(o);
    parPersonne.set(o.personne, l);
  }
  for (const idP of [...parPersonne.keys()].sort()) {
    const p = table(monde, TABLES.personnes)[idP] as unknown as Personne | undefined;
    // Offres devenues caduques (retraite, signature ailleurs, place pourvue, trésorerie) : expirées.
    const valides = parPersonne.get(idP)!.filter((o) => {
      const e = ecurie(monde, o.ecurie);
      const ok = !!p && !!e && motifRefusOffreEnAttente(monde, o, p, e) === null;
      if (!ok) o.statut = 'expiree';
      return ok;
    });
    if (!p || valides.length === 0) continue;
    const actuel = contratEmploi(monde, p.id);
    const sousContrat = !!actuel && valides.some((o) => actuel.organisation !== o.ecurie && actuel.fin >= o.debut);
    const rester = sousContrat && actuel ? utiliteRester(monde, p, actuel) : null;
    let meilleure: { o: OffreMarche; u: number; raisons: string[] } | null = null;
    for (const o of valides) {
      const offre = versOffre(o);
      const cle = `marche-${o.id}-${o.tour}`;
      const ev = evaluerOffre(monde, p, offre);
      const sousContratIci = !!actuel && actuel.organisation !== o.ecurie && actuel.fin >= o.debut;
      if (sousContratIci && rester !== null) {
        const bruit = tirageLocal(monde, 'decision', p.id, cle).normale(0, UTILITE.bruitBase + ((p.traits['temperament'] ?? 10) / 20) * UTILITE.bruitTemperament);
        if (ev.ligneRouge?.sens !== 'refus' && ev.utilite - rester - INERTIE_CONTRAT + bruit >= 0) {
          if (!meilleure || ev.utilite > meilleure.u) meilleure = { o, u: ev.utilite, raisons: texteRaisons(ev.raisons) };
        } else refuserOffre(monde, o, ['− préfère honorer son contrat actuel', ...texteRaisons(ev.raisons)]);
        continue;
      }
      // Séance de clôture : réponse définitive (plus de contre-offre possible).
      const rep = repondre(monde, p, offre, cle, !cloture && o.tour + 1 < TOURS_MARCHE);
      if (rep.type === 'accepte') {
        if (!meilleure || ev.utilite > meilleure.u) meilleure = { o, u: ev.utilite, raisons: texteRaisons(rep.raisons) };
      } else if (rep.type === 'contre_offre') {
        o.statut = 'contre_offre';
        o.salaireDemande = rep.salaireDemande;
        o.raisons = texteRaisons(rep.raisons);
      } else refuserOffre(monde, o, texteRaisons(rep.raisons));
    }
    if (meilleure) signer(monde, meilleure.o, p, meilleure.raisons, valides.length);
  }
}

/** Revalidation complète d'une offre en attente au moment de la signature (audit n°3) : mêmes règles que pour la faire, hors calendrier et capacité. */
function motifRefusOffreEnAttente(monde: Monde, o: OffreMarche, p: Personne, e: Ecurie): string | null {
  if (o.remplace) {
    const cr = contratEmploi(monde, o.remplace);
    if (!cr || cr.organisation !== e.id || cr.poste !== o.poste) return 'personne à remplacer partie';
  }
  const refus = motifRefusEngagement(monde, e, p, o.salaireMEUR, o.dureeAnnees, o.debut, o.poste, o.remplace);
  if (refus) return refus;
  const d = disponibilite(monde, p, e, o.debut, undefined, o.poste) as Disponibilite;
  // D-216 (B1) : l'employeur a accepté une indemnité ; elle ne change plus. Changement d'employeur entre-temps : l'accord est à redemander.
  if (o.accordEmployeur === 'accepte' && d.beneficiaire === o.beneficiaireIndemnite) return null;
  if (d.beneficiaire && d.beneficiaire !== o.beneficiaireIndemnite) return 'employeur changé : nouvelle offre de rachat nécessaire';
  o.indemniteMEUR = d.indemniteMEUR;
  if (d.beneficiaire) o.beneficiaireIndemnite = d.beneficiaire;
  else { delete o.beneficiaireIndemnite; delete o.accordEmployeur; }
  return null;
}

/* ===================================================================== D-331 : négociation en direct avec l'agent */

/** Une autre écurie a-t-elle une offre en cours auprès de cette personne ? (« j'ai d'autres offres, je vous réponds la semaine prochaine ») */
function autresOffresEnCours(monde: Monde, idPersonne: string, idEcurie: string): boolean {
  return offresMarche(monde).some((o) => o.personne === idPersonne && o.ecurie !== idEcurie && (o.statut === 'en_attente' || o.statut === 'contre_offre'));
}

/** L'agent répondra-t-il tout de suite à une offre de cette écurie ? Pas d'offre concurrente, pas d'accord d'employeur à attendre. */
export function reponseDirectePossible(monde: Monde, o: Pick<OffreMarche, 'personne' | 'ecurie' | 'accordEmployeur'>): boolean {
  return o.accordEmployeur !== 'en_attente' && !autresOffresEnCours(monde, o.personne, o.ecurie);
}

/** Patience de l'agent au début de la négociation (NEGOCIATION_DIRECTE). */
export function patienceInitiale(monde: Monde, p: Personne, idEcurie: string): number {
  const N = NEGOCIATION_DIRECTE;
  const ecart = (t: string) => ((p.traits[t] ?? 10) - 10) / N.ecartTrait;
  const agent = agentDe(monde, p);
  let x = N.patienceBase + ecart('loyaute') - ecart('ambition') - ecart('temperament');
  if (rangStar(monde, p) > 0) x -= N.malusStar;
  if (agent) x -= N.malusAgent * (agent.negociation / 20);
  if (rangReference(monde, idEcurie) > N.rangFaible) x -= N.malusEcurieFaible;
  return Math.min(N.patienceMax, Math.max(N.patienceMin, Math.round(x)));
}

export type AvisAgent =
  | { type: 'accord'; minimum: number; raisons: string[] }
  | { type: 'pas_assez'; minimum: number; demande: number; raisons: string[] }
  | { type: 'pas_argent'; raisons: string[] }
  | { type: 'rupture'; raisons: string[] };

/**
 * Avis de l'agent sur une offre : salaire minimal accepté à conditions égales (dichotomie sur `evaluerOffre`, qui croît avec le salaire),
 * avec un aléa de décision fixé pour la personne, l'écurie et la saison (reproposer la même offre donne la même réponse).
 */
export function avisAgent(monde: Monde, o: OffreMarche, p: Personne): AvisAgent {
  const N = NEGOCIATION_DIRECTE;
  const base = versOffre(o);
  const actuel = contratEmploi(monde, p.id);
  const sousContrat = !!actuel && actuel.organisation !== o.ecurie && actuel.fin >= o.debut;
  const reference = sousContrat && actuel ? utiliteRester(monde, p, actuel) + INERTIE_CONTRAT : utiliteAlternative(monde, p);
  const bruit = tirageLocal(monde, 'decision', p.id, `direct-${o.ecurie}-${monde.date.annee}`).normale(0, UTILITE.bruitBase + ((p.traits['temperament'] ?? 10) / 20) * UTILITE.bruitTemperament);
  const accepte = (salaire: number) => {
    const ev = evaluerOffre(monde, p, { ...base, salaireMEUR: salaire });
    if (ev.ligneRouge?.sens === 'refus') return false;
    if (ev.ligneRouge?.sens === 'acceptation' && !sousContrat) return true;
    return ev.utilite - reference + bruit >= 0;
  };
  const plafond = valeurOffre(monde, p, base) * N.plafondSalaire;
  if (!accepte(plafond)) {
    const ev = evaluerOffre(monde, p, { ...base, salaireMEUR: plafond });
    const raisons = texteRaisons(ev.raisons.filter((r) => r.contribution < 0));
    const lr = ev.ligneRouge;
    // Ligne rouge qui ne dépend pas du salaire : rupture, sauf la durée (« pas de contrat d'un an »), que le joueur peut changer.
    if (lr?.sens === 'refus' && !/un an/.test(lr.libelle)) return { type: 'rupture', raisons: [`− ${lr.libelle}`, ...raisons] };
    return { type: 'pas_argent', raisons: lr ? [`− ${lr.libelle}`, ...raisons] : raisons.length ? raisons : ['− l’offre ne lui convient pas'] };
  }
  let bas = 0, haut = plafond;
  while (haut - bas > N.precisionMEUR / 2) {
    const milieu = (bas + haut) / 2;
    if (accepte(milieu)) haut = milieu; else bas = milieu;
  }
  const minimum = Math.max(N.precisionMEUR, Math.ceil(haut / N.precisionMEUR - 1e-9) * N.precisionMEUR);
  const ev = evaluerOffre(monde, p, base);
  if (o.salaireMEUR >= minimum - 1e-9 && accepte(o.salaireMEUR)) return { type: 'accord', minimum: arrondi(minimum), raisons: texteRaisons(ev.raisons.slice(0, 3)) };
  const audace = ((p.traits['ambition'] ?? 10) + (p.traits['risque'] ?? 10)) / 40;
  const agent = agentDe(monde, p);
  const surenchere = agent ? 1 + AGENTS.surenchere * (agent.negociation / 20) : 1;
  const demande = Math.ceil(minimum * (1 + N.margeBase + N.margeAudace * audace) * surenchere / N.precisionMEUR - 1e-9) * N.precisionMEUR;
  return { type: 'pas_assez', minimum: arrondi(minimum), demande: arrondi(Math.max(minimum, demande)), raisons: texteRaisons(ev.raisons.filter((r) => r.contribution < 0).slice(0, 3)) };
}

/**
 * Réponse en direct de l'agent (D-331) : accord (contrat signé), demande chiffrée, « ce n'est pas une question d'argent », ou rupture
 * (patience épuisée ou ligne rouge). Ne fait rien si une autre écurie négocie ou si l'employeur doit encore donner son accord.
 */
function reponseEnDirect(monde: Monde, o: OffreMarche): void {
  const p = table(monde, TABLES.personnes)[o.personne] as unknown as Personne | undefined;
  if (!p || o.statut !== 'en_attente' || !reponseDirectePossible(monde, o)) return;
  const e = ecurie(monde, o.ecurie);
  if (!e || motifRefusOffreEnAttente(monde, o, p, e) !== null) return; // revalidation (offre ancienne : accord d'employeur tardif)
  const N = NEGOCIATION_DIRECTE;
  const avis = avisAgent(monde, o, p);
  if (avis.type === 'accord') { signer(monde, o, p, avis.raisons, 1); return; }
  o.patience ??= patienceInitiale(monde, p, o.ecurie);
  if (avis.type === 'rupture') { o.patience = 0; refuserOffre(monde, o, avis.raisons); return; }
  o.patience -= avis.type === 'pas_assez' && o.salaireMEUR < N.seuilInsultant * avis.minimum ? 2 : 1;
  if (o.patience <= 0) {
    o.patience = 0;
    refuserOffre(monde, o, ['− son agent rompt les négociations', ...avis.raisons]);
    return;
  }
  o.statut = 'contre_offre';
  o.raisons = avis.raisons;
  if (avis.type === 'pas_assez') o.salaireDemande = avis.demande; else delete o.salaireDemande;
  const agent = agentDe(monde, p);
  ajouterEvenement(monde, {
    type: 'marche.demande_agent', acteurs: [{ id: p.id, role: 'personne' }, { id: o.decideur, role: 'auteur' }, { id: o.ecurie, role: 'organisation' }, ...(agent ? [{ id: agent.id, role: 'agent' }] : [])],
    importance: 1, visibilite: 'prive', causes: o.evenement ? [o.evenement] : [],
    contexte: { offre: o.id, salaire: o.salaireMEUR, demande: o.salaireDemande ?? null, patience: o.patience, raisons: o.raisons, poste: o.poste },
    texte: avis.type === 'pas_assez'
      ? `${agent ? `L'agent de ${nom(monde, p.id)}` : nom(monde, p.id)} : « ${o.salaireMEUR} M€, ce n'est pas assez. Il faut ${avis.demande} M€ par an. »`
      : `${agent ? `L'agent de ${nom(monde, p.id)}` : nom(monde, p.id)} : « Ce n'est pas une question d'argent${o.raisons.length ? ` : ${o.raisons.map((r) => r.replace(/^[−+]\s*/, '')).slice(0, 2).join(', ')}` : ''}. »`,
  });
}

/**
 * L'IA (pilotes et personnel, domaines qu'elle décide) répond aux demandes reçues : elle paie la somme demandée si elle tient sous son
 * plafond (OFFRE_MARCHE), sinon elle retire l'offre. Jamais pour une offre faite par le joueur lui-même.
 */
function suivreDemande(monde: Monde, o: OffreMarche, commander: Commander): void {
  const e = ecurie(monde, o.ecurie);
  if (!e || o.statut !== 'contre_offre' || o.parJoueur || !iaDecide(e, domainePoste(o.poste))) return;
  const tp = teamPrincipal(monde, e.id);
  if (!tp) return;
  const p = table(monde, TABLES.personnes)[o.personne] as unknown as Personne;
  const audace = (tp.traits['risque'] ?? 10) / 20;
  const valeur = estPilote(o.poste) ? valeurTitulaire(monde, p) : valeurAuPoste(monde, p, o.poste);
  const plafond = valeur * (OFFRE_MARCHE.plafondBase + OFFRE_MARCHE.plafondAudace * audace);
  const ok = o.salaireDemande !== undefined && o.salaireDemande <= plafond
    && commander({ type: 'marche.offre', auteur: tp.id, parametres: { ecurie: e.id, personne: o.personne, poste: o.poste, salaire: o.salaireDemande, duree: o.dureeAnnees, debut: o.debut, statutN1: o.statutN1, ...(o.statutN2 ? { statutN2: true } : {}), ...(o.primeVictoireMEUR ? { primeVictoire: o.primeVictoireMEUR } : {}), ...(o.primePodiumMEUR ? { primePodium: o.primePodiumMEUR } : {}), ...(o.clauseSortie ? { clauseSortie: o.clauseSortie } : {}), ...(o.remplace ? { remplace: o.remplace } : {}) } }).ok;
  if (!ok && o.statut === 'contre_offre') commander({ type: 'marche.retirer_offre', auteur: tp.id, parametres: { offre: o.id } });
}

/** Offre de l'IA, suivie aussitôt de sa réponse à la demande éventuelle de l'agent (la même semaine). */
export function offreIA(monde: Monde, commander: Commander, c: Parameters<Commander>[0]): ReturnType<Commander> {
  const r = commander(c);
  if (r.ok) {
    const prm = c.parametres;
    const o = offresMarche(monde).find((x) => x.ecurie === prm['ecurie'] && x.personne === prm['personne'] && x.statut === 'contre_offre');
    if (o) suivreDemande(monde, o, commander);
  }
  return r;
}

/** Demandes en attente des écuries de l'IA (contre-offres de la réponse hebdomadaire, ou d'une ancienne sauvegarde). */
function suivreDemandesIA(monde: Monde, commander: Commander): void {
  for (const o of offresMarche(monde)) suivreDemande(monde, o, commander);
}

/* ===================================================================== Plan de personnel de l'IA */

interface Cible { p: Personne; score: number; salaire: number; duree: number; indemnite: number; debauchage: boolean }

/** Vivier commun du tour : présélection sur l'opinion du paddock (niveau et potentiel estimé publics), pour borner le calcul. */
function vivier(monde: Monde): Personne[] {
  const notes = personnes(monde)
    .filter((p) => p.statut !== 'retraite' && p.retraiteAnnoncee === undefined && p.poste.startsWith('pilote') && monde.date.annee + 1 - p.anneeNaissance >= AGE_MINIMAL_F1)
    .map((p) => ({ p, v: niveauMetier(p) + 0.5 * Math.max(0, potentielEstime(monde, null, p).centre - niveauMetier(p)) }))
    .sort((a, b) => b.v - a.v || (a.p.id < b.p.id ? -1 : 1));
  const sportifs = notes.slice(0, PLAN_MARCHE.vivier).map((x) => x.p);
  // D-131 : les pilotes qui apportent un soutien commercial réel (sponsors qui les suivent, engagement conditionnel) sont aussi examinés,
  // s'ils ont un niveau minimal. Ils ne sont pas préférés d'office : le score de recrutement pèse leur niveau ET leur apport.
  const pris = new Set(sportifs.map((p) => p.id));
  const soutenus = notes
    .filter((x) => !pris.has(x.p.id) && niveauMetier(x.p) >= PILOTES_PAYANTS.niveauMin
      && (!!x.p.engagementF1 || (Object.values(table(monde, TABLES.contratsSponsoring)) as unknown as { pilote?: string; statut: string }[]).some((c) => c.pilote === x.p.id && c.statut === 'actif')))
    .slice(0, PILOTES_PAYANTS.vivierSupplementaire)
    .map((x) => x.p);
  return [...sportifs, ...soutenus];
}

/** Score de marché : score de recrutement (phase 4/6) + pari sur la progression pendant le contrat − coût de l'indemnité. */
export function scoreMarche(monde: Monde, e: Ecurie, decideur: string, p: Personne, salaire: number, duree: number, indemnite: number, poste: Poste = POSTE_MARCHE, ctx?: ContexteScore): number {
  // D-341 : un ingénieur de piste candidat au poste de directeur sportif est jugé sur son niveau attendu à ce poste (reconversion).
  const reconversion = p.poste === 'ingenieur_piste' && poste === 'directeur_sportif' ? (niveauReconverti(p, poste) - niveauMetier(p)) / 20 : 0;
  const base = scoreCandidat(monde, e, decideur, p, salaire, ctx).score + reconversion;
  const progression = Math.max(0, Math.min(potentielEstime(monde, e.id, p).centre - niveauMetier(p), HORIZON.progressionParAn * duree));
  const budgetPoste = e.budgetMEUR * (estPilote(poste) ? 0.05 : PERSONNEL_MARCHE.partBudgetPoste);
  // Phase 7c : apport commercial d'un pilote (sponsors qui le suivent, budget familial d'un débutant) — pilotes payants (D-098).
  return base + (HORIZON.poids * progression) / 20 - 0.4 * (indemnite / Math.max(1, budgetPoste * duree)) + (estPilote(poste) ? bonusPilotePayant(monde, e, p, duree) : 0);
}

function salaireOffert(monde: Monde, e: Ecurie, tp: Personne | undefined, p: Personne): number {
  const audace = (tp?.traits['risque'] ?? 10) / 20;
  const budget = Math.min(1, e.budgetMEUR / 400);
  return valeurTitulaire(monde, p) * (OFFRE_MARCHE.min + (OFFRE_MARCHE.max - OFFRE_MARCHE.min) * (0.5 * audace + 0.5 * budget));
}

function ciblesPour(monde: Monde, e: Ecurie, tp: Personne, debut: number, liste: Personne[]): Cible[] {
  const res: Cible[] = [];
  const idx = indexerContrats(monde);
  const recues = Object.values(table(monde, TABLES.candidatures)) as unknown as { personne: string; ecurie: string }[];
  // Places libres de l'écurie : identiques pour tous les candidats (aucun n'en occupe encore), calculées une fois.
  const libres = anneesLibres(monde, e.id, debut - 1);
  if (libres < 1) return res;
  const ctx = contexteScore(monde, e, tp.id);
  for (const p of liste) {
    const d = disponibilite(monde, p, e, debut, idx);
    if (typeof d === 'string') continue;
    const salaire = salaireOffert(monde, e, tp, p);
    const duree = Math.min(Math.max(2, dureeContrat(monde, p)), libres);
    if (duree < 1) continue;
    // Phase 7c : un client proposé par son agent (ou une candidature) retient l'attention de l'écurie.
    const propose = recues.some((c) => c.personne === p.id && c.ecurie === e.id) ? CANDIDATURES.bonusScore : 0;
    res.push({ p, salaire, duree, indemnite: d.indemniteMEUR, debauchage: d.debauchage, score: scoreMarche(monde, e, tp.id, p, salaire, duree, d.indemniteMEUR, POSTE_MARCHE, ctx) + propose });
  }
  const f = tirageLocal(monde, 'marche.plan', e.id, monde.date.annee, monde.date.semaine);
  return res.map((c) => ({ ...c, score: c.score + f.normale(0, 0.02 + ((tp.traits['temperament'] ?? 10) / 20) * 0.03) })).sort((a, b) => b.score - a.score || (a.p.id < b.p.id ? -1 : 1));
}

type Commander = (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => { ok: true } | { ok: false; motif: string };

/**
 * D-287 — coups précoces hors du pic : rare, réservé aux pilotes d'exception, même commande que le joueur. Les coups déjà tentés se
 * lisent dans les offres elles-mêmes (offre de l'écurie lancée cette année avant le pic) : aucun champ ni format de sauvegarde nouveau.
 */
function coupsPrecoces(monde: Monde, liste: Personne[], commander: Commander): void {
  const { annee, semaine } = monde.date;
  const debut = annee + 1;
  const exception = liste.slice(0, COUPS_PRECOCES.rangMax);
  for (const e of ecuriesActives(monde)) {
    if (!iaDecide(e, 'pilotes')) continue;
    const tp = teamPrincipal(monde, e.id);
    if (!tp) continue;
    if (!tirageLocal(monde, 'marche.precoce', e.id, annee, semaine).chance(COUPS_PRECOCES.probabilite)) continue;
    const faits = offresMarche(monde).filter((o) => o.ecurie === e.id && o.debut === debut && o.annee === annee && o.semaine < FENETRE.debut).length;
    if (faits >= COUPS_PRECOCES.offresParSaison) continue;
    const enCours = offresMarche(monde).filter((o) => o.ecurie === e.id && o.debut === debut && (o.statut === 'en_attente' || o.statut === 'contre_offre')).length;
    if (besoinsPour(monde, e.id, debut) - enCours <= 0) continue;
    const cibles = ciblesPour(monde, e, tp, debut, exception);
    const meilleurLibre = cibles.find((c) => !c.debauchage)?.score ?? -Infinity;
    for (const c of cibles) {
      if (c.debauchage && c.score < meilleurLibre + PLAN_MARCHE.ecartDebauchage) continue;
      if (offresMarche(monde).some((o) => o.ecurie === e.id && o.personne === c.p.id && o.statut !== 'expiree' && o.statut !== 'retiree')) continue;
      const ex = clauseExigee(monde, c.p, e.id);
      const r = offreIA(monde, commander, { type: 'marche.offre', auteur: tp.id, parametres: { ecurie: e.id, personne: c.p.id, salaire: arrondi(c.salaire), duree: c.duree, debut, ...(ex ? { clauseSortie: ex } : {}) } });
      if (!r.ok && /capacité/.test(r.motif)) continue;
      break; // une seule tentative par passage
    }
  }
}

/**
 * D-331 : ordre de passage des écuries de l'IA dans le plan, tiré chaque semaine. Avec les réponses en direct, la première écurie qui
 * fait une offre acceptable signe : un ordre fixe (alphabétique) avantagerait toujours les mêmes.
 */
export function ordreEcuriesIA(monde: Monde): Ecurie[] {
  return tirageLocal(monde, 'marche.ordre', monde.date.annee, monde.date.semaine).melanger(ecuriesActives(monde));
}

function planIA(monde: Monde, liste: Personne[], commander: Commander): void {
  const annee = monde.date.annee;
  for (const e of ordreEcuriesIA(monde)) {
    if (!iaDecide(e, 'pilotes')) continue;
    const tp = teamPrincipal(monde, e.id);
    if (!tp) continue;
    const audace = (tp.traits['risque'] ?? 10) / 20;
    // 1. Les demandes des agents sont suivies dans suivreDemandesIA (D-331), avant ce plan.
    // 2. Nouvelles offres, pour la saison suivante puis (pré-accords d'exception) celle d'après.
    const annees = monde.date.semaine >= PLAN_MARCHE.preAccordSemaineMin ? [annee + 1, annee + 2] : [annee + 1];
    for (const debut of annees) {
      const enCours = () => offresMarche(monde).filter((o) => o.ecurie === e.id && o.debut === debut && (o.statut === 'en_attente' || o.statut === 'contre_offre')).length;
      // D-331 : une réponse en direct peut signer un contrat pendant le plan : les places libres se relisent après chaque offre.
      const besoins = () => besoinsPour(monde, e.id, debut);
      if (besoins() - enCours() <= 0) continue;
      // Promesse d'académie en cours : le jeune promis d'abord, dès qu'un baquet se libère avant l'échéance (6b-2).
      const promis = (Object.values(table(monde, TABLE_PROMESSES)) as unknown as Promesse[])
        .filter((x) => x.type === 'titularisation' && x.statut === 'en_cours' && x.organisation === e.id && debut <= x.echeance.annee)
        .map((x) => table(monde, TABLES.personnes)[x.beneficiaire] as unknown as Personne | undefined)
        .filter((p): p is Personne => !!p);
      for (const p of promis) {
        if (besoins() - enCours() <= 0) break;
        const duree = Math.min(Math.max(2, dureeContrat(monde, p)), anneesLibres(monde, e.id, debut - 1));
        if (duree >= 1) offreIA(monde, commander, { type: 'marche.offre', auteur: tp.id, parametres: { ecurie: e.id, personne: p.id, salaire: arrondi(salaireOffert(monde, e, tp, p)), duree, debut } });
      }
      const cibles = ciblesPour(monde, e, tp, debut, liste);
      const meilleurLibre = cibles.find((c) => !c.debauchage)?.score ?? -Infinity;
      for (const c of cibles) {
        if (besoins() - enCours() <= 0) break;
        if (c.debauchage && c.score < meilleurLibre + PLAN_MARCHE.ecartDebauchage) continue;
        if (debut === annee + 2) {
          // Pré-accord à deux saisons : réservé aux candidats d'exception, et rare.
          const rang = liste.indexOf(c.p);
          const dejaFaits = offresMarche(monde).filter((o) => o.ecurie === e.id && o.debut === annee + 2 && o.statut !== 'expiree' && o.statut !== 'retiree' && o.statut !== 'refusee').length;
          if (rang < 0 || rang >= PLAN_MARCHE.preAccordRang || dejaFaits >= PLAN_MARCHE.preAccordsParSaison) continue;
        }
        if (offresMarche(monde).some((o) => o.ecurie === e.id && o.personne === c.p.id && o.statut !== 'expiree' && o.statut !== 'retiree')) continue;
        // D-219 bis : l'IA accepte la clause qu'impose une star (mêmes règles que le joueur).
        const ex = clauseExigee(monde, c.p, e.id);
        const r = offreIA(monde, commander, { type: 'marche.offre', auteur: tp.id, parametres: { ecurie: e.id, personne: c.p.id, salaire: arrondi(c.salaire), duree: c.duree, debut, ...(ex ? { clauseSortie: ex } : {}) } });
        if (!r.ok && /capacité/.test(r.motif)) break;
      }
    }
  }
}

/** Ouverture de la fenêtre : décisions de prolongation des titulaires dont le contrat finit cette année (IA), face au marché. */
function prolongationsTitulaires(monde: Monde, liste: Personne[], seulement?: string): void {
  const idx = indexerContrats(monde);
  for (const c of contratsTries(monde)) {
    if (c.statut !== 'actif' || c.type !== 'emploi' || c.poste !== POSTE_MARCHE || c.fin !== monde.date.annee || c.nonProlonge) continue;
    if (seulement && c.organisation !== seulement) continue;
    const e = ecurie(monde, c.organisation);
    if (!e || !iaDecide(e, 'pilotes')) continue;
    const tp = teamPrincipal(monde, e.id);
    if (!tp) continue;
    // Meilleur remplaçant accessible sur le marché (libres, fins de contrat, jeunes) : niveau, plus le pari sur sa progression.
    const remplacant = Math.max(0, ...liste
      .filter((p) => { if (p.id === c.personne) return false; const d = disponibilite(monde, p, e, monde.date.annee + 1, idx); return typeof d !== 'string' && d.indemniteMEUR === 0; })
      .filter((p) => valeurTitulaire(monde, p) <= e.budgetMEUR * 0.06)
      .map((p) => niveauMetier(p) + HORIZON.poids * Math.max(0, Math.min(potentielEstime(monde, e.id, p).centre - niveauMetier(p), HORIZON.progressionParAn * 2))));
    // Les baquets de l'an prochain sont déjà tous promis (pré-accords) : pas de prolongation possible.
    const dureeMax = anneesLibres(monde, e.id, monde.date.annee);
    if (dureeMax < 1) { nePasProlonger(monde, c, tp.id, 'baquets de la saison prochaine déjà attribués'); continue; }
    deciderProlongation(monde, c, tp, remplacant, dureeMax);
  }
}

/* ===================================================================== Prise d'effet (semaine 50) */

/** Contrats signés qui commencent l'an prochain : la personne quitte son employeur (fin ou rachat) et rejoint sa nouvelle écurie. */
export function activerContratsSignes(monde: Monde): void {
  // Audit n°5 : sans effet hors de la semaine de prise d'effet (appel en double ou à contretemps après une reprise).
  if (monde.date.semaine < SEMAINE_FIN_CONTRATS) return;
  const annee = monde.date.annee;
  for (const c of contratsTries(monde)) {
    if (c.type !== 'emploi' || c.statut !== 'signe' || c.debut !== annee + 1) continue;
    activerContrat(monde, c);
  }
}

/** Prise d'effet d'un contrat signé : la personne quitte son employeur (fin ou rachat) et rejoint sa nouvelle écurie. */
function activerContrat(monde: Monde, c: Contrat): void {
  const annee = c.debut - 1;
  {
    const p = table(monde, TABLES.personnes)[c.personne] as unknown as Personne | undefined;
    const e = ecurie(monde, c.organisation);
    if (!p || !e || p.statut === 'retraite' || e.statut !== 'active') {
      c.statut = 'rompu'; c.motifFin = 'demission';
      // Bilan joueur du 29/11 : un contrat signé qui tombe (retraite, écurie disparue) est annoncé (avant : rompu en silence, la recrue
      // « disparaissait » de l'effectif).
      if (p && e) ajouterEvenement(monde, {
        type: 'marche.contrat_signe_annule', acteurs: [{ id: p.id, role: 'personne' }, { id: e.id, role: 'organisation' }], importance: e.pilotee ? 4 : 2, visibilite: 'public',
        contexte: { contrat: c.id, motif: p.statut === 'retraite' ? 'retraite' : 'ecurie_disparue' },
        texte: p.statut === 'retraite' ? `${p.prenom} ${p.nom} prend sa retraite : son contrat signé avec ${e.nom} pour ${c.debut} est annulé.` : `Le contrat signé par ${p.prenom} ${p.nom} avec ${e.nom} est annulé.`,
      });
      return;
    }
    for (const x of contrats(monde)) {
      if (x.personne !== p.id || x.type !== 'emploi' || x.statut !== 'actif') continue;
      if (x.fin > annee && x.organisation !== c.organisation) { x.statut = 'rompu'; x.motifFin = 'rachat'; }
      else { x.statut = 'termine'; x.motifFin = 'echeance'; }
    }
    // Audit 6.3 et 6.10 : arrivé en F1 sous contrat, un affilié quitte son académie tout de suite (avant : jusqu'à un an de plus,
    // financement compris), avec un fait.
    const aff = affiliationDe(monde, p.id);
    if (aff && c.poste.startsWith('pilote')) {
      aff.statut = 'termine'; aff.motifFin = 'echeance';
      ajouterEvenement(monde, { type: 'academie.fin_affiliation', acteurs: [{ id: p.id, role: 'personne' }, { id: aff.organisation, role: 'organisation' }], importance: 1, visibilite: 'public', contexte: { contrat: aff.id, motif: 'arrivee_en_f1', ecurie: e.id } });
    }
    const ancienne = p.ecurie;
    const ancienPoste = p.poste;
    // Phase 7b : la personne remplacée est libérée (licenciement, indemnité versée par le paiement centralisé).
    if (c.remplace) {
      const pr = table(monde, TABLES.personnes)[c.remplace] as unknown as Personne | undefined;
      const cr = pr ? contratEmploi(monde, pr.id) : undefined;
      if (pr && cr && cr.organisation === e.id && cr.poste === c.poste) liberer(monde, pr, cr, 'licenciement');
    }
    // Phase 7b : non-concurrence d'une personne débauchée (D-117 : 6 mois).
    if (c.nonConcurrenceSemaines) p.nonConcurrenceJusqua = { annee: c.debut, semaine: c.nonConcurrenceSemaines };
    // Phase 7b : départ en groupe d'un responsable technique influent débauché (D-077).
    if (c.nonConcurrenceSemaines && ancienne && ancienne !== e.id) departEnGroupe(monde, p, ancienne, e.id);
    p.statut = 'actif';
    p.ecurie = e.id;
    delete p.junior;
    delete p.libreDepuis;
    if (ancienPoste !== c.poste) changerMetier(p, c.poste, tirageLocal(monde, 'carriere.metier', p.id, annee), age(monde, p));
    c.statut = 'actif';
    if (c.poste === POSTE_MARCHE) transfererSponsors(monde, p); // phase 7c : le sponsor accompagnant suit son pilote
    ajouterEvenement(monde, {
      type: 'recrutement', acteurs: [{ id: p.id, role: 'personne' }, { id: e.id, role: 'organisation' }, ...(ancienne ? [{ id: ancienne, role: 'ancienne' }] : [])],
      // Jalon A : l'arrivée s'explique par la signature conclue pendant la fenêtre du marché.
      importance: ancienne === e.id ? 2 : 3, visibilite: 'public', causes: causesConnues(monde, dernierFait(monde, (x) => x.type === 'marche.signature' && x.contexte['contrat'] === c.id, 3)),
      contexte: { contrat: c.id, poste: c.poste, salaire: c.salaireMEUR, marche: true, ancienneEcurie: ancienne || null },
      // Bilan Cadilac : une personne qui avait re-signé avec son écurie « reste », elle ne « rejoint » pas l'écurie où elle était déjà.
      texte: ancienne === e.id ? `${nom(monde, p.id)} entame son nouveau contrat avec ${e.nom} (jusqu’en ${c.fin}).`
        : `${nom(monde, p.id)} rejoint ${e.nom}${ancienne ? ` (en provenance de ${nom(monde, ancienne)})` : ''}.`,
    });
  }
}

/** Départ en groupe : l'influence (leadership, gestion humaine) d'un responsable technique entraîne une partie de son département. */
function departEnGroupe(monde: Monde, p: Personne, ancienne: string, nouvelle: string): void {
  const type = p.poste === 'responsable_aero' ? 'aero' : p.poste === 'responsable_conception' || p.poste === 'directeur_technique' ? 'conception' : null;
  if (!type) return;
  const influence = ((p.competences['leadership'] ?? 10) + (p.competences['gestionHumaine'] ?? 10)) / 40;
  if (influence < DEPART_GROUPE.seuilInfluence) return;
  const deps = Object.values(table(monde, TABLES.departements)) as unknown as Departement[];
  const ancien = deps.find((d) => d.ecurie === ancienne && d.type === type);
  const nouveau = deps.find((d) => d.ecurie === nouvelle && d.type === type);
  if (!ancien || !nouveau) return;
  const perte = Math.round(DEPART_GROUPE.niveauMax * influence * 10) / 10;
  ancien.niveauMoyen = Math.max(1, Math.round((ancien.niveauMoyen - perte) * 10) / 10);
  nouveau.niveauMoyen = Math.min(20, Math.round((nouveau.niveauMoyen + perte / 2) * 10) / 10);
  ajouterEvenement(monde, {
    type: 'personnel.depart_groupe', acteurs: [{ id: p.id, role: 'personne' }, { id: ancienne, role: 'ancienne' }, { id: nouvelle, role: 'organisation' }],
    importance: 2, visibilite: 'public', contexte: { departement: type, perte },
    texte: `Des ingénieurs suivent ${nom(monde, p.id)} chez ${nom(monde, nouvelle)}.`,
  });
}

/**
 * D-216 (A) — boîte de réception du marché d'une écurie : offres acceptées, refusées ou expirées, approches de ses pilotes et de son
 * personnel (offres de rachat), réponses des employeurs (y compris celles de l'équipe quand le domaine est délégué), rachats conclus,
 * contrats signés qui tombent. `apres` : numéro d'événement (seuls les faits plus récents sont rendus).
 */
export const TYPES_MESSAGES_MARCHE = ['marche.signature', 'marche.offre_refusee', 'marche.offre_expiree', 'marche.offre_rachat', 'marche.rachat_accepte', 'marche.rachat_refuse', 'marche.contrat_signe_annule', 'marche.contre_attaque', 'marche.demande_agent', 'personnel.proposition', 'marche.clause_sortie', 'agent.demarchage'] as const;
export const numeroEvenement = (id: string) => Number(id.slice(id.lastIndexOf('_') + 1)) || 0;
export function messagesMarche(monde: Monde, idEcurie: string, apres = 0): Evenement[] {
  const nous = (ev: Evenement, role: string) => ev.acteurs.some((a) => a.id === idEcurie && a.role === role);
  const res: Evenement[] = [];
  for (const id of Object.keys(monde.evenements)) {
    const ev = monde.evenements[id]!;
    if (!(TYPES_MESSAGES_MARCHE as readonly string[]).includes(ev.type) || numeroEvenement(id) <= apres) continue;
    let garde = false;
    switch (ev.type) {
      case 'marche.signature': garde = nous(ev, 'organisation') || nous(ev, 'cedant'); break;
      case 'marche.offre_refusee': case 'marche.offre_expiree': garde = nous(ev, 'organisation'); break;
      case 'marche.offre_rachat': garde = nous(ev, 'cedant'); break;
      case 'marche.rachat_accepte': case 'marche.rachat_refuse': garde = nous(ev, 'organisation') || nous(ev, 'cedant'); break;
      case 'marche.contrat_signe_annule': garde = nous(ev, 'organisation'); break;
      case 'marche.contre_attaque': case 'personnel.proposition': case 'marche.clause_sortie': garde = nous(ev, 'organisation'); break;
      // D-228 : un agent nous propose un pilote, ou démarche ailleurs le pilote que nous employons.
      case 'agent.demarchage': garde = nous(ev, 'organisation') || nous(ev, 'employeur'); break;
    }
    if (garde) res.push(ev);
  }
  return res.sort((a, b) => numeroEvenement(a.id) - numeroEvenement(b.id));
}

/** Fin de saison : offres effacées (volume borné), réputation de prédateur qui s'efface. */
export function clotureMarche(monde: Monde): void {
  const t = table(monde, TABLES.offres);
  for (const id of Object.keys(t)) delete t[id];
  const tc = table(monde, TABLES.candidatures);
  for (const id of Object.keys(tc)) delete tc[id];
  for (const e of ecuriesActives(monde)) {
    if (e.reputationPredateur) e.reputationPredateur = Math.round(e.reputationPredateur * PREDATEUR.inertie * 1000) / 1000 || undefined;
    delete e.propositionsPersonnel; // D-216 (B2) : propositions de la saison effacées
  }
}

/** Clôture de la fenêtre : réponses définitives aux offres en attente, puis expiration notifiée de celles qui restent. */
export function cloturerFenetre(monde: Monde): void {
  repondreAuxOffres(monde, true);
  for (const o of offresMarche(monde)) {
    if (o.statut !== 'en_attente' && o.statut !== 'contre_offre') continue;
    o.statut = 'expiree';
    ajouterEvenement(monde, {
      type: 'marche.offre_expiree', acteurs: [{ id: o.personne, role: 'personne' }, { id: o.decideur, role: 'auteur' }, { id: o.ecurie, role: 'organisation' }],
      importance: 1, visibilite: 'prive', contexte: { offre: o.id, salaire: o.salaireMEUR, debut: o.debut, salaireDemande: o.salaireDemande ?? null, poste: o.poste },
      texte: `La fenêtre de transferts se ferme : l'offre de ${nom(monde, o.ecurie)} à ${nom(monde, o.personne)} expire sans accord.`,
    });
  }
}

/**
 * Audit de la phase 10 (arbitrage du porteur) : quand le joueur délègue ses pilotes pendant la fenêtre du marché, son équipe reprend
 * aussitôt les décisions de prolongation que l'IA prend à l'ouverture (même règle que l'IA).
 */
export function reprendreProlongationsPilotes(monde: Monde, idEcurie: string): void {
  if (monde.date.semaine < FENETRE.debut || monde.date.semaine > FENETRE.fin) return;
  prolongationsTitulaires(monde, vivier(monde), idEcurie);
}

export const systemeMarche: Systeme = {
  nom: 'marche.transferts',
  executer({ monde, date, commanderIA }) {
    const toutLAnnee = parametre(monde, 'marche.toutLAnnee', MERCATO.ouvertToutLAnnee) > 0;
    if (!toutLAnnee && date.semaine === FENETRE.cloture) { cloturerFenetre(monde); return; }
    // D-193 : hors du pic de l'IA, le marché reste ouvert : réponses aux offres et expiration, tous les FENETRE.pas semaines.
    if (toutLAnnee && !enPicIA(monde)) {
      if (date.semaine % FENETRE.pas === 0) {
        reponsesEmployeursIA(monde, (c) => commanderIA(c)); repondreAuxOffres(monde); suivreDemandesIA(monde, (c) => commanderIA(c)); expirerOffres(monde);
        // D-287 : coups précoces de l'IA, avant le pic de l'été.
        if (date.semaine >= COUPS_PRECOCES.semaineMin && date.semaine < FENETRE.debut) coupsPrecoces(monde, vivier(monde), (c) => commanderIA(c));
      }
      return;
    }
    if (date.semaine < FENETRE.debut || date.semaine > FENETRE.fin || (date.semaine - FENETRE.debut) % FENETRE.pas !== 0) return;
    if (toutLAnnee) expirerOffres(monde);
    const liste = vivier(monde);
    if (date.semaine === FENETRE.debut) prolongationsTitulaires(monde, liste);
    if (date.semaine === FENETRE.debut) offrePiloteSoutenu(monde); // levier B (prototype, désactivé par défaut)
    reponsesEmployeursIA(monde, (c) => commanderIA(c));
    repondreAuxOffres(monde);
    suivreDemandesIA(monde, (c) => commanderIA(c)); // D-331
    if (date.semaine === CANDIDATURES.semaine) candidaturesSpontanees(monde, (c) => commanderIA(c));
    suivreSonPilote(monde, (c) => commanderIA(c)); // D-341
    planIA(monde, liste, (c) => commanderIA(c));
    planPersonnel(monde, (c) => commanderIA(c));
  },
};

export function installerMarche<M extends { ajouterSysteme(s: Systeme): M; commandes: { enregistrer(d: DefinitionCommande): unknown } }>(moteur: M): M {
  moteur.ajouterSysteme(systemeMarche);
  moteur.ajouterSysteme(systemeClausesSortie); // D-219
  moteur.ajouterSysteme(systemeCommercial); // phase 7c
  moteur.commandes.enregistrer(commandeOffre);
  moteur.commandes.enregistrer(commandeCandidature);
  moteur.commandes.enregistrer(commandeRetirerOffre);
  moteur.commandes.enregistrer(commandeReponseRachat);
  moteur.commandes.enregistrer(commandePropositionPersonnel);
  return moteur;
}
