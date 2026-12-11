/**
 * Contrats, négociations et décisions humaines (phase 4). Estimations de game design, à calibrer.
 */

/** Salaire de référence (M€/an) pour un niveau métier de 15, par poste. */
export const SALAIRE_REFERENCE_MEUR: Record<string, number> = {
  pilote_titulaire: 9,
  pilote_reserve: 1,
  pilote_junior: 0.3,
  team_principal: 6,
  directeur_technique: 5,
  directeur_sportif: 1.6,
  directeur_financier: 1.6,
  responsable_aero: 2,
  responsable_conception: 2,
  chef_stands: 0.6,
  recruteur_pilotes: 0.4,
  recruteur_staff: 0.4,
  ingenieur_piste: 0.5,
  ingenieur: 0.5,
};

/** Croissance du salaire par point de niveau métier au-dessus (ou en dessous) de 15. */
export const CROISSANCE_SALAIRE_PAR_POINT = 1.32;

/** Prime de palmarès sur la valeur de marché : + par titre de champion, plafonnée. */
export const PRIME_PALMARES = { parTitre: 0.15, plafond: 1.0 };

/**
 * D-311 (porteur, 10/12) : expérience en F1 et valeur de marché d'un pilote (titulaire ou réserve). Un pilote qui n'a jamais couru en F1
 * est prêt à beaucoup pour y entrer (`facteurDebutant`, sans unité : la valeur est multipliée par ce facteur) ; un pilote expérimenté
 * fait valoir sa carrière (+`parSaison` par saison en F1, sans unité, plafonné à +`plafond`). PROVISOIRE (D-120), mesuré dans
 * docs/rapports/d311/.
 */
export const PRIME_EXPERIENCE_F1 = { facteurDebutant: 0.6, parSaison: 0.03, plafond: 0.25 };

/** Baisse de salaire : pénalité d'utilité par fraction de baisse par rapport au salaire actuel (au-delà de 10 %). */
export const PENALITE_BAISSE_SALAIRE = 0.6;

/** Bornes de la valeur de marché, en M€/an. */
export const VALEUR_MARCHE = { min: 0.1, max: 70 };

/** Semaine d'ouverture des négociations de prolongation (contrats finissant à la fin de l'année). */
export const SEMAINE_NEGOCIATIONS = 30;

/**
 * D-275 — « je veux un mercato, pas de changement dans l'année » (porteur, 05/12/2026) : un pilote titulaire ne peut pas quitter son
 * écurie pendant ces phases du calendrier (présaison et saison, semaines 9 à 48). Ni licenciement, ni rupture à l'amiable, pour le
 * joueur comme pour l'IA. Les changements se font à l'intersaison, par le marché.
 */
export const PHASES_TITULAIRES_FIGES = ['presaison', 'saison'] as const;

/** Semaine où les contrats non prolongés prennent fin et où les postes vacants sont pourvus. */
export const SEMAINE_FIN_CONTRATS = 50;

/** Nombre maximal de tours de négociation (offre, contre-offre, offre finale). */
export const TOURS_NEGOCIATION = 2;

/** Poids des composantes de l'utilité d'une offre pour le salarié (les poids des valeurs viennent de la personne). */
export const UTILITE = {
  /** Poids global des valeurs personnelles (couche 2). */
  valeurs: 1,
  /** Une conviction forte (≥ 17) compte double (D-052). */
  multiplicateurConviction: 2,
  seuilConviction: 17,
  /** Ligne rouge (D-067) : valeur ≥ 19 et remise en question ≤ 10, attachée à une situation concrète. */
  seuilLigneRouge: 19,
  remiseEnQuestionMaxLigneRouge: 10,
  /** Relations (les souvenirs n'agissent qu'à travers elles : pas de double comptage). */
  confianceDecideur: 1.0,
  affiniteDecideur: 0.4,
  confianceOrganisation: 0.5,
  /** Aspirations servies par l'offre. */
  aspiration: 0.3,
  /** Bruit de décision : écart type = base + tempérament/20 × parPoint. */
  bruitBase: 0.04,
  bruitTemperament: 0.1,
  /** Socle de poids de l'argent et de l'équité pour tous (en plus de la valeur personnelle /20). */
  socleArgentEquite: 0.5,
  /** En dessous de cette fraction de sa valeur, une offre est insultante. */
  seuilOffreInsultante: 0.6,
  penaliteOffreInsultante: -0.4,
  /** Coût de l'incertitude du départ (rester libre), en unités d'utilité. */
  coutIncertitude: 0.25,
};

/** L'écurie (IA) propose un salaire = valeur de marché × [min ; max], selon le risque du team principal et le budget. */
export const OFFRE_SALAIRE = { min: 0.85, max: 1.15 };

/** Contre-offre : le salarié demande au plus ce pourcentage de plus (selon ambition et risque). */
export const CONTRE_OFFRE_MAX = 0.25;

/**
 * Prime de continuité (en points de niveau) : connaître l'écurie, ses méthodes et ses voitures a une valeur.
 * Un team principal ne remplace pas quelqu'un pour un remplaçant à peine meilleur.
 */
export const PRIME_CONTINUITE = { pilote: 0.8, personnel: 1.5 };

/** Seuil d'intérêt (en points de niveau) en dessous duquel l'écurie ne propose pas de prolongation. */
export const SEUIL_PROLONGATION = -0.5;

/**
 * D-228 (porteur, 30/11 : « oui » à la fiche docs/systemes/fiche-prolongations-agents.md) — prolongation d'un pilote titulaire selon
 * ses résultats : part des points marqués face au coéquipier (saison en cours, ou la précédente si elle n'a pas encore de points) :
 * ± `poidsPoints` (points de niveau) entre « aucun point » et « tous les points ». Un jeune (au plus `ageJeuneMax` ans, libre ou
 * réserviste/junior de l'écurie) dont le potentiel ESTIMÉ par l'écurie dépasse le niveau du pilote rend le remplacement plus tentant,
 * jusqu'à `poidsJeune` pour un écart de `ecartJeune` points ou plus. Valeurs PROVISOIRES (D-120).
 */
export const FORME_PROLONGATION = { poidsPoints: 1.5, ageJeuneMax: 23, poidsJeune: 0.5, ecartJeune: 2,
  /**
   * Porteur (30/11 : « on ne garde pas Hadjar parce qu'il est un peu moins bon que Verstapen alors qu'il est un gros espoir : illogique »).
   * La part des points est jugée face à la part ATTENDUE selon l'écart de niveau avec le coéquipier : attendue = 1 / (1 + e^(−écart /
   * `echelleNiveau`)). Un jeune en place (≤ ageJeuneMax) dont le potentiel estimé dépasse son niveau est gardé plus volontiers, jusqu'à
   * `poidsEspoir` pour un écart de `ecartJeune` points.
   */
  echelleNiveau: 1.5, poidsEspoir: 1,
  /**
   * Stabilité (porteur, 30/11 : « 1 à 3 changements de pilote par saison, 4 voire 5 exceptionnellement ») : une écurie ne remplace pas un
   * titulaire par un équivalent : prime `stabilite` (points de niveau) ; la progression attendue du pilote en place compte aussi
   * (`partProgression` × l'écart entre son potentiel estimé et son niveau, au plus `progressionMax`).
   */
  stabilite: 3, partProgression: 0.5, progressionMax: 1.5 };

/** Pénalité de recrutement par année au-delà de l'âge de déclin du métier (en points de score). */
export const PENALITE_AGE_RECRUTEMENT = 0.04;

/** Réponse de l'IA à une demande d'augmentation : seuil d'envie (niveau/20 + loyauté du TP − budget serré + aléa). */
export const SEUIL_AUGMENTATION = 0.68;

/** Demandes d'augmentation : probabilité mensuelle de base pour une personne sous-payée et performante. */
/** delaiReponseSemaines (audit 4.5) : sans réponse, une demande d'augmentation vaut refus au bout de ce délai (H, comme une demande de départ). */
export const DEMANDE_AUGMENTATION = { probabiliteMensuelle: 0.06, seuilSousPaye: 0.8, hausseDemandee: 0.2, delaiReponseSemaines: 8,
  /** Bilan joueur du 29/11 : pas de demande d’augmentation dans les semaines qui suivent un refus de prolonger (ni après « ne pas prolonger »). */
  semainesApresRefus: 26,
  /** Bilan Cadilac : hausse minimale demandée (M€ par an), pour qu’un petit salaire ne donne pas « de 0,2 à 0,2 M€ » après arrondi. */
  hausseMinimaleMEUR: 0.1 };

/** Interactions de l'IA team principal : probabilité mensuelle de réagir à un pilote en difficulté. */
export const REACTION_TEAM_PRINCIPAL = { probabiliteMensuelle: 0.15 };

/** Réservoir : nombre minimal de personnes libres par poste, renouvelé chaque intersaison (D-066, provisoire avant la phase 6a). */
export const RESERVOIR_MINIMUM: Record<string, number> = {
  // Phase 6a : les pilotes viennent des cohortes annuelles (balance/carriere.ts), plus de pilotes générés à la demande.
  pilote_titulaire: 0,
  pilote_reserve: 0,
  pilote_junior: 0,
  team_principal: 4,
  directeur_technique: 5,
  directeur_sportif: 5,
  directeur_financier: 5,
  responsable_aero: 6,
  responsable_conception: 6,
  chef_stands: 5,
  // D-249 : réservoir réduit (taille des sauvegardes) : un poste peu demandé.
  recruteur_pilotes: 1.5,
  recruteur_staff: 1.5,
  // D-302 : un vivier d'ingénieurs de piste libres (le joueur choisit et remplace les siens).
  ingenieur_piste: 6,
  ingenieur: 30,
};


/** Nombre maximal de tours d'offres pour pourvoir les postes vacants. */
export const TOURS_RECRUTEMENT = 8;

/**
 * Audit n°3 — bornes de validité d'un contrat (valeurs incohérentes refusées, décisions risquées permises) :
 * salaire après arrondi au dixième, en M€/an ; durée en années entières.
 */
export const BORNES_CONTRAT = { salaireMinMEUR: 0.1, salaireMaxMEUR: 150, dureeMin: 1, dureeMax: 5 };

/**
 * Audit n°3 — engagements salariaux des pilotes titulaires pour une saison, rapportés au budget de l'écurie :
 * jusqu'à `libre`, le team principal décide seul ; au-delà de `maximum`, le conseil refuse toujours ;
 * entre les deux, le conseil arbitre (probabilité d'accord décroissante, + goût du risque et ambition du propriétaire, /40 par point au-dessus de 10).
 */
export const ENGAGEMENTS_PILOTES = { libre: 0.2, maximum: 0.5 };

/**
 * Audit n°4 — indemnité de rupture versée par l'employeur à un licenciement (volontaire, du conseil, ou après un changement
 * de propriétaire) : la clause du contrat si elle existe, sinon cette part du salaire annuel. Dépense hors plafond (ligne « indemnités »).
 */
export const INDEMNITE_RUPTURE = { partSalaireAnnuel: 0.5 };

/**
 * Audit des phases 10–11 : après un départ (à l'amiable, démission, licenciement, rupture, non-prolongation), la personne refuse de revenir
 * dans la même écurie pendant la saison du départ et les `saisons` suivantes. Une fin de contrat à son échéance n'est pas concernée.
 */
export const RETOUR_APRES_DEPART = { saisons: 1 };

/**
 * D-216 (C) — une star exige plus d'une petite écurie (bilan de joueur : un des meilleurs pilotes rejoignait la dernière écurie en une
 * semaine, moins payé). Pour un pilote, hors prolongation : exigence = part du niveau au-dessus de `niveauMin` (sur 20) × faiblesse de
 * l'écurie (force sous `forceMax`, 0 à 1). Utilité retirée : `malus` × exigence ; une promesse de statut de n°1 en rend `partN1`. Le
 * salaire au-dessus de sa valeur compense déjà par ailleurs. PROVISOIRE (D-120), mesuré avant / après (D-076).
 */
export const STAR_EXIGEANTE = { niveauMin: 15.5, forceMax: 0.5, malus: 0.8, partN1: 0.35 };

/**
 * D-219 (fiche docs/systemes/fiche-stars-negociation.md) — une star ne négocie pas avec n'importe qui. Les `nombreStars` meilleurs
 * pilotes ; `seuils[i]` : rang constructeurs (dernière saison terminée) au-delà duquel la star n°i+1 refuse toute offre. Une clause de sortie
 * sur résultats retire `partClausePodium1` (un podium la 1re saison) ou `partClausePodiums2` (deux podiums en deux saisons) de son exigence
 * (STAR_EXIGEANTE). PROVISOIRE (D-120).
 */
// D-219 bis : au seuil même, la star impose la clause la plus stricte pour l'écurie (un podium la 1re saison) ; un rang au-dessus
// (`zoneClause` rangs en tout), au moins la clause de deux podiums en deux saisons.
export const STAR_NEGOCIATION = { nombreStars: 5, seuils: [3, 5, 5, 7, 7], zoneClause: 2, partClausePodium1: 0.5, partClausePodiums2: 0.3, podiumsPodium1: 1, podiumsPodiums2: 2 };

/**
 * D-325 : statut de pilote n°2 accepté à la signature (offre du joueur ou de l'IA, même règle).
 * - malusAcceptation : utilité retirée à l'offre (sans unité, échelle de l'utilité), multipliée par ambition / 20 ; pendant exact du
 *   « statut de n°1 promis » (+0,4 × ambition / 20) : un pilote très ambitieux refuse presque toujours d'être n°2.
 * - facteurDesobeissance : la probabilité de désobéir à une consigne d'équipe qui favorise son coéquipier est multipliée par ce facteur
 *   (il l'a acceptée par contrat).
 * - souvenirConsigne : force (fraction) du souvenir « consigne défavorable » quand il cède sa place (0,3 : il l'accepte, sans l'aimer).
 * - facteurInjustice : force (fraction) de l'injustice ressentie quand le coéquipier reçoit le statut de n°1.
 */
export const STATUT_N2 = { malusAcceptation: 0.4, facteurDesobeissance: 0.25, souvenirConsigne: 0.3, facteurInjustice: 0.3 };

/**
 * D-326 (porteur, 11/12/2026) : primes de victoire et de podium dans le contrat d'un pilote titulaire.
 * - victoireMaxMEUR / podiumMaxMEUR : montant maximal d'une prime, en M€ par victoire / par podium (une victoire paie les deux) ;
 * - pasMEUR : pas de saisie des primes, en M€ ;
 * - pilotesParEcurie : nombre de titulaires entre lesquels le pilote partage les résultats passés de l'écurie (sans unité) ;
 * - confianceBase / confianceAmbition : confiance du pilote dans ses chances (sans unité), base + part × ambition / 20 (de 0,5 à 1).
 * Le pilote estime la somme annuelle des primes d'après les victoires et podiums de l'écurie la saison passée, et l'ajoute à son salaire.
 */
export const PRIMES_PILOTES = { victoireMaxMEUR: 2, podiumMaxMEUR: 1, pasMEUR: 0.1, pilotesParEcurie: 2, confianceBase: 0.5, confianceAmbition: 0.5 };

/**
 * D-326 (porteur, 11/12/2026, option 3) : tant qu'aucune saison n'a été courue dans la partie, le pilote se fie au rang de la voiture de
 * l'écurie. Part des victoires et des podiums de la saison (fraction, sans unité) attendue selon ce rang (1er, 2e, …) ; au-delà, 0.
 * Le nombre attendu = part × nombre de Grands Prix (victoires) ou × podiumsParCourse × nombre de Grands Prix (podiums).
 * PROVISOIRE (D-120) : parts mesurées sur la première saison de 8 parties simulées (graines 1 à 8, 160 Grands Prix, fiche D-326 § 5).
 */
export const PRIMES_PREMIERE_SAISON = {
  partVictoiresParRang: [0.25, 0.24, 0.24, 0.24, 0.01],
  partPodiumsParRang: [0.26, 0.26, 0.22, 0.22, 0.04],
  podiumsParCourse: 3,
};
