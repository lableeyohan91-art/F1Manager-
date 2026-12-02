/**
 * Phase 8a et 8b — règlements et recherche (docs/systemes/phase-8-conception-detaillee.md, D-128, D-132).
 * Toutes les valeurs sont PROVISOIRES (D-120) : la conversion du savoir en performance est volontairement modérée et isolée,
 * elle sera remplacée par la conception de la phase 12.
 */

/** Caractéristiques actuelles des voitures (modèle abstrait de la phase 3). */
export type CaracVoiture = 'viragesLents' | 'viragesRapides' | 'vitessePointe' | 'efficaciteAero' | 'fiabilite' | 'gestionPneus';

/**
 * Les 12 domaines techniques (D-132, question 2) : identifiants stables, repris par la phase 12.
 * - voisins : interactions (une part de ce qu'on apprend profite aux voisins) ;
 * - caracs : lien PROVISOIRE avec les caractéristiques actuelles (poids relatifs), supprimé en phase 12 ;
 * - competences : compétences du personnel qui font progresser la recherche dans ce domaine ;
 * - installations : installations utiles.
 */
export const DOMAINES = {
  aero_avant: { libelle: 'Aérodynamique avant', voisins: ['aero_arriere', 'fond_plat', 'refroidissement'], caracs: { viragesRapides: 0.6, efficaciteAero: 0.4 }, competences: ['aerodynamique'], installations: ['soufflerie', 'cfd'] },
  aero_arriere: { libelle: 'Aérodynamique arrière', voisins: ['aero_avant', 'fond_plat'], caracs: { efficaciteAero: 0.6, vitessePointe: 0.4 }, competences: ['aerodynamique'], installations: ['soufflerie', 'cfd'] },
  fond_plat: { libelle: 'Fond plat et diffuseur', voisins: ['aero_avant', 'aero_arriere', 'suspensions'], caracs: { viragesRapides: 0.5, viragesLents: 0.5 }, competences: ['aerodynamique'], installations: ['soufflerie', 'cfd'] },
  chassis: { libelle: 'Châssis et structure', voisins: ['suspensions', 'masse'], caracs: { viragesLents: 0.6, fiabilite: 0.4 }, competences: ['conception'], installations: ['bureau_etudes', 'simulateur'] },
  suspensions: { libelle: 'Suspensions', voisins: ['chassis', 'interface_pneus', 'fond_plat'], caracs: { viragesLents: 0.5, gestionPneus: 0.5 }, competences: ['conception'], installations: ['simulateur', 'bureau_etudes'] },
  masse: { libelle: 'Masse et répartition', voisins: ['chassis', 'groupe_propulseur'], caracs: { viragesLents: 0.5, viragesRapides: 0.5 }, competences: ['conception'], installations: ['bureau_etudes'] },
  refroidissement: { libelle: 'Refroidissement', voisins: ['aero_avant', 'gestion_thermique'], caracs: { fiabilite: 0.6, efficaciteAero: 0.4 }, competences: ['conception', 'aerodynamique'], installations: ['cfd', 'bureau_etudes'] },
  gestion_thermique: { libelle: 'Gestion thermique', voisins: ['refroidissement', 'energie', 'interface_pneus'], caracs: { fiabilite: 0.5, gestionPneus: 0.5 }, competences: ['conception'], installations: ['simulateur', 'bureau_etudes'] },
  groupe_propulseur: { libelle: 'Architecture du groupe propulseur', voisins: ['energie', 'masse'], caracs: { vitessePointe: 0.7, fiabilite: 0.3 }, competences: ['visionTechnique', 'conception'], installations: ['bureau_etudes', 'centre_recherche'] },
  energie: { libelle: 'Récupération et déploiement d’énergie', voisins: ['groupe_propulseur', 'gestion_thermique'], caracs: { vitessePointe: 1 }, competences: ['visionTechnique', 'innovation'], installations: ['simulateur', 'centre_recherche'] },
  interface_pneus: { libelle: 'Interface pneus', voisins: ['suspensions', 'gestion_thermique'], caracs: { gestionPneus: 1 }, competences: ['conception', 'correlation'], installations: ['simulateur'] },
  fiabilite: { libelle: 'Fiabilité et matériaux', voisins: ['chassis', 'gestion_thermique', 'groupe_propulseur'], caracs: { fiabilite: 1 }, competences: ['rigueur', 'conception'], installations: ['bureau_etudes', 'usine'] },
} as const satisfies Record<string, { libelle: string; voisins: readonly string[]; caracs: Partial<Record<CaracVoiture, number>>; competences: readonly string[]; installations: readonly string[] }>;
export type Domaine = keyof typeof DOMAINES;
export const LISTE_DOMAINES = Object.keys(DOMAINES) as Domaine[];

/**
 * Orientations des grandes réformes (D-128) : intensité du changement par domaine (de 0, inchangé, à 1, entièrement nouveau),
 * tirée dans [min ; max] pour les domaines visés, et dans `autres` pour les autres. Jamais un résultat imposé.
 */
export const ORIENTATIONS = {
  aero: { libelle: 'Aérodynamique', domaines: ['aero_avant', 'aero_arriere', 'fond_plat', 'refroidissement'], min: 0.5, max: 0.9, autres: [0, 0.15] },
  motorisation: { libelle: 'Motorisation et énergie', domaines: ['groupe_propulseur', 'energie', 'gestion_thermique', 'refroidissement'], min: 0.5, max: 0.9, autres: [0, 0.15] },
  chassis: { libelle: 'Châssis et mécanique', domaines: ['chassis', 'suspensions', 'masse', 'interface_pneus'], min: 0.5, max: 0.9, autres: [0, 0.15] },
  refonte: { libelle: 'Refonte technique majeure', domaines: ['aero_avant', 'aero_arriere', 'fond_plat', 'chassis', 'suspensions', 'masse', 'groupe_propulseur', 'energie', 'refroidissement', 'gestion_thermique', 'interface_pneus', 'fiabilite'], min: 0.4, max: 0.8, autres: [0, 0] },
} as const satisfies Record<string, { libelle: string; domaines: readonly Domaine[]; min: number; max: number; autres: readonly [number, number] }>;
export type Orientation = keyof typeof ORIENTATIONS;

/**
 * Calendrier des grandes réformes :
 * - dureeMin / dureeMax : durée prévue d'un règlement (saisons), tirée à sa création ;
 * - propositions `anneesAvantFin` saisons avant la fin prévue (semaine `semaineProposition`), vote en semaine `semaineVote` ;
 *   entrée en vigueur après environ deux saisons complètes de préparation (D-128) ;
 * - 2 ou 3 réformes proposées, plus la prolongation (de 1 à `prolongationMax` saisons).
 */
export const CALENDRIER_REGLEMENT = { dureeMin: 4, dureeMax: 6, anneesAvantFin: 2, semaineProposition: 12, semaineVote: 30, propositionsMin: 2, propositionsMax: 3, prolongationMax: 2, pneusAvecReforme: 0.5 };

/** Évolutions mineures (D-132, question 4) : décidées par la fédération seule, annoncées en semaine `semaine` pour la saison suivante. */
export const EVOLUTIONS_MINEURES = { probabilite: 0.6, semaine: 44, domainesMin: 1, domainesMax: 2, intensiteMin: 0.08, intensiteMax: 0.2, conservees: 10 };

/**
 * Savoir (points sans unité, de l'ordre de 0 à 100 par domaine) :
 * - gainBase : gain par période de 4 semaines pour un programme à part 1 et une capacité de recherche de 1 ;
 * - rendementK : rendement décroissant, gain × 1 / (1 + savoir / rendementK) ;
 * - partVoisins : part du gain qui profite aux domaines voisins ;
 * - partFondamental : part du gain qui alimente le savoir fondamental (le reste est propre au règlement visé) ;
 * - partFondamentalRejet : part du savoir propre à une proposition rejetée qui reste, comme savoir fondamental (D-132, question 5) ;
 * - vieillissementAnnuel : érosion très lente, hors réforme (D-132, question 6) ;
 * - remiseEnRouteSemaines : semaines à efficacité réduite (efficaciteRemiseEnRoute) après une réorientation (D-132, question 7 : coût en temps seulement).
 */
/**
 * Phase 12d (D-178) — une vraie nouvelle ère à chaque grande réforme (porteur, 26/11/2026). Pour un domaine touché à l'intensité I :
 * - `usureFondamentale` : le savoir FONDAMENTAL est multiplié par (1 − usureFondamentale × I) (méthodes et outils d'une ère qui vieillissent) ;
 * - `transfertExposant` : le savoir propre à l'ancien règlement passe au nouveau dans la proportion (1 − I)^transfertExposant (avant : 1).
 * Mesuré : pièces touchées à 55 % du plafond juste après une réforme (73 % avant ; 54 % au début du jeu) ; dynasties 60 % → 30 % des séries.
 */
// Porteur (27/11) : « à la nouvelle ère, on repart vraiment de loin, vraiment de la perte de savoir » : 0,5 → 0,75 et (1 − I)² → (1 − I)³.
export const REFORME = { usureFondamentale: 0.75, transfertExposant: 3 };
/**
 * Piste 1 du rapport « diffusion et ères » (porteur, 27/11 : « on repart vraiment de loin ») : lecture du nouveau règlement. À chaque
 * grande réforme, chaque écurie lit plus ou moins bien les nouvelles règles : sa perte de savoir (fondamental et ancien règlement) est
 * multipliée par (1 + dispersion × u), u tiré uniformément dans [−1, 1] (flux `reglement.lecture`, un tirage par écurie et par réforme,
 * le même pour tous les domaines). Part perdue bornée à `usureMax`. Sans unité. Paramètre `reforme.lecture` (multiplie la dispersion ;
 * 0 = désactivé ; activé par le porteur le 27/11). Rebat les cartes sans regarder le classement (D-169 : aucun malus selon le rang).
 */
export const LECTURE_REGLEMENT = { actif: 1, dispersion: 0.5, usureMax: 0.95 };
/**
 * Anti-domination aux réformes (porteur, 27/11 : « on va scripter de gros changements en cas de domination aux changements d'ère, il faut
 * l'accepter pour avoir un bon jeu » ; options 1 et 2 retenues, D-190, modifie D-169). Une écurie domine si elle a au moins `titresEre`
 * titres constructeurs depuis le début du règlement en vigueur, ou les `titresConsecutifs` derniers titres. Alors :
 * (1) la fédération écrit les réformes contre ses points forts : dans chaque proposition, l'intensité des `domainesVises` domaines où son
 *     savoir est le plus en avance sur la grille augmente de `hausseIntensite` (au plus 1) ;
 * (2) excès de confiance : son tirage de lecture du nouveau règlement est décalé de `biaisLecture` vers la mauvaise lecture (u ∈ [−1, 1]).
 * Paramètre `reforme.antiDomination` (1 = actif, 0 = désactivé). Sans unité.
 */
export const ANTI_DOMINATION = { actif: 1, titresEre: 3, titresConsecutifs: 2, domainesVises: 3, hausseIntensite: 0.3, biaisLecture: 0.5 };
/**
 * Option 3 (porteur : « selon le résultat on passe au 3 » ; mesuré : les options 1 et 2 seules ne changent presque rien, le champion sortant
 * garde son titre à la réforme 47 % du temps) : malus assumé. À l'entrée en vigueur d'une réforme, l'écurie qui dominait l'ère perd en plus
 * la part `malusSavoir` de tout son savoir (fondamental et préparé pour le nouveau règlement), dans tous les domaines. Paramètre
 * `reforme.malusDominant` (multiplie le malus ; 0 = désactivé). Sans unité.
 */
export const MALUS_DOMINANT = { actif: 1, malusSavoir: 0.35 };

export const SAVOIR = { gainBase: 2.2, rendementK: 40, partVoisins: 0.15, partFondamental: 0.3, partFondamentalRejet: 0.3, vieillissementAnnuel: 0.01, remiseEnRouteSemaines: 6, efficaciteRemiseEnRoute: 0.5 };

/** Programmes de recherche : deux emplacements (D-128) ; part des moyens de développement par programme, part totale maximale ; avancement toutes les `periodeSemaines` semaines. */
export const PROGRAMMES = { emplacements: 2, partMin: 0.05, partMax: 0.35, partTotaleMax: 0.5, periodeSemaines: 4 };

/**
 * Effet PROVISOIRE du savoir sur le développement abstrait des deux notes que le profil de vitesse ne couvre pas encore (fiabilité,
 * gestion des pneus) : × (1 + bonusDeveloppement × savoir lié / echelle). Phase 12a : la reconception et la préparation provisoires
 * (relatives à la moyenne de la grille) sont remplacées par la conception des pièces (balance/monoplaces.ts).
 */
export const CONCEPTION_PROVISOIRE = { echelle: 50, bonusDeveloppement: 0.25 };

/**
 * Découvertes (D-128 : rares, expliquées, sans quota) : à chaque période, probabilité = base × (savoir fondamental du domaine / echelle) ×
 * (vision technique du DT / 20) pour un programme orienté vers un règlement futur. Ampleur en points de savoir propre à ce règlement ;
 * les autres écuries copient `diffusionParSaison` de l'ampleur chaque saison après l'entrée en vigueur.
 */
export const DECOUVERTES = { base: 0.02, ampleur: 15, diffusionParSaison: 0.5, conservees: 20, bonusFutur: 2, partReport: 0.5, poidsSavoir: 0.3 };
/*
 * D-259 (mesure de D-258 : plus de dominations) : le savoir fondamental ne pèse plus qu'à hauteur de `poidsSavoir` dans la probabilité :
 * facteur = (1 − poidsSavoir) + poidsSavoir × min(plafondSavoir, savoir / échelle). Avant : facteur = min(plafondSavoir, savoir / échelle),
 * qui donnait jusqu'à 4 fois plus de découvertes aux écuries riches en savoir.
 */
/*
 * D-258 : une découverte est possible pendant TOUTE recherche (voiture actuelle, saison suivante, règlement futur) ; viser un règlement
 * futur multiplie la probabilité par `bonusFutur`. Une découverte faite pour un règlement rejeté est reportée, à la part `partReport`
 * de son ampleur, sur le prochain règlement adopté. `base` est réglable pour les mesures (paramètre `recherche.decouverteBase`).
 */

/**
 * Décisions de l'IA (mêmes règles que le joueur) : horizon selon la force sportive (un prétendant garde la voiture actuelle, une écurie
 * distancée prépare l'avenir), le goût du risque du directeur technique et l'aléa de jugement ; part selon le budget et le risque.
 */
/**
 * Variante R1 (PROTOTYPE DE MESURE, désactivé par défaut ; paramètre d'expérience `recherche.montant` = 1) — recherche payée au montant :
 * le savoir gagné par un programme suit l'argent qui lui est réellement donné (budget de développement × part du programme, M€ par an),
 * rapporté à `referenceMEUR`, à la puissance `exposant` (rendement décroissant), au lieu de la seule part du budget.
 * Référence : part par défaut (0,15) × budget de développement moyen de la grille (≈ 100 M€).
 */
export const RECHERCHE_MONTANT = { actif: 0, referenceMEUR: 15, exposant: 0.5, partPersonnel: 0 };
/**
 * R1 corrigé (prototype) : le programme dispose aussi de sa part du temps du personnel technique (pôles aéro et conception, déjà payé sous
 * le plafond), compté `partPersonnel` fois son coût annuel (paramètre `recherche.partPersonnel` ; référence : `recherche.reference`).
 * Vitesse du savoir (prototype, paramètre `recherche.vitesse`, 1 par défaut) : multiplie le gain de savoir de toute la grille.
 */

/**
 * Diffusion du savoir (porteur, 27/11 : « en fin d'ère, des choses relativement serrées, qui se resserrent via la diffusion du savoir ») :
 * toutes les 4 semaines, chaque écurie rattrape la part `base` + `parAnneeEre` × (années depuis l'entrée en vigueur du règlement), au plus
 * `max`, de l'écart entre son savoir PROPRE AU RÈGLEMENT EN VIGUEUR et celui de la meilleure écurie, domaine par domaine (solutions
 * visibles copiées : photos, ingénieurs qui changent d'écurie). Le savoir fondamental et la préparation du règlement suivant ne se copient
 * pas. Événement si le rattrapage d'une écurie dépasse `seuilEvenement` (somme des domaines) sur la période. Paramètre d'expérience
 * `recherche.diffusion` (multiplie le taux ; 0 = désactivé).
 */
export const DIFFUSION = { base: 0.01, parAnneeEre: 0.012, max: 0.06, seuilEvenement: 1 };
/**
 * Piste 2 du rapport « diffusion et ères » : ce qui est loin devant se copie plus facilement (solutions visibles, écart évident). Le gain de
 * diffusion du savoir et la part copiée des pièces sont multipliés par (1 + bonus × retard relatif), le retard relatif étant l'écart au
 * meilleur divisé par la valeur du meilleur (0 à 1). Sans unité. Paramètre `recherche.diffusionRetard` (multiplie le bonus ; 0 = désactivé ; activé par le porteur le 27/11).
 */
export const DIFFUSION_RETARD = { actif: 1, bonusSavoir: 3, bonusPieces: 3, partPiecesMax: 0.9 };
/**
 * Copie des pièces (le savoir seul ne suffisait pas : mesuré, le bas de grille ne remontait pas) : un projet vise, au-delà de sa propre
 * frontière, la part `base` + `parAnneeEre` × (âge de l'ère), au plus `max`, de l'écart entre cette frontière et la meilleure pièce du même
 * type sur la grille (solution vue et copiée). Le règlement en vigueur seulement ; mêmes règles pour toutes les écuries.
 */
export const COPIE_PIECES = { base: 0.1, parAnneeEre: 0.15, max: 0.8 };
/**
 * Piste trouvée chez un concurrent (porteur, 27/11 : « un retour d'un de nos personnels importants… grâce à nos enquêtes sur les voitures
 * concurrentes, on pense avoir trouvé ça ; voulez-vous qu'on travaille sur cette piste ? ») : toutes les 4 semaines, avec la probabilité
 * `probaParPeriode`, une écurie en retard d'au moins `ecartMin` (savoir du règlement en vigueur) dans un domaine reçoit une proposition de
 * son responsable : étudier la piste coûte `coutMEUR` (sous le plafond) et rattrape la part `part` de ce retard ; c'est une fausse piste
 * avec la probabilité `fausseBase` − `faussePointCorrelation` × (corrélation du responsable − 10), bornée à [`fausseMin`, `fausseMax`].
 */
export const PISTE_CONCURRENT = { probaParPeriode: 0.12, ecartMin: 2, part: 0.25, coutMEUR: 1.5, fausseBase: 0.3, faussePointCorrelation: 0.015, fausseMin: 0.1, fausseMax: 0.5 };

export const IA_RECHERCHE = { forcePretendant: 0.75, forceDistancee: 0.4, partDefaut: 0.15, partAudace: 0.15, alea: 0.15 };

/** Historique de recherche, règlements terminés ou rejetés : conservés pendant ce nombre de saisons. */
export const HISTORIQUE_RECHERCHE = { saisons: 10 };

/**
 * Facteurs propres à un domaine (rendement de la recherche) :
 * - competenceReference : note (sur 20) des compétences utiles du DT et des responsables qui donne un facteur 1 ;
 * - installationReference : niveau effectif (sur 10) des installations utiles qui donne un facteur 1 ;
 * - defaut : facteur retenu si l'écurie n'a ni personnel ni installation concernés.
 */
export const FACTEURS_RECHERCHE = { competenceReference: 14, installationReference: 6, defaut: 0.7 };

/** Changement des pneumatiques avec une réforme : intensité minimale imposée au domaine « interface pneus ». */
export const PNEUS_REFORME = { intensiteInterface: 0.5 };

/**
 * Vote d'une grande réforme (D-132, question 3 : une voix par écurie, égalités tranchées par la fédération), en deux tours :
 * 1) réforme ou prolongation, 2) choix entre les réformes proposées (sinon les partisans d'un changement se partageraient).
 * Intérêt d'une écurie de l'IA (même information que le joueur) :
 * - prolongation : poidsStatuQuo × (force sportive − 0,5) : une écurie de tête préfère garder le règlement, une écurie du fond
 *   veut rebattre les cartes ; moins usureParSaison par saison de règlement au-delà de la durée minimale (les gains de
 *   développement s'épuisent, l'envie de changement grandit) ;
 * - réforme : avance de savoir sur la moyenne de la grille, pondérée par l'intensité, divisée par `echelleAvance` ;
 * - aleaVote : écart type du jugement.
 */
export const VOTE_IA = { poidsStatuQuo: 0.4, usureParSaison: 0.1, echelleAvance: 50, aleaVote: 0.1 };

/** Découvertes : plafond du facteur de savoir fondamental, vision technique de référence (sur 20) et vision retenue sans DT. */
export const DECOUVERTES_FACTEURS = { plafondSavoir: 2, visionReference: 20, visionSansDT: 10 };

/**
 * Choix du domaine par l'IA :
 * - intensiteBase : intérêt minimal d'un domaine peu touché par le règlement visé (ajouté à son intensité) ;
 * - philosophieAero / philosophieMoteur : préférence des écuries de philosophie aérodynamique ou motoriste ;
 * - jugementMin / jugementAmplitude : facteur de jugement propre à l'écurie, dans [min ; min + amplitude] ;
 * - seuilRisque : goût du risque (0 à 1) au-delà duquel un prétendant consacre un programme à l'avenir.
 */
export const CHOIX_DOMAINE_IA = { intensiteBase: 0.3, philosophieAero: 1.3, philosophieMoteur: 1.2, jugementMin: 0.8, jugementAmplitude: 0.4, seuilRisque: 0.6 };
