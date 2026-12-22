/**
 * D-302 (lot 1) — ingénieurs de piste (fiche docs/systemes/fiche-ingenieurs-de-piste.md, §9). Valeurs PROVISOIRES (D-120).
 *
 * Effet aux essais libres, pour un pilote titulaire et son ingénieur :
 *   facteur = 1 − effet × (note − noteReference) / echelleNote × (poidsSansSynergie + (1 − poidsSansSynergie) × synergie / 100)
 * appliqué à l'erreur de réglage (note « réglages ») et à l'erreur d'estimation de l'usure (note « analyse »). Sans ingénieur
 * affecté : facteur `sansIngenieur`. Ordres de grandeur : l'erreur de réglage moyenne est d'environ 0,07 % du tour ; un ingénieur
 * noté 20 en binôme légendaire la réduit d'un quart (≈ −0,02 % du tour), un pilote sans ingénieur la voit grossir de 30 %.
 */
export const INGENIEURS_PISTE = {
  /** Note (1–20) sans effet, et nombre de points qui donne l'effet entier. */
  noteReference: 12,
  echelleNote: 8,
  /** Effet entier (sans unité) de la note « réglages » sur l'erreur de réglage, et de la note « analyse » sur l'erreur d'estimation. */
  effetReglages: 0.25,
  effetAnalyse: 0.25,
  /** Part de l'effet de la note acquise sans aucune synergie (le reste vient avec la synergie). */
  poidsSansSynergie: 0.5,
  /** Facteurs (sans unité) quand le pilote n'a pas d'ingénieur affecté. */
  sansIngenieurReglages: 1.3,
  sansIngenieurAnalyse: 1.3,
  /** Bornes du facteur (sans unité). */
  facteurMin: 0.6,
  facteurMax: 1.4,
  /** IA : choix d'un ingénieur = moyenne (réglages, analyse) + ce nombre de points de note par point de synergie déjà acquise. */
  choixIaPointsParSynergie: 0.05,
};

/**
 * Synergie d'un binôme (0–100).
 * - au départ de la partie, les binômes existants ont une synergie tirée entre `departMin` et `departMax` ;
 * - un nouveau binôme part de `nouveau` ;
 * - chaque Grand Prix couru ensemble : + gainParGp × (1 + gainCommunicationParPoint × (communication moyenne − 12)) × (1 − synergie / 100)
 *   (rendements décroissants : environ 40 après une saison, 60 après deux, 80 après quatre) ;
 * - séparés, le binôme perd `erosionSepares` de sa synergie à chaque fin de saison ; sous `oubli`, il est oublié ;
 * - au plus `parPilote` binômes conservés par pilote (les plus forts).
 */
export const SYNERGIE = {
  departMin: 20,
  departMax: 70,
  nouveau: 10,
  gainParGp: 2,
  gainCommunicationParPoint: 0.05,
  erosionSepares: 0.2,
  oubli: 5,
  parPilote: 4,
  /** Paliers affichés (seuil minimal de synergie, libellé). */
  paliers: [
    { min: 80, libelle: 'Légendaire' },
    { min: 50, libelle: 'Binôme soudé' },
    { min: 25, libelle: 'Bonne entente' },
    { min: 0, libelle: 'Nouveau binôme' },
  ],
};

/**
 * D-338 (lot 2) — l'ingénieur de piste pendant la course (fiche § 10). Valeurs PROVISOIRES (D-120). Mêmes règles pour toutes les écuries.
 * - Calme sous pression : dans la phase de pression de fin de course (HUMAIN_COURSE), le risque d'erreur du pilote est multiplié par
 *   1 − calmeParPoint × (sang-froid de l'ingénieur − 12) × (poidsSansSynergie + (1 − poidsSansSynergie) × synergie / 100),
 *   borné à [calmeMin ; calmeMax] ; sans ingénieur : `calmeSansIngenieur`. Un ingénieur noté 20 en binôme légendaire : ≈ −20 %.
 * - Consigne transmise par l'ingénieur : la probabilité de désobéir (D-208) baisse de
 *   desobeissanceParPointCommunication × (communication de l'ingénieur − 12) + desobeissanceParSynergie × synergie / 100 (jamais sous 0).
 * - Conflits : la synergie du binôme perd `perteCede` points quand le pilote cède sa place sur consigne, `perteDesobeissance` quand il
 *   désobéit (l'ingénieur garde alors un souvenir « conflit » du pilote).
 * - Presse : une désobéissance pour la victoire ou le podium a l'importance `importanceDesobeissancePodium` (2 sinon).
 * Paramètre de laboratoire `ingenieurs.radio` (1 par défaut ; 0 : effets en course coupés, presse et radio gardées).
 */
export const RADIO_INGENIEUR = {
  calmeParPoint: 0.03,
  calmeMin: 0.8,
  calmeMax: 1.2,
  calmeSansIngenieur: 1.1,
  desobeissanceParPointCommunication: 0.0015,
  desobeissanceParSynergie: 0.01,
  perteCede: 3,
  perteDesobeissance: 6,
  importanceDesobeissance: 2,
  importanceDesobeissancePodium: 4,
};

/**
 * D-341 (ingénieurs de piste, lot 3 ; porteur, 20/12 : « oui » à tout) :
 * - carrière : un ingénieur de piste peut être candidat au poste de directeur sportif avec un leadership d'au moins `leadershipMin` (sur 20)
 *   et au moins `ageMin` ans ;
 * - marché : bonus au score d'un ingénieur pour la synergie déjà acquise avec un pilote de l'écurie qui recrute, `bonusParPointSynergie`
 *   point de note (sur 20) par point de synergie (même échelle que l'affectation du lot 1), ramené au score (÷ 20) ;
 * - suivre son pilote : à la signature d'un titulaire dans une autre écurie, son ingénieur (binôme d'au moins `synergieMin`) pose sa
 *   candidature à la nouvelle écurie si envie = `poidsSynergie` × synergie/100 + `poidsAffinite` × affection pour le pilote
 *   + `poidsAmbition` × (ambition − 10)/10 − `poidsLoyaute` × loyauté/20 − `poidsConfianceTP` × confiance envers son directeur ≥ `seuil`.
 *   L'écurie IA l'accepte s'il vaut (bonus de binôme compris) au moins son ingénieur le plus faible.
 * Sans unité. PROVISOIRE (D-120).
 * D-346 (porteur, 21/12 : « Ajouter C2 ») : leadership minimal 12 → 14 et âge minimal 35 → 40 ans pour devenir directeur sportif
 * (mesure D-345 : 182 → 147 promotions en 160 saisons). Même règle pour le joueur et l'IA.
 */
export const CARRIERE_INGENIEUR_PISTE = { leadershipMin: 14, ageMin: 40, bonusParPointSynergie: 0.05 };
export const SUIVRE_PILOTE = { synergieMin: 50, poidsSynergie: 0.6, poidsAffinite: 0.4, poidsAmbition: 0.15, poidsLoyaute: 0.3, poidsConfianceTP: 0.3, seuil: 0.2 };

/** D-341 — synergie de départ d'un binôme réel (binomes.csv) : `base` + `parSaison` × saisons passées ensemble, au plus `max` (0–100). */
export const BINOMES_REELS = { base: 10, parSaison: 15, max: 85 };
