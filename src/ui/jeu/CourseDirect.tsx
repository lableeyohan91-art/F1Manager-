/**
 * Phase 13e (fiche docs/systemes/phase-13e-course-en-direct.md) — la course regardée en direct, tour par tour. L'écran ne calcule rien :
 * il demande au moteur l'aperçu de la course à la fin d'un tour (`apercuGrandPrix`, sans rien modifier) et envoie les ordres du joueur
 * par la commande commune `course.ordre`. Le résultat final est le même calcul que ce que le joueur a regardé.
 */
import { ordF, ordM, virgule } from './libelles';
import { ChoixReaction, lireReaction, type ReactionMoment } from './lecture';
import { useEffect, useRef, useState } from 'preact/hooks';
import { apercuGrandPrix, ingenieurDe, meilleurPneu, radarEnMots, penaliteHumidite, bilanOrdre, enDuelDe, probaSortie, briefingCourse, humidite, motHumidite, radarEcurie, siArretMaintenant, tableauPilote, moisDeSemaine, montantSansObjectif, objectifsGP, propositionsCourse, resumeTrains, table, TABLES, type ApercuCourse, type ConsignesCourse, type Ecurie, type GrandPrix, type ModeCourse, type PropositionCourse } from '../../engine';
import { Portrait } from './Portrait';
import { commander, ecurieJoueur, nom, nomCircuit, personne, type Partie } from './partie';
import { PisteDirect } from './PisteDirect';
import { MeteoDirect } from './MeteoDirect';
import { StrategiePlans } from './StrategiePlans';
import { allureDe, CommandesCourse, toursDepense, type OngletCommandes } from './CommandesCourse';
import { PanneauDuel } from './PanneauDuel';
import type { Compose } from '../../engine/systems/saison/course-tours';
import { CONSIGNES, DEGATS, HUMAIN_COURSE, METEO_PISTE, RESSOURCES } from '../../engine/balance/course';
import { imageDecor, imageFond } from './Fonds';
import { PreparationCourse, type OngletPrep } from './PreparationCourse';

const PNEU: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', pluie: 'P', intermediaire: 'I' };
const TYPE_NZ: Record<string, string> = { sc: 'Voiture de sécurité', vsc: 'VSC', rouge: 'Drapeau rouge' };

interface Fait { tour: number; texte: string; alerte?: boolean }

/**
 * Vitesses de lecture (D-205, porteur) : multiples du temps réel d'un tour (x1 = un tour dure autant qu'en vrai, ≈ 1 min 30), puis
 * « maximum » (`TOUR_MIN_MS` par tour). Par défaut x8 : une course de 60 tours dure ≈ 10 min.
 */
const VITESSES = [1, 2, 4, 8, 16, 32, 64, 128] as const;
const VITESSE_DEFAUT = 8;
const VITESSE_MAX = 0; // code de « maximum »
/** D-262 : seuils d'alerte (retour en ×1) : pneus à moins de `toursAvantFalaise` tours de la falaise (estimation) ; batterie sous `batterieVide` (part : simple fait depuis D-368, sans retour en ×1). */
/** `toursAvantArret` : un arrêt prévu en pneus inadaptés à la piste est signalé autant de tours avant (relecture interface, 22/12). */
const ALERTES_COURSE = { toursAvantFalaise: 3, batterieVide: 0.1, toursAvantArret: 2 };
/** D-265 : niveaux de risque de sortie annoncés par l'ingénieur (probabilité par tour) : « élevé » à partir de `eleve`, « très élevé » à
 * partir de `tresEleve` ; en dessous de `faible`, rien n'est dit. Le joueur voit un niveau, jamais le chiffre (D-264). */
const ALERTES_SORTIE = { faible: 0.002, eleve: 0.01, tresEleve: 0.04 };
const NIVEAU_SORTIE = ['', 'faible', 'élevé', 'très élevé'] as const;
/** Niveau de risque de sortie (0 : aucun, 1 faible, 2 élevé, 3 très élevé) d'une voiture au tour en cours. */
function niveauSortie(ap: ApercuCourse, id: string): number {
  const v = ap.etat.voitures[id], p = ap.partants.find((x) => x.id === id);
  if (!v || !p || !v.enCourse) return 0;
  const pr = probaSortie(v.composes[v.relais] as 'tendre', humidite(ap.etat, Math.max(1, ap.tour)), p.pluiePilote, CONSIGNES.conduite[p.consignes.conduite].incident);
  return pr >= ALERTES_SORTIE.tresEleve ? 3 : pr >= ALERTES_SORTIE.eleve ? 2 : pr >= ALERTES_SORTIE.faible ? 1 : 0;
}
/**
 * D-266 (porteur, 04/12 : « pour l'instant, réduis leur nombre ») : un duel ne repasse en ×1 que s'il compte — l'écart se resserre
 * (l'attaquant a repris plus de `resserrementS` s au défenseur sur les `toursResserrement` derniers tours), la même paire n'a pas eu
 * d'alerte depuis `delaiPaire` tours et le même pilote depuis `delaiPilote` tours. Les autres duels restent dans la liste des faits.
 * Mesuré (tools/compter-duels.mts, 3 écuries × 3 GP) : 9 à 15 alertes de duel par course → 3 à 6.
 */
const ALERTES_DUEL = { toursResserrement: 2, resserrementS: 0.05, delaiPaire: 10, delaiPilote: 5 };
/** D-267 (porteur, 04/12) : perte par tour d'un aileron abîmé (arrondie au dixième). D-368 (porteur, 27/12) : dans la fenêtre du stand, sans
 * arrêt encore prévu, on compare aussi rester en piste jusqu'à l'arrivée et un arrêt exprès (le testeur s'arrêtait à perte). */
const perteAileronS = (tempsTourS: number) => ((tempsTourS * DEGATS.perteAileronPct) / 100).toFixed(1).replace('.', ',');
const TOUR_MIN_MS = 125; // durée d'un tour à la vitesse maximale (8 tours par seconde)
/** Réaction aux moments importants (neutralisation, météo, arrêt d'un voisin, proposition du stratège). */

/**
 * D-338 (lot 2) — la radio : l'ingénieur de piste de chaque pilote du joueur (son prénom, son calme) et le caractère du pilote. Un ingénieur
 * au sang-froid ≥ `calme` parle posément ; un pilote au tempérament ≥ `vif` répond sèchement. Textes choisis selon les notes, sans hasard.
 */
export interface Radio { ingenieur: string | null; calme: boolean; vif: boolean }
const SEUILS_RADIO = { calme: 14, vif: 14 };
const voix = (r: Radio | undefined, pilote: string) => `${r?.ingenieur ?? 'Ingénieur'} (ingénieur de ${pilote})`;

/** Ce qui s'est passé entre deux aperçus, vu du joueur (ses pilotes, les neutralisations, la météo, les arrêts de ses adversaires directs). */
function faitsDuTour(avant: ApercuCourse, apres: ApercuCourse, nosPilotes: string[], court: (id: string) => string, duelCompte: (attaquant: string, defenseur: string, pilote: string, t: number) => boolean, radios: Record<string, Radio> = {}, dejaDit: Set<string> = new Set()): Fait[] {
  const t = apres.tour, f: Fait[] = [];
  const nz = apres.etat.neutralisations[apres.etat.neutralisations.length - 1];
  if (apres.etat.neutralisations.length > avant.etat.neutralisations.length && nz) f.push({ tour: t, texte: `${TYPE_NZ[nz.type]} (${nz.cause === 'debris' ? 'débris' : `${nz.cause === 'incident' ? 'accident' : 'panne'} de ${court(nz.pilote ?? '')}`})`, alerte: true });
  for (const id of nosPilotes) {
    const a = avant.etat.voitures[id], b = apres.etat.voitures[id];
    if (!a || !b) continue;
    if (a.enCourse && !b.enCourse) { f.push({ tour: t, texte: `${court(id)} abandonne`, alerte: true }); continue; }
    const pa = avant.etat.ordre.indexOf(id) + 1, pb = apres.etat.ordre.indexOf(id) + 1;
    if (b.relais > a.relais) f.push({ tour: t, texte: `${court(id)} s'arrête : pneus ${b.composes[b.relais]} (${pb}e)` });
    // D-240 : aileron avant abîmé dans un accrochage ; changé pendant un arrêt.
    if (b.aileronAbime && !a.aileronAbime) f.push({ tour: t, alerte: true, texte: `${court(id)} abîme son aileron avant dans un accrochage : environ ${perteAileronS(apres.tempsS)} s perdues par tour ; le changer à l'arrêt coûte ${DEGATS.changementAileronS} s de plus` });
    if ((b.ailerons ?? 0) > (a.ailerons ?? 0)) f.push({ tour: t, texte: `${court(id)} : aileron avant changé pendant l'arrêt` });
    // D-208 : consigne d'équipe.
    // D-338 : la consigne passe par la radio ; la réponse du pilote dépend de son caractère.
    const r = radios[id], equipier = nosPilotes.find((x) => x !== id);
    if ((b.consigne?.cede ?? 0) > (a.consigne?.cede ?? 0)) f.push({ tour: t, texte: `${court(id)} laisse passer son coéquipier (consigne d'équipe). Radio — ${voix(r, court(id))} : « Laisse passer ${equipier ? court(equipier) : 'ton coéquipier'}, c'est la consigne. » ${court(id)} : « ${r?.vif ? 'Compris… mais je n’aime pas ça.' : 'Compris.'} »` });
    if (b.consigne?.desobeit && !a.consigne?.desobeit) f.push({ tour: t, alerte: true, texte: `${court(id)} refuse la consigne d'équipe (${b.consigne.desobeit.situation === 'attaque' ? 'il attaque son coéquipier' : b.consigne.desobeit.situation === 'ceder' ? 'il ne le laisse pas passer' : 'il ne décale pas son arrêt'}) ! Radio — ${voix(r, court(id))} : « ${b.consigne.desobeit.situation === 'attaque' ? 'On garde les positions' : b.consigne.desobeit.situation === 'ceder' ? `Laisse passer ${equipier ? court(equipier) : 'ton coéquipier'}` : 'On décale ton arrêt'}, s’il te plaît. » ${court(id)} : « ${r?.vif ? 'Non ! Je ne lève pas le pied !' : 'Désolé, je reste sur mon plan.'} »` });
    // D-338 : fin de course sous pression (podium, voiture à moins d'une seconde derrière) : l'ingénieur parle, une fois par course.
    const rangB = apres.etat.ordre.indexOf(id), derriere = apres.etat.ordre[rangB + 1], H = HUMAIN_COURSE;
    if (b.enCourse && derriere && t > apres.tours * (1 - H.finPression) && rangB < H.podium && !dejaDit.has(`pression|${id}`)) {
      const ecart = apres.etat.voitures[derriere]!.temps - b.temps;
      if (ecart < H.ecartPressionS) {
        dejaDit.add(`pression|${id}`);
        const s = ecart.toFixed(1).replace('.', ',');
        f.push({ tour: t, texte: `Radio — ${voix(r, court(id))} : « ${r?.calme ? `${court(derriere)} est à ${s} s. Reste calme, tu gères, une chose à la fois.` : `${court(derriere)} revient, il est à ${s} s ! Ne lâche rien !`} »` });
      }
    }
    // D-252 : un duel s'ouvre (attaque) ou une voiture ouvre un duel contre nous (défense).
    if (enDuelDe(b) && !enDuelDe(a)) f.push({ tour: t, alerte: duelCompte(id, apres.etat.ordre[pb - 2] ?? '', id, t), texte: `Duel : ${court(id)} attaque ${court(apres.etat.ordre[pb - 2] ?? '')} — choisissez son plan d’attaque dans sa carte (batterie ${Math.round((100 * b.reserve) / RESSOURCES.reserveBatterie)} %)` });
    const poursuivant = apres.etat.ordre[pb];
    if (poursuivant && !nosPilotes.includes(poursuivant) && enDuelDe(apres.etat.voitures[poursuivant]!) && !enDuelDe(avant.etat.voitures[poursuivant] ?? apres.etat.voitures[poursuivant]!)) f.push({ tour: t, alerte: duelCompte(poursuivant, id, id, t), texte: `Duel : ${court(poursuivant)} attaque ${court(id)} — choisissez sa réponse dans sa carte` });
    // D-265 : sortie de piste due aux pneus (événement avec sa cause) ; risque devenu élevé : retour en ×1, l'ingénieur prévient.
    if ((b.sorties ?? 0) > (a.sorties ?? 0)) f.push({ tour: t, alerte: true, texte: `${court(id)} sort de la piste : pneus ${LIB_GOMME[b.composes[b.relais] ?? ''] ?? ''} sur piste ${motHumidite(humidite(apres.etat, t))}${b.derniereSortie?.abandon ? ' — accident, abandon' : ' — tête-à-queue, il repart'}` });
    const nsA = niveauSortie(avant, id), nsB = niveauSortie(apres, id);
    if (b.enCourse && nsB >= 2 && nsB > nsA) f.push({ tour: t, alerte: true, texte: `Radio — ${voix(radios[id], court(id))} : « Piste glissante, risque de sortie ${NIVEAU_SORTIE[nsB]} avec ces pneus. »` });
    // D-262 : pneus presque usés, batterie vide : moments de décider (retour en ×1).
    const ta = tableauPilote(avant, id), tbp = tableauPilote(apres, id);
    // Relecture interface (22/12, lot 4) : pneus montés devenus inadaptés à la piste (même seuil que le stratège pour changer), et arrêt
    // prévu en pneus inadaptés ; une seule fois par relais. Information seulement : aucun ordre n'est donné (D-262).
    if (b.enCourse) {
      const h = humidite(apres.etat, t), monte = b.composes[b.relais] as Compose, mieux = meilleurPneu(h, apres.tours - t);
      const gain = (c: Compose) => penaliteHumidite(c, h) - penaliteHumidite(mieux, h);
      if (mieux !== monte && gain(monte) >= METEO_PISTE.seuilChangement && !dejaDit.has(`pneuMeteo|${id}|${b.relais}`)) {
        dejaDit.add(`pneuMeteo|${id}|${b.relais}`);
        f.push({ tour: t, alerte: true, texte: `${court(id)} : ses pneus ${LIB_GOMME[monte] ?? monte} ne conviennent plus à la piste ${motHumidite(h)} ; des ${mieux === 'pluie' ? 'pneus pluie' : LIB_GOMME[mieux] ?? mieux} seraient plus rapides (Stand).` });
      }
      const suivant = b.composes[b.relais + 1] as Compose | undefined, avantArret = (b.plan[b.relais] ?? 0) - b.tourRelais;
      const pt = apres.partants.find((x) => x.id === id);
      if (pt?.manuel && suivant && avantArret > 0 && avantArret <= ALERTES_COURSE.toursAvantArret && gain(suivant) >= METEO_PISTE.seuilChangement && !dejaDit.has(`arretMeteo|${id}|${b.relais}`)) {
        dejaDit.add(`arretMeteo|${id}|${b.relais}`);
        f.push({ tour: t, alerte: true, texte: `${court(id)} : arrêt prévu au tour ${t + avantArret} en ${suivant === 'pluie' ? 'pneus pluie' : LIB_GOMME[suivant] ?? suivant}, sur piste ${motHumidite(h)} : changez les pneus prévus dans Stand si besoin.` });
      }
    }
    if (ta && tbp && b.relais === a.relais && tbp.pneus.toursAvantFalaise <= ALERTES_COURSE.toursAvantFalaise && ta.pneus.toursAvantFalaise > ALERTES_COURSE.toursAvantFalaise) f.push({ tour: t, alerte: true, texte: `${court(id)} : pneus presque usés (≈ ${Math.max(0, Math.round(tbp.pneus.toursAvantFalaise))} tours avant la falaise, estimation)` });
    // D-267 (porteur, 04/12) : pas de panne sèche ; dès que le calcul de carburant devient négatif, l'ingénieur prévient (information).
    if (ta && tbp && b.enCourse && tbp.carburantMargeTours < 0 && ta.carburantMargeTours >= 0) f.push({ tour: t, alerte: true, texte: `Radio — ${voix(radios[id], court(id))} : « On devrait faire attention à l'essence. »` });
    // D-368 (testeur v1.99.28 : un ordre de batterie rapporte +0,02 place, rien) : simple fait, sans ralentir la course comme une alerte.
    if (ta && tbp && tbp.batterie.reserve / tbp.batterie.max <= ALERTES_COURSE.batterieVide && ta.batterie.reserve / ta.batterie.max > ALERTES_COURSE.batterieVide) f.push({ tour: t, texte: `${court(id)} : batterie presque vide (${Math.round((100 * tbp.batterie.reserve) / tbp.batterie.max)} %)` });
    if (b.depassements > a.depassements) f.push({ tour: t, texte: `${court(id)} dépasse ${court(apres.etat.ordre[pb] ?? '')} (${pb}e)` });
    else if (pb > pa && b.relais === a.relais) f.push({ tour: t, texte: `${court(id)} perd ${pb - pa} place${pb - pa > 1 ? 's' : ''} (${pb}e)` + (b.erreurs > a.erreurs ? ' après une erreur' : '') });
    else if (b.erreurs > a.erreurs) f.push({ tour: t, texte: `${court(id)} commet une petite erreur` + (radios[id]?.calme ? `. Radio — ${voix(radios[id], court(id))} : « Ce n’est rien, on repart. »` : '') });
    // Adversaires directs (juste devant ou juste derrière) qui s'arrêtent : moment de décider (undercut, couverture).
    for (const voisin of [avant.etat.ordre[pa - 2], avant.etat.ordre[pa]]) {
      if (!voisin || nosPilotes.includes(voisin)) continue;
      if (apres.etat.voitures[voisin]!.relais > avant.etat.voitures[voisin]!.relais) f.push({ tour: t, texte: `${court(voisin)}, juste ${voisin === avant.etat.ordre[pa - 2] ? 'devant' : 'derrière'} ${court(id)}, s'arrête`, alerte: true });
    }
  }
  // Relecture interface (22/12) : la météo en dernier, donc en tête une fois la liste inversée (avant : recouverte par les faits des pilotes) ;
  // « la piste sèche » se lisait « pneus secs possibles » alors qu'elle reste trop humide pour eux pendant plusieurs tours.
  if (apres.changementsMeteo.includes(t)) f.push({ tour: t, texte: (apres.changementsMeteo.filter((x) => x <= t).length % 2 === 1) !== apres.pluie ? 'Météo : la piste devient mouillée' : 'Météo : la piste s’assèche, mais elle reste trop humide pour les pneus secs pendant quelques tours', alerte: true });
  return f;
}

export function CourseDirect({ partie, gpId, terminer }: { partie: Partie; gpId: string; terminer: () => void }) {
  const m = partie.monde;
  const gp = table(m, TABLES.grandsPrix)[gpId] as unknown as GrandPrix;
  const e = ecurieJoueur(m)!;
  const [tour, setTour] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<number>(VITESSE_DEFAUT);
  const [reaction, setReaction] = useState<ReactionMoment>(lireReaction);
  // Avancement du tour en cours (0 à 1) : un changement de vitesse ou une pause ne fait pas recommencer le tour.
  const avance = useRef({ tour: -1, fraction: 0, debut: 0, duree: 1 });
  const [glisse, setGlisse] = useState({ depart: 0, duree: 1 });
  const [faits, setFaits] = useState<Fait[]>([]);
  // D-203 : mode de course (choisi avant le départ), propositions déjà présentées (au plus 4 par course).
  const [mode, setMode] = useState<ModeCourse | null>(gp.direct?.ordres.length ? (e.modeCourse ?? 'assiste') : null);
  const presentees = useRef<Set<string>>(new Set());
  const bilans = useRef<Set<string>>(new Set());
  const dejaDit = useRef<Set<string>>(new Set());
  const [enCours, setEnCours] = useState<(PropositionCourse & { tour: number }) | null>(null);
  // Refonte visuelle (29/11) : fenêtre ouverte par-dessus la course (stand, style, consigne, météo…).
  const [fenetre, setFenetre] = useState<Fenetre | null>(null);
  const [aileronStand, setAileronStand] = useState(true);
  // D-235 : page « Préparation course » avant le départ (sautée si la course a déjà commencé).
  const [prepare, setPrepare] = useState(!(gp.direct?.ordres.some((o) => o.tour > 1)));
  const [ongletPrep, setOngletPrep] = useState<OngletPrep>('preparation');
  const BUDGET_PROPOSITIONS = 4;
  const [, setVersion] = useState(0);
  const precedent = useRef<ApercuCourse | null>(null);
  // Audit du 04/12 (point 4) : chaque aperçu rejoue tout le Grand Prix (≈ 60 à 100 ms sur ordinateur en fin de course). Ils sont gardés
  // en mémoire par tour, tant que rien n'a changé : ni les ordres et choix de course (`gp.direct`), ni aucune commande du monde (compteur
  // d'événements). Le moindre changement vide la mémoire. Le bilan d'un ordre (`bilanOrdre`) n'y passe pas : il rejoue la course sans l'ordre.
  const memoire = useRef({ cle: '', apercus: new Map<number, ApercuCourse | null>() });
  const apercu = (k: number): ApercuCourse | null => {
    const cle = `${m.compteurs['evt'] ?? 0}|${JSON.stringify(gp.direct ?? null)}`, mem = memoire.current;
    if (mem.cle !== cle) { mem.cle = cle; mem.apercus.clear(); instantanes.current.clear(); }
    if (!mem.apercus.has(k)) mem.apercus.set(k, apercuGrandPrix(m, gpId, k));
    return mem.apercus.get(k)!;
  };
  // D-206 : temps cumulés de chaque voiture à la fin des tours déjà vus (derniers tours, tendance des écarts).
  const instantanes = useRef(new Map<number, Record<string, number>>());
  const a = apercu(tour);
  const tempsAu = (k: number): Record<string, number> | null => {
    if (k < 0) return null;
    let x = instantanes.current.get(k);
    if (!x) {
      const ap = apercu(k);
      if (!ap) return null;
      x = Object.fromEntries(Object.entries(ap.etat.voitures).map(([id, v]) => [id, v.temps]));
      instantanes.current.set(k, x);
    }
    return x;
  };
  /** Temps du tour `k` d'une voiture (s), arrêt compris. */
  const tempsTour = (id: string, k: number) => { const t1 = tempsAu(k)?.[id], t0 = tempsAu(k - 1)?.[id]; return t1 !== undefined && t0 !== undefined && k >= 1 ? t1 - t0 : null; };
  /** Évolution de l'écart avec une autre voiture sur les `n` derniers tours (s par tour, négatif = on se rapproche). */
  const tendance = (id: string, autre: string, n = 3) => {
    if (!a || a.tour < n + 1) return null;
    const g = (k: number) => { const x = tempsAu(k); return x && x[id] !== undefined && x[autre] !== undefined ? Math.abs(x[id]! - x[autre]!) : null; };
    const g1 = g(a.tour), g0 = g(a.tour - n);
    return g1 !== null && g0 !== null ? (g1 - g0) / n : null;
  };
  // D-266 : un duel ne déclenche une alerte que s'il compte (écart qui se resserre, délais entre deux alertes).
  const derniereAlerteDuel = useRef({ paire: new Map<string, number>(), pilote: new Map<string, number>() });
  const duelCompte = (att: string, def: string, pilote: string, t: number): boolean => {
    const D = ALERTES_DUEL, x1 = tempsAu(t), x0 = tempsAu(t - D.toursResserrement);
    if (!x1 || x1[att] === undefined || x1[def] === undefined) return false;
    if (x0 && x0[att] !== undefined && x0[def] !== undefined && x1[att]! - x1[def]! >= x0[att]! - x0[def]! - D.resserrementS) return false;
    const r = derniereAlerteDuel.current, cle = `${att}>${def}`;
    if (t - (r.paire.get(cle) ?? -Infinity) < D.delaiPaire || t - (r.pilote.get(pilote) ?? -Infinity) < D.delaiPilote) return false;
    r.paire.set(cle, t); r.pilote.set(pilote, t);
    return true;
  };
  const sec = (x: number) => `${x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
  /** Durée d'un tour à l'écran (ms) pour une vitesse. */
  const dureeTour = (x: number) => (x === VITESSE_MAX || !a ? TOUR_MIN_MS : Math.max(TOUR_MIN_MS, (a.tempsS * 1000) / x));
  /** Moment important : repasser en x1, mettre en pause, ou rien, selon le choix du joueur. */
  const momentImportant = () => { if (reaction === 'pause') setLecture(false); else if (reaction === 'x1') setVitesse(1); };
  const nosPilotes = a ? Object.entries(a.ecuries).filter(([, ec]) => ec === e.id).map(([id]) => id) : [];
  const court = (id: string) => personne(m, id)?.nom ?? id;
  // D-338 : qui parle à la radio (ingénieur affecté, son calme ; caractère du pilote).
  const radios: Record<string, Radio> = Object.fromEntries(nosPilotes.map((id) => {
    const ing = ingenieurDe(m, id), p = personne(m, id);
    return [id, { ingenieur: ing ? ing.prenom : null, calme: (ing?.traits['sangFroid'] ?? 0) >= SEUILS_RADIO.calme, vif: (p?.traits['temperament'] ?? 0) >= SEUILS_RADIO.vif }];
  }));
  const nomCourt = (ec: string) => (table(m, TABLES.ecuries)[ec] as unknown as Ecurie | undefined)?.nomCourt ?? ec;

  // Faits du tour et pause aux moments clés.
  useEffect(() => {
    if (!a) return;
    // Tous les tours écoulés depuis le dernier affiché (y compris après « +5 tours » ou « aller à l'arrivée »).
    let p = precedent.current;
    const nouveaux: Fait[] = [];
    if (p) for (let k = p.tour + 1; k <= a.tour; k++) {
      const x = apercu(k)!;
      nouveaux.push(...faitsDuTour(p, x, nosPilotes, court, duelCompte, radios, dejaDit.current));
      p = x;
    }
    // D-203, lot 9 : bilan vrai de chaque ordre, 5 tours après (et à l'arrivée) : la même course rejouée sans lui.
    (gp.direct?.ordres ?? []).forEach((o, i) => {
      if (!nosPilotes.includes(o.pilote)) return;
      // D-280 : un choix de duel d'un tour n'a pas de bilan (il y en aurait un par tour de duel).
      if (o.duelTour && !o.arret && !o.prolonger && !o.garderPneus && !o.consignes && !o.planRestant) return;
      for (const [cle, quand] of [[`${i}|5`, o.tour + 5], [`${i}|fin`, a.tours]] as const) {
        if (bilans.current.has(cle) || a.tour < quand || (cle.endsWith('|5') && quand >= a.tours)) continue;
        bilans.current.add(cle);
        const b = bilanOrdre(m, gpId, i, Math.min(a.tour, quand), apercuGrandPrix);
        if (!b) continue;
        const quoi = o.arret ? `arrêt au tour ${o.tour} (${o.arret})` : o.prolonger ? `relais prolongé au tour ${o.tour}` : o.garderPneus ? `pneus gardés au tour ${o.tour}` : `consignes du tour ${o.tour}`;
        const abandon = a.partants.length + 1; // un abandon compte comme une place après la dernière
        const d = (b.placeSans ?? abandon) - (b.place ?? abandon);
        nouveaux.push({ tour: a.tour, alerte: Math.abs(d) >= 2, texte: `Bilan ${cle.endsWith('fin') ? 'à l’arrivée' : 'après 5 tours'} — ${court(b.pilote)}, ${quoi} : ${Math.abs(b.tempsGagneS).toLocaleString('fr-FR')} s ${b.tempsGagneS >= 0 ? 'gagnées' : 'perdues'} et ${d > 0 ? `${d} place${d > 1 ? 's' : ''} gagnée${d > 1 ? 's' : ''}` : d < 0 ? `${-d} place${d < -1 ? 's' : ''} perdue${d < -1 ? 's' : ''}` : 'même place'} par rapport à la même course sans cette décision${b.place ? ` (${b.place}e au lieu de ${b.placeSans ?? 'abandon'}e)` : ''}.` });
      }
    });
    if (nouveaux.length) setFaits((x) => [...nouveaux.reverse(), ...x].slice(0, 80));
    if (lecture && nouveaux.some((x) => x.alerte)) momentImportant();
    precedent.current = a;
  }, [tour]);

  // Lecture automatique : le reste du tour en cours à la vitesse choisie (un changement de vitesse garde l'avancement du tour).
  useEffect(() => {
    const v = avance.current;
    if (v.tour !== tour) { v.tour = tour; v.fraction = 0; }
    if (!lecture || !a || a.tour >= a.tours) { if (lecture && a && a.tour >= a.tours) setLecture(false); setGlisse({ depart: v.fraction, duree: 0 }); return; }
    v.debut = performance.now(); v.duree = dureeTour(vitesse);
    const reste = (1 - v.fraction) * v.duree;
    setGlisse({ depart: v.fraction, duree: reste });
    const id = setTimeout(() => setTour((t) => t + 1), reste);
    return () => { clearTimeout(id); v.fraction = Math.min(1, v.fraction + (performance.now() - v.debut) / v.duree); };
  }, [lecture, tour, vitesse]);

  // Mode assisté : le stratège propose (pause), au plus BUDGET_PROPOSITIONS fois par course.
  useEffect(() => {
    if (!a || mode !== 'assiste') return;
    // Une proposition restée sans réponse pendant tout un tour n'est plus d'actualité (le bon moment est passé).
    if (enCours) {
      if (a.tour > enCours.tour) { setFaits((x) => [{ tour: a.tour, texte: enCours.type === 'neutralisation' ? `Sans réponse : le stratège a décidé seul pour ${court(enCours.pilote)} (voiture de sécurité).` : `Proposition non retenue, le moment est passé : ${enCours.texte}` }, ...x]); setEnCours(null); }
      return;
    }
    // Audit externe (I3) : les alertes (météo, neutralisation, drapeau rouge) ne comptent pas dans le budget ; seules les décisions au
    // choix du stratège (undercut, couverture, overcut) sont limitées à BUDGET_PROPOSITIONS par course.
    const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
    const faites = [...presentees.current].filter((k) => auChoix(k.split('|')[0]!)).length;
    const p = propositionsCourse(a, e.id, court).find((x) => !presentees.current.has(x.cle) && (!auChoix(x.type) || faites < BUDGET_PROPOSITIONS));
    if (p) { presentees.current.add(p.cle); setEnCours({ ...p, tour: a.tour }); if (lecture) momentImportant(); }
  }, [tour, mode]);

  if (!a) return <div class="carte"><p>Cette course ne peut pas être regardée en direct.</p><button class="btn" onClick={terminer}>Retour</button></div>;
  const decor = imageDecor(gp.circuit);
  if (!mode) return (
    <div class="course-ecran choix-mode" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,14,.95), rgba(8,10,14,.6)), url(${decor ?? imageFond('depart')})` }}>
      <div class="choix-mode-contenu">
        <p class="sur-titre">Manche {gp.manche} · {a.tours} tours</p>
        <h1>{nomCircuit(m, gp.circuit)}</h1>
        <p class="muted">Vous jouez la course, ou vous la simulez ?</p>
        {/* D-262 (porteur, 03/12) : deux choix seulement. Jouer : vous décidez de tout, la stratégie préparée se déroule si vous ne touchez
            à rien. Simuler : la stratégie préparée se déroule sans aucune réaction en course (résultat honnête, sans optimisation). */}
        <div class="cartes-mode">
          <button class="carte-mode manuel" onClick={() => { const r = commander(partie, 'course.regarder', { grandPrix: gpId, ecurie: e.id, mode: 'manuel' }); if (r.ok) setMode('manuel'); }}>
            <strong>Jouer la course</strong><span>Vous êtes le directeur sportif : votre stratégie se déroule, et vous l’adaptez quand vous voulez (arrêts, pneus, allure, batterie). Le jeu repasse en ×1 dès qu’il se passe quelque chose.</span><em class="alerte">Rien ne se fait sans vous : ni pneus pluie, ni arrêt sous voiture de sécurité.</em>
          </button>
          <button class="carte-mode automatique" onClick={terminer}>
            <strong>Simuler la course</strong><span>Votre stratégie prévue se déroule sans réaction en course : pas d’arrêt opportuniste sous voiture de sécurité, pas d’undercut. Résultat dans la moyenne, souvent un peu en dessous.</span>
          </button>
        </div>
      </div>
    </div>
  );
  const fini = a.tour >= a.tours;
  // Bilan Cadilac : avant le premier tour, l'écran « Grille de départ » montre la grille issue des qualifications (avant : l'ordre
  // calculé après l'envol, qui pouvait déjà différer).
  const ordre = a.tour === 0 ? a.grille : a.etat.ordre;
  const t0 = a.etat.voitures[ordre[0]!]!.temps;
  const nz = a.etat.neutralisation;
  const ordreSuivant = Math.min(a.tours, a.tour + 1);
  const couleurs = Object.fromEntries((Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.livree).map((x) => [x.id, x.livree!.principale]));
  const couleurDe = (id: string) => couleurs[a.ecuries[id]!] ?? '#888';
  const h = humidite(a.etat, a.tour), radar = radarEcurie(a, e.id);
  const prevu = radarEnMots(h, radar, a.tour);
  const meteoIcone = (x: number) => (x >= 0.6 ? '🌧' : x >= 0.25 ? '🌦' : x > 0.05 ? '⛅' : '☀');

  const ordonner = (pilote: string, prm: Record<string, unknown>, texte: string) => {
    const r = commander(partie, 'course.ordre', { grandPrix: gpId, ecurie: e.id, pilote, tour: ordreSuivant, ...prm });
    setFaits((x) => [{ tour: a.tour, texte: r.ok ? texte : `Refusé : ${r.motif}` }, ...x]);
    setVersion((v) => v + 1);
    return r.ok;
  };
  const consigneEquipe = (v: string | null) => {
    const r = commander(partie, 'course.consigneEquipe', { grandPrix: gpId, ecurie: e.id, priorite: v, tour: a.tour === 0 ? 1 : ordreSuivant });
    setFaits((f) => [{ tour: a.tour, texte: r.ok ? (v ? `Consigne d'équipe : priorité à ${court(v)}` : 'Consigne d’équipe : même statut') : `Refusé : ${r.motif}` }, ...f]); setVersion((n) => n + 1);
  };
  const consigneActuelle = (gp.direct?.consignesEquipe?.filter((x) => x.ecurie === e.id) ?? []).filter((x) => x.tour <= Math.max(1, a.tour + 1)).pop()?.priorite ?? null;
  const fermer = () => setFenetre(null);
  const ouvrir = (type: Fenetre['type'], pilote?: string, onglet?: OngletCommandes) => { setLecture(false); setFenetre({ type, ...(pilote ? { pilote } : {}), ...(onglet ? { onglet } : {}) }); };
  const vitesseSuivante = () => { const l = [...VITESSES, VITESSE_MAX] as number[]; setVitesse(l[(l.indexOf(vitesse) + 1) % l.length]!); };
  const consignesDe = (id: string) => a.partants.find((x) => x.id === id)?.consignes;
  /** D-235 : consignes qui vaudront au prochain tour (ordres déjà donnés compris), pour l'affichage avant qu'elles prennent effet. */
  const consignesPrevues = (id: string): ConsignesCourse | undefined => {
    const c = consignesDe(id);
    if (!c) return undefined;
    return Object.assign({}, c, ...(gp.direct?.ordres ?? []).filter((o) => o.pilote === id && o.consignes && o.tour > a.tour && o.tour <= ordreSuivant).map((o) => o.consignes));
  };

  const editeurStrategie = (pid: string) => (
    <StrategiePlans a={a} id={pid} plans={gp.direct?.plans?.[pid] ?? []} active={gp.direct?.strategies?.[pid]}
                  enregistrer={(pl) => { const id = pid; const r = commander(partie, 'course.plans', { grandPrix: gpId, ecurie: e.id, pilote: id, plans: pl }); setFaits((f) => [{ tour: a.tour, texte: r.ok ? `${court(id)} : plans enregistrés` : `Refusé : ${r.motif}` }, ...f]); setVersion((n) => n + 1); return r.ok; }}
                  choisir={(st) => {
                    const id = pid;
                    const r = commander(partie, 'course.strategie', { grandPrix: gpId, ecurie: e.id, pilote: id, composes: st ? st.composes : null, relais: st ? st.relais : null });
                    setFaits((f) => [{ tour: 0, texte: r.ok ? (st ? `${court(id)} : stratégie de départ choisie` : `${court(id)} : stratégie de l'équipe`) : `Refusé : ${r.motif}` }, ...f]); setVersion((n) => n + 1);
                    return r.ok;
                  }}
                  ordonner={(pr, texte) => ordonner(pid, { planRestant: pr }, `${court(pid)} : ${texte}`)} />
  );
  const fenetres = (
    <>
      {/* Fenêtres par-dessus la course. */}
      {fenetre && (
        <div class="ce-voile" onClick={fermer}>
          <div class="ce-fenetre" onClick={(x) => x.stopPropagation()}>
            <button class="ce-fermer" onClick={fermer} aria-label="Fermer">✕</button>
            {fenetre.type === 'stand' && fenetre.pilote && (() => {
              const id = fenetre.pilote, v = a.etat.voitures[id]!, sa = siArretMaintenant(a, id);
              const pt = a.partants.find((x) => x.id === id)?.trains, trains = pt ? resumeTrains(pt) : null;
              return (
                <>
                  <h2>Stand — {court(id)}</h2>
                  {v.aileronAbime && (() => {
                    const reste = (a.partants.find((x) => x.id === id)?.reservesAileron ?? 0) - (v.ailerons ?? 0);
                    // Contrôle qualité (27/12) : arrêt déjà demandé compris ; l'arrêt a lieu au tour suivant, encore roulé avec l'aileron abîmé.
                    const prevu = v.relais < v.plan.length - 1 || (gp.direct?.ordres ?? []).some((o) => o.pilote === id && o.tour > a.tour && !!o.arret);
                    const parTour = a.tempsS * DEGATS.perteAileronPct / 100;
                    const resteS = Math.round(parTour * Math.max(0, a.tours - a.etat.tour));
                    const arretS = sa ? Math.round(sa.perteS + DEGATS.changementAileronS + parTour) : null;
                    const conseil = reste > 0 && !prevu && arretS !== null
                      ? <p class="petit">Aucun arrêt n'est encore prévu : rester en piste jusqu'à l'arrivée coûte environ {resteS} s, un arrêt exprès environ {arretS} s{resteS < arretS ? ' : rester en piste coûte moins cher' : ' : l\'arrêt se rembourse'} (sans compter des pneus neufs, qui peuvent changer le calcul si les vôtres sont usés).</p>
                      : null;
                    return <>{reste > 0
                      ? <label class="case alerte"><input type="checkbox" checked={aileronStand} onChange={() => setAileronStand(!aileronStand)} /> Aileron avant abîmé (environ {perteAileronS(a.tempsS)} s perdues par tour) : le changer pendant cet arrêt (+{DEGATS.changementAileronS} s, {reste} en réserve)</label>
                      : <p class="alerte petit">Aileron avant abîmé (environ {perteAileronS(a.tempsS)} s perdues par tour), et aucun aileron de réserve : il restera abîmé jusqu'à l'arrivée.</p>}{conseil}</>;
                  })()}
                  <p class="muted">Rentrer au tour {ordreSuivant}.{sa ? ` Perte ≈ ${sec(sa.perteS)}, ressort ${ordM(sa.place)}.` : ''}</p>
                  <div class="ce-gommes">
                    {(['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'] as const).map((g) => {
                      const tr = trains?.[g];
                      return (
                        <button key={g} class={`ce-gomme-carte g-${g}`} onClick={() => { const nez = v.aileronAbime && aileronStand; if (ordonner(id, { arret: g, ...(nez ? { aileron: true } : {}) }, `${court(id)} : rentrer au tour ${ordreSuivant} pour des ${LIB_GOMME[g]}${nez ? ' et changer l’aileron avant' : ''}`)) fermer(); }}>
                          <span class="ce-titre-gomme">{LIB_GOMME_CAP[g]}</span>
                          <span class={`ce-anneau grand g-${g}`} style={{ '--p': '100' } as Record<string, string>}><span>{PNEU[g]}</span></span>
                          <small>{g === 'intermediaire' ? 'pour piste humide' : g === 'pluie' ? 'pour piste détrempée' : g === 'tendre' ? 'rapide, s’use vite' : g === 'dur' ? 'lent, dure longtemps' : 'compromis'}</small>
                          {tr && g !== 'intermediaire' && g !== 'pluie' && <small class="ce-trains">{tr.neufs} neuf{tr.neufs > 1 ? 's' : ''}{tr.uses.length ? ` + ${tr.uses.length} usé${tr.uses.length > 1 ? 's' : ''}` : ''}</small>}
                        </button>
                      );
                    })}
                  </div>
                  <div class="actions">
                    <button class="btn" onClick={() => { if (ordonner(id, { garderPneus: true }, `${court(id)} : garder ces pneus malgré la météo`)) fermer(); }}>Garder ces pneus</button>
                    {v.relais < v.plan.length - 1 && <button class="btn" onClick={() => { if (ordonner(id, { prolonger: 3 }, `${court(id)} : rester dehors 3 tours de plus`)) fermer(); }}>Rester dehors +3 tours</button>}
                  </div>
                </>
              );
            })()}
            {fenetre.type === 'conduite' && fenetre.pilote && (
              <>
                <h2>Commandes — {court(fenetre.pilote)}</h2>
                <CommandesCourse a={a} id={fenetre.pilote} consignes={consignesPrevues(fenetre.pilote)} nom={court} onglet={fenetre.onglet ?? 'allure'} changerOnglet={(o) => setFenetre({ ...fenetre, onglet: o })} tourEffet={ordreSuivant}
                  ordonner={(cs, texte) => { ordonner(fenetre.pilote!, { consignes: cs }, `${court(fenetre.pilote!)} : ${texte}`); }} />
              </>
            )}
            {fenetre.type === 'consigne' && (
              <>
                <h2>Consigne d’équipe</h2>
                <div class="ce-consignes">
                  {[nosPilotes[0]!, null, nosPilotes[1]!].map((p, j) => (
                    <button key={j} class={`ce-consigne-carte ${consigneActuelle === p ? 'actif' : ''} ${p ? 'prio' : ''}`} onClick={() => { consigneEquipe(p); fermer(); }}>
                      <span class="ce-voitures">{j === 0 ? '🏎 ·' : j === 2 ? '· 🏎' : '🏎 🏎'}</span>
                      <strong>{p ? 'Prioriser' : 'Même statut'}</strong>
                      <small>{p ? court(p) : 'chacun sa course'}</small>
                    </button>
                  ))}
                </div>
                <p class="muted petit">Le coéquipier n’attaque pas le pilote prioritaire, le laisse passer s’il est juste devant et plus lent, et s’arrête après lui. Il peut refuser selon son caractère, et il s’en souviendra.</p>
              </>
            )}
            {fenetre.type === 'meteo' && (
              <>
                <h2>Météo</h2>
                <p class="muted">Tour {a.tour} : piste {motHumidite(h)}. Radar (prévision imparfaite) : {prevu ? `${prevu.mot} dès le tour ${prevu.auTour} (dans ≈ ${prevu.dans} tour${prevu.dans > 1 ? 's' : ''})` : `pas de changement prévu sur les ${radar.length} prochains tours`}.</p>
                <MeteoDirect a={a} prevision={radar} />
              </>
            )}
            {fenetre.type === 'briefing' && (
              <>
                <h2>Briefing du stratège</h2>
                <p class="muted petit">Estimations faites avant le départ : elles peuvent se tromper.</p>
                <ul class="liste-faits">{briefingCourse(a, e.id, court, (table(m, TABLES.circuits)[gp.circuit] as unknown as { pluieMensuelle?: number[] }).pluieMensuelle?.[moisDeSemaine(gp.semaine) - 1]).map((l, i) => <li key={i}>{l}</li>)}</ul>
              </>
            )}
            {fenetre.type === 'journal' && (
              <>
                <h2>En direct</h2>
                {!faits.length && <p class="muted">Lancez la course. Si vous ne donnez aucun ordre, la stratégie préparée se déroule.</p>}
                <ul class="liste-faits">{faits.map((f, i) => <li key={i} class={f.alerte ? 'fort' : ''}>Tour {f.tour} — {f.texte}</li>)}</ul>
              </>
            )}
            {fenetre.type === 'strategie' && fenetre.pilote && (
              <>
                <h2>Stratégie — {court(fenetre.pilote)}</h2>
                {/* D-234 : plans A à D, frise d'usure et fenêtres d'arrêt ; en course, nouvelle fin de course. */}
                {editeurStrategie(fenetre.pilote)}
              </>
            )}
            {fenetre.type === 'situation' && fenetre.pilote && (() => {
              const id = fenetre.pilote, sa = siArretMaintenant(a, id), tb = tableauPilote(a, id), v = a.etat.voitures[id]!;
              const o = ordre.filter((k) => a.etat.voitures[k]!.enCourse), i = o.indexOf(id);
              const voisins = ([['devant', o[i - 1]], ['derrière', o[i + 1]]] as const).filter(([, k]) => k) as [string, string][];
              const derniers = [a.tour - 2, a.tour - 1, a.tour].filter((k) => k >= 1).map((k) => tempsTour(id, k)).filter((x): x is number => x !== null);
              const pneuDe = (k: string) => { const w = a.etat.voitures[k]!; return `${PNEU[w.composes[w.relais] ?? ''] ?? '?'}, ${w.tourRelais} t.${w.relais ? ` (${w.relais} arrêt${w.relais > 1 ? 's' : ''})` : ''}`; };
              return (
                <>
                  <h2>🎧 Ingénieur de {nom(personne(m, id))} — {ordM(ordre.indexOf(id) + 1)}</h2>
                  {/* D-262 : l'ingénieur informe, il ne décide pas (estimations de l'équipe, imparfaites). */}
                  {tb && <p class="petit">Pneus {Math.max(0, Math.round((1 - tb.pneus.usure) * 100))} % (≈ {Math.max(0, Math.round(tb.pneus.toursAvantFalaise))} tours avant la falaise) · carburant {tb.carburantMargeTours >= 0 ? `${tb.carburantMargeTours.toLocaleString('fr-FR')} tours de marge` : `${(-tb.carburantMargeTours).toLocaleString('fr-FR')} tours de manque à cette allure`} · batterie {Math.round((100 * tb.batterie.reserve) / tb.batterie.max)} %</p>}
                  {(() => { const n = niveauSortie(a, id); return n ? <p class={n >= 2 ? 'alerte petit' : 'petit'}>Risque de sortie avec ces pneus : <strong>{NIVEAU_SORTIE[n]}</strong></p> : null; })()}
                  {sa && <p><strong>Si on rentre maintenant :</strong> ≈ {sec(sa.perteS)} au stand → ressort <strong>{ordM(sa.place)}</strong>{sa.devant ? `, ${sec(sa.ecartDevantS!)} derrière ${court(sa.devant)}` : ''}{sa.derriere ? `, ${sec(sa.ecartDerriereS!)} devant ${court(sa.derriere)}` : ''}.{nz?.type === 'sc' ? ' (Peloton qui se resserre : estimation approximative.)' : ''}</p>}
                  <table class="compact">
                    <thead><tr><th></th><th>Pilote</th><th>Écart</th><th>Tendance</th><th>Dernier tour</th><th>Pneus</th></tr></thead>
                    <tbody>
                      {voisins.map(([ou, k]) => {
                        const ecart = Math.abs(v.temps - a.etat.voitures[k]!.temps), td = tendance(id, k), dt = tempsTour(k, a.tour);
                        return <tr key={k}><td class="muted">{ou}</td><td>{court(k)}</td><td>{sec(ecart)}</td><td>{td === null ? '—' : Math.abs(td) < 0.05 ? 'stable' : td < 0 ? `se rapproche (${sec(-td)}/t.)` : `s'éloigne (${sec(td)}/t.)`}</td><td>{dt === null ? '—' : sec(dt)}</td><td>{pneuDe(k)}</td></tr>;
                      })}
                    </tbody>
                  </table>
                  <p class="muted petit">Derniers tours : {derniers.length ? derniers.map(sec).join(' · ') : '—'}{tb ? ` · pneus : ≈ ${tb.pneus.toursAvantFalaise} t. avant la falaise (estimation ± 10 %)` : ''} · arrêts faits : {v.relais}{v.relais < v.plan.length - 1 ? `, prochain prévu dans ${v.plan[v.relais]! - v.tourRelais} tours` : ', plus d’arrêt prévu'}</p>
                </>
              );
            })()}
            {fenetre.type === 'circuit' && <FicheCircuitCourse partie={partie} gp={gp} a={a} />}
            {fenetre.type === 'reglages' && (
              <>
                <h2>Avance et réglages</h2>
                <div class="actions">
                  <button class="btn" onClick={() => { setTour((t) => Math.min(a.tours, t + 5)); fermer(); }}>+5 tours</button>
                  <button class="btn" onClick={() => { setTour(a.tours); fermer(); }}>Aller à l’arrivée</button>
                </div>
                <h4>Vitesse</h4>
                <div class="actions">{[...VITESSES, VITESSE_MAX].map((x) => <button key={x} class={`btn petit ${vitesse === x ? 'principal' : ''}`} onClick={() => setVitesse(x)}>{x === VITESSE_MAX ? 'Max' : `x${x}`}</button>)}</div>
                <ChoixReaction valeur={reaction} changer={setReaction} />
                <p class="muted petit">Ce que vous voyez est la vraie course : vos ordres comptent pour le résultat.</p>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
  if (prepare && a.tour === 0) {
    const mois = moisDeSemaine(gp.semaine);
    const circuitX = table(m, TABLES.circuits)[gp.circuit] as unknown as { pluieMensuelle?: number[] };
    return (
      <>
        <PreparationCourse a={a} titre={nomCircuit(m, gp.circuit)} sousTitre={`Manche ${gp.manche} · ${a.tours} tours${mode === 'manuel' ? ' · vous dirigez' : mode ? ` · mode ${mode === 'assiste' ? 'assisté' : mode}` : ''}`}
          nosPilotes={nosPilotes} consignesDe={consignesPrevues} personneDe={(id) => personne(m, id)} couleur={e.livree?.principale ?? '#888'}
          onglet={ongletPrep} changerOnglet={setOngletPrep}
          ouvrirCommandes={(id, o) => ouvrir('conduite', id, o)}
          commencer={() => { setPrepare(false); setFenetre(null); window.scrollTo(0, 0); }} simuler={terminer}
          strategie={editeurStrategie}
          sponsor={<ObjectifSponsor partie={partie} gpId={gpId} />}
          consigne={nosPilotes.length === 2 ? (
            <section class="prep-bloc">
              <h4>Consigne d’équipe</h4>
              <div class="actions">
                {[nosPilotes[0]!, null, nosPilotes[1]!].map((p, j) => (
                  <button key={j} class={`btn petit ${consigneActuelle === p ? 'principal' : ''}`} onClick={() => consigneEquipe(p)}>{p ? `Priorité ${court(p)}` : 'Même statut'}</button>
                ))}
              </div>
            </section>
          ) : null}
          weekend={(
            <>
              <section class="prep-bloc"><FicheCircuitCourse partie={partie} gp={gp} a={a} /></section>
              <section class="prep-bloc">
                <h4>Météo de la course</h4>
                <p>Piste au départ : <strong>{motHumidite(h)}</strong>. Radar du stratège (prévision imparfaite) : {radar.map((x) => meteoIcone(x)).join(' ') || '—'}.</p>
                <MeteoDirect a={a} prevision={radar} />
              </section>
              <section class="prep-bloc">
                <h4>Briefing du stratège</h4>
                <ul class="liste-faits">{briefingCourse(a, e.id, court, circuitX.pluieMensuelle?.[mois - 1]).map((l, i) => <li key={i}>{l}</li>)}</ul>
              </section>
            </>
          )}>
          {fenetres}
        </PreparationCourse>
      </>
    );
  }
  return (
    <div class="course-ecran">
      {/* Barre du haut : retour d'information, tour, lecture. */}
      <header class="ce-haut">
        <button class="btn ce-btn" onClick={() => ouvrir('briefing')} title="Briefing du stratège">📋 Briefing</button>
        <button class="btn ce-btn" onClick={() => ouvrir('journal')} title="Tout ce qui s'est passé">📰 Journal</button>
        <button class="btn ce-btn" onClick={() => ouvrir('circuit')} title="Le circuit, la météo prévue, l'historique">🏁 Circuit</button>
        <div class="ce-titre">
          <strong>{nomCircuit(m, gp.circuit)}</strong>
          <span>{a.tour === 0 ? 'Grille de départ' : fini ? 'Arrivée' : `Tour ${a.tour} / ${a.tours}`}{nz ? ` · ${TYPE_NZ[nz.type]}` : ''}</span>
          <span class="ce-progres"><span style={{ width: `${(100 * a.tour) / a.tours}%` }} /></span>
        </div>
        {!fini && <>
          <button class="btn principal ce-btn ce-lecture" onClick={() => setLecture(!lecture)}>{lecture ? '⏸' : '▶'}</button>
          <button class="btn ce-btn" onClick={vitesseSuivante} title="Vitesse (x1 = temps réel)">{vitesse === VITESSE_MAX ? 'Max' : `x${vitesse}`} ⏩</button>
          <button class="btn ce-btn" onClick={() => { setLecture(false); setTour((t) => t + 1); }} title="Un tour">+1</button>
          <button class="btn ce-btn" onClick={() => ouvrir('reglages')} title="Avance rapide et réglages">⋯</button>
        </>}
        {fini && <button class="btn principal ce-btn" onClick={terminer}>Terminer ▸</button>}
      </header>

      {/* Classement en direct. */}
      <aside class="ce-classement">
        {ordre.map((id, i) => {
          const v = a.etat.voitures[id]!, c = v.composes[v.relais] ?? '';
          const tb = nosPilotes.includes(id) ? tableauPilote(a, id) : null;
          return (
            <div key={id} class={`ce-ligne ${nosPilotes.includes(id) ? 'nous' : ''} ${v.enCourse ? '' : 'out'}`}>
              <span class="ce-pos">{v.enCourse ? i + 1 : '—'}</span>
              <span class="ce-barre" style={{ background: couleurDe(id) }} />
              <span class="ce-nom">{court(id)}</span>
              <span class={`ce-gomme g-${c}`} title={`${c}, ${v.tourRelais} tours`}>{PNEU[c] ?? '?'}</span>
              <span class="ce-ecart">{!v.enCourse ? (v.disqualifie ? 'disqualifié' : 'abandon') : i === 0 ? (a.tour === 0 ? 'Pole' : 'Leader') : a.tour === 0 ? ordF(i + 1) : `+${virgule(v.temps - t0, 1)}`}</span>
              {tb && <span class="ce-usure">{Math.max(0, Math.round((1 - tb.pneus.usure) * 100))} %</span>}
            </div>
          );
        })}
      </aside>

      {/* Le circuit. */}
      <main class="ce-piste">
        <PisteDirect a={a} depart={glisse.depart} dureeMs={glisse.duree} nous={nosPilotes} court={court} couleurs={couleurs} />
        {!lecture && !fini && <div class="ce-pause">EN PAUSE</div>}
        {enCours && (
          <div class="ce-proposition">
            <strong>💬 Le stratège propose</strong>
            <p>{enCours.texte}</p>
            {enCours.type === 'neutralisation' && <p class="muted petit">Sans réponse de votre part, le stratège décide seul, comme en mode automatique.</p>}
            <div class="actions">
              <button class="btn principal" onClick={() => { ordonner(enCours.pilote, enCours.ordre as Record<string, unknown>, `Proposition acceptée : ${enCours.texte}`); setEnCours(null); }}>Accepter</button>
              <button class="btn" onClick={() => { if (enCours.type === 'neutralisation') ordonner(enCours.pilote, { rester: true }, `Proposition refusée : ${court(enCours.pilote)} reste en piste`); else setFaits((x) => [{ tour: a.tour, texte: `Proposition refusée : ${enCours.texte}` }, ...x]); setEnCours(null); }}>Refuser</button>
            </div>
          </div>
        )}
        {faits[0] && !enCours && <div key={faits.length} class={`ce-fait ${faits[0].alerte ? 'alerte' : ''}`}>Tour {faits[0].tour} — {faits[0].texte}</div>}
      </main>

      {/* Nos deux pilotes. */}
      <aside class="ce-pilotes">
        {nosPilotes.map((id) => {
          const v = a.etat.voitures[id]!, tb = tableauPilote(a, id), c = consignesPrevues(id), place = ordre.indexOf(id) + 1;
          const usure = tb ? Math.max(0, Math.min(1, 1 - tb.pneus.usure)) : 0, comp = v.composes[v.relais] ?? '';
          return (
            <section key={id} class={`ce-carte ${v.enCourse ? '' : 'out'}`} style={{ '--ecurie': couleurDe(id) } as Record<string, string>}>
              <div class="ce-carte-tete">
                <Portrait p={personne(m, id)} couleur="#fff" taille={36} />
                <div><span class="ce-place">{v.enCourse ? `${place}${place === 1 ? 'er' : 'e'}` : 'Abandon'}</span><span class="ce-pilote">{court(id)}{v.aileronAbime ? <small class="alerte"> ⚠ aileron</small> : null}{v.enCourse && enDuelDe(v) ? <small class="ce-duel" title="Duel avec la voiture devant : plan d’attaque dans le panneau de duel"> ⚔ attaque</small> : null}{v.enCourse && ordre[place] && enDuelDe(a.etat.voitures[ordre[place]!]!) ? <small class="ce-duel def" title="Duel avec la voiture derrière : réponse dans le panneau de duel"> 🛡 défend</small> : null}{v.enCourse && v.modeDepassement ? <small class="ce-duel" title={v.train ? 'Mode dépassement : à moins d’une seconde de la voiture devant ; mais elle l’a aussi (train) : il ne l’aide pas à doubler' : 'Mode dépassement : à moins d’une seconde de la voiture devant, plus de chances de doubler (coûte de la batterie)'}> ⚡ mode dépass.{v.train ? ' · train' : ''}</small> : null}</span></div>
                {v.enCourse && tb && (
                  <div class="ce-resume">
                    <span title="Carburant jusqu'à l'arrivée avec la consigne en cours" class={tb.carburantMargeTours >= 0 ? 'ok' : 'ko'}>⛽ {tb.carburantMargeTours >= 0 ? '+' : ''}{tb.carburantMargeTours.toLocaleString('fr-FR')} t.</span>
                    <span title="Batterie">⚡ {tb.batterie.reserve >= tb.batterie.max ? 'pleine' : `${Math.round((100 * tb.batterie.reserve) / tb.batterie.max)} %`}</span>
                  </div>
                )}
              </div>
              {/* Lot 4 (relecture interface du 22/12) : les boutons d'abord, pour que « Stand » se voie sans défiler sur téléphone. */}
              {v.enCourse && !fini && (
                <div class="ce-actions">
                  <button class={`btn ${a.tour === 0 ? 'principal' : ''}`} onClick={() => ouvrir('strategie', id)}>Stratégie</button>
                  {a.tour > 0 && <button class="btn principal" onClick={() => ouvrir('stand', id)}>Stand</button>}
                  <button class="btn ce-ingenieur" onClick={() => ouvrir('situation', id)} title="Informations de l’ingénieur de course (pas d’ordre)" aria-label="Ingénieur de course">🎧<span class="ce-ingenieur-lib"> Ingénieur</span></button>
                </div>
              )}
              {/* D-280 : panneau de duel (sans pause ; sans choix, le pilote décide). */}
              <PanneauDuel a={a} id={id} ordres={gp.direct?.ordres ?? []} tourSuivant={ordreSuivant} court={court}
                choisir={(dt, texte) => { ordonner(id, { duelTour: dt }, texte); }} />
              {v.enCourse && tb && (
                <div class="ce-jauges">
                  <button class="ce-jauge" onClick={() => ouvrir('stand', id)} title="Pneus : changer au prochain passage">
                    <span class={`ce-anneau g-${comp}`} style={{ '--p': `${usure * 100}` } as Record<string, string>}><span>{PNEU[comp]}</span></span>
                    <small>{Math.round(usure * 100)} % · {tb.pneus.tours} t.</small>
                  </button>
                  {/* D-234 : allure, carburant, batterie, tactiques : un toucher ouvre l'onglet correspondant. */}
                  <button class="ce-jauge" onClick={() => ouvrir('conduite', id, 'allure')} title="Allure">
                    <span class="ce-points">{'●'.repeat(allureDe(c)?.points ?? 3)}<span class="vide">{'●'.repeat(5 - (allureDe(c)?.points ?? 3))}</span></span>
                    <small>{allureDe(c)?.lib ?? 'Personnalisée'}</small>
                  </button>
                  <button class="ce-jauge" onClick={() => ouvrir('conduite', id, 'carburant')} title="Carburant">
                    <span class={`ce-mini ${tb.carburantMargeTours >= 0 ? 'ok' : 'ko'}`}>⛽ {tb.carburantMargeTours >= 0 ? '+' : ''}{tb.carburantMargeTours.toLocaleString('fr-FR')}</span>
                    <small>{c?.carburant === 'agressive' ? 'Pousser' : c?.carburant === 'conservatrice' ? 'Économiser' : 'Équilibrer'}</small>
                  </button>
                  <button class="ce-jauge" onClick={() => ouvrir('conduite', id, 'batterie')} title="Batterie">
                    <span class="ce-mini">⚡ {Math.round((100 * tb.batterie.reserve) / tb.batterie.max)} % · {toursDepense(tb.batterie.reserve)} t.</span>
                    <small>{({ deploiement: 'Dépense', recuperation: 'Récupère', conservatrice: 'Récup. légère', agressive: 'Duels', neutre: 'Normal' } as Record<string, string>)[c?.batterie ?? 'neutre']}{c?.duel === false ? ' · sans duels' : ''}</small>
                  </button>
                  <button class="ce-jauge" onClick={() => ouvrir('conduite', id, 'tactiques')} title="Tactiques">
                    <span class="ce-mini">🛡</span>
                    <small>{({ forte: 'Attaque +', moyenne: '', basse: 'Attaque −' } as Record<string, string>)[c?.attaque ?? 'moyenne']}{({ toujours: ' Défend', neutre: '', rythme: ' Rythme' } as Record<string, string>)[c?.defense ?? 'neutre'] || ((c?.attaque ?? 'moyenne') === 'moyenne' ? 'Équilibré' : '')}</small>
                  </button>
                </div>
              )}
            </section>
          );
        })}
        {/* Grand écran : le fil de la course sous les cartes. */}
        <ul class="ce-fil liste-faits">{faits.slice(0, 12).map((f, i) => <li key={i} class={f.alerte ? 'fort' : ''}><span class="muted petit">T{f.tour}</span> {f.texte}</li>)}</ul>
      </aside>

      {/* Barre du bas : météo et consigne d'équipe. */}
      <footer class="ce-bas">
        <button class="ce-meteo" onClick={() => ouvrir('meteo')} title="Météo et radar">
          <span class="ce-meteo-actuel">{meteoIcone(h)}<small>Actuel</small></span>
          <span class="ce-eau"><small>Eau sur la piste</small><span class="ce-eau-barre"><span style={{ width: `${Math.round(h * 100)}%` }} /></span></span>
          <span class="ce-radar">{radar.slice(0, 5).map((x, j) => <span key={j}>{meteoIcone(x)}</span>)}<small>{prevu ? `${prevu.mot} dans ≈ ${prevu.dans} t.` : `piste ${motHumidite(h)}, stable`}</small></span>
        </button>
        {nosPilotes.length === 2 && !fini && (
          <button class="btn ce-consigne" onClick={() => ouvrir('consigne')}>🏎🏎 {consigneActuelle ? `Priorité : ${court(consigneActuelle)}` : 'Même statut'}</button>
        )}
        <span class="muted petit ce-mode">{mode === 'manuel' ? 'Vous dirigez' : `Mode ${mode === 'assiste' ? 'assisté' : mode}`}</span>
      </footer>

      {fenetres}
    </div>
  );
}

/**
 * D-234 : présentation du circuit avant (et pendant) la course : caractère, chiffres utiles à la stratégie (tours, perte au stand,
 * dépassement, usure, risque), météo attendue du mois (climat) et historique des éditions courues dans la partie.
 */
export function FicheCircuitCourse({ partie, gp, a }: { partie: Partie; gp: GrandPrix; a: Pick<ApercuCourse, 'tours' | 'tempsS'> & { etat: { perteVoieS?: number } } }) {
  const m = partie.monde;
  const c = table(m, TABLES.circuits)[gp.circuit] as unknown as import('../../engine').Circuit;
  const mois = moisDeSemaine(gp.semaine);
  const x = c.exigences;
  const niveau = (n: number) => ['très faible', 'faible', 'moyen', 'élevé', 'très élevé'][Math.max(0, Math.min(4, Math.round(n) - 1))];
  const passees = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.circuit === gp.circuit && g.termine).sort((p, q) => q.saison - p.saison).slice(0, 5);
  const pluie = c.pluieMensuelle?.[mois - 1], temp = c.temperatureMensuelle?.[mois - 1];
  return (
    <>
      <h2>{c.nom}</h2>
      <p class="muted">{c.ville}, {c.pays} · circuit {c.type}{c.altitudeM > 500 ? ` · altitude ${c.altitudeM} m` : ''}</p>
      <div class="fc-chiffres">
        <div><small>Tours</small><strong>{a.tours}</strong></div>
        <div><small>Tour de référence</small><strong>{Math.floor(a.tempsS / 60)}:{String(Math.round(a.tempsS % 60)).padStart(2, '0')}</strong></div>
        <div><small>Perte au stand</small><strong>≈ {Math.round(a.etat.perteVoieS ?? c.course?.perteVoieS ?? 21)} s</strong></div>
        <div><small>Dépassements</small><strong>{c.course ? ['faciles', 'assez faciles', 'moyens', 'difficiles', 'très difficiles'][c.course.difficulteDepassement - 1] : '—'}</strong></div>
        <div><small>Usure des pneus</small><strong>{niveau(x.degradationPneus)}</strong></div>
        <div><small>Risque d’accident</small><strong>{niveau(x.risqueAccident)}</strong></div>
      </div>
      <h4>Météo attendue (climat du mois)</h4>
      <p>{temp !== undefined ? `${Math.round(temp)} °C` : '—'} · risque de pluie : <strong>{pluie !== undefined ? `${Math.round(pluie * 100)} %` : c.climatPluie}</strong>. Le radar de votre stratège précise la prévision pendant la course.</p>
      <h4>Ce qui compte ici</h4>
      <p class="petit">Virages lents {niveau(x.lents)} · rapides {niveau(x.rapides)} · lignes droites {niveau(x.lignesDroites)} · freinages {niveau(x.freinage)} · motricité {niveau(x.motricite)} · effort physique {niveau(x.exigencePhysique)}.</p>
      <h4>Éditions précédentes</h4>
      {passees.length ? (
        <ul class="liste-faits">
          {passees.map((g) => {
            const v = g.resultats.find((r) => r.position === 1);
            return <li key={g.id}><strong>{g.saison}</strong> : {v ? nom(personne(m, v.pilote)) : '—'}{v?.explication?.strategie ? ` · ${v.explication.strategie.split('-').length - 1} arrêt${v.explication.strategie.split('-').length > 2 ? 's' : ''} (${v.explication.strategie})` : ''}{g.pluie ? ' · pluie' : ''}{g.neutralisations?.length ? ` · ${g.neutralisations.length} neutralisation${g.neutralisations.length > 1 ? 's' : ''}` : ''}</li>;
          })}
        </ul>
      ) : <p class="muted petit">Première édition dans votre partie.</p>}
    </>
  );
}

/** Objectif du sponsor titre pour ce Grand Prix (D-155), à choisir avant le départ ; même commande que l'écran Finances. */
export function ObjectifSponsor({ partie, gpId }: { partie: Partie; gpId: string }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [, setV] = useState(0);
  const o = objectifsGP(m, e.id).find((x) => x.gp === gpId);
  if (!o) return null;
  const choisir = (choix: string) => { commander(partie, 'sponsor.objectif_gp', { objectif: o.id, choix }); setV((v) => v + 1); };
  const lib: Record<string, string> = { prudent: 'Prudent', intermediaire: 'Intermédiaire', audacieux: 'Audacieux' };
  return (
    <div class="objectif-sponsor">
      <strong>Objectif du sponsor titre</strong>
      <div class="objectif-options">
        {o.options.map((x) => (
          <button key={x.niveau} class={`objectif-option ${o.choix === x.niveau ? 'actif' : ''}`} onClick={() => choisir(x.niveau)}>
            <span>{lib[x.niveau]}</span><small>{x.seuil === 1 ? 'victoire' : `top ${x.seuil}`} · {Math.round(x.primeMEUR * 10) / 10} M€</small><small class="muted">{Math.round(x.estimation[0] * 100)}–{Math.round(x.estimation[1] * 100)} %</small>
          </button>
        ))}
        <button class={`objectif-option ${o.choix === 'aucun' ? 'actif' : ''}`} onClick={() => choisir('aucun')}><span>Aucun</span><small>{Math.round(montantSansObjectif(o) * 10) / 10} M€ garantis</small></button>
      </div>
    </div>
  );
}

const LIB_GOMME: Record<string, string> = { tendre: 'tendres', moyen: 'moyens', dur: 'durs', intermediaire: 'intermédiaires', pluie: 'pluie' };
const LIB_GOMME_CAP: Record<string, string> = { tendre: 'Tendre', moyen: 'Moyen', dur: 'Dur', intermediaire: 'Intermédiaire', pluie: 'Pluie' };
/** Effet de chaque consigne, en mots (les chiffres sont dans le moteur, D-076 : rien d'inventé ici). */
const STYLE_EFFET: Record<string, Record<string, string>> = {
  conduite: { agressive: 'plus rapide, use pneus et carburant, erreurs', neutre: 'rythme normal', conservatrice: 'plus lent, épargne la voiture' },
  pneus: { agressive: 'pousse sur les pneus', neutre: 'usure normale', conservatrice: 'préserve les pneus' },
  batterie: { agressive: 'déploie plus (attaque, défense)', neutre: 'gestion normale', conservatrice: 'recharge, garde de la réserve' },
};
interface Fenetre { type: 'stand' | 'conduite' | 'consigne' | 'meteo' | 'briefing' | 'journal' | 'strategie' | 'situation' | 'reglages' | 'circuit'; pilote?: string; onglet?: OngletCommandes }
