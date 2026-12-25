/**
 * Phase 13b (D-194, D-195 ; fiche docs/systemes/phase-13b-positions-depassements.md) — le week-end sur la piste : qualifications Q1, Q2, Q3,
 * départ, puis course tour par tour avec de vraies positions (écarts, trafic, air perturbé, aspiration, dépassements, arrêts qui font
 * ressortir à sa vraie place, abandons au tour où ils arrivent). Fonctions pures : l'état d'une course est un objet sérialisable, avancé
 * tour par tour (`avancerTour`), ce qui permettra de l'arrêter et de la reprendre (13e). Unités : secondes et % du tour de référence.
 */
import { NOTE_DEFAUT, NOTE_MAX } from '../../balance/personnages';
import { REGLE_COMPOSES, ARRETS, DEGATS, ENVOL, DUEL, DUEL2, CARBURANT, CONSIGNE_EQUIPE, TACTIQUES, COMPOSES, CONSIGNES, EVALUATION, HUMAIN_COURSE, INCIDENT, METEO, METEO_PISTE, MODE_DEPASSEMENT, MURET, NEUTRALISATIONS, PISTE, PNEUS_COURSE, PNEUS_VARIABLES, QUALIFS, RESSOURCES, SORTIE_PNEUS, STYLES_STRATEGIE, UNDERCUT } from '../../balance/course';
import { CONDITIONS_COURSE, VOITURE_REFERENCE } from '../../balance/profil';
import { Flux, etatInitialFlux } from '../../core/hasard';
import type { RaisonStrategie } from './trains';
import type { CauseAbandon, ConsigneEquipe, ConsignesCourse, Neutralisation, OrdreCourse, PlanDuel, ReponseDuel, StyleStrategie } from '../../model/types';
import { arretEquipe, coutRelaisDepuis, usureConsignePneus, type Compose, type EquipeArret, type Strategie, type Train } from './course-tours';

/* ===================================================================== Qualifications */

/** `facteurErreur` : multiplicateur de la probabilité d'erreur (simulation de qualification aux essais libres, 13b+). */
export interface Qualifiable { id: string; rythme: number; regularite: number; facteurErreur?: number }
/**
 * Q1, Q2, Q3 (porteur : « vrai format ») : `rythme` = avance du pilote et de sa voiture en conditions de qualification (% du tour,
 * positif = plus rapide). Chaque séance : `tentatives` tours lancés, aléa de tour, erreur possible (régularité), piste qui s'améliore.
 * Renvoie l'ordre de la grille (premier = pole) et le meilleur temps de chacun (% du tour de référence, plus petit = meilleur).
 */
export function qualifier(pilotes: Qualifiable[], sigma: number, tirage: (cle: string) => Flux): { grille: string[]; temps: Record<string, number> } {
  const n = pilotes.length;
  const q3 = Math.min(QUALIFS.q3, n);
  const elim = Math.max(0, Math.floor((n - q3) / 2));
  const seances = [n, n - elim, q3];
  let restants = [...pilotes];
  const elimines: { id: string; t: number }[][] = [];
  const meilleur: Record<string, number> = {};
  for (let s = 0; s < 3; s++) {
    const tours = restants.map((p) => {
      const f = tirage(`${p.id}|q${s + 1}`);
      let best = Infinity;
      for (let k = 0; k < QUALIFS.tentatives; k++) {
        const erreur = f.chance(Math.max(0, QUALIFS.erreurBase + (NOTE_MAX - p.regularite) * QUALIFS.erreurParPoint) * (p.facteurErreur ?? 1)) ? QUALIFS.perteErreur : 0;
        best = Math.min(best, -p.rythme + f.normale(0, sigma) + erreur - QUALIFS.evolutionPiste * s);
      }
      meilleur[p.id] = best;
      return { id: p.id, t: best };
    }).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    const garde = s < 2 ? seances[s + 1]! : tours.length;
    elimines.unshift(tours.slice(garde));
    restants = tours.slice(0, garde).map((x) => pilotes.find((p) => p.id === x.id)!);
    if (s === 2) elimines.unshift(tours);
  }
  // elimines[0] = Q3 complet (ordre), puis Q2 éliminés, puis Q1 éliminés.
  const grille = elimines.flat().map((x) => x.id);
  return { grille: [...new Set(grille)], temps: meilleur };
}

/* ===================================================================== Course */

export interface Partant {
  /** D-267 : la consigne « Dépense » en cours a été mise par le muret (fin de course), pas avant la course. */
  batterieIA?: boolean;
  id: string;
  /** D-240 : ailerons avant de réserve disponibles au départ (exemplaires en stock de la version montée). */
  reservesAileron?: number;
  /** Rythme de base (% du tour, positif = plus lent) : voiture de course, pilote, forme, aléa de course, pression. */
  base: number;
  strategie: Strategie;
  fReel: number;
  /** D-203 : usure estimée par l'équipe (erreur de l'ingénieur) : sert à recalculer la stratégie en course. */
  fEstime?: number;
  consignes: ConsignesCourse;
  equipe?: EquipeArret;
  depart: number; depassement: number; defense: number;
  /** Tour où la voiture abandonne (null : aucun abandon), et cause. */
  abandonTour: number | null;
  abandonCause?: CauseAbandon;
  /** 13c-1 : probabilité d'une petite erreur à chaque tour (régularité, consigne, pluie, circuit). */
  pErreur?: number;
  /** 13c-2 : écart de rythme du pilote sous la pluie par rapport au sec (% du tour, positif = plus lent ; compétence pluie, hors
   * ralentissement commun) ; intelligence de course (délai avant de changer de pneus). */
  ecartMeteo?: number; intelligence?: number;
  /** D-265 : compétence « pluie » du pilote (sur 20) : risque de sortie avec un pneu inadapté à l'humidité. */
  pluiePilote?: number;
  /** 13c-3 : compétence condition (fatigue) et trait sang-froid (erreurs sous pression en fin de course). */
  condition?: number; sangFroid?: number;
  /** D-338 : multiplicateur du risque d'erreur sous pression apporté par l'ingénieur de piste (sang-froid, synergie ; 1 : aucun effet). */
  calmeIngenieur?: number;
  /** D-278 : propension au risque du pilote (trait, sur 20) : oriente son plan en duel quand personne ne le choisit. */
  risque?: number;
  /** D-256 : point « énergie » du moteur : recharge de la batterie multipliée par (1 + cette valeur). */
  energieMoteur?: number;
  /** 13d : écurie (pas d'undercut contre son coéquipier), style du stratège, chance par tour de voir une occasion, délai météo ajouté. */
  ecurie?: string; style?: StyleStrategie; lecture?: number; delaiMeteo?: number;
  /** D-260 : chance par tour que le muret remette à jour les consignes de lutte ; chance de voir l'arrêt au premier tour neutralisé. */
  reactionMuret?: number; lectureNeutralisation?: number;
  /** 13e : ordres du joueur donnés en direct (arrêt, consignes), appliqués au début du tour indiqué. */
  ordres?: OrdreCourse[];
  /** D-203, lot 7 : erreur d'estimation du stratège de l'écurie (écart type, en places). */
  bruitEstimation?: number;
  /** Chantier gameplay (D-203) : voiture pilotée par le joueur (mode assisté ou manuel) : aucune décision automatique (stratège, arrêt
   * sous neutralisation, changement de pneus à la météo) ; le joueur décide, aidé par les propositions. */
  manuel?: boolean;
  /** D-203 : mode assisté : le stratège ne prend plus seul ses décisions (il les propose) ; la réaction à la météo reste automatique. */
  assiste?: boolean;
  /** D-360 : charge du circuit pour les pneus (`chargeCircuit`), même pour toutes les voitures ; absente : charge moyenne. */
  chargeCircuit?: number;
  /** D-262 : course simulée de l'écurie du joueur : la stratégie préparée (ou celle de l'ingénieur) se déroule sans réaction en course
   * (ni lutte gérée, ni undercut, ni arrêt opportuniste sous neutralisation ; pneus changés le plus tard possible à la météo). */
  planSimple?: boolean;
  /** Risque d'accident par tour hors consigne (le risque de la consigne de départ est déjà dans `abandonTour`) : une conduite plus
   * agressive décidée en course ajoute le surplus de risque, tour par tour. */
  pIncidentTour?: number; incidentDepart?: number;
  /** Audit externe (M1) : usure hors consignes (`fReel` ÷ facteur des consignes du départ), fixée au départ. */
  fBase?: number;
  /** Audit externe (M2) : consommation de carburant suivie tour par tour (voir EtatVoiture). */
  /** D-208 : probabilité de base de désobéir à une consigne d'équipe (traits, relation avec le directeur) ; stratégie de départ choisie
   * par le joueur (respectée même sur piste mouillée au départ). */
  pDesobeir?: number; strategieImposee?: boolean;
  /** D-320 : raison du choix de stratégie du stratège (affichage seulement). */
  raisonStrategie?: RaisonStrategie;
  /** D-213 : trains de pneus restants pour la course (absent : trains neufs à volonté, ancien calcul). Pneus pluie et intermédiaires
   * toujours neufs en course (porteur : en nombre suffisant). */
  trains?: Train[];
}

export interface EtatVoiture {
  id: string; temps: number; tour: number; relais: number; tourRelais: number; reserve: number; enCourse: boolean;
  depassements: number; positionsGagnees: number; erreursArret: number;
  /** Porteur (25/12) : disqualifié à l'arrivée (course finie sur le sec sans deux composés secs différents). */
  disqualifie?: boolean;
  /** 13c-1 : longueurs des relais (copie de la stratégie, recalculée après un arrêt sous neutralisation) ; petites erreurs commises. */
  plan: number[]; erreurs: number;
  /** 13c-2 : composés des relais (copie de la stratégie, changée quand la météo change) ; tour où la voiture rentrera changer de pneus. */
  composes: Compose[]; changementPrevu?: number;
  /** 13e : choix du joueur (pneus gardés ou arrêt décidé) : pas de réaction automatique à la météo tant que la piste ne correspond
   * pas aux pneus montés. */
  garderPneus?: boolean;
  /** 13d : dernier arrêt (tour), voiture devant et écart à ce moment ; arrêts décidés en course. */
  dernierArret?: number; devantAuArret?: string; ecartAuArret?: number; decisions: number;
  /** D-203 : voiture qui suivait au moment de l'arrêt (overcut). */
  derriereAuArret?: string;
  /** 13d : tours de suite passés bloqué derrière la voiture devant. */
  toursBloque?: number;
  /** D-252 : tours de suite passés à moins de `DUEL.ecartS` de la voiture devant (duel à partir de `DUEL.toursMin`). */
  duelTours?: number;
  /** D-278 : crans de pression accumulés sur la voiture devant ; dernier plan joué en attaque, dernière réponse en défense (ce que
   * l'adversaire a pu voir). */
  pression?: number; dernierPlan?: PlanDuel; derniereReponse?: ReponseDuel;
  /** D-203 : tour d'un ordre d'arrêt du joueur (il prime sur les règles automatiques pendant ce tour). */
  ordreTour?: number;
  /** D-240 : aileron avant abîmé (accrochage), changement demandé au prochain arrêt, ailerons changés pendant la course. */
  aileronAbime?: boolean; changerAileron?: boolean; ailerons?: number;
  /** D-265 : sorties de piste dues à un pneu inadapté (nombre), et la dernière (tour, abandon ou non). */
  sorties?: number; derniereSortie?: { tour: number; abandon: boolean };
  /** D-203, lot 7 : dernier tour où le stratège a évalué une occasion pour cette voiture. */
  evaluationTour?: number;
  /** D-203, lot 2 : usure du train monté (tours équivalents) et sa vie réelle cachée (tours équivalents avant la falaise). */
  usureEq?: number; vieTrain?: number;
  /** Facteur d'usure des consignes au moment où le train a été monté (vie du train en tours-équivalents). */
  consigneTrain?: number;
  /** Audit externe (M2) : carburant consommé depuis le départ (en tours de consommation neutre). */
  carburantUtilise?: number;
  /** Audit externe (H1) : dernier tour où la réaction à la météo attend, après un arrêt choisi par le joueur. */
  pariJusqua?: number;
  /** D-267 : énergie vidée par la « Dépense » et pas encore reprise (unités) ; la reprendre en mode « Normal » coûte du temps. */
  detteEnergie?: number;
  /** D-267 : la voiture a le mode dépassement sur ce tour (à moins de MODE_DEPASSEMENT.seuilS de la voiture devant au passage de la ligne). */
  modeDepassement?: boolean;
  /** D-267 : train de DRS : la voiture devant a elle aussi le mode dépassement (il annule celui-ci en défense). */
  train?: boolean;
  /** D-267 : tentatives de dépassement faites avec le mode dépassement, et parmi elles celles annulées par le train (mesures, interface). */
  modeTentatives?: number;
  modeAnnules?: number;
  /** D-234 : la voiture déploie sa batterie sur ce tour (mode « déploiement » et réserve suffisante). */
  deploie?: boolean;
  /** D-208 : consigne d'équipe vécue par cette voiture : places cédées au coéquipier prioritaire, situations déjà tirées (une fois par
   * course), désobéissance (elle ignore alors la consigne jusqu'à l'arrivée). */
  consigne?: { cede: number; tirees: string[]; desobeit?: { tour: number; situation: SituationConsigne; place?: number } };
  /** D-213 : trains secs de la voiture (copie, usure mise à jour quand un train est démonté) et indice du train monté (-1 : neuf hors
   * dotation, pneus de pluie). */
  trains?: Train[]; trainMonte?: number;
}
/** D-208 : situations où un coéquipier doit s'effacer devant le pilote prioritaire. */
export type SituationConsigne = 'attaque' | 'ceder' | 'arret';
export interface EtatCourse {
  tour: number; tours: number; tempsS: number; ordre: string[]; voitures: Record<string, EtatVoiture>;
  /** D-278 : bilan des tours de duel joués (plan|réponse → tours, places prises), pour la mesure et le récit. */
  statsDuels?: Record<string, { n: number; passe: number }>;
  /** D-279 : dépassements en piste (hors arrêts et consignes d'équipe) et allers-retours : place reprise par la voiture dépassée dans
   * les `DUEL2.toursReprise` tours. `derniers` : dernier tour où « attaquant>défenseur » a eu lieu (une entrée par paire). */
  reprises?: { passes: number; reprises: number; derniers: Record<string, number> };
  /** 13c-1 : neutralisation en cours, neutralisations de la course, tour d'une voiture de sécurité pour débris (null : aucune). */
  neutralisation?: { type: Neutralisation['type']; toursRestants: number };
  neutralisations: Neutralisation[];
  debrisTour: number | null;
  /** 13c-2 : piste mouillée au départ ; tours où elle change. */
  departPluie?: boolean; changementsMeteo?: number[];
  /** D-203, lot 10 : averses et humidité de la piste à chaque tour (index = tour ; 0 = départ). */
  averses?: Averse[]; humidites?: number[];
  /** 13c-3 : exigence physique du circuit (1–5). */
  exigencePhysique?: number;
  /** D-203 : perte d'un passage par la voie des stands (s), pour recalculer une stratégie en course. */
  perteVoieS?: number;
  /** D-203, lot 7 : course projetée par un stratège (aucune décision imbriquée). */
  projection?: boolean;
  /** D-203, lot 2 : température de l'air pendant la course (°C), pour la mise en température des pneus. */
  temperatureC?: number;
  /** D-208 : consignes d'équipe (joueur et IA), triées par tour. */
  consignesEquipe?: ConsigneEquipe[];
}

/**
 * Audit externe (H3) — recharge de la batterie par tour : × (1 − énergie de la consigne) en conservatrice (énergie négative : elle
 * recharge plus vite), normale sinon.
 */
function recharge(p: Partant): number {
  if (p.consignes.batterie === 'deploiement') return 0; // D-234 : en déploiement continu, la batterie ne se recharge pas
  const en = CONSIGNES.batterie[p.consignes.batterie].energie;
  return PISTE.rechargeParTour * (en < 0 ? 1 - en : 1) * (1 + (p.energieMoteur ?? 0));
}

/**
 * D-304 (lot 5, piège de la batterie) — part utile d'un mode de récupération (« Récupération légère », récupération forte) : le pilote ne
 * lève le pied que pour l'énergie qu'il peut vraiment reprendre en plus de la recharge normale. Batterie pleine : 0 (aucun coût de rythme) ;
 * presque pleine : coût au prorata. Avant : +0,25 % du tour à chaque tour, même batterie pleine.
 */
export function partUtileRecuperation(reserve: number, p: Partant): number {
  const enMode = recharge(p), normale = PISTE.rechargeParTour * (1 + (p.energieMoteur ?? 0)), bonus = enMode - normale;
  if (bonus <= 0) return 1;
  const place = Math.max(0, RESSOURCES.reserveBatterie - Math.max(0, reserve));
  return Math.max(0, Math.min(1, (place - normale) / bonus));
}

/** D-267 : recharge de fin de tour, bornée à la réserve ; l'énergie reprise rembourse d'abord la dette de la Dépense. */
function rechargerBatterie(v: EtatVoiture, p: Partant): void {
  const avant = Math.max(0, v.reserve);
  v.reserve = Math.max(0, Math.min(RESSOURCES.reserveBatterie, v.reserve + recharge(p)));
  if (v.detteEnergie) v.detteEnergie = Math.max(0, v.detteEnergie - Math.max(0, v.reserve - avant));
}

/**
 * D-211 (porteur : « faut attendre comme en F1 ») — deux voitures d'une même écurie au stand au même tour : la seconde attend
 * l'immobilisation de la première, plus `margeDoubleArretS`. Ordre : celle qui arrive la première (position en piste), sauf consigne
 * d'équipe : le pilote prioritaire passe d'abord (l'autre peut refuser d'attendre, voir `obeit`). Renvoie l'attente (s) de chaque voiture.
 */
function attenteDoubleArret(e: EtatCourse, partants: Map<string, Partant>, t: number, ordre: string[], estArret: (id: string) => boolean, tirage: (cle: string) => Flux): Map<string, number> {
  const res = new Map<string, number>(), parEcurie = new Map<string, string[]>();
  for (const id of ordre) { if (!estArret(id)) continue; const ec = partants.get(id)!.ecurie ?? id; parEcurie.set(ec, [...(parEcurie.get(ec) ?? []), id]); }
  for (const [ec, ids] of parEcurie) {
    if (ids.length < 2) continue;
    let pile = ids;
    const prio = prioriteDe(e, ec, t), premier = ids[0]!;
    if (prio && ids.includes(prio) && premier !== prio && obeit(e, e.voitures[premier]!, partants.get(premier)!, 'arret', ordre.indexOf(premier) + 1, tirage)) pile = [prio, ...ids.filter((x) => x !== prio)];
    let attente = 0;
    pile.forEach((id, k) => { if (k > 0) res.set(id, attente); attente += arretEquipe(partants.get(id)!.equipe).immobilisationS + ARRETS.margeDoubleArretS; });
  }
  return res;
}

/** D-208 : pilote prioritaire d'une écurie au tour `t` (dernière consigne d'effet), ou null. */
export function prioriteDe(e: EtatCourse, ecurie: string | undefined, t: number): string | null {
  if (!ecurie || !e.consignesEquipe) return null;
  let p: string | null = null;
  for (const c of e.consignesEquipe) if (c.ecurie === ecurie && c.tour <= t) p = c.priorite;
  return p;
}

/**
 * D-208 : le coéquipier `id` obéit-il à la consigne dans cette situation ? Tirage une fois par situation et par course ; une
 * désobéissance vaut jusqu'à l'arrivée. `place` : place en jeu (victoire, podium : enjeu plus fort).
 */
function obeit(e: EtatCourse, v: EtatVoiture, p: Partant, situation: SituationConsigne, place: number, tirage: (cle: string) => Flux): boolean {
  const c = (v.consigne ??= { cede: 0, tirees: [] });
  if (c.desobeit) return false;
  if (c.tirees.includes(situation)) return true;
  c.tirees.push(situation);
  const K = CONSIGNE_EQUIPE;
  const enjeu = place === 1 ? K.enjeuVictoire : place <= EVALUATION.podium ? K.enjeuPodium : 1;
  if (tirage(`${v.id}|consigne|${situation}`).chance(Math.min(K.max, (p.pDesobeir ?? 0) * enjeu))) { c.desobeit = { tour: e.tour + 1, situation, place }; return false; }
  return true;
}

/** Perte de masse : % du tour pour un écart de masse (kg) à la masse moyenne de course, selon la sensibilité du circuit (s par % de masse). */
function effetMasse(deltaKg: number, d1MasseS: number, tempsS: number): number {
  return ((d1MasseS * (deltaKg / (VOITURE_REFERENCE.masseKg / 100))) / tempsS) * 100;
}

/** Départ : la grille, des écarts de place, puis le premier freinage (compétence « départs » et aléa). */
export function initialiserCourse(grille: string[], partants: Partant[], tours: number, tempsS: number, tirage: (cle: string) => Flux): EtatCourse {
  const voitures: Record<string, EtatVoiture> = {};
  const parId = new Map(partants.map((p) => [p.id, p]));
  grille.forEach((id, i) => {
    const p = parId.get(id)!;
    const f = tirage(`${id}|depart`);
    const depart = i * PISTE.ecartGrilleS - PISTE.departParPoint * (p.depart - PISTE.departReference) + f.normale(0, PISTE.departSigmaS)
      + (ENVOL[p.strategie.composes[0] ?? ''] ?? 0); // D-285 : envol selon le pneu de départ
    voitures[id] = { id, temps: Math.max(0, depart), tour: 0, relais: 0, tourRelais: 0, reserve: RESSOURCES.reserveBatterie, enCourse: true, depassements: 0, positionsGagnees: 0, erreursArret: 0, plan: [...p.strategie.relais], erreurs: 0, composes: [...p.strategie.composes], decisions: 0, ...(p.trains ? { trains: p.trains.map((t) => ({ ...t })) } : {}) };
  });
  const ordre = [...grille].sort((a, b) => voitures[a]!.temps - voitures[b]!.temps || grille.indexOf(a) - grille.indexOf(b));
  const fd = tirage('debris');
  const debrisTour = fd.chance(NEUTRALISATIONS.scDebris) ? 1 + Math.floor(fd.suivant() * Math.max(1, tours - 2)) : null;
  return { tour: 0, tours, tempsS, ordre, voitures, neutralisations: [], debrisTour };
}

/**
 * Données du circuit lues sur la piste : facilité de dépassement (multiplicateur de la probabilité), perte dans l'air perturbé (s par tour)
 * perte d'un passage par la voie des stands hors immobilisation (s, fiche du circuit) ; risque d'accident (neutralisations, erreurs).
 */
/** D-203, lot 10 : averse de `debut` à `fin` (tours ; fin exclue, peut dépasser l'arrivée), d'intensité 0 à 1. */
export interface Averse { debut: number; fin: number; intensite: number }

export interface CircuitPiste { /** D-208 */ consignesEquipe?: ConsigneEquipe[]; facilite: number; airPerturbe: number; perteVoieS: number; /** 13c-1 : risque d'accident (1–5). */ risque?: number; /** 13c-2 : météo. */ departPluie?: boolean; changementsMeteo?: number[]; /** lot 10 */ averses?: Averse[]; /** 13c-3 */ exigencePhysique?: number; /** lot 2 */ temperatureC?: number }

/** Temps (s) du prochain tour d'une voiture, hors effets de position ; et si elle s'arrête aux stands à la fin de ce tour. */
function tempsDuTour(e: EtatCourse, v: EtatVoiture, p: Partant, d1MasseS: number, perteVoieS: number, chance: (x: number) => boolean, facteurStand = 1): { s: number; arret: boolean; perteArretS: number } {
  const t = e.tour + 1;
  const compose = v.composes[v.relais] as Compose;
  const k = COMPOSES[compose];
  const n = v.tourRelais + 1; // tour du relais (1 = pneus neufs)
  // D-203, lot 2 : usure accumulée (tours équivalents) et vie réelle cachée du train ; mise en température selon la chaleur.
  // Audit externe (M1) : `usureEq` cumule déjà la consigne de chaque tour ; la perte se calcule sur l'usure hors consignes.
  const eq = v.usureEq ?? n - 1, vie = v.vieTrain ?? (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, usureBase(p)))) * Math.sqrt(facteurConsigneUsure(p.consignes, p.chargeCircuit));
  let pneus = k.ecart + k.usure * usureBase(p) * eq + ((k.chauffe as readonly number[])[n - 1] ?? 0) * facteurChauffe(e);
  if (eq + 1 > vie) pneus += PNEUS_COURSE.falaise * (eq + 1 - vie);
  // Carburant : masse réelle de ce tour (charge de départ, consommation), écart à la masse moyenne de course déjà dans les sensibilités.
  const charge = CARBURANT.charge[p.consignes.charge ?? 'neutre'];
  const depart = CARBURANT.masseNeutreKg * (1 + charge);
  const masse = Math.max(0, depart * (1 - (t - 0.5) / e.tours));
  let carburant = effetMasse(masse - CONDITIONS_COURSE.carburantMoyenKg, d1MasseS, e.tempsS);
  // Audit externe (M2) : consommation réelle des tours déjà faits, puis la consigne en cours jusqu'à l'arrivée (avant : la consigne du
  // moment comptait pour toute la course, et changer de consigne effaçait la dette).
  const consoTour = CONSIGNES.carburant[p.consignes.carburant].conso;
  const conso = (v.carburantUtilise ?? (t - 1) * consoTour) + (e.tours - t + 1) * consoTour;
  const manque = Math.max(0, conso - e.tours * (1 + RESSOURCES.margeCarburant + charge));
  // D-203, lot 6 : l'économie forcée se paie dans le dernier tiers de la course (on a roulé plus vite avant).
  if (t > e.tours * (1 - RESSOURCES.partFinEconomie)) carburant += (manque * RESSOURCES.economieParTourManquant) / (e.tours * RESSOURCES.partFinEconomie);
  // Audit externe (H3) : batterie « conservatrice » = on lève un peu le pied pour recharger (rythme de la consigne) ; « agressive » se paie
  // par la réserve dépensée aux dépassements (bonus de dépassement et de défense), pas par le rythme.
  // D-234 : déploiement continu tant que la réserve couvre la dépense du tour ; récupération : on lève le pied pour recharger.
  const mb = p.consignes.batterie, kb = CONSIGNES.batterie[mb];
  v.deploie = mb === 'deploiement' && v.reserve >= kb.energie;
  let rythmeBatterie = mb === 'conservatrice' || mb === 'recuperation' ? kb.rythme * partUtileRecuperation(v.reserve, p) : v.deploie ? kb.rythme : 0;
  // D-267 : reprendre l'énergie vidée par la Dépense coûte du temps, quel que soit le mode (dette d'énergie, RESSOURCES.coutDettePct).
  if (mb !== 'deploiement' && (v.detteEnergie ?? 0) > 0)
    rythmeBatterie += RESSOURCES.coutDettePct * Math.min(v.detteEnergie!, recharge(p), Math.max(0, RESSOURCES.reserveBatterie - v.reserve));
  const rythme = CONSIGNES.conduite[p.consignes.conduite].rythme + CONSIGNES.pneus[p.consignes.pneus].rythme + CONSIGNES.carburant[p.consignes.carburant].rythme + rythmeBatterie;
  // D-203, lot 10 : humidité de la piste à ce tour ; ralentissement commun, compétence pluie (écart à l'état du départ), pneus.
  const h = humidite(e, t);
  const meteo = METEO.lentPluiePct * h + (p.ecartMeteo ?? 0) * (h - (e.departPluie ? 1 : 0)) + penaliteHumidite(compose, h);
  const degats = v.aileronAbime ? DEGATS.perteAileronPct : 0;
  let s = e.tempsS * (1 + (p.base + pneus + carburant + rythme + meteo + fatigue(e, p, t) + degats) / 100);
  const arret = v.relais < v.plan.length - 1 && n >= v.plan[v.relais]!;
  let perteArretS = 0;
  if (arret) {
    const { immobilisationS, pErreur } = arretEquipe(p.equipe);
    perteArretS = perteVoieS * facteurStand + immobilisationS;
    if (chance(pErreur)) { perteArretS += ARRETS.perteErreurS; v.erreursArret++; }
    // D-240 : changement du nez pendant l'arrêt (demandé, ou décidé par le stratège hors mode manuel), s'il reste une réserve.
    if (v.aileronAbime && (v.changerAileron || !p.manuel) && (v.ailerons ?? 0) < (p.reservesAileron ?? 0)) {
      perteArretS += DEGATS.changementAileronS; v.aileronAbime = false; v.changerAileron = false; v.ailerons = (v.ailerons ?? 0) + 1;
    }
    s += perteArretS;
  }
  return { s, arret, perteArretS };
}

/**
 * Un tour pour toutes les voitures : temps propres, puis résolution dans l'ordre de la piste (de la tête à la queue) : une voiture qui
 * rattrape celle de devant tente de la dépasser (au plus une fois par tour) ; ratée, elle reste derrière, à l'écart minimal ; une voiture
 * qui s'arrête aux stands se fait doubler sans combat. Air perturbé et aspiration selon l'écart du tour précédent.
 */
export function avancerTour(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, d1MasseS: number, tirage: (cle: string) => Flux): void {
  consignesDuelIA(e, partants, e.tour + 1, tirage);
  appliquerOrdres(e, partants, e.tour + 1);
  risqueEnCourse(e, partants, e.tour + 1, tirage);
  if (e.neutralisation) { tourNeutralise(e, partants, circuit, d1MasseS, tirage); return; }
  const t = e.tour + 1;
  const prevOrdre = e.ordre.filter((id) => e.voitures[id]!.enCourse);
  const ecartDevant = new Map<string, number>();
  prevOrdre.forEach((id, i) => { if (i > 0) ecartDevant.set(id, e.voitures[id]!.temps - e.voitures[prevOrdre[i - 1]!]!.temps); });
  decisionsStrategie(e, partants, t, prevOrdre, ecartDevant, tirage, circuit, d1MasseS);
  // D-252 : duel (tours de suite près de la voiture devant).
  for (const id of prevOrdre) { const x = e.voitures[id]!; x.duelTours = (ecartDevant.get(id) ?? Infinity) < DUEL.ecartS ? (x.duelTours ?? 0) + 1 : 0; }
  // D-260 (A3) : voitures au contact (à moins de DUEL.ecartS de la voiture devant ou derrière).
  const contact = new Set<string>();
  prevOrdre.forEach((id, i) => { if ((ecartDevant.get(id) ?? Infinity) < DUEL.ecartS) { contact.add(id); if (i > 0) contact.add(prevOrdre[i - 1]!); } });
  // D-267 : mode dépassement automatique (comme le DRS) : à moins de MODE_DEPASSEMENT.seuilS de la voiture devant au passage de la ligne.
  // Train : la voiture devant l'a aussi.
  prevOrdre.forEach((id, i) => {
    const x = e.voitures[id]!;
    x.modeDepassement = (ecartDevant.get(id) ?? Infinity) < MODE_DEPASSEMENT.seuilS;
    x.train = x.modeDepassement && i > 0 && (ecartDevant.get(prevOrdre[i - 1]!) ?? Infinity) < MODE_DEPASSEMENT.seuilS;
  });
  const propre = new Map<string, { fin: number; arret: boolean; tourS: number }>();
  for (const id of prevOrdre) {
    const v = e.voitures[id]!, p = partants.get(id)!;
    reagirMeteo(e, v, p, t, tirage);
    const f = tirage(`${id}|t${t}`);
    const { s, arret } = tempsDuTour(e, v, p, d1MasseS, circuit.perteVoieS, (x) => f.chance(x));
    let tourS = s + e.tempsS * (f.normale(0, PISTE.aleaTourPct) / 100);
    // 13c-1 : petite erreur (sortie large, blocage de roue).
    // 13c-3 : la fatigue et la pression de fin de course (podium, voiture juste derrière) rendent les erreurs plus probables.
    // D-203, lot 6 : la conduite du tour (consigne en cours) règle le risque de petite erreur.
    // Audit externe (M3) : la pluie multiplie les erreurs selon l'humidité du tour (avant : seulement si la course partait sous la pluie).
    let pErr = (p.pErreur ?? 0) * CONSIGNES.conduite[p.consignes.conduite].incident * (1 + (NEUTRALISATIONS.erreurPluie - 1) * humidite(e, t));
    const H = HUMAIN_COURSE, fMax = H.fatigueParPoint * (H.exigenceMax - H.exigenceNeutre) * H.conditionMax;
    pErr *= 1 + H.erreurFatigue * (fatigue(e, p, t) / fMax);
    const rang = prevOrdre.indexOf(id), derriere = prevOrdre[rang + 1];
    if (t > e.tours * (1 - H.finPression) && rang < H.podium && derriere && e.voitures[derriere]!.temps - v.temps < H.ecartPressionS)
      pErr *= Math.max(H.pressionMin, 1 + H.pressionParPoint * (H.sangFroidReference - (p.sangFroid ?? H.sangFroidReference))) * (p.calmeIngenieur ?? 1); // D-338 : l'ingénieur calme son pilote.
    if (!arret && pErr && f.chance(pErr)) { tourS += NEUTRALISATIONS.erreurPerteMinS + f.suivant() * (NEUTRALISATIONS.erreurPerteMaxS - NEUTRALISATIONS.erreurPerteMinS); v.erreurs++; }
    // D-265 : sortie de piste avec un pneu inadapté à l'humidité (slicks sur piste mouillée, intermédiaires sur piste détrempée). Flux
    // propre (`sortie`) pour ne pas décaler les autres tirages ; aucune sortie dans une course projetée (estimations du stratège).
    const pSortie = e.projection || arret ? 0 : probaSortie(v.composes[v.relais] as Compose, humidite(e, t), p.pluiePilote, CONSIGNES.conduite[p.consignes.conduite].incident);
    if (pSortie > 0) {
      const fs = tirage(`${id}|sortie${t}`);
      if (fs.chance(pSortie)) {
        const abandon = fs.chance(SORTIE_PNEUS.partAccident);
        v.sorties = (v.sorties ?? 0) + 1; v.derniereSortie = { tour: t, abandon };
        if (abandon) { if (p.abandonTour === null || p.abandonTour > t) { p.abandonTour = t; p.abandonCause = 'incident'; } }
        else tourS += SORTIE_PNEUS.perteMinS + fs.suivant() * (SORTIE_PNEUS.perteMaxS - SORTIE_PNEUS.perteMinS);
      }
    }
    // Air perturbé : derrière une voiture à moins de `seuilAirS`, perte proportionnelle à la dépendance du circuit à l'appui.
    if ((ecartDevant.get(id) ?? Infinity) < PISTE.seuilAirS) tourS += circuit.airPerturbe;
    propre.set(id, { fin: v.temps + tourS, arret, tourS });
  }
  // D-211 : double arrêt : la seconde voiture d'une écurie attend que la première ait fini au stand.
  for (const [id, w] of attenteDoubleArret(e, partants, t, prevOrdre, (x) => propre.get(x)!.arret, tirage)) { const x = propre.get(id)!; x.fin += w; x.tourS += w; }
  const nouvel: string[] = [];
  for (const id of prevOrdre) {
    const v = e.voitures[id]!, p = partants.get(id)!;
    let fin = propre.get(id)!.fin;
    if (nouvel.length) {
      const devant = nouvel[nouvel.length - 1]!;
      const finDevant = e.voitures[devant]!.temps; // déjà mis à jour
      const devantAuxStands = propre.get(devant)!.arret;
      // D-208 : consigne d'équipe entre ces deux voitures (même écurie) ?
      const pd = partants.get(devant)!, memeEcurie = !!p.ecurie && pd.ecurie === p.ecurie, prio = memeEcurie ? prioriteDe(e, p.ecurie, t) : null;
      const cede = prio === id && !devantAuxStands && !propre.get(id)!.arret && (ecartDevant.get(id) ?? Infinity) < CONSIGNE_EQUIPE.ecartCederS
        && propre.get(id)!.tourS < propre.get(devant)!.tourS && obeit(e, e.voitures[devant]!, pd, 'ceder', nouvel.length, tirage);
      if (cede) {
        // Le coéquipier s'efface (il lève le pied) : le prioritaire passe devant, sans traverser la voiture encore devant.
        const k = nouvel[nouvel.length - 2];
        if (k && fin < e.voitures[k]!.temps + PISTE.ecartMinS) fin = e.voitures[k]!.temps + PISTE.ecartMinS;
        const dv = e.voitures[devant]!;
        dv.temps = Math.max(dv.temps + CONSIGNE_EQUIPE.perteCederS, fin + PISTE.ecartMinS);
        dv.consigne!.cede++;
        nouvel.splice(nouvel.length - 1, 0, id);
        v.temps = fin;
      } else if (fin < finDevant + PISTE.ecartMinS) {
        // Collée derrière (à moins de l'écart minimal) : elle tente sa chance, même sans être plus rapide sur ce tour ; la réussite
        // dépend alors surtout du talent, de l'aspiration et de la batterie (avance négative ou nulle).
        // D-208 : sauf si la voiture devant est le coéquipier prioritaire (elle n'attaque pas, sauf désobéissance).
        const respecte = prio === devant && obeit(e, v, p, 'attaque', nouvel.length, tirage);
        // D-234 : agressivité « basse » : il n'attaque que s'il est plus rapide sur ce tour.
        const prudent = TACTIQUES.attaque[p.consignes.attaque ?? 'moyenne'].plusRapideSeulement;
        const veutPasser = respecte ? false : PISTE.tenterCollee && !prudent ? true : fin < finDevant;
        let passe = false;
        if (veutPasser && devantAuxStands) passe = true;
        else if (veutPasser && !propre.get(id)!.arret && DUEL2.actif > 0 && enDuelDe(v) && finDevant - fin < DUEL2.avanceNetteS) {
          // D-278 : duel en face-à-face (plan contre réponse, à l'aveugle), sauf voiture nettement plus rapide (tirage simple, ci-dessous).
          const r = resoudreDuel(e, v, p, devant, partants.get(devant)!, finDevant - fin, circuit, t, tirage);
          passe = r.passe; fin += r.perteS;
        } else if (veutPasser && !propre.get(id)!.arret) {
          const pd = partants.get(devant)!;
          const avance = finDevant - fin; // secondes gagnées sur ce tour
          // 2e banc (nuit du 30/11) : l'assistance aux duels seule gagnait sans contrepartie (12,73 contre 13,17) : elle est active par
          // défaut pour toutes les voitures (absente = oui) ; la couper garde la batterie pour le déploiement.
          const duel = (x: Partant) => x.consignes.batterie === 'agressive' || x.consignes.duel !== false;
          // D-252 : en duel, la batterie et les tactiques décident vraiment (bonus plus forts, batterie plus chère).
          const enDuel = enDuelDe(v);
          const cout = enDuel ? DUEL.coutBatterie : 1, bonusBat = enDuel ? DUEL.bonusBatterie : PISTE.bonusBatterie;
          const batterie = duel(p) && v.reserve >= cout ? bonusBat : 0;
          const defenseBatterie = duel(pd) && e.voitures[devant]!.reserve >= cout ? bonusBat : 0;
          // D-267 : mode dépassement (remplace l'aspiration) : réduit de moitié si la batterie, après la dépense du duel, ne le couvre pas ;
          // train : celui de la voiture devant (si elle l'a) l'annule, sans descendre sous zéro.
          const vd = e.voitures[devant]!;
          const modeDe = (x: EtatVoiture, deja: number) => !x.modeDepassement ? 0 : MODE_DEPASSEMENT.bonus * (x.reserve - deja >= MODE_DEPASSEMENT.cout ? 1 : MODE_DEPASSEMENT.partVide);
          const modeAtt = modeDe(v, batterie ? cout : 0), modeDef = v.modeDepassement ? modeDe(vd, defenseBatterie ? cout : 0) : 0;
          const mode = Math.max(0, modeAtt - modeDef);
          const agressif = p.consignes.conduite === 'agressive' ? PISTE.bonusAgressif : 0;
          // D-234 : tactiques : agressivité en dépassement de l'attaquant, approche défensive de la voiture devant.
          const ta0 = TACTIQUES.attaque[p.consignes.attaque ?? 'moyenne'], td0 = TACTIQUES.defense[pd.consignes.defense ?? 'neutre'];
          const ta = enDuel && ta0.bonus > 0 ? { ...ta0, bonus: DUEL.bonusAttaque } : ta0;
          const td = enDuel && td0.bonus > 0 ? { ...td0, bonus: DUEL.bonusDefense } : td0;
          // La facilité du circuit multiplie toute la probabilité (Monaco ≪ Monza, même pour un très bon dépasseur).
          const proba = Math.max(0, Math.min(PISTE.probaMax, circuit.facilite * (PISTE.probaBase + PISTE.probaParSeconde * avance
            + PISTE.parPointCompetence * (p.depassement - pd.defense) + mode + batterie - defenseBatterie + agressif + ta.bonus - td.bonus)));
          const f = tirage(`${id}|d${t}`);
          passe = f.chance(proba);
          if (batterie) v.reserve -= cout;
          if (defenseBatterie) vd.reserve -= cout;
          if (modeAtt) { v.reserve = Math.max(0, v.reserve - MODE_DEPASSEMENT.cout); v.modeTentatives = (v.modeTentatives ?? 0) + 1; }
          if (modeDef) { vd.reserve = Math.max(0, vd.reserve - MODE_DEPASSEMENT.cout); v.modeAnnules = (v.modeAnnules ?? 0) + 1; }
          if (passe) { v.depassements++; } else {
            if (f.chance(Math.min(1, DEGATS.accrochageBase + (agressif ? PISTE.accrochage : 0) + ta.accrochage))) {
              fin += PISTE.perteAccrochageS;
              // D-240 : l'accrochage peut abîmer l'aileron avant de l'attaquant.
              if (f.chance(DEGATS.aileronSurAccrochage)) v.aileronAbime = true;
            }
            // D-234 : défendre coûte : le défenseur perd du temps et use ses pneus à chaque attaque repoussée.
            if (td.perteS > 0) { e.voitures[devant]!.temps += td.perteS; e.voitures[devant]!.usureEq = (e.voitures[devant]!.usureEq ?? 0) + td.usure; }
          }
        }
        if (passe && !devantAuxStands) noterDepassement(e, id, devant, t);
        if (passe) {
          // Passe la voiture devant, puis celles, juste devant, qui sont aussi dans la voie des stands et en ressortent derrière elle
          // (avant : une voiture restait bloquée derrière une autre qui s'arrêtait, et perdait tout un arrêt sans s'arrêter).
          let pos = nouvel.length - 1;
          while (pos > 0 && propre.get(nouvel[pos - 1]!)!.arret && fin < e.voitures[nouvel[pos - 1]!]!.temps) pos--;
          nouvel.splice(pos, 0, id);
          // Ne pas traverser la voiture encore devant.
          const k = nouvel[pos - 1];
          if (k && fin < e.voitures[k]!.temps + PISTE.ecartMinS) fin = e.voitures[k]!.temps + PISTE.ecartMinS;
          // La voiture dépassée reste au moins à l'écart minimal derrière.
          if (e.voitures[devant]!.temps < fin + PISTE.ecartMinS) e.voitures[devant]!.temps = fin + PISTE.ecartMinS;
          v.temps = fin;
        } else {
          v.temps = Math.max(fin, finDevant + PISTE.ecartMinS);
          nouvel.push(id);
        }
      } else { v.temps = fin; nouvel.push(id); }
    } else { v.temps = fin; nouvel.push(id); }
    // Relais et batterie.
    if (propre.get(id)!.arret) {
      v.relais++; v.tourRelais = 0; v.dernierArret = t; adapterPneuArret(e, v, p, t); nouveauTrain(v, p, tirage);
      const k = prevOrdre.indexOf(id);
      if (k > 0) { v.devantAuArret = prevOrdre[k - 1]; v.ecartAuArret = ecartDevant.get(id); } else delete v.devantAuArret;
      if (prevOrdre[k + 1]) v.derriereAuArret = prevOrdre[k + 1]; else delete v.derriereAuArret;
    } else {
      v.tourRelais++;
      // Pneus de pluie ou intermédiaires sur piste trop sèche : ils surchauffent et s'usent beaucoup plus vite (lot 10).
      const c = v.composes[v.relais] as string, hh = humidite(e, t);
      const mauvais = hh < (METEO_PISTE.seuilSecPourUsure[c] ?? -1) ? (METEO_PISTE.usureMauvais[c] ?? 1) : 1;
      v.usureEq = (v.usureEq ?? 0) + mauvais * facteurConsigneUsure(p.consignes, p.chargeCircuit) * (1 + ((ecartDevant.get(id) ?? Infinity) < PISTE.seuilAirS ? PNEUS_VARIABLES.suiviUsure : 0));
    }
    if (v.deploie) { v.reserve -= CONSIGNES.batterie.deploiement.energie; v.detteEnergie = (v.detteEnergie ?? 0) + CONSIGNES.batterie.deploiement.energie; }
    // D-260 (A3) : l'assistance en duel active consomme la réserve tant qu'une voiture est au contact (devant ou derrière).
    if ((p.consignes.batterie === 'agressive' || p.consignes.duel !== false) && contact.has(id)) v.reserve -= MURET.veilleDuel;
    rechargerBatterie(v, p);
    v.carburantUtilise = (v.carburantUtilise ?? 0) + CONSIGNES.carburant[p.consignes.carburant].conso;
    v.tour = t;
    if (p.abandonTour !== null && t >= p.abandonTour) v.enCourse = false;
  }
  e.tour = t;
  e.ordre = [...nouvel.filter((id) => e.voitures[id]!.enCourse), ...e.ordre.filter((id) => !e.voitures[id]!.enCourse)];
  declencherNeutralisation(e, partants, circuit, t, tirage);
}

/** D-252 : la voiture est en duel avec celle de devant (assez de tours de suite à moins de `DUEL.ecartS`). */
/** D-279 : compte un dépassement en piste et, s'il reprend une place perdue il y a peu, un aller-retour. */
function noterDepassement(e: EtatCourse, attaquant: string, defenseur: string, t: number): void {
  if (e.projection) return; // course imaginée par le stratège : elle partage le relevé de la vraie course
  const r = (e.reprises ??= { passes: 0, reprises: 0, derniers: {} });
  r.passes++;
  const avant = r.derniers[`${defenseur}>${attaquant}`];
  if (avant !== undefined && t - avant <= DUEL2.toursReprise) r.reprises++;
  r.derniers[`${attaquant}>${defenseur}`] = t;
}
export function enDuelDe(v: EtatVoiture): boolean { return (v.duelTours ?? 0) >= DUEL.toursMin; }

/* ===================================================================== D-278 : duels en face-à-face */

const PLANS_ATTAQUE: PlanDuel[] = ['freinage', 'croisement', 'pression', 'tout_donner'];
const REPONSES: ReponseDuel[] = ['couvrir', 'sortie', 'rythme', 'batterie'];

/** Effet d'un plan contre une réponse (points de probabilité, avant la facilité du circuit). */
export function effetFaceAFace(plan: PlanDuel, rep: ReponseDuel): number {
  const x = (DUEL2.face as Record<string, Record<ReponseDuel, number>>)[plan]?.[rep] ?? 0;
  return x > 0 ? x * DUEL2.bonusGagnant : x * DUEL2.malusPerdant;
}

/** La voiture peut-elle dépenser de la batterie en duel ? (assistance en duel, et réserve suffisante) */
const batteriePermise = (p: Partant, v: EtatVoiture, cout: number) => (p.consignes.batterie === 'agressive' || p.consignes.duel !== false) && v.reserve >= cout;

function tirerPoids<T extends string>(f: Flux, poids: Record<T, number>): T {
  const cles = Object.keys(poids) as T[];
  const total = cles.reduce((a, k) => a + Math.max(0, poids[k]), 0);
  let x = f.suivant() * total;
  for (const k of cles) { x -= Math.max(0, poids[k]); if (x < 0) return k; }
  return cles[cles.length - 1]!;
}

/**
 * D-280 / D-323 : choix du panneau de duel en vigueur au tour `t` pour ce rôle. Un choix donné pour ce tour l'emporte (le dernier ordre) ;
 * sinon, le dernier choix gardé (`garder`) contre cet `adversaire`, s'il a été donné pendant le duel en cours : le compteur de tours de
 * duel de l'attaquant (`duelToursAttaquant`) n'a pas été remis à zéro depuis (il vaut alors au moins les tours écoulés + 1). « auto »
 * rend la main au pilote. Fonction pure (aussi lue par l'écran pour montrer le choix gardé).
 */
export function choixDuelEnVigueur<R extends 'plan' | 'reponse'>(ordres: readonly OrdreCourse[] | undefined, pilote: string | undefined, role: R, t: number,
  adversaire: string, duelToursAttaquant: number): NonNullable<OrdreCourse['duelTour']>[R] | undefined {
  let exact: NonNullable<OrdreCourse['duelTour']>[R] | undefined, garde: OrdreCourse | undefined;
  for (const o of ordres ?? []) {
    const d = o.duelTour;
    if (!d || d[role] === undefined || (pilote !== undefined && o.pilote !== pilote)) continue;
    if (o.tour === t) exact = d[role];
    if (d.garder && o.tour <= t && (!garde || o.tour >= garde.tour)) garde = o;
  }
  if (exact !== undefined) return exact;
  if (garde && garde.duelTour!.adversaire === adversaire && duelToursAttaquant >= t - garde.tour + 1) return garde.duelTour![role];
  return undefined;
}

/** Plan de l'attaquant : celui du joueur s'il l'a fixé, sinon le choix du pilote et du muret (même règle pour tous). */
function choisirPlan(v: EtatVoiture, p: Partant, vd: EtatVoiture, t: number, tirage: (cle: string) => Flux): PlanDuel {
  const possible = (x: PlanDuel) => x !== 'tout_donner' || batteriePermise(p, v, DUEL2.coutToutDonner);
  // D-280 / D-323 : un choix du panneau de duel (ce tour, ou gardé pour ce duel) passe avant la consigne permanente.
  const choix = choixDuelEnVigueur(p.ordres, undefined, 'plan', t, vd.id, v.duelTours ?? 0) ?? p.consignes.planDuel;
  if (choix && choix !== 'auto' && possible(choix)) return choix;
  const f = tirage(`${v.id}|P${t}`);
  // D-281 : habitude : le pilote rejoue souvent son dernier plan (s'il est encore possible ; « pression » pleine ne se rejoue pas).
  if (v.dernierPlan && possible(v.dernierPlan) && !(v.dernierPlan === 'pression' && (v.pression ?? 0) >= DUEL2.pressionMax) && f.chance(DUEL2.habitude)) return v.dernierPlan;
  // Lecture : le muret a vu la dernière réponse de l'adversaire et joue le plan qui la bat le mieux.
  if (vd.derniereReponse && f.chance((p.reactionMuret ?? 0) * DUEL2.partLecture)) {
    const rep = vd.derniereReponse;
    return PLANS_ATTAQUE.filter((x) => x !== 'pression' && possible(x)).sort((a, b) => effetFaceAFace(b, rep) - effetFaceAFace(a, rep))[0]!;
  }
  const r = (((p.risque ?? NOTE_DEFAUT) - NOTE_DEFAUT) / NOTE_DEFAUT) * DUEL2.styleRisque;
  const att = p.consignes.attaque ?? 'moyenne';
  const k = DUEL2.poidsTactique;
  const pleine = (v.pression ?? 0) >= DUEL2.pressionMax;
  return tirerPoids<PlanDuel>(f, {
    freinage: (1 + r) * (att === 'forte' ? k : 1),
    croisement: 1,
    pression: pleine ? 0 : (1 - r) * (att === 'basse' ? k : att === 'forte' ? 1 / k : 1),
    tout_donner: possible('tout_donner') ? (1 + r) * (att === 'forte' ? k : 1) : 0,
  });
}

/** Réponse du défenseur : celle du joueur s'il l'a fixée, sinon le choix du pilote et du muret. */
function choisirReponse(vd: EtatVoiture, pd: Partant, v: EtatVoiture, cle: string, tirage: (cle: string) => Flux, finDeCourse: boolean, t: number): ReponseDuel {
  const possible = (x: ReponseDuel) => x !== 'batterie' || batteriePermise(pd, vd, DUEL2.coutDefenseBatterie);
  const choix = choixDuelEnVigueur(pd.ordres, undefined, 'reponse', t, v.id, v.duelTours ?? 0) ?? pd.consignes.reponseDuel;
  if (choix && choix !== 'auto' && possible(choix)) return choix;
  const f = tirage(cle);
  // D-281 : habitude (voir choisirPlan).
  if (vd.derniereReponse && possible(vd.derniereReponse) && f.chance(DUEL2.habitude)) return vd.derniereReponse;
  if (v.dernierPlan && v.dernierPlan !== 'pression' && f.chance((pd.reactionMuret ?? 0) * DUEL2.partLecture)) {
    const plan = v.dernierPlan;
    return REPONSES.filter(possible).sort((a, b) => effetFaceAFace(plan, a) - effetFaceAFace(plan, b))[0]!;
  }
  const r = (((pd.risque ?? NOTE_DEFAUT) - NOTE_DEFAUT) / NOTE_DEFAUT) * DUEL2.styleRisque;
  const def = pd.consignes.defense ?? 'neutre';
  const k = DUEL2.poidsTactique;
  return tirerPoids<ReponseDuel>(f, {
    couvrir: (1 + r) * (def === 'toujours' || finDeCourse ? k : 1),
    sortie: 1 * (def === 'toujours' ? k : 1),
    rythme: (1 - r) * (def === 'rythme' ? k : def === 'toujours' ? 1 / k : 1),
    batterie: possible('batterie') && batteriePermise(PARTANT_NEUTRE, v, DUEL2.coutToutDonner) ? 1 : 0,
  });
}
/** Pour savoir si l'attaquant a encore de quoi « tout donner » (ce que voit le défenseur : sa réserve). */
const PARTANT_NEUTRE = { consignes: { duel: true } } as unknown as Partant;

/**
 * D-278 : un tour de duel. Le plan et la réponse sont choisis sans voir le choix de l'autre ; « pression » ne tente rien mais accumule des
 * crans (faute possible du défenseur selon son sang-froid, bonus pour la prochaine attaque) ; au-delà de la durée maximale, l'attaquant
 * décroche. Renvoie la réussite et le temps perdu par l'attaquant.
 */
function resoudreDuel(e: EtatCourse, v: EtatVoiture, p: Partant, devant: string, pd: Partant, avance: number, circuit: CircuitPiste, t: number, tirage: (cle: string) => Flux): { passe: boolean; perteS: number } {
  const vd = e.voitures[devant]!;
  if ((v.duelTours ?? 0) > DUEL.toursMin + DUEL2.toursMax) { v.duelTours = 0; v.pression = 0; return { passe: false, perteS: DUEL2.decrocheS }; }
  const plan = choisirPlan(v, p, vd, t, tirage);
  const rep = choisirReponse(vd, pd, v, `${devant}|R${t}|${v.id}`, tirage, e.tours - t + 1 <= e.tours * DUEL.partDefense, t);
  v.dernierPlan = plan; vd.derniereReponse = rep;
  if (rep === 'couvrir') vd.temps += DUEL2.perteCouvrirS;
  else if (rep === 'sortie') vd.temps += DUEL2.perteSortieS;
  else if (rep === 'batterie') vd.reserve -= DUEL2.coutDefenseBatterie;
  const f = tirage(`${v.id}|d${t}`);
  // Les courses projetées (stratège) partagent ces relevés avec la vraie course (copie légère) : elles n'y écrivent rien.
  const noter = (passe: boolean) => { if (e.projection) return; const st = (e.statsDuels ??= {}); const x = (st[`${plan}|${rep}`] ??= { n: 0, passe: 0 }); x.n++; if (passe) x.passe++; };
  if (plan === 'pression') {
    v.pression = Math.min(DUEL2.pressionMax, (v.pression ?? 0) + 1);
    const faute = DUEL2.erreurParCran * v.pression * Math.max(0, 1 + DUEL2.erreurSangFroid * (NOTE_DEFAUT - (pd.sangFroid ?? NOTE_DEFAUT)));
    // La faute n'offre la place que si le circuit permet d'en profiter (facilité du circuit, comme une attaque).
    const passe = f.chance(Math.min(1, circuit.facilite * faute));
    if (passe) { vd.temps += DUEL2.perteErreurS; v.pression = 0; v.depassements++; }
    noter(passe);
    return { passe, perteS: 0 };
  }
  // Mode dépassement (D-267), comme hors duel : réduit si la batterie ne le couvre plus ; annulé par celui de la voiture devant (train).
  const coutAtt = plan === 'tout_donner' ? DUEL2.coutToutDonner : 0;
  const modeDe = (x: EtatVoiture, deja: number) => !x.modeDepassement ? 0 : MODE_DEPASSEMENT.bonus * (x.reserve - deja >= MODE_DEPASSEMENT.cout ? 1 : MODE_DEPASSEMENT.partVide);
  const modeAtt = modeDe(v, coutAtt), modeDef = v.modeDepassement ? modeDe(vd, 0) : 0;
  const mode = Math.max(0, modeAtt - modeDef);
  const toutDonner = plan === 'tout_donner' ? DUEL2.bonusToutDonner * (rep === 'batterie' ? 1 - DUEL2.annuleBatterie : 1) : 0;
  const agressif = p.consignes.conduite === 'agressive' ? PISTE.bonusAgressif : 0;
  const proba = Math.max(0, Math.min(PISTE.probaMax, circuit.facilite * (PISTE.probaBase + PISTE.probaParSeconde * avance
    + PISTE.parPointCompetence * (p.depassement - pd.defense) + mode + effetFaceAFace(plan, rep) + DUEL2.parCranPression * (v.pression ?? 0) + toutDonner + agressif)));
  v.pression = 0;
  if (coutAtt) v.reserve -= coutAtt;
  if (modeAtt) { v.reserve = Math.max(0, v.reserve - MODE_DEPASSEMENT.cout); v.modeTentatives = (v.modeTentatives ?? 0) + 1; }
  if (modeDef) { vd.reserve = Math.max(0, vd.reserve - MODE_DEPASSEMENT.cout); v.modeAnnules = (v.modeAnnules ?? 0) + 1; }
  const passe = f.chance(proba);
  let perteS = 0;
  if (passe) v.depassements++;
  else if (f.chance(Math.min(1, DEGATS.accrochageBase + (agressif ? PISTE.accrochage : 0) + (plan === 'freinage' && rep === 'couvrir' ? DUEL2.accrochageFreinageCouvert : 0)))) {
    perteS = PISTE.perteAccrochageS;
    if (f.chance(DEGATS.aileronSurAccrochage)) v.aileronAbime = true;
  }
  noter(passe);
  return { passe, perteS };
}

/**
 * D-252 — consignes de lutte des voitures dont l'équipe décide seule (IA, et joueur qui délègue : ni manuel ni assisté), aux mêmes
 * règles que le joueur : attaque forte en duel, batterie gardée pour les luttes et rechargée en douceur ailleurs, défense « toujours »
 * en fin de course quand une voiture est juste derrière. Écarts du tour précédent (ce que voit le muret).
 */
function consignesDuelIA(e: EtatCourse, partants: Map<string, Partant>, t: number, tirage: (cle: string) => Flux): void {
  if (e.neutralisation) return;
  const ordre = e.ordre.filter((id) => e.voitures[id]!.enCourse);
  // Premier tour : consignes de lutte remises à leur valeur de départ (l'IA part toujours ainsi) : une course rejouée avec les mêmes
  // partants donne la même course (déterminisme), même si une course précédente avait changé leurs consignes.
  if (t <= 1) {
    for (const id of ordre) {
      const p = partants.get(id);
      if (!p || p.manuel || p.planSimple || p.ordres?.some((o) => o.tour <= 1)) continue;
      const { attaque: _a, defense: _d, duel: _u, ...reste } = p.consignes;
      p.consignes = { ...reste, batterie: reste.batterie === 'conservatrice' || (p.batterieIA && reste.batterie === 'deploiement') ? 'neutre' : reste.batterie };
      delete p.batterieIA;
    }
    return;
  }
  ordre.forEach((id, i) => {
    const p = partants.get(id), v = e.voitures[id]!;
    // Mode manuel : le joueur décide de tout. Sinon (D-260, correction du 03/12) : le muret ne touche pas aux consignes que le joueur a
    // fixées lui-même par un ordre, mais continue de gérer les autres (avant : un seul ordre, ou le mode assisté, coupait toute la gestion
    // automatique de la lutte, attaque forte et défense comprises, et pénalisait le joueur sans qu'il le sache).
    // D-262 : course simulée de l'écurie du joueur (plan simple) : pas de gestion de la lutte non plus.
    if (!p || p.manuel || p.planSimple) return;
    const fixes = new Set<string>();
    let derniereBatterie: string | undefined;
    for (const o of [...(p.ordres ?? [])].sort((a, b) => a.tour - b.tour)) {
      if (o.tour > t || !o.consignes) continue;
      for (const k of Object.keys(o.consignes)) fixes.add(k);
      if (o.consignes.batterie !== undefined) derniereBatterie = o.consignes.batterie;
    }
    // D-286 : un ordre « Normal » rend la batterie au muret (recharge quand elle est basse, Dépense des derniers tours) ; avant, le moindre
    // ordre de batterie coupait cette gestion jusqu'à l'arrivée, et bien placer la Dépense ne rapportait rien.
    if (derniereBatterie === 'neutre') fixes.delete('batterie');
    // D-260 (A2) : le muret ne réagit pas à chaque tour ; sans réaction, il garde les consignes du tour précédent (un tour de retard).
    if (p.reactionMuret !== undefined && !e.projection && !tirage(`${id}|m${t}`).chance(p.reactionMuret)) return;
    const gapAv = i > 0 ? v.temps - e.voitures[ordre[i - 1]!]!.temps : Infinity;
    const gapAr = i < ordre.length - 1 ? e.voitures[ordre[i + 1]!]!.temps - v.temps : Infinity;
    const lutte = gapAv < DUEL.ecartLutteS || gapAr < DUEL.ecartS;
    const c = p.consignes;
    // D-267 : fin de course : l'énergie restante ne sert plus à rien après l'arrivée : hors lutte, le muret la dépense dans les derniers tours
    // qu'elle couvre (le joueur peut faire de même avec « Dépense »).
    const eDep = CONSIGNES.batterie.deploiement.energie, finDepense = !lutte && v.reserve >= eDep && e.tours - t + 1 <= Math.floor(v.reserve / eDep);
    const batterie = c.batterie === 'neutre' || c.batterie === 'conservatrice' ? (finDepense ? 'deploiement' : !lutte && v.reserve < DUEL.reserveRecharge ? 'conservatrice' : 'neutre')
      : c.batterie === 'deploiement' && p.batterieIA ? (finDepense ? 'deploiement' : 'neutre') : c.batterie;
    // Retient que la Dépense vient du muret (et non d'une consigne d'avant-course) pour pouvoir la retirer au tour suivant.
    p.batterieIA = batterie === 'deploiement' && c.batterie !== 'deploiement' ? true : batterie === 'deploiement' ? p.batterieIA : undefined;
    const muret: Partial<ConsignesCourse> = {
      batterie, duel: lutte,
      attaque: gapAv < DUEL.ecartS ? 'forte' : 'moyenne',
      defense: gapAr < DUEL.ecartS && e.tours - t + 1 <= e.tours * DUEL.partDefense ? 'toujours' : 'neutre',
    };
    for (const k of fixes) delete (muret as Record<string, unknown>)[k];
    p.consignes = { ...c, ...muret };
  });
}

/* ===================================================================== 13e : ordres du joueur en direct */

/**
 * Ordres du joueur pour ce tour : consignes (l'usure des pneus suit le changement de consigne) ; arrêt à la fin du tour avec le composé
 * choisi : le prochain arrêt prévu est avancé (les suivants sont gardés), ou, s'il n'en restait aucun, un arrêt supplémentaire suivi
 * d'un relais jusqu'à l'arrivée.
 */
function appliquerOrdres(e: EtatCourse, partants: Map<string, Partant>, t: number): void {
  for (const p of partants.values()) for (const o of p.ordres ?? []) {
    if (o.tour !== t) continue;
    const v = e.voitures[p.id];
    if (!v || !v.enCourse) continue;
    // Audit externe (M1) : la nouvelle consigne compte pour l'usure des tours suivants seulement (elle ne réécrit plus le relais déjà fait).
    if (o.consignes) {
      const usureAvant = facteurConsigneUsure(p.consignes, p.chargeCircuit);
      p.consignes = { ...p.consignes, ...o.consignes };
      // Une consigne plus dure use le train plus vite : hors mode manuel, l'équipe avance l'arrêt prévu si, selon SON estimation de
      // l'usure, le train n'irait plus jusque-là (sinon la voiture tombait dans la falaise sans que personne ne réagisse).
      // D-236 : seulement si la nouvelle consigne use davantage (avant : tout ordre, même « carburant » ou « attaque forte », pouvait
      // avancer l'arrêt dès que l'estimation de l'équipe était sous le plan : un arrêt en plus, sans rapport avec l'ordre donné).
      if (!p.manuel && !o.arret && v.relais < v.plan.length - 1 && facteurConsigneUsure(p.consignes, p.chargeCircuit) > usureAvant) {
        const k = COMPOSES[v.composes[v.relais] as Compose];
        const fEstBase = (p.fEstime ?? p.fReel) * usureBase(p) / p.fReel;
        const vieEst = (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, fEstBase))) * Math.sqrt(v.consigneTrain ?? facteurConsigneUsure(p.consignes, p.chargeCircuit));
        const restant = Math.max(1, Math.floor((vieEst - (v.usureEq ?? v.tourRelais)) / facteurConsigneUsure(p.consignes, p.chargeCircuit)));
        const fin = v.tourRelais + restant;
        if (fin < v.plan[v.relais]!) replanifier(e, v, p, fin, e.tours - (t - 1) - restant);
      }
    }
    // « Garder ces pneus » : la réaction automatique à la météo attend que la piste corresponde aux pneus. Audit externe (H1) : un arrêt
    // choisi par le joueur ne la bloque plus que `toursPari` tours (avant : jusqu'à l'arrivée si la pluie ne venait pas).
    if (o.garderPneus) { v.garderPneus = true; delete v.changementPrevu; }
    if (o.arret) { v.pariJusqua = t + METEO_PISTE.toursPari; delete v.changementPrevu; }
    // Rester dehors : le prochain arrêt prévu est retardé (le relais suivant raccourcit d'autant, au moins 1 tour).
    if (o.prolonger && v.relais < v.plan.length - 1) {
      const n = Math.min(o.prolonger, v.plan[v.relais + 1]! - 1);
      if (n > 0) { v.plan = [...v.plan]; v.plan[v.relais] = v.plan[v.relais]! + n; v.plan[v.relais + 1] = v.plan[v.relais + 1]! - n; }
    }
    // D-234 : nouvelle fin de course choisie par le joueur : pneus actuels encore `arretDans` tours, puis les relais donnés.
    if (o.planRestant && e.tours - t >= 0) {
      const pr = o.planRestant;
      if (pr.composes.length) {
        v.plan = [...v.plan.slice(0, v.relais), v.tourRelais + pr.arretDans, ...pr.relais];
        v.composes = [...v.composes.slice(0, v.relais + 1), ...(pr.composes as Compose[])];
      } else {
        v.plan = [...v.plan.slice(0, v.relais), v.tourRelais + (e.tours - t + 1)];
        v.composes = v.composes.slice(0, v.relais + 1);
      }
      v.ordreTour = t; v.pariJusqua = t + METEO_PISTE.toursPari; delete v.changementPrevu;
    }
    // D-236 : « rester en piste » (proposition refusée) : décision du joueur pour ce tour, le stratège n'agit pas à sa place.
    if (o.arret || o.rester) v.ordreTour = t;
    if (o.aileron) v.changerAileron = true;
    if (o.arret && e.tours - t > 0) {
      // Un arrêt prévu reste à faire : il est avancé à ce tour, avec les pneus choisis ; les arrêts suivants sont gardés (tours restants
      // répartis comme le stratège le fait). Plus aucun arrêt prévu : arrêt supplémentaire, puis un relais jusqu'à l'arrivée.
      // Audit externe (H2) : arrêt supplémentaire compris, la fin de course est recalculée (pneu imposé pour le relais suivant seulement).
      replanifier(e, v, p, v.tourRelais + 1, e.tours - t, o.arret);
    }
  }
}

/** Surplus de risque d'accident d'une conduite rendue plus agressive pendant la course (ordre du joueur). */
function risqueEnCourse(e: EtatCourse, partants: Map<string, Partant>, t: number, tirage: (cle: string) => Flux): void {
  for (const p of partants.values()) {
    if (!p.pIncidentTour || p.abandonTour !== null) continue;
    // Audit externe (M3) : une averse en cours de course ajoute aussi du risque (au-delà de l'humidité du départ, déjà dans le tirage
    // d'avant course).
    const pluie = (INCIDENT.multiplicateurPluie - 1) * Math.max(0, humidite(e, t) - humidite(e, 0));
    const surplus = CONSIGNES.conduite[p.consignes.conduite].incident - (p.incidentDepart ?? 1) + pluie;
    if (surplus <= 0 || !e.voitures[p.id]?.enCourse) continue;
    if (tirage(`${p.id}|r${t}`).chance(surplus * p.pIncidentTour)) { p.abandonTour = t; p.abandonCause = 'incident'; }
  }
}

/* ===================================================================== 13d : décisions du stratège */

/**
 * Le stratège de chaque voiture regarde la course (positions, écarts, arrêts des autres) et peut avancer l'arrêt de son pilote :
 * undercut sur la voiture devant, ou couverture quand la voiture derrière vient de s'arrêter. Il ne voit une occasion qu'avec la
 * probabilité `lecture` (compétence stratégie du directeur sportif).
 */
function decisionsStrategie(e: EtatCourse, partants: Map<string, Partant>, t: number, ordre: string[], ecartDevant: Map<string, number>, tirage: (cle: string) => Flux, circuit: CircuitPiste, d1MasseS: number): void {
  if (t <= 1) return;
  for (const id of ordre) {
    const v = e.voitures[id]!;
    v.toursBloque = (ecartDevant.get(id) ?? Infinity) < UNDERCUT.ecartBloqueS ? (v.toursBloque ?? 0) + 1 : 0;
  }
  if (e.projection) return; // pas de décision dans une course projetée
  ordre.forEach((id, i) => {
    const v = e.voitures[id]!, p = partants.get(id)!;
    if (!p.style || p.manuel || p.assiste || p.planSimple || v.ordreTour === t) return;
    const o = occasion(e, partants, t, ordre, ecartDevant, id, p.style);
    if (!o || !tirage(`${id}|s${t}`).chance(p.lecture ?? 0)) return;
    // Une même occasion n'est réévaluée qu'après quelques tours (coût de calcul ; une équipe ne recalcule pas tout à chaque tour).
    if (v.evaluationTour !== undefined && t - v.evaluationTour < EVALUATION.intervalleTours) return;
    v.evaluationTour = t;
    // D-203, lots 7-8 : le stratège projette la course avec et sans l'arrêt ; il agit si son estimation (imparfaite) dépasse son seuil.
    const est = estimerDecision(e, partants, circuit, d1MasseS, id, { arret: v.composes[v.relais + 1] }, t) + tirage(`${id}|e${t}`).normale(0, p.bruitEstimation ?? EVALUATION.bruitBase);
    if (est < seuilDecision(p.style, i + 1)) return;
    replanifier(e, v, p, v.tourRelais + 1, e.tours - t);
    v.decisions++;
  });
}

/** Seuil d'action (places estimées) selon le style et la situation : on tente davantage hors des points, on protège un podium. */
export function seuilDecision(style: StyleStrategie, position: number): number {
  const E = EVALUATION;
  return (E.seuils[style] ?? E.seuils['equilibre']!) - (position > E.points ? E.risqueHorsPoints : 0) + (position <= E.podium ? E.prudencePodium : 0);
}

/**
 * Projection de la fin de course, telle qu'un stratège peut l'imaginer au tour `t` : copie de l'état, aucune panne ni neutralisation
 * future, météo connue jusqu'au tour en cours, vie des pneus nominale (la vie réelle de chaque train est inconnue), petites erreurs et
 * accidents retirés, hasard propre à la projection. `ordres` : décisions supposées.
 */
export function projeter(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, d1MasseS: number, ordres: OrdreCourse[], graine: string, horizon = EVALUATION.horizonTours, meteo: { bruit: number; cle: string } = { bruit: 1, cle: graine }): EtatCourse {
  // Copie légère (l'état d'une course est fait d'objets simples et de tableaux de nombres ou de textes).
  const c: EtatCourse = { ...e, ordre: [...e.ordre], neutralisations: [...e.neutralisations], voitures: {} };
  if (e.neutralisation) c.neutralisation = { ...e.neutralisation };
  if (e.humidites) c.humidites = [...e.humidites];
  if (e.changementsMeteo) c.changementsMeteo = [...e.changementsMeteo];
  // Audit testeur v1.41 (04/12) : les trains de pneus sont copiés aussi ; sinon un arrêt imaginé dans la projection usait pour de vrai les
  // trains de la course (affichage « → arrivée » faux, et courses réelles faussées par les projections du stratège).
  for (const [id, v] of Object.entries(e.voitures)) c.voitures[id] = { ...v, plan: [...v.plan], composes: [...v.composes], ...(v.trains ? { trains: v.trains.map((t) => ({ ...t })) } : {}), ...(v.consigne ? { consigne: { ...v.consigne, tirees: [...v.consigne.tirees] } } : {}) };
  c.projection = true; c.debrisTour = null;
  // Audit final (25/12), même famille que D-364 : les consignes d'équipe pas encore décidées au tour `e.tour` (appliquées au tour suivant
  // au plus tard) sont inconnues ; sinon le passé affiché changeait après une consigne d'équipe donnée en direct.
  if (e.consignesEquipe) c.consignesEquipe = e.consignesEquipe.filter((x) => x.tour <= e.tour + 1);
  if (c.changementsMeteo) c.changementsMeteo = c.changementsMeteo.filter((x) => x <= e.tour + 1);
  // Humidité future : ce que montre le radar (quelques tours, avec erreur), puis persistance ; jamais la vraie météo lointaine.
  if (c.humidites) {
    const r = radar(e, e.tour + 1, METEO_PISTE.horizonRadar, meteo.bruit, meteo.cle);
    const h = c.humidites.slice(0, e.tour + 2);
    for (let j = 0; h.length < c.humidites.length; j++) h.push(r[Math.min(j, r.length - 1)]!);
    c.humidites = h;
  }
  const ps = new Map<string, Partant>();
  for (const [id, p] of partants) {
    ps.set(id, { ...p, consignes: { ...p.consignes }, abandonTour: p.abandonTour !== null && p.abandonTour <= e.tour ? p.abandonTour : null, pErreur: 0, pIncidentTour: 0,
      // Mesure longue (23/12) : seuls les ordres déjà décidés au tour `e.tour` (appliqués au tour suivant) sont connus. Avant, la course
      // recalculée depuis le départ laissait les stratèges des tours passés voir un ordre donné plus tard par le joueur : le passé affiché
      // changeait (10 courses sur 48, toutes avec une neutralisation).
      ordres: [...(p.ordres ?? []).filter((o) => o.tour > e.tour && o.tour <= e.tour + 1), ...ordres.filter((o) => o.pilote === id)] });
    const v = c.voitures[id];
    if (v) { const k = COMPOSES[v.composes[v.relais] as Compose]; v.vieTrain = (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, (p.fEstime ?? p.fReel) * usureBase(p) / p.fReel))) * Math.sqrt(facteurConsigneUsure(p.consignes, p.chargeCircuit)); }
  }
  const tir = (cle: string) => new Flux(etatInitialFlux(0, `projection|${graine}|${cle}`));
  const fin = Math.min(c.tours, e.tour + horizon);
  while (c.tour < fin) avancerTour(c, ps, circuit, d1MasseS, tir);
  return c;
}

/** Places estimées gagnées par une décision prise au tour `t` (projection avec et sans, même hasard de projection). */
export function estimerDecision(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, d1MasseS: number, id: string, decision: Omit<OrdreCourse, 'tour' | 'pilote'>, t: number): number {
  return estimerDecisionDetail(e, partants, circuit, d1MasseS, id, decision, t).moyenne;
}

/** Même estimation, avec le plus bas et le plus haut des scénarios imaginés (fourchette affichée au joueur, D-206). */
export function estimerDecisionDetail(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, d1MasseS: number, id: string, decision: Omit<OrdreCourse, 'tour' | 'pilote'>, t: number): { moyenne: number; min: number; max: number } {
  const graine = `${id}|${t}`;
  // Au bout de l'horizon, chaque voiture compte aussi les arrêts qu'il lui reste à faire (position « virtuelle » des équipes) :
  // sinon un arrêt avancé qui en impose un de plus, après l'horizon, paraîtrait gratuit.
  const virtuel = (x: EtatCourse, k: string) => { const v = x.voitures[k]!; return v.temps + Math.max(0, v.plan.length - 1 - v.relais) * (circuit.perteVoieS + ARRETS.immobilisationMinS); };
  const place = (x: EtatCourse) => {
    const f = x.ordre.filter((k) => x.voitures[k]!.enCourse).sort((a, b) => virtuel(x, a) - virtuel(x, b));
    const p = f.indexOf(id); return p >= 0 ? p + 1 : f.length + 1;
  };
  // D-204 : course incertaine (averses) : plusieurs météos possibles, lues sur le radar selon la fiabilité du stratège ; on retient la
  // moyenne. Avant, une seule lecture du radar était prise pour certaine et le stratège conseillait des paris trop confiants.
  const fiab = (partants.get(id)?.bruitEstimation ?? EVALUATION.bruitBase) / EVALUATION.bruitBase;
  const n = e.humidites ? METEO_PISTE.scenariosRadar : 1;
  let total = 0, min = Infinity, max = -Infinity;
  for (let s = 0; s < n; s++) {
    const meteo = { bruit: fiab, cle: `${graine}|s${s}` };
    const sans = projeter(e, partants, circuit, d1MasseS, [], graine, EVALUATION.horizonTours, meteo);
    const avec = projeter(e, partants, circuit, d1MasseS, [{ tour: t, pilote: id, ...decision } as OrdreCourse], graine, EVALUATION.horizonTours, meteo);
    const E = EVALUATION, dt = (virtuel(sans, id) - virtuel(avec, id)) / Math.max(1, e.tempsS / E.toursParPlace); // places, au temps
    const g = place(sans) - place(avec) + Math.max(-E.departageMax, Math.min(E.departageMax, dt * E.poidsDepartage));
    total += g; min = Math.min(min, g); max = Math.max(max, g);
  }
  return { moyenne: total / n, min, max };
}

/**
 * Occasion d'avancer l'arrêt d'une voiture au tour `t`, selon un style, avec l'information visible (positions, écarts, tours faits sur
 * les pneus, arrêts des autres) : undercut sur la voiture devant, ou couverture de la voiture qui suivait et vient de s'arrêter.
 * Fonction pure : sert au stratège automatique et aux propositions faites au joueur (13e, mode assisté).
 */
export function occasion(e: EtatCourse, partants: Map<string, Partant>, t: number, ordre: string[], ecartDevant: Map<string, number>, id: string, style: StyleStrategie): 'undercut' | 'couverture' | null {
  const v = e.voitures[id]!, p = partants.get(id)!;
  if (v.relais >= v.plan.length - 1) return null;
  if (v.composes[v.relais] === 'pluie' || v.composes[v.relais] === 'intermediaire' || v.changementPrevu !== undefined) return null; // la météo décide
  const S = STYLES_STRATEGIE[style];
  const fait = (v.tourRelais + 1) / v.plan[v.relais]!;
  const devant = ordre[ordre.indexOf(id) - 1];
  const autreEcurie = (x: string) => partants.get(x)!.ecurie !== p.ecurie;
  const doitArreter = (x: string) => e.voitures[x]!.relais < e.voitures[x]!.plan.length - 1;
  if (S.undercut && devant && autreEcurie(devant) && doitArreter(devant) && (ecartDevant.get(id) ?? Infinity) <= S.ecartUndercutS && (v.toursBloque ?? 0) >= UNDERCUT.toursBloque && fait >= S.partUndercut
    // Pneus de la voiture devant au moins aussi usés (tours faits, information publique) : elle ne pourra pas rester longtemps dehors.
    && e.voitures[devant]!.tourRelais >= v.tourRelais) return 'undercut';
  if (S.couvrir && fait >= S.partCouverture
    && ordre.some((x) => x !== id && autreEcurie(x) && e.voitures[x]!.dernierArret === t - 1 && e.voitures[x]!.devantAuArret === id && (e.voitures[x]!.ecartAuArret ?? Infinity) <= S.ecartCouvertureS)) return 'couverture';
  return null;
}

/* ===================================================================== 13c-3 : fatigue */

/** Perte due à la fatigue physique au tour `t` (% du tour) : après la mi-course, selon l'exigence du circuit et la condition du pilote. */
export function fatigue(e: EtatCourse, p: Partant, t: number): number {
  const H = HUMAIN_COURSE;
  const ex = Math.max(0, (e.exigencePhysique ?? H.exigenceNeutre) - H.exigenceNeutre);
  const avance = Math.max(0, (t / e.tours - H.debutFatigue) / (1 - H.debutFatigue));
  const k = Math.min(H.conditionMax, Math.max(H.conditionMin, 1 - H.conditionParPoint * ((p.condition ?? H.conditionReference) - H.conditionReference)));
  return H.fatigueParPoint * ex * avance * k * (H.fatigueConsigne[p.consignes.conduite] ?? 1);
}

/* ===================================================================== D-203, lot 2 : pneus */

/** Mise en température d'un train neuf selon la chaleur de l'air (plus longue par temps froid). */
function facteurChauffe(e: EtatCourse): number {
  const P = PNEUS_VARIABLES;
  if (e.temperatureC === undefined) return 1;
  return Math.min(P.chauffeMax, Math.max(P.chauffeMin, 1 + P.chauffeParDegre * (P.temperatureReference - e.temperatureC)));
}

/** Audit externe (M1) : facteur d'usure des consignes en cours (conduite × gestion des pneus). */
export function facteurConsigneUsure(c: ConsignesCourse, charge?: number): number {
  // D-360 : l'effet de la consigne de pneus suit la charge du circuit.
  return CONSIGNES.conduite[c.conduite].usure * usureConsignePneus(c.pneus, charge);
}
/** Usure de la voiture hors consignes (circuit, pilote, voiture, chaleur) : `fReel` est calculé avec les consignes du départ. */
function usureBase(p: Partant): number {
  return p.fBase ?? p.fReel;
}

/** D-213 : indice du train le moins usé d'un composé, hors train `sauf` (monté), ou -1. */
function trainLibre(trains: readonly Train[], c: Compose, sauf: number): number {
  let i = -1;
  trains.forEach((t, k) => { if (k !== sauf && t.compose === c && (i < 0 || t.usure < trains[i]!.usure)) i = k; });
  return i;
}

/** Nouveau train de pneus monté : usure à zéro, vie réelle tirée autour de la vie nominale (inconnue de l'équipe). */
/**
 * D-367 (audit M3) : à un arrêt prévu, le stratège (hors voiture du joueur) monte le pneu adapté à la piste du moment si celui du plan ne
 * l'est plus (même seuil que la réaction à la météo). Avant : le pneu prévu au départ, même des intermédiaires sur une piste sèche.
 */
function adapterPneuArret(e: EtatCourse, v: EtatVoiture, p: Partant, t: number): void {
  if (p.manuel || !(e.averses?.length || e.changementsMeteo?.length || e.departPluie)) return;
  // Pneu choisi par un ordre (arrêt demandé, nouvelle fin de course) : respecté pendant le pari (`toursPari`).
  if (v.ordreTour === t || (v.pariJusqua !== undefined && t <= v.pariJusqua)) return;
  const prevu = v.composes[v.relais] as Compose | undefined;
  if (!prevu) return;
  const h = humidite(e, t), best = meilleurPneu(h, e.tours - t);
  if (penaliteHumidite(prevu, h) - penaliteHumidite(best, h) < METEO_PISTE.seuilChangement) return;
  v.composes = [...v.composes]; v.composes[v.relais] = best;
}

function nouveauTrain(v: EtatVoiture, p: Partant, tirage: (cle: string) => Flux): void {
  const k = COMPOSES[v.composes[v.relais] as Compose];
  // Vie en tours-équivalents d'usure (`usureEq` cumule la consigne de chaque tour) : à consigne constante, la falaise tombe au même tour
  // que dans le calcul des stratégies (vie ÷ √(usure de base × consigne)) ; une consigne plus dure ensuite la rapproche.
  const nominale = (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, usureBase(p)))) * Math.sqrt(facteurConsigneUsure(p.consignes, p.chargeCircuit));
  // D-213 : le train démonté garde son usure ; le nouveau est le moins usé de son composé (un train déjà utilisé repart avec son usure).
  let u0 = 0;
  if (v.trains) {
    if (v.trainMonte !== undefined && v.trainMonte >= 0) v.trains[v.trainMonte]!.usure = v.usureEq ?? 0;
    const c = v.composes[v.relais] as Compose;
    v.trainMonte = c === 'pluie' || c === 'intermediaire' ? -1 : trainLibre(v.trains, c, -1);
    u0 = v.trainMonte >= 0 ? v.trains[v.trainMonte]!.usure : 0;
  }
  v.usureEq = u0;
  v.consigneTrain = facteurConsigneUsure(p.consignes, p.chargeCircuit);
  v.vieTrain = nominale * Math.max(PNEUS_VARIABLES.vieMin, 1 + tirage(`${v.id}|vie${v.relais}`).normale(0, PNEUS_VARIABLES.aleaVie));
}

/* ===================================================================== 13c-2 : météo */

/** Humidité de la piste au tour `t` (0 sèche → 1 détrempée). Sans averses connues : ancienne règle (mouillée ou sèche). */
export function humidite(e: EtatCourse, t: number): number {
  if (e.humidites) return e.humidites[Math.max(0, Math.min(e.humidites.length - 1, t))]!;
  const n = (e.changementsMeteo ?? []).filter((x) => x <= t).length;
  return !!e.departPluie !== (n % 2 === 1) ? 1 : 0;
}

/** Piste « mouillée » au tour `t` (au-dessus du seuil) : règles qui n'ont besoin que de mouillé / sec. */
export function meteoAuTour(e: EtatCourse, t: number): boolean { return humidite(e, t) >= METEO_PISTE.seuilMouille; }

/**
 * D-203, lot 10 — averses d'un Grand Prix (intensité variable : la piste mouille et sèche progressivement). `departPluie` : course partie
 * sous la pluie (déjà tirée) ; `pluieMois` : probabilité de pluie du mois (climat du circuit), dont une part arrive pendant la course.
 * Pluie intermittente : une seconde averse, parfois. Tirages dans le flux météo du Grand Prix, dans cet ordre (déterminisme).
 */
export function tirerAverses(fm: Flux, tours: number, departPluie: boolean, pluieMois: number): Averse[] {
  const averses: Averse[] = [];
  const intensite = () => METEO_PISTE.intensite[0] + fm.suivant() * (METEO_PISTE.intensite[1] - METEO_PISTE.intensite[0]);
  const entre = (a: number, b: number) => Math.round(tours * (a + fm.suivant() * (b - a)));
  if (departPluie) averses.push({ debut: 0, fin: fm.chance(METEO.secheEnCours) ? entre(...METEO.secheEntre) : tours + 1, intensite: METEO_PISTE.intensiteDepart[0] + METEO_PISTE.intensiteDepart[1] * fm.suivant() });
  else if (fm.chance(pluieMois * METEO.partArrivee)) {
    const debut = entre(...METEO.arriveeEntre);
    const fin = debut + METEO.dureeTours[0] + Math.floor(fm.suivant() * (METEO.dureeTours[1] - METEO.dureeTours[0] + 1));
    averses.push({ debut, fin, intensite: intensite() });
  }
  const derniere = averses[averses.length - 1];
  if (derniere && derniere.fin < tours && fm.chance(METEO_PISTE.secondeAverse)) {
    const d2 = derniere.fin + METEO_PISTE.intervalleSeconde[0] + Math.floor(fm.suivant() * (METEO_PISTE.intervalleSeconde[1] - METEO_PISTE.intervalleSeconde[0] + 1));
    if (d2 < tours) averses.push({ debut: d2, fin: d2 + METEO_PISTE.dureeSeconde[0] + Math.floor(fm.suivant() * (METEO_PISTE.dureeSeconde[1] - METEO_PISTE.dureeSeconde[0] + 1)), intensite: intensite() });
  }
  return averses;
}

/** Humidité de chaque tour (0 … tours) d'après les averses. */
export function humiditesCourse(averses: Averse[], tours: number): number[] {
  const M = METEO_PISTE, h: number[] = [];
  const pluieA = (t: number) => averses.find((a) => a.debut <= t && t < a.fin);
  h[0] = pluieA(0)?.intensite ?? 0;
  for (let t = 1; t <= tours; t++) { const a = pluieA(t); h[t] = a ? h[t - 1]! + (a.intensite - h[t - 1]!) * M.montee : Math.max(0, h[t - 1]! - M.sechage); }
  return h;
}

/** Tours où la piste passe de sèche à mouillée ou l'inverse (seuil), pour l'affichage et les règles simples. */
export function changementsDepuis(h: number[]): number[] {
  const r: number[] = [];
  for (let t = 1; t < h.length; t++) if ((h[t]! >= METEO_PISTE.seuilMouille) !== (h[t - 1]! >= METEO_PISTE.seuilMouille)) r.push(t);
  return r;
}

/** Pénalité d'un pneu selon l'humidité (% du tour, 0 = bon pneu pour ces conditions). */
export function penaliteHumidite(c: Compose, h: number): number {
  const M = METEO_PISTE;
  if (c === 'intermediaire') return M.interSec * Math.pow(Math.max(0, M.interSecSeuil - h) / M.interSecSeuil, M.exposantSec) + M.interPluie * Math.max(0, h - M.interPluieSeuil);
  if (c === 'pluie') return M.pluieSec * Math.pow(Math.max(0, M.pluieSecSeuil - h) / M.pluieSecSeuil, M.exposantSec);
  return M.slickPente * Math.max(0, h - M.slickSeuil);
}

/**
 * D-265 : probabilité de sortie de piste par tour avec ce pneu à cette humidité (0 avec un pneu adapté ou des pneus pluie). `pluie` :
 * compétence pluie du pilote (sur 20) ; `conduite` : facteur de risque de la consigne de conduite.
 */
export function probaSortie(c: Compose, h: number, pluie = SORTIE_PNEUS.pluieReference, conduite = 1): number {
  const K = SORTIE_PNEUS;
  if (c === 'pluie') return 0;
  const type = c === 'intermediaire' ? 'intermediaire' : 'sec';
  const ecart = Math.max(0, h - K.seuil[type]);
  if (ecart <= 0) return 0;
  const pilote = Math.max(K.facteurPiloteMin, Math.min(K.facteurPiloteMax, 1 - K.parPointPluie * (pluie - K.pluieReference)));
  return Math.min(1, K.base[type] * (ecart / K.echelle) ** K.exposant * pilote * conduite);
}

/** D-265 : perte moyenne attendue d'une sortie de piste (% du tour), comptée par le muret dans le choix des pneus. */
export function risqueSortiePct(c: Compose, h: number, tempsS: number, pluie?: number, conduite?: number): number {
  const K = SORTIE_PNEUS, pr = probaSortie(c, h, pluie, conduite);
  return pr * (K.partAccident * K.valeurAbandonPct + (1 - K.partAccident) * (K.perteMoyenneS / tempsS) * 100);
}

/** Meilleure famille de pneus pour une humidité (un pneu sec est choisi selon les tours restants). */
export function meilleurPneu(h: number, reste: number): Compose {
  const sec: Compose = reste <= COMPOSES.tendre.vie ? 'tendre' : reste <= COMPOSES.moyen.vie ? 'moyen' : 'dur';
  return ([sec, 'intermediaire', 'pluie'] as Compose[]).sort((a, b) => penaliteHumidite(a, h) - penaliteHumidite(b, h))[0]!;
}

/**
 * Prévision radar de l'humidité pour les `horizon` prochains tours, vue par une équipe : vraie évolution + erreur qui grandit avec
 * l'horizon (× `bruitEquipe`, la qualité du stratège) ; au-delà du radar, persistance de la dernière valeur prévue.
 * D-267 (bilan du testeur v1.41 : « le radar oscille d'un tour à l'autre, 0,45 puis 0,10 puis 0,43 ») : l'erreur de chaque tour visé
 * est tirée une fois pour toute la course (même suite de tirages pour une équipe), et liée à celle du tour visé précédent
 * (`radarCorrelation`) : la prévision d'un même tour ne change plus d'avis à chaque tour ; elle se précise en s'approchant (l'écart type
 * diminue avec l'horizon). Avant : une erreur nouvelle à chaque tour, pour chaque tour visé.
 */
export function radar(e: EtatCourse, t: number, horizon: number, bruitEquipe: number, cle: string): number[] {
  const M = METEO_PISTE, f = new Flux(etatInitialFlux(0, `radar|${cle}`)), r: number[] = [];
  const rho = M.radarCorrelation, k = Math.sqrt(1 - rho * rho);
  let z = f.normale(0, 1);
  for (let T = 1; T <= t + horizon; T++) {
    z = rho * z + k * f.normale(0, 1);
    if (T <= t) continue;
    // D-367 (audit M2) : le radar se trompe sur le moment de la pluie et sur son intensité, pas en inventant de l'eau sur une piste
    // sèche (avant : erreur ajoutée puis bornée à 0, donc toujours vers la pluie quand la piste était sèche).
    const d = T - t, x = T + z * (M.radarDecalageBase + M.radarDecalageParTour * d) * bruitEquipe;
    const bas = Math.floor(x), part = x - bas, hx = humidite(e, bas) * (1 - part) + humidite(e, bas + 1) * part;
    r.push(Math.max(0, Math.min(1, hx * Math.max(0, 1 + z * (M.sigmaBase + M.sigmaParTour * d) * bruitEquipe))));
  }
  return r;
}

/**
 * D-269 — rentabilité d'un changement de pneus pour la météo : somme, sur `horizonRadar` + `toursPersistance` tours (bornée aux tours
 * restants), du gain par tour du pneu `best` sur le pneu monté (pénalité d'humidité et risque de sortie), avec l'humidité prévue par le
 * radar de l'équipe (même lecture que celle montrée au joueur), la dernière prévision étant supposée durer ; rentable si cette somme
 * dépasse la perte d'un arrêt (voie des stands et immobilisation, % du tour).
 */
function rentableMeteo(e: EtatCourse, v: EtatVoiture, p: Partant, t: number, cur: Compose, best: Compose, conduite: number): boolean {
  const M = METEO_PISTE, n = Math.min(e.tours - t + 1, M.horizonRadar + M.toursPersistance);
  const fiab = (p.bruitEstimation ?? EVALUATION.bruitBase) / EVALUATION.bruitBase;
  const prevu = p.planSimple ? [] : radar(e, t - 1, M.horizonRadar, fiab, p.ecurie ?? v.id);
  const hNow = humidite(e, t);
  let gain = 0;
  for (let j = 0; j < n; j++) {
    const h = j === 0 ? hNow : prevu[Math.min(j, prevu.length - 1)] ?? hNow;
    gain += penaliteHumidite(cur, h) + risqueSortiePct(cur, h, e.tempsS, p.pluiePilote, conduite) - penaliteHumidite(best, h) - risqueSortiePct(best, h, e.tempsS, p.pluiePilote, conduite);
  }
  const { immobilisationS } = arretEquipe(p.equipe);
  return gain >= (((e.perteVoieS ?? ARRETS.perteVoieS) + immobilisationS) / e.tempsS) * 100;
}

/** Pneus inadaptés à l'humidité : la voiture rentrera après un délai (intelligence de course, stratège) pour le meilleur pneu du moment. */
function reagirMeteo(e: EtatCourse, v: EtatVoiture, p: Partant, t: number, tirage: (cle: string) => Flux): void {
  if (!(e.averses?.length || e.changementsMeteo?.length) || p.manuel) return;
  const h = humidite(e, t), cur = v.composes[v.relais] as Compose, reste = e.tours - t;
  const best = meilleurPneu(h, reste);
  // D-265 : le muret compte aussi la perte moyenne due au risque de sortie (le pneu proposé est sûr ou moins risqué).
  const conduite = CONSIGNES.conduite[p.consignes.conduite].incident;
  const gain = penaliteHumidite(cur, h) + risqueSortiePct(cur, h, e.tempsS, p.pluiePilote, conduite) - penaliteHumidite(best, h) - risqueSortiePct(best, h, e.tempsS, p.pluiePilote, conduite);
  const adapte = gain < METEO_PISTE.seuilChangement;
  // Arrêt choisi par le joueur : pas de réaction pendant `toursPari` tours (le pari a le temps de se jouer).
  if (v.pariJusqua !== undefined) { if (t <= v.pariJusqua) return; delete v.pariJusqua; }
  // Choix du joueur (pneus gardés) : pas de réaction automatique tant que les pneus montés ne sont pas adaptés.
  if (v.garderPneus) {
    const arretCeTour = v.relais < v.plan.length - 1 && v.plan[v.relais] === v.tourRelais + 1; // l'arrêt demandé n'est pas encore fait
    if (adapte && !arretCeTour) delete v.garderPneus;
    return;
  }
  if (adapte) { delete v.changementPrevu; return; }
  if (v.changementPrevu === undefined) {
    const f = tirage(`${v.id}|m${t}`);
    // D-262 : plan simple : l'équipe change de pneus le plus tard possible (pas de lecture de la météo, aucune anticipation).
    v.changementPrevu = p.planSimple ? t + METEO.delaiMax : t + Math.max(0, Math.min(METEO.delaiMax, Math.round(METEO.delaiBase - METEO.delaiParPoint * ((p.intelligence ?? NOTE_DEFAUT) - NOTE_DEFAUT) + (p.delaiMeteo ?? 0) + f.normale(0, METEO.delaiSigma))));
  }
  if (t < v.changementPrevu || reste <= 0) return;
  // D-269 : l'arrêt doit être rentable : gain attendu (pénalité et risque de sortie) sur les tours lus au radar, puis supposés durer,
  // comparé à la perte d'un arrêt. Sinon le muret attend (il réévalue au tour suivant). Plan simple : pas de radar, la piste du moment
  // est supposée durer.
  if (!rentableMeteo(e, v, p, t, cur, best, conduite)) return;
  // Arrêt à la fin de ce tour, puis fin de course recalculée avec ce pneu (avant : un seul relais jusqu'à l'arrivée, quelle que soit la
  // vie du pneu ; une voiture pouvait rouler 70 tours sur les mêmes intermédiaires).
  v.composes = [...v.composes.slice(0, v.relais + 1), best];
  replanifier(e, v, p, v.tourRelais + 1, reste, best);
  delete v.changementPrevu;
}

/* ===================================================================== 13c-1 : neutralisations */

/** Le relais en cours s'arrête après `fin` tours ; les tours restants sont répartis entre les relais suivants, dans les mêmes proportions. */
/**
 * Le relais en cours s'arrête après `fin` tours. D-203 (lot 1) : la fin de course est **recalculée** comme le ferait une équipe :
 * meilleure suite de relais pour les tours restants (1 à 3 relais, composés secs, règle des deux composés si la course est restée sèche),
 * avec l'usure estimée par l'équipe et la vraie perte d'un arrêt sur ce circuit. Avant, les tours restants étaient répartis dans les
 * mêmes proportions, ce qui faisait tomber dans la falaise toute voiture qui s'arrêtait plus tôt que prévu. `impose` : composé choisi pour
 * le prochain relais (ordre du joueur).
 */
function replanifier(e: EtatCourse, v: EtatVoiture, p: Partant, fin: number, toursRestants: number, impose?: Compose): void {
  v.plan[v.relais] = fin;
  if (toursRestants <= 0) return;
  const f = p.fEstime ?? p.fReel;
  const { immobilisationS } = arretEquipe(p.equipe);
  const perte = (((e.perteVoieS ?? ARRETS.perteVoieS) + immobilisationS) / e.tempsS) * 100;
  const pluie = v.composes.slice(0, v.relais + 1).some((c) => c === 'pluie' || c === 'intermediaire');
  const dejaSecs = new Set(v.composes.slice(0, v.relais + 1).filter((c) => c !== 'pluie' && c !== 'intermediaire'));
  // Piste mouillée au prochain tour, ou pneus imposés hors des pneus secs : un seul choix de composé.
  // Humidité du tour en cours seulement (aucune connaissance de l'avenir) : sur piste humide, le meilleur pneu pluie ou intermédiaire.
  const hNow = humidite(e, e.tour + 1), bestH = meilleurPneu(hNow, toursRestants), mouille = bestH === 'intermediaire' || bestH === 'pluie';
  // Audit externe (H2) : le composé imposé ne vaut que pour le relais suivant ; les relais d'après se choisissent selon l'humidité du
  // moment, comme sans ordre (avant : un pneu pluie imposé valait pour tous les relais, même sur le sec).
  const suivants: Compose[] = mouille ? [bestH] : ['tendre', 'moyen', 'dur'];
  const premiers: Compose[] = impose ? [impose] : suivants;
  const secs: Compose[] = [...new Set([...premiers, ...suivants])];
  let best: { c: Compose[]; l: number[]; cout: number } | null = null;
  // Coûts des relais pré-calculés (composé × longueur) ; la règle des composés est vérifiée une fois par combinaison : la recherche ne
  // fait plus que des additions (coût de calcul, D-203).
  const R = toursRestants, min = ARRETS.relaisMin;
  const table = new Map<Compose, number[]>();
  // D-213 : chaque composé sec est estimé sur le train le moins usé qui reste (hors train monté) ; plus aucun train : composé exclu.
  const u0 = (c: Compose): number | null => { if (!v.trains || c === 'pluie' || c === 'intermediaire') return 0; const i = trainLibre(v.trains, c, v.trainMonte ?? -1); return i < 0 ? null : v.trains[i]!.usure; };
  for (const c of secs) { const u = u0(c); if (u === null) continue; const r: number[] = [0]; for (let l = 1; l <= R; l++) r.push(coutRelaisDepuis(c, l, f, u)); table.set(c, r); }
  // Audit externe (B1) : la règle des deux composés secs tombe seulement si des pneus pluie ou intermédiaires ont servi (ou serviront dans
  // ce plan), pas parce qu'une averse existe quelque part dans la course (l'équipe ne connaît pas l'avenir).
  const mouillesPlan = (c: Compose[]) => c.some((x) => x === 'pluie' || x === 'intermediaire');
  const valide = (c: Compose[]) => (!impose || c[0] === impose) && (pluie || mouille || mouillesPlan(c) || new Set([...dejaSecs, ...c]).size >= 2);
  const garder = (c: Compose[], l: number[], cout: number) => { if (!best || cout < best.cout - 1e-9) best = { c, l, cout }; };
  for (const a of premiers) {
    const ta = table.get(a);
    if (!ta) continue;
    if (valide([a])) garder([a], [R], ta[R]!);
    for (const b of suivants) {
      const tb = table.get(b);
      if (!tb) continue;
      if (valide([a, b])) {
        let bl = 0, bc = Infinity;
        for (let l1 = min; l1 <= R - min; l1++) { const c = ta[l1]! + tb[R - l1]!; if (c < bc) { bc = c; bl = l1; } }
        if (bl) garder([a, b], [bl, R - bl], bc + perte);
      }
      if (R < 3 * min) continue;
      for (const cc of suivants) {
        const tc = table.get(cc);
        if (!tc || !valide([a, b, cc])) continue;
        let b1 = 0, b2 = 0, bc = Infinity;
        for (let l1 = min; l1 <= R - 2 * min; l1 += ARRETS.pasRecherche) for (let l2 = min; l1 + l2 <= R - min; l2 += ARRETS.pasRecherche) { const c = ta[l1]! + tb[l2]! + tc[R - l1 - l2]!; if (c < bc) { bc = c; b1 = l1; b2 = l2; } }
        if (b1) garder([a, b, cc], [b1, b2, R - b1 - b2], bc + 2 * perte);
      }
    }
  }
  const b = best as { c: Compose[]; l: number[] } | null;
  if (!b) { v.plan = [...v.plan.slice(0, v.relais + 1), R]; v.composes = [...v.composes.slice(0, v.relais + 1), impose ?? v.composes[v.relais + 1] ?? 'moyen']; return; }
  v.plan = [...v.plan.slice(0, v.relais + 1), ...b.l];
  v.composes = [...v.composes.slice(0, v.relais + 1), ...b.c];
}

/** Neutralisation déclenchée par un abandon de ce tour (accident, panne) ou par des débris ; elle commence au tour suivant. */
function declencherNeutralisation(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, t: number, tirage: (cle: string) => Flux): void {
  if (e.neutralisation || t >= e.tours - 1) return;
  const N = NEUTRALISATIONS, risque = circuit.risque ?? N.risqueReference;
  const f = tirage(`neutralisation|t${t}`);
  const commencer = (type: Neutralisation['type'], cause: Neutralisation['cause'], pilote?: string) => {
    const [a, b] = N[type].tours;
    const tours = Math.min(e.tours - t - 1, a + Math.floor(f.suivant() * (b - a + 1)));
    if (tours < 1) return;
    e.neutralisation = { type, toursRestants: tours };
    e.neutralisations.push({ type, tour: t + 1, tours, cause, ...(pilote ? { pilote } : {}) });
  };
  const abandons = [...partants.values()].filter((p) => p.abandonTour === t).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const p of abandons) {
    if (p.abandonCause === 'incident') {
      if (f.chance(N.scAccidentBase + N.scAccidentParRisque * (risque - 1))) commencer(risque >= N.rougeRisqueMin && f.chance(N.rougeParmiSc) ? 'rouge' : 'sc', 'incident', p.id);
      else if (f.chance(N.vscAccident)) commencer('vsc', 'incident', p.id);
    } else if (p.abandonCause === 'mecanique') {
      const r = f.suivant();
      if (r < N.scPanne) commencer('sc', 'mecanique', p.id);
      else if (r < N.scPanne + N.vscPanne) commencer('vsc', 'mecanique', p.id);
    }
    if (e.neutralisation) return;
  }
  if (e.debrisTour === t) commencer('sc', 'debris');
}

/**
 * Un tour neutralisé : rythme imposé, aucun dépassement ; voiture de sécurité et drapeau rouge regroupent le peloton (VSC : écarts
 * conservés) ; les voitures qui ont fait assez de leur relais s'arrêtent (perte réduite ; drapeau rouge : changement de pneus gratuit).
 */
function tourNeutralise(e: EtatCourse, partants: Map<string, Partant>, circuit: CircuitPiste, d1MasseS: number, tirage: (cle: string) => Flux): void {
  const N = NEUTRALISATIONS, n = e.neutralisation!, t = e.tour + 1;
  const premier = e.neutralisations[e.neutralisations.length - 1]!.tour === t;
  const facteurStand = n.type === 'vsc' ? N.vsc.facteurStand : N.sc.facteurStand;
  const ordre = e.ordre.filter((id) => e.voitures[id]!.enCourse);
  const anciens = ordre.map((id) => e.voitures[id]!.temps);
  const arrets = new Map<string, number>();
  for (const id of ordre) {
    const v = e.voitures[id]!, p = partants.get(id)!;
    const restants = v.plan.length - 1 - v.relais;
    if (n.type === 'rouge') {
      // Drapeau rouge : pneus neufs pour tous au premier tour, sans perte (le relais suivant commence si un arrêt restait à faire).
      if (premier) {
        // D-203, lot 5 : changement de pneus libre pour tous ; le composé choisi par le joueur (ordre de ce tour) est respecté.
        const impose = v.ordreTour === t ? v.composes[v.relais + 1] as Compose : undefined;
        replanifier(e, v, p, v.tourRelais, e.tours - e.tour, impose); v.relais++; v.tourRelais = 0; nouveauTrain(v, p, tirage);
      }
    // D-236 (porteur) : en mode assisté aussi, le stratège décide seul sous neutralisation si le joueur n'a pas répondu à sa proposition.
    // D-262 : le plan simple ne profite pas des neutralisations (pas d'arrêt opportuniste).
    } else if (!p.manuel && !p.planSimple && v.ordreTour !== t && restants > 0) {
      const seuilFait = (p.style ? STYLES_STRATEGIE[p.style].partRelaisSc : N.partRelaisArret) * v.plan[v.relais]!;
      if (e.projection || !p.style) { if (v.tourRelais + 1 >= seuilFait) replanifier(e, v, p, v.tourRelais + 1, e.tours - t); }
      // D-203, lots 7-8 : au premier tour neutralisé, le stratège projette « s'arrêter maintenant » contre « rester en piste ».
      // D-260 (A2) : le stratège peut ne pas voir l'occasion (compétence) : l'arrêt n'est alors pas évalué.
      else if (premier && v.tourRelais + 1 >= N.partRelaisMinEvaluation * v.plan[v.relais]! && tirage(`${id}|ln${t}`).chance(p.lectureNeutralisation ?? 1)) {
        const est = estimerDecision(e, partants, circuit, d1MasseS, id, { arret: v.composes[v.relais + 1] }, t) + tirage(`${id}|n${t}`).normale(0, p.bruitEstimation ?? EVALUATION.bruitBase);
        if (est >= seuilDecision(p.style, ordre.indexOf(id) + 1) - N.bonusEvaluationNeutralisation) replanifier(e, v, p, v.tourRelais + 1, e.tours - t);
      }
    }
    reagirMeteo(e, v, p, t, tirage);
    const f = tirage(`${id}|t${t}`);
    const { arret, perteArretS } = tempsDuTour(e, v, p, d1MasseS, circuit.perteVoieS, (x) => f.chance(x), facteurStand);
    arrets.set(id, arret ? perteArretS : 0);
    // Audit externe (B2). Nuit du 30/11 : le « sinon » était resté dans le commentaire (le relais ne vieillissait pas sous neutralisation).
    if (arret) { v.relais++; v.tourRelais = 0; v.dernierArret = t; delete v.devantAuArret; delete v.derriereAuArret; adapterPneuArret(e, v, p, t); nouveauTrain(v, p, tirage); }
    else { v.tourRelais++; v.usureEq = (v.usureEq ?? 0) + PNEUS_VARIABLES.neutralisationUsure; }
    v.deploie = false; // D-234 : pas de déploiement derrière la voiture de sécurité (rien à gagner)
    rechargerBatterie(v, p);
    v.modeDepassement = false; v.train = false; // D-267 : pas de mode dépassement sous neutralisation
    v.carburantUtilise = (v.carburantUtilise ?? 0) + CONSIGNES.carburant[p.consignes.carburant].conso;
    v.tour = t;
  }
  // D-211 : double arrêt sous neutralisation (pas sous drapeau rouge : tout le monde change ses pneus à l'arrêt, sans perte).
  if (n.type !== 'rouge') for (const [id, w] of attenteDoubleArret(e, partants, t, ordre, (x) => arrets.get(x)! > 0, tirage)) arrets.set(id, arrets.get(id)! + w);
  // Nouveaux temps : rythme imposé, regroupement (voiture de sécurité, drapeau rouge), puis perte des arrêts.
  const K = n.type === 'vsc' ? N.vsc : n.type === 'sc' ? N.sc : N.rouge;
  // Nuit du 03/12 (bug) : les tours de retard d'une voiture doublée sont mis de côté avant le regroupement, puis rendus (moins ceux que
  // la règle lui rend : dédoublement sous voiture de sécurité).
  const retard = ordre.map((_, i) => {
    if (n.type === 'vsc') return 0;
    const tours = Math.floor((anciens[i]! - anciens[0]!) / e.tempsS);
    // Tours rendus une seule fois, au premier tour de la neutralisation.
    return Math.max(0, tours - (premier ? (n.type === 'rouge' ? N.rouge.toursRendus : N.sc.toursRendus) : 0)) * e.tempsS;
  });
  let precedent = 0;
  ordre.forEach((id, i) => {
    let tps: number;
    if (n.type === 'vsc' || i === 0) tps = anciens[i]! + e.tempsS * K.facteur;
    else {
      const ecart = (anciens[i]! - retard[i]!) - (anciens[i - 1]! - retard[i - 1]!);
      const k = n.type === 'rouge' ? 0 : N.sc.resserrement;
      tps = precedent + (ecart > N.sc.ecartS ? N.sc.ecartS + (ecart - N.sc.ecartS) * k : Math.max(PISTE.ecartMinS, ecart));
    }
    precedent = tps;
    e.voitures[id]!.temps = tps + retard[i]! + arrets.get(id)!;
  });
  for (const id of ordre) { const p = partants.get(id)!; if (p.abandonTour !== null && t >= p.abandonTour) e.voitures[id]!.enCourse = false; }
  e.tour = t;
  const encore = ordre.filter((id) => e.voitures[id]!.enCourse).sort((a, b) => e.voitures[a]!.temps - e.voitures[b]!.temps);
  e.ordre = [...encore, ...e.ordre.filter((id) => !e.voitures[id]!.enCourse)];
  if (--n.toursRestants <= 0) delete e.neutralisation;
  declencherNeutralisation(e, partants, circuit, t, tirage);
}

/** Course complète : départ puis tous les tours. Renvoie l'état final (ordre d'arrivée des voitures encore en course, puis abandons). */
/**
 * Porteur (25/12, audit final M4 : « disqualification si pas deux types de pneus quand c'est prévu ») : à l'arrivée, une voiture qui n'a
 * monté ni pneus pluie ni intermédiaires doit avoir utilisé au moins deux composés secs différents ; sinon elle est disqualifiée (retirée
 * du classement, aucun point). Même règle pour le joueur et l'IA (les plans de l'IA la respectent déjà).
 */
function disqualifierComposes(e: EtatCourse): void {
  for (const v of Object.values(e.voitures)) {
    if (!v.enCourse) continue;
    const utilises = v.composes.slice(0, v.relais + 1);
    if (utilises.some((x) => x === 'pluie' || x === 'intermediaire') || new Set(utilises).size >= REGLE_COMPOSES.secsMin) continue;
    v.enCourse = false; v.disqualifie = true;
  }
}

export function courirSurPiste(grille: string[], partants: Partant[], tours: number, tempsS: number, circuit: CircuitPiste, d1MasseS: number, tirage: (cle: string) => Flux, jusquAuTour?: number): EtatCourse {
  const e = initialiserCourse(grille, partants, tours, tempsS, tirage);
  if (circuit.departPluie) e.departPluie = true;
  e.perteVoieS = circuit.perteVoieS; // lu par le calcul des relais (départ sous la pluie)
  if (circuit.consignesEquipe?.length) e.consignesEquipe = [...circuit.consignesEquipe].sort((a, b) => a.tour - b.tour);
  // D-203, lot 10 : averses → humidité de chaque tour. Sans averses mais avec des changements (anciens bancs, tests) : averses rebâties.
  let averses = circuit.averses ? [...circuit.averses] : undefined;
  if (!averses && circuit.changementsMeteo?.length) {
    averses = [];
    let mouille = !!circuit.departPluie, debut = 0;
    for (const x of [...circuit.changementsMeteo, tours + 1]) { if (mouille) averses.push({ debut, fin: x, intensite: METEO_PISTE.intensiteDefaut }); mouille = !mouille; debut = x; }
  }
  if (!averses && circuit.departPluie) averses = [{ debut: 0, fin: tours + 1, intensite: METEO_PISTE.intensiteDefaut }];
  if (averses?.length) {
    e.averses = averses; e.humidites = humiditesCourse(averses, tours);
    const ch = changementsDepuis(e.humidites);
    if (ch.length) e.changementsMeteo = ch;
    // Pneus du départ adaptés à l'humidité du départ.
    const h0 = e.humidites[0]!;
    // Premier relais au plus de la vie nominale du pneu (relais égaux), puis fin de course calculée comme après un arrêt (avant : un
    // seul relais sur toute la course).
    if (h0 > 0) for (const p of partants) {
      const v = e.voitures[p.id]!; const b = meilleurPneu(h0, tours);
      if (b !== 'intermediaire' && b !== 'pluie') continue;
      if (p.strategieImposee) continue; // D-208 : choix du joueur, même sur piste mouillée
      const vie = COMPOSES[b].vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, p.fEstime ?? p.fReel));
      const premier = Math.ceil(tours / Math.max(1, Math.ceil(tours / vie)));
      v.composes = [b]; v.plan = [tours];
      if (premier < tours) replanifier(e, v, p, premier, tours - premier, b);
    }
  }
  if (circuit.exigencePhysique !== undefined) e.exigencePhysique = circuit.exigencePhysique;
  if (circuit.temperatureC !== undefined) e.temperatureC = circuit.temperatureC;
  for (const p of partants) { p.fBase ??= p.fReel / facteurConsigneUsure(p.consignes, p.chargeCircuit); nouveauTrain(e.voitures[p.id]!, p, tirage); }
  const parId = new Map(partants.map((p) => [p.id, p]));
  // 13e : `jusquAuTour` arrête la course à la fin de ce tour (aperçu de la course regardée en direct).
  const fin = jusquAuTour === undefined ? tours : Math.min(tours, jusquAuTour);
  while (e.tour < fin) avancerTour(e, parId, circuit, d1MasseS, tirage);
  if (e.tour >= tours) disqualifierComposes(e);
  for (const id of grille) { const pos = e.ordre.indexOf(id); if (pos >= 0) e.voitures[id]!.positionsGagnees = grille.indexOf(id) - pos; }
  return e;
}
