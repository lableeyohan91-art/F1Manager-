/**
 * Lot 2 du mode autonome (D-357) — « Ce que ferait votre directeur technique » : les points où les réglages de l'écurie du joueur
 * diffèrent de ce que ferait son directeur technique délégué cette semaine, avec exactement ses règles (rythme des projets, soufflerie,
 * part de soufflerie pour la recherche, programme de compréhension, recherche à lancer, effort moteur). Lecture seule : l'IA garde ses
 * règles, le joueur reste libre (la mesure D-343/D-344 montre que l'assistant fait mieux que le DT sur les choix de pièces).
 * Lu par : la carte de l'écran Technique.
 */
import { PIECES, PROGRAMME_COMPREHENSION, SOUFFLERIE } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie } from '../../model/types';
import { conseilSoufflerie, deficitEstime, partSouffleriePolitique, projets, rythmeConseille } from './conception';
import { enveloppeRestante } from './depenses';
import { conseilMoteur, etatPreparationMoteur } from './moteur-reforme';
import { rechercheAConseiller } from './qualites';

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
  const enRecherche = new Set(enCours.filter((p) => p.recherche).map((p) => PIECES[p.type as keyof typeof PIECES].pole));
  for (const pole of ['aero', 'conception'] as const) {
    if (enRecherche.has(pole)) continue;
    const c = rechercheAConseiller(monde, idEcurie, pole);
    if (c) res.push({ domaine: 'recherche', texte: `Lancer une recherche ${pole === 'aero' ? 'aérodynamique' : 'de conception'} : ${PIECES[c.piece].libelle.toLowerCase()}.`, ou: 'Technique → Recherche et avenir' });
  }
  const prep = etatPreparationMoteur(monde, idEcurie);
  if (prep) { const c = conseilMoteur(monde, idEcurie).effort; if (c && c !== prep.effort) res.push({ domaine: 'moteur', texte: `Moteur ${prep.generation.annee} : effort de préparation « ${c} » au lieu de « ${prep.effort} ».`, ou: 'Technique → Recherche et avenir → Moteurs' }); }
  return res;
}
