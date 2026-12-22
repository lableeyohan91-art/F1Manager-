/**
 * Lot 3 du mode autonome (D-359) — « rendement constaté de vos projets » : pour les dernières pièces conçues d'un pôle, gain estimé par le
 * responsable à la fin de la conception (`estimee − base`) rapporté au gain annoncé à l'écran au lancement (`attendue − base`). Deux
 * chiffres que l'écurie connaît déjà : aucune efficacité réelle n'est révélée. Lecture seule ; l'IA ne le lit pas.
 * Lu par : l'écran « Nouvelle pièce ».
 */
import { PIECES, RENDEMENT_CONSTATE, type TypePiece } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type PieceVoiture } from '../../model/types';

export interface RendementConstate { pieces: number; /** gain estimé / gain annoncé (1 = conforme à l'annonce). */ rapport: number }

export function rendementConstate(monde: Monde, idEcurie: string, pole: 'aero' | 'conception'): RendementConstate | null {
  const ps = (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[])
    .filter((x) => {
      const a = x.annonceLancement;
      return x.ecurie === idEcurie && !!a && x.estimee !== undefined && PIECES[x.type as TypePiece]?.pole === pole
        && a.attendue - a.base >= RENDEMENT_CONSTATE.gainAnnonceMin && x.saison === a.annee && (!a.reglement || x.reglement === a.reglement);
    })
    // Les plus récentes d'abord : date de lancement (année, semaine), puis identifiant pour départager.
    .sort((a, b) => b.annonceLancement!.annee - a.annonceLancement!.annee || b.annonceLancement!.semaine - a.annonceLancement!.semaine || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0))
    .slice(0, RENDEMENT_CONSTATE.piecesMax);
  if (ps.length < RENDEMENT_CONSTATE.piecesMin) return null;
  const annonce = ps.reduce((s, x) => s + (x.annonceLancement!.attendue - x.annonceLancement!.base), 0);
  const estime = ps.reduce((s, x) => s + (x.estimee! - x.annonceLancement!.base), 0);
  return { pieces: ps.length, rapport: annonce > 0 ? estime / annonce : 1 };
}
