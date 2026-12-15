/**
 * Phase 12a — monoplaces : pièces, effets physiques, conversion de départ (docs/systemes/phase-12-conception-detaillee.md, D-170).
 * Toutes les valeurs sont PROVISOIRES (D-120), sauf les durées et coûts de F1 Manager 2024, repris tels quels (D-170, Q1 : 1 $ = 1 €).
 */

/**
 * Paramètres physiques de la voiture dont le moteur connaît l'effet sur le temps au tour (sensibilités par circuit, calculées par le
 * profil de vitesse sur les 30 tracés : tools/circuits/sensibilites-voiture.mts → data/grille-2026/sensibilites-circuits.csv).
 * « puissance » : thermique et électrique ensemble.
 */
export const PARAMETRES_SENSIBILITE = ['cla', 'cda', 'masseKg', 'muMeca', 'muMotricite', 'muFreinage', 'puissance'] as const;
export type ParametreVoiture = (typeof PARAMETRES_SENSIBILITE)[number];
/** Paramètres de la voiture qui ne passent pas par le profil de vitesse : marge de refroidissement (points). */
export type ParametreHorsProfil = 'refroidissement';
export type EffetPiece = Partial<Record<ParametreVoiture | ParametreHorsProfil, number>>;

export const TYPES_PIECES = ['chassis', 'aileron_avant', 'aileron_arriere', 'pontons', 'fond_plat', 'suspensions'] as const;
export type TypePiece = (typeof TYPES_PIECES)[number];

/**
 * Les six pièces (D-170 Q13) :
 * - conceptionJours, coutProjetMEUR, fabricationJours, coutUnitaireMEUR : valeurs de base de F1 Manager 2024 (guide technique
 *   communautaire), conservées telles quelles (D-170) ;
 * - pole : département qui conçoit la pièce ; domaines : domaines techniques de la phase 8 dont le savoir fixe la frontière ;
 * - gain : effet d'un point d'EFFICACITÉ (en % du paramètre ; pour le refroidissement, en points de marge) ;
 * - compromis : effet du CONCEPT, de −1 à +1 (en %) : le sens « + » est celui du libellé `conceptPlus`. Un concept n'est jamais
 *   gratuit : il déplace la voiture le long de la frontière (D-114), le profil de vitesse dit où il paie (H, ordres de grandeur).
 *   Le réglage d'ailerons du week-end étant déjà optimisé sur chaque circuit, un concept d'aileron qui ne ferait que déplacer l'appui
 *   dans la proportion du réglage n'apporterait rien (théorème de l'enveloppe). Le compromis des ailerons est donc réglé pour être
 *   à peu près neutre sur un circuit moyen (traînée = −d1 appui / d1 traînée × appui, sensibilités moyennes) : il gagne sur les
 *   circuits lents et chargés, il perd sur les circuits rapides (test tests/monoplaces.test.ts). Même principe pour le châssis, le
 *   fond plat et les suspensions : aucun concept n'est meilleur partout (vérifié sur les 30 circuits, rapport de la 12a).
 */
export const PIECES = {
  chassis: {
    libelle: 'Châssis', conceptionJours: 33, coutProjetMEUR: 1.0, fabricationJours: 10, coutUnitaireMEUR: 0.55, pole: 'conception',
    domaines: ['chassis', 'masse', 'fiabilite'], conceptMoins: 'plateforme aérodynamique', conceptPlus: 'agilité mécanique',
    gain: { masseKg: -0.1, muMeca: 0.12 }, compromis: { muMeca: 1.2, cla: -1.77 },
  },
  aileron_avant: {
    libelle: 'Aileron avant', conceptionJours: 44, coutProjetMEUR: 1.8, fabricationJours: 3, coutUnitaireMEUR: 0.225, pole: 'aero',
    domaines: ['aero_avant'], conceptMoins: 'faible traînée', conceptPlus: 'fort appui',
    gain: { cla: 0.3, cda: -0.05 }, compromis: { cla: 1.5, cda: 4.15 },
  },
  aileron_arriere: {
    libelle: 'Aileron arrière', conceptionJours: 44, coutProjetMEUR: 1.8, fabricationJours: 3, coutUnitaireMEUR: 0.275, pole: 'aero',
    domaines: ['aero_arriere'], conceptMoins: 'faible traînée', conceptPlus: 'fort appui',
    gain: { cla: 0.25, cda: -0.12 }, compromis: { cla: 2.5, cda: 6.91 },
  },
  pontons: {
    libelle: 'Pontons', conceptionJours: 33, coutProjetMEUR: 1.0, fabricationJours: 8, coutUnitaireMEUR: 0.45, pole: 'aero',
    domaines: ['refroidissement', 'gestion_thermique'], conceptMoins: 'carrosserie serrée', conceptPlus: 'refroidissement généreux',
    gain: { cda: -0.18, refroidissement: 0.3 }, compromis: { cda: 1.2, refroidissement: 8 },
  },
  fond_plat: {
    libelle: 'Fond plat', conceptionJours: 33, coutProjetMEUR: 1.0, fabricationJours: 8, coutUnitaireMEUR: 0.4, pole: 'aero',
    domaines: ['fond_plat'], conceptMoins: 'plateforme tolérante', conceptPlus: 'effet de sol maximal',
    gain: { cla: 0.4, cda: -0.03 }, compromis: { cla: 1.2, cda: 0.3, muMeca: -0.74 },
  },
  suspensions: {
    libelle: 'Suspensions', conceptionJours: 33, coutProjetMEUR: 1.0, fabricationJours: 8, coutUnitaireMEUR: 0.3, pole: 'conception',
    domaines: ['suspensions', 'interface_pneus'], conceptMoins: 'plateforme raide', conceptPlus: 'souplesse et motricité',
    gain: { muMeca: 0.12, muMotricite: 0.35, muFreinage: 0.1 }, compromis: { muMotricite: 1.8, muFreinage: 0.4, cla: -0.34 },
  },
} as const satisfies Record<TypePiece, {
  libelle: string; conceptionJours: number; coutProjetMEUR: number; fabricationJours: number; coutUnitaireMEUR: number; pole: 'aero' | 'conception';
  domaines: readonly string[]; conceptMoins: string; conceptPlus: string; gain: EffetPiece; compromis: EffetPiece;
}>;

/**
 * Efficacité de référence d'une pièce (points) : la voiture de référence du profil de vitesse a toutes ses pièces à ce niveau, concept
 * neutre. Une pièce plus efficace améliore ses paramètres de `gain` × (efficacité − référence).
 */
export const EFFICACITE_REFERENCE = 10;

/**
 * Échelle des compromis de concept (sans unité ; 1 = valeurs de la 12a). Porteur, 27/11 : « améliorer une caractéristique doit en dégrader
 * davantage une autre ». Multiplie tous les vecteurs `compromis` : le compromis reste neutre sur un circuit moyen, mais gagne et perd plus
 * selon les circuits ; une voiture ne peut plus être bonne partout à la fois.
 */
export const COMPROMIS = { echelle: 3 };

/**
 * Refroidissement (fiche principale §4.2) : marge de la voiture de référence (points) ; besoin d'un circuit = (température de l'air
 * pendant la course − `temperatureNeutreC`) × `parDegre` + altitude / `altitudeParPoint` ; chaque point de besoin non couvert coûte
 * `perteParPoint` % de puissance (gestion thermique simple, la phase 13 la détaillera).
 */
export const REFROIDISSEMENT = { margeReference: 6, temperatureNeutreC: 22, parDegre: 0.6, altitudeParPoint: 400, perteParPoint: 0.3 };

/**
 * Conversion de départ (une seule fois, à la création du monde) des notes de `voitures.csv` (1 à 20, phase 3) en pièces :
 * efficacité = référence + `parPoint` × (note − `noteReference`) (notes `notes` de la pièce, moyennées) ;
 * concept = `conceptParPoint` × (moyenne des notes `conceptPlus` − moyenne des notes `conceptMoins`), borné à ± `conceptMax`.
 * La fiabilité n'entre dans aucune efficacité (décision du porteur, 25/11/2026 : une voiture fragile n'est pas plus lente) ;
 * elle fixe la fiabilité de la voiture et oriente le concept des pontons.
 * Le profil de la voiture se lit ainsi sur ses six pièces (demande du porteur, 25/11/2026 : « personne ne gagne partout ») :
 *   ailerons : fort appui si virages rapides > vitesse de pointe, faible traînée sinon ;
 *   châssis : agilité mécanique si virages lents > virages rapides, plateforme aérodynamique sinon ;
 *   fond plat : effet de sol maximal si virages rapides > virages lents ;
 *   suspensions : souplesse et motricité si motricité et pneus > virages rapides (note `motricite`, D-175 ; à défaut, virages lents) ;
 *   pontons : refroidissement généreux si fiabilité > vitesse de pointe, carrosserie serrée sinon.
 */
export const CONVERSION_DEPART = {
  // S1 (rapport de nuit du 27/11, porteur : « met-le en œuvre ») : concepts plus marqués (0,25 → 0,4 par point ; plafond 0,6 → 1).
  // Compromis × 3 (porteur, 27/11) : les concepts de départ sont divisés d'autant (0,3 → 0,1 par point) pour garder les identités de départ.
  noteReference: 14, parPoint: 0.7, conceptParPoint: 0.1, conceptMax: 0.34,
  notes: {
    // S3 : chaque caractéristique alimente deux pièces (avant : virages rapides et efficacité aéro trois, motricité une demie).
    chassis: ['viragesLents', 'motricite'], aileron_avant: ['viragesRapides', 'efficaciteAero'], aileron_arriere: ['efficaciteAero', 'vitessePointe'],
    pontons: ['vitessePointe'], fond_plat: ['viragesRapides', 'viragesLents'], suspensions: ['motricite', 'gestionPneus'],
  } as Record<TypePiece, readonly string[]>,
  conceptPlus: {
    chassis: ['viragesLents'], aileron_avant: ['viragesRapides'], aileron_arriere: ['viragesRapides'], pontons: ['fiabilite'],
    fond_plat: ['viragesRapides'], suspensions: ['motricite', 'gestionPneus'],
  } as Record<TypePiece, readonly string[]>,
  conceptMoins: {
    chassis: ['viragesRapides'], aileron_avant: ['vitessePointe'], aileron_arriere: ['vitessePointe'], pontons: ['vitessePointe'],
    fond_plat: ['viragesLents'], suspensions: ['viragesRapides'],
  } as Record<TypePiece, readonly string[]>,
};

/**
 * Motoriste : puissance relative à la référence, en % par point de niveau (1 à 20) au-dessus de `niveauReference`. Le motoriste n'est
 * pas une pièce de l'écurie (égalité de fourniture aux clients, D-114) ; son développement propre viendra plus tard (ADUO, D-170 Q9).
 */
export const MOTORISTE_PUISSANCE = { niveauReference: 15, pourcentParPoint: 0.6 };

/**
 * Passage de l'écart de temps au tour (%) au terme « voiture » de la simulation du Grand Prix : `echelle` × écart. 1 = la course
 * reçoit exactement l'écart physique ; la conversion de départ (parPoint) est réglée pour retrouver l'écart moyen de la phase 11.
 */
export const COURSE_PHYSIQUE = { echelle: 1 };

/**
 * Indice de performance en « points équivalents » (continuité avec les phases 3 à 11) : base de l'échelle (H, la voiture de référence
 * vaut 15) et note de gestion des pneus qui ne change rien (H).
 */
/** S3 : `poidsPneusDirect` réduit l'effet direct de la note de pneus (elle agit déjà par les suspensions) ; 1 avant le 27/11. */
export const INDICE_PHYSIQUE = { base: 15, notePneusReference: 14, poidsPneusDirect: 0.45 };


/**
 * Frontière de compromis (D-114, fiche §4.3) : efficacité maximale qu'une écurie peut atteindre sur une pièce, sous le règlement en
 * vigueur = `min` + `etendue` × (1 − exp(−S / `echelleSavoir`)) × (1 − pénalité d'architecture), S étant le savoir applicable moyen des
 * domaines de la pièce (phase 8). Rendement décroissant ; `min` + `etendue` est la borne absolue du règlement, que personne n'atteint.
 * Savoir de départ (une fois, à la création du monde) : celui qui place la frontière de chaque pièce à `margeDepart` point au-dessus de
 * son efficacité de départ (les grandes écuries ont des décennies de savoir-faire, une nouvelle écurie beaucoup moins). Versé au savoir
 * FONDAMENTAL (il survit aux réformes, D-128).
 */
/**
 * `partFondamentalReforme` : sous une grande réforme, part du savoir FONDAMENTAL comptée pour les pièces qu'elle touche (le reste vient
 * de la recherche menée sur ce règlement). 1 = tout le savoir de fond compte (12a d'origine) ; 0,3 adopté avec V5 (porteur, 25/11/2026).
 * `echelleSavoir` 30 → 12 (V1, adopté avec V5) : le savoir sature plus vite, l'avance des écuries qui en ont beaucoup se tasse.
 * D-292 (porteur, 09/12 : « améliorer le potentiel des voitures et le baisser beaucoup plus d'une génération à l'autre ») : `etendue`
 * 14 → 18 et `echelleSavoir` 12 → 18 (plus de potentiel, qui sature moins vite), avec une coupe de réforme doublée (RECONCEPTION) :
 * écart 1re–dernière voiture 1,20 → 1,51 % (12 graines × 10 saisons). Points d'efficacité.
 */
export const FRONTIERE = { min: 5, etendue: 18, echelleSavoir: 18, margeDepart: 1, partMaxDepart: 0.95, partFondamentalReforme: 0.3 };

/**
 * Projets de conception (fiche §6, conception simplifiée de la 12a : rythme normal, sans événement) :
 * - tailleEquipe : personnes d'un pôle par projet simultané ; emplacements entre `emplacementsMin` et `emplacementsMax` par pôle ;
 * - productivite : jours de conception par jour de calendrier = `productiviteBase` + `productiviteNiveau` × niveau du pôle / 20,
 *   × qualité des installations du pôle (`installationBase` + `installationParNiveau` × niveau moyen) ;
 * - progression : part de l'écart à la frontière comblée par un projet = `progressionBase` × (compétence / `competenceReference`)
 *   × restriction aérodynamique (pièces aéro, phase 5a, en attendant les heures de soufflerie de la 12b) + exécution incertaine
 *   (écart type `ecartExecution` × exp(−S / `echelleSavoirExecution`)), bornée en bas à `progressionMin` (une version peut être moins bonne) ;
 * - penaliteConcept : points d'efficacité perdus par unité de changement de concept (un concept neuf est moins abouti) ;
 * - exemplaires : pièces fabriquées à la fin de la conception (2 voitures et une de rechange), au coût unitaire de F1M ;
 * - ecartEstimation : erreur d'estimation de l'efficacité (points) par le responsable, réduite par la corrélation (sur 20).
 */
/**
 * File d'attente des projets de l'écurie du joueur (bilan joueur n°2, porteur 30/11 : « ok pour la file d'attente ») : au plus `tailleMax`
 * projets choisis par le joueur (pièce, concept, essais), lancés dans l'ordre dès que la validation ordinaire l'accepte (équipe du pôle
 * libre, pas de projet sur la même pièce, budget). Ce n'est pas une relance automatique (refusée en D-216 E) : le joueur choisit tout.
 */
export const FILE_PROJETS = { tailleMax: 6 };

export const PROJETS = {
  tailleEquipe: 45, emplacementsMin: 1, emplacementsMax: 3,
  productiviteBase: 0.7, productiviteNiveau: 0.3, installationBase: 0.8, installationParNiveau: 0.04,
  progressionBase: 0.12, competenceReference: 14, ecartExecution: 0.15, echelleSavoirExecution: 40, progressionMin: -0.15,
  penaliteConcept: 1.5, exemplaires: 3, ecartEstimation: 1.2,
};

/**
 * D-237 (B) — fabrication, séparée de la conception (porteur : « on sélectionne une pièce déjà conçue et on la fabrique dans un certain
 * délai ; plus le délai est court, plus ça fatigue, plus il y a de risque d'erreur »). D-241 (porteur, 01/12) : délais fixes PAR PIÈCE,
 * calés sur le calendrier : `jours` = 15 en normale (« plus de deux semaines »), 10 en accélérée (« si le GP est dans deux semaines,
 * c'est ok »), 7 en urgente (« le temps minimal entre deux GP », deux fois plus chère : « une punition au manque d'anticipation ou à la
 * casse d'une pièce unique ») ; les exemplaires sortent l'un après l'autre ;
 * - coût : `coutUnitaireMEUR` de la pièce × `cout` de l'approche, payé au lancement pour chaque exemplaire (dans le budget de
 *   développement, sous le plafond) ;
 * - risque : probabilité qu'un exemplaire sorte défectueux (mis au rebut) = (`risque` + `risqueFatigue` × fatigue de l'atelier / 100),
 *   divisé par la qualité du département production (effectif, cohésion) ;
 * - fatigue de l'atelier (département production, 0 à 100) : tend vers `charge` de l'approche, comme les pôles ;
 * - `quantiteMax` : exemplaires par commande ; `stockDepart` : exemplaires de réserve de chaque pièce au début de chaque saison
 *   (porteur : « commencer la saison avec les deux mêmes voitures et 3 pièces de chaque ; après, on se débrouille »).
 * PROVISOIRE (D-120) : à mesurer (banc tools/banc-technique.mts).
 */
export const FABRICATION = {
  approches: {
    normale: { jours: 15, cout: 1, risque: 0.03, charge: 1 },
    acceleree: { jours: 10, cout: 1.25, risque: 0.1, charge: 1.4 },
    urgente: { jours: 7, cout: 2, risque: 0.22, charge: 1.8 },
  },
  risqueFatigue: 0.25, quantiteMax: 4, stockDepart: 1, risqueMax: 0.6,
} as const;
/**
 * D-242 (porteur, 01/12 : « la recherche, c'est pour les années suivantes : la base de la voiture de l'année suivante ou de la nouvelle
 * réforme ; on doit faire un choix entre faire de la conception ou de la recherche » ; D-237 C : remplacer les programmes) — projets de
 * recherche : une pièce et un horizon (saison suivante ou règlement futur), dans un emplacement du pôle de la pièce (le même que la
 * conception) ; durée `jours` × durée de conception de la pièce, coût `cout` × coût de conception ; tant qu'il avance, il verse aux domaines
 * de la pièce le savoir d'un ancien programme de part `part` (× vitesse du projet : ingénieurs, rythme, fatigue).
 * IA : emplacements consacrés à la recherche selon la saison (`emplacementsIA` : avant la semaine `semaineMilieu`, après, après
 * `semaineFin`), +1 pour une écurie distancée ou une réforme annoncée pour la saison suivante, −1 pour un prétendant avant `semaineFin`.
 * PROVISOIRE (D-120) : à mesurer (savoir de la grille avant/après).
 */
export const RECHERCHE_PROJETS = { part: 0.32, jours: 1, cout: 2, semaineMilieu: 20, semaineFin: 36, emplacementsIA: [0, 1, 2] as readonly number[] };

/**
 * D-238 (porteur, 01/12 : « évidemment que tout casse en cas d'accident » ; « il nous faut un stock de pièces en cas de casse ») — casses :
 * - après un accident (abandon « incident »), chaque pièce montée sur la voiture casse avec la probabilité `probabilites` de son type ;
 * - une pièce cassée est remplacée par un exemplaire de réserve de la même version s'il y en a ; sinon elle est réparée en urgence et
 *   perd `penaliteEfficacite` points d'efficacité sur cette voiture jusqu'à l'arrivée d'un nouvel exemplaire fabriqué ;
 * - IA : réserve visée d'un exemplaire par version quand l'enveloppe dépasse `reserveSiEnveloppe` × le coût d'un exemplaire.
 * PROVISOIRE (D-120) : à mesurer.
 */
export const CASSE = {
  probabilites: { aileron_avant: 0.85, suspensions: 0.5, aileron_arriere: 0.35, fond_plat: 0.35, pontons: 0.2, chassis: 0.1 } as Record<string, number>,
  penaliteEfficacite: 2.5,
  reserveSiEnveloppe: 25,
};

/**
 * D-274 (porteur, 05/12 : « applique tes reco ») — réserve pour les casses : part du budget de développement de l'année que seuls les
 * remplacements de pièces cassées peuvent utiliser (projets, nouvelles versions, recherche, programme de compréhension et choix payants
 * des dilemmes n'y touchent pas). Même règle pour le joueur et l'IA (commande `budget.reserve_casses`). Valeurs PROVISOIRES.
 * - valeur conseillée (M€) : un exemplaire de chacune des pièces de `piecesConseil` (les plus souvent cassées), en approche `approcheConseil` ;
 * - `maxMEUR` : réserve maximale réglable (M€ par saison) ; `pasMEUR` : pas de réglage à l'écran (M€) ;
 * - alerte « budget de pièces presque vide » quand le budget hors réserve passe sous `alerteExemplaires` exemplaires de la pièce la plus chère.
 */
export const RESERVE_CASSES = {
  piecesConseil: ['aileron_avant', 'suspensions', 'aileron_arriere'] as const,
  approcheConseil: 'acceleree' as const,
  maxMEUR: 5,
  pasMEUR: 0.25,
  alerteExemplaires: 2,
};
export type ApprocheFabrication = keyof typeof FABRICATION.approches;
export const APPROCHES_FABRICATION = Object.keys(FABRICATION.approches) as ApprocheFabrication[];

/**
 * Intersaison (fiche §6) : la voiture de l'année suivante comble `progression` de l'écart à la frontière sur chaque pièce (le savoir
 * préparé « pour la saison suivante » a déjà été versé au savoir du règlement, phase 8), avec la même exécution incertaine.
 */
export const INTERSAISON = { progression: 0.15 };

/**
 * Variante R2 (PROTOTYPE DE MESURE, désactivée par défaut ; paramètre d'expérience `conception.paquets` = facteur) — moins de pièces, plus
 * grosses (« paquets d'évolutions ») : durée de conception, coût de conception et coût des exemplaires × facteur ; part de l'écart à la
 * frontière comblée par un projet × facteur, bornée à `progressionMax`. Le total de l'année reste du même ordre ; chaque pièce se sent.
 */
export const PAQUETS = { facteur: 1, progressionMax: 0.6 };

/**
 * D-261, piste 1 (VALIDÉ le 03/12, actif par défaut ; paramètre d'expérience `pari.actif` : 0 = désactivé) — projet « ambitieux » : durée et coût de
 * conception × `facteurDuree` ; à la fin de la conception, réussite (gain × multiplicateur de réussite) ou déception (gain × `gainDeception`).
 * Chance de réussite = `chanceBase` + `chanceParPoint` × (corrélation du responsable du pôle − 12), bornée [`chanceMin`, `chanceMax`].
 * D-273 (porteur, 05/12 : « 2a oui ») : le multiplicateur de réussite dépend de la JEUNESSE du règlement en vigueur (il reste beaucoup à
 * trouver dans un règlement neuf, peu dans un règlement mûr) : `gainReussiteMax` jusqu'à `ageJeune` saisons d'âge (0 = année de la
 * réforme), `gainReussiteMin` à partir de `ageMur`, linéaire entre les deux (paramètre de laboratoire `pari.gainReussite` : valeur fixe).
 * IA (et domaine délégué), mêmes informations que le joueur : probabilité de choisir l'ambitieux = `iaBase` + `iaPente` × (espérance du
 * multiplicateur / `facteurDuree` − 1), bornée [`iaMin`, `iaMax`] : une ambitieuse prend le temps de `facteurDuree` projets normaux.
 * D-317 (porteur, 11/12 : « A ») : une fois l'annonce rendue juste (cible relevée au lancement, CFD par semaine de projet normal),
 * l'ambitieuse ne rapportait plus que ×1,4 une normale dans un règlement neuf pour deux fois le temps ; multiplicateurs de réussite
 * relevés (1,3–2,3 → 2–3,5) pour qu'elle batte deux normales dans un règlement neuf et pas dans un règlement mûr. Valeurs PROVISOIRES
 * (mesures docs/rapports/d317). Unités : facteurs sans unité ; âges
 * en saisons ; chances en probabilité par projet.
 */
/*
 * D-334 (porteur, 15/12 : « oui, verdict en piste », « dès les essais libres », « proposé par le DT ») — verdict en piste : le résultat d'une
 * évolution ambitieuse reste caché jusqu'aux essais libres du premier Grand Prix couru avec la pièce ; avant, le responsable l'estime à
 * l'espérance du pari. Une déception fait alors RECULER la pièce : gain × `gainDeceptionVerdict` (négatif) au lieu de `gainDeception`.
 * Paramètre d'expérience `pari.verdict` (1 par défaut ; 0 = ancienne règle : résultat connu à la fin de la conception). Valeur PROVISOIRE,
 * à mesurer (fiche docs/systemes/fiche-pari-echec-couteux.md). Unité : facteur sans unité.
 */
export const PARI_EVOLUTION = { facteurDuree: 2, gainReussiteMin: 2, gainReussiteMax: 3.5, ageJeune: 1, ageMur: 3, gainDeception: 0.3, gainDeceptionVerdict: -0.3,
  chanceBase: 0.5, chanceParPoint: 0.025, chanceMin: 0.25, chanceMax: 0.8, iaBase: 0.3, iaPente: 2, iaMin: 0.05, iaMax: 0.8 };
/**
 * D-261, piste 2 (VALIDÉ le 03/12, actif par défaut ; paramètre d'expérience `comprehension.actif` : 0 = désactivé) — déficit de compréhension de la
 * voiture neuve (points d'indice de voiture), tiré à la semaine 1 : moyenne `moyenne`, écart type `ecart`, jamais négatif ; × `facteurReforme`
 * l'année d'un nouveau règlement ; × (1 − `reductionParPoint` × (corrélation moyenne des pôles − 12)). Après chaque Grand Prix, il fond
 * de `fonteBase` + `fonteParPoint` × (corrélation − 12) du déficit restant (bornée [`fonteMin`, `fonteMax`]). Valeurs PROVISOIRES
 * (réglage choisi sur mesure : amplitude × 3 de la fiche, soit moyenne 1,8 point et écart 1,5 ; rapport docs/rapports/d261).
 * D-273 (porteur, 05/12 : « 3a tout, 3b les deux ») : écart type ramené de 1,5 à `ecart` et déficit plafonné à `plafond` points
 * (`plafondReforme` l'année d'un nouveau règlement) ; avant, jusqu'à 13 points, plus que tout l'écart entre la première et la dernière voiture.
 * Estimation de l'ingénieur (écurie du joueur) : déficit × (1 + bruit normal d'écart type `bruitEstimation` − `bruitParPoint` × (corrélation
 * − 12), borné [`bruitMin`, `bruitMax`]), affiché en dixièmes au tour sur un tour de `tempsTourS` secondes. Message de progrès quand le
 * déficit restant passe sous `seuilCompris` point.
 */
export const COMPREHENSION = { moyenne: 1.8, ecart: 1, plafond: 3, plafondReforme: 5, facteurReforme: 2, reductionParPoint: 0.03, fonteBase: 0.08, fonteParPoint: 0.01, fonteMin: 0.03, fonteMax: 0.2,
  bruitEstimation: 0.4, bruitParPoint: 0.03, bruitMin: 0.1, bruitMax: 0.7, tempsTourS: 85, seuilCompris: 0.15 };
/**
 * D-273 — programme de compréhension de la voiture actuelle (commande `comprehension.programme`, même règle pour le joueur et l'IA) :
 * tant qu'il est actif, le déficit fond `facteurFonte` fois plus vite après chaque Grand Prix ; en échange, `partSoufflerie` des heures de
 * soufflerie et de la CFD est retirée aux projets de pièces, et l'écurie paie `coutSemaineMEUR` M€ par semaine sur son budget de
 * développement. Il s'arrête de lui-même quand la voiture est comprise (déficit sous `COMPREHENSION.seuilCompris`) ou quand le budget ne
 * couvre plus la semaine. L'IA le lance quand l'estimation de son ingénieur dépasse `seuilIA` points. Valeurs PROVISOIRES.
 * Point 8 de l'audit v1.74 (mesure du 11/12, `docs/rapports/audit-v174-point8`) : il gagne des points dans la saison (+12 en moyenne) et en
 * fait perdre autant la saison suivante (−13), faute de soufflerie et d'argent pour les évolutions ; c'est un choix « maintenant ou l'an
 * prochain », expliqué au joueur. Sous `seuilConseil` points de déficit estimé, il ne rapporte rien, même dans la saison : l'ingénieur en
 * chef le déconseille (texte seulement, l'IA garde `seuilIA`).
 */
export const PROGRAMME_COMPREHENSION = { facteurFonte: 2, partSoufflerie: 0.4, coutSemaineMEUR: 0.15, seuilIA: 1.5, seuilConseil: 1 };
/**
 * D-248 — rattrapage dans une ère (porteur, 01/12 : « une grosse écurie à 16 passe à 17 en un an ; une moyenne à 12 passe à 15 : forcément
 * elle fait le gap ») : la part de l'écart comblée par un projet est multipliée par 1 + `force` × min(1, retard / `echelle`), le retard
 * étant l'écart (points d'efficacité) entre notre pièce montée et la meilleure du même type sur la grille. Rendement décroissant mesuré
 * par rapport au meilleur : les solutions existent et se voient, la voiture en retard a plus à gagner facilement. Équilibrage déclaré
 * (D-169), mêmes règles pour tous. Paramètre `conception.rattrapage` (= `force` ; défaut `forceDefaut`, 0 = sans effet).
 */
export const RATTRAPAGE_ERE = { forceDefaut: 2, echelle: 3 }; // porteur (01/12) : force 2 (rapport docs/rapports/rattrapage-d248)
/** Prototype de mesure (paramètre `conception.progression`, 1 par défaut) : multiplie la part de l'écart à la frontière comblée par un projet, sans changer leur durée ni leur coût. */

/**
 * Reconception à l'entrée d'un nouveau règlement ou d'une évolution mineure (remplace la conversion provisoire de la phase 8, qui
 * ramenait vers la moyenne de la grille) : pour une pièce touchée à l'intensité I,
 * efficacité = min + (1 − I) × (efficacité − min) + I × qualité × (frontière − min) (min : FRONTIERE.min),
 * qualité = `qualiteBase` + `qualiteSavoir` × (1 − exp(−S / FRONTIERE.echelleSavoir)) + exécution incertaine. Absolu, jamais relatif à la grille.
 */
export const RECONCEPTION = { qualiteBase: 0.35, qualiteSavoir: 0.45, coupeReforme: 6 }; // D-292 : coupe 3 → 6 points (chute plus forte à chaque génération)
/*
 * `coupeReforme` (points d'efficacité, D-175, chantier 3) : une GRANDE réforme retire en plus I × coupeReforme à chaque pièce touchée
 * (l'équivalent d'une coupe d'appui ou d'une nouvelle motorisation imposée par le règlement) ; jamais sous FRONTIERE.min. La frontière, elle,
 * ne bouge pas : l'écart à combler grandit, et les écuries qui ont préparé le règlement (savoir propre, bonne architecture) remontent plus
 * vite. Les évolutions mineures n'ont pas de coupe. Réglable pour les expériences : paramètre `reglement.coupeReforme`.
 */

/**
 * Paris de concept (fiche §10.2, D-170 Q7) : chaque grande réforme cache 2 ou 3 familles d'architecture ; la meilleure n'a aucune
 * pénalité, les autres réduisent la frontière des pièces touchées de `penaliteMin` à `penaliteMax` (part de la marge au-dessus de la
 * référence). Personne ne connaît la vérité : une écurie perçoit chaque pénalité avec un bruit d'écart type
 * `bruitBase` × exp(−savoir préparé / `echelleSavoirIndice`) × (`visionBase` − vision technique du DT / 20).
 * Une pièce est touchée si l'intensité de la réforme dans l'un de ses domaines atteint `intensiteTouchee`.
 */
export const PAYSAGE = { famillesMin: 2, famillesMax: 3, penaliteMin: 0.2, penaliteMax: 0.5, bruitBase: 0.5, echelleSavoirIndice: 40, visionBase: 1.4, intensiteTouchee: 0.3 };

/**
 * D-258 B — changer d'architecture en cours d'ère (rater son début d'ère, puis se rattraper) : chantier de `dureeSemaines` semaines,
 * coût `coutMEUR` M€ (dépense de développement, sous le plafond). À la fin, l'écurie adopte la famille visée (sa pénalité remplace
 * l'ancienne) et les pièces touchées sont reconçues à l'intensité `intensite` (0–1 : part de leur avance remise à plat). Une fois par
 * règlement, seulement vers une famille déjà utilisée par une autre écurie, et s'il reste au moins `saisonsRestantesMin` saison(s).
 * IA : après `semainesMinIA` semaines sous le règlement, si les écuries d'une autre famille ont en moyenne au moins `ecartIA` points
 * d'efficacité de plus sur les pièces touchées que celles de sa famille, et si sa trésorerie couvre `tresorerieParCout` fois le coût.
 */
export const CHANGEMENT_ARCHITECTURE = { dureeSemaines: 26, coutMEUR: 25, intensite: 0.6, saisonsRestantesMin: 1, semainesMinIA: 26, ecartIA: 1, tresorerieParCout: 2, ecuriesMinIA: 2 };
/*
 * D-259 (mesure de D-258 : 5,9 chantiers par partie pour +0,1 place) : l'IA attend une demi-saison (`semainesMinIA` 26 au lieu de 12),
 * ne copie qu'une famille utilisée par au moins `ecuriesMinIA` autres écuries, et mesure l'avance due à l'architecture : écart sur les
 * pièces touchées MOINS écart sur les pièces non touchées (témoin de la force propre des écuries), au moins `ecartIA` point.
 */

/** Noms des familles d'architecture proposées par orientation de réforme (textes du jeu). */
export const FAMILLES_ARCHITECTURE: Record<string, readonly string[]> = {
  aero: ['effet de sol bas', 'pontons larges', 'canaux de flux'],
  motorisation: ['refroidissement centralisé', 'radiateurs latéraux', 'flux arrière'],
  chassis: ['empattement long', 'empattement court', 'masse centrée'],
  refonte: ['concept compact', 'concept étendu', 'concept hybride'],
};

/**
 * Décisions de l'IA (et du directeur technique en délégation), mêmes règles que le joueur : candidats de concept autour du concept
 * actuel (± `pasConcept`) ; seuil de gain minimal (% de temps au tour) pour lancer un projet ; jugement à graine (% de temps au tour).
 */
/**
 * Erreurs de développement du personnel (D-260, étape B, ACTIVES depuis le 03/12 : intensité `intensite`, réglable par le paramètre
 * d'expérience `ia.erreurs`, 0 = désactivé ; demande du porteur : « l'IA DOIT faire des erreurs de développement »). Elles touchent
 * toutes les décisions prises par le personnel : écuries de l'IA ET domaines délégués du joueur ; une décision du joueur lui-même n'en a
 * pas. Selon la compétence de conception du pôle (sur 20), facteur d'erreur
 * f = (competenceSansErreur − compétence) / etendue, borné à [0, 1] : une équipe très compétente ne se trompe presque jamais.
 * - mauvaise estimation des gains (choix de la pièce) : bruit d'écart type `ecartGain` × f (même unité que le gain, % du temps au tour) ;
 * - mauvais concept : avec la probabilité `probaConcept` × f, le concept visé est décalé de ± `decalageConcept`.
 * `ecurieExemptee` : laboratoire seulement (écurie jouée « sans erreur » par une stratégie de joueur), vide en jeu.
 */
export const IA_ERREURS = { competenceSansErreur: 19, etendue: 8, ecartGain: 0.08, probaConcept: 0.8, decalageConcept: 0.75, ecurieExemptee: '', facteurUniforme: 0.7,
  /** D-260 (B) : intensité par défaut (sans unité, multiplie le facteur d'erreur) et part de la compétence (`ia.erreursCompetence`). PROVISOIRE (D-120). */
  intensite: 1, poidsCompetence: 0.5 };
/**
 * Part de la compétence dans le facteur d'erreur (paramètre `ia.erreursCompetence`, 0 à 1 ; `IA_ERREURS.poidsCompetence` par défaut) : f = poids × f(compétence)
 * + (1 − poids) × `facteurUniforme`. Mesuré : des erreurs entièrement liées à la compétence frappent surtout les petites écuries et
 * creusent la hiérarchie ; des erreurs uniformes la laissent intacte.
 */

export const IA_CONCEPTION = { pasConcept: 0.25, gainMin: 0.005, alea: 0.01 };

/**
 * Sensibilités moyennes des 30 circuits (moyenne de data/grille-2026/sensibilites-circuits.csv, vérifiée par un test) : utilisées pour
 * un circuit sans sensibilités propres, c'est-à-dire seulement dans une partie antérieure au format 31 (migrée sans les données).
 */
export const SENSIBILITES_MOYENNES = { tempsS: 86.09, niveauAileron: 0, d1: {cla: -0.13104, cda: 0.0474, masseKg: 0.23605, muMeca: -0.19341, muMotricite: -0.03448, muFreinage: -0.0239, puissance: -0.11763}, d2: {cla: 0.002682, cda: 0.000113, masseKg: -0.001116, muMeca: 0.003939, muMotricite: 0.001348, muFreinage: 0.000653, puissance: 0.002} };

/**
 * Phase 12b — soufflerie et CFD (fiche principale §5, D-170 Q6 ; règlement réel 2026 vérifié) :
 * - allocation par période (6 par an) : `heuresParPeriode` heures de vent et `cfdParPeriode` unités de CFD pour 100 % ; barème selon le
 *   classement constructeurs (balance/finances.ts, RESTRICTIONS_AERO : 70 % au champion, +5 % par place, 115 % au plus), recalculé à
 *   la semaine `semaineMiSaison` sur le classement du moment ; `amplification` α (D-169, équilibrage déclaré) : 100 % + α × (barème − 100 %).
 *   D-246 (porteur, 01/12) : α = 2 (40 % au champion, 130 % au dernier) ; avant : 1.
 *   Les heures sont réparties chaque semaine et perdues si elles ne servent pas (aucun report, aucun transfert) ;
 * - efficacité d'une heure : (`qualiteBase` + `qualiteParNiveau` × niveau de l'installation) × (`competenceBase` + `competenceAmplitude`
 *   × (aérodynamique + corrélation du responsable aéro) / 40) × fraîcheur du pôle ;
 * - part de la recherche : `partRechercheDefaut`, `partRecherchePreparation` pour une écurie qui prépare l'avenir (IA ; le joueur choisit) ;
 * - trois usages, chacun à rendement décroissant (sans double comptage) :
 *   1) expertise : savoir gagné en fin de projet = `expertiseParJour` × (jours + `joursParHeure` × H + `joursParUniteCfd` × C) / (1 + S / 40)
 *      (F1 Manager 2024 : une unité de soufflerie ≈ une journée d'expertise ; une heure de vent ≈ 4 passages, 320 passages pour 80 h :
 *      une heure ≈ 4 jours ; 2 000 simulations CFD pour 320 passages : une simulation ≈ 0,16 jour). Renforcé le 25/11/2026 (porteur :
 *      la soufflerie doit compter ; avant : 1 jour par heure, effet mesuré nul, rapport 12b) ;
 *   2) variantes (CFD) : 1 + C / `cfdParVariante` variantes (au plus `variantesMax`), la meilleure EN APPARENCE est retenue (erreur de
 *      prédiction `ecartPredictionCfd` × (1,5 − corrélation / 20)) ;
 *   3) validation (soufflerie) : erreur d'estimation ÷ √(1 + H / `heuresValidation`) ; détection des défauts (12b, fatigue) 1 − exp(−H / `heuresDetection`) ;
 * - recherche aéro (phase 8) : gain × (`rechercheMin` + `rechercheAmplitude` × (1 − exp(−H / `rechercheReference`))), H par période de 4 semaines.
 */
/**
 * D-272 (point 5) — estimation d'un projet avant son lancement. `esperanceMaxNormales[n − 1]` : espérance du plus grand de n tirages
 * normaux centrés réduits (constante mathématique, sans unité), pour n = 1 à `SOUFFLERIE.variantesMax` variantes CFD ; sert à prévoir le
 * gain de la variante retenue.
 */
export const ESTIMATION_PROJET = { esperanceMaxNormales: [0, 0.5642, 0.8463, 1.0294, 1.163, 1.2672, 1.3522, 1.4236] };
export const SOUFFLERIE = {
  heuresParPeriode: 80, cfdParPeriode: 2000, periodesParAn: 6, semaineMiSaison: 27, amplification: 2,
  qualiteBase: 0.6, qualiteParNiveau: 0.04, competenceBase: 0.6, competenceAmplitude: 0.4,
  partRechercheDefaut: 0.3, partRecherchePreparation: 0.6,
  expertiseParJour: 0.012, joursParHeure: 4, joursParUniteCfd: 0.16,
  cfdParVariante: 150, variantesMax: 8, ecartPredictionCfd: 0.08,
  heuresValidation: 10, heuresDetection: 15,
  rechercheMin: 0.3, rechercheAmplitude: 1.5, rechercheReference: 15,
};

/**
 * D-246 — soufflerie pilotée projet par projet. `poids` : part relative des heures et de la CFD de la semaine reçue par un projet aéro
 * (conception ou recherche) selon son niveau ; un projet sans niveau est « normale ». Effet direct des heures de vent sur la pièce
 * conçue (équilibrage déclaré D-169) : gain × (1 + bonus × (1 − exp(−heures / `bonusReference`))), bonus = paramètre
 * `soufflerie.bonusPiece` (défaut `bonusDefaut`, 0 = pas d'effet direct, comportement d'avant D-246) ; heures effectives du projet.
 * Conseil du responsable aéro : « beaucoup » sur une pièce en retard sur la grille, « peu » sur une pièce en avance ; la recherche
 * reçoit « beaucoup » quand un règlement est annoncé.
 */
export const SOUFFLERIE_PILOTEE = {
  poids: { aucune: 0, peu: 0.5, normale: 1, beaucoup: 2 },
  // Porteur (01/12, « fais ça ») : effet direct fort (variante V3 mesurée), avec le barème amplifié ×2 (SOUFFLERIE.amplification).
  bonusDefaut: 1, bonusReference: 25,
  // D-246 (2) : les heures de vent de la semaine accélèrent aussi la conception d'une pièce aéro : vitesse × (1 + `vitesseDefaut` ×
  // (1 − exp(−heures de la semaine / `vitesseReference`))) ; paramètre `soufflerie.vitessePiece` (0 = sans effet).
  vitesseDefaut: 0.5, vitesseReference: 4,
} as const;
export type NiveauSoufflerie = keyof typeof SOUFFLERIE_PILOTEE.poids;
export const NIVEAUX_SOUFFLERIE = Object.keys(SOUFFLERIE_PILOTEE.poids) as NiveauSoufflerie[];
/** Domaines de la phase 8 dont la recherche passe par la soufflerie et la CFD. */
export const DOMAINES_SOUFFLERIE = ['aero_avant', 'aero_arriere', 'fond_plat', 'refroidissement'] as const;

/**
 * Phase 12b — rythmes de travail et fatigue des pôles (fiche compagnon §1, D-170 Q2, Q3, Q11) :
 * - vitesse : avancement selon le rythme ; charge : ce qu'il coûte au pôle (l'intensif fatigue plus qu'il n'accélère) ;
 * - charge d'un pôle = Σ (charge du rythme des projets en conception) / équipes du pôle ; fatigue d'équilibre F* = `equilibreNormal` × c
 *   (c ≤ 1) ou `equilibreNormal` + `pente` × (c − 1) ; chaque semaine la fatigue va vers F* de `montee` (si elle monte), `descente`
 *   (si elle baisse), `descenteAllegee` sous une charge de `seuilAllege` : une équipe épuisée remise au normal redevient fraîche ;
 * - effets : productivité × (1 − max(0, F − `productiviteSeuil`) / 100) ; incident par semaine et par projet
 *   `incidentBase` + `incidentCoef` × max(0, F − `incidentSeuil`)² (difficultés normales comprises) ; efficacité des heures × (1 − F / 200) ;
 *   erreur d'estimation × (1 + F / 100) ;
 * - incident détecté (équipe : `detectionBase` + `detectionRigueur` × rigueur / 20, × (1 − F / 200) ; soufflerie : 1 − exp(−H / 15))
 *   → retard de `retardMinJours` à `retardMaxJours` ; non détecté → défaut caché : performance (gain réduit de `defautMin` à `defautMax`)
 *   ou pièce fragile (fiabilité de la voiture − `fragiliteFiabilite` tant qu'elle est montée) ; un second défaut au-delà de `echecFatigue`
 *   de fatigue → projet inutilisable ;
 * - surcoût de l'intensif (Q11, variable) : `surcout` × coût du projet × part du projet faite cette semaine × (1 + F / 100) ;
 * - stress (existant, humain/etat.ts) du responsable du pôle : + `stressIncident` par incident, + `stressIntensif` par semaine d'intensif.
 */
export const RYTHMES = {
  vitesse: { allege: 0.7, normal: 1, intensif: 1.3 },
  charge: { allege: 0.7, normal: 1, intensif: 1.35 },
};
export type Rythme = keyof typeof RYTHMES.vitesse;
export const FATIGUE = {
  equilibreNormal: 15, pente: 110, montee: 0.15, descente: 0.12, descenteAllegee: 0.2, seuilAllege: 0.7,
  productiviteSeuil: 40, incidentBase: 0.004, incidentCoef: 0.00004, incidentSeuil: 30,
  detectionBase: 0.45, detectionRigueur: 0.4, retardMinJours: 7, retardMaxJours: 14,
  defautMin: 0.2, defautMax: 0.6, partFragile: 0.35, fragiliteFiabilite: 1, echecFatigue: 70,
  surcout: 0.1, stressIncident: 3, stressIntensif: 0.5,
};

/**
 * Alertes des responsables (fiche compagnon §3) : risque réel = 0,6 si un défaut caché existe, sinon probabilité d'incident sur les
 * semaines restantes (au plus 0,6) ; perçu = réel × exp(bruit), écart type `bruitBase` − `bruitCompetence` × (corrélation + rigueur) / 40
 * + fatigue / 200 + stress / 300 ; alerte au-delà de `seuil` ; une par projet toutes les `delaiProjetSemaines`, une par pôle toutes les
 * `delaiPoleSemaines`. Vérification : `verificationMEUR` et `verificationJours`, chance de trouver un défaut `detectionVerification`
 * (+ soufflerie). Échéance d'un dilemme : `echeanceSemaines` ; sans réponse, la recommandation du responsable s'applique.
 */
export const ALERTES = {
  seuil: 0.15, bruitBase: 0.8, bruitCompetence: 0.5, delaiProjetSemaines: 6, delaiPoleSemaines: 4,
  verificationMEUR: 0.2, verificationJours: 7, detectionVerification: 0.6, echeanceSemaines: 2, stressMaintien: 5,
};

/**
 * IA (et DT délégué) : rythme selon la fatigue du pôle et l'enjeu (mêmes règles que le joueur) ; coup de collier en intensif sur les
 * `joursFinProjet` derniers jours d'un projet si la fatigue est sous `fatigueFinProjet` (l'intensif ponctuel, D-170 et porteur 25/11/2026).
 */
export const IA_RYTHME = { fatigueRepos: 55, fatigueIntensif: 30, forcePretendant: 0.75, risqueAudacieux: 14, joursFinProjet: 14, fatigueFinProjet: 40 };

/**
 * Phase 12b — événements de conception (fiche compagnon §4 ; cible du porteur : 5 à 10 % des projets) :
 * - tirage unique au lancement : probabilité `base` × (0,7 + 0,6 × innovation / 20) × (0,8 + 0,4 × nouveauté du concept), bornée
 *   [`min` ; `max`] ; moment de l'événement entre `momentMin` et `momentMax` de l'avancement ; une même famille au plus une fois
 *   toutes les `delaiFamilleSemaines` par écurie (sinon l'événement est perdu, pas reporté) ;
 * - poids des familles : piste prometteuse, contradiction CFD/soufflerie (pièces aéro), matériau expérimental (pièces mécaniques et
 *   carrosserie), réorientation du concept ;
 * - piste : vérité tirée (rien, mineure, majeure) ; majeure = `majeureBase` × (innovation / 14)², au plus `majeureMax` ; gains en
 *   points d'efficacité ; explorer coûte `exploreJours` et `exploreMEUR`, capture `captureSimple` de la valeur (avec des heures en plus :
 *   toute la valeur) ; une piste sans valeur apprend quand même `savoirRien` points de savoir ; une majeure ajoute `savoirMajeure` points ;
 * - contradiction : la CFD a raison avec la probabilité 0,4 + 0,4 × corrélation / 20 ; vérifier coûte `verifierJours` et `verifierMEUR`
 *   et révèle la vérité avec 0,6 + 0,3 × corrélation / 20 ; la prudence garde `facteurPrudence` du gain ; poursuivre sur une CFD fausse
 *   ne garde qu'une part tirée entre 0 et `facteurErreurMax` ;
 * - matériau : fragile avec la probabilité 0,45 − 0,2 × rigueur / 20 ; gain `gainMateriau` points ; essais `essaisMEUR`, `essaisJours` ;
 * - réorientation : concept décalé de `decalageConcept` vers ce qui paie sur les circuits à venir, `reorienterJours`.
 */
export const EVENEMENTS_CONCEPTION = {
  base: 0.07, min: 0.04, max: 0.12, momentMin: 0.3, momentMax: 0.7, delaiFamilleSemaines: 10,
  poids: { piste: 30, contradiction: 25, materiau: 20, reorientation: 25 },
  partRien: 0.5, majeureBase: 0.04, majeureMax: 0.08, mineureMin: 0.6, mineureMax: 1.2, majeure: 2.5,
  exploreJours: 14, exploreMEUR: 0.45, captureSimple: 0.7, savoirRien: 0.3, savoirMajeure: 6,
  verifierJours: 7, verifierMEUR: 0.15, facteurPrudence: 0.7, facteurErreurMax: 0.5,
  gainMateriau: 0.8, essaisMEUR: 0.4, essaisJours: 7,
  decalageConcept: 0.4, reorienterJours: 7, gainReorientationMin: 0.02,
};

/**
 * ADUO (Additional Development and Upgrade Opportunities, règlement moteur 2026, vérifié) : un motoriste dont la puissance est en
 * retard sur le meilleur de `seuil1Pct` % ou plus reçoit une évolution supplémentaire dans la saison ; de `seuil2Pct` % ou plus, deux, et
 * encore deux la saison suivante. Évaluation à l'intersaison (puissance = niveau × MOTORISTE_PUISSANCE.pourcentParPoint). Équilibrage
 * déclaré (D-169) : il donne des moyens de développement à un motoriste en retard, jamais de la vitesse décidée d'avance.
 * `gainParEvolution` : points de niveau par évolution, avec le même rendement décroissant que la progression normale.
 */
export const ADUO = { actif: true, seuil1Pct: 2, seuil2Pct: 4, evolutions1: 1, evolutions2: 2, saisonsSuivantes2: 1, gainParEvolution: 0.6 };


/**
 * D-215 — « Pourquoi notre voiture recule » : toutes les `periodeSemaines` semaines, le rang de la voiture (indice moyen) est comparé au
 * dernier relevé ; une perte d'au moins `placesMin` places produit un événement avec ses causes connues. Seuil des causes : budget
 * réellement dépensable inférieur au budget fixé d'au moins `ecartBudgetPart` (part du budget fixé).
 */
export const RECUL_VOITURE = { periodeSemaines: 4, placesMin: 2, ecartBudgetPart: 0.1 };

/**
 * Refonte de l'onglet Technique (fiche docs/systemes/fiche-onglet-technique.md) : qualités de la voiture présentées au joueur, classées sur
 * la grille. Lecture seule : aucun calcul de course ne lit ces valeurs. `sens` : +1 si une valeur plus grande est meilleure (appui,
 * adhérence…), −1 si plus petite (traînée, masse).
 */
export const QUALITES_VOITURE = [
  { id: 'appui', parametre: 'cla', sens: 1, libelle: 'Appui', aide: 'Colle la voiture au sol : virages rapides et moyens.' },
  { id: 'trainee', parametre: 'cda', sens: -1, libelle: 'Vitesse de pointe', aide: 'Faible traînée : vitesse en ligne droite.' },
  { id: 'adherence', parametre: 'muMeca', sens: 1, libelle: 'Virages lents', aide: 'Adhérence mécanique (suspensions, châssis).' },
  { id: 'motricite', parametre: 'muMotricite', sens: 1, libelle: 'Motricité', aide: 'Sorties de virage : passer la puissance au sol.' },
  { id: 'freinage', parametre: 'muFreinage', sens: 1, libelle: 'Freinage', aide: 'Freiner plus tard et plus fort.' },
  { id: 'masse', parametre: 'masseKg', sens: -1, libelle: 'Légèreté', aide: 'Chaque kilo en trop coûte partout.' },
  { id: 'puissance', parametre: 'puissance', sens: 1, libelle: 'Puissance moteur', aide: 'Fournie par le motoriste.' },
  { id: 'refroidissement', parametre: 'refroidissement', sens: 1, libelle: 'Refroidissement', aide: 'Évite de perdre de la puissance par forte chaleur ou en altitude.' },
] as const;
/** Qualités les plus déterminantes au prochain circuit : nombre marqué « crucial », puis nombre marqué « important ». */
export const QUALITES_IMPORTANCE = { cruciales: 2, importantes: 2 };
/** Pièce « en avance » / « en retard » quand son efficacité est dans le premier / dernier tiers de la grille (part de la grille). */
export const POSITION_PIECE = { tiers: 1 / 3 };

/**
 * D-245 — usure du moteur, de la partie électrique et de la boîte (fiche docs/systemes/fiche-usure-moteur.md ; valeurs provisoires,
 * calibrage indicatif tools/calibrage-usure.py). Par voiture et par saison : `quota` éléments sans pénalité ; `vieGP` = Grands Prix
 * de vie moyenne d'un élément neuf (1 = 100 %) ; usure par Grand Prix = 1 / vieGP × circuit × écurie (+ `choc` après un accident).
 * Circuit : × (`circuitMin` + `circuitParPoint` × (lignes droites − 1)) pour moteur et électrique, × 1 pour la boîte.
 * Écurie : ± `ecartEcurie` selon le motoriste (moteur, électrique : niveau `niveauReference` ± `niveauEtendue`) ou le département
 * fiabilité (boîte, facteur d'abandon).
 * Perte de temps sous `seuilPerte` de vie : jusqu'à `pertePct` % du tour à 0 % (linéaire). Panne par Grand Prix : `panneBase`, plus
 * `panneUsure` × ((seuilRisque − vie) / seuilRisque)² sous `seuilRisque`. Les pannes au hasard d'avant (ABANDON_MECANIQUE) sont
 * gardées à `partResiduelle` (autres pièces) pour un nombre total d'abandons comparable.
 * Pénalité au-delà du quota : `penalitePremiere` places, puis `penaliteSuivante`. Coût : le forfait des éléments du quota
 * (Σ quota × prix × 2 voitures) est compté dans les frais d'exploitation et le plafond est relevé d'autant (porteur, 01/12) ;
 * chaque élément au-delà du quota coûte `prixMEUR`. IA (et ingénieur délégué) : change sous `seuilIA`, remonte d'abord un ancien
 * élément ayant plus de `vieRemontable` ; elle garde `reserveIAMEUR` de son budget pièces pour les éléments hors quota.
 */
export const MECANIQUE = {
  types: {
    moteur: { libelle: 'Moteur', quota: 4, vieGP: 5.6, choc: 0.1, pertePct: 0.3, prixMEUR: 1.0, circuit: true, motoriste: true },
    electrique: { libelle: 'Partie électrique', quota: 3, vieGP: 7.4, choc: 0.08, pertePct: 0.15, prixMEUR: 0.8, circuit: true, motoriste: true },
    boite: { libelle: 'Boîte de vitesses', quota: 4, vieGP: 5.6, choc: 0.15, pertePct: 0.05, prixMEUR: 0.3, circuit: false, motoriste: false },
  },
  circuitMin: 0.8, circuitParPoint: 0.1, ecartEcurie: 0.08, niveauReference: 15.5, niveauEtendue: 3.5,
  seuilPerte: 0.4, seuilRisque: 0.2, panneBase: 0.004, panneUsure: 0.12, partResiduelle: 0.7,
  penalitePremiere: 10, penaliteSuivante: 5, seuilIA: 0.2, vieRemontable: 0.4, voitures: 2,
  /** Budget pièces que l'IA garde pour les éléments hors quota (M€), pour ne pas dépasser le plafond en fin de saison. */
  reserveIAMEUR: 4,
} as const;
export type TypeMeca = keyof typeof MECANIQUE.types;
export const TYPES_MECA = Object.keys(MECANIQUE.types) as TypeMeca[];

/**
 * D-253 / D-254 (porteur, 02/12/2026) — générations de moteurs (fiche docs/systemes/fiche-moteur-maison.md §5 et §6).
 * Calendrier propre au moteur (indépendant des réformes du châssis) : première nouvelle génération en `premiere`, puis tous les
 * `ecartMin` à `ecartMax` ans ; rumeur `rumeurAvant` ans avant, annonce officielle `annonceAvant` ans avant (semaine `semaineAnnonce`).
 * Préparation (de l'annonce à l'entrée en vigueur) : l'usine choisit un effort (`efforts` : coût M€ par an hors plafond, points par an) ;
 * l'effort maximal peut mal tourner (probabilité `echecMaximal` × part du temps à l'effort maximal de perdre `perteEchec` des points).
 * Entrée en vigueur, intensité i tirée dans `intensite` : niveau = (1 − i) × niveau + i × (moyenne − `baisseBase` + (préparation −
 * préparation moyenne des motoristes) + aléa
 * d'écart type `aleaSigma`, hasard « moyen ») : un moteur neuf part moins développé et reprend de la marge.
 * Écart qui se referme (D-255, porteur : « une vraie plus-value la 1re année, la 2e aussi, la 3e moins, la 4e beaucoup moins ; à la 5e
 * tout le monde a de bons moteurs ») : à la k-ième intersaison de la génération, un motoriste comble la part `rattrapageEre[k − 1]` de
 * son écart au meilleur (au lieu du rattrapage annuel constant) ; une cliente ne change de motoriste que si le gain estimé dépasse
 * `seuilChangement` point ; l'aléa annuel des motoristes est multiplié par `aleaAnnuelFacteur` ; prix multiplié par `facteurPrixEffort` selon l'effort de préparation du motoriste.
 * Clientes (D-254) : choix du motoriste de la génération suivante, de l'annonce à la limite (`limiteAvant` an avant, semaine
 * `semaineLimite`) ; `maxEcuries` écuries par motoriste, usine comprise ; sans contrat à la limite : on garde son fournisseur s'il a de la
 * place, sinon la fourniture est obligatoire chez celui qui a le plus de place (au moins cher à égalité). L'IA choisit l'année
 * `choixIAAvant` avant (semaine `semaineAnnonce`), selon le niveau, les rumeurs sur la préparation (erreur `erreurRumeur` points), le prix
 * (`pointsParMEUR`) et la fidélité (`bonusFidelite` points), parmi ce qu'elle peut payer (trésorerie ≥ `tresorerieParPrix` × prix).
 * Prix du moteur client (M€ par saison, hors plafond) : `prix.base` + `prix.parPoint` × (niveau − `prix.niveauReference`), borné.
 * Valeurs PROVISOIRES (D-120), à mesurer.
 */
export type EffortMoteur = 'aucun' | 'prudent' | 'soutenu' | 'maximal';
export const GENERATIONS_MOTEUR = {
  premiere: 2031, ecartMin: 5, ecartMax: 8, rumeurAvant: 4, annonceAvant: 3, semaineAnnonce: 20, limiteAvant: 1, semaineLimite: 30, choixIAAvant: 2,
  intensite: [0.7, 0.95] as const, baisseBase: 2.5, aleaSigma: 0.8,
  motifUsine: /motoriste (intégré|maison)/i,
  efforts: { aucun: { coutMEUR: 0, gainParAn: 0 }, prudent: { coutMEUR: 15, gainParAn: 0.6 }, soutenu: { coutMEUR: 35, gainParAn: 1.4 }, maximal: { coutMEUR: 60, gainParAn: 2.4 } } as Record<EffortMoteur, { coutMEUR: number; gainParAn: number }>,
  echecMaximal: 0.4, perteEchec: 0.5,
  tresorerieParCout: 2, partsIA: { maximal: 0.4, soutenu: 0.45 },
  /** D-259 : la préparation se paie sous le plafond budgétaire (true) ou en dehors (false, comportement de D-253). D-291 (remise en cause
   * de D-259, point 1, porteur 08/12) : hors plafond, sur la trésorerie du motoriste, comme le plafond moteur séparé de la vraie F1 ; sous
   * le plafond, elle privait les motoristes de la moitié de leur développement pendant deux saisons et inversait la hiérarchie. */
  programmeSousPlafond: false,
  maxEcuries: 3, erreurRumeur: 0.6, pointsParMEUR: 0.05, bonusFidelite: 0.5, tresorerieParPrix: 1, seuilChangement: 1,
  prix: { base: 6, parPoint: 0.75, niveauReference: 18, min: 3, max: 11 },
  facteurPrixEffort: { aucun: 0.9, prudent: 1, soutenu: 1.15, maximal: 1.3 } as Record<EffortMoteur, number>,
  rattrapageEre: [0.2, 0.4, 0.65, 0.85, 0.9] as readonly number[], aleaAnnuelFacteur: 0.5,
};

/**
 * D-256 (porteur, 02/12/2026 : « chacun a un point fort ») — profil d'un moteur : 4 axes, en points de niveau autour du niveau général
 * (somme nulle) : puissance (vitesse de pointe), reprise (motricité en sortie de virage lent), énergie (recharge de la batterie en course,
 * donc batterie pour les duels), sobriété (carburant embarqué : voiture plus légère). Un point d'axe vaut, sur un circuit moyen
 * (SENSIBILITES_MOYENNES), le même temps au tour qu'un point de puissance : `motriciteParPoint` (unités de motricité) et
 * `masseParPoint` (kg) ; l'énergie multiplie la recharge par (1 + `rechargeParPoint` × points). Les circuits pèsent ensuite chaque axe
 * différemment (leurs propres sensibilités).
 * Profil de départ (2026) : écart type `ecartInitial` par axe, plus `pointFortInitial` sur un axe tiré au sort ; à chaque génération :
 * écart type `ecartGeneration`, plus `bonusOrientation` sur l'axe choisi par l'usine pendant la préparation (IA : tirage). Profil FIXE
 * pendant toute la génération. Valeurs PROVISOIRES (D-120).
 */
export const AXES_MOTEUR = ['puissance', 'reprise', 'energie', 'sobriete'] as const;
export type AxeMoteur = (typeof AXES_MOTEUR)[number];
export const LIBELLES_AXES_MOTEUR: Record<AxeMoteur, string> = { puissance: 'Puissance', reprise: 'Reprise', energie: 'Énergie', sobriete: 'Sobriété' };
export const PROFIL_MOTEUR = {
  ecartInitial: 0.6, pointFortInitial: 1, ecartGeneration: 0.5, bonusOrientation: 1.5,
  motriciteParPoint: (MOTORISTE_PUISSANCE.pourcentParPoint * -SENSIBILITES_MOYENNES.d1.puissance) / -SENSIBILITES_MOYENNES.d1.muMotricite,
  masseParPoint: -(MOTORISTE_PUISSANCE.pourcentParPoint * -SENSIBILITES_MOYENNES.d1.puissance) / SENSIBILITES_MOYENNES.d1.masseKg,
  rechargeParPoint: 0.08,
};

