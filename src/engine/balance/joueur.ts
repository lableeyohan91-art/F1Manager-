/**
 * Phase 10 — le joueur (docs/systemes/phase-10-joueur.md). Valeurs PROVISOIRES (D-120).
 */

/**
 * Délégations par défaut d'une écurie dirigée par le joueur : `true` = l'équipe décide avec les règles de l'IA.
 * Au départ, le joueur gère lui-même ses pilotes ; tout le reste est délégué (il découvre le jeu sans être submergé).
 * Phase 11 : `communication` (conférences de presse) ; délégué, le service de communication répond avec les règles de l'IA.
 * Phase 11c : `commercial` (contrats de sponsoring, objectifs de course, opérations) : non délégué au départ (D-155 question 7) ;
 * sans réponse du joueur, l'équipe tranche à l'échéance avec les règles de l'IA.
 * La recherche (directeur technique) et les stands (directeur sportif) ont leurs propres drapeaux (phases 8b et 8d-1).
 */
export const DELEGATIONS_DEFAUT = { pilotes: false, personnel: true, academie: true, politique: true, communication: true, commercial: false } as const;

/** Recherche et stands délégués au départ (drapeaux des phases 8b et 8d). */
export const DELEGATION_RECHERCHE_DEFAUT = true;
export const DELEGATION_STANDS_DEFAUT = true;

/**
 * Manager incarné par le joueur :
 * - traits et valeurs neutres (note 10, sur 20) : ils ne pèsent dans aucun sens sur les relations et les décisions déléguées ;
 * - compétences de team principal (note sur 20) : celles d'un team principal moyen de la grille de départ ;
 * - âge (ans) : sans effet sur la retraite (le joueur ne prend jamais sa retraite à sa place) ;
 * - durée du premier contrat (saisons).
 */
/** Manager du joueur : couches cachées neutres, âge par défaut et bornes de l'âge choisi à la création (ans). */
export const MANAGER_JOUEUR = {
  trait: 10, valeur: 10, competence: 12, age: 45, ageMin: 28, ageMax: 70, dureeContratAnnees: 3,
  /** D-297 : forme d'un visage de manager valide (« manager-01 »…) ; les images elles-mêmes sont dans l'interface. */
  portrait: /^manager-\d{2}$/,
};

/** Budget de développement fixé par le joueur (commande `budget.developpement`) : borne haute en multiple du plafond budgétaire. */
export const BUDGET_JOUEUR = { maxEnPartDuPlafond: 1 };

/**
 * D-368 (testeur v1.99.28 : le joueur gagnait en relevant le budget de pièces presque vide, rien ne le lui disait) : décision en attente
 * (information) quand le budget de pièces libre passe sous `libreMaxMEUR` alors que le plafond et la trésorerie permettraient d'ajouter au
 * moins `ajoutMinMEUR` au budget de développement ; on garde `margeTresorerieMEUR` de trésorerie. M€. PROVISOIRE.
 */
export const RAPPEL_BUDGET_PIECES = { libreMaxMEUR: 5, ajoutMinMEUR: 3, margeTresorerieMEUR: 20 };

/** Décisions en attente : nombre de semaines avant l'échéance au-delà duquel une décision n'est pas encore signalée comme urgente. */
export const URGENCE_SEMAINES = 4;

/**
 * D-214 — personnalisation de l'écurie du joueur : longueur du nom complet et du nom court (caractères), numéros des voitures (bornes
 * comprises). Affichage seulement : aucune formule du moteur ne lit le nom ni la livrée.
 */
export const PERSONNALISATION = { nomMin: 3, nomMax: 30, nomCourtMin: 2, nomCourtMax: 12, numeroMin: 2, numeroMax: 99 };

/**
 * Phase 14 (D-217, fiche docs/systemes/phase-14-carriere-joueur.md) — carrière du manager joueur. PROVISOIRE (D-120).
 * - saisonsGardees : saisons retenues pour la réputation (et l'écran de carrière) ;
 * - parPlace : réputation par place gagnée sur le rang attendu, par saison (points de réputation) ; parTitre : par titre constructeurs ;
 *   parRenvoi : retirés par renvoi du conseil ;
 * - seuilMin / seuilMax : réputation exigée par la moins bien dotée et la mieux dotée des écuries (interpolation sur le rang attendu) ;
 * - ecartInteret : places sous le rang attendu (saison écoulée) qui font chercher un nouveau team principal ;
 * - pasSemaines : rythme des offres au manager sans poste ; semainesFilet : sans offre depuis ce délai, l'écurie accessible la moins
 *   exigeante en fait une ; offresMax : offres ouvertes au plus ; dureeOffreSemaines : validité d'une offre ;
 * - semaineOffresEnPoste : à partir de cette semaine (après la saison), un manager en poste peut être approché ; ecartMieuxDotee : places
 *   de rang attendu d'avance exigées de l'écurie qui l'approche ;
 * - dureeContratAnnees : durée du contrat proposé.
 */
export const CARRIERE_MANAGER = {
  saisonsGardees: 6, parPlace: 1, parTitre: 3, parRenvoi: 2,
  seuilMin: -4, seuilMax: 6, ecartInteret: 2,
  pasSemaines: 2, semainesFilet: 16, offresMax: 3, dureeOffreSemaines: 6,
  semaineOffresEnPoste: 49, ecartMieuxDotee: 2,
  dureeContratAnnees: 3,
};

/**
 * D-300 — baquet libéré à la prise de fonction (pilote dont le contrat était lié à l'ancien team principal) :
 * - `tailleListe` : nombre de profils étudiés proposés par le directeur sportif (ceux des données d'abord, puis les meilleurs pilotes libres) ;
 * - `niveauConnaissance` : connaissance (0 à 1, sans unité) que l'écurie a de ces profils au départ (« étudiés à fond ») ;
 * - `noteMinimale` : niveau métier minimal (1 à 20) d'un pilote libre ajouté pour compléter la liste.
 */
export const BAQUET_LIBERE = { tailleListe: 5, niveauConnaissance: 1, noteMinimale: 12 };
