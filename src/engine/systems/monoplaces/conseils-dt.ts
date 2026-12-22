/**
 * Lot 2 du mode autonome (D-357) — « Ce que ferait votre directeur technique » : les points où les réglages de l'écurie du joueur
 * diffèrent de ce que ferait son directeur technique délégué cette semaine, avec exactement ses règles (rythme des projets, soufflerie,
 * part de soufflerie pour la recherche, programme de compréhension, recherche à lancer, effort moteur). Lecture seule : l'IA garde ses
 * règles, le joueur reste libre (la mesure D-343/D-344 montre que l'assistant fait mieux que le DT sur les choix de pièces).
 * Lu par : la carte de l'écran Technique.
 */
import { PIECES, PROGRAMME_COMPREHENSION, SOUFFLERIE, type TypePiece } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie } from '../../model/types';
import { conseilSoufflerie, deficitEstime, motifRefusProjet, parcourirRechercheDT, partSouffleriePolitique, projets, rythmeConseille } from './conception';
import { teamPrincipal } from '../humain/decision';
import { enveloppeRestante } from './depenses';
import { conseilMoteur, etatPreparationMoteur } from './moteur-reforme';

export interface ConseilDT {
  domaine: 'rythme' | 'soufflerie' | 'soufflerie_recherche' | 'comprehension' | 'recherche' | 'moteur';
  texte: string;
  /** Écran où agir (libellé lisible). */
  ou: string;
}

const RYTHME: Record<string, string> = { allege: 'allégé', normal: 'normal', intensif: 'intensif' };
const SOUFF: Record<string, string> = { aucune: 'aucune', peu: 'peu', normale: 'normale', beaucoup: 'beaucoup' };

export function conseilsDirecteurTechnique(monde: Monde, idEcurie: string): ConseilDT[] {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e) return [];
  const res: ConseilDT[] = [];
  const enCours = projets(monde, idEcurie).filter((p) => p.fabricationJoursRestants === undefined);
  for (const p of enCours) {
    const lib = PIECES[p.type as keyof typeof PIECES].libelle;
    const r = rythmeConseille(monde, idEcurie, p), actuel = p.rythme ?? 'normal';
    if (r !== actuel) res.push({ domaine: 'rythme', texte: `${lib}${p.recherche ? ' (recherche)' : ''} : rythme ${RYTHME[r]} au lieu de ${RYTHME[actuel]}${r === 'allege' ? ', l’équipe est épuisée' : r === 'intensif' ? ', l’équipe est fraîche' : ''}.`, ou: 'Technique → Projets' });
    if (PIECES[p.type as keyof typeof PIECES].pole === 'aero') {
      const s = conseilSoufflerie(monde, p), sa = p.soufflerie ?? 'normale';
      if (s !== sa) res.push({ domaine: 'soufflerie', texte: `${lib}${p.recherche ? ' (recherche)' : ''} : soufflerie « ${SOUFF[s]} » au lieu de « ${SOUFF[sa]} » (conseil du responsable aéro).`, ou: 'Technique → Projets' });
    }
  }
  const part = partSouffleriePolitique(monde, e), partA = e.souffleriePartRecherche ?? SOUFFLERIE.partRechercheDefaut;
  if (Math.abs(part - partA) > 1e-9) res.push({ domaine: 'soufflerie_recherche', texte: `Part de la soufflerie réservée à la recherche : ${Math.round(part * 100)} % au lieu de ${Math.round(partA * 100)} %${part > partA ? ' (une recherche prépare le prochain règlement)' : ''}.`, ou: 'Technique → Soufflerie' });
  if (!e.programmeComprehension && deficitEstime(monde, idEcurie) >= PROGRAMME_COMPREHENSION.seuilIA && enveloppeRestante(monde, idEcurie) >= PROGRAMME_COMPREHENSION.coutSemaineMEUR)
    res.push({ domaine: 'comprehension', texte: `Lancer le programme de compréhension : la voiture n’est pas comprise (environ ${deficitEstime(monde, idEcurie).toFixed(1).replace('.', ',')} points perdus selon l’ingénieur en chef).`, ou: 'Technique → Voiture' });
  // Recherches : toutes celles que lancerait le directeur technique cette semaine (sa règle et son tirage), même dans un pôle où une
  // recherche est déjà en cours (il en vise plusieurs par pôle).
  const auteur = teamPrincipal(monde, idEcurie)?.id;
  const lancees: { piece: TypePiece; pole: string }[] = [];
  parcourirRechercheDT(monde, e, (prm) => {
    if (auteur && motifRefusProjet(monde, auteur, prm)) return false;
    lancees.push({ piece: prm.type, pole: PIECES[prm.type].pole });
    return true;
  });
  for (const pole of ['aero', 'conception'] as const) {
    const l = lancees.filter((x) => x.pole === pole);
    if (l.length) res.push({ domaine: 'recherche', texte: `Lancer ${l.length > 1 ? `${l.length} recherches` : 'une recherche'} ${pole === 'aero' ? 'aérodynamique' + (l.length > 1 ? 's' : '') : 'de conception'} : ${l.map((x) => PIECES[x.piece].libelle.toLowerCase()).join(', ')}.`, ou: 'Technique → Recherche et avenir' });
  }
  const prep = etatPreparationMoteur(monde, idEcurie);
  if (prep) { const c = conseilMoteur(monde, idEcurie).effort; if (c && c !== prep.effort) res.push({ domaine: 'moteur', texte: `Moteur ${prep.generation.annee} : effort de préparation « ${c} » au lieu de « ${prep.effort} ».`, ou: 'Technique → Recherche et avenir → Moteurs' }); }
  return res;
}
