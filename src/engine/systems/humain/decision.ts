/**
 * Décisions humaines par utilité (phase 4, §5) : valeur de marché, évaluation d'une offre par un salarié,
 * évaluation d'un candidat par une écurie. Chaque décision garde ses principales raisons (« Pourquoi ? »).
 *
 * Anti-double comptage (D-070) : les souvenirs n'entrent qu'à travers les relations ; le moral n'entre pas.
 */

import { niveauReconverti } from '../carriere/profil';
import { termeCasseRecrutement } from '../saison/casse';
import { synergie } from './ingenieurs-piste';
import { CARRIERE_INGENIEUR_PISTE } from '../../balance/ingenieurs';
import { CASSE_RECRUTEMENT } from '../../balance/course';
import { COMPETENCES_TRANSVERSALES, courbeAge } from '../../balance/personnages';
import { CROISSANCE_SALAIRE_PAR_POINT, PENALITE_AGE_RECRUTEMENT, PENALITE_BAISSE_SALAIRE, PRIME_EXPERIENCE_F1, PRIME_PALMARES, RETOUR_APRES_DEPART, SALAIRE_REFERENCE_MEUR, STAR_EXIGEANTE, STAR_NEGOCIATION, STATUT_N2, PRIMES_PILOTES, PRIMES_PREMIERE_SAISON, UTILITE, VALEUR_MARCHE } from '../../balance/contrats';
import { idsTries, parametre, table, type Monde } from '../../core/monde';
import { tirageLocal } from '../../core/moteur';
import { TABLES, type Carriere, type Contrat, type Ecurie, type GrandPrix, type Palmares, type Personne, type Poste, type Saison } from '../../model/types';
import { relation, souvenirsDe } from '../memoire';
import { ecuriesActives, indiceMoyen, niveauPilote } from '../saison/performance';
import { reputation, TABLE_PROMESSES, type Promesse, type TypePromesse } from './promesses';
import { PROMOTION_AFFILIE, REPUTATION_RECRUTEMENT_F1 } from '../../balance/juniors';
import { potentielEstime } from '../carriere/estimation';
import { AGENTS } from '../../balance/commercial';
import { agentDe } from '../marche/commercial';
import { ATTRAIT_POSTE_SUPERIEUR, OFFRE_RESERVE, LASSITUDE_PERSONNEL, LASSITUDE_PILOTE, PREDATEUR, RANG_POSTE, USURE_SUCCES, USURE_SUCCES_RENFORCEE } from '../../balance/marche';
import { utiliteImage } from '../medias/acces';
import { nombreGrandsPrix } from '../politique/acces';

const borner = (x: number, min = -1, max = 1) => Math.min(max, Math.max(min, x));

export interface Raison {
  libelle: string;
  contribution: number;
}

/** Niveau métier (1–20) : niveau pilote pour les pilotes, moyenne des compétences du métier sinon. */
export function niveauMetier(p: Personne): number {
  if (p.poste.startsWith('pilote')) return niveauPilote(p, false);
  const v = Object.entries(p.competences).filter(([c]) => !(COMPETENCES_TRANSVERSALES as readonly string[]).includes(c)).map(([, x]) => x);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 10;
}

export function age(monde: Monde, p: Personne): number {
  return monde.date.annee - p.anneeNaissance;
}

/** Force sportive d'une écurie (0 = dernière, 1 = première) : dernier classement constructeurs, sinon indice voiture. */
export function forceEcurie(monde: Monde, idEcurie: string): number {
  const saisons = (Object.values(table(monde, TABLES.saisons)) as unknown as Saison[]).filter((s) => s.termine).sort((a, b) => b.annee - a.annee);
  const derniere = saisons[0];
  if (derniere) {
    const i = derniere.constructeurs.findIndex((c) => c.ecurie === idEcurie);
    if (i >= 0) return derniere.constructeurs.length > 1 ? 1 - i / (derniere.constructeurs.length - 1) : 1;
  }
  const classement = ecuriesActives(monde).map((e) => [e.id, indiceMoyen(monde, e)] as const).sort((a, b) => b[1] - a[1]);
  const i = classement.findIndex(([id]) => id === idEcurie);
  return classement.length > 1 && i >= 0 ? 1 - i / (classement.length - 1) : 0.5;
}

/** Valeur de marché annuelle (M€) : niveau métier, âge et courbe du métier, potentiel restant. */
export function valeurMarche(monde: Monde, p: Personne): number {
  const ref = SALAIRE_REFERENCE_MEUR[p.poste] ?? 1;
  const niveau = niveauMetier(p);
  const a = age(monde, p);
  const courbe = courbeAge(p.poste);
  let facteurAge = 1;
  if (a > courbe.declinApres) facteurAge = Math.max(0.4, 1 - 0.08 * (a - courbe.declinApres));
  // Phase 6a : l'opinion du paddock sur le potentiel, jamais le vrai potentiel caché.
  else if (a < courbe.progressionJusqua) facteurAge = 1 + 0.03 * Math.max(0, potentielEstime(monde, null, p).centre - niveau);
  const titres = (Object.values(table(monde, TABLES.palmares)) as unknown as Palmares[]).filter((x) => x.championPilote === p.id).length;
  const palmares = 1 + Math.min(PRIME_PALMARES.plafond, PRIME_PALMARES.parTitre * titres);
  // D-311 : un débutant en F1 coûte moins, un pilote expérimenté fait valoir sa carrière.
  const saisons = p.carriere?.saisonsF1 ?? 0;
  const experience = p.poste !== 'pilote_titulaire' && p.poste !== 'pilote_reserve' ? 1
    : saisons === 0 ? PRIME_EXPERIENCE_F1.facteurDebutant : 1 + Math.min(PRIME_EXPERIENCE_F1.plafond, PRIME_EXPERIENCE_F1.parSaison * saisons);
  return borner(ref * Math.pow(CROISSANCE_SALAIRE_PAR_POINT, niveau - 15) * facteurAge * palmares * experience, VALEUR_MARCHE.min, VALEUR_MARCHE.max);
}

export function ecurie(monde: Monde, id: string): Ecurie | undefined {
  return table(monde, TABLES.ecuries)[id] as unknown as Ecurie | undefined;
}

/** Années passées sous contrat avec une organisation (contrats + carrière des données). */
/**
 * Index des contrats et des carrières par personne, posé seulement pendant un passage de masse (performance, phase 8d) ; mêmes éléments,
 * même ordre que le parcours de la table. Les appelants le retirent à la fin de leur passage.
 */
export const indexAnciennete = new WeakMap<Monde, { contrats: Map<string, Contrat[]>; carrieres: Map<string, Carriere[]> }>();
export function indexerAnciennete(monde: Monde): void {
  const contrats = new Map<string, Contrat[]>(), carrieres = new Map<string, Carriere[]>();
  for (const c of Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]) (contrats.get(c.personne) ?? contrats.set(c.personne, []).get(c.personne)!).push(c);
  for (const c of Object.values(table(monde, TABLES.carrieres)) as unknown as Carriere[]) (carrieres.get(c.personne) ?? carrieres.set(c.personne, []).get(c.personne)!).push(c);
  indexAnciennete.set(monde, { contrats, carrieres });
}

export function anneesDans(monde: Monde, p: Personne, organisation: string): number {
  return anneesVecues(monde, p, organisation).size;
}

/** Années (saisons) vécues dans une organisation, réelles du passé et du jeu (audit 8.2 : la fenêtre n'est pas forcément continue). */
export function anneesVecues(monde: Monde, p: Personne, organisation: string): Set<number> {
  const idx = indexAnciennete.get(monde);
  const contrats = (idx ? idx.contrats.get(p.id) ?? [] : (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[])).filter((c) => c.personne === p.id && c.organisation === organisation);
  const carriere = (idx ? idx.carrieres.get(p.id) ?? [] : (Object.values(table(monde, TABLES.carrieres)) as unknown as Carriere[])).filter((c) => c.personne === p.id && c.ecurieLignee === organisation);
  const annees = new Set<number>();
  for (const c of contrats) for (let y = c.debut; y <= Math.min(c.fin, monde.date.annee); y++) annees.add(y);
  for (const c of carriere) for (let y = c.de; y <= c.a; y++) annees.add(y);
  return annees;
}

/** Écurie formatrice : la première de la carrière connue. */
export function ecurieFormatrice(monde: Monde, p: Personne): string | undefined {
  const c = (Object.values(table(monde, TABLES.carrieres)) as unknown as Carriere[]).filter((x) => x.personne === p.id).sort((a, b) => a.de - b.de)[0];
  return c?.ecurieLignee;
}

export interface Offre {
  organisation: string;
  /** Personne qui décide au nom de l'organisation (team principal). */
  decideur: string;
  poste: Personne['poste'];
  salaireMEUR: number;
  dureeAnnees: number;
  promesses: TypePromesse[];
  /** Vrai s'il s'agit de prolonger avec l'employeur actuel. */
  prolongation: boolean;
  /** D-219 : clause de sortie sur résultats proposée (pilotes). */
  clauseSortie?: 'podium_1' | 'podiums_2';
  /** D-325 : statut de n°2 demandé au pilote. */
  statutN2?: boolean;
  /** D-326 : primes par victoire et par podium (M€). */
  primeVictoireMEUR?: number;
  primePodiumMEUR?: number;
}

export interface Evaluation {
  utilite: number;
  raisons: Raison[];
  /** Ligne rouge déclenchée (refus ou acceptation absolus), avec son libellé. */
  ligneRouge?: { sens: 'refus' | 'acceptation'; libelle: string };
}

function poidsValeur(p: Personne, v: string): number {
  const n = p.valeurs[v] ?? 10;
  // Tout le monde tient un minimum à l'argent et à l'équité, même ceux pour qui ce n'est pas une valeur forte.
  const socle = v === 'argent' || v === 'equite' ? UTILITE.socleArgentEquite : 0;
  return (socle + n / 20) * (n >= UTILITE.seuilConviction ? UTILITE.multiplicateurConviction : 1);
}

/** Souvenir fort de trahison ou d'humiliation envers une organisation ou son dirigeant. */
function aEteTrahiPar(monde: Monde, p: Personne, organisation: string, decideur: string): boolean {
  return souvenirsDe(monde, p.id).some((s) => (s.cible === organisation || s.cible === decideur) && ['trahison', 'humiliation', 'promesse_rompue'].includes(s.etiquette) && s.intensite > 0.25);
}

/** Lignes rouges situationnelles (D-067) : seulement pour une valeur ≥ 19 chez une personne qui se remet peu en question. */
/**
 * Valeur de référence d'une offre (11/12, porteur : un junior « qui ne demande rien » pour un baquet de F1 « ne doit pas arriver ») :
 * la valeur de marché au poste offert quand elle est plus haute que celle du poste actuel (un junior ou un réserviste à qui l'on offre
 * un baquet de titulaire le juge comme un titulaire débutant, D-311) ; jamais plus basse (un titulaire à qui l'on offre la réserve
 * garde ses exigences). Mêmes règles pour le joueur et l'IA (l'IA offrait déjà un salaire de titulaire, `valeurTitulaire`).
 */
export function valeurOffre(monde: Monde, p: Personne, o: Offre): number {
  const ici = valeurMarche(monde, p);
  return o.poste === p.poste ? ici : Math.max(ici, valeurMarche(monde, { ...p, poste: o.poste }));
}

export function ligneRouge(monde: Monde, p: Personne, o: Offre): Evaluation['ligneRouge'] {
  // Audit des phases 10–11 (cause des départs répétés de la chronique) : on ne revient pas aussitôt dans l'écurie qu'on vient de quitter
  // (départ à l'amiable, démission, licenciement, non-prolongation) ; avant, le recrutement d'urgence la réembauchait la même semaine.
  const d = p.dernierDepart;
  // D-300 : un pilote parti avec l'ancien team principal (contrat lié) ne revient jamais dans cette écurie.
  if (d && d.organisation === o.organisation && d.motif === 'clause_liee') return { sens: 'refus', libelle: 'est parti pour de bon' };
  if (d && d.organisation === o.organisation && monde.date.annee - d.annee <= RETOUR_APRES_DEPART.saisons) return { sens: 'refus', libelle: 'vient de quitter cette écurie' };
  if ((p.traits['remiseEnQuestion'] ?? 10) > UTILITE.remiseEnQuestionMaxLigneRouge) return undefined;
  const fort = (v: string) => (p.valeurs[v] ?? 0) >= UTILITE.seuilLigneRouge;
  const valeur = valeurOffre(monde, p, o);
  if (fort('equite') && aEteTrahiPar(monde, p, o.organisation, o.decideur)) return { sens: 'refus', libelle: 'ne travaille jamais pour ceux qui l’ont trahi' };
  if (fort('argent') && o.salaireMEUR < 0.95 * valeur) return { sens: 'refus', libelle: 'ne signe jamais sous sa valeur' };
  if (fort('victoire') && forceEcurie(monde, o.organisation) < 0.3) return { sens: 'refus', libelle: 'refuse une écurie sans ambition sportive' };
  if (fort('stabilite') && o.dureeAnnees <= 1) return { sens: 'refus', libelle: 'refuse les contrats d’un an' };
  if (fort('fidelite') && o.prolongation && !aEteTrahiPar(monde, p, o.organisation, o.decideur) && o.salaireMEUR >= 0.7 * valeur) return { sens: 'acceptation', libelle: 'reste fidèle à son écurie' };
  if (fort('racines') && ecurieFormatrice(monde, p) === o.organisation && o.salaireMEUR >= 0.6 * valeur) return { sens: 'acceptation', libelle: 'veut finir sa carrière dans son écurie formatrice' };
  return undefined;
}

/**
 * D-326 : repère des primes de résultats d'une écurie : ses victoires et podiums de la saison passée ; si aucune saison n'a encore été
 * courue dans la partie (option 3 du porteur), ce qu'on attend du rang de sa voiture (`PRIMES_PREMIERE_SAISON`).
 */
export function resultatsReferencePrimes(monde: Monde, idEcurie: string): { victoires: number; podiums: number; source: 'saison' | 'voiture'; rang?: number } {
  let victoires = 0, podiums = 0, courue = false;
  for (const g of Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]) {
    if (g.saison !== monde.date.annee - 1 || !g.termine) continue;
    courue = true;
    for (const r of g.resultats) {
      if (r.ecurie !== idEcurie || r.position === null || r.position > 3) continue;
      podiums++;
      if (r.position === 1) victoires++;
    }
  }
  if (courue) return { victoires, podiums, source: 'saison' };
  const classement = ecuriesActives(monde).map((e) => [e.id, indiceMoyen(monde, e)] as const).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const rang = classement.findIndex(([id]) => id === idEcurie) + 1;
  const n = nombreGrandsPrix(monde), P = PRIMES_PREMIERE_SAISON;
  return {
    victoires: (P.partVictoiresParRang[rang - 1] ?? 0) * n,
    podiums: (P.partPodiumsParRang[rang - 1] ?? 0) * P.podiumsParCourse * n,
    source: 'voiture', ...(rang > 0 ? { rang } : {}),
  };
}

/**
 * D-326 : somme annuelle (M€) que le pilote attend des primes de victoire et de podium d'une offre : victoires et podiums de référence de
 * l'écurie (`resultatsReferencePrimes`), partagés entre ses titulaires, multipliés par les primes, puis par sa confiance (0,5 à 1 selon
 * son ambition). 0 sans prime (aucun calcul : le monde simulé ne change pas tant que personne ne propose de prime).
 */
export function primesResultatsAttendues(monde: Monde, p: Personne, o: Pick<Offre, 'organisation' | 'primeVictoireMEUR' | 'primePodiumMEUR'>): number {
  const pv = o.primeVictoireMEUR ?? 0, pp = o.primePodiumMEUR ?? 0;
  if (pv <= 0 && pp <= 0) return 0;
  const { victoires, podiums } = resultatsReferencePrimes(monde, o.organisation);
  const confiance = PRIMES_PILOTES.confianceBase + PRIMES_PILOTES.confianceAmbition * ((p.traits['ambition'] ?? 10) / 20);
  return ((victoires * pv + podiums * pp) / PRIMES_PILOTES.pilotesParEcurie) * Math.min(1, confiance);
}

/** Utilité d'une offre pour la personne, avec ses raisons. */
export function evaluerOffre(monde: Monde, p: Personne, o: Offre): Evaluation {
  const raisons: Raison[] = [];
  const ajouter = (libelle: string, x: number) => { if (Math.abs(x) > 1e-6) raisons.push({ libelle, contribution: x }); return x; };
  const eq = ecurie(monde, o.organisation);
  const force = forceEcurie(monde, o.organisation);
  const valeur = valeurOffre(monde, p, o);
  // Phase 7c : la commission de l'agent (en partie ressentie) et un sponsor personnel qui paie le pilote modifient le salaire perçu.
  // D-326 : les primes de résultats, estimées par le pilote, comptent comme un complément de salaire.
  const revenus = (p.sponsorPersonnel && p.sponsorPersonnel.jusqua >= monde.date.annee ? p.sponsorPersonnel.montantMEUR : 0) + primesResultatsAttendues(monde, p, o);
  const ratio = (o.salaireMEUR * (1 - (p.commission ?? 0) * AGENTS.partCommissionRessentie) + revenus) / valeur;
  const anneesIci = anneesDans(monde, p, o.organisation);
  const norme = 3.5;

  let u = 0;
  // Couche 2 : valeurs personnelles.
  u += ajouter(ratio >= 1 ? 'salaire à la hauteur de sa valeur' : 'salaire en dessous de sa valeur', (poidsValeur(p, 'argent') * Math.tanh(3 * (ratio - 1))) / norme);
  u += ajouter(force >= 0.5 ? 'écurie compétitive' : 'écurie peu compétitive', (poidsValeur(p, 'victoire') * (2 * force - 1)) / norme);
  if (o.prolongation) u += ajouter('attaché à son écurie', (poidsValeur(p, 'fidelite') * Math.min(1, anneesIci / 6)) / norme);
  u += ajouter(o.dureeAnnees >= 2 ? 'contrat de plusieurs saisons' : 'contrat court', (poidsValeur(p, 'stabilite') * borner((o.dureeAnnees - 2) / 2)) / norme);
  u += ajouter('projet à construire', (poidsValeur(p, 'defi') * ((1 - force) * 0.6 - 0.2)) / norme);
  if (ratio < 0.8) u += ajouter('offre jugée injuste', (poidsValeur(p, 'equite') * -0.6) / norme);
  if (ratio < UTILITE.seuilOffreInsultante) u += ajouter('offre insultante', UTILITE.penaliteOffreInsultante);
  // Une forte baisse par rapport au salaire actuel se vit mal, même si l'offre correspond à la valeur de marché.
  const actuel = (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).find((c) => c.personne === p.id && c.statut === 'actif' && c.type === 'emploi')?.salaireMEUR;
  if (actuel && o.salaireMEUR < 0.9 * actuel) u += ajouter('baisse de salaire', -PENALITE_BAISSE_SALAIRE * (1 - o.salaireMEUR / actuel) * poidsValeur(p, 'argent'));
  if (eq && (eq.nationalite === p.nationalite || ecurieFormatrice(monde, p) === o.organisation)) u += ajouter('attachement à ses racines', poidsValeur(p, 'racines') / norme);

  // Phase 7a : lassitude d'un pilote installé depuis longtemps (et titré) dans la même écurie : envie d'un nouveau défi.
  const l = lassitude(monde, p);
  if (l.niveau > 0) u += o.organisation === l.ecurie ? ajouter('lassitude après des années dans la même écurie', -l.niveau / 2) : ajouter('envie d’un nouveau défi', l.niveau);
  // Phase 7c : l'agent touche une commission plus forte lors d'un transfert : il pousse parfois au mouvement.
  const ag = agentDe(monde, p);
  if (ag && !o.prolongation) u += ajouter('son agent pousse au transfert', AGENTS.pousseeTransfert * (ag.ambition / 20));
  // Phase 7b : un poste plus important attire les ambitieux.
  if ((RANG_POSTE[o.poste] ?? 0) > (RANG_POSTE[p.poste] ?? 0)) u += ajouter('poste plus important', ATTRAIT_POSTE_SUPERIEUR * ((p.traits['ambition'] ?? 10) / 20));
  // Phase 7a : une écurie réputée prédatrice inspire de la méfiance (un coût, jamais une interdiction).
  if (!o.prolongation && eq?.reputationPredateur) u += ajouter('écurie réputée prédatrice', -Math.min(PREDATEUR.malusMax, PREDATEUR.malusParPoint * eq.reputationPredateur));
  // Phase 11 : l'image publique de l'écurie (une écurie appréciée attire, une écurie mal vue rebute).
  if (eq?.image) u += ajouter(eq.image >= 0 ? 'écurie bien vue' : 'écurie mal vue', utiliteImage(eq));

  // Relations (seul canal des souvenirs) ; réputation si l'on ne se connaît pas.
  const rd = relation(monde, p.id, o.decideur);
  if (rd.familiarite > 0.05 || rd.confiance !== 0 || rd.affinite !== 0) {
    u += ajouter(rd.confiance >= 0 ? 'confiance envers le team principal' : 'méfiance envers le team principal', UTILITE.confianceDecideur * rd.confiance);
    u += ajouter(rd.affinite >= 0 ? 'bonne entente avec le team principal' : 'mauvaise entente avec le team principal', UTILITE.affiniteDecideur * rd.affinite);
  } else {
    const rep = reputation(monde, o.decideur, p.id); // phase 8c : ce que la personne sait (ou a entendu dire) du team principal
    u += ajouter('réputation du team principal', 0.3 * (rep.paroleTenue + rep.fideliteAuPersonnel) / 2);
  }
  // Audit 4.7 : quand le décideur est l'écurie elle-même (conseil), sa relation est déjà comptée ci-dessus : pas de double compte.
  if (o.decideur !== o.organisation) {
    const ro = relation(monde, p.id, o.organisation);
    u += ajouter(ro.confiance >= 0 ? 'confiance envers l’écurie' : 'rancœur envers l’écurie', UTILITE.confianceOrganisation * ro.confiance);
  }

  // Couche 4 : aspirations.
  for (const asp of p.aspirations) {
    if (asp.type === 'etre_champion') u += ajouter('veut devenir champion', UTILITE.aspiration * (2 * force - 1));
    if (asp.type === 'ecurie_prestigieuse' && eq) u += ajouter('veut une écurie prestigieuse', (UTILITE.aspiration * (eq.prestige - 10)) / 10);
    if (asp.type === 'devenir_titulaire' && o.poste === 'pilote_titulaire') u += ajouter('veut devenir titulaire', UTILITE.aspiration * 1.5);
  }
  // Bilan joueur n°2 : un titulaire en place ne redescend pas volontiers réserviste.
  if (o.poste === 'pilote_reserve' && p.poste === 'pilote_titulaire' && p.statut === 'actif') u += ajouter('ne veut pas redevenir réserviste', -OFFRE_RESERVE.malusTitulaire);
  // Promesses : valeur pondérée par leur crédibilité (confiance envers celui qui promet).
  const credibilite = 0.5 + 0.5 * rd.confiance;
  if (o.promesses.includes('statut_n1')) u += ajouter('statut de n°1 promis', 0.4 * ((p.traits['ambition'] ?? 10) / 20) * credibilite);
  // D-325 : accepter d'être n°2 coûte, d'autant plus que le pilote est ambitieux (pendant du n°1 promis, sans crédibilité : c'est certain).
  if (o.statutN2) u += ajouter('devrait accepter d’être n°2', -STATUT_N2.malusAcceptation * ((p.traits['ambition'] ?? 10) / 20));
  // D-216 (C) : une star exige plus d'une petite écurie (pilotes, hors prolongation).
  if (!o.prolongation && o.poste.startsWith('pilote')) {
    const S = STAR_EXIGEANTE;
    const exigence = borner((niveauMetier(p) - S.niveauMin) / (20 - S.niveauMin), 0, 1) * borner((S.forceMax - force) / S.forceMax, 0, 1);
    // D-219 : une clause de sortie sur résultats rassure la star (la première, plus courte, davantage).
    const clause = o.clauseSortie === 'podium_1' ? STAR_NEGOCIATION.partClausePodium1 : o.clauseSortie === 'podiums_2' ? STAR_NEGOCIATION.partClausePodiums2 : 0;
    if (exigence > 0) u += ajouter('une star ne vient pas pour rien dans une petite écurie', -S.malus * exigence * (o.promesses.includes('statut_n1') ? 1 - S.partN1 : 1) * (1 - clause));
    if (exigence > 0 && clause > 0) raisons.push({ libelle: 'clause de sortie si pas de podiums', contribution: 0 });
  }
  if (o.promesses.includes('titularisation')) u += ajouter('titularisation promise', 0.5 * credibilite);

  raisons.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
  return { utilite: u, raisons, ligneRouge: ligneRouge(monde, p, o) };
}

/**
 * Lassitude (D-117 §15.1), calculée et non stockée.
 * - Pilote : saisons dans son écurie au-delà d'un seuil, titres pilotes avec elle.
 * - Personnel (phase 7b) : saisons au même poste dans la même écurie au-delà d'un seuil, titres constructeurs de l'écurie pendant ce temps,
 *   poste supérieur bloqué par quelqu'un de moins bon.
 * Accélérée par le goût du défi et l'ambition, freinée par la loyauté ; plafonnée.
 */
export function lassitude(monde: Monde, p: Personne): { niveau: number; ecurie?: string } {
  if (p.statut !== 'actif' || !p.ecurie) return { niveau: 0 };
  const pilote = p.poste === 'pilote_titulaire';
  const reglage = pilote ? LASSITUDE_PILOTE : LASSITUDE_PERSONNEL;
  if (!pilote && (RANG_POSTE[p.poste] ?? 0) === 0) return { niveau: 0 };
  const vecues = anneesVecues(monde, p, p.ecurie);
  const annees = vecues.size;
  const pal = Object.values(table(monde, TABLES.palmares)) as unknown as Palmares[];
  const titres = pilote
    ? pal.filter((x) => x.championPilote === p.id && x.ecurieChampionPilote === p.ecurie).length
    : pal.filter((x) => x.championConstructeurs === p.ecurie && vecues.has(x.saison)).length;
  const usure = usureSucces(monde, p, vecues).usure;
  if (annees < reglage.anneesMin) return { niveau: usure, ecurie: p.ecurie };
  let brut = reglage.parAnnee * (annees - reglage.anneesMin + 1) + reglage.parTitre * titres;
  if (!pilote) {
    const superieur = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[])
      .find((x) => x.statut === 'actif' && x.ecurie === p.ecurie && (RANG_POSTE[x.poste] ?? 0) === (RANG_POSTE[p.poste] ?? 0) + 1);
    if (superieur && niveauMetier(superieur) <= niveauMetier(p)) brut += LASSITUDE_PERSONNEL.blocage;
  }
  const temperament = (((p.valeurs['defi'] ?? 10) + (p.traits['ambition'] ?? 10)) / 20) * (1.5 - (p.traits['loyaute'] ?? 10) / 20);
  return { niveau: Math.min(reglage.max, Math.max(0, brut * temperament)) + usure, ecurie: p.ecurie };
}

/** Seuil personnel d'usure (3 à 5 titres) selon la patience : loyauté, attachement à la stabilité, peu de goût du défi et d'ambition. */
export function seuilPersonnel(p: Personne): number {
  const patience = ((p.traits['loyaute'] ?? 10) + (p.valeurs['stabilite'] ?? 10) + (20 - (p.valeurs['defi'] ?? 10)) + (20 - (p.traits['ambition'] ?? 10))) / 80;
  return USURE_SUCCES.seuilMin + (USURE_SUCCES.seuilMax - USURE_SUCCES.seuilMin) * Math.min(1, Math.max(0, patience));
}

/**
 * D-140 — usure du succès : titres vécus avec l'écurie, seuil personnel (3 à 5 titres selon le caractère), immunité des très loyaux.
 * Renvoie aussi le signal précurseur (la personne a atteint seuil − anticipation : elle demande un nouveau défi).
 */
export function usureSucces(monde: Monde, p: Personne, anneesConnues?: Set<number>): { usure: number; titres: number; seuil: number; signal: boolean } {
  if (p.statut !== 'actif' || !p.ecurie || (p.traits['loyaute'] ?? 10) >= USURE_SUCCES.loyauteImmunite) return { usure: 0, titres: 0, seuil: Infinity, signal: false };
  const pilote = p.poste === 'pilote_titulaire';
  if (!pilote && (RANG_POSTE[p.poste] ?? 0) === 0) return { usure: 0, titres: 0, seuil: Infinity, signal: false };
  // Audit 8.2 : seuls les titres des saisons réellement vécues dans l'écurie comptent (avant : les N dernières saisons, même pendant
  // une absence).
  const annees = anneesConnues ?? anneesVecues(monde, p, p.ecurie);
  const pal = Object.values(table(monde, TABLES.palmares)) as unknown as Palmares[];
  const constructeurs = pal.filter((x) => x.championConstructeurs === p.ecurie && annees.has(x.saison)).length;
  const titres = pilote ? Math.max(constructeurs, pal.filter((x) => x.championPilote === p.id && x.ecurieChampionPilote === p.ecurie && annees.has(x.saison)).length) : constructeurs;
  const seuil = seuilPersonnel(p);
  const depart = seuil - USURE_SUCCES.anticipation;
  // Piste 3 (27/11) : usure renforcée, réglable.
  const r = parametre(monde, 'usure.renforcee', USURE_SUCCES_RENFORCEE.actif);
  const parTitre = USURE_SUCCES.parTitre * (1 + r * (USURE_SUCCES_RENFORCEE.facteur - 1));
  const max = USURE_SUCCES.max + r * (USURE_SUCCES_RENFORCEE.maxAbsolu - USURE_SUCCES.max);
  const usure = Math.min(max, Math.max(0, parTitre * (titres - depart)));
  return { usure, titres, seuil, signal: titres >= depart };
}

/** Lassitude d'un pilote titulaire (phase 7a) ; nulle pour les autres postes. */
export function lassitudePilote(monde: Monde, p: Personne): { niveau: number; ecurie?: string } {
  return p.poste === 'pilote_titulaire' ? lassitude(monde, p) : { niveau: 0 };
}

/** Utilité de l'alternative (partir, chercher ailleurs) : la valeur de marché moins le coût de l'incertitude. */
export function utiliteAlternative(monde: Monde, p: Personne): number {
  const libres = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).filter((x) => x.statut === 'libre' && x.poste === p.poste).length;
  const concurrence = Math.min(1, libres / 8);
  const risque = (p.traits['risque'] ?? 10) / 20;
  return -UTILITE.coutIncertitude * (1 - risque) * (0.5 + concurrence);
}

export type Reponse = { type: 'accepte' | 'refuse'; raisons: Raison[]; ligneRouge?: string } | { type: 'contre_offre'; salaireDemande: number; raisons: Raison[] };

/** Réponse d'une personne à une offre : accepter, contre-proposer, refuser. */
export function repondre(monde: Monde, p: Personne, o: Offre, cle: string, contreOffrePossible: boolean): Reponse {
  // Phase 10 : l'IA ne décide jamais à la place du joueur. Le manager accepte de prolonger avec son écurie (le conseil reste juge,
  // D-089) et n'est pas sur le marché (offres d'emploi au joueur : phase 14).
  if (p.joueur) return o.organisation === p.ecurie ? { type: 'accepte', raisons: [] } : { type: 'refuse', raisons: [], ligneRouge: 'Le manager du joueur n’est pas sur le marché.' };
  const ev = evaluerOffre(monde, p, o);
  const top = ev.raisons.slice(0, 3);
  if (ev.ligneRouge) return { type: ev.ligneRouge.sens === 'refus' ? 'refuse' : 'accepte', raisons: top, ligneRouge: ev.ligneRouge.libelle };
  const f = tirageLocal(monde, 'decision', p.id, cle);
  const bruit = f.normale(0, UTILITE.bruitBase + ((p.traits['temperament'] ?? 10) / 20) * UTILITE.bruitTemperament);
  const ecart = ev.utilite - utiliteAlternative(monde, p) + bruit;
  if (ecart >= 0) return { type: 'accepte', raisons: top };
  const valeur = valeurOffre(monde, p, o);
  if (contreOffrePossible && ecart > -0.35 && o.salaireMEUR < valeur * 1.3) {
    const audace = ((p.traits['ambition'] ?? 10) + (p.traits['risque'] ?? 10)) / 40;
    // Phase 7c : un agent bon négociateur pousse la demande plus haut.
    const agent = agentDe(monde, p);
    const surenchere = agent ? 1 + AGENTS.surenchere * (agent.negociation / 20) : 1;
    return { type: 'contre_offre', salaireDemande: Math.round(Math.max(o.salaireMEUR * (1 + 0.1 + 0.15 * audace), valeur) * surenchere * 10) / 10, raisons: top };
  }
  return { type: 'refuse', raisons: top };
}

/** Score d'un candidat pour une écurie (IA du team principal) : niveau, potentiel, coût, relations, compatibilité. */
/**
 * Performance (audit de la phase 7, mesuré) : ce qui est commun à tous les candidats d'une écurie (affiliations, promesses dues,
 * souvenirs du décideur) est préparé une seule fois. Mêmes données, mêmes résultats ; à reconstruire si l'état change.
 */
export interface ContexteScore { affiliation: Map<string, Contrat>; promessesDues: Set<string>; souvenirsDecideur: ReturnType<typeof souvenirsDe> }
export function contexteScore(monde: Monde, e: Ecurie, decideur: string): ContexteScore {
  const affiliation = new Map<string, Contrat>();
  for (const x of Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]) if (x.type === 'affiliation' && x.statut === 'actif') affiliation.set(x.personne, x);
  const promessesDues = new Set((Object.values(table(monde, TABLE_PROMESSES)) as unknown as Promesse[])
    .filter((x) => x.type === 'titularisation' && x.statut === 'en_cours' && x.organisation === e.id && x.echeance.annee <= monde.date.annee + 1).map((x) => x.beneficiaire));
  return { affiliation, promessesDues, souvenirsDecideur: souvenirsDe(monde, decideur) };
}

export function scoreCandidat(monde: Monde, e: Ecurie, decideur: string, c: Personne, salaireMEUR: number, ctx?: ContexteScore, poste?: Poste): { score: number; raisons: Raison[] } {
  const raisons: Raison[] = [];
  const ajouter = (libelle: string, x: number) => { raisons.push({ libelle, contribution: x }); return x; };
  const jeunesse = /jeune|junior|filière/i.test(e.politiqueRecrutement) ? 1 : 0;
  let s = 0;
  // D-341 : un ingénieur de piste candidat au poste de directeur sportif est jugé sur son niveau attendu à ce poste (reconversion),
  // pas sur ses notes de réglage et d'analyse.
  const reconverti = poste === 'directeur_sportif' && c.poste === 'ingenieur_piste';
  s += ajouter('niveau', (reconverti ? niveauReconverti(c, poste) : niveauMetier(c)) / 20);
  // Phase 6a : l'écurie juge sur SON estimation du potentiel (département recrutement), pas sur le vrai potentiel.
  s += ajouter('potentiel estimé', ((potentielEstime(monde, e.id, c).centre - niveauMetier(c)) / 20) * (0.3 + 0.4 * jeunesse));
  // Phase 6b : la réputation sportive des jeunes (karting, Apex 4, Apex 3, Apex 2) compte pour les recruteurs.
  if (c.reputationJeune) s += ajouter('réputation junior', REPUTATION_RECRUTEMENT_F1 * c.reputationJeune);
  // Phase 6b-2 : préférence pour ses propres affiliés (et ceux de l'écurie partenaire), surtout si une promesse arrive à échéance.
  const aff = ctx ? ctx.affiliation.get(c.id) : (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).find((x) => x.type === 'affiliation' && x.statut === 'actif' && x.personne === c.id);
  if (aff && (aff.organisation === e.id || aff.organisation === e.ecuriePartenaire)) s += ajouter('affilié de l’académie', aff.organisation === e.id ? PROMOTION_AFFILIE.propre : PROMOTION_AFFILIE.partenaire);
  const promesseEchue = ctx ? ctx.promessesDues.has(c.id) : (Object.values(table(monde, TABLE_PROMESSES)) as unknown as Promesse[]).some((x) => x.type === 'titularisation' && x.statut === 'en_cours' && x.beneficiaire === c.id && x.organisation === e.id && x.echeance.annee <= monde.date.annee + 1);
  if (promesseEchue) s += ajouter('promesse de titularisation', PROMOTION_AFFILIE.promesseEchue);
  const declin = Math.max(0, age(monde, c) - courbeAge(c.poste).declinApres);
  if (declin > 0) s += ajouter('âge', -PENALITE_AGE_RECRUTEMENT * declin);
  const budgetPoste = e.budgetMEUR * (c.poste.startsWith('pilote') ? 0.05 : 0.015);
  s += ajouter('coût', -0.4 * Math.max(0, salaireMEUR / budgetPoste - 1));
  // D-340 : accidents attendus (pièces à refaire et points perdus sur abandon), qui pèsent surtout sur les écuries au petit budget.
  const casse = termeCasseRecrutement(monde, e, c, niveauMetier(c), CASSE_RECRUTEMENT.gpSaison);
  if (casse) s += ajouter('risque de casse', casse);
  // D-341 : un ingénieur de piste qui a déjà travaillé avec un pilote de l'écurie vaut plus (synergie acquise, même échelle que l'affectation).
  if (c.poste === 'ingenieur_piste') {
    // Pilotes de l'écurie : titulaires en place et titulaires déjà signés pour la saison suivante (« l'ingénieur suit son pilote »).
    const signes = (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[])
      .filter((k) => k.statut === 'signe' && k.organisation === e.id && k.poste === 'pilote_titulaire').map((k) => k.personne);
    const enPlace = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[])
      .filter((x) => x.statut === 'actif' && x.ecurie === e.id && x.poste === 'pilote_titulaire').map((x) => x.id);
    const syn = Math.max(0, ...[...enPlace, ...signes].map((id) => synergie(monde, id, c.id)));
    if (syn > 0) s += ajouter('binôme déjà formé', (CARRIERE_INGENIEUR_PISTE.bonusParPointSynergie * syn) / 20);
  }
  const r = relation(monde, decideur, c.id, ctx?.souvenirsDecideur);
  s += ajouter('relation avec le team principal', 0.25 * (r.respect + r.affinite) / 2);
  const force = forceEcurie(monde, e.id);
  s += ajouter('compatibilité avec le projet', 0.08 * (((c.valeurs['victoire'] ?? 10) - 10) / 10) * (2 * force - 1) + 0.05 * (((c.valeurs['defi'] ?? 10) - 10) / 10) * (1 - 2 * force));
  raisons.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
  return { score: s, raisons };
}

/** Team principal actif d'une écurie. */
export function teamPrincipal(monde: Monde, idEcurie: string): Personne | undefined {
  // Un seul team principal actif par écurie (invariant vérifié par verifierCoherence) : recherche sans tri (performance, audit n°4).
  return (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'team_principal');
}

export function texteRaisons(raisons: Raison[]): string[] {
  return raisons.slice(0, 3).map((r) => `${r.contribution >= 0 ? '+' : '−'} ${r.libelle}`);
}
