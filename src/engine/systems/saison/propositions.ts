/**
 * D-203, lot 1 — propositions du stratège au joueur (mode assisté). Elles sont calculées sur l'aperçu de la course à la fin d'un tour,
 * avec la seule information visible (positions, écarts, tours faits sur les pneus, arrêts des autres, météo du moment) : jamais avec
 * l'avenir. Le joueur accepte (l'ordre est envoyé par la commande commune `course.ordre`) ou refuse.
 */
import { UNDERCUT } from '../../balance/course';
import type { OrdreCourse } from '../../model/types';
import { meteoAuTour, occasion, type Partant } from './course-piste';
import type { ApercuCourse } from './index';

export type TypeProposition = 'undercut' | 'couverture' | 'neutralisation' | 'meteo' | 'overcut';
export interface PropositionCourse {
  /** Identifie l'occasion (une seule proposition par type, par pilote et par relais). */
  cle: string;
  pilote: string; type: TypeProposition; texte: string;
  ordre: Omit<OrdreCourse, 'tour' | 'pilote'>;
}

const PNEU_SEC = (reste: number) => (reste <= 14 ? 'tendre' : reste <= 24 ? 'moyen' : 'dur') as 'tendre' | 'moyen' | 'dur';

export function propositionsCourse(a: ApercuCourse, ecurie: string, nom: (id: string) => string = (x) => x): PropositionCourse[] {
  const e = a.etat, t = a.tour + 1, res: PropositionCourse[] = [];
  if (a.tour >= a.tours - 1) return res;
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
    // Météo : pneus qui ne correspondent plus à la piste.
    if (e.changementsMeteo?.length) {
      const mouille = meteoAuTour(e, t), pluie = v.composes[v.relais] === 'pluie';
      if (mouille !== pluie) {
        res.push({ cle: cle('meteo'), pilote: id, type: 'meteo', ordre: { arret: mouille ? 'pluie' : PNEU_SEC(a.tours - t) },
          texte: mouille ? `${nom(id)} est en pneus secs sur une piste mouillée : rentrer pour des pneus pluie ?` : `La piste sèche : ${nom(id)} peut repasser en pneus secs.` });
        continue;
      }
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
  return res;
}
