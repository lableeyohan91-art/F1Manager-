/**
 * Systèmes de la saison abstraite (phase 3, docs/systemes/phase-3-saison.md).
 *
 * Ordre dans la semaine :
 *   saison.intersaison   (semaine 1)       : nouvelles voitures, évolution des motoristes, création de la saison et du calendrier
 *   saison.grandsPrix    (rendez-vous « gp ») : résultats abstraits, points, classements
 *   saison.developpement (tous les 4 semaines en saison) : évolution des voitures
 *   saison.finDeSaison   (semaine 49)       : titres, palmarès, primes, chronique
 */

import { deNom } from '../../core/textes';
import { NOTE_DEFAUT, NOTE_MAX } from '../../balance/personnages';
import { STATUT_N2 } from '../../balance/contrats';
import { contratEmploi } from '../humain/contrats';
import { PERSONNEL_MARCHE, USURE_SUCCES } from '../../balance/marche';
import { SEMAINES_PAR_AN } from '../../balance/calendrier';
import { PHASES_SAISON } from '../../balance/calendrier';
import { CARACTERISTIQUES_VITESSE, PROBABILITE_PLUIE } from '../../balance/circuits';
import type { CauseAbandon, ConsigneEquipe, PieceVoiture } from '../../model/types';
import {
  ABANDON_MECANIQUE, ALEA_SIGMA, CONFIANCE_REFERENCE, DIFFICULTE_CIRCUIT, ECART_PILOTE_PAR_POINT, ECART_VOITURE_PAR_POINT, EFFET_FORME_MAX, INCIDENT,
  MULTIPLICATEUR_ALEA_PLUIE, SEUIL_SURPRISE_PCT,
} from '../../balance/course';
import {
  ALEA_DEVELOPPEMENT_MENSUEL, ALEA_INTERSAISON, BORNES_CARACTERISTIQUE, CARACS_ABSTRAITES, MOTORISTE_RATTRAPAGE, BUDGET_REFERENCE_MEUR, FACTEUR_BUDGET, MOIS_EQUIVALENTS_INTERSAISON,
  MOTORISTE_ALEA_ANNUEL, MOTORISTE_PROGRESSION_ANNUELLE, PLAFOND_TECHNIQUE, POIDS_CAPACITE, TAUX_DEVELOPPEMENT_MENSUEL,
} from '../../balance/developpement';
import { BAREME_POINTS, ENVELOPPE_PRIMES_MEUR, PARTS_PRIMES } from '../../balance/reglement';
import { ajouterEvenement } from '../../core/evenements';
import { planifier, tirageLocal, type Moteur, type Systeme } from '../../core/moteur';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import {
  TABLES, type Circuit, type Contrat, type Ecurie, type GrandPrix, type Installation, type LigneClassementConstructeur, type LigneClassementPilote,
  type Motoriste, type Palmares, type Personne, type ResultatPilote, type Saison, type Voiture,
} from '../../model/types';
import { genererChronique } from './chronique';
import { facteurAccidentPilote } from './casse';
import { apresGrandPrix, erreurPression, modificateurNiveau, noterLuttesTitre, titreSurCircuit } from '../carriere/performance';
import { facteurAbandon, facteurBudgetDeveloppement, financesDe, niveauEffectif, restrictionAero } from '../economie';
import { bonusSavoirDeveloppement } from '../technique/conception';
import { teamPrincipal, usureSucces } from '../humain/decision';
import { lireEvenement, relation } from '../memoire';
import { nombreGrandsPrix } from '../politique/acces';
import { avecVivier, circuitsDeLaSaison, moisDeSemaine } from './calendrier';
import { partRecherche } from '../technique/acces';
import { ecuriesActives, indiceMoyen, indiceSurCircuit, niveauPilote, numeroVoiture, pilotesTitulaires, voitureDe } from './performance';
import { CONSIGNES_NEUTRES, arretEquipe, chargeCircuit, commandeConsignes, coutRelais, facteurUsure, meilleureStrategie, motifStrategie, strategiesPossibles, tempsTourS, toursCourse, type Compose, type EquipeArret, type Train } from './course-tours';
import { AFFICHAGE_TRAFIC, ARRETS, CONSIGNE_EQUIPE, CONSIGNES, EVALUATION, STRATEGIES_VARIEES, HUMAIN_COURSE, METEO, METEO_PISTE, NEUTRALISATIONS, PISTE, QUALIFS, QUALIF_CHRONO } from '../../balance/course';
import { victoireSurprise } from './chronique';
import { debutSeanceS, geneAttendue, humiditesQualif, qualifierChrono, type FenetrePiste, type ResultatQualif } from './qualif-chrono';
import { apresEssais, choisirStrategie, type RaisonStrategie, dotation, objectifChampionnat, philosophie } from './trains';
import { changementsDepuis, courirSurPiste, humiditesCourse, qualifier, tirerAverses, type Averse, type CircuitPiste, type EtatCourse, type Partant } from './course-piste';
import { commandeProgrammesEssais, essaisLibres, type EffetsEssais } from './essais';
import { commandeBinome, conflitBinome, radioIngenieur, systemeIngenieursPiste } from '../humain/ingenieurs-piste';
import { RADIO_INGENIEUR } from '../../balance/ingenieurs';
import { commandeStyleStrategie, stratege } from './stratege';
import { commandeConsigneEquipe, commandeOrdreCourse, commandePlansCourse, commandeOrdreQualif, commandePlanQualif, commandeRegarderCourse, commandeStrategieCourse, motifConsigneEquipe } from './direct';
import { fiabiliteVoiture, piecesInstallees } from '../monoplaces/physique';
import { fondreComprehension } from '../monoplaces/conception';
import { ADUO, MECANIQUE, MOTORISTE_PUISSANCE } from '../../balance/monoplaces';
import { appliquerPenalites, pannesElements, penaliteEnAttente, perteMecaPct } from '../monoplaces/mecanique';
import { profilMoteur, rattrapageMoteur } from '../monoplaces/moteur-reforme';
import { GENERATIONS_MOTEUR, PROFIL_MOTEUR } from '../../balance/monoplaces';
const energieDe = (monde: Monde, e: Ecurie) => { const m = table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined; return m ? profilMoteur(monde, m).energie : 0; };

/** Durée de conservation des explications détaillées des résultats, en saisons. */
const CONSERVATION_EXPLICATIONS_SAISONS = 2;
/** Semaine du bilan de fin de saison. */
const SEMAINE_FIN_DE_SAISON = PHASES_SAISON.finDeSaison.debut;

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

export const idSaison = (annee: number) => `ssn_${annee}`;
export function saisonDe(monde: Monde, annee: number): Saison | undefined {
  return table(monde, TABLES.saisons)[idSaison(annee)] as unknown as Saison | undefined;
}
export function grandPrix(monde: Monde, id: string): GrandPrix {
  return table(monde, TABLES.grandsPrix)[id] as unknown as GrandPrix;
}

/* ---------------------------------------------------------------- Création de la saison */

export function creerSaison(monde: Monde, annee: number): Saison {
  const tc = table(monde, TABLES.circuits);
  const circuits = (Object.values(tc) as unknown as Circuit[]).sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || (a.id < b.id ? -1 : 1));
  // D-141 : nombre voté par les écuries. Phase 11b : permanents et rotation (vivier) ; parties antérieures : les N premiers du fichier.
  const retenus = avecVivier(monde) ? circuitsDeLaSaison(monde, annee, nombreGrandsPrix(monde)) : circuits.slice(0, nombreGrandsPrix(monde));
  const { debut, fin } = PHASES_SAISON.saison;
  const calendrier: string[] = [];
  // Audit (1.15) : avec le vivier, chaque Grand Prix tombe à la semaine de sa date habituelle (son vrai mois, donc son vrai climat),
  // dans la fenêtre de la saison et sans deux Grands Prix la même semaine ; sinon, répartition régulière (ancien calendrier).
  const semaines = semainesDesGrandsPrix(retenus, debut, fin);
  retenus.forEach((c, i) => {
    const semaine = semaines[i]!;
    const id = `gp_${annee}_${String(i + 1).padStart(2, '0')}`;
    const gp: GrandPrix = { id, saison: annee, manche: i + 1, circuit: c.id, semaine, pluie: false, termine: false, resultats: [] };
    table(monde, TABLES.grandsPrix)[id] = gp as unknown as Entite;
    planifier(monde, { annee, semaine }, 'gp', { gp: id });
    calendrier.push(id);
  });
  const ecuries = ecuriesActives(monde);
  const saison: Saison = {
    id: idSaison(annee),
    annee,
    calendrier,
    bareme: [...BAREME_POINTS],
    pilotes: pilotesTitulaires(monde).map((p) => ({ pilote: p.id, ecurie: p.ecurie, points: 0, victoires: 0, podiums: 0, abandons: 0, meilleurResultat: null })),
    constructeurs: ecuries.map((e) => ({ ecurie: e.id, points: 0, victoires: 0, doubles: 0 })),
    leaders: [],
    ecartsTete: [],
    indiceDebut: Object.fromEntries(ecuries.map((e) => [e.id, indiceMoyen(monde, e)])),
    indiceFin: {},
    termine: false,
    chronique: [],
  };
  table(monde, TABLES.saisons)[saison.id] = saison as unknown as Entite;
  return saison;
}

function semainesDesGrandsPrix(retenus: Circuit[], debut: number, fin: number): number[] {
  const n = retenus.length;
  const regulier = retenus.map((_, i) => (n === 1 ? debut : debut + Math.round((i * (fin - debut)) / (n - 1))));
  if (!retenus.every((c) => c.vivier) || n > fin - debut + 1) return regulier;
  const s = retenus.map((c) => Math.min(fin, Math.max(debut, Math.ceil(c.vivier!.jourHabituel / 7))));
  for (let i = 1; i < n; i++) s[i] = Math.max(s[i]!, s[i - 1]! + 1);
  for (let i = n - 1; i >= 0; i--) s[i] = Math.min(s[i]!, i === n - 1 ? fin : s[i + 1]! - 1);
  return s;
}

const r3 = (x: number) => Math.round(x * 1000) / 1000;

/* ---------------------------------------------------------------- Grand Prix */

export function simulerGrandPrix(monde: Monde, idGp: string): GrandPrix {
  return deroulerGrandPrix(monde, idGp) as GrandPrix;
}

/** Phase 13e : la course vue en direct, arrêtée à la fin du tour `tour`. */
export interface ApercuCourse {
  gp: string; circuit: string; tour: number; tours: number; tempsS: number; grille: string[]; etat: EtatCourse;
  /** Partants de la course (état au tour de l'aperçu : consignes en cours, style du stratège…), pour les propositions et les bancs. */
  partants: Partant[];
  /** Données du circuit pour la course et sensibilité à la masse : pour les projections du stratège (D-203, lot 7). */
  circuitPiste: CircuitPiste; d1MasseS: number;
  ecuries: Record<string, string>; pluie: boolean; changementsMeteo: number[];
}

/**
 * Phase 13e : aperçu de la course du Grand Prix (qualifications, puis course jusqu'à la fin du tour `tour`), SANS rien modifier du monde.
 * Même calcul que la vraie course (mêmes tirages, mêmes ordres du joueur) : ce que le joueur regarde est ce qui comptera.
 * Renvoie null si le Grand Prix est déjà couru ou si la course n'est pas simulée sur la piste.
 */
/** D-209 : les qualifications regardées en direct, arrêtées à l'instant `jusqua` (s depuis le début de Q1). */
export interface ApercuQualif { gp: string; circuit: string; tempsTourS: number; jusqua: number; resultat: ResultatQualif; ecuries: Record<string, string>; pilotes: string[] }
export function apercuQualifications(monde: Monde, idGp: string, jusqua: number, sansRouge = -1): ApercuQualif | null {
  const r = deroulerGrandPrix(monde, idGp, undefined, Math.max(0, jusqua), sansRouge);
  return r && 'resultat' in r ? r : null;
}

/**
 * D-250 (porteur, 02/12 : « on ne voit pas les stands, ni quand les voitures sortent ») — ce que voit le stratège du joueur à l'instant
 * `t` (s depuis le début de Q1) de la séance en cours : voitures en piste prévues minute par minute (sorties annoncées par les stands),
 * sorties des autres dans les `horizonAnnonceMin` minutes, et gêne attendue pour chaque départ envisagé de `pilote` — même calcul et
 * même erreur d'estimation (`erreurAffluence`) que le stratège de l'IA (D-225 A). Un drapeau rouge encore à venir n'est pas connu :
 * la prévision est alors faite sur la séance sans drapeau rouge. Lecture seule.
 */
export interface PrevisionTrafic {
  seance: number;
  /** Par pas de `pasAffluenceS` depuis le début de la séance : voitures en piste prévues (toutes), dont en tour lent. */
  affluence: { debutS: number; enPiste: number; lentes: number }[];
  /** Sorties des autres pilotes annoncées dans les prochaines minutes. */
  sortiesAVenir: { pilote: string; ecurie: string; departS: number }[];
  /** Pour chaque départ demandé : gêne estimée (% du tour, perte moyenne ; Infinity : ne tient pas avant le damier). */
  genes: number[];
}
export function previsionTrafic(monde: Monde, idGp: string, t: number, pilote: string, departs: { departS: number; tours: number }[], deja?: ApercuQualif | null): PrevisionTrafic | null {
  const C = QUALIF_CHRONO, A = AFFICHAGE_TRAFIC;
  let a = deja ?? apercuQualifications(monde, idGp, t);
  if (!a) return null;
  const s = [2, 1, 0].find((k) => debutSeanceS(k) <= t && a!.resultat.seances[k]) ?? 0;
  const rel = t - debutSeanceS(s);
  const rouge = a.resultat.seances[s]?.rougeS;
  if (rouge !== null && rouge !== undefined && rel < rouge) a = apercuQualifications(monde, idGp, t, s) ?? a;
  const seance = a.resultat.seances[s];
  if (!seance) return null;
  const fenetres: FenetrePiste[] = seance.sorties.map((x) => ({ pilote: x.pilote, departS: x.departS, finS: x.finS, lances: x.tours }));
  const D = C.dureesMin[s]! * 60;
  const affluence: PrevisionTrafic['affluence'] = [];
  for (let d = 0; d < D; d += A.pasAffluenceS) {
    const mi = d + A.pasAffluenceS / 2;
    const ici = seance.sorties.filter((x) => x.departS <= mi && mi < x.finS);
    affluence.push({ debutS: d, enPiste: ici.length, lentes: ici.filter((x) => !x.tours.some((l) => l.debutS <= mi && mi < l.finS)).length });
  }
  const sortiesAVenir = seance.sorties.filter((x) => x.pilote !== pilote && x.departS > rel && x.departS <= rel + A.horizonAnnonceMin * 60)
    .sort((x, y) => x.departS - y.departS).map((x) => ({ pilote: x.pilote, ecurie: a!.ecuries[x.pilote] ?? '', departS: x.departS }));
  const genes = departs.map((dp) => {
    const g = geneAttendue(fenetres, pilote, dp.departS, dp.tours, a!.tempsTourS, D);
    // Aucune voiture annoncée devant : piste libre, sans erreur (sinon l'écran annoncerait de la gêne sur une piste vide).
    if (!Number.isFinite(g) || g <= 0) return g;
    return Math.max(0, g + tirageLocal(monde, 'qualifs', idGp, `prevision|${pilote}|q${s + 1}|${dp.departS}`).normale(0, C.erreurAffluence));
  });
  return { seance: s, affluence, sortiesAVenir, genes };
}

export function apercuGrandPrix(monde: Monde, idGp: string, tour: number): ApercuCourse | null {
  const r = deroulerGrandPrix(monde, idGp, Math.max(0, tour));
  return r && 'etat' in r ? r : null;
}

/**
 * D-208 — probabilité de base qu'un pilote désobéisse à une consigne d'équipe : ambition et tempérament l'augmentent, loyauté,
 * professionnalisme et confiance envers son directeur la réduisent (`CONSIGNE_EQUIPE`).
 */
function probaDesobeir(monde: Monde, p: Personne, ecurie: string): number {
  const K = CONSIGNE_EQUIPE, t = (k: string) => (p.traits[k] ?? NOTE_DEFAUT) - NOTE_DEFAUT;
  const tp = teamPrincipal(monde, ecurie);
  const confiance = tp ? relation(monde, p.id, tp.id).confiance : 0;
  // D-325 : un pilote qui a signé comme n°2 a accepté les consignes en faveur de son coéquipier.
  const n2 = contratEmploi(monde, p.id)?.clauses.statutN2 ? STATUT_N2.facteurDesobeissance : 1;
  return n2 * Math.max(0, K.desobeissanceBase + K.parPointAmbition * t('ambition') + K.parPointTemperament * t('temperament')
    - K.parPointLoyaute * t('loyaute') - K.parPointProfessionnalisme * t('professionnalisme') - K.parConfiance * confiance
    // D-338 : la consigne passe par l'ingénieur de piste (communication, synergie).
    - radioIngenieur(monde, p).moinsDesobeir);
}

/**
 * D-208 — consigne d'équipe décidée par le directeur d'une écurie de l'IA : à partir de la mi-saison, priorité au pilote qui a nettement
 * plus de points que son coéquipier (seuil plus haut pour un directeur attaché à l'équité, trait loyauté) ; sinon aucune.
 */
function consigneIA(monde: Monde, gp: GrandPrix, e: Ecurie, saison: Saison, pilotes: string[]): ConsigneEquipe | null {
  const K = CONSIGNE_EQUIPE;
  if (pilotes.length !== 2) return null;
  const manches = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === gp.saison).length;
  if (gp.manche < K.partSaisonIA * manches) return null;
  const pts = (id: string) => saison.pilotes.find((l) => l.pilote === id)?.points ?? 0;
  const [a, b] = pilotes.sort((x, y) => pts(y) - pts(x) || (x < y ? -1 : 1)) as [string, string];
  const loyaute = teamPrincipal(monde, e.id)?.traits['loyaute'] ?? NOTE_DEFAUT;
  return pts(a) - pts(b) >= K.ecartPointsIA * (1 + K.loyauteDirecteurIA * (loyaute - 10)) ? { tour: 1, ecurie: e.id, priorite: a } : null;
}

function deroulerGrandPrix(monde: Monde, idGp: string, apercuTour?: number, qualifJusqua?: number, sansRouge = -1): GrandPrix | ApercuCourse | ApercuQualif | null {
  if (apercuTour === undefined && qualifJusqua === undefined) return deroulerGrandPrixBrut(monde, idGp, apercuTour, qualifJusqua, sansRouge);
  // Audit final (25/12) : en aperçu, les pièces fragiles trouvées aux essais sont réparées le temps du calcul, puis remises en place :
  // l'aperçu ne modifie pas le monde, mais il voit la même voiture que la vraie course.
  const masques: PieceVoiture[] = [];
  try { return deroulerGrandPrixBrut(monde, idGp, apercuTour, qualifJusqua, sansRouge, masques); } finally { for (const x of masques) x.fragile = true; }
}

function deroulerGrandPrixBrut(monde: Monde, idGp: string, apercuTour?: number, qualifJusqua?: number, sansRouge = -1, masques?: PieceVoiture[]): GrandPrix | ApercuCourse | ApercuQualif | null {
  const apercu = apercuTour !== undefined || qualifJusqua !== undefined;
  // En aperçu, on travaille sur une copie du Grand Prix : rien n'est écrit dans le monde.
  const gp = apercu ? { ...grandPrix(monde, idGp) } : grandPrix(monde, idGp);
  // Audit n°5 : idempotence. Un Grand Prix déjà couru (reprise, rendez-vous en double) ne redistribue ni points,
  // ni victoires, ni expérience, ni événements.
  if (gp.termine) return apercu ? null : gp;
  const saison = saisonDe(monde, gp.saison) as Saison;
  const circuit = table(monde, TABLES.circuits)[gp.circuit] as unknown as Circuit;
  const ecuries = new Map(ecuriesActives(monde).map((e) => [e.id, e]));
  // Phase 11b : climat réel du mois où le Grand Prix a lieu (un Grand Prix déplacé change de climat) ; sinon, ancienne classe de pluie.
  const pluie = circuit.pluieMensuelle ? circuit.pluieMensuelle[moisDeSemaine(gp.semaine) - 1]! : (PROBABILITE_PLUIE[circuit.climatPluie] ?? 0.1);
  // 13c-2 : avec la course sur la piste, la pluie peut arriver ou s'arrêter pendant la course (paramètre `course.meteoVariable`, 1 par
  // défaut) ; la probabilité du mois se répartit entre départ sous la pluie et pluie en cours de course.
  const fm = tirageLocal(monde, 'meteo', gp.id);
  const meteoVariable = parametre(monde, 'course.meteoVariable', 1) > 0;
  gp.pluie = fm.chance(meteoVariable ? pluie * METEO.partDepart : pluie);
  // Banc d'essai (audit APEX, point 10) : météo imposée par paramètre d'expérience (−1 = tirage normal, 0 = sec, 1 = pluie).
  const meteoForcee = parametre(monde, 'course.meteoForcee', -1);
  if (meteoForcee >= 0) gp.pluie = meteoForcee >= 1;
  // Phase 12 (point 9 de l'audit) : refroidissement selon la chaleur du MOIS du Grand Prix, et non la moyenne de l'année.
  const mois = moisDeSemaine(gp.semaine);
  const chargeDuCircuit = chargeCircuit(circuit, mois);

  // Rang des voitures sur ce circuit (1 = la plus rapide).
  const indices = new Map([...ecuries.values()].map((e) => [e.id, indiceSurCircuit(monde, e, circuit, mois)]));
  const rangs = new Map([...indices.entries()].sort((a, b) => b[1] - a[1]).map(([id], i) => [id, i + 1]));
  // D-237 : la voiture 2 peut porter d'autres versions de pièces que la voiture 1 (exemplaires fabriqués l'un après l'autre).
  const indicesV2 = new Map([...ecuries.values()].map((e) => [e.id, indiceSurCircuit(monde, e, circuit, mois, 2)]));
  const indicePilote = (idEcurie: string, idPilote: string) => (numeroVoiture(monde, idEcurie, idPilote) === 2 ? indicesV2 : indices).get(idEcurie) as number;
  const meilleurIndice = Math.max(...indices.values());
  const retard = (id: string) => Math.round((meilleurIndice - (indices.get(id) as number)) * ECART_VOITURE_PAR_POINT * 1000) / 1000;

  const sigma = parametre(monde, 'course.aleaSigma', ALEA_SIGMA) * (gp.pluie ? MULTIPLICATEUR_ALEA_PLUIE : 1);
  const partants = pilotesTitulaires(monde).filter((p) => ecuries.has(p.ecurie));
  // Audit n°4 : relevé du niveau contemporain de chaque pilote, à sa première course de la saison.
  if (!apercu) saison.niveauxPilotes ??= {};
  if (!apercu) for (const p of partants) saison.niveauxPilotes![p.id] ??= Math.round(niveauPilote(p, false) * 100) / 100;
  // D-289 : la course se joue toujours tour par tour sur la piste (course-piste) ; l'ancien modèle « au temps total » (13a, paramètres
  // `course.tours` et `course.piste`) est retiré.
  const tours = toursCourse(circuit), tempsS = tempsTourS(circuit);
  // Phase 13b : perte réelle de la voie des stands du circuit (fiche), sinon valeur par défaut.
  // D-203, lot 10 : averses d'intensité variable (piste qui mouille et sèche progressivement) ; mêmes probabilités qu'en 13c-2.
  const averses: Averse[] = meteoVariable && meteoForcee < 0 ? tirerAverses(fm, tours, gp.pluie, pluie) : [];
  // Banc météo (campagne E) : scénario imposé par paramètres d'expérience (en % de la course ; −1 = absent ; intensité `course.pluieIntensite`).
  const debutForce = parametre(monde, 'course.pluieDebutPct', -1), finForce = parametre(monde, 'course.pluieFinPct', -1);
  const iForce = parametre(monde, 'course.pluieIntensite', METEO_PISTE.intensiteDefaut);
  if (meteoForcee >= 0 && (debutForce >= 0 || finForce >= 0)) {
    averses.length = 0;
    const pct = (x: number) => Math.max(1, Math.round((tours * x) / 100));
    if (meteoForcee >= 1) averses.push({ debut: 0, fin: debutForce >= 0 ? pct(debutForce) : tours + 1, intensite: iForce });
    else if (debutForce >= 0) averses.push({ debut: pct(debutForce), fin: finForce >= 0 ? pct(finForce) : tours + 1, intensite: iForce });
  } else if (meteoForcee >= 1 && !averses.length) averses.push({ debut: 0, fin: tours + 1, intensite: iForce });
  const changementsMeteo = averses.length ? changementsDepuis(humiditesCourse(averses, tours)) : [];
  if (changementsMeteo.length) gp.changementsMeteo = changementsMeteo;
  if (averses.length) gp.averses = averses;
  const perteVoie = circuit.course ? circuit.course.perteVoieS + ARRETS.perteEntreeSortieS : ARRETS.perteVoieS;
  // Phase 13b+ : essais libres (programmes de chaque titulaire, pièce fragile trouvée, jeune pilote). Paramètre `course.essais` (1 par
  // défaut ; 0 = sans essais libres, aucun effet).
  const essais = parametre(monde, 'course.essais', 1) > 0 ? essaisLibres(monde, gp, circuit, partants, !apercu, masques) : new Map<string, EffetsEssais>();
  // Phase 13d : stratège de chaque écurie (style, qualité).
  const strateges = new Map([...ecuries.values()].map((e) => [e.id, stratege(monde, e)]));
  const calcul = partants.map((p) => {
    const e = ecuries.get(p.ecurie) as Ecurie;
    const el = essais.get(p.id);
    const st = strateges.get(e.id)!;
    const f = tirageLocal(monde, 'course', gp.id, p.id);
    const consignes = e.consignesCourse?.[p.id] ?? CONSIGNES_NEUTRES;
    let piste: { strategie: ReturnType<typeof meilleureStrategie>; fReel: number; eq: EquipeArret | undefined; fEstime: number; imposee?: boolean; perteArret: number; raison?: RaisonStrategie };
    {
      const eq = table(monde, TABLES.equipesStands)[`stands_${e.id}`] as unknown as EquipeArret | undefined;
      const fReel = facteurUsure(circuit, p.competences['gestionPneus'] ?? NOTE_DEFAUT, voitureDe(monde, e.id).gestionPneus, consignes, mois);
      // L'ingénieur estime l'usure avec une erreur (même règle pour toutes les écuries) ; la stratégie se choisit sur cette estimation.
      const ft = tirageLocal(monde, 'course.strategie', gp.id, p.id);
      const fEstime = fReel * Math.max(ARRETS.estimationMin, 1 + ft.normale(0, ARRETS.erreurEstimation * (el?.facteurEstimation ?? 1) * st.facteurEstimation));
      const { immobilisationS } = arretEquipe(eq);
      const perteArret = ((perteVoie + immobilisationS) / tempsS) * 100;
      // D-208 : stratégie choisie avant le départ par le joueur (même validation que celle de l'équipe), sinon celle de l'équipe.
      const choisie = gp.direct?.strategies?.[p.id];
      const strategie = choisie && !motifStrategie(tours, choisie.composes, choisie.relais, gp.pluie)
        ? { composes: choisie.composes as Compose[], relais: [...choisie.relais], cout: choisie.relais.reduce((s, l, i) => s + coutRelais(choisie.composes[i] as Compose, l, fEstime), 0) + perteArret * (choisie.relais.length - 1) }
        : meilleureStrategie(tours, fEstime, perteArret, gp.pluie);
      piste = { strategie, fReel, eq, fEstime, imposee: !!choisie && strategie.composes === (choisie.composes as Compose[]), perteArret };
    }
    const voiture = indicePilote(e.id, p.id) * ECART_VOITURE_PAR_POINT;
    // D-104 à D-108 : niveau du pilote sur CE circuit, affinité, handicaps de nouveauté ; la difficulté technique amplifie l'influence du pilote.
    const ecartPilote = parametre(monde, 'course.ecartPiloteParPoint', ECART_PILOTE_PAR_POINT) * (DIFFICULTE_CIRCUIT.min + DIFFICULTE_CIRCUIT.parPoint * circuit.exigences.difficulte);
    const mod = modificateurNiveau(monde, p, circuit, el?.facteurNouveaute ?? 1);
    const pilote = (niveauPilote(p, gp.pluie, circuit.exigences) + mod.affinite + mod.nouveaute) * ecartPilote;
    // 13c-2 : écart du pilote entre pluie et sec (lu seulement si la piste change pendant la course).
    const ecartMeteo = averses.length ? (niveauPilote(p, false, circuit.exigences) - niveauPilote(p, true, circuit.exigences)) * ecartPilote : 0;
    // Banc d'essai : `course.pression` = 0 neutralise l'erreur sous pression (1 par défaut).
    const pression = erreurPression(monde, p, saison, gp.manche, gp.id) * parametre(monde, 'course.pression', 1);
    // D-140 : un pilote démotivé (usure du succès) perd un peu de rythme ; une motivation élevée n'apporte rien de plus.
    const forme = EFFET_FORME_MAX * borner((p.etat.confiance - CONFIANCE_REFERENCE) / (100 - CONFIANCE_REFERENCE), -1, 1)
      + USURE_SUCCES.effetCourse * borner((p.etat.motivation - USURE_SUCCES.motivationReference) / USURE_SUCCES.motivationReference, -1, 0);
    const alea = f.normale(0, sigma);
    // Phase 13b+ : réglage trouvé (ou non) aux essais libres, % du tour.
    const reglage = el ? r3(el.reglagePct) : 0;
    // Audit (1.5) : la fiabilité peut dépasser 20 (bornes du développement) ; la probabilité ne descend pas sous le plancher.
    // D-181 : le département fiabilité réduit (ou augmente) les pannes.
    // 13c-3 : la chaleur du mois augmente les pannes (course tour par tour).
    const chaleur = circuit.temperatureMensuelle ? 1 + HUMAIN_COURSE.pannesParDegre * Math.max(0, circuit.temperatureMensuelle[mois - 1]! - HUMAIN_COURSE.seuilC) : 1;
    // D-245 : avec l'usure mécanique, les pannes au hasard ne gardent que leur part « autres pièces » ; les pannes du moteur, de
    // l'électrique et de la boîte dépendent de leur vie restante (un seul tirage, l'élément en cause est tiré à part).
    const nVoiture = numeroVoiture(monde, e.id, p.id);
    const elementsMeca = pannesElements(monde, e, nVoiture);
    const pResiduel = chaleur * Math.max(ABANDON_MECANIQUE.plancher, ABANDON_MECANIQUE.base + (NOTE_MAX - fiabiliteVoiture(monde, e, voitureDe(monde, e.id).fiabilite, nVoiture)) * ABANDON_MECANIQUE.parPoint) * facteurAbandon(monde, e.id) * (elementsMeca.length ? MECANIQUE.partResiduelle : 1);
    const pElements = 1 - elementsMeca.reduce((a, x) => a * (1 - x.p), 1);
    const pMeca = Math.min(1, pResiduel + pElements);
    const usureMeca = perteMecaPct(monde, e, nVoiture);
    // D-340 : facteur propre au pilote (inexpérience, sauf très réguliers ; goût du risque), le même que la note « casse » affichée.
    const fPilote = facteurAccidentPilote(monde, p);
    const pIncBase = (INCIDENT.base + (NOTE_MAX - (p.competences['regularite'] ?? NOTE_DEFAUT)) * INCIDENT.parPoint) * fPilote
      * (gp.pluie ? INCIDENT.multiplicateurPluie : 1) * (circuit.exigences.risqueAccident / INCIDENT.risqueReference);
    const pInc = CONSIGNES.conduite[consignes.conduite].incident * (INCIDENT.base + (NOTE_MAX - (p.competences['regularite'] ?? NOTE_DEFAUT)) * INCIDENT.parPoint) * fPilote
      * (gp.pluie ? INCIDENT.multiplicateurPluie : 1) * (circuit.exigences.risqueAccident / INCIDENT.risqueReference);
    // Banc d'essai : `course.abandons` = 0 neutralise pannes et incidents (les tirages de rythme restent identiques).
    const abandonsActifs = parametre(monde, 'course.abandons', 1) > 0;
    // Partie XIII du prompt maître : pannes (`course.pannes`) et accidents (`course.incidents`) se désactivent aussi séparément (1 par défaut).
    const pannesActives = parametre(monde, 'course.pannes', 1) > 0, incidentsActifs = parametre(monde, 'course.incidents', 1) > 0;
    const tirPanne = f.chance(pMeca), tirInc = f.chance(pInc); // tirages toujours faits : les autres tirages ne bougent pas
    const abandon = !abandonsActifs ? null : tirPanne && pannesActives ? ('mecanique' as const) : tirInc && incidentsActifs ? ('incident' as const) : null;
    // D-245 : élément en cause d'une panne (tirage local, n'altère pas les autres tirages) : au prorata des probabilités.
    let panneElement: string | undefined;
    if (abandon === 'mecanique' && elementsMeca.length) {
      let x = tirageLocal(monde, 'mecanique.panne', gp.id, p.id).suivant() * (pResiduel + elementsMeca.reduce((a, y) => a + y.p, 0));
      for (const y of elementsMeca) { if (x < y.p) { panneElement = y.type; break; } x -= y.p; }
    }
    return {
      p, e, abandon, consignes, piste, voiture, pilote, forme, alea, pression, reglage, el, ecartMeteo, st, pIncBase, usureMeca,
      explication: {
        // Sauvegarde bornée : composantes arrondies au millième de % du tour (bien en dessous de toute différence visible).
        voiture: r3(voiture), pilote: r3(pilote), forme: r3(forme), alea: r3(alea), affinite: r3(mod.affinite * ecartPilote), nouveaute: r3(mod.nouveaute * ecartPilote), pression: r3(pression),
        ...(reglage ? { reglage } : {}),
        // Sauvegarde bornée : la perte mécanique n'est écrite qu'au-delà d'un centième de % du tour (en dessous, invisible).
        ...(usureMeca >= 0.01 ? { usureMeca: Math.round(usureMeca * 100) / 100 } : {}), ...(panneElement ? { panneElement } : {}),
      },
    };
  });

  let arrives: typeof calcul = [];
  // Phase 13b (D-194, D-195) : qualifications Q1/Q2/Q3 puis course sur la piste (positions, dépassements, arrêts réels) ; seul modèle
  // de course depuis D-289.
  let grille: string[] | undefined;
  const ecartReel = new Map<string, number>();
  let penalitesGrille = new Map<string, number>();
  const detailPiste = new Map<string, { grille: number; depassements?: number; erreurs?: number; decisions?: number; strategie: string; ailerons?: number; aileronAbime?: boolean }>();
  {
    const cq = { ...circuit, sensibilites: circuit.sensibilitesQualif ?? circuit.sensibilites };
    const indQ = new Map([...ecuries.values()].map((e) => [e.id, indiceSurCircuit(monde, e, cq, mois)]));
    const indQ2 = new Map([...ecuries.values()].map((e) => [e.id, indiceSurCircuit(monde, e, cq, mois, 2)]));
    // 13c-1 : part du rythme propre à la qualification (tour lancé réussi ou non, pneus tendres bien chauffés), indépendante de la course.
    const fq = tirageLocal(monde, 'qualifs.forme', gp.id);
    // D-209 : qualifications avec chronomètre (paramètre `qualifs.chrono`, 1 par défaut ; 0 = ancien calcul d'un bloc, pour les bancs).
    const chrono = parametre(monde, 'qualifs.chrono', 1) > 0;
    // D-213 : trains de pneus du week-end comptés (paramètre `course.trains`, 1 par défaut ; 0 = trains neufs à volonté et meilleure
    // stratégie estimée, ancien calcul) : dotation du circuit, usée par les essais libres, puis par les qualifications.
    const avecTrains = parametre(monde, 'course.trains', 1) > 0;
    const trainsDepart: Record<string, Train[]> = avecTrains ? Object.fromEntries(calcul.map((c) => [c.p.id, apresEssais(dotation(circuit), c.el?.programmes ?? [])])) : {};
    let trainsCourse = trainsDepart;
    const rythmeQ = (c: (typeof calcul)[number], pluieDepart: boolean) => ((numeroVoiture(monde, c.e.id, c.p.id) === 2 ? indQ2 : indQ).get(c.e.id) as number) * ECART_VOITURE_PAR_POINT + c.pilote + c.forme - QUALIFS.partFormeWeekend * c.alea - c.reglage - c.usureMeca + (c.el?.bonusQualifPct ?? 0) + fq.normale(0, parametre(monde, 'qualifs.alea', QUALIFS.aleaQualifPct) * (pluieDepart ? MULTIPLICATEUR_ALEA_PLUIE : 1));
    if (chrono) {
      const hq = humiditesQualif(pluie, tempsS, tirageLocal(monde, 'qualifs.meteo', gp.id));
      const pilotesQ = calcul.map((c) => ({ id: c.p.id, ecurie: c.e.id, rythme: rythmeQ(c, false), regularite: c.p.competences['regularite'] ?? NOTE_DEFAUT, ...(c.el?.facteurErreurQualif !== undefined ? { facteurErreur: c.el.facteurErreurQualif } : {}), bruitRadar: c.st.bruit / EVALUATION.bruitBase }));
      const rq = qualifierChrono(pilotesQ, tempsS, hq, gp.direct?.qualif?.plans ?? {}, gp.direct?.qualif?.ordres ?? [], circuit.exigences.risqueAccident, parametre(monde, 'qualifs.sigma', QUALIFS.sigma), (cle) => tirageLocal(monde, 'qualifs', gp.id, cle), qualifJusqua ?? Infinity, trainsDepart, sansRouge);
      if (qualifJusqua !== undefined) return { gp: gp.id, circuit: gp.circuit, tempsTourS: tempsS, jusqua: qualifJusqua, resultat: rq, ecuries: Object.fromEntries(calcul.map((c) => [c.p.id, c.e.id])), pilotes: pilotesQ.map((x) => x.id) };
      grille = rq.grille;
      if (avecTrains) trainsCourse = rq.trains;
    } else {
      const q = qualifier(calcul.map((c) => ({ id: c.p.id, rythme: rythmeQ(c, gp.pluie), regularite: c.p.competences['regularite'] ?? NOTE_DEFAUT, facteurErreur: c.el?.facteurErreurQualif })),
        parametre(monde, 'qualifs.sigma', QUALIFS.sigma) * (gp.pluie ? MULTIPLICATEUR_ALEA_PLUIE : 1), (cle) => tirageLocal(monde, 'qualifs', gp.id, cle));
      grille = q.grille;
    }
    // D-245 : pénalités de grille (élément neuf au-delà du quota), appliquées après les qualifications.
    const penalites = new Map(calcul.map((c) => [c.p.id, penaliteEnAttente(monde, c.e, numeroVoiture(monde, c.e.id, c.p.id))] as const).filter(([, n]) => n > 0));
    if (penalites.size) { grille = appliquerPenalites(grille, penalites); penalitesGrille = penalites; }
    const facilite = circuit.course ? PISTE.faciliteParDifficulte[circuit.course.difficulteDepassement - 1]!
      : PISTE.facileBase + PISTE.facileParPoint * ((circuit.exigences.lignesDroites ?? 3) - 1);
    // D-213 : stratégie de départ choisie après les qualifications, avec les trains qui restent et les préférences de l'écurie (sauf choix
    // du joueur, et départ sous la pluie).
    if (avecTrains && !gp.pluie) {
      const manches = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === gp.saison).length;
      const philo = new Map([...ecuries.values()].map((e) => [e.id, philosophie(tirageLocal(monde, 'strategie.philosophie', e.id), tirageLocal(monde, 'strategie.philosophie', e.id, gp.saison),
        strateges.get(e.id)!.style, gp.manche > manches / 2 ? objectifChampionnat(saison.constructeurs, e.id) : null)]));
      // D-213 bis (plan par écurie, à valider) : la voiture la mieux placée choisit la base de l'écurie ; la seconde la reprend (relais
      // recalculés pour elle), sauf si cette base lui coûte plus de `separationS` s de plus que sa meilleure (on sépare les stratégies).
      const planEcurie = parametre(monde, 'strategie.planEcurie', 1) > 0;
      const base = new Map<string, readonly string[]>();
      for (const c of [...calcul].sort((x, y) => grille!.indexOf(x.p.id) - grille!.indexOf(y.p.id))) {
        if (c.piste!.imposee) continue;
        const possibles = strategiesPossibles(tours, c.piste!.fEstime, c.piste!.perteArret, trainsCourse[c.p.id], tempsS);
        const b = planEcurie ? base.get(c.e.id) : undefined;
        const meme = b ? possibles.find((x) => x.composes.join() === b.join()) : undefined;
        let choix = meme && possibles[0] && ((meme.cout - possibles[0].cout) / 100) * tempsS <= STRATEGIES_VARIEES.separationS ? meme : undefined;
        // D-320 : raison du choix, montrée au joueur quand la recommandation n'est pas la plus rapide affichée.
        const sortie: { raison?: RaisonStrategie } = choix ? { raison: 'plan-ecurie' } : {};
        choix ??= choisirStrategie(possibles, { philosophie: philo.get(c.e.id)!, place: grille.indexOf(c.p.id) + 1, facilite, erreur: c.st.bruit / EVALUATION.bruitBase, tempsTourS: tempsS },
          tirageLocal(monde, 'strategie.choix', gp.id, c.p.id), sortie) ?? undefined;
        if (choix) { c.piste!.strategie = choix; if (sortie.raison) c.piste!.raison = sortie.raison; if (!base.has(c.e.id)) base.set(c.e.id, choix.composes); }
      }
    }
    const fab = tirageLocal(monde, 'course.abandonTour', gp.id);
    // D-208 : consignes d'équipe : celles du joueur (Grand Prix regardé), puis celles des autres écuries (même validation).
    const consignesEquipe: ConsigneEquipe[] = [...(gp.direct?.consignesEquipe ?? [])];
    for (const e of ecuries.values()) {
      // Banc d'essai : `course.consignesIA` = 0 : aucune consigne d'équipe pour l'IA (1 par défaut).
      // D-307 (mesure) : `course.consignesJoueur` = 1 : l'écurie du joueur dont la course est simulée reçoit aussi les consignes
      // automatiques de l'IA (0 par défaut : jamais, comme avant). Paramètre de laboratoire seulement.
      const joueurSimule = monde.joueur?.ecurie === e.id && !gp.direct?.pilotees?.includes(e.id) && !gp.direct?.assistees?.includes(e.id);
      const joueurExclu = monde.joueur?.ecurie === e.id && !(joueurSimule && parametre(monde, 'course.consignesJoueur', 0) > 0);
      if (consignesEquipe.some((x) => x.ecurie === e.id) || joueurExclu || parametre(monde, 'course.consignesIA', 1) <= 0) continue;
      const ce = consigneIA(monde, gp, e, saison, partants.filter((p) => p.ecurie === e.id).map((p) => p.id));
      if (ce && !motifConsigneEquipe(monde, e, ce.priorite, ce.tour, tours)) consignesEquipe.push(ce);
    }
    const partantsPiste: Partant[] = calcul.map((c) => ({
      // D-240 : ailerons avant de réserve de la version montée sur la voiture de ce pilote.
      reservesAileron: piecesInstallees(monde, c.e.id, numeroVoiture(monde, c.e.id, c.p.id)).find((x) => x.type === 'aileron_avant')?.stock ?? 0,
      id: c.p.id, base: -(c.voiture + c.pilote + c.forme) + c.alea + c.pression + c.reglage, strategie: c.piste!.strategie, fReel: c.piste!.fReel, fEstime: c.piste!.fEstime, consignes: c.consignes, equipe: c.piste!.eq,
      depart: c.p.competences['departs'] ?? NOTE_DEFAUT, depassement: c.p.competences['depassement'] ?? NOTE_DEFAUT, defense: c.p.competences['defense'] ?? NOTE_DEFAUT,
      abandonTour: c.abandon ? 1 + Math.floor(fab.suivant() * tours) : null, ...(c.abandon ? { abandonCause: c.abandon } : {}),
      // 13c-1 : petite erreur possible à chaque tour (régularité, consigne de conduite, pluie, circuit).
      // D-256 : énergie du moteur (recharge de la batterie).
      energieMoteur: PROFIL_MOTEUR.rechargeParPoint * energieDe(monde, c.e),
      // D-360 : charge du circuit pour les pneus (l'effet des consignes de pneus en dépend).
      chargeCircuit: chargeDuCircuit,
      ecurie: c.e.id, style: c.st.style, lecture: c.st.lecture, delaiMeteo: c.st.delaiMeteo, bruitEstimation: c.st.bruit,
      // D-260 : réactivité du muret et lecture des neutralisations (compétence du directeur sportif).
      reactionMuret: c.st.reaction, lectureNeutralisation: c.st.lectureNeutralisation,
      // D-203 : voitures pilotées par le joueur (mode assisté ou manuel) : aucune décision automatique.
      ...(gp.direct?.pilotees?.includes(c.e.id) ? { manuel: true } : {}), ...(gp.direct?.assistees?.includes(c.e.id) ? { assiste: true } : {}),
      // D-262 : l'écurie du joueur qui ne joue pas la course en direct suit un plan simple, sans réaction (paramètre de laboratoire
      // `course.planSimpleJoueur` : 0 = le stratège automatique gère, comme pour l'IA).
      ...(c.e.pilotee && !gp.direct?.pilotees?.includes(c.e.id) && !gp.direct?.assistees?.includes(c.e.id) && parametre(monde, 'course.planSimpleJoueur', 1) > 0 ? { planSimple: true } : {}),
      // Phase 13e : ordres donnés en direct par le joueur (arrêt, consignes), au tour où ils s'appliquent.
      ...(gp.direct?.ordres.some((o) => o.pilote === c.p.id) ? { ordres: gp.direct.ordres.filter((o) => o.pilote === c.p.id) } : {}),
      pIncidentTour: c.pIncBase / tours, incidentDepart: CONSIGNES.conduite[c.consignes.conduite].incident,
      ...(c.piste!.imposee ? { strategieImposee: true } : {}), ...(c.piste!.raison ? { raisonStrategie: c.piste!.raison } : {}), ...(avecTrains ? { trains: trainsCourse[c.p.id] ?? [] } : {}),
      ...(consignesEquipe.some((x) => x.ecurie === c.e.id && x.priorite) ? { pDesobeir: probaDesobeir(monde, c.p, c.e.id) } : {}),
      pluiePilote: c.p.competences['pluie'] ?? NOTE_DEFAUT,
      ecartMeteo: c.ecartMeteo, intelligence: c.p.competences['intelligenceCourse'] ?? NOTE_DEFAUT, condition: c.p.competences['condition'] ?? NOTE_DEFAUT, sangFroid: c.p.traits['sangFroid'] ?? NOTE_DEFAUT, calmeIngenieur: radioIngenieur(monde, c.p).calme, risque: c.p.traits['risque'] ?? NOTE_DEFAUT,
      // `course.erreurs` = 0 : aucune petite erreur (banc d'essai).
      pErreur: parametre(monde, 'course.erreurs', 1) <= 0 ? 0 : (NEUTRALISATIONS.erreurBase + NEUTRALISATIONS.erreurParPoint * (NOTE_MAX - (c.p.competences['regularite'] ?? NOTE_DEFAUT))) /* × consigne du tour (course-piste) */
        /* × humidité du tour (course-piste, audit externe M3) */ * (circuit.exigences.risqueAccident / NEUTRALISATIONS.risqueReference),
    }));
    const circuitPiste: CircuitPiste = { ...(consignesEquipe.length ? { consignesEquipe } : {}), facilite, airPerturbe: PISTE.airPerturbeS * (circuit.exigences.rapides ?? 3) / 3, perteVoieS: perteVoie, risque: circuit.exigences.risqueAccident, departPluie: gp.pluie, changementsMeteo, ...(averses.length ? { averses } : {}), exigencePhysique: circuit.exigences.exigencePhysique, ...(circuit.temperatureMensuelle ? { temperatureC: circuit.temperatureMensuelle[mois - 1]! } : {}) };
    const d1MasseS = circuit.sensibilites?.d1['masseKg'] ?? 0;
    const etat = courirSurPiste(grille, partantsPiste, tours, tempsS, circuitPiste, d1MasseS, (cle) => tirageLocal(monde, 'course.piste', gp.id, cle), apercuTour);
    if (apercu) return { partants: partantsPiste, circuitPiste, d1MasseS, gp: gp.id, circuit: gp.circuit, tour: etat.tour, tours, tempsS, grille, etat, ecuries: Object.fromEntries(calcul.map((c) => [c.p.id, c.e.id])), pluie: gp.pluie, changementsMeteo };
    // Accident survenu en course (conduite rendue plus agressive par un ordre) : abandon sur incident.
    // Porteur (25/12) : disqualification à l'arrivée (deux composés) : cause à part.
  for (const c of calcul) if (!c.abandon && !etat.voitures[c.p.id]!.enCourse) (c as { abandon: CauseAbandon | null }).abandon = etat.voitures[c.p.id]!.disqualifie ? 'disqualification' : 'incident';
    const parId = new Map(calcul.map((c) => [c.p.id, c]));
    arrives = etat.ordre.filter((id) => etat.voitures[id]!.enCourse).map((id) => parId.get(id)!);
    const t0 = etat.voitures[arrives[0]?.p.id ?? '']?.temps ?? 0;
    for (const id of etat.ordre) ecartReel.set(id, Math.round(((etat.voitures[id]!.temps - t0) / (tours * tempsS)) * 100 * 1000) / 1000);
    // Grille et dépassements gardés dans l'explication du résultat (dépassements omis quand nuls, pour borner la sauvegarde).
    for (const id of grille) detailPiste.set(id, { grille: grille.indexOf(id) + 1, ...(etat.voitures[id]!.depassements ? { depassements: etat.voitures[id]!.depassements } : {}), ...(etat.voitures[id]!.erreurs ? { erreurs: etat.voitures[id]!.erreurs } : {}), ...(etat.voitures[id]!.decisions ? { decisions: etat.voitures[id]!.decisions } : {}), ...(etat.voitures[id]!.ailerons ? { ailerons: etat.voitures[id]!.ailerons } : {}), ...(etat.voitures[id]!.aileronAbime ? { aileronAbime: true } : {}),
      // Pneus réellement utilisés (arrêts sous neutralisation, changements de météo).
      strategie: etat.voitures[id]!.composes.slice(0, etat.voitures[id]!.relais + 1).map((x) => ({ tendre: 'T', moyen: 'M', dur: 'D', pluie: 'P', intermediaire: 'I' })[x]).join('-') });
    // D-208 : consignes d'équipe vécues : places cédées (souvenir du pilote sacrifié envers son directeur) et désobéissances (souvenir du
    // directeur envers le pilote), chacune avec son événement et ses causes.
    for (const id of etat.ordre) {
      const v = etat.voitures[id]!, ec = parId.get(id)!.e, tp = teamPrincipal(monde, ec.id);
      if (!v.consigne || !tp) continue;
      const prio = consignesEquipe.filter((x) => x.ecurie === ec.id).map((x) => x.priorite).filter(Boolean).pop() ?? null;
      if (v.consigne.cede > 0) {
        const ev = ajouterEvenement(monde, { type: 'course.consigneEquipe.cede', acteurs: [{ id, role: 'pilote' }, ...(prio ? [{ id: prio, role: 'beneficiaire' }] : []), { id: ec.id, role: 'ecurie' }, { id: tp.id, role: 'decideur' }],
          importance: 1, visibilite: 'public', contexte: { grandPrix: gp.id, places: v.consigne.cede, cause: 'consigne_equipe' } });
        // D-325 : le n°2 accepté par contrat garde un souvenir bien plus faible de la place cédée.
        lireEvenement(monde, id, tp.id, 'consigne_defavorable', ev.id, contratEmploi(monde, id)?.clauses.statutN2 ? { facteur: STATUT_N2.souvenirConsigne } : {});
        conflitBinome(monde, id, 'cede', ev.id); // D-338 : c'est l'ingénieur qui a transmis l'ordre.
      }
      if (v.consigne.desobeit) {
        // D-338 : la presse reprend les désobéissances (texte, importance relevée quand la victoire ou le podium est en jeu).
        const enJeu = v.consigne.desobeit.place ?? 99, pers = parId.get(id)!.p, benef = prio ? parId.get(prio)?.p : undefined;
        const ev = ajouterEvenement(monde, { type: 'course.consigneEquipe.desobeissance', acteurs: [{ id, role: 'pilote' }, ...(prio ? [{ id: prio, role: 'beneficiaire' }] : []), { id: ec.id, role: 'ecurie' }, { id: tp.id, role: 'decideur' }],
          importance: enJeu <= EVALUATION.podium ? RADIO_INGENIEUR.importanceDesobeissancePodium as 4 : RADIO_INGENIEUR.importanceDesobeissance as 2, visibilite: 'public',
          contexte: { grandPrix: gp.id, tour: v.consigne.desobeit.tour, situation: v.consigne.desobeit.situation, place: enJeu, cause: 'consigne_equipe' },
          texte: `${pers.prenom} ${pers.nom} (${ec.nom}) ignore la consigne de son équipe au Grand Prix ${deNom(circuit.nom)}${benef ? ` et ${v.consigne.desobeit.situation === 'attaque' ? 'attaque' : 'ne s’efface pas devant'} ${benef.prenom} ${benef.nom}` : ''}${enJeu === 1 ? ', la victoire en jeu' : enJeu <= EVALUATION.podium ? ', le podium en jeu' : ''}.` });
        lireEvenement(monde, tp.id, id, 'manque_respect', ev.id);
        conflitBinome(monde, id, 'desobeissance', ev.id);
      }
    }
    // 13c-1 : neutralisations gardées dans le Grand Prix, chacune avec son événement (cause : pilote et type d'abandon, ou débris).
    if (etat.neutralisations.length) {
      gp.neutralisations = etat.neutralisations;
      for (const nz of etat.neutralisations) ajouterEvenement(monde, {
        type: 'course.neutralisation', acteurs: nz.pilote ? [{ id: nz.pilote, role: 'pilote' }] : [], importance: nz.type === 'rouge' ? 2 : 1, visibilite: 'public',
        contexte: { grandPrix: gp.id, type: nz.type, tour: nz.tour, tours: nz.tours, cause: nz.cause },
      });
    }
  }
  const resultats: ResultatPilote[] = [
    ...arrives.map((c, i) => ({
      pilote: c.p.id, ecurie: c.e.id, position: i + 1, abandon: null, points: saison.bareme[i] ?? 0,
      ecartPct: ecartReel.get(c.p.id)!, rangVoiture: rangs.get(c.e.id) as number, retardVoiturePct: retard(c.e.id),
      explication: { ...c.explication, ...detailPiste.get(c.p.id), ...(penalitesGrille.get(c.p.id) ? { penaliteGrille: penalitesGrille.get(c.p.id) } : {}) },
    })),
    ...calcul.filter((c) => c.abandon).sort((a, b) => (a.p.id < b.p.id ? -1 : 1)).map((c) => ({
      pilote: c.p.id, ecurie: c.e.id, position: null, abandon: c.abandon, points: 0, ecartPct: null, rangVoiture: rangs.get(c.e.id) as number, retardVoiturePct: retard(c.e.id),
      explication: { ...c.explication, ...detailPiste.get(c.p.id), ...(penalitesGrille.get(c.p.id) ? { penaliteGrille: penalitesGrille.get(c.p.id) } : {}) },
    })),
  ];
  gp.resultats = resultats;
  gp.termine = true;
  verserPrimesPilotes(monde, gp, resultats);
  fondreComprehension(monde); // D-261 (prototype) : l'équipe comprend mieux sa voiture après chaque course
  // Expérience, apprentissage de la pluie, affinités (D-106, D-108).
  apresGrandPrix(monde, circuit, gp.id, gp.pluie, calcul.map((c) => {
    const r = resultats.find((x) => x.pilote === c.p.id);
    return { p: c.p, position: r?.position ?? null, incident: c.abandon === 'incident' };
  }));

  // Avant la dernière manche : le titre est-il encore ouvert ? (définition exacte, égalités comprises)
  if (gp.manche === saison.calendrier.length) {
    trierClassements(saison);
    noterLuttesTitre(saison, (id) => table(monde, TABLES.personnes)[id] as unknown as Personne | undefined);
    saison.leaderAvantDerniereManche = saison.pilotes[0]?.pilote ?? '';
    saison.titreOuvertDerniereManche = titreEncoreOuvert(saison);
  }

  // Classements.
  const lp = new Map(saison.pilotes.map((l) => [l.pilote, l]));
  const lc = new Map(saison.constructeurs.map((l) => [l.ecurie, l]));
  for (const r of resultats) {
    let l = lp.get(r.pilote);
    if (!l) {
      l = { pilote: r.pilote, ecurie: r.ecurie, points: 0, victoires: 0, podiums: 0, abandons: 0, meilleurResultat: null };
      saison.pilotes.push(l);
      lp.set(r.pilote, l);
    }
    l.ecurie = r.ecurie; // audit (1.10) : écurie du dernier Grand Prix couru (transfert en cours de saison)
    l.points += r.points;
    if (r.position !== null) { l.places ??= []; l.places[r.position - 1] = (l.places[r.position - 1] ?? 0) + 1; }
    if (r.position === 1) l.victoires++;
    if (r.position !== null && r.position <= 3) l.podiums++;
    if (r.abandon) l.abandons++;
    if (r.position !== null && (l.meilleurResultat === null || r.position < l.meilleurResultat)) l.meilleurResultat = r.position;
    const c = lc.get(r.ecurie);
    if (c) {
      c.points += r.points;
      if (r.position !== null) { c.places ??= []; c.places[r.position - 1] = (c.places[r.position - 1] ?? 0) + 1; }
      if (r.position === 1) c.victoires++;
    }
  }
  const p1 = resultats[0], p2 = resultats[1];
  if (p1?.position === 1 && p2?.position === 2 && p1.ecurie === p2.ecurie) {
    const c = lc.get(p1.ecurie);
    if (c) c.doubles++;
  }
  trierClassements(saison);
  saison.leaders.push(saison.pilotes[0]?.pilote ?? '');
  saison.ecartsTete.push((saison.pilotes[0]?.points ?? 0) - (saison.pilotes[1]?.points ?? 0));

  // Événements.
  const nom = (id: string) => {
    const p = table(monde, TABLES.personnes)[id] as unknown as Personne | undefined;
    return p ? `${p.prenom} ${p.nom}` : id;
  };
  const vainqueur = resultats[0];
  if (vainqueur?.position === 1) {
    const eq = ecuries.get(vainqueur.ecurie) as Ecurie;
    const doubl = p2?.position === 2 && p2.ecurie === vainqueur.ecurie;
    const victoire = ajouterEvenement(monde, {
      type: 'gp.victoire',
      acteurs: [{ id: vainqueur.pilote, role: 'vainqueur' }, { id: vainqueur.ecurie, role: 'ecurie' }],
      importance: 3,
      contexte: { gp: gp.id, circuit: circuit.id, pluie: gp.pluie, double: doubl },
      texte: `${nom(vainqueur.pilote)} (${eq.nom}) remporte le Grand Prix ${deNom(circuit.nom)}${gp.pluie ? ' sous la pluie' : ''}${doubl ? ', doublé de son écurie' : ''}.`,
    });
    if (victoireSurprise(monde, gp, vainqueur)) {
      ajouterEvenement(monde, {
        type: 'gp.victoire_surprise',
        acteurs: [{ id: vainqueur.pilote, role: 'vainqueur' }, { id: vainqueur.ecurie, role: 'ecurie' }],
        importance: 4,
        causes: [victoire.id],
        contexte: { gp: gp.id, rangVoiture: vainqueur.rangVoiture, retardVoiturePct: vainqueur.retardVoiturePct },
        texte: `Victoire surprise ${deNom(nom(vainqueur.pilote))} (${eq.nom}) à ${circuit.nom}, avec la ${vainqueur.rangVoiture}e voiture du plateau sur ce circuit (${vainqueur.retardVoiturePct.toFixed(2)} % de retard).`,
      });
    }
  }
  for (const r of resultats.slice(1, 3)) {
    if (r.position) ajouterEvenement(monde, { type: 'gp.podium', acteurs: [{ id: r.pilote, role: 'pilote' }, { id: r.ecurie, role: 'ecurie' }], importance: 2, contexte: { gp: gp.id, position: r.position } });
  }
  for (const r of resultats.filter((x) => x.abandon)) {
    ajouterEvenement(monde, { type: 'gp.abandon', acteurs: [{ id: r.pilote, role: 'pilote' }, { id: r.ecurie, role: 'ecurie' }], importance: 1, contexte: { gp: gp.id, cause: r.abandon } });
  }
  return gp;
}

/**
 * Un rival peut-il encore être champion à la dernière manche ? Cas le plus favorable au rival :
 * il gagne (points du vainqueur, +1 victoire, +1 podium) et le leader ne marque rien.
 * Départage comme le classement : points, puis victoires, puis 2es places, 3es places… ; égalité parfaite = encore ouvert.
 */
export function titreEncoreOuvert(s: Saison): boolean {
  const [leader, ...rivaux] = s.pilotes;
  if (!leader) return false;
  const maxPoints = s.bareme[0] ?? 0;
  return rivaux.some((r) => {
    const pts = r.points + maxPoints, v = r.victoires + 1;
    if (pts !== leader.points) return pts > leader.points;
    if (v !== leader.victoires) return v > leader.victoires;
    // Relecture du 26/11/2026 : même départage que le classement (2es places, puis 3es…) ; égalité parfaite = encore ouvert.
    return comparerPlaces(leader.places, r.places) >= 0;
  });
}

/**
 * Départage (D-061, audit 1.6 et 1.7) : points, victoires, puis le plus de 2es places, de 3es places, etc. (règle réelle du
 * championnat) ; l'identifiant ne tranche qu'une égalité parfaite sur toutes les places.
 */
function comparerPlaces(a?: number[], b?: number[]): number {
  const n = Math.max(a?.length ?? 0, b?.length ?? 0);
  for (let i = 1; i < n; i++) { const d = (b?.[i] ?? 0) - (a?.[i] ?? 0); if (d) return d; }
  return 0;
}
export function trierClassements(s: Saison): void {
  const cmp = (a: { points: number; victoires: number; places?: number[] }, b: { points: number; victoires: number; places?: number[] }) =>
    b.points - a.points || b.victoires - a.victoires || comparerPlaces(a.places, b.places);
  s.pilotes.sort((a, b) => cmp(a, b) || b.podiums - a.podiums || (a.pilote < b.pilote ? -1 : 1));
  s.constructeurs.sort((a, b) => cmp(a, b) || (a.ecurie < b.ecurie ? -1 : 1));
}

/* ---------------------------------------------------------------- Développement (provisoire) */

function moyenne(v: number[]): number {
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}

/** Capacité de développement d'une écurie (≈ 0,3 à 1,1) : personnel technique, installations, budget. */
export function capaciteDeveloppement(monde: Monde, e: Ecurie): number {
  const equipe = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.ecurie === e.id && p.statut === 'actif');
  // La motivation du personnel technique module son efficacité (phase 4 : cascade « DT démotivé → développement plus lent »).
  // Phase 7b (D-127) : une personne en période de non-concurrence travaille déjà, mais à efficacité réduite.
  const enNonConcurrence = (x: Personne) => !!x.nonConcurrenceJusqua && (x.nonConcurrenceJusqua.annee > monde.date.annee
    || (x.nonConcurrenceJusqua.annee === monde.date.annee && x.nonConcurrenceJusqua.semaine >= monde.date.semaine));
  const c = (poste: string, comp: string) => {
    const p = equipe.find((x) => x.poste === poste);
    if (!p) return 10;
    const efficacite = enNonConcurrence(p) ? PERSONNEL_MARCHE.efficaciteNonConcurrence : 1;
    return (p.competences[comp] ?? NOTE_DEFAUT) * (0.7 + 0.6 * (p.etat.motivation / 100)) * efficacite;
  };
  const competences = moyenne([
    c('directeur_technique', 'visionTechnique'), c('directeur_technique', 'gestionProjet'),
    c('responsable_aero', 'aerodynamique'), c('responsable_conception', 'conception'),
  ]) / 20;
  const inst = (Object.values(table(monde, TABLES.installations)) as unknown as Installation[])
    .filter((i) => i.ecurie === e.id && ['soufflerie', 'cfd', 'simulateur', 'bureau_etudes'].includes(i.type));
  // Phase 5b : niveau effectif (usure due à l'âge et à l'entretien).
  const installations = moyenne(inst.map((i) => niveauEffectif(i))) / 10;
  // Phase 5a : le budget de développement réellement alloué (finances) remplace le budget indicatif de l'écurie.
  const budget = financesDe(monde, e.id) ? facteurBudgetDeveloppement(monde, e.id) : borner(e.budgetMEUR / BUDGET_REFERENCE_MEUR, FACTEUR_BUDGET.min, FACTEUR_BUDGET.max);
  // D-140 : usure du succès des cadres techniques en place (équilibrage volontaire, décidé par le porteur).
  const cadres = equipe.filter((x) => x.poste === 'directeur_technique' || x.poste === 'responsable_aero' || x.poste === 'responsable_conception');
  const usure = cadres.length ? cadres.reduce((a, x) => a + usureSucces(monde, x).usure, 0) / cadres.length : 0;
  return (POIDS_CAPACITE.competences * competences + POIDS_CAPACITE.installations * installations + POIDS_CAPACITE.budget * budget) * (1 - USURE_SUCCES.effetDeveloppement * usure);
}

/**
 * Phase 12a : la vitesse vient des pièces (systems/monoplaces) ; seules la fiabilité et la gestion des pneus, que le profil de vitesse ne
 * couvre pas encore, gardent ce développement abstrait (jusqu'aux phases 12c et 13).
 */
const CARACS_VOITURE = ['fiabilite', 'gestionPneus'] as const;

function developper(monde: Monde, e: Ecurie, mois: number, alea: number, cle: string): void {
  const v = voitureDe(monde, e.id);
  const cap = capaciteDeveloppement(monde, e);
  // Phase 8b : la part des moyens consacrée aux programmes de recherche est retirée du développement de la voiture ;
  // en échange, le savoir accumulé rend ce développement plus efficace (effet PROVISOIRE, systems/technique/conception.ts).
  const partDeveloppement = 1 - partRecherche(monde, e.id);
  for (const c of CARACS_VOITURE) {
    const f = tirageLocal(monde, 'developpement', e.id, cle, c);
    const gain = TAUX_DEVELOPPEMENT_MENSUEL * mois * cap * partDeveloppement * bonusSavoirDeveloppement(monde, e.id, c)
      * Math.max(0, 1 - v[c] / CARACS_ABSTRAITES.plafondRendement);
    // Rapport du 27/11 : rattrapage vers la meilleure de la grille (copie), au prorata des mois écoulés.
    const meilleure = Math.max(...ecuriesActives(monde).map((x) => voitureDe(monde, x.id)[c]));
    const rattrapage = Math.max(0, meilleure - v[c]) * Math.min(1, CARACS_ABSTRAITES.rattrapageMensuel * mois);
    v[c] = borner(v[c] + gain + rattrapage + f.normale(0, alea), BORNES_CARACTERISTIQUE.min, CARACS_ABSTRAITES.plafond);
  }
}

/* ---------------------------------------------------------------- Fin de saison */

export function terminerSaison(monde: Monde, annee: number): void {
  const s = saisonDe(monde, annee);
  if (!s || s.termine) return;
  trierClassements(s);
  const ecuries = new Map(ecuriesActives(monde).map((e) => [e.id, e]));
  s.indiceFin = Object.fromEntries([...ecuries.values()].map((e) => [e.id, indiceMoyen(monde, e)]));

  // Primes de fin de saison (renormalisées au nombre d'écuries).
  const parts = PARTS_PRIMES.slice(0, s.constructeurs.length);
  while (parts.length < s.constructeurs.length) parts.push(PARTS_PRIMES.at(-1) ?? 5);
  const total = parts.reduce((a, b) => a + b, 0);
  s.constructeurs.forEach((c, i) => (c.primesMEUR = Math.round(((ENVELOPPE_PRIMES_MEUR * (parts[i] ?? 0)) / total) * 10) / 10));

  const nomP = (id: string) => {
    const p = table(monde, TABLES.personnes)[id] as unknown as Personne | undefined;
    return p ? `${p.prenom} ${p.nom}` : id;
  };
  const champion = s.pilotes[0];
  const championC = s.constructeurs[0];
  if (champion && championC && champion.points > 0) {
    // Audit (1.10) : une écurie devenue inactive en cours de saison ne fait pas planter la fin de saison.
    const eqP = ecuries.get(champion.ecurie) ?? (table(monde, TABLES.ecuries)[champion.ecurie] as unknown as Ecurie);
    const eqC = ecuries.get(championC.ecurie) ?? (table(monde, TABLES.ecuries)[championC.ecurie] as unknown as Ecurie);
    eqP.titresPilotes++;
    // D-108 : le champion s'attache souvent au circuit de son sacre (dernière manche).
    const derniere = s.calendrier.length ? grandPrix(monde, s.calendrier[s.calendrier.length - 1]!) : undefined;
    const circuitSacre = derniere ? (table(monde, TABLES.circuits)[derniere.circuit] as unknown as Circuit | undefined) : undefined;
    const pChampion = table(monde, TABLES.personnes)[champion.pilote] as unknown as Personne | undefined;
    if (circuitSacre && pChampion) titreSurCircuit(monde, pChampion, circuitSacre, annee);
    eqC.titresConstructeurs++;
    const pal: Palmares = { id: `pal_${annee}`, saison: annee, championPilote: champion.pilote, ecurieChampionPilote: champion.ecurie, championConstructeurs: championC.ecurie, note: 'simulé' };
    table(monde, TABLES.palmares)[pal.id] = pal as unknown as Entite;
    ajouterEvenement(monde, {
      type: 'titre.pilotes', acteurs: [{ id: champion.pilote, role: 'champion' }, { id: champion.ecurie, role: 'ecurie' }], importance: 5,
      contexte: { saison: annee, points: champion.points, ecart: champion.points - (s.pilotes[1]?.points ?? 0) },
      texte: `${nomP(champion.pilote)} (${eqP.nom}) champion ${annee}.`,
    });
    ajouterEvenement(monde, {
      type: 'titre.constructeurs', acteurs: [{ id: championC.ecurie, role: 'champion' }], importance: 5,
      contexte: { saison: annee, points: championC.points },
      texte: `${eqC.nom} championne des constructeurs ${annee}.`,
    });
  }
  s.chronique = genererChronique(monde, s);
  s.termine = true;

  // (Phase 4 : la prolongation automatique provisoire des contrats est remplacée par les négociations, voir systems/humain.)

  // Les explications détaillées des vieux Grands Prix sont retirées (taille des sauvegardes).
  const ancienne = saisonDe(monde, annee - CONSERVATION_EXPLICATIONS_SAISONS);
  if (ancienne) for (const idGp of ancienne.calendrier) for (const r of grandPrix(monde, idGp).resultats) delete r.explication;
}

/* ---------------------------------------------------------------- Systèmes */

export const systemeIntersaison: Systeme = {
  nom: 'saison.intersaison',
  phases: ['intersaison'],
  executer({ monde, date }) {
    if (date.semaine !== 1 || saisonDe(monde, date.annee)) return;
    // Nouvelle voiture (sauf la toute première saison : les données décrivent déjà la voiture de départ).
    const premiere = Object.keys(table(monde, TABLES.saisons)).length === 0;
    if (!premiere) {
      for (const e of ecuriesActives(monde)) developper(monde, e, MOIS_EQUIVALENTS_INTERSAISON, ALEA_INTERSAISON, `intersaison-${date.annee}`);
      // ADUO (phase 12b, règle moteur 2026) : le retard de puissance est mesuré avant l'évolution de l'année.
      const motoristes = idsTries(table(monde, TABLES.motoristes)).map((id) => table(monde, TABLES.motoristes)[id] as unknown as Motoriste);
      const meilleur = Math.max(...motoristes.map((x) => x.niveau));
      const aduoActif = parametre(monde, 'motoriste.aduo', ADUO.actif ? 1 : 0) > 0; // 0 : expérience sans ADUO
      for (const m of motoristes) {
        const f = tirageLocal(monde, 'motoriste', m.id, date.annee);
        const retardPct = (meilleur - m.niveau) * MOTORISTE_PUISSANCE.pourcentParPoint;
        let evolutions = m.aduoReport ?? 0;
        delete m.aduoReport;
        if (aduoActif && retardPct >= ADUO.seuil2Pct) { evolutions += ADUO.evolutions2; m.aduoReport = ADUO.evolutions2 * ADUO.saisonsSuivantes2; }
        else if (aduoActif && retardPct >= ADUO.seuil1Pct) evolutions += ADUO.evolutions1;
        const rendement = Math.max(0, 1 - m.niveau / PLAFOND_TECHNIQUE);
        // Rapport du 27/11 : rattrapage vers le meilleur motoriste (la grille se resserre aussi côté moteur), en plus de l'ADUO.
        // D-255 : avec les générations de moteurs, l'écart se referme selon l'année de la génération (fort à partir de la 3e).
        const rattrapage = (rattrapageMoteur(monde) ?? MOTORISTE_RATTRAPAGE.partAnnuelle) * Math.max(0, meilleur - m.niveau);
        m.niveau = borner(m.niveau + (MOTORISTE_PROGRESSION_ANNUELLE + evolutions * ADUO.gainParEvolution) * rendement + rattrapage + f.normale(0, MOTORISTE_ALEA_ANNUEL * (rattrapageMoteur(monde) === null ? 1 : GENERATIONS_MOTEUR.aleaAnnuelFacteur)), BORNES_CARACTERISTIQUE.min, BORNES_CARACTERISTIQUE.max);
        if (evolutions > 0) ajouterEvenement(monde, {
          type: 'motoriste.aduo', acteurs: [{ id: m.id, role: 'motoriste' }], importance: 2, visibilite: 'public', contexte: { retardPct: Math.round(retardPct * 10) / 10, evolutions },
          texte: `${m.nom}, en retard de ${(Math.round(retardPct * 10) / 10).toLocaleString('fr-FR')} % de puissance, obtient ${evolutions} évolution${evolutions > 1 ? 's' : ''} supplémentaire${evolutions > 1 ? 's' : ''} de son moteur (ADUO).`,
        });
      }
    }
    creerSaison(monde, date.annee);
  },
};

export const systemeGrandsPrix: Systeme = {
  nom: 'saison.grandsPrix',
  phases: ['saison'],
  executer({ monde, rendezVous }) {
    for (const r of rendezVous) if (r.type === 'gp') simulerGrandPrix(monde, r.donnees['gp'] as string);
  },
};

export const systemeDeveloppement: Systeme = {
  nom: 'saison.developpement',
  phases: ['saison'],
  executer({ monde, date }) {
    if ((date.semaine - PHASES_SAISON.saison.debut) % 4 !== 3) return;
    for (const e of ecuriesActives(monde)) developper(monde, e, 1, ALEA_DEVELOPPEMENT_MENSUEL, `${date.annee}-${date.semaine}`);
  },
};

export const systemeFinDeSaison: Systeme = {
  nom: 'saison.finDeSaison',
  phases: ['finDeSaison'],
  executer({ monde, date }) {
    if (date.semaine === SEMAINE_FIN_DE_SAISON) terminerSaison(monde, date.annee);
  },
};

export function installerSaison(moteur: Moteur): Moteur {
  moteur.commandes.enregistrer(commandeConsignes);
  moteur.commandes.enregistrer(commandeProgrammesEssais);
  moteur.commandes.enregistrer(commandeStyleStrategie);
  moteur.commandes.enregistrer(commandeOrdreCourse);
  moteur.commandes.enregistrer(commandeStrategieCourse);
  moteur.commandes.enregistrer(commandePlansCourse);
  moteur.commandes.enregistrer(commandeConsigneEquipe);
  moteur.commandes.enregistrer(commandePlanQualif);
  moteur.commandes.enregistrer(commandeOrdreQualif);
  moteur.commandes.enregistrer(commandeRegarderCourse);
  // D-302 : ingénieurs de piste. Audit final (25/12) : passe APRÈS les Grands Prix de la semaine (affectations et synergie à jour pour la
  // course suivante). Avant, il passait juste avant la course : la course regardée en direct (calculée avant d'avancer la semaine) ne
  // voyait ni la synergie gagnée la semaine d'avant ni une réaffectation de l'IA, et son arrivée différait du résultat enregistré.
  moteur.commandes.enregistrer(commandeBinome);
  return moteur.ajouterSysteme(systemeIntersaison).ajouterSysteme(systemeGrandsPrix).ajouterSysteme(systemeIngenieursPiste).ajouterSysteme(systemeDeveloppement).ajouterSysteme(systemeFinDeSaison);
}

export { CARACTERISTIQUES_VITESSE, SEMAINES_PAR_AN };
export * from './course-tours';
export type { LigneClassementConstructeur, LigneClassementPilote, Voiture };
export * from './qualif-chrono';
export * from './trains';
export * from './rival';
export * from './debrief';
export * from './mi-saison';

/**
 * D-326 : après le Grand Prix, chaque écurie verse à ses pilotes les primes prévues par leur contrat (podium, et victoire en plus pour le
 * vainqueur), hors plafond. Un événement par prime versée, avec le Grand Prix en contexte.
 */
function verserPrimesPilotes(monde: Monde, gp: GrandPrix, resultats: GrandPrix['resultats']): void {
  for (const r of resultats) {
    if (r.position === null || r.position > 3) continue;
    const c = contratEmploi(monde, r.pilote);
    if (!c || c.organisation !== r.ecurie) continue;
    const montant = (c.clauses.primePodiumMEUR ?? 0) + (r.position === 1 ? c.clauses.primeVictoireMEUR ?? 0 : 0);
    const fi = financesDe(monde, r.ecurie);
    if (montant <= 0 || !fi) continue;
    fi.tresorerieMEUR -= montant;
    fi.comptes.primesPilotes = (fi.comptes.primesPilotes ?? 0) + montant;
    ajouterEvenement(monde, {
      type: 'contrat.prime_versee', acteurs: [{ id: r.pilote, role: 'personne' }, { id: r.ecurie, role: 'organisation' }],
      importance: 1, visibilite: 'prive', contexte: { gp: gp.id, contrat: c.id, position: r.position, montant },
      texte: `Prime de ${r.position === 1 ? 'victoire' : 'podium'} versée : ${Math.round(montant * 10) / 10} M€.`,
    });
  }
}
