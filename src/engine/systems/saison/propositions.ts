/**
 * D-203, lot 1 — propositions du stratège au joueur (mode assisté). Elles sont calculées sur l'aperçu de la course à la fin d'un tour,
 * avec la seule information visible (positions, écarts, tours faits sur les pneus, arrêts des autres, météo du moment) : jamais avec
 * l'avenir. Le joueur accepte (l'ordre est envoyé par la commande commune `course.ordre`) ou refuse.
 */
import { ARRETS, CARBURANT, COMPOSES, CONSIGNES, EVALUATION, NEUTRALISATIONS, PNEUS_COURSE, PNEUS_SELON_CIRCUIT, PNEUS_VARIABLES, RESSOURCES, UNDERCUT } from '../../balance/course';
import { Flux, etatInitialFlux } from '../../core/hasard';
import type { OrdreCourse } from '../../model/types';
import { estimerDecision, estimerDecisionDetail, facteurConsigneUsure, projeter, humidite, seuilDecision, meilleurPneu, meteoAuTour, occasion, penaliteHumidite, radar, type Partant } from './course-piste';
import { METEO_PISTE } from '../../balance/course';
import { arretEquipe, coutRelais, coutStrategie, meilleureStrategie, motifStrategie, strategiesPossibles, type Compose } from './course-tours';
export { motifStrategie };
import type { ApercuCourse } from './index';
import { coutPisteS, type RaisonStrategie } from './trains';

export type TypeProposition = 'undercut' | 'couverture' | 'neutralisation' | 'meteo' | 'overcut' | 'rouge';
export interface PropositionCourse {
  /** Identifie l'occasion (une seule proposition par type, par pilote et par relais). */
  cle: string;
  pilote: string; type: TypeProposition; texte: string;
  ordre: Omit<OrdreCourse, 'tour' | 'pilote'>;
  /** D-203, lot 7 : places que le stratège pense gagner (projection sans connaissance de l'avenir, avec son erreur) ; conseil. */
  estimation: number; recommande: boolean;
  /** D-206 : fourchette probable de l'estimation (places) : scénarios imaginés ± l'erreur habituelle du stratège. */
  fourchette: [number, number];
}


/**
 * `tous` : toutes les occasions, même celles que le stratège déconseille (bancs). Sinon : les occasions recommandées, plus les alertes
 * (météo, neutralisation) toujours présentées avec le conseil du stratège.
 */
export function propositionsCourse(a: ApercuCourse, ecurie: string, nom: (id: string) => string = (x) => x, tous = false): PropositionCourse[] {
  // D-368 (bilan du testeur v1.99.28) : sous neutralisation, dire aussi ce que l'arrêt coûte tout de suite en places. Contrôle qualité
  // (27/12, 3 graines) : juste sous VSC (4,6 places annoncées, 4,8 réelles), faux de 3 places ou plus une fois sur deux sous voiture de
  // sécurité (le peloton se regroupe, les autres s'arrêtent aussi) : là, on le dit au lieu de donner un chiffre.
  const immediat = (id: string): string => {
    if (a.etat.neutralisation?.type === 'sc') return ' Le peloton se regroupe derrière la voiture de sécurité : la place à la sortie des stands dépend aussi des voitures qui s’arrêtent en même temps.';
    const sa = siArretMaintenant(a, id), avant = a.etat.ordre.filter((k) => a.etat.voitures[k]!.enCourse).indexOf(id) + 1;
    if (!sa || avant <= 0) return '';
    const perdu = sa.place - avant;
    return ` En rentrant : environ ${perdu > 0 ? `${perdu} place${perdu > 1 ? 's' : ''} perdue${perdu > 1 ? 's' : ''} tout de suite` : 'aucune place perdue tout de suite'} (vers la ${sa.place === 1 ? '1re' : String(sa.place) + 'e'} place à la sortie des stands, si les autres ne s’arrêtent pas).`;
  };
  const e = a.etat, t = a.tour + 1;
  const res: Omit<PropositionCourse, 'estimation' | 'recommande' | 'fourchette'>[] = [];
  if (a.tour >= a.tours - 1) return [];
  const ordre = e.ordre.filter((id) => e.voitures[id]!.enCourse);
  const ecartDevant = new Map<string, number>();
  ordre.forEach((id, i) => { if (i > 0) ecartDevant.set(id, e.voitures[id]!.temps - e.voitures[ordre[i - 1]!]!.temps); });
  const partants = new Map<string, Partant>(a.partants.map((p) => [p.id, p]));
  for (const id of ordre) {
    if (a.ecuries[id] !== ecurie) continue;
    const v = e.voitures[id]!, restants = v.plan.length - 1 - v.relais;
    const fait = (v.tourRelais + 1) / v.plan[v.relais]!, devant = ordre[ordre.indexOf(id) - 1];
    const suivant = v.composes[v.relais + 1];
    const cle = (type: TypeProposition) => `${type}|${id}|${v.relais}`;
    // Météo (lot 10) : pneus inadaptés à l'humidité du moment, ou changement annoncé par le radar (prévision imparfaite).
    if (e.averses?.length || e.changementsMeteo?.length) {
      // Humidité du tour qui vient de s'achever (ce que l'équipe voit) ; l'avenir passe par le radar.
      const h = humidite(e, a.tour), cur = v.composes[v.relais] as Compose, reste = a.tours - t;
      const best = meilleurPneu(h, reste);
      const lib = (c: string) => ({ intermediaire: 'intermédiaires', pluie: 'pneus pluie', tendre: 'tendres', moyen: 'moyens', dur: 'durs' })[c] ?? c;
      if (penaliteHumidite(cur, h) - penaliteHumidite(best, h) >= METEO_PISTE.seuilChangement) {
        res.push({ cle: cle('meteo'), pilote: id, type: 'meteo', ordre: { arret: best },
          texte: `La piste ${motHumidite(h) === 'sèche' ? 'sèche' : `est ${motHumidite(h)}`} : ${nom(id)} perd du temps avec ses ${lib(cur)}. Rentrer pour des ${lib(best)} ?` });
        continue;
      }
      const fiab = fiabiliteRadar(a, ecurie);
      const prev = radarEcurie(a, ecurie);
      const j = prev.findIndex((hf) => penaliteHumidite(cur, hf) - penaliteHumidite(meilleurPneu(hf, reste), hf) >= METEO_PISTE.seuilChangement);
      if (j >= 0 && j < METEO_PISTE.anticipationRadar) {
        const cible = meilleurPneu(prev[j]!, reste);
        res.push({ cle: `radar|${id}|${v.relais}|${cible}`, pilote: id, type: 'meteo', ordre: { arret: cible },
          texte: `Radar (fiabilité ${fiab < METEO_PISTE.fiabiliteBonne ? 'bonne' : fiab < METEO_PISTE.fiabiliteMoyenne ? 'moyenne' : 'faible'}) : la piste devrait ${prev[j]! > h ? 'se mouiller' : 'sécher'} dans environ ${j + 1} tour${j ? 's' : ''}. Anticiper en passant aux ${lib(cible)} ? C'est un pari : la prévision peut se tromper.` });
        continue;
      }
    }
    // Drapeau rouge (lot 5) : changement de pneus libre avant la reprise ; le stratège compare les composés.
    const derniere = e.neutralisations[e.neutralisations.length - 1];
    if (e.neutralisation?.type === 'rouge' && derniere?.tour === t) {
      const choix = (meteoAuTour(e, a.tour) ? ['intermediaire', 'pluie'] : ['tendre', 'moyen', 'dur']) as Compose[];
      const scores = choix.map((c) => ({ c, s: estimerDecision(e, partants, a.circuitPiste, a.d1MasseS, id, { arret: c }, t) }));
      const meilleur = scores.sort((x, y) => y.s - x.s)[0]!;
      res.push({ cle: cle('rouge'), pilote: id, type: 'rouge', ordre: { arret: meilleur.c },
        texte: `Drapeau rouge : changement de pneus libre avant la reprise. Pour ${nom(id)}, le stratège conseille des ${meilleur.c} (vous pouvez choisir un autre composé dans l'onglet du pilote).` });
      continue;
    }
    // Neutralisation : arrêt à perte réduite si le relais est assez avancé.
    if (e.neutralisation && e.neutralisation.type !== 'rouge' && restants > 0 && fait >= EVALUATION.partRelaisNeutralisation) {
      res.push({ cle: cle('neutralisation'), pilote: id, type: 'neutralisation', ordre: { arret: suivant as never },
        texte: `${e.neutralisation.type === 'vsc' ? 'VSC' : 'Voiture de sécurité'} : un arrêt coûte moins de temps maintenant. ${nom(id)} a fait ${v.tourRelais} tours sur ses pneus.${immediat(id)} On rentre ?` });
      continue;
    }
    // Undercut ou couverture : mêmes règles que le stratège (style équilibré).
    const tb = v.toursBloque;
    v.toursBloque = (ecartDevant.get(id) ?? Infinity) < UNDERCUT.ecartBloqueS ? (tb ?? 0) + 1 : 0;
    // Audit externe (I4) : les occasions suivent le style de stratégie de l'écurie (réglé par le joueur), comme pour l'IA.
    const o = occasion(e, partants, t, ordre, ecartDevant, id, partants.get(id)?.style ?? 'equilibre');
    v.toursBloque = tb;
    if (o === 'undercut' && devant) res.push({ cle: cle('undercut'), pilote: id, type: 'undercut', ordre: { arret: suivant as never },
      texte: `${nom(id)} est bloqué derrière ${nom(devant)} depuis ${(tb ?? 0) + 1} tours, à ${(ecartDevant.get(id) ?? 0).toFixed(1)} s. Undercut possible : on rentre maintenant ? Risque : ressortir dans le trafic.` });
    else if (o === 'couverture') res.push({ cle: cle('couverture'), pilote: id, type: 'couverture', ordre: { arret: suivant as never },
      texte: `La voiture qui suivait ${nom(id)} vient de s'arrêter. Couvrir son undercut en rentrant au prochain tour ?` });
    // Overcut : la voiture qui était juste devant vient de s'arrêter ; nos pneus tiennent encore.
    const justeDevant = ordre.find((x) => x !== id && a.ecuries[x] !== ecurie && e.voitures[x]!.dernierArret === a.tour && e.voitures[x]!.derriereAuArret === id);
    if (!o && restants > 0 && fait >= EVALUATION.overcutDe && fait < EVALUATION.overcutA && justeDevant) res.push({ cle: cle('overcut'), pilote: id, type: 'overcut', ordre: { prolonger: EVALUATION.toursOvercut },
      texte: `${nom(justeDevant)} vient de s'arrêter devant ${nom(id)}. Rester dehors ${EVALUATION.toursOvercut} tours de plus (overcut) ? Il faut que nos pneus tiennent.` });
  }
  // Estimation du stratège pour chaque occasion, puis tri : alertes toujours présentées ; le reste seulement s'il est recommandé.
  const sorties: PropositionCourse[] = [];
  for (const r of res) {
    const p = partants.get(r.pilote);
    const bruit = new Flux(etatInitialFlux(0, `estimation|${a.gp}|${r.cle}`)) /* audit externe (I6) : une erreur par occasion, pas par tour */.normale(0, p?.bruitEstimation ?? EVALUATION.bruitBase);
    const det = estimerDecisionDetail(e, partants, a.circuitPiste, a.d1MasseS, r.pilote, r.ordre, t);
    const est = Math.round((det.moyenne + bruit) * 10) / 10;
    const sigma = p?.bruitEstimation ?? EVALUATION.bruitBase;
    const fourchette: [number, number] = [Math.round(det.min + bruit - sigma), Math.round(det.max + bruit + sigma)];
    // Audit externe (I4) : même seuil que le stratège de l'IA (style de l'écurie, position : on tente plus hors des points, on protège un podium).
    const recommande = est >= seuilDecision(p?.style ?? 'equilibre', ordre.indexOf(r.pilote) + 1);
    const signe = (x: number) => `${x > 0 ? '+' : ''}${x}`;
    // D-368 : on dit sur quelle durée l'avis compte les places (horizon de la projection, arrêts restants comptés).
    const horizon = Math.min(EVALUATION.horizonTours, Math.max(1, a.tours - a.tour));
    const quand = horizon >= a.tours - a.tour ? 'à l’arrivée' : String(horizon) + ' tours plus tard';
    const conseil = `Avis du stratège, ${quand} (arrêts restants comptés) : entre ${signe(fourchette[0])} et ${signe(fourchette[1])} places, le plus probable ${signe(est)} (${recommande ? 'il conseille' : 'il déconseille'} ; à vous de décider).`;
    const x = { ...r, estimation: est, recommande, fourchette, texte: `${r.texte} ${conseil}` };
    // D-236 (D) : une anticipation du radar que le stratège déconseille n'est plus présentée (bilan Audy : 40 sur 60 GP, du bruit) ;
    // les alertes du moment (piste inadaptée, neutralisation, drapeau rouge) restent toujours présentées.
    const anticipation = r.cle.startsWith('radar|');
    if (tous || recommande || (r.type === 'meteo' && !anticipation) || r.type === 'neutralisation' || r.type === 'rouge') sorties.push(x);
  }
  return sorties;
}

/**
 * D-203, lot 7 (et 11) — briefing d'avant-course du stratège, à partir de ce que l'équipe sait au départ : stratégies envisageables
 * (coût estimé avec SON estimation de l'usure, donc imparfaite), fenêtres d'arrêt, difficulté de dépasser, possibilité d'undercut, risque
 * de pluie (climat du mois et radar, jamais la vraie météo à venir), adversaires proches sur la grille.
 */
export function briefingCourse(a: ApercuCourse, ecurie: string, nom: (id: string) => string = (x) => x, pluieMois?: number): string[] {
  const lignes: string[] = [];
  const nous = a.partants.filter((p) => p.ecurie === ecurie);
  if (!nous.length) return lignes;
  const p = nous[0]!, f = p.fEstime ?? p.fReel;
  const { immobilisationS } = arretEquipe(p.equipe);
  const perte = (((a.etat.perteVoieS ?? ARRETS.perteVoieS) + immobilisationS) / a.tempsS) * 100;
  const un = meilleureStrategieN(a.tours, f, perte, 1), deux = meilleureStrategieN(a.tours, f, perte, 2);
  const ecart = ((un.cout - deux.cout) / 100) * a.tempsS;
  const lib = (s: { composes: string[]; relais: number[] }) => s.composes.map((c, i) => `${c} (${s.relais[i]} t.)`).join(' → ');
  lignes.push(`Stratégies envisagées : 1 arrêt ${lib(un)} ; 2 arrêts ${lib(deux)}. Selon notre estimation de l'usure, ${Math.abs(ecart) < EVALUATION.briefingEgaliteS ? 'les deux se valent' : ecart > 0 ? `2 arrêts serait plus rapide d'environ ${ecart.toFixed(0)} s` : `1 arrêt serait plus rapide d'environ ${(-ecart).toFixed(0)} s`} — sans compter le trafic.`);
  const fiab = p.bruitEstimation ?? EVALUATION.bruitBase;
  lignes.push(`Notre estimation de l'usure est ${fiab < EVALUATION.briefingFiable ? 'fiable' : fiab < EVALUATION.briefingCorrecte ? 'correcte' : 'incertaine'} (stratège et longs relais des essais libres) : la vie réelle d'un train peut s'écarter de 10 % ou plus.`);
  const fac = a.circuitPiste.facilite;
  lignes.push(fac < EVALUATION.facileTresDur ? 'Dépasser sera très difficile : la position en piste vaut cher. Un undercut peut payer si nous restons à moins de 2 s de la voiture devant, mais ressortir dans le trafic coûterait beaucoup.'
    : fac < EVALUATION.facileDur ? 'Dépasser sera compliqué : un arrêt anticipé peut faire gagner une place si nous sommes bloqués, à condition de ressortir dans une fenêtre libre.'
    : 'Dépasser sera assez facile : gagner une place aux stands vaut moins qu\'ailleurs ; le rythme et les pneus comptent davantage.');
  // D-360 : charge du circuit pour les pneus, dite en mots ; c'est là que la consigne de pneus d'avant-course fait la différence.
  const charge = p.chargeCircuit ?? PNEUS_SELON_CIRCUIT.chargeReference;
  const fin = ` (Équipe, consignes de course : elle reste en place pour les courses suivantes, pensez à la remettre en « neutre » ensuite).`;
  if (charge >= PNEUS_SELON_CIRCUIT.briefingChargeForte) lignes.push(`Les pneus vont beaucoup souffrir ici : la consigne « Pneus : conservatrice » réduit nettement l'usure et peut faire gagner un arrêt${fin}`);
  else if (charge <= PNEUS_SELON_CIRCUIT.briefingChargeFaible) lignes.push(`Les pneus souffriront peu ici : la consigne « Pneus : agressive » coûte peu d'usure pour un rythme meilleur${fin}`);
  else lignes.push(`Usure des pneus moyenne ici : sans raison particulière, la consigne « Pneus : neutre » convient.`);
  // Vérification D-360 (22/12) : une consigne à contre-emploi, souvent oubliée d'une course à l'autre, coûte plus cher qu'avant
  // (ménager sur un circuit peu usant : −0,8 place par course). Le briefing la signale, pilote par pilote.
  for (const q of nous) {
    const n = q.consignes.pneus;
    const contre = (n === 'conservatrice' && charge <= PNEUS_SELON_CIRCUIT.briefingChargeFaible) || (n === 'agressive' && charge >= PNEUS_SELON_CIRCUIT.briefingChargeForte);
    if (contre) lignes.push(`Attention : ${nom(q.id)} est réglé sur « Pneus : ${n} », à contre-emploi sur ce circuit ; cela risque de nous coûter des places.`);
  }
  if (pluieMois !== undefined) lignes.push(`Météo : ${pluieMois >= EVALUATION.pluieElevee ? 'risque de pluie élevé' : pluieMois >= EVALUATION.pluiePossible ? 'pluie possible' : 'pluie peu probable'} à cette période (${Math.round(pluieMois * 100)} % d'après le climat) ; le radar ne voit que quelques tours à l'avance.`);
  for (const q of nous) {
    const pos = a.grille.indexOf(q.id) + 1;
    const autour = [a.grille[pos - 2], a.grille[pos]].filter((x): x is string => !!x && a.ecuries[x] !== ecurie);
    lignes.push(`${nom(q.id)} part ${pos}e${autour.length ? ` ; à surveiller : ${autour.map(nom).join(' et ')}` : ''}.`);
  }
  return lignes;
}

/** Meilleure stratégie avec exactement `n` arrêts (pour le briefing). */
function meilleureStrategieN(tours: number, f: number, perte: number, n: 1 | 2): { composes: string[]; relais: number[]; cout: number } {
  const secs: Compose[] = ['tendre', 'moyen', 'dur'];
  let best = { composes: [] as string[], relais: [] as number[], cout: Infinity };
  for (const a of secs) for (const b of secs) {
    if (n === 1) { if (a === b) continue; for (let l = ARRETS.relaisMin; l <= tours - ARRETS.relaisMin; l++) { const c = coutRelais(a, l, f) + coutRelais(b, tours - l, f) + perte; if (c < best.cout) best = { composes: [a, b], relais: [l, tours - l], cout: c }; } }
    else for (const cc of secs) { if (new Set([a, b, cc]).size < 2) continue; for (let l1 = ARRETS.relaisMin; l1 <= tours - 2 * ARRETS.relaisMin; l1 += ARRETS.pasRecherche) for (let l2 = ARRETS.relaisMin; l1 + l2 <= tours - ARRETS.relaisMin; l2 += ARRETS.pasRecherche) { const c = coutRelais(a, l1, f) + coutRelais(b, l2, f) + coutRelais(cc, tours - l1 - l2, f) + 2 * perte; if (c < best.cout) best = { composes: [a, b, cc], relais: [l1, l2, tours - l1 - l2], cout: c }; } }
  }
  return best;
}

/* ===================================================================== D-206 : ce que l'équipe voit de ses voitures */

/** Tableau de bord d'un pilote, tel que l'équipe le voit (jamais la vie réelle cachée du train ni l'avenir). */
export interface TableauPilote {
  /** Pneus : composé, tours faits, usure estimée (0 neuf → 1 au début de la falaise), tours estimés avant la falaise. */
  pneus: { compose: string; tours: number; usure: number; toursAvantFalaise: number };
  /** Batterie : réserve et maximum (unités du moteur). */
  batterie: { reserve: number; max: number };
  /** Carburant : marge à l'arrivée avec la consigne en cours, en tours de course (négatif : économie forcée en fin de course). */
  carburantMargeTours: number;
  /** Relais faits puis relais en cours : composé et tours. */
  relais: { compose: string; tours: number }[];
}

export function tableauPilote(a: ApercuCourse, id: string): TableauPilote | null {
  const v = a.etat.voitures[id], p = a.partants.find((x) => x.id === id);
  if (!v || !p) return null;
  const compose = v.composes[v.relais] as Compose;
  // Vie connue de l'équipe : nominale, avec SON estimation de l'usure de la voiture (lot 2).
  const vie = (COMPOSES[compose].vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, (p.fEstime ?? p.fReel) * (p.fBase ?? p.fReel) / p.fReel))) * Math.sqrt(facteurConsigneUsure(p.consignes, p.chargeCircuit));
  const eq = v.usureEq ?? v.tourRelais;
  const charge = CARBURANT.charge[p.consignes.charge ?? 'neutre'];
  // Audit externe (M2) : carburant déjà consommé, puis la consigne en cours jusqu'à l'arrivée.
  const consoTour = CONSIGNES.carburant[p.consignes.carburant].conso;
  const marge = a.tours * (1 + RESSOURCES.margeCarburant + charge) - ((v.carburantUtilise ?? a.tour * consoTour) + (a.tours - a.tour) * consoTour);
  const relais = v.plan.slice(0, v.relais).map((l, i) => ({ compose: v.composes[i]!, tours: l }));
  relais.push({ compose, tours: v.tourRelais });
  return { pneus: { compose, tours: v.tourRelais, usure: Math.min(PNEUS_VARIABLES.usureAfficheeMax, eq / vie), toursAvantFalaise: Math.round(vie - eq) },
    batterie: { reserve: v.reserve, max: RESSOURCES.reserveBatterie }, carburantMargeTours: Math.round(marge * 10) / 10, relais };
}

/** Plages d'humidité (0 à 1) où chaque famille de pneus est la meilleure, d'après les pénalités du moteur (graphique météo). */
export function plagesPneus(reste: number): { famille: 'sec' | 'intermediaire' | 'pluie'; de: number; a: number }[] {
  const pas = 0.01, res: { famille: 'sec' | 'intermediaire' | 'pluie'; de: number; a: number }[] = [];
  for (let h = 0; h <= 1 + 1e-9; h += pas) {
    const b = meilleurPneu(h, reste), f = b === 'intermediaire' || b === 'pluie' ? b : 'sec';
    const der = res[res.length - 1];
    // Plages jointives : la frontière est l'humidité où le meilleur pneu change.
    if (der && der.famille === f) der.a = Math.min(1, h); else { if (der) der.a = Math.min(1, h); res.push({ famille: f, de: Math.min(1, h), a: Math.min(1, h) }); }
  }
  return res;
}

/**
 * D-206 — « si on rentre maintenant » : perte d'un arrêt sur ce circuit (réduite sous voiture de sécurité ou VSC) et place estimée à la
 * sortie des stands, avec les écarts du moment (les autres voitures supposées ne pas s'arrêter). Information qu'une équipe a en direct ;
 * rien sur l'avenir. Sous voiture de sécurité, le peloton se resserre : l'estimation est alors approximative.
 */
export interface SiArret { perteS: number; /** perte d'un arrêt en course normale et sous voiture de sécurité (s) */ perteNormaleS: number; perteScS: number; place: number; devant: string | null; ecartDevantS: number | null; derriere: string | null; ecartDerriereS: number | null }

export function siArretMaintenant(a: ApercuCourse, id: string): SiArret | null {
  const e = a.etat, v = e.voitures[id], p = a.partants.find((x) => x.id === id);
  if (!v || !p || !v.enCourse) return null;
  const n = e.neutralisation;
  const facteur = n?.type === 'sc' ? NEUTRALISATIONS.sc.facteurStand : n?.type === 'vsc' ? NEUTRALISATIONS.vsc.facteurStand : n?.type === 'rouge' ? 0 : 1;
  const perteS = (a.etat.perteVoieS ?? ARRETS.perteVoieS) * facteur + (n?.type === 'rouge' ? 0 : arretEquipe(p.equipe).immobilisationS);
  const sortie = v.temps + perteS;
  const autres = e.ordre.filter((k) => k !== id && e.voitures[k]!.enCourse).map((k) => ({ k, t: e.voitures[k]!.temps })).sort((x, y) => x.t - y.t);
  const i = autres.findIndex((x) => x.t > sortie);
  const devant = i === 0 ? null : (i < 0 ? autres[autres.length - 1] : autres[i - 1]) ?? null;
  const derriere = i < 0 ? null : autres[i] ?? null;
  const r1 = (x: number) => Math.round(x * 10) / 10;
  const immo = arretEquipe(p.equipe).immobilisationS, voie = a.etat.perteVoieS ?? ARRETS.perteVoieS;
  return { perteS: r1(perteS), perteNormaleS: r1(voie + immo), perteScS: r1(voie * NEUTRALISATIONS.sc.facteurStand + immo), place: (i < 0 ? autres.length : i) + 1, devant: devant?.k ?? null, ecartDevantS: devant ? r1(sortie - devant.t) : null,
    derriere: derriere?.k ?? null, ecartDerriereS: derriere ? r1(derriere.t - sortie) : null };
}

/* ===================================================================== D-208 : stratégie d'avant-course */

/**
 * D-319 — coût de la position en piste d'une stratégie (places perdues à chaque arrêt, premier relais court, envol), en % du tour, le même
 * que celui du stratège quand il choisit (`coutPisteS`). Ajouté aux écarts affichés au joueur : avant, l'écran ne comptait que le temps
 * pur et faisait paraître les plans à plus d'arrêts meilleurs qu'ils ne le sont. Rien sous la pluie au départ (stratégie de pluie).
 */
function coutPistePct(a: ApercuCourse, s: { composes: readonly string[]; relais: readonly number[] }): number {
  return a.pluie ? 0 : (coutPisteS(s, a.circuitPiste.facilite) / a.tempsS) * 100;
}

/** Stratégie proposée au joueur avant le départ : nom, composés, relais, et coût estimé par l'équipe en secondes par rapport à la meilleure. */
export interface StrategieProposee { nom: string; composes: string[]; relais: number[]; ecartS: number; /** D-320 : pourquoi le stratège la préfère (carte recommandée, quand elle n'est pas la plus rapide). */ raison?: RaisonStrategie }

/**
 * Cartes du stratège avant le départ : sa recommandation (stratégie de l'équipe), la meilleure à 1 arrêt et la meilleure à 2 arrêts,
 * toutes estimées avec SON estimation de l'usure (imparfaite). Sous la pluie au départ : seulement la stratégie de l'équipe.
 */
export function strategiesProposees(a: ApercuCourse, id: string): StrategieProposee[] {
  const p = a.partants.find((x) => x.id === id);
  if (!p) return [];
  const f = p.fEstime ?? p.fReel;
  const perte = (((a.etat.perteVoieS ?? ARRETS.perteVoieS) + arretEquipe(p.equipe).immobilisationS) / a.tempsS) * 100;
  const cout = (s: { composes: readonly string[]; relais: readonly number[] }) => coutStrategie(s, f, perte, p.trains, a.tempsS) + coutPistePct(a, s);
  if (p.trains && !a.pluie) {
    // D-213 : avec les trains qui restent ; la recommandée est le choix du stratège (préférences de l'écurie comprises).
    const possibles = strategiesPossibles(a.tours, f, perte, p.trains, a.tempsS);
    const equipe = p.strategieImposee ? possibles[0] : p.strategie;
    const liste: { nom: string; composes: string[]; relais: number[] }[] = equipe ? [{ nom: 'Recommandée par le stratège', composes: [...equipe.composes], relais: [...equipe.relais] }] : [];
    // D-319 : la meilleure à 1 et à 2 arrêts selon le coût complet (temps pur et places perdues en piste), comme le stratège.
    const meilleureN = (n: number) => possibles.filter((x) => x.relais.length === n).reduce<typeof possibles[number] | undefined>((b, x) => (!b || cout(x) < cout(b) ? x : b), undefined);
    const n1 = meilleureN(2), n2 = meilleureN(3);
    if (n1) liste.push({ nom: '1 arrêt', composes: [...n1.composes], relais: [...n1.relais] });
    if (n2) liste.push({ nom: '2 arrêts', composes: [...n2.composes], relais: [...n2.relais] });
    const best = Math.min(...liste.map(cout));
    return liste.map((s, i) => {
      const ecartS = Math.round(((cout(s) - best) / 100) * a.tempsS * 10) / 10;
      return { nom: s.nom, composes: s.composes, relais: s.relais, ecartS, ...(i === 0 && equipe === p.strategie && p.raisonStrategie && ecartS > 0 ? { raison: p.raisonStrategie } : {}) };
    });
  }
  const equipe = meilleureStrategie(a.tours, f, perte, a.pluie);
  const liste: { nom: string; composes: string[]; relais: number[] }[] = [{ nom: 'Recommandée par le stratège', composes: [...equipe.composes], relais: [...equipe.relais] }];
  if (!a.pluie) liste.push({ nom: '1 arrêt', ...meilleureStrategieN(a.tours, f, perte, 1) }, { nom: '2 arrêts', ...meilleureStrategieN(a.tours, f, perte, 2) });
  const best = Math.min(...liste.map(cout));
  return liste.map((s) => ({ nom: s.nom, composes: s.composes, relais: s.relais, ecartS: Math.round(((cout(s) - best) / 100) * a.tempsS * 10) / 10 }));
}

/* ===================================================================== Audit externe (I1) : un seul radar par écurie */

/** Fiabilité du radar d'une écurie (1 = stratège moyen ; plus grand = moins fiable), d'après la compétence de son stratège. */
export function fiabiliteRadar(a: ApercuCourse, ecurie: string): number {
  return (a.partants.find((x) => x.ecurie === ecurie)?.bruitEstimation ?? EVALUATION.bruitBase) / EVALUATION.bruitBase;
}

/**
 * Prévision radar d'une écurie à la fin du tour en cours, sur `horizonRadar` tours : UNE seule lecture par écurie et par tour, partagée
 * par l'affichage (en-tête, graphique) et par les propositions du stratège (avant : une lecture par pilote, qui pouvaient se contredire).
 */
export function radarEcurie(a: ApercuCourse, ecurie: string): number[] {
  return radar(a.etat, a.tour, METEO_PISTE.horizonRadar, fiabiliteRadar(a, ecurie), ecurie);
}

/** Audit externe (I5) : le mot de l'humidité affiché au joueur (une seule échelle pour tout le jeu). */
export function motHumidite(h: number): 'sèche' | 'humide' | 'mouillée' | 'détrempée' {
  const M = METEO_PISTE;
  return h >= M.seuilDetrempe ? 'détrempée' : h >= M.seuilMouille ? 'mouillée' : h > M.seuilHumide ? 'humide' : 'sèche';
}

/**
 * Lot 4 (relecture interface du 22/12) : la prévision du radar en mots : premier tour prévu où l'état de la piste (même échelle que
 * `motHumidite`) diffère de l'état actuel, deux tours de suite. `prevision[j]` est l'humidité prévue au tour `tour + j + 1`. Null : pas de changement prévu.
 */
export function radarEnMots(h: number, prevision: number[], tour: number): { mot: ReturnType<typeof motHumidite>; dans: number; auTour: number } | null {
  // Le changement doit tenir sur deux tours prévus de suite (le dernier tour du radar suffit seul) : l'erreur du radar (≈ 0,09 à un tour)
  // dépasse le seuil « humide » (0,12), et sans cela une piste sèche était annoncée « humide dans 1 tour » à chaque tour.
  // Depuis une piste sèche, « humide » n'est pas annoncé : il ne change rien aux pneus (les intermédiaires ne valent mieux qu'au-delà) et
  // l'erreur corrélée du radar le faisait annoncer plusieurs tours de suite sur piste sèche.
  const actuel = motHumidite(h);
  const autre = (x: number) => { const m = motHumidite(x); return m !== actuel && !(actuel === 'sèche' && m === 'humide'); };
  const j = prevision.findIndex((x, i) => autre(x) && (i === prevision.length - 1 || autre(prevision[i + 1]!)));
  return j < 0 ? null : { mot: motHumidite(prevision[j]!), dans: j + 1, auTour: tour + j + 1 };
}

/* ===================================================================== D-234 : plans de stratégie A à D */

/**
 * Vie estimée par l'équipe d'un train neuf du composé, pour ce pilote, avec les consignes en cours (tours avant la falaise) : même formule
 * que le tableau du pilote, avec l'estimation (imparfaite) de l'usure. Sert à la frise d'usure et aux fenêtres d'arrêt.
 */
export function vieEstimee(a: ApercuCourse, id: string, compose: string): number {
  const p = a.partants.find((x) => x.id === id);
  const k = COMPOSES[compose as Compose];
  if (!p || !k) return 0;
  return (k.vie / Math.sqrt(Math.max(PNEUS_COURSE.facteurVieMin, (p.fEstime ?? p.fReel) * (p.fBase ?? p.fReel) / p.fReel))) * Math.sqrt(facteurConsigneUsure(p.consignes, p.chargeCircuit));
}

/** Plan évalué : temps de course estimé (s, places perdues en piste aux arrêts comprises (D-319), sans incident), écart à la meilleure option connue (s), nombre d'arrêts, refus éventuel. */
export interface PlanEvalue { nom: string; composes: string[]; relais: number[]; tempsS: number; ecartS: number; arrets: number; motif: string | null }

/**
 * Évalue des plans complets (depuis le départ) avec l'estimation de l'usure de l'équipe : temps de course estimé et écart à la meilleure
 * des options (plans et recommandation du stratège). Lecture seule, sans hasard.
 */
export function evaluerPlans(a: ApercuCourse, id: string, plans: { nom: string; composes: string[]; relais: number[] }[]): PlanEvalue[] {
  const p = a.partants.find((x) => x.id === id);
  if (!p) return [];
  const f = p.fEstime ?? p.fReel;
  const perte = (((a.etat.perteVoieS ?? ARRETS.perteVoieS) + arretEquipe(p.equipe).immobilisationS) / a.tempsS) * 100;
  const cout = (s: { composes: readonly string[]; relais: readonly number[] }) => coutStrategie(s, f, perte, p.trains, a.tempsS) + coutPistePct(a, s);
  const ref = strategiesProposees(a, id).map((s) => cout(s));
  const couts = plans.map((s) => (motifStrategie(a.tours, s.composes, s.relais, a.pluie) ? Infinity : cout(s)));
  const best = Math.min(...ref, ...couts.filter(Number.isFinite));
  const r1 = (x: number) => Math.round(x * 10) / 10;
  return plans.map((s, i) => {
    const c = couts[i]!;
    return { ...s, motif: motifStrategie(a.tours, s.composes, s.relais, a.pluie), arrets: s.relais.length - 1,
      tempsS: Number.isFinite(c) ? r1(a.tours * a.tempsS * (1 + p.base / 100) + (c / 100) * a.tempsS) : 0, ecartS: Number.isFinite(c) ? r1(((c - best) / 100) * a.tempsS) : 0 };
  });
}

/**
 * En course : un plan complet (modèle A à D) adapté aux tours restants d'un pilote : composés des relais du modèle qui suivent ceux déjà
 * faits, longueurs ramenées aux tours restants en gardant les proportions. Résultat au format de l'ordre `planRestant`.
 */
export function adapterPlan(a: ApercuCourse, id: string, modele: { composes: string[]; relais: number[] }): { arretDans: number; composes: string[]; relais: number[] } | null {
  const v = a.etat.voitures[id];
  if (!v || !v.enCourse) return null;
  const reste = a.tours - a.tour; // tours restants à partir du prochain tour (ordre appliqué au tour suivant)
  if (reste < 1) return null;
  const k = v.relais + 1; // nombre de relais déjà commencés
  const futurs = modele.composes.slice(k);
  if (!futurs.length) return { arretDans: 0, composes: [], relais: [] };
  // Proportions : le reste du relais en cours (part restante dans le modèle) et les relais suivants.
  const enCoursModele = Math.max(1, (modele.relais.slice(0, k).reduce((s, x) => s + x, 0)) - a.tour);
  const poids = [enCoursModele, ...modele.relais.slice(k)];
  const total = poids.reduce((s, x) => s + x, 0);
  const longueurs = poids.map((x) => Math.max(1, Math.round((x / total) * reste)));
  let ecart = reste - longueurs.reduce((s, x) => s + x, 0);
  for (let i = longueurs.length - 1; ecart !== 0 && i >= 0; i--) { const d = ecart > 0 ? ecart : Math.max(ecart, 1 - longueurs[i]!); longueurs[i]! += d; ecart -= d; }
  return { arretDans: longueurs[0]!, composes: futurs, relais: longueurs.slice(1) };
}

/**
 * D-236 (A) — effet estimé d'une consigne gardée jusqu'à l'arrivée (ou jusqu'à `tours` tours, puis retour aux consignes actuelles) :
 * la course restante est projetée avec et sans elle, avec l'estimation de l'usure de l'équipe (jamais la vraie) et sans incident.
 * Résultat : secondes gagnées (positives) ou perdues à l'arrivée, et places (arrêts avancés par l'équipe compris, hors mode manuel).
 */
/** Arrondi au dixième de seconde (affichage). */
const DIXIEMES = 10;
const dixieme = (x: number) => Math.round(x * DIXIEMES) / DIXIEMES;
export interface EffetConsigne { secondes: number; places: number; tours: number }
export function effetConsigne(a: ApercuCourse, id: string, consignes: OrdreCourse['consignes'], tours?: number): EffetConsigne | null {
  const e = a.etat, v = e.voitures[id];
  if (!v?.enCourse || a.tour >= a.tours || !consignes) return null;
  const partants = new Map<string, Partant>(a.partants.map((p) => [p.id, p]));
  const p = partants.get(id);
  if (!p) return null;
  const t = a.tour + 1, reste = a.tours - a.tour, n = Math.min(reste, tours ?? reste);
  const ordres: OrdreCourse[] = [{ tour: t, pilote: id, consignes }];
  // Retour aux consignes actuelles après `n` tours (fin de course seulement si n = reste).
  if (n < reste) {
    const retour: NonNullable<OrdreCourse['consignes']> = {};
    for (const k of Object.keys(consignes) as (keyof NonNullable<OrdreCourse['consignes']>)[]) (retour as Record<string, unknown>)[k] = p.consignes[k];
    ordres.push({ tour: t + n, pilote: id, consignes: retour });
  }
  const graine = `effet|${id}|${t}`;
  const sans = projeter(e, partants, a.circuitPiste, a.d1MasseS, [], graine, reste);
  const avec = projeter(e, partants, a.circuitPiste, a.d1MasseS, ordres, graine, reste);
  const place = (x: typeof avec) => { const f = x.ordre.filter((k) => x.voitures[k]!.enCourse); const q = f.indexOf(id); return q >= 0 ? q + 1 : f.length + 1; };
  const tps = (x: typeof avec) => x.voitures[id]!.temps;
  return { secondes: dixieme(tps(sans) - tps(avec)), places: place(sans) - place(avec), tours: n };
}
