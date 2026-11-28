/**
 * D-203, lot 1 — propositions du stratège au joueur (mode assisté). Elles sont calculées sur l'aperçu de la course à la fin d'un tour,
 * avec la seule information visible (positions, écarts, tours faits sur les pneus, arrêts des autres, météo du moment) : jamais avec
 * l'avenir. Le joueur accepte (l'ordre est envoyé par la commande commune `course.ordre`) ou refuse.
 */
import { EVALUATION, UNDERCUT } from '../../balance/course';
import { Flux, etatInitialFlux } from '../../core/hasard';
import type { OrdreCourse } from '../../model/types';
import { estimerDecision, humidite, meilleurPneu, meteoAuTour, occasion, penaliteHumidite, radar, type Partant } from './course-piste';
import { METEO_PISTE } from '../../balance/course';
import type { Compose } from './course-tours';
import type { ApercuCourse } from './index';

export type TypeProposition = 'undercut' | 'couverture' | 'neutralisation' | 'meteo' | 'overcut' | 'rouge';
export interface PropositionCourse {
  /** Identifie l'occasion (une seule proposition par type, par pilote et par relais). */
  cle: string;
  pilote: string; type: TypeProposition; texte: string;
  ordre: Omit<OrdreCourse, 'tour' | 'pilote'>;
  /** D-203, lot 7 : places que le stratège pense gagner (projection sans connaissance de l'avenir, avec son erreur) ; conseil. */
  estimation: number; recommande: boolean;
}

const PNEU_SEC = (reste: number) => (reste <= 14 ? 'tendre' : reste <= 24 ? 'moyen' : 'dur') as 'tendre' | 'moyen' | 'dur';

/**
 * `tous` : toutes les occasions, même celles que le stratège déconseille (bancs). Sinon : les occasions recommandées, plus les alertes
 * (météo, neutralisation) toujours présentées avec le conseil du stratège.
 */
export function propositionsCourse(a: ApercuCourse, ecurie: string, nom: (id: string) => string = (x) => x, tous = false): PropositionCourse[] {
  const e = a.etat, t = a.tour + 1;
  const res: Omit<PropositionCourse, 'estimation' | 'recommande'>[] = [];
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
      const h = humidite(e, t), cur = v.composes[v.relais] as Compose, reste = a.tours - t;
      const best = meilleurPneu(h, reste);
      const lib = (c: string) => ({ intermediaire: 'intermédiaires', pluie: 'pneus pluie', tendre: 'tendres', moyen: 'moyens', dur: 'durs' })[c] ?? c;
      if (penaliteHumidite(cur, h) - penaliteHumidite(best, h) >= METEO_PISTE.seuilChangement) {
        res.push({ cle: cle('meteo'), pilote: id, type: 'meteo', ordre: { arret: best },
          texte: `La piste ${h >= 0.45 ? 'est mouillée' : h > 0.12 ? 'est humide' : 'sèche'} : ${nom(id)} perd du temps avec ses ${lib(cur)}. Rentrer pour des ${lib(best)} ?` });
        continue;
      }
      const p = partants.get(id);
      const fiab = (p?.bruitEstimation ?? EVALUATION.bruitBase) / EVALUATION.bruitBase;
      const prev = radar(e, a.tour, 5, fiab, `${ecurie}|${id}`);
      const j = prev.findIndex((hf) => penaliteHumidite(cur, hf) - penaliteHumidite(meilleurPneu(hf, reste), hf) >= METEO_PISTE.seuilChangement);
      if (j >= 0 && j <= 3) {
        const cible = meilleurPneu(prev[j]!, reste);
        res.push({ cle: `radar|${id}|${v.relais}|${cible}`, pilote: id, type: 'meteo', ordre: { arret: cible },
          texte: `Radar (fiabilité ${fiab < 0.8 ? 'bonne' : fiab < 1.2 ? 'moyenne' : 'faible'}) : la piste devrait ${prev[j]! > h ? 'se mouiller' : 'sécher'} dans environ ${j + 1} tour${j ? 's' : ''}. Anticiper en passant aux ${lib(cible)} ? C'est un pari : la prévision peut se tromper.` });
        continue;
      }
    }
    // Drapeau rouge (lot 5) : changement de pneus libre avant la reprise ; le stratège compare les composés.
    const derniere = e.neutralisations[e.neutralisations.length - 1];
    if (e.neutralisation?.type === 'rouge' && derniere?.tour === t) {
      const choix = (meteoAuTour(e, t) ? ['intermediaire', 'pluie'] : ['tendre', 'moyen', 'dur']) as Compose[];
      const scores = choix.map((c) => ({ c, s: estimerDecision(e, partants, a.circuitPiste, a.d1MasseS, id, { arret: c }, t) }));
      const meilleur = scores.sort((x, y) => y.s - x.s)[0]!;
      res.push({ cle: cle('rouge'), pilote: id, type: 'rouge', ordre: { arret: meilleur.c },
        texte: `Drapeau rouge : changement de pneus libre avant la reprise. Pour ${nom(id)}, le stratège conseille des ${meilleur.c} (vous pouvez choisir un autre composé dans l'onglet du pilote).` });
      continue;
    }
    // Neutralisation : arrêt à perte réduite si le relais est assez avancé.
    if (e.neutralisation && e.neutralisation.type !== 'rouge' && restants > 0 && fait >= 0.5) {
      res.push({ cle: cle('neutralisation'), pilote: id, type: 'neutralisation', ordre: { arret: suivant as never },
        texte: `${e.neutralisation.type === 'vsc' ? 'VSC' : 'Voiture de sécurité'} : un arrêt coûte moins de temps maintenant. ${nom(id)} a fait ${v.tourRelais} tours sur ses pneus. On rentre ?` });
      continue;
    }
    // Undercut ou couverture : mêmes règles que le stratège (style équilibré).
    const tb = v.toursBloque;
    v.toursBloque = (ecartDevant.get(id) ?? Infinity) < UNDERCUT.ecartBloqueS ? (tb ?? 0) + 1 : 0;
    const o = occasion(e, partants, t, ordre, ecartDevant, id, 'equilibre');
    v.toursBloque = tb;
    if (o === 'undercut' && devant) res.push({ cle: cle('undercut'), pilote: id, type: 'undercut', ordre: { arret: suivant as never },
      texte: `${nom(id)} est bloqué derrière ${nom(devant)} depuis ${(tb ?? 0) + 1} tours, à ${(ecartDevant.get(id) ?? 0).toFixed(1)} s. Undercut possible : on rentre maintenant ? Risque : ressortir dans le trafic.` });
    else if (o === 'couverture') res.push({ cle: cle('couverture'), pilote: id, type: 'couverture', ordre: { arret: suivant as never },
      texte: `La voiture qui suivait ${nom(id)} vient de s'arrêter. Couvrir son undercut en rentrant au prochain tour ?` });
    // Overcut : la voiture qui était juste devant vient de s'arrêter ; nos pneus tiennent encore.
    const justeDevant = ordre.find((x) => x !== id && a.ecuries[x] !== ecurie && e.voitures[x]!.dernierArret === a.tour && e.voitures[x]!.derriereAuArret === id);
    if (!o && restants > 0 && fait >= 0.6 && fait < 0.95 && justeDevant) res.push({ cle: cle('overcut'), pilote: id, type: 'overcut', ordre: { prolonger: 3 },
      texte: `${nom(justeDevant)} vient de s'arrêter devant ${nom(id)}. Rester dehors 3 tours de plus (overcut) ? Il faut que nos pneus tiennent.` });
  }
  // Estimation du stratège pour chaque occasion, puis tri : alertes toujours présentées ; le reste seulement s'il est recommandé.
  const sorties: PropositionCourse[] = [];
  for (const r of res) {
    const p = partants.get(r.pilote);
    const bruit = new Flux(etatInitialFlux(0, `estimation|${a.gp}|${r.cle}|${a.tour}`)).normale(0, p?.bruitEstimation ?? EVALUATION.bruitBase);
    const est = Math.round((estimerDecision(e, partants, a.circuitPiste, a.d1MasseS, r.pilote, r.ordre, t) + bruit) * 10) / 10;
    const recommande = est >= EVALUATION.seuilProposition;
    const conseil = `Estimation du stratège : ${est >= 0 ? '+' : ''}${est.toLocaleString('fr-FR')} place${Math.abs(est) >= 2 ? 's' : ''} (${recommande ? 'conseillé' : 'déconseillé'} ; ce n'est qu'une estimation).`;
    const x = { ...r, estimation: est, recommande, texte: `${r.texte} ${conseil}` };
    if (tous || recommande || r.type === 'meteo' || r.type === 'neutralisation' || r.type === 'rouge') sorties.push(x);
  }
  return sorties;
}
