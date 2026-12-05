/**
 * Phase 12b — soufflerie et CFD (fiche principale §5, D-170 Q6) : allocation selon le barème réel, répartition chaque semaine entre les
 * projets aéro et la recherche, efficacité d'une heure. Les heures non utilisées sont perdues (aucun report, aucun transfert).
 */

import { PIECES, SOUFFLERIE, SOUFFLERIE_PILOTEE, PROGRAMME_COMPREHENSION, type TypePiece } from '../../balance/monoplaces';
import { parametre, table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type Finances, type Installation, type Personne, type ProjetConception } from '../../model/types';
import { restrictionAero } from '../economie';

const financesDe = (m: Monde, id: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);

/** Part du barème (1 = 100 %) d'une écurie cette semaine : classement, amplification déclarée (D-169), sanction d'un dépassement du plafond. */
export function bareme(monde: Monde, idEcurie: string): number {
  const b = 1 + parametre(monde, 'soufflerie.amplification', SOUFFLERIE.amplification) * (restrictionAero(monde, idEcurie) - 1);
  return Math.max(0, b) * (1 - (financesDe(monde, idEcurie)?.sanctionAero ?? 0));
}

/** Allocation de la semaine (heures de vent, unités de CFD). */
export function allocationSemaine(monde: Monde, idEcurie: string): { heures: number; cfd: number } {
  const f = (SOUFFLERIE.periodesParAn / 52) * bareme(monde, idEcurie);
  return { heures: SOUFFLERIE.heuresParPeriode * f, cfd: SOUFFLERIE.cfdParPeriode * f };
}

/** Allocation d'une période réglementaire (affichage). */
export function allocationPeriode(monde: Monde, idEcurie: string): { heures: number; cfd: number; bareme: number } {
  const b = bareme(monde, idEcurie);
  return { heures: SOUFFLERIE.heuresParPeriode * b, cfd: SOUFFLERIE.cfdParPeriode * b, bareme: b };
}

/** Efficacité d'une heure : installations, compétence du responsable aéro, fraîcheur du pôle aéro (12b). */
export function efficaciteHeure(monde: Monde, idEcurie: string, type: 'soufflerie' | 'cfd', fraicheur = 1): number {
  const inst = (Object.values(table(monde, TABLES.installations)) as unknown as Installation[]).find((i) => i.ecurie === idEcurie && i.type === type);
  const resp = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'responsable_aero');
  const comp = ((resp?.competences['aerodynamique'] ?? 10) + (resp?.competences['correlation'] ?? 10)) / 40;
  return (SOUFFLERIE.qualiteBase + SOUFFLERIE.qualiteParNiveau * (inst?.niveau ?? 5)) * (SOUFFLERIE.competenceBase + SOUFFLERIE.competenceAmplitude * comp) * fraicheur;
}

/** D-246 : poids d'un projet dans le partage de la soufflerie (selon son niveau). */
export const poidsSoufflerie = (p: ProjetConception) => SOUFFLERIE_PILOTEE.poids[p.soufflerie ?? 'normale'];

/** D-246 : projets aéro qui peuvent recevoir de la soufflerie cette semaine (conception ou recherche, hors fabrication). */
export const projetsAero = (liste: ProjetConception[]) => liste.filter((p) => p.fabricationJoursRestants === undefined && PIECES[p.type as TypePiece]?.pole === 'aero');

/**
 * Répartition hebdomadaire (D-246) : les heures et la CFD sont partagées entre les projets aéro selon leur niveau de soufflerie ; un
 * projet de recherche aéro verse aussi ses heures à la recherche de l'écurie. Heures non attribuées (aucun projet, ou tous à
 * « aucune ») : perdues, comme dans le règlement (pas de report). Avant D-246 : parts égales et 30 % « avenir », perdus sans projet de
 * recherche aéro.
 */
export function repartirSoufflerie(monde: Monde, e: Ecurie, projetsEcurie: ProjetConception[], fraicheurAero = 1): void {
  const { heures, cfd } = allocationSemaine(monde, e.id);
  // D-273 : le programme de compréhension prend une part de la soufflerie et de la CFD aux projets.
  const k0 = e.programmeComprehension ? 1 - PROGRAMME_COMPREHENSION.partSoufflerie : 1;
  const effH = heures * efficaciteHeure(monde, e.id, 'soufflerie', fraicheurAero) * k0;
  const effC = cfd * efficaciteHeure(monde, e.id, 'cfd', fraicheurAero) * k0;
  const aero = projetsAero(projetsEcurie);
  const total = aero.reduce((a, p) => a + poidsSoufflerie(p), 0);
  if (total <= 0) { for (const p of aero) delete p.heuresSemaine; return; }
  for (const p of aero) {
    const k = poidsSoufflerie(p) / total;
    if (k <= 0) { delete p.heuresSemaine; continue; }
    p.heuresSemaine = Math.round(effH * k * 100) / 100;
    p.heures = Math.round(((p.heures ?? 0) + effH * k) * 100) / 100;
    p.cfd = Math.round(((p.cfd ?? 0) + effC * k) * 10) / 10;
    if (p.recherche) e.heuresRecherche = Math.round(((e.heuresRecherche ?? 0) + effH * k) * 100) / 100;
  }
}

/** D-246 : multiplicateur du gain d'une pièce selon les heures de vent reçues (équilibrage déclaré, paramètre `soufflerie.bonusPiece`). */
export function bonusSoufflerie(monde: Monde, heures: number): number {
  const b = parametre(monde, 'soufflerie.bonusPiece', SOUFFLERIE_PILOTEE.bonusDefaut);
  return 1 + b * (1 - Math.exp(-Math.max(0, heures) / SOUFFLERIE_PILOTEE.bonusReference));
}

/** Facteur de la recherche aéro de la phase 8 pour les heures reçues sur la période (rendement décroissant). */
export function facteurRechercheSoufflerie(heures: number): number {
  return SOUFFLERIE.rechercheMin + SOUFFLERIE.rechercheAmplitude * (1 - Math.exp(-heures / SOUFFLERIE.rechercheReference));
}

/** D-246 : ce que la soufflerie et la CFD ont apporté à un projet jusqu'ici (affichage, mêmes formules que la fin de conception). */
export function effetsSoufflerie(monde: Monde, p: ProjetConception): { heures: number; cfd: number; variantes: number; variantesMax: number; precision: number; detection: number; bonus: number; vitesse: number } {
  const h = p.heures ?? 0, c = p.cfd ?? 0;
  return {
    heures: h, cfd: c,
    variantes: Math.min(SOUFFLERIE.variantesMax, 1 + Math.floor(c / SOUFFLERIE.cfdParVariante)), variantesMax: SOUFFLERIE.variantesMax,
    precision: 1 - 1 / Math.sqrt(1 + h / SOUFFLERIE.heuresValidation),
    detection: 1 - Math.exp(-h / SOUFFLERIE.heuresDetection),
    bonus: bonusSoufflerie(monde, h) - 1,
    vitesse: accelerationSoufflerie(monde, p) - 1,
  };
}

/** D-246 (2) : accélération de la conception d'une pièce aéro par les heures de vent de la semaine (paramètre `soufflerie.vitessePiece`). */
export function accelerationSoufflerie(monde: Monde, p: ProjetConception): number {
  if (p.recherche || PIECES[p.type as TypePiece]?.pole !== 'aero') return 1;
  const v = parametre(monde, 'soufflerie.vitessePiece', SOUFFLERIE_PILOTEE.vitesseDefaut);
  return 1 + v * (1 - Math.exp(-(p.heuresSemaine ?? 0) / SOUFFLERIE_PILOTEE.vitesseReference));
}
