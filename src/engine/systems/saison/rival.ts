/**
 * Lot 5 du mode autonome (D-355) — rival de saison : l'écurie juste devant au championnat constructeurs (ou, pour le leader, celle
 * juste derrière), l'écart de points et son évolution course après course. Lecture seule, tirée des résultats des Grands Prix de la
 * saison : aucune règle ni aucun état ajouté. Lu par : la carte « Rival au championnat » de l'accueil.
 */
import { table, type Monde } from '../../core/monde';
import { TABLES, type GrandPrix, type Saison } from '../../model/types';

export interface DuelChampionnat {
  rival: string;
  /** true : le rival est devant (à rattraper) ; false : il est derrière (à tenir à distance). */
  devant: boolean;
  rang: number;
  /** Écart de points (positif = nous devant le rival). */
  ecart: number;
  /** Écart après chacune des dernières manches (la plus ancienne d'abord), au plus `RIVAL_HISTORIQUE` manches. */
  historique: { manche: number; ecart: number }[];
  /** Points marqués par nous et par le rival au dernier Grand Prix. */
  dernier?: { manche: number; nous: number; lui: number };
  /** Manches restantes et points encore en jeu par écurie (deux voitures, au barème de la saison). */
  restantes: number;
  enJeu: number;
}

/** Nombre de manches montrées dans l'évolution de l'écart (affichage). Unité : Grands Prix. */
export const RIVAL_HISTORIQUE = 6;

export function duelChampionnat(monde: Monde, idEcurie: string): DuelChampionnat | null {
  const annee = monde.date.annee;
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === annee).sort((a, b) => a.manche - b.manche);
  const faits = gps.filter((g) => g.termine);
  if (!faits.length) return null;
  const cumul = new Map<string, number>();
  const etapes: Map<string, number>[] = [];
  for (const g of faits) {
    for (const r of g.resultats) cumul.set(r.ecurie, (cumul.get(r.ecurie) ?? 0) + r.points);
    etapes.push(new Map(cumul));
  }
  // Classement officiel (départage par victoires puis par places, `trierClassements`), pas un nouveau tri par points.
  const saison = table(monde, TABLES.saisons)[`ssn_${annee}`] as unknown as Saison | undefined;
  if (!saison) return null;
  const classement = saison.constructeurs.map((c) => c.ecurie);
  const rang = classement.indexOf(idEcurie) + 1;
  if (rang <= 0 || classement.length < 2) return null;
  const devant = rang > 1;
  const rival = classement[devant ? rang - 2 : rang]!;
  const ecartA = (m: Map<string, number>) => (m.get(idEcurie) ?? 0) - (m.get(rival) ?? 0);
  const historique = etapes.slice(-RIVAL_HISTORIQUE).map((m, i, t) => ({ manche: faits[faits.length - t.length + i]!.manche, ecart: ecartA(m) }));
  const der = faits[faits.length - 1]!;
  const pts = (id: string) => der.resultats.filter((r) => r.ecurie === id).reduce((a, r) => a + r.points, 0);
  const bareme = saison.bareme ?? [];
  const parCourse = (bareme[0] ?? 0) + (bareme[1] ?? 0);
  const restantes = gps.length - faits.length;
  const pt = (id: string) => saison.constructeurs.find((c) => c.ecurie === id)?.points ?? 0;
  return { rival, devant, rang, ecart: pt(idEcurie) - pt(rival), historique, dernier: { manche: der.manche, nous: pts(idEcurie), lui: pts(rival) }, restantes, enJeu: restantes * parCourse };
}
