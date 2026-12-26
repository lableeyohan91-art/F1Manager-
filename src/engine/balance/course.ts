/**
 * Modèle de résultat abstrait d'un Grand Prix (docs/systemes/phase-3-saison.md, D-007).
 * Les écarts sont exprimés en POURCENTAGE DE TEMPS AU TOUR équivalent (compatibilité avec le futur moteur de course).
 * Plus le « temps » est bas, mieux la voiture est classée.
 */

/**
 * Écart de temps par point d'indice voiture (1–20), en % du temps au tour. 10 points ≈ 2,8 %.
 * Réglé le 22/11/2026 (rapport d'équilibrage) : 0,2 donnait un plateau trop resserré (1,2 % en moyenne).
 */
export const ECART_VOITURE_PAR_POINT = 0.28;

/**
 * Écart de temps par point de niveau pilote (1–20), en % du temps au tour.
 * D-074 (22/11/2026) : réglage C2 « équilibre », PROVISOIRE (avant : 0,20 réglage B ; 0,10 référence P3).
 */
export const ECART_PILOTE_PAR_POINT = 0.15;

/**
 * Poids des compétences dans le niveau d'un pilote, sur le sec, pour un circuit neutre (D-104). Somme = 1.
 * « rythme » est réparti entre freinage, virages lents, virages rapides et motricité selon les exigences du circuit ;
 * gestion des pneus et condition sont modulées par la dégradation et l'exigence physique ; puis tout est renormalisé à 1.
 */
export const POIDS_PILOTE: Record<string, number> = {
  rythme: 0.4,
  intelligenceCourse: 0.12,
  regularite: 0.12,
  // D-194 (3), phase 13b : dépassement, défense et départs agissent en situation (course-piste.ts) ; leur poids dans la moyenne passe à 0.
  depassement: 0,
  defense: 0,
  gestionPneus: 0.08,
  departs: 0,
  retourTechnique: 0.05,
  condition: 0.05,
};

/** Sous la pluie, cette part du poids du rythme passe à la compétence « pluie ». */
export const PART_PLUIE_DANS_RYTHME = 0.7;

/** Difficulté technique du circuit (1–5) : l'influence du pilote est multipliée par min + parPoint × difficulté (1 pour 3). */
export const DIFFICULTE_CIRCUIT = { min: 0.85, parPoint: 0.05 };

/** Forme du jour : écart maximal (en %) apporté par la confiance en soi (0–100, référence 65). */
export const EFFET_FORME_MAX = 0.1;
export const CONFIANCE_REFERENCE = 65;

/** Aléa de course (écart type, en % du temps au tour), sur le sec ; multiplié sous la pluie. */
/** D-074 : réglage C2, PROVISOIRE (avant : 0,22 réglage B ; 0,30 référence P3). */
export const ALEA_SIGMA = 0.3;
export const MULTIPLICATEUR_ALEA_PLUIE = 1.7;

/**
 * Abandon mécanique : probabilité = base + (20 − fiabilité) × parPoint, jamais sous le plancher (une voiture de fiabilité 24 casse
 * encore parfois : audit 1.5, la fiabilité peut dépasser 20 ; H : environ une panne tous les 100 départs).
 */
export const ABANDON_MECANIQUE = { base: 0.025, parPoint: 0.007, plancher: 0.01 };

/** Incident de course : probabilité = base + (20 − régularité) × parPoint, multipliée selon les conditions. */
/** Incidents : probabilité = (base + (20 − régularité) × parPoint) × pluie × (risque d'accident du circuit / référence). */
export const INCIDENT = { base: 0.018, parPoint: 0.003, multiplicateurPluie: 1.8, risqueReference: 3 };

/**
 * D-340 (porteur, 20/12 : « oui sauf certains très réguliers », « oui » au goût du risque, « tout » pour l'IA) — risque d'accident propre
 * au pilote, multiplié au risque de base de `INCIDENT` (même calcul pour la course, la note « casse » affichée et le recrutement de l'IA) :
 * - inexpérience : × (1 + `debutant` × max(0, 1 − Grands Prix de F1 ÷ `gpApprentissage`) × part non exemptée), la part exemptée croissant
 *   de 0 (régularité ≤ `regulariteSansExemption`) à 1 (régularité ≥ `regulariteExempte`) : un débutant très régulier ne casse pas plus ;
 * - goût du risque (trait) : × (1 + `parPointRisque` × (risque − `risqueReference`)), borné à [`risqueMin`, `risqueMax`].
 * Sans unité. PROVISOIRE (D-120) : à mesurer.
 */
export const RISQUE_PILOTE = { debutant: 0.5, gpApprentissage: 66, regulariteSansExemption: 12, regulariteExempte: 17, parPointRisque: 0.02, risqueReference: 12, risqueMin: 0.85, risqueMax: 1.2 };

/**
 * D-340 — note « casse » : lettre selon le risque d'accident d'une course type (sec, circuit moyen, conduite neutre) : A sous `seuils[0]`,
 * B sous `seuils[1]`, etc., E au-delà (probabilités par course). Coût d'une casse : pièces cassées en moyenne (probabilités de `CASSE`) au
 * coût unitaire, en approche `approche` (celle de l'IA). PROVISOIRE (D-120).
 */
export const NOTE_CASSE = { seuils: [0.0285, 0.0345, 0.0435, 0.0525] as readonly number[], approche: 'acceleree' as const };

/**
 * D-340 — l'IA compte les accidents attendus dans le score d'un pilote (porteur : « tout ») :
 * - argent : − `poidsArgent` × (accidents par saison × coût d'une casse) ÷ (5 % du budget de l'écurie), comme le terme du salaire ;
 * - points : − `poidsPoints` × (niveau ÷ 20) × (accidents par saison ÷ Grands Prix de la saison) : part de la saison perdue sur abandon.
 * Sans unité (points de score). PROVISOIRE (D-120).
 */
export const CASSE_RECRUTEMENT = { poidsArgent: 0.4, poidsPoints: 1, /** Grands Prix d'une saison type (calendrier de 20, 11b-D). */ gpSaison: 20 };

/**
 * Résultat inattendu : le vainqueur avait une voiture en retard d'au moins ce pourcentage de temps au tour
 * sur la meilleure voiture du circuit (≈ 2 points d'indice).
 */
export const SEUIL_SURPRISE_PCT = 0.4;
/** Bilan joueur du 29/11 : pas de « surprise » pour une écurie qui a déjà gagné plus de `victoiresEcurieMax` courses cette saison, ni pour
 * le champion du monde en titre (avant : Audy, écurie la plus victorieuse de la saison, « surprenait » encore à Monaco). */
export const SURPRISE = { victoiresEcurieMax: 1 };

/* ===================================================================== Phase 13a — course tour par tour (D-192) */

/**
 * Durée et tours (fiche phase-13a §2) : nombre de tours = `dureeCibleS` / temps au tour de référence du circuit (s), borné à
 * [`toursMin`, `toursMax`] ; `tempsTourDefautS` si le circuit n'a pas de profil de vitesse. Valeurs PROVISOIRES (D-120).
 */
export const COURSE_TOURS = { dureeCibleS: 5000, toursMin: 40, toursMax: 80, tempsTourDefautS: 90 };

/**
 * Composés (fiche §3), en % du temps au tour : `ecart` = retard à neuf sur le tendre ; `usure` = perte par tour de relais ; `vie` = tours
 * avant la falaise ; `falaise` = perte supplémentaire par tour au-delà. L'usure est multipliée par degradationPneus / `degradationReference`.
 * Le composé « pluie » sert sur piste mouillée (pas d'arrêt obligatoire).
 */
// 13a bis (audit du 28/11 : 0 % de stratégies à deux arrêts, 67 % de « moyen → dur ») : usures plus fortes et plus contrastées,
// vies plus courtes, mise en température (`chauffe` : perte des premiers tours d'un train neuf, en % du tour, tour 1, 2, 3).
export const COMPOSES = {
  tendre: { ecart: 0, usure: 0.14, vie: 14, chauffe: [0.35, 0.1] },
  moyen: { ecart: 0.6, usure: 0.08, vie: 24, chauffe: [0.6, 0.2] },
  dur: { ecart: 1.1, usure: 0.045, vie: 36, chauffe: [0.9, 0.35, 0.1] },
  pluie: { ecart: 0, usure: 0.04, vie: 60, chauffe: [0.5, 0.15] },
  /** D-203, lot 10 : intermédiaires (piste humide). */
  intermediaire: { ecart: 0, usure: 0.06, vie: 35, chauffe: [0.4, 0.1] },
} as const;
/**
 * `exposantDegradation` : l'usure suit (dégradation du circuit / référence) ^ exposant (circuits peu et très dégradants plus contrastés) ;
 * `chaleur` : usure × (1 + parDegre × (température de l'air du mois − seuilC)) au-dessus du seuil (°C).
 */
export const PNEUS_COURSE = {
  /** `facteurVieMin` : plancher du facteur d'usure pour allonger la vie d'un pneu (vie ÷ √facteur). */
  falaise: 0.4, degradationReference: 3, exposantDegradation: 1.5, facteurVieMin: 0.3, chaleur: { seuilC: 25, parDegre: 0.015 },
  /** Gestion des pneus : usure × (1 − parPoint × (note − référence)), pour le pilote (compétence /20) et la voiture (caractéristique). */
  parPointPilote: 0.03, referencePilote: 12, parPointVoiture: 0.03, referenceVoiture: 16, facteurMin: 0.6,
};

/**
 * Consignes (fiche §5) : `rythme` = gain (négatif = plus rapide) en % du tour ; `usure` = multiplicateur d'usure des pneus ;
 * `incident` = multiplicateur du risque d'incident ; `conso` = multiplicateur de consommation ; `batterie` = énergie dépensée par tour
 * (unités de la réserve ; négatif = recharge).
 */
export const CONSIGNES = {
  // Banc du 27/11 (tools/banc-consignes.mts, 8 saisons × 2 écuries) : avec les premières valeurs, « pneus conservateurs » gagnait partout
  // (+25 à +30 % de points), puis « conduite agressive » (+5 %) au 2e banc ; 13a bis (pneus plus usants) : revu à nouveau avec le
  // balayage des 30 circuits (aucune consigne gagnante en moyenne ; chacune gagne sur certains circuits).
  // D-263 (04/12, réglage k6, rapport docs/rapports/d263-recalage) : la consigne conservatrice ne doit pas gagner en conditions
  // normales (avant : +28 à +40 % de points toute la course) ; usure rapprochée de 1 et rythme conservateur plus lent. Agressive (réglage k7,
  // 04/12) : usure relevée pour qu'elle ne gagne pas non plus gardée toute la course (elle sert à attaquer quelques tours). PROVISOIRE (D-120).
  conduite: { agressive: { rythme: -0.22, usure: 1.17, incident: 1.5 }, neutre: { rythme: 0, usure: 1, incident: 1 }, conservatrice: { rythme: 0.22, usure: 0.95, incident: 0.7 } },
  // D-360 : `usure` des pneus = valeur sur un circuit de charge moyenne (1) ; elle suit la charge du circuit (`PNEUS_SELON_CIRCUIT`).
  pneus: { agressive: { rythme: -0.27, usure: 1.2 }, neutre: { rythme: 0, usure: 1 }, conservatrice: { rythme: 0.32, usure: 0.91 } },
  // D-267 (fiche docs/systemes/fiche-batterie-carburant.md, 04/12) : effets assez marqués pour se voir (avant : pousser −0,12 %,
  // × 1,04 ; économiser +0,1 %, × 0,97). Pousser toute la course oblige à économiser fort en fin de course : ne doit pas gagner.
  carburant: { agressive: { rythme: -0.4, conso: 1.1 }, neutre: { rythme: 0, conso: 1 }, conservatrice: { rythme: 0.3, conso: 0.92 } },
  batterie: {
    // D-267 : « Récupération légère » (conservatrice) : +0,25 % du tour, recharge deux fois plus vite (avant : +0,03 %, × 1,5).
    agressive: { rythme: -0.1, energie: 1 }, neutre: { rythme: 0, energie: 0 }, conservatrice: { rythme: 0.25, energie: -1 },
    // D-234 (nuit du 30/11, PROVISOIRE) : déploiement continu : rythme gagné à chaque tour tant que la réserve couvre la dépense du tour
    // (énergie, unités de réserve par tour, avant recharge) ; récupération : on lève le pied pour recharger vite (recharge × (1 − énergie)).
    // Calés pour qu'un cycle « vider puis remplir » soit à peu près neutre : l'intérêt est de CHOISIR le moment (attaque, fin de course).
    // 1er banc (nuit du 30/11) : déploiement toute la course gagnant (place moyenne 12,59 contre 12,90 au neutre) : le mode déploiement ne
    // recharge plus (il vide la réserve, puis ne rapporte plus rien) ; rythme −0,15 % sur 2 tours par réserve pleine.
    // D-267 : « Dépense » : −0,5 % du tour (≈ 0,45 s), environ 3 tours d'une réserve pleine (4 unités ÷ 4/3). Récupération forte (IA,
    // non proposée au joueur) : recharge trois fois plus vite, plus chère que la légère (avant : +0,14 %, moins chère que la légère).
    deploiement: { rythme: -0.5, energie: 4 / 3 }, recuperation: { rythme: 0.4, energie: -2 },
  },
} as const;

/**
 * D-234 (nuit du 30/11, PROVISOIRE) — tactiques en piste. `bonus` : ajouté à la probabilité de dépasser (attaque) ou retranché (défense) ;
 * `accrochage` : probabilité d'accrochage après un dépassement raté (attaque) ; `plusRapideSeulement` : n'attaque que s'il est plus rapide
 * sur le tour ; défense : `perteS` (s) perdues par le défenseur à chaque attaque repoussée, `usure` (tours-équivalents d'usure des pneus).
 */
export const TACTIQUES = {
  attaque: { forte: { bonus: 0.06, accrochage: 0.04, plusRapideSeulement: false }, moyenne: { bonus: 0, accrochage: 0, plusRapideSeulement: false }, basse: { bonus: -0.04, accrochage: 0, plusRapideSeulement: true } },
  // 1er banc (nuit du 30/11) : « toujours défendre » coûtait trop (13,67 contre 12,90) et « rythme » rapportait (12,76) : défense moins
  // coûteuse, plus efficace ; se concentrer sur le rythme laisse passer plus facilement.
  defense: { toujours: { bonus: 0.1, perteS: 0.12, usure: 0.12 }, neutre: { bonus: 0, perteS: 0, usure: 0 }, rythme: { bonus: -0.08, perteS: 0, usure: 0 } },
} as const;

/**
 * D-252 (D-236 étape 2, porteur : « version forte ») — duel : une voiture à moins de `ecartS` s de celle de devant pendant `toursMin`
 * tours de suite est en duel. En duel, l'attaque forte ajoute `bonusAttaque` à la probabilité de dépasser (au lieu du bonus de
 * TACTIQUES), la batterie `bonusBatterie` pour `coutBatterie` unités de réserve (au lieu de PISTE.bonusBatterie pour 1 unité), en
 * attaque comme en défense, et la défense « toujours » `bonusDefense`. Mesure sur prototype (docs/rapports/options-course-d236) : un
 * joueur attentif gagne ≈ 0,3 place par course. Valeurs PROVISOIRES (D-120).
 * IA (mêmes règles pour tous) : attaque forte en duel ; batterie réservée aux luttes (voiture devant à moins de `ecartLutteS` s ou
 * derrière à moins de `ecartS` s), rechargée en douceur hors des luttes quand la réserve est sous `reserveRecharge` unités ; défense
 * « toujours » dans la dernière part `partDefense` de la course quand une voiture est à moins de `ecartS` s derrière.
 */
export const DUEL = { ecartS: 1, toursMin: 2, bonusAttaque: 0.25, bonusBatterie: 0.35, coutBatterie: 2, bonusDefense: 0.22, ecartLutteS: 1.5, reserveRecharge: 2, partDefense: 0.3 };

/**
 * D-278 (lot 1) — duel en face-à-face, tour par tour (fiche `docs/systemes/fiche-d278-duels.md`). Valeurs PROVISOIRES (D-120), choisies par
 * délégation (D-276), à caler sur le banc `tools/banc-duels.mts`.
 * - `actif` : 1 = duel en face-à-face ; 0 = ancien tirage avec bonus de duel (banc d'essai).
 * - `avanceNetteS` (s par tour) : au-delà de cette avance sur la voiture devant, pas de duel : tirage simple (voiture nettement plus rapide).
 * - `toursMax` (tours) : au-delà de `DUEL.toursMin` + `toursMax` tours de duel sans résultat, l'attaquant décroche et perd `decrocheS` s.
 * - `face` : effet du plan contre la réponse, en multiples de `bonusGagnant` (positif) ou de `malusPerdant` (négatif), sans unité.
 * - `bonusGagnant`, `malusPerdant`, `parCranPression` : points de probabilité (avant la facilité du circuit).
 * - `pressionMax` (crans) ; `erreurParCran` : chance par cran qu'un défenseur au sang-froid moyen (10/20) fasse une faute qui offre la
 *   place ; `erreurSangFroid` : variation relative par point de sang-froid sous ou au-dessus de 10 ; `perteErreurS` : temps perdu sur la faute.
 * - `bonusToutDonner` (points de probabilité) pour `coutToutDonner` unités de batterie ; `annuleBatterie` : part de ce bonus annulée par
 *   la réponse « batterie en défense » (`coutDefenseBatterie` unités).
 * - `perteCouvrirS`, `perteSortieS` (s) : temps perdu par le défenseur pour cette réponse.
 * - `accrochageFreinageCouvert` : chance d'accrochage en plus quand l'attaque au freinage trouve la porte fermée.
 * - Choix du pilote et du muret (mêmes règles pour le joueur qui délègue et l'IA) : `styleRisque` (variation des poids par point de
 *   « propension au risque » au-dessus de 10, sur 10) ; `partLecture` × réactivité du muret = chance de contrer le dernier choix de
 *   l'adversaire ; `poidsTactique` : multiplicateur des plans favorisés par la tactique d'avant-course.
 */
export const DUEL2 = {
  actif: 1, avanceNetteS: 0.6, toursMax: 5, decrocheS: 0.5,
  /** D-279 (mesure seulement) : une place reprise par la voiture dépassée dans ce nombre de tours compte comme un aller-retour. tours */
  toursReprise: 2,
  /** D-281 (lot 3) : un pilote qui décide seul rejoue son dernier choix de duel avec cette probabilité (habitude) : c'est ce qui rend la
   * lecture de l'adversaire utile (joueur avec le panneau, muret de l'IA). Mêmes règles pour tous. probabilité */
  habitude: 0.6,
  face: {
    freinage: { couvrir: -1, sortie: 1, rythme: 1, batterie: 0.5 },
    croisement: { couvrir: 1, sortie: -1, rythme: 0.5, batterie: 0 },
    tout_donner: { couvrir: 0.4, sortie: 0.4, rythme: 0.4, batterie: 0 },
  },
  // D-281 (lot 3) : 0,2 et 0,2 → 0,8 et 0,4 : avec 0,2, lire l’adversaire ne rapportait rien de mesurable (−0,03 place par course).
  bonusGagnant: 0.8, malusPerdant: 0.4, parCranPression: 0.06, pressionMax: 3,
  erreurParCran: 0.1, erreurSangFroid: 0.05, perteErreurS: 1.0,
  bonusToutDonner: 0.2, coutToutDonner: 2, annuleBatterie: 1, coutDefenseBatterie: 1,
  perteCouvrirS: 0.15, perteSortieS: 0.1, accrochageFreinageCouvert: 0.03,
  styleRisque: 0.5, partLecture: 0.5, poidsTactique: 2,
};

/**
 * D-260 (porteur, 03/12 : « la priorité numéro 1, c'est que le joueur ait une plus-value par rapport à l'IA ») — le muret automatique
 * dépend de la compétence « stratégie » du directeur sportif (s = stratégie − STRATEGE.reference), pour toutes les écuries, y compris
 * celle du joueur quand il laisse faire ; une décision donnée par le joueur lui-même n'est pas concernée.
 *   A2 : chance par tour que le muret remette à jour les consignes de lutte (batterie, attaque, défense) : reactionBase + reactionParPoint ×
 *        s, bornée [reactionMin, reactionMax] (sinon il garde celles du tour précédent : un tour de retard) ; chance de voir l'occasion d'un
 *        arrêt au premier tour d'une neutralisation : neutralisationBase + neutralisationParPoint × s, bornée [neutralisationMin,
 *        neutralisationMax] (sinon l'occasion est manquée).
 *   A3 : l'assistance batterie en duel n'est plus gratuite : tant qu'elle est active et qu'une voiture est à moins de DUEL.ecartS devant
 *        ou derrière, elle consomme `veilleDuel` unités de réserve par tour (en plus du coût de chaque attaque ou défense).
 * Valeurs PROVISOIRES (D-120), objectif : joueur attentif ≥ +10 % de points face à l'automatique (campagne G).
 */
export const MURET = {
  reactionBase: 0.6, reactionParPoint: 0.04, reactionMin: 0.3, reactionMax: 0.95,
  neutralisationBase: 0.7, neutralisationParPoint: 0.04, neutralisationMin: 0.35, neutralisationMax: 0.95,
  veilleDuel: 0.3,
};

/**
 * Carburant et batterie (fiche §4) : marge de carburant (part de la course) ; perte par tour de carburant manquant (économie forcée,
 * % du tour · tour) ; réserve de batterie (unités). D-289 : la perte de la « recharge forcée » (`rechargeForcee`) n'était lue que par l'ancien modèle, retirée.
 */
export const RESSOURCES = { margeCarburant: 0.01, economieParTourManquant: 5, reserveBatterie: 4, /** D-203 : part finale de la course où se paie l'économie de carburant */ partFinEconomie: 1 / 3,
  /**
   * D-267 — dette d'énergie : l'énergie vidée par la « Dépense » doit être reprise à la piste. Chaque unité rechargée pour rembourser
   * cette dette coûte `coutDettePct` % du tour, quel que soit le mode (en récupération légère, en plus de son propre rythme).
   * Calage : vider une réserve pleine (3 tours à −0,5 % = −1,5 %) puis la remplir en Normal coûte 4 × 0,35 = +1,4 % : un cycle est à
   * peu près neutre, l'intérêt est de choisir OÙ placer les tours rapides. La remplir vite en récupération légère (4 tours à
   * 0,25 + 0,35 = +2,4 %) coûte plus : c'est le prix d'avoir la batterie pleine plus tôt (avant une attaque, une fin de course).
   * Sans cette dette, la recharge normale était gratuite et « Dépense, puis Normal ou récupération, et on recommence » gagnait à coup sûr
   * (≈ 1 à 4 s par course sans rien décider). PROVISOIRE (D-120).
   */
  coutDettePct: 0.35,
};

/**
 * D-267 (porteur, 04/12 : « automatique, comme le DRS, avec l'effet train ») — mode dépassement : une voiture à moins de `seuilS` s de
 * celle de devant au passage de la ligne l'a pour le tour suivant. Il ajoute `bonus` à la probabilité de dépasser (remplace l'ancien bonus
 * d'aspiration, +0,1) et coûte `cout` unité de batterie à chaque tentative ; batterie trop basse : bonus × `partVide`. Train : la voiture
 * attaquée qui a elle-même le mode (à moins de `seuilS` s de la voiture devant elle) s'en sert pour se défendre ; son bonus annule celui de
 * l'attaquant (sans pouvoir descendre sous zéro), et lui coûte aussi `cout`. Mêmes règles pour tous. PROVISOIRE (D-120).
 */
export const MODE_DEPASSEMENT = { seuilS: 1, bonus: 0.15, cout: 1, partVide: 0.5 };
/**
 * 13a bis — charge de carburant au départ (décision de préparation, fiche d'intention §10) : part de la charge « neutre » en plus ou en moins
 * (`charge`), masse de la charge neutre (`masseNeutreKg`, kg : la masse moyenne en course est déjà dans les sensibilités de course) ; une
 * voiture plus légère gagne selon la sensibilité du circuit à la masse. Pas de panne sèche (D-267, porteur 04/12 : « pas de panne ») : la
 * voiture qui a trop poussé lève le pied ; le seuil `panneSeuil` de l'ancien modèle est retiré avec lui (D-289).
 */
export const CARBURANT = { charge: { reduite: -0.05, neutre: 0, reserve: 0.03 }, masseNeutreKg: 100 };

/**
 * Arrêts (fiche §6) : perte dans la voie des stands (s) ; immobilisation = `immobilisationMinS` + (100 − rapidité) × `parPointRapidite`
 * + fatigue × `parPointFatigue` (s, équipe des stands de la phase 8d, échelles 0–100) ; erreur avec la probabilité
 * (100 − précision) × `erreurParPoint`, qui coûte `perteErreurS` ; équipe absente : `defaut`. Stratégie : au plus `arretsMax` arrêts ;
 * l'ingénieur estime l'usure avec une erreur relative d'écart type `erreurEstimation`.
 * Phase 13b : quand le circuit a sa fiche (course-circuits.csv), la perte de la voie = perte calculée de la fiche (même distance, vitesses
 * du tracé) + `perteEntreeSortieS` (s : freinage d'entrée et relance de sortie, que le calcul de la fiche ne compte pas ; 6 s ramène la
 * moyenne des 30 circuits à ≈ 20,7 s, proche des `perteVoieS` = 21 s utilisés jusque-là, en gardant les écarts entre circuits).
 */
export const ARRETS = { perteVoieS: 21, perteEntreeSortieS: 6, immobilisationMinS: 2, parPointRapidite: 0.015, parPointFatigue: 0.005, erreurParPoint: 0.002, perteErreurS: 4, defaut: 70, arretsMax: 3, erreurEstimation: 0.1, /** plancher du facteur d'usure estimé (× vraie usure) */ estimationMin: 0.5, /** D-208, audit externe : longueur minimale d'un relais (tours), partout (stratégie de départ, recalcul en course, propositions, validation du joueur) */ relaisMin: 5, /** pas de la recherche des stratégies à 2 arrêts (tours ; coût de calcul) */ pasRecherche: 2, /** D-211 : double arrêt d'une écurie au même tour : la seconde voiture attend l'immobilisation de la première, plus cette marge (s) pour dégager le stand */ margeDoubleArretS: 1.5 };

/* ===================================================================== Phase 13b — la piste (D-194, D-195) */

/**
 * Qualifications Q1/Q2/Q3 (porteur : « vrai format ») : `q3` voitures en Q3, les autres éliminées à parts égales en Q1 et Q2 ;
 * `tentatives` tours lancés par séance ; aléa de tour `sigma` (% du tour) ; erreur de probabilité erreurBase + (20 − régularité) × erreurParPoint,
 * qui coûte `perteErreur` (%) ; la piste gagne `evolutionPiste` (%) à chaque séance. `partFormeWeekend` (sans unité) : part de l'aléa
 * du week-end de la course (réglages trouvés ou non, sensations ; ALEA_SIGMA) qui compte aussi en qualification — sans elle, le favori
 * prenait la pole même les jours sans, puis la gardait (mesure du 28/11 : 30 poles sur 60 pour le même pilote). `aleaQualifPct` (% du tour) :
 * part propre à la qualification (tour lancé réussi ou non), indépendante de la course. 13c-1 : avec 1 et 0, la pole gagnait 71 % des
 * courses ; avec 0,6 et 0,2 : 51 % (F1 réelle : environ 40 à 50 %), victoires du meilleur pilote inchangées. Valeurs PROVISOIRES (D-120).
 */
export const QUALIFS = { partFormeWeekend: 0.6, aleaQualifPct: 0.2, q3: 10, tentatives: 2, sigma: 0.12, erreurBase: 0.02, erreurParPoint: 0.004, perteErreur: 1.5, evolutionPiste: 0.05 };

/**
 * D-209 — qualifications avec chronomètre (fiche docs/systemes/fiche-qualifications-jouables.md). Durées des séances `dureesMin` (min) et
 * pauses entre elles `pausesMin` ; pas du chronomètre `pasS` (s, affichage et ordres). Une sortie = tour de sortie (temps du tour ×
 * `facteurSortie`), 1 ou 2 tours lancés (le second plus lent : usure du train, D-213), tour de rentrée (× `facteurRentree`) ; au plus
 * `sortiesMax` sorties par séance, `garageMinS` s au garage entre deux sorties. Piste qui s'améliore de `evolutionParMinute` % par minute
 * * depuis le début de Q1 (≈ 0,3 % sur une Q1, ≈ 1 % de Q1 à Q3, ordre de grandeur réel). Trafic : voir D-225 plus bas (gêne par la proximité en piste),
 * perte entre `perteTraficMin` et `perteTraficMax` % du tour. Drapeau rouge : probabilité `rougeParSeance` ×
 * risque du circuit / `risqueReference`, à un moment entre `rougeEntre` de la séance ; les tours en cours sont perdus, la sortie interrompue
 * est rendue ; reprise `repriseS` s plus tard (chronomètre arrêté). Météo à part de la course (veille, même climat du mois) : départ sous la
 * pluie avec la probabilité du mois × `partPluieDebut`, averse en cours avec × `partAverse` ; humidité qui monte et sèche comme en course,
 * ramenée à la minute. Le stratège (IA et joueur sans plan) : sorties à `planSorties` de la séance, la dernière sur train neuf avec
 * `toursDerniereSortie` tours lancés (D-213 : trains comptés ; avec trois sorties à 1 tour, « deux tours lancés » le battait de 1,9 place) ; une seule à `planUneSeule` en Q1 si la
 * voiture est nettement au-dessus de la limite (marge de `margeUneSortie` places) ; sortie avancée si son radar annonce la pluie dans
 * `horizonRadarMin` minutes. Valeurs PROVISOIRES (D-120).
 */
/**
 * D-213 — trains de pneus du week-end, par pilote : `dotation` (secs, intermédiaires, pluie). Circuit très dur pour les pneus (dégradation ≥
 * `degradationForte`) : un dur de plus et un tendre de moins ; très doux (≤ `degradationFaible`) : l'inverse. Chaque séance d'essais libres
 * use un train selon son programme (`essais` : composé et usure en tours-équivalents) ; une sortie de qualification use un train de
 * (tour de sortie + tours lancés + tour de rentrée) × `usureParTourQualif`. Un train usé repart avec son usure (même unité que la course).
 * En course, les intermédiaires et les pluie sont toujours en nombre suffisant (porteur, 29/11). Valeurs PROVISOIRES (D-120).
 */
export const TRAINS = {
  dotation: { tendre: 8, moyen: 3, dur: 2, intermediaire: 4, pluie: 3 } as Record<string, number>,
  degradationForte: 4, degradationFaible: 2,
  essais: {
    reglages: { compose: 'moyen', usure: 4 }, longsRelais: { compose: 'dur', usure: 8 }, simulationQualif: { compose: 'tendre', usure: 2 },
    apprentissage: { compose: 'dur', usure: 4 }, essaiPiece: { compose: 'moyen', usure: 3 }, jeunePilote: { compose: 'dur', usure: 4 },
  } as Record<string, { compose: string; usure: number }>,
  usureParTourQualif: 1,
};

/**
 * D-213 — stratégies variées : le stratège choisit parmi les stratégies estimées à moins de `toleranceS` s de la meilleure ; préférence
 * (s retirées au coût estimé) : `parArretOffensif` × philosophie par arrêt en plus (offensive > 0 : plus d'arrêts ; prudente < 0 : moins),
 * `tendreDepartOffensif` × philosophie pour un départ en tendres, `departDurFondGrille` pour un départ en durs à partir de la place
 * `fondGrille`, erreur du stratège
 * d'écart type `bruitParCompetence` × son erreur habituelle (s). Philosophie de l'écurie : base stable (écart type `philosophieSigma`), dérive
 * d'une saison à l'autre (`deriveSaison`), et objectif au championnat (seconde moitié de saison) : place à prendre (écart à la place devant ≤
 * `ecartPointsObjectif` points) → +`objectifAttaque` ; place à défendre (poursuivant à ≤ `ecartPointsObjectif` points, place devant hors de
 * portée) → −`objectifDefense` ; style du stratège : offensif +`philosophieStyle`, prudent −`philosophieStyle`. Valeurs PROVISOIRES (D-120).
 */
/**
 * D-285 (porteur, 07/12 : « oui ok, un peu au départ le tendre ») : envol selon le pneu monté au départ, en s ajoutées à l'écart de
 * départ (une place de grille = `PISTE.ecartGrilleS`). Le tendre accroche mieux à l'envol, le dur, froid et plein d'essence, moins bien.
 * Connu du stratège (coût estimé des stratégies) et affiché sur les cartes du joueur. Objectifs : moyen en tête des pneus de départ,
 * dur ≤ 30 %, tendre 10–30 % (courses sèches). PROVISOIRE (D-120). */
export const ENVOL: Readonly<Record<string, number>> = { tendre: -0.1, moyen: 0, dur: 0.35 };

export const STRATEGIES_VARIEES = {
  toleranceS: 1, parArretOffensif: 4, tendreDepartOffensif: 3, departDurFondGrille: 4, fondGrille: 15,
  /** D-283 (porteur, 07/12 : « oui ») : coût de la place perdue en piste à chaque arrêt, ajouté au coût estimé de la stratégie : on ressort
   * derrière des voitures plus lentes, d'autant plus coûteuses qu'on double mal. coutPlaceParArretS × (1 − facilité du circuit), s par arrêt.
   * Remplace `parArretDepassementDur` (3 s par arrêt en plus, seulement si la facilité était < 0,3) : sans lui, le stratège choisissait
   * trop souvent deux arrêts là où l'on double mal (Albert Park, Singapour, Spielberg, Yas Marinna). PROVISOIRE (D-120). */
  coutPlaceParArretS: 8,
  /** D-284 (porteur, 07/12 : « oui go ») : un premier relais court fait ressortir dans le trafic des voitures qui ne se sont pas encore
   * arrêtées ; s'arrêter tard laisse rouler en air libre. Pénalité ajoutée au coût estimé : premierRelaisCourtS × (1 − facilité du circuit)
   * × max(0, 1 − premier relais ÷ (partPremierRelais × tours)). s ; part de la course. Avant : à Singapour, partir en tendres et s'arrêter
   * tôt coûtait environ 1,8 place contre un départ en durs et un arrêt tard, que le stratège voyait à égalité. Calage : 4 s plutôt que 8 s,
   * car à 8 s toute la grille partait sur le même pneu dans 17 courses sèches sur 48 (2 à 4 s, 0 avant). PROVISOIRE (D-120). */
  premierRelaisCourtS: 4, partPremierRelais: 0.5,
  /** D-285 : le stratège compte les places perdues ou gagnées à l'envol (envol ÷ `PISTE.ecartGrilleS`) comme des places perdues à
   * un arrêt (`coutPlaceParArretS` × (1 − facilité)), multipliées par ce facteur (sans unité ; 0 = seulement le temps de l'envol). PROVISOIRE (D-120). */
  envolPlaceFacteur: 0.25,
  bruitParCompetence: 0.5, philosophieSigma: 0.6, deriveSaison: 0.3, ecartPointsObjectif: 15, objectifAttaque: 0.5, objectifDefense: 0.5, philosophieStyle: 0.5,
  /** D-213 bis (plan par écurie) : la seconde voiture quitte la base de l'écurie si elle lui coûte plus que ceci de plus que sa meilleure (s) */ separationS: 6,
};

export const QUALIF_CHRONO = {
  dureesMin: [18, 15, 12] as const, pausesMin: [7, 8] as const, pasS: 10,
  facteurSortie: 1.3, facteurRentree: 1.2, sortiesMax: 3, garageMinS: 60,
  evolutionParMinute: 0.015, perteTraficMin: 0.2, perteTraficMax: 1,
  /**
   * D-225 (porteur, 30/11 : « choisir le moment où partir comme en vrai, pour être le moins gêné possible, en tenant compte de la piste
   * qui s'améliore ») — gêne par la PROXIMITÉ en piste, et non plus par le nombre de voitures en piste (avant : `traficBase` 0,06 par
   * voiture, plafond 0,45). Un tour lancé est suivi en `echantillons` points ; une voiture juste devant (à moins de `proximite` tour)
   * gêne : lente (tour de sortie ou de rentrée) avec la probabilité `geneLente` (perte entre `perteTraficMin` et `perteTraficMax` %),
   * rapide (tour lancé) avec `geneRapide` (perte jusqu'à `perteRapideMax` %, air perturbé). Le stratège estime la gêne de chaque moment
   * possible face aux sorties déjà annoncées des autres, avec une erreur `erreurAffluence` (% du tour, écart type). Valeurs PROVISOIRES (D-120).
   */
  proximite: 0.02, echantillons: 12, geneLente: 0.75, geneRapide: 0.25, perteRapideMax: 0.3,
  rougeParSeance: 0.05, risqueReference: 3, rougeEntre: [0.1, 0.9] as const, repriseS: 300,
  partPluieDebut: 0.5, partAverse: 0.5, averseDureeMin: [10, 40] as const,
  planSorties: [0.3, 0.75] as const, toursDerniereSortie: 2 as const, planUneSeule: 0.72, margeUneSortie: 3, horizonRadarMin: 10,
  /** D-367 (porteur, 26/12 : « go radar des qualifs ») : erreur du radar des qualifications sur le MOMENT de la pluie (minutes à
   * `horizonRadarMin`, × erreur du stratège) ; l'intensité garde l'erreur relative `METEO_PISTE.sigmaBase`. Avant : erreur ajoutée à
   * l'humidité (environ une fausse alerte de pluie sur 9 par pilote et par séance sèche). PROVISOIRE (D-120). */
  radarDecalageMin: 4,
  /**
   * D-225 (A) : le stratège décale chaque sortie de son plan parmi `decalages` (part de la séance) pour éviter les voitures déjà
   * annoncées en piste (voir la gêne par proximité ci-dessus). (B) : un tour lancé gêné
   * (trafic ou erreur), le dernier d'une sortie, est refait aussitôt s'il reste le temps de le boucler avant le damier (au plus
   * `toursRefaitsMax` par sortie). Valeurs PROVISOIRES (D-120).
   */
  decalages: [-0.12, -0.06, 0, 0.06, 0.1] as const, erreurAffluence: 0.15, toursRefaitsMax: 1,
};

/**
 * D-250 (porteur, 02/12) — informations de trafic données au joueur en qualifications (affichage seulement, aucune règle de jeu) :
 * affluence prévue par tranche de `pasAffluenceS` s ; sorties des autres annoncées dans les `horizonAnnonceMin` minutes (voitures prêtes
 * au garage) ; gêne estimée (% du tour) dite « faible » en dessous de `seuilFaiblePct`, « forte » à partir de `seuilFortePct`. Une voiture
 * lente juste devant coûte en moyenne 0,75 × 0,6 = 0,45 % ; une voiture rapide 0,25 × 0,15 ≈ 0,04 % (QUALIF_CHRONO).
 */
export const AFFICHAGE_TRAFIC = { pasAffluenceS: 30, horizonAnnonceMin: 3, seuilFaiblePct: 0.1, seuilFortePct: 0.3 };

/**
 * Course sur la piste (fiche 13b §3 à §6). Départ : `ecartGrilleS` s par place de grille, ± departParPoint s par point de la compétence
 * « départs » autour de `departReference`, aléa `departSigmaS` (s). Tour : aléa `aleaTourPct` (%) ; air perturbé à moins de `seuilAirS` s :
 * perte `airPerturbeS` × virages rapides du circuit / 3 (s). Dépassement : probabilité = facilité du circuit × (probaBase + probaParSeconde ×
 * avance du tour en s) + parPointCompetence × (dépassement − défense) + mode dépassement (MODE_DEPASSEMENT, D-267 ; avant : aspiration) + batterie (attaque, ou défense en sens inverse) + conduite
 * agressive, bornée à `probaMax` ; tentative ratée en conduite agressive : accrochage avec la probabilité `accrochage`, `perteAccrochageS` s.
 * Écart minimal entre deux voitures `ecartMinS` (s). Batterie : une unité par attaque ou défense, recharge `rechargeParTour` unité par tour.
 * Facilité du circuit (multiplie toute la probabilité de dépassement, sans unité) : `faciliteParDifficulte[d − 1]` où d est la difficulté de
 * dépassement de la fiche du circuit (1 facile → 5 très difficile, data/grille-2026/course-circuits.csv ; avant D-203 : 1 ; 0,75 ; 0,5 ;
 * 0,3 ; 0,12) ; à défaut de fiche :
 * facileBase + facileParPoint × (lignes droites − 1).
 */
/**
 * D-240 (porteur, 01/12 : « lors de l'arrêt au stand on doit pouvoir changer l'aileron avant, contre plus de temps d'arrêt ») —
 * dégâts en course : un accrochage (tentative de dépassement ratée et agressive) abîme l'aileron avant de l'attaquant avec la probabilité
 * `aileronSurAccrochage` ; aileron abîmé = `perteAileronPct` % du tour jusqu'à son changement ; changer le nez pendant un arrêt ajoute
 * `changementAileronS` s (ordre de grandeur réel : 8 à 12 s) et consomme un exemplaire de réserve (sans réserve, impossible). L'aileron
 * arrière ne se change pas en course (en vrai : plusieurs minutes au garage). PROVISOIRE (D-120).
 */
export const DEGATS = { aileronSurAccrochage: 0.35, perteAileronPct: 0.5, changementAileronS: 9,
  /** Probabilité d'un contact à chaque tentative de dépassement ratée, pour tous (en plus de la conduite agressive et de l'attaque forte). */
  accrochageBase: 0.02 };

export const PISTE = {
  ecartGrilleS: 0.25, departParPoint: 0.05, departReference: 12, departSigmaS: 0.35,
  // D-203, lot 3 : air perturbé 0,25 → 0,4 s ; probaBase 0,05 → 0,02 (une petite avance de rythme ne suffit plus à doubler) ;
  // facilités resserrées (la position en piste vaut plus sur les circuits difficiles ; Monza reste facile).
  aleaTourPct: 0.08, seuilAirS: 1, airPerturbeS: 0.4, ecartMinS: 0.3,
  probaBase: 0.02, probaParSeconde: 0.5, parPointCompetence: 0.02, bonusBatterie: 0.12, bonusAgressif: 0.08, probaMax: 0.85,
  accrochage: 0.03, perteAccrochageS: 3, rechargeParTour: 0.5, facileBase: 0.15, facileParPoint: 0.2,
  faciliteParDifficulte: [0.9, 0.55, 0.33, 0.18, 0.07] as readonly number[],
  tenterCollee: 1,
};

/**
 * Phase 13b+ — essais libres (fiche docs/systemes/phase-13b-plus-essais-libres.md). `seances` séances par Grand Prix. Effets PAR SÉANCE :
 * - réglages : erreur de réglage du week-end |N(0 ; reglageSigmaPct)| (% du tour) × `parSeanceReglages`, × (1 − `retourParPoint` ×
 *   (retour technique − `retourReference`)), facteur borné à [`retourMin`, `retourMax`] ;
 * - longs relais : erreur d'estimation de l'usure × `parSeanceRelais` ;
 * - simulation de qualification : probabilité d'erreur en qualification × `parSeanceSimulation`, + `bonusSimulationPct` (% du tour) ;
 * - apprentissage du circuit : handicap « circuit découvert » × `parSeanceApprentissage` ;
 * - essai d'une pièce : probabilité `probaPiece` de trouver une pièce montée fragile (12b), alors renforcée ;
 * - jeune pilote (EL1 seulement) : le jeune apprend le circuit (+`visiteJeune` visite), le titulaire perd la séance.
 * Plan par défaut : pilote avec moins de `visitesConnu` visites du circuit → apprentissage ; panne au dernier Grand Prix → essai d'une pièce.
 * Valeurs PROVISOIRES (D-120).
 */
export const ESSAIS = {
  seances: 3,
  reglageSigmaPct: 0.2, parSeanceReglages: 0.65, retourParPoint: 0.02, retourReference: 12, retourMin: 0.7, retourMax: 1.3,
  parSeanceRelais: 0.7, parSeanceSimulation: 0.7, bonusSimulationPct: 0.02, parSeanceApprentissage: 0.6,
  probaPiece: 0.25, visiteJeune: 0.5, visitesConnu: 2,
};

/**
 * Phase 13c-1 — neutralisations et erreurs graduées (fiche docs/systemes/phase-13c-aleas-de-course.md). Probabilités sans unité.
 * Abandon sur accident : voiture de sécurité avec scAccidentBase + scAccidentParRisque × (risque − 1), dont `rougeParmiSc` deviennent un
 * drapeau rouge si risque ≥ `rougeRisqueMin` ; sinon VSC avec `vscAccident`. Panne : VSC `vscPanne`, voiture de sécurité `scPanne`.
 * Débris : voiture de sécurité `scDebris` par course. Durées (tours) : [min, max]. Rythme : tour × `facteur`. Voiture de sécurité :
 * écarts ramenés vers `ecartS` (s), à `resserrement` de l'écart restant par tour ; drapeau rouge : regroupement complet et changement de
 * pneus gratuit. Arrêt sous neutralisation : perte de la voie × `facteurStand` ; une voiture s'arrête si elle a fait au moins
 * `partRelaisArret` de son relais prévu. Nuit du 03/12 (bug) : le regroupement ne rend pas les tours de retard : une voiture doublée en
 * garde `toursRendus` de moins sous voiture de sécurité (elle se dédouble, comme en F1 depuis 2021 : un tour au plus), aucun sous
 * drapeau rouge (avant : 2 tours et demi de retard effacés d'un coup, d'où des slicks gardés sous la pluie récompensés). Petite erreur par tour : erreurBase + erreurParPoint × (20 − régularité), × consigne de
 * conduite, × `erreurPluie`, × risque / `risqueReference` ; coût uniforme entre erreurPerteMinS et erreurPerteMaxS (s).
 */
export const NEUTRALISATIONS = {
  scAccidentBase: 0.25, scAccidentParRisque: 0.12, rougeParmiSc: 0.12, rougeRisqueMin: 4, vscAccident: 0.6,
  vscPanne: 0.35, scPanne: 0.1, scDebris: 0.08,
  sc: { tours: [3, 5] as const, facteur: 1.35, ecartS: 0.8, resserrement: 0.4, facteurStand: 0.45, toursRendus: 1 },
  vsc: { tours: [1, 3] as const, facteur: 1.3, facteurStand: 0.6 },
  rouge: { tours: [2, 2] as const, facteur: 1.35, toursRendus: 0 },
  partRelaisArret: 0.6,
  // D-203 : sous neutralisation, le stratège évalue l'arrêt dès `partRelaisMinEvaluation` du relais ; seuil abaissé de
  // `bonusEvaluationNeutralisation` (places) : un arrêt à moitié prix est souvent bon, mais pas toujours.
  partRelaisMinEvaluation: 0.35, bonusEvaluationNeutralisation: 0.3,
  erreurBase: 0.002, erreurParPoint: 0.0004, erreurPluie: 2, risqueReference: 3, erreurPerteMinS: 1, erreurPerteMaxS: 3,
};

/**
 * Phase 13c-2 — météo qui change pendant la course (fiche phase-13c-aleas-de-course.md §2). Probabilités sans unité, parts de la course,
 * tours, % du tour. Départ sous la pluie : probabilité du mois × `partDepart` ; la piste sèche avec `secheEnCours`, entre `secheEntre`
 * de la course. Départ au sec : la pluie arrive avec la probabilité du mois × `partArrivee`, entre `arriveeEntre`, pour `dureeTours`.
 * Tour mouillé : +`lentPluiePct` × humidité pour tous (les pénalités des pneus selon l'humidité sont dans METEO_PISTE).
 * Délai avant de changer de pneus : delaiBase − delaiParPoint × (intelligence de course − 10) + aléa (écart type delaiSigma), borné à
 * [0, delaiMax] tours.
 */
export const METEO = {
  partDepart: 0.65, secheEnCours: 0.35, secheEntre: [0.25, 0.8] as const, partArrivee: 0.5, arriveeEntre: [0.2, 0.85] as const, dureeTours: [8, 30] as const,
  lentPluiePct: 8,
  delaiBase: 2, delaiParPoint: 0.25, delaiSigma: 1, delaiMax: 4,
};

/**
 * Phase 13c-3 — chaleur, fatigue, sang-froid (fiche phase-13c-aleas-de-course.md §3). Pannes × 1 + `pannesParDegre` × (T − `seuilC`)
 * au-delà de `seuilC` (°C). Fatigue (% du tour) : `fatigueParPoint` × (exigence physique − `exigenceNeutre`) × avancement après
 * `debutFatigue` (part de la course), × (1 − `conditionParPoint` × (condition − `conditionReference`)) borné à [`conditionMin`,
 * `conditionMax`] ; petites erreurs × (1 + `erreurFatigue` × part de la fatigue maximale). Sang-froid : dans la dernière part
 * `finPression` de la course, sur le podium avec une voiture à moins de `ecartPressionS` derrière : erreurs × max(`pressionMin`,
 * 1 + `pressionParPoint` × (`sangFroidReference` − sang-froid)).
 */
export const HUMAIN_COURSE = {
  pannesParDegre: 0.03, seuilC: 28,
  fatigueParPoint: 0.02, exigenceNeutre: 2, /** exigence physique la plus haute d'un circuit (échelle 1–5) */ exigenceMax: 5, debutFatigue: 0.5, conditionParPoint: 0.07, conditionReference: 12, conditionMin: 0.3, conditionMax: 1.5, erreurFatigue: 2,
  /** D-203, lot 6 : fatigue selon la conduite du tour. */
  fatigueConsigne: { agressive: 1.3, neutre: 1, conservatrice: 0.85 } as Record<string, number>,
  finPression: 0.15, ecartPressionS: 1, pressionParPoint: 0.1, sangFroidReference: 12, pressionMin: 0.5, podium: 3,
};

/**
 * Phase 13d — décisions du stratège en course (fiche docs/systemes/phase-13d-decisions-en-course.md). Par style : undercut (écart max
 * `ecartUndercutS` s, part du relais faite `partUndercut`), couverture (écart avant l'arrêt de l'autre `ecartCouvertureS` s, part
 * `partCouverture`), arrêt sous neutralisation (`partRelaisSc`), délai météo ajouté (`meteoDelai`, tours).
 */
export const STYLES_STRATEGIE = {
  prudent: { undercut: false, ecartUndercutS: 0, partUndercut: 1, couvrir: true, ecartCouvertureS: 3, partCouverture: 0.6, partRelaisSc: 0.65, meteoDelai: 1 },
  equilibre: { undercut: true, ecartUndercutS: 1.8, partUndercut: 0.85, couvrir: true, ecartCouvertureS: 2.5, partCouverture: 0.65, partRelaisSc: 0.6, meteoDelai: 0 },
  offensif: { undercut: true, ecartUndercutS: 2.5, partUndercut: 0.8, couvrir: false, ecartCouvertureS: 0, partCouverture: 1, partRelaisSc: 0.55, meteoDelai: -1 },
};
/** Undercut seulement si le pilote est bloqué : au moins `toursBloque` tours de suite à moins de `ecartBloqueS` s de la voiture devant. */
export const UNDERCUT = { toursBloque: 3, ecartBloqueS: 1.5 };

/**
 * D-208 — consigne d'équipe « prioriser un pilote ». Le coéquipier n'attaque pas le prioritaire ; il lui cède sa place s'il est juste
 * devant (à moins de `ecartCederS` s au tour précédent) et plus lent sur le tour, en perdant `perteCederS` s ; il s'arrête un tour après
 * lui si les deux devaient s'arrêter au même tour. Désobéissance (une fois par situation et par course, puis il ignore la consigne jusqu'à
 * l'arrivée) : probabilité `desobeissanceBase` + par point au-dessus de 10 d'ambition et de tempérament, − par point de loyauté et de
 * professionnalisme, − `parConfiance` × confiance envers le directeur (−1 à 1), × `enjeuPodium` si la place cédée est sur le podium et
 * `enjeuVictoire` si c'est la victoire ; bornée à [0, `max`]. IA : à partir de `partSaisonIA` de la saison, priorité au pilote qui a au
 * moins `ecartPointsIA` points d'avance sur son coéquipier, seuil × (1 + `loyauteDirecteurIA` × (loyauté du directeur − 10)) (un
 * directeur attaché à l'équité attend plus). Valeurs PROVISOIRES (D-120).
 */
export const CONSIGNE_EQUIPE = {
  ecartCederS: 1, perteCederS: 0.4,
  desobeissanceBase: 0.04, parPointAmbition: 0.008, parPointTemperament: 0.006, parPointLoyaute: 0.008, parPointProfessionnalisme: 0.005,
  parConfiance: 0.05, enjeuPodium: 2, enjeuVictoire: 3, max: 0.5,
  partSaisonIA: 0.5, ecartPointsIA: 25, loyauteDirecteurIA: 0.05,
};
/**
 * Qualité du stratège (compétence « stratégie » du directeur sportif, 0–20) : chance par tour de voir une occasion = lectureBase +
 * lectureParPoint × (stratégie − reference), bornée [lectureMin, lectureMax] ; erreur d'estimation de l'usure × (1 − estimationParPoint ×
 * (stratégie − reference)), bornée [estimationMin, estimationMax] ; délai météo − meteoParPoint × (stratégie − reference) tours. Style de
 * l'IA selon la propension au risque du directeur sportif : ≥ `offensifRisque` offensif, ≤ `prudentRisque` prudent.
 */
/**
 * D-262 — muret de l'IA qui s'adapte au classement constructeurs (porteur : « pas une écurie agressive pendant 100 ans »). Avant chaque
 * course, pour chaque écurie (hors style fixé par le joueur) :
 *   G (à gagner) = 1 − écart à la place du dessus / (courses restantes × `ecartParCourse`), borné [0, 1] (0 pour le leader) ;
 *   P (à perdre) = 1 − écart à la place du dessous / (courses restantes × `ecartParCourse`), borné [0, 1] (0 pour le dernier) ;
 *   risque = `poidsGagner` × G − `poidsPerdre` × P + `sansPoints` (si l'écurie n'a encore aucun point : rien à protéger)
 *            + `traitParPoint` × (trait « risque » du directeur sportif − 10).
 * Style : offensif si risque ≥ `seuilOffensif`, prudent si risque ≤ `seuilPrudent`, équilibré sinon.
 * Pression : une écurie dans les `rangsTitre` premiers voit sa réactivité et sa lecture des neutralisations multipliées par
 * 1 − `pression` × max(G, P) × part de la saison écoulée (les gros commettent plus d'erreurs quand l'enjeu monte).
 * Unités : points de championnat (écart), sans unité ailleurs. Valeurs PROVISOIRES, à tester (porteur : « faut tester déjà »).
 * Paramètre de laboratoire `muret.dynamique` (1 par défaut ; 0 = style fixé par la personnalité, comme avant).
 */
export const MURET_DYNAMIQUE = { ecartParCourse: 10, poidsGagner: 1, poidsPerdre: 1, sansPoints: 0.5, traitParPoint: 0.02, seuilOffensif: 0.35, seuilPrudent: -0.35, rangsTitre: 2, pression: 0.3 };

export const STRATEGE = {
  reference: 12, lectureBase: 0.35, lectureParPoint: 0.04, lectureMin: 0.1, lectureMax: 0.8,
  estimationParPoint: 0.03, estimationMin: 0.5, estimationMax: 1.5, meteoParPoint: 0.1, offensifRisque: 13, prudentRisque: 8, defaut: 10,
};

/**
 * D-203, lot 2 — vie des pneus en fourchette (porteur : « selon la température, la chauffe, on attaque ou pas, on suit une voiture de
 * près ou pas »). Chaque train a une vie réelle cachée = vie nominale × (1 + aléa d'écart type `aleaVie`), au moins `vieMin` × la
 * nominale ; l'équipe n'en connaît que la nominale (estimation). L'usure s'accumule tour par tour en « tours équivalents » : 1 par tour,
 * + `suiviUsure` dans l'air perturbé d'une autre voiture (pneus qui surchauffent), `neutralisationUsure` par tour neutralisé ; l'attaque
 * passe par le facteur d'usure des consignes (13a). Mise en température × (1 + `chauffeParDegre` × (`temperatureReference` − T)), bornée
 * à [`chauffeMin`, `chauffeMax`] (T : température de l'air du mois, °C). Valeurs PROVISOIRES (D-120).
 */
export const PNEUS_VARIABLES = { aleaVie: 0.1, vieMin: 0.7, suiviUsure: 0.35, neutralisationUsure: 0.4, chauffeParDegre: 0.03, temperatureReference: 25, chauffeMin: 0.6, chauffeMax: 1.8, /** jauge d'usure affichée au joueur bornée à cette valeur (1 = début de la falaise) */ usureAfficheeMax: 1.5 };

/**
 * D-203, lots 7 et 8 — le stratège évalue une décision en projetant la course avec et sans elle, sans rien savoir de l'avenir (pas de
 * panne ni de neutralisation future, météo connue jusqu'au tour en cours, vie nominale des pneus). Son estimation (en places) reçoit une
 * erreur d'écart type `bruitBase` × (1 − `bruitParPoint` × (stratégie − 12)), bornée à [`bruitMin`, `bruitMax`] : même le meilleur se
 * trompe. Il agit si l'estimation dépasse le seuil de son style (`seuils`), abaissé de `risqueHorsPoints` hors des points (il tente
 * davantage) et relevé de `prudencePodium` sur le podium (il protège). Les propositions au joueur suivent la même règle, avec le style de
 * son écurie (audit externe, I4), et affichent l'estimation.
 */
export const EVALUATION = {
  bruitBase: 0.9, bruitParPoint: 0.04, bruitMin: 0.3, bruitMax: 1.6,
  seuils: { prudent: 0.8, equilibre: 0.5, offensif: 0.2 } as Record<string, number>,
  risqueHorsPoints: 0.3, prudencePodium: 0.3, points: 10, podium: 3,
  /** Coût de calcul : la projection s'arrête `horizonTours` tours plus loin ; une occasion n'est réévaluée qu'après `intervalleTours`. */
  horizonTours: 15, intervalleTours: 3,
  /** Audit externe : départage des places estimées par le temps : un tour ÷ `toursParPlace` ≈ une place (≈ 3 s), avec le poids
   * `poidsDepartage` par place, borné à ± `departageMax` place. */
  toursParPlace: 30, poidsDepartage: 0.1, departageMax: 0.5,
  /** Propositions au joueur : arrêt sous neutralisation si le relais est fait à `partRelaisNeutralisation` ; overcut entre `overcutDe` et
   * `overcutA` du relais, en restant `toursOvercut` tours de plus. */
  partRelaisNeutralisation: 0.5, overcutDe: 0.6, overcutA: 0.95, toursOvercut: 3,
  /** Briefing : estimation de l'usure « fiable » sous `briefingFiable`, « correcte » sous `briefingCorrecte` (écart type, places) ;
   * stratégies « qui se valent » à moins de `briefingEgaliteS` s ; dépassement « très difficile » sous `facileTresDur`, « compliqué »
   * sous `facileDur` (facilité du circuit) ; pluie « élevée » dès `pluieElevee`, « possible » dès `pluiePossible` (probabilité du mois). */
  briefingFiable: 0.6, briefingCorrecte: 1, briefingEgaliteS: 2, facileTresDur: 0.25, facileDur: 0.5, pluieElevee: 0.3, pluiePossible: 0.12,
};

/**
 * D-265 (porteur, 04/12 : « slicks sous la pluie […] on perd énormément de temps, et puis on est au risque de sortir » ; « d'accord pour
 * tout ») — sortie de piste avec un pneu inadapté. Probabilité par tour = `base[pneu]` × ((humidité − `seuil[pneu]`) / `echelle`)²
 * × facteur pilote × facteur de la consigne de conduite (`CONSIGNES.conduite.*.incident`). Facteur pilote : 1 − `parPointPluie` ×
 * (compétence pluie − `pluieReference`), borné entre `facteurPiloteMin` et `facteurPiloteMax`. Sortie : abandon (accident) avec la
 * probabilité `partAccident`, sinon perte de `perteMinS` à `perteMaxS` s (tête-à-queue récupéré). Le muret compte la perte moyenne d'une
 * sortie (`valeurAbandonPct` % du tour pour un abandon) dans sa décision de changer de pneus. Pneus pluie : aucun risque. Valeurs
 * PROVISOIRES (D-120) ; repère : slicks à l'humidité 0,45 ≈ 3 % par tour (≈ 14 % sur 5 tours), 0,8 ≈ 14 % par tour.
 */
export const SORTIE_PNEUS = {
  /** Probabilité de base par tour (sans unité), à un écart d'humidité égal à `echelle`. */
  base: { sec: 0.03, intermediaire: 0.015 },
  /** Humidité (0 à 1) au-dessus de laquelle le pneu devient dangereux. */
  seuil: { sec: 0.15, intermediaire: 0.65 },
  /** Écart d'humidité de référence (0 à 1). */
  echelle: 0.3,
  /** Le risque croît comme l'écart d'humidité à cette puissance (2 : carré ; quelques gouttes ne coûtent presque rien). */
  exposant: 2,
  /** Baisse du facteur pilote par point de compétence pluie (sur 20) au-dessus de `pluieReference`. */
  parPointPluie: 0.05, pluieReference: 10, facteurPiloteMin: 0.5, facteurPiloteMax: 1.5,
  /** Part des sorties qui finissent en abandon (sans unité). */
  partAccident: 0.25,
  /** Perte d'une sortie récupérée (s). */
  perteMinS: 6, perteMaxS: 15,
  /** Perte moyenne d'une sortie récupérée (s), milieu de [perteMinS, perteMaxS] : sert au calcul du muret. */
  perteMoyenneS: 10.5,
  /** Coût d'un abandon dans le calcul du muret (% du tour par tour de risque, équivalent d'environ 30 tours perdus × 100 %). */
  valeurAbandonPct: 3000,
};

/**
 * D-203, lot 10 — humidité de la piste (0 sèche → 1 détrempée), averses d'intensité variable, trois familles de pneus. Pendant une
 * averse d'intensité I, l'humidité va vers I de `montee` × l'écart à chaque tour ; sans pluie, elle baisse de `sechage` par tour. Piste
 * « mouillée » (règles anciennes) au-dessus de `seuilMouille`. Pénalité des pneus (% du tour) selon l'humidité h :
 * secs : `slickPente` × (h − `slickSeuil`) ; intermédiaires : `interSec` × ((`interSecSeuil` − h) / `interSecSeuil`) ^ `exposantSec` (D-367) sur piste trop sèche,
 * `interPluie` × (h − `interPluieSeuil`) sur piste trop mouillée ; pluie : `pluieSec` × ((`pluieSecSeuil` − h) / `pluieSecSeuil`) ^ `exposantSec`.
 * Pneus de pluie usés × `usureMauvais` sur piste trop sèche (surchauffe). Réaction : changer si le meilleur pneu gagne au moins
 * `seuilChangement` (% du tour). Radar : prévision de l'humidité sur `horizon` tours, erreur d'écart type `sigmaBase` + `sigmaParTour` ×
 * tour, × erreur du stratège. D-204 : avant une décision, le stratège imagine `scenariosRadar` météos possibles (autant de lectures du
 * radar, selon sa fiabilité) et retient la moyenne de ce que la décision rapporterait (sans unité). Averses : intensité tirée dans `intensite` ; seconde averse avec `secondeAverse`. Valeurs PROVISOIRES (D-120).
 */
export const METEO_PISTE = {
  seuilMouille: 0.45, montee: 0.35, sechage: 0.07,
  /** Audit externe (I5) : une seule échelle de mots pour l'humidité affichée au joueur : sèche, humide au-dessus de `seuilHumide`,
   * mouillée au-dessus de `seuilMouille`, détrempée au-dessus de `seuilDetrempe`. */
  seuilHumide: 0.12, seuilDetrempe: 0.65,
  /** Alerte radar proposée au joueur si le changement de pneus utile est prévu dans les `anticipationRadar` prochains tours ; fiabilité
   * du radar dite « bonne » sous `fiabiliteBonne`, « moyenne » sous `fiabiliteMoyenne`, « faible » au-delà (1 = stratège moyen). */
  anticipationRadar: 4, fiabiliteBonne: 0.8, fiabiliteMoyenne: 1.2,
  /** Intensité d'une pluie présente dès le départ : `intensiteDepart[0]` + tirage × `intensiteDepart[1]` (0 à 1). */
  intensiteDepart: [0.4, 0.6] as const,
  /** D-367 (porteur, 25/12 : « go pour la pénalité ») : pneus de pluie sur piste trop sèche, courbe en puissance `exposantSec` (sans
   * unité) : `interSec` × ((`interSecSeuil` − h) / `interSecSeuil`) ^ `exposantSec`. Comparaison aux vraies courses
   * (docs/rapports/intermediaires-sec/) : intermédiaires 3,5 % du tour en début de séchage, 6 à 8 % sur piste presque sèche, 14 à 19 % sur
   * piste sèche ; avant : 3,5 % au plus. `pluieSec` (pneus pluie, estimé, non mesuré) relevé pour rester au-dessus des intermédiaires sur
   * le sec. Avant : interSec 3,5, pluieSec 6, courbe en ligne droite. PROVISOIRE (D-120). */
  slickSeuil: 0.1, slickPente: 20, interSec: 12, interSecSeuil: 0.25, interPluie: 10, interPluieSeuil: 0.65, pluieSec: 18, pluieSecSeuil: 0.6,
  exposantSec: 1.5,
  /** D-367 (audit M2) : erreur du radar sur le MOMENT de la pluie (tours, écart type `radarDecalageBase` + `radarDecalageParTour` × tour
   * visé, × erreur du stratège), et sur son intensité, relative (`sigmaBase` + `sigmaParTour` × tour, sans unité). Avant : erreur ajoutée
   * à l'humidité puis bornée à 0, toujours vers la pluie sur piste sèche. PROVISOIRE (D-120). */
  radarDecalageBase: 0.5, radarDecalageParTour: 0.4,
  usureMauvais: { intermediaire: 2, pluie: 3 } as Record<string, number>, seuilSecPourUsure: { intermediaire: 0.12, pluie: 0.3 } as Record<string, number>,
  seuilChangement: 1.5, horizonRadar: 6, sigmaBase: 0.05, sigmaParTour: 0.04, scenariosRadar: 4,
  /** D-267 : lien entre les erreurs du radar sur deux tours visés successifs (0 = indépendantes, 1 = identiques ; sans unité). L'erreur
   * d'un tour visé est la même tout au long de la course (seul son écart type diminue en s'approchant). PROVISOIRE (D-120). */
  radarCorrelation: 0.8,
  /** D-269 (porteur, 04/12 : « oui corrige le muret sous la pluie ») : avant de changer de pneus pour la météo, le muret additionne le
   * gain attendu tour par tour sur les tours que montre son radar, puis sur `toursPersistance` tours de plus (il suppose que la dernière
   * prévision dure), et ne s'arrête que si ce gain dépasse la perte d'un arrêt. Avant : il changeait dès qu'un tour rapportait
   * `seuilChangement`, sans compter le prix de l'arrêt ni la durée des conditions (arrêts en trop intermédiaires ↔ pluie). PROVISOIRE. */
  toursPersistance: 6,
  /** Audit externe (H1) : après un arrêt choisi par le joueur, la réaction automatique à la météo attend ce nombre de tours (le temps d'un
   * pari annoncé par le radar), puis reprend si les pneus montés ne conviennent toujours pas. « Garder ces pneus » bloque, lui, jusqu'à ce
   * que la piste corresponde aux pneus. */
  toursPari: 6,
  intensite: [0.3, 1] as const, secondeAverse: 0.25,
  /** D-267 (porteur, 04/12 : moins de revirements ; testeur : « une averse de 5 tours ne laisse pas le temps à un arrêt d'être rentable ») :
   * éclaircie de 8 à 20 tours avant la seconde averse (avant : 3 à 10), seconde averse de 8 à 20 tours (avant : 4 à 12). PROVISOIRE. */
  intervalleSeconde: [8, 20] as const, dureeSeconde: [8, 20] as const, intensiteDefaut: 0.8,
};

/**
 * Lot 5 du mode autonome (D-356) — débrief du directeur sportif après la course (texte seulement, aucun effet sur la simulation).
 * Seuils au-delà desquels un fait est jugé assez important pour être mentionné. PROVISOIRE (D-120).
 * - `reglagePct`, `usureMecaPct` : perte due au réglage des essais libres, ou à l'usure mécanique, en % du temps au tour ;
 * - `ecartPlacesVoiture` : écart (en places, dans les deux sens) entre l'arrivée et la place que permettait la voiture, abandons des
 *   autres déduits, pour parler d'une course au-dessus ou en dessous de ce que permettait la voiture ;
 * - `semainesAffichage` : nombre de semaines après la course pendant lesquelles le débrief reste à l'accueil.
 */
export const DEBRIEF = { reglagePct: 0.1, usureMecaPct: 0.1, ecartPlacesVoiture: 3, semainesAffichage: 2 } as const;

/** Lot 5 (D-358) — bulletin de mi-saison : affiché pendant `semainesAffichage` semaines après la course qui passe la moitié du calendrier. */
export const BULLETIN_MI_SAISON = { semainesAffichage: 3 } as const;

/** Lot 5 (D-355) — rival au championnat : nombre de manches montrées dans l'évolution de l'écart (affichage). Unité : Grands Prix. */
export const RIVAL_HISTORIQUE = 6;

/**
 * D-360 (lot 4, A1) — la consigne de pneus selon le circuit. « Charge » du circuit : la part circuit de l'usure, (dégradation ÷ 3)^1,5 ×
 * chaleur du mois (1 pour une dégradation 3 sous 25 °C ; environ 0,2 sur le circuit le moins dégradant, plus de 2 sur un circuit très
 * dégradant et chaud). Multiplicateur d'usure de la consigne = usure à charge moyenne (`CONSIGNES.pneus`) + pente × (charge − référence),
 * borné : ménager ses pneus protège davantage là où ils souffrent, les pousser coûte moins là où ils souffrent peu. Le neutre vaut
 * toujours 1 (l'IA, qui part neutre, n'est pas touchée). Sans unité. PROVISOIRE (prototype du rapport docs/rapports/lot4-a1/).
 */
export const PNEUS_SELON_CIRCUIT = {
  chargeReference: 1,
  /** Variation du multiplicateur par unité de charge (conservatrice : diminue ; agressive : augmente). */
  penteConservatrice: 0.17, penteAgressive: 0.15,
  usureConservatriceMin: 0.62, usureConservatriceMax: 0.97,
  usureAgressiveMin: 1.08, usureAgressiveMax: 1.45,
  /** Briefing : charge à partir de laquelle « les pneus vont beaucoup souffrir » (dégradation 4 sous 25 °C : 1,54) et en dessous de
   *  laquelle « ils souffriront peu » (dégradation 2 : 0,54). Sans unité. */
  briefingChargeForte: 1.5, briefingChargeFaible: 0.6,
} as const;

/** Porteur (25/12, D-366) : nombre minimal de composés secs différents à utiliser sur une course sèche, sous peine de disqualification. */
export const REGLE_COMPOSES = { secsMin: 2 };
