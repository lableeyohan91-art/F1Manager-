/**
 * D-209 (fiche docs/systemes/fiche-qualifications-jouables.md) — qualifications Q1, Q2, Q3 avec chronomètre. Fonction pure : les sorties
 * en piste viennent des plans (stratège, ou joueur) et des ordres donnés en direct (envoyer, rappeler) ; le hasard passe par `tirage`.
 * Le même calcul sert à la simulation et à la séance regardée (arrêtée à un instant `jusqua`).
 */
import { COMPOSES, METEO, METEO_PISTE, MULTIPLICATEUR_ALEA_PLUIE, QUALIFS, QUALIF_CHRONO, TRAINS } from '../../balance/course';
import { NOTE_MAX } from '../../balance/personnages';
import type { Flux } from '../../core/hasard';
import { meilleurPneu, penaliteHumidite } from './course-piste';
import type { Compose, Train } from './course-tours';
import { meilleurTrain } from './trains';

export interface PiloteQualif {
  id: string; ecurie: string;
  /** Avance en conditions de qualification (% du tour, positif = plus rapide), comme pour l'ancien calcul. */
  rythme: number; regularite: number; facteurErreur?: number;
  /** Erreur du radar du stratège (1 = moyen). */
  bruitRadar?: number;
}
import type { OrdreQualif, SortieQualifPrevue } from '../../model/types';
type SortiePrevue = SortieQualifPrevue;
/** Plans par pilote et par séance (index 0 = Q1). Absent ou null : plan du stratège. */
export type PlansQualif = Record<string, (SortiePrevue[] | null | undefined)[]>;

export interface TourLance { pilote: string; seance: number; sortie: number; debutS: number; finS: number; tempsPct: number | null; trafic: boolean; erreur: boolean; compose: Compose; /** D-213 : usure du train au début du tour (tours-équivalents). */ usureTrain: number }
export interface SortieFaite { pilote: string; seance: number; departS: number; finS: number; tours: TourLance[]; interrompue?: 'rouge' | 'rappel'; compose: Compose; neuf: boolean }
export interface SeanceQualif { numero: number; participants: string[]; sorties: SortieFaite[]; rougeS: number | null; classement: { pilote: string; meilleur: number | null }[]; elimines: string[] }
export interface ResultatQualif { grille: string[]; temps: Record<string, number>; seances: SeanceQualif[]; humidites: number[]; /** D-213 : trains de chaque pilote après les qualifications (pour la course). */ trains: Record<string, Train[]>; /** Trains de chaque pilote avant les qualifications (après les essais libres). */ trainsDepart: Record<string, Train[]> }

/** Instant absolu (s depuis le début de Q1) du début de la séance `s` (0 = Q1). */
export function debutSeanceS(s: number): number {
  const C = QUALIF_CHRONO;
  let t = 0;
  for (let k = 0; k < s; k++) t += (C.dureesMin[k]! + (C.pausesMin[k] ?? 0)) * 60;
  return t;
}
const dureeS = (s: number) => QUALIF_CHRONO.dureesMin[s]! * 60;

/**
 * Humidité de la piste à chaque minute des qualifications (veille de la course, même climat du mois `pluieMois`). Même modèle que la
 * course (monte vers l'intensité de l'averse, sèche ensuite), ramené à la minute avec le temps du tour.
 */
export function humiditesQualif(pluieMois: number, tempsTourS: number, tirage: Flux): number[] {
  const C = QUALIF_CHRONO, M = METEO_PISTE;
  // Minutes jusqu'à la fin de Q3, plus la marge d'un drapeau rouge par séance.
  const total = Math.ceil((debutSeanceS(2) + dureeS(2) + 3 * C.repriseS) / 60) + 1;
  const toursParMinute = 60 / tempsTourS;
  const monteeMin = 1 - (1 - M.montee) ** toursParMinute, sechageMin = M.sechage * toursParMinute;
  let debut = -1, fin = -1, intensite = 0;
  if (tirage.chance(pluieMois * C.partPluieDebut)) { debut = 0; fin = tirage.chance(METEO.secheEnCours) ? Math.floor(tirage.suivant() * total) : total + 1; intensite = M.intensite[0] + tirage.suivant() * (M.intensite[1] - M.intensite[0]); }
  else if (tirage.chance(pluieMois * C.partAverse)) {
    debut = Math.floor(tirage.suivant() * total);
    fin = debut + C.averseDureeMin[0] + Math.floor(tirage.suivant() * (C.averseDureeMin[1] - C.averseDureeMin[0] + 1));
    intensite = M.intensite[0] + tirage.suivant() * (M.intensite[1] - M.intensite[0]);
  }
  const h: number[] = [];
  for (let m = 0; m < total; m++) {
    const pluie = m >= debut && m < fin && debut >= 0;
    const avant = m === 0 ? (pluie ? intensite : 0) : h[m - 1]!;
    h.push(pluie ? avant + (intensite - avant) * monteeMin : Math.max(0, avant - sechageMin));
  }
  return h;
}
const hA = (h: number[], tS: number) => h[Math.max(0, Math.min(h.length - 1, Math.floor(tS / 60)))]!;

/** D-225 : voiture en piste pendant une séance (sortie : tour de sortie, tours lancés, tour de rentrée). */
export interface FenetrePiste { pilote: string; departS: number; finS: number; lances: { debutS: number; finS: number }[] }

/** D-225 : position en piste (part du tour parcourue) d'une voiture à l'instant t, et si elle roule lentement (tour de sortie ou de rentrée). */
export function positionEnPiste(f: FenetrePiste, t: number, tempsTourS: number): { x: number; lente: boolean } | null {
  if (t < f.departS || t >= f.finS) return null;
  const premier = f.lances[0]?.debutS ?? f.finS;
  if (t < premier) return { x: (t - f.departS) / Math.max(1, premier - f.departS), lente: true };
  for (const l of f.lances) if (t >= l.debutS && t < l.finS) return { x: (t - l.debutS) / tempsTourS, lente: false };
  const fin = f.lances.at(-1)?.finS ?? premier;
  return { x: (t - fin) / Math.max(1, f.finS - fin), lente: true };
}

/** D-225 : voiture juste devant (à moins de `proximite` tour) pendant un tour lancé : 'lente', 'rapide' ou rien. */
export function voitureDevant(fenetres: FenetrePiste[], l: { debutS: number; finS: number }, pilote: string, tempsTourS: number): 'lente' | 'rapide' | null {
  const C = QUALIF_CHRONO;
  let rapide = false;
  for (let k = 0; k < C.echantillons; k++) {
    const t = l.debutS + ((k + 0.5) / C.echantillons) * (l.finS - l.debutS), x = (t - l.debutS) / tempsTourS;
    for (const g of fenetres) {
      if (g.pilote === pilote) continue;
      const y = positionEnPiste(g, t, tempsTourS);
      if (!y) continue;
      const ecart = y.x - x;
      if (ecart > 0 && ecart <= C.proximite) { if (y.lente) return 'lente'; rapide = true; }
    }
  }
  return rapide ? 'rapide' : null;
}

/**
 * D-225 : gêne attendue (% du tour, perte moyenne) d'une sortie à `departS` avec `tours` tours lancés, face aux sorties connues des
 * autres pilotes ; Infinity si les tours ne tiennent pas dans la séance (durée `D`, s). Sert au stratège (D-225 A) et, depuis D-250, à
 * l'écran du joueur (même calcul, même erreur d'estimation).
 */
export function geneAttendue(fenetres: FenetrePiste[], pilote: string, departS: number, tours: number, tempsTourS: number, D: number): number {
  const C = QUALIF_CHRONO;
  if (departS + tempsTourS * (C.facteurSortie + tours) > D) return Infinity;
  let perte = 0;
  for (let k = 0; k < tours; k++) {
    const debut = departS + tempsTourS * (C.facteurSortie + k);
    const v = voitureDevant(fenetres, { debutS: debut, finS: debut + tempsTourS }, pilote, tempsTourS);
    perte += v === 'lente' ? C.geneLente * (C.perteTraficMin + C.perteTraficMax) / 2 : v === 'rapide' ? C.geneRapide * C.perteRapideMax / 2 : 0;
  }
  return perte;
}

/**
 * Plan du stratège pour une séance : sorties à `planSorties` de la séance, la dernière sur un train neuf avec `toursDerniereSortie` tours
 * lancés (D-213 : les trains sont comptés, une sortie de plus n'est plus gratuite) ; une seule, tardive, en Q1 pour une voiture nettement au-dessus de la
 * limite d'élimination ; première sortie avancée si son radar (avec erreur) annonce la pluie dans les `horizonRadarMin` minutes.
 */
export function planStratege(p: PiloteQualif, s: number, rangRythme: number, limite: number, h: number[], tirage: Flux, occupation?: (departS: number, tours: number) => number): SortiePrevue[] {
  const C = QUALIF_CHRONO, D = dureeS(s), t0 = debutSeanceS(s);
  // D-367 : erreur sur le moment et l'intensité de la pluie (un seul tirage, comme avant), plus de pluie inventée sur une piste sèche.
  const radar = (m: number) => {
    const z = tirage.normale(0, 1), k = (p.bruitRadar ?? 1) * (m / C.horizonRadarMin);
    return hA(h, Math.max(0, t0 + (m + z * C.radarDecalageMin * k) * 60)) * Math.max(0, 1 + z * METEO_PISTE.sigmaBase * (p.bruitRadar ?? 1) * (1 + m / C.horizonRadarMin));
  };
  const pluieAnnoncee = radar(C.horizonRadarMin) - hA(h, t0) >= METEO_PISTE.seuilHumide;
  // D-225 (A) : chaque sortie décalée vers le moment le moins encombré (voitures déjà annoncées, estimées avec erreur), en pesant la
  // piste qui s'améliore (sortir plus tôt coûte un peu de temps au tour).
  const placer = (x: number, tours: number): number => {
    if (!occupation) return Math.round(x * D);
    let best = Math.round(x * D), cout = Infinity;
    for (const dx of C.decalages) {
      const depart = Math.round(Math.min(0.95, Math.max(0, x + dx)) * D);
      const o = occupation(depart, tours);
      if (!Number.isFinite(o)) continue; // les tours ne tiendraient pas avant le damier
      const c = Math.max(0, o + tirage.normale(0, C.erreurAffluence)) - C.evolutionParMinute * (depart / 60);
      if (c < cout) { cout = c; best = depart; }
    }
    return best;
  };
  if (s === 0 && rangRythme <= limite - C.margeUneSortie && !pluieAnnoncee) return [{ departS: placer(C.planUneSeule, C.toursDerniereSortie), tours: C.toursDerniereSortie }];
  return C.planSorties.map((x, i) => {
    const tours = i === C.planSorties.length - 1 ? C.toursDerniereSortie : 1;
    return { departS: i === 0 && pluieAnnoncee ? 0 : placer(x, tours), tours };
  });
}

/**
 * Les trois séances. `tempsTourS` : temps de référence d'un tour (s) ; `risque` : risque d'accident du circuit (drapeau rouge) ; `sigma` :
 * aléa de tour (% du tour) ; `jusqua` : instant absolu (s depuis le début de Q1) où arrêter (séance regardée) — les tours non finis à cet
 * instant ne comptent pas encore.
 */
export function qualifierChrono(pilotes: PiloteQualif[], tempsTourS: number, h: number[], plans: PlansQualif, ordres: OrdreQualif[], risque: number, sigma: number, tirage: (cle: string) => Flux, jusqua = Infinity, trainsDepart: Record<string, Train[]> = {}, /** D-250 : séance (0 = Q1) calculée sans drapeau rouge (prévision affichée au joueur) */ sansRouge = -1): ResultatQualif {
  const C = QUALIF_CHRONO;
  const parId = new Map(pilotes.map((p) => [p.id, p]));
  // D-213 : trains de chaque pilote (après les essais libres), usés au fil des sorties. Sans trains donnés : neufs à volonté (bancs).
  const trains = new Map(pilotes.map((p) => [p.id, (trainsDepart[p.id] ?? []).map((t) => ({ ...t }))]));
  const avecTrains = Object.keys(trainsDepart).length > 0;
  /** Train d'une sortie : composé (choisi, ou selon l'humidité au départ) ; neuf, ou le plus usé disponible pour garder les neufs. */
  const monter = (id: string, departAbs: number, sp: SortiePrevue, derniere: boolean): { compose: Compose; usure: number; neuf: boolean; indice: number } => {
    const humide = hA(h, departAbs), best = meilleurPneu(humide, QUALIFS.q3);
    const compose: Compose = sp.compose ?? (best === 'pluie' || best === 'intermediaire' ? best : 'tendre');
    if (!avecTrains) return { compose, usure: 0, neuf: true, indice: -1 };
    const t = trains.get(id)!;
    const neuf = sp.train ? sp.train === 'neuf' : derniere; // stratège : un train neuf pour la dernière sortie de la séance
    let i = -1;
    if (neuf) i = meilleurTrain(t, compose);
    else t.forEach((x, k) => { if (x.compose === compose && (i < 0 || x.usure > t[i]!.usure)) i = k; });
    if (i < 0) { t.push({ compose, usure: 0 }); i = t.length - 1; } // plus aucun train de ce composé : cas des pneus de pluie, comptés à part (porteur : toujours en nombre suffisant)
    return { compose, usure: t[i]!.usure, neuf: t[i]!.usure <= 0, indice: i };
  };
  const q3 = Math.min(QUALIFS.q3, pilotes.length), elim = Math.max(0, Math.floor((pilotes.length - q3) / 2));
  const tailles = [pilotes.length, pilotes.length - elim, q3];
  let restants = pilotes.map((p) => p.id);
  const seances: SeanceQualif[] = [], meilleurs: Record<string, number> = {};
  const eliminesParSeance: string[][] = [];
  for (let s = 0; s < 3; s++) {
    const t0 = debutSeanceS(s), D = dureeS(s);
    if (t0 > jusqua) break;
    const fr = tirage(`rouge|q${s + 1}`);
    const rougeS = s !== sansRouge && fr.chance(C.rougeParSeance * risque / C.risqueReference) ? Math.round((C.rougeEntre[0] + fr.suivant() * (C.rougeEntre[1] - C.rougeEntre[0])) * D) : null;
    const limite = s < 2 ? tailles[s + 1]! : q3;
    const rangs = [...restants].sort((a, b) => parId.get(b)!.rythme - parId.get(a)!.rythme || (a < b ? -1 : 1));
    // 1. Fenêtres en piste (elles ne dépendent que des plans et des ordres, pas des temps) : traffic calculable ensuite.
    const fenetres: { pilote: string; departS: number; finS: number; lances: { debutS: number; finS: number }[]; tours: 1 | 2; interrompue?: 'rouge' | 'rappel'; compose: Compose; usure: number; neuf: boolean; indice: number }[] = [];
    const devant = (l: { debutS: number; finS: number }, pilote: string) => voitureDevant(fenetres, l, pilote, tempsTourS);
    for (const id of restants) {
      const p = parId.get(id)!;
      // D-225 (A) : affluence d'après les sorties déjà annoncées des autres pilotes (fenêtres calculées avant celle-ci).
      // D-225 : gêne attendue (% du tour) d'une sortie à cet instant, face aux sorties déjà annoncées des autres pilotes.
      const occupation = (departS: number, tours: number) => geneAttendue(fenetres, id, departS, tours, tempsTourS, D);
      const prevues = (plans[id]?.[s] ?? planStratege(p, s, rangs.indexOf(id) + 1, limite, h, tirage(`plan|${id}|q${s + 1}`), occupation)).slice().sort((a, b) => a.departS - b.departS);
      const mesOrdres = ordres.filter((o) => o.pilote === id && o.seance === s + 1).sort((a, b) => a.tempsS - b.tempsS);
      // Ordres « envoyer » : une sortie de plus à cet instant (les sorties prévues après restent).
      for (const o of mesOrdres) if (o.action === 'envoyer') prevues.push({ departS: o.tempsS, tours: o.tours ?? 1, ...(o.compose ? { compose: o.compose } : {}), ...(o.train ? { train: o.train } : {}) });
      prevues.sort((a, b) => a.departS - b.departS);
      let libre = 0, faites = 0;
      const queue = [...prevues];
      while (queue.length && faites < C.sortiesMax) {
        const sp = queue.shift()!;
        let depart = Math.max(sp.departS, libre);
        if (rougeS !== null && depart >= rougeS && depart < rougeS + C.repriseS) depart = rougeS + C.repriseS; // chronomètre arrêté : on attend la reprise
        if (depart >= D + (rougeS !== null ? C.repriseS : 0)) break;
        const sortie = tempsTourS * C.facteurSortie;
        const lances: { debutS: number; finS: number }[] = [];
        let t = depart + sortie;
        const finSeance = D + (rougeS !== null ? C.repriseS : 0);
        for (let k = 0; k < sp.tours; k++) { if (t >= finSeance) break; lances.push({ debutS: t, finS: t + tempsTourS }); t += tempsTourS; }
        let fin = t + tempsTourS * C.facteurRentree;
        let interrompue: 'rouge' | 'rappel' | undefined;
        // Rappel au garage : la sortie s'arrête, le tour lancé en cours ne compte pas.
        const rappel = mesOrdres.find((o) => o.action === 'rappeler' && o.tempsS > depart && o.tempsS < fin);
        if (rappel) { interrompue = 'rappel'; fin = rappel.tempsS + tempsTourS * C.facteurRentree / 2; lances.splice(0, lances.length, ...lances.filter((l) => l.finS <= rappel.tempsS)); }
        // Drapeau rouge : tours en cours perdus, la sortie est rendue et reprend à la reprise.
        if (rougeS !== null && depart < rougeS && fin > rougeS && !interrompue) {
          interrompue = 'rouge';
          const gardes = lances.filter((l) => l.finS <= rougeS);
          lances.splice(0, lances.length, ...gardes);
          fin = rougeS;
          queue.unshift({ departS: rougeS + C.repriseS, tours: sp.tours });
          faites--;
        }
        // Train monté : la sortie l'use (tour de sortie, tours lancés faits, tour de rentrée), même interrompue.
        // Dernière sortie : plus aucune prévue, ou la suivante ne pourra pas partir avant le damier (garage compris), ou nombre maximal atteint.
        const suivante = queue[0], derniere = !suivante || faites + 1 >= C.sortiesMax || Math.max(suivante.departS, fin + C.garageMinS) >= finSeance;
        const tr = monter(id, t0 + depart, sp, derniere);
        if (tr.indice >= 0) trains.get(id)![tr.indice]!.usure += (2 + lances.length) * TRAINS.usureParTourQualif;
        fenetres.push({ pilote: id, departS: depart, finS: fin, lances, tours: sp.tours, ...(interrompue ? { interrompue } : {}), compose: tr.compose, usure: tr.usure, neuf: tr.neuf, indice: tr.indice });
        faites++;
        libre = fin + C.garageMinS;
      }
    }
    // 2. Temps des tours lancés (trafic selon les voitures en piste au même moment, piste qui s'améliore, humidité, erreur).
    const sorties: SortieFaite[] = [];
    const sortiesDuPilote = new Map<string, number>();
    fenetres.forEach((f, i) => {
      const p = parId.get(f.pilote)!;
      // Audit final (25/12) : le tirage est repéré par le rang de la sortie DU PILOTE, pas par son rang parmi toutes les sorties ; sinon
      // envoyer une autre voiture en piste changeait les temps déjà affichés des autres (on pouvait « relancer les dés » de la grille).
      const rang = sortiesDuPilote.get(f.pilote) ?? 0;
      sortiesDuPilote.set(f.pilote, rang + 1);
      const ff = tirage(`${f.pilote}|q${s + 1}|s${rang}`);
      const tourLance = (l: { debutS: number; finS: number }, k: number): TourLance => {
        const debutAbs = t0 + l.debutS, humide = hA(h, debutAbs);
        // D-213 : composé et usure du train monté (tour de sortie, puis chaque tour lancé déjà fait) ; un train usé est plus lent.
        const compose = f.compose, usureTour = f.usure + TRAINS.usureParTourQualif * (1 + k), kc = COMPOSES[compose];
        const erreur = ff.chance(Math.max(0, QUALIFS.erreurBase + (NOTE_MAX - p.regularite) * QUALIFS.erreurParPoint) * (p.facteurErreur ?? 1));
        const voisin = devant(l, f.pilote);
        const trafic = voisin !== null && ff.chance(voisin === 'lente' ? C.geneLente : C.geneRapide);
        const tirPerte = ff.suivant(); // toujours tiré : les tirages suivants ne dépendent pas de la gêne
        const perte = !trafic ? 0 : voisin === 'lente' ? C.perteTraficMin + tirPerte * (C.perteTraficMax - C.perteTraficMin) : tirPerte * C.perteRapideMax;
        const temps = -p.rythme + ff.normale(0, sigma * (1 + (MULTIPLICATEUR_ALEA_PLUIE - 1) * humide)) + (erreur ? QUALIFS.perteErreur : 0) + perte
          - C.evolutionParMinute * (debutAbs / 60) + penaliteHumidite(compose, humide) + kc.ecart + kc.usure * usureTour;
        return { pilote: f.pilote, seance: s + 1, sortie: i, debutS: l.debutS, finS: l.finS, tempsPct: t0 + l.finS <= jusqua ? temps : null, trafic, erreur, compose, usureTrain: usureTour };
      };
      const tours: TourLance[] = f.lances.map((l, k) => tourLance(l, k));
      // D-225 (B) : dernier tour gêné (trafic ou erreur) : le pilote le refait aussitôt s'il peut le boucler avant le damier (et sans
      // drapeau rouge pendant ce tour) ; un tour de plus sur le train.
      const finSeanceRel = D + (rougeS !== null ? C.repriseS : 0);
      for (let r = 0; r < C.toursRefaitsMax && !f.interrompue; r++) {
        const dernier = tours.at(-1);
        if (!dernier || !(dernier.trafic || dernier.erreur)) break;
        const l = { debutS: dernier.finS, finS: dernier.finS + tempsTourS };
        if (l.finS > finSeanceRel || (rougeS !== null && l.debutS < rougeS && l.finS > rougeS)) break;
        tours.push(tourLance(l, tours.length));
        f.finS = l.finS + tempsTourS * C.facteurRentree;
        if (f.indice >= 0) trains.get(f.pilote)![f.indice]!.usure += TRAINS.usureParTourQualif;
      }
      sorties.push({ pilote: f.pilote, seance: s + 1, departS: f.departS, finS: f.finS, tours, ...(f.interrompue ? { interrompue: f.interrompue } : {}), compose: f.compose, neuf: f.neuf });
    });
    const meilleur = (id: string) => { const t = sorties.filter((x) => x.pilote === id).flatMap((x) => x.tours).map((x) => x.tempsPct).filter((x): x is number => x !== null); return t.length ? Math.min(...t) : null; };
    const classement = restants.map((id) => ({ pilote: id, meilleur: meilleur(id) }))
      .sort((a, b) => (a.meilleur ?? Infinity) - (b.meilleur ?? Infinity) || parId.get(b.pilote)!.rythme - parId.get(a.pilote)!.rythme || (a.pilote < b.pilote ? -1 : 1));
    for (const c of classement) if (c.meilleur !== null) meilleurs[c.pilote] = c.meilleur;
    const fini = t0 + D <= jusqua;
    const garde = s < 2 ? tailles[s + 1]! : classement.length;
    const elimines = fini && s < 2 ? classement.slice(garde).map((c) => c.pilote) : [];
    seances.push({ numero: s + 1, participants: [...restants], sorties, rougeS, classement, elimines });
    eliminesParSeance.unshift(s < 2 ? elimines : classement.map((c) => c.pilote));
    if (!fini) break;
    restants = classement.slice(0, garde).map((c) => c.pilote);
  }
  // Grille : Q3 dans l'ordre, puis les éliminés de Q2, puis ceux de Q1 (dans leur ordre de séance).
  const vus = new Set<string>(), grille: string[] = [];
  for (const g of eliminesParSeance) for (const id of g) if (!vus.has(id)) { vus.add(id); grille.push(id); }
  for (const id of restants) if (!vus.has(id)) { vus.add(id); grille.push(id); }
  return { grille, temps: meilleurs, seances, humidites: h, trains: Object.fromEntries(trains), trainsDepart: Object.fromEntries(pilotes.map((p) => [p.id, (trainsDepart[p.id] ?? []).map((t) => ({ ...t }))])) };
}
