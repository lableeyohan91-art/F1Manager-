/**
 * Potentiel estimé (phase 6a §6) : personne ne lit le vrai potentiel, sauf la formule de progression.
 * Chaque écurie s'en fait une idée en fourchette, plus ou moins juste selon :
 * - la jeunesse de la personne (un jeune est difficile à juger) ;
 * - le temps d'observation (saisons d'activité visibles, présence dans l'écurie) ;
 * - le niveau de son département recrutement, et son biais propre (optimiste ou pessimiste).
 * L'estimation est recalculée à la demande, de façon déterministe (tirage local par écurie, personne et année) :
 * aucune table à stocker, donc pas de volume à borner. Les missions de repérage (à concevoir) resserreront la fourchette.
 */

import { CONNAISSANCE_AFFICHEE, ESTIMATION } from '../../balance/carriere';
import { tirageLocal } from '../../core/moteur';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Departement, type Personne } from '../../model/types';
import { niveauCarriere } from './profil';
import { REPERAGE } from '../../balance/juniors';
import type { Connaissance } from '../../model/types';

/** Connaissance (0 à 1) qu'une écurie a d'une personne grâce au repérage (lecture directe, pas de dépendance circulaire). */
function connaissance(monde: Monde, idEcurie: string, idPersonne: string): number {
  return (table(monde, TABLES.connaissances)[`${idEcurie}:${idPersonne}`] as unknown as Connaissance | undefined)?.niveau ?? 0;
}

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

export interface PotentielEstime { centre: number; demiLargeur: number }

/**
 * Estimation du potentiel de `p` par l'écurie `idEcurie`.
 * `null` = l'opinion du paddock (valeur de marché) : pas de département ni de biais d'écurie.
 */
export function potentielEstime(monde: Monde, idEcurie: string | null, p: Personne): PotentielEstime {
  const age = monde.date.annee - p.anneeNaissance;
  const t = borner((age - ESTIMATION.ageJeune) / (ESTIMATION.ageVeteran - ESTIMATION.ageJeune), 0, 1);
  const base = ESTIMATION.demiLargeurJeune + t * (ESTIMATION.demiLargeurVeteran - ESTIMATION.demiLargeurJeune);
  const dep = idEcurie
    ? (Object.values(table(monde, TABLES.departements)) as unknown as Departement[]).find((d) => d.ecurie === idEcurie && d.type === 'recrutement')
    : undefined;
  const niveauDep = dep?.niveauMoyen ?? 10;
  // Phase 6b : les saisons juniors comptent comme du temps d'observation.
  const observees = (p.carriere?.saisonsActives ?? 0) + (p.carriere?.juniors?.length ?? 0) + (idEcurie && p.ecurie === idEcurie ? 2 : 0);
  // Phase 6b-2 (audit) : la connaissance acquise par repérage resserre la fourchette progressivement, puis s'efface ;
  // le biais du département demeure.
  const k = idEcurie ? connaissance(monde, idEcurie, p.id) : 0;
  const demiLargeur = ((base * (ESTIMATION.max - ESTIMATION.amplitude * (niveauDep / 20))) / (1 + ESTIMATION.observation * (observees + REPERAGE.observationAjoutee * k))) * (1 - (1 - REPERAGE.facteurLargeur) * k);
  const biais = dep ? tirageLocal(monde, 'recrutement.biais', dep.id).normale(0, ESTIMATION.biaisDepartement) : 0;
  const erreur = tirageLocal(monde, 'recrutement.estimation', idEcurie ?? 'paddock', p.id, monde.date.annee).normale(0, demiLargeur / 2);
  // On ne peut pas estimer un potentiel inférieur à ce que la personne montre déjà.
  const centre = borner(Math.max(niveauCarriere(p), p.potentiel + biais + erreur), 1, 20);
  return { centre: Math.round(centre * 10) / 10, demiLargeur: Math.round(demiLargeur * 10) / 10 };
}

/**
 * D-325 : connaissance qu'une écurie a d'une personne, pour l'affichage de ses notes détaillées. Égale à 1 pour ses propres employés et
 * pour les profils étudiés par son directeur sportif (rapports de recrutement) ; au moins `plancherTitulaireF1` pour un pilote titulaire
 * de F1 ; sinon la connaissance acquise par repérage.
 */
export function connaissanceAffichee(monde: Monde, idEcurie: string, p: Personne): number {
  if (p.ecurie === idEcurie && p.statut === 'actif') return 1;
  const j = monde.joueur;
  if (j?.ecurie === idEcurie && j.baquet?.liste.includes(p.id)) return 1;
  const k = connaissance(monde, idEcurie, p.id);
  return p.poste === 'pilote_titulaire' && p.statut === 'actif' ? Math.max(k, CONNAISSANCE_AFFICHEE.plancherTitulaireF1) : k;
}

/** D-325 : note telle qu'une écurie la voit : inconnue (null), fourchette [min, max] qui contient la vraie note, ou exacte (min = max). */
export function noteVue(monde: Monde, idEcurie: string, p: Personne, cle: string, vraie: number): { min: number; max: number } | null {
  const K = CONNAISSANCE_AFFICHEE;
  const k = connaissanceAffichee(monde, idEcurie, p);
  const v = Math.round(vraie);
  if (k < K.seuilInconnu) return null;
  if (k >= K.seuilExact) return { min: v, max: v };
  const largeur = Math.max(1, Math.round(1 + (K.largeurMax - 1) * ((K.seuilExact - k) / (K.seuilExact - K.seuilInconnu))));
  // Position de la vraie note dans la fourchette : tirée une fois pour toutes (écurie, personne, note), stable d'une ouverture à l'autre.
  const decalage = tirageLocal(monde, 'affichage.note', idEcurie, p.id, cle).entier(0, largeur);
  let min = v - decalage, max = min + largeur;
  if (min < 1) { max += 1 - min; min = 1; }
  if (max > 20) { min -= max - 20; max = 20; }
  return { min: Math.max(1, min), max };
}
