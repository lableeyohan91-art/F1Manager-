# Plan du mode autonome (D-353)

Objectif du porteur : que le joueur ait un vrai ressenti de joueur, et fasse mieux que l'IA s'il fait les choses bien et donne des
consignes cohérentes. Priorité constante : éviter les dynasties. Toutes les règles de CLAUDE.md restent en vigueur ; les conceptions
décidées en autonomie sont inscrites « À RELIRE » ; aucune décision VALIDÉE n'est remise en cause sans le porteur.

Chaque lot : conception courte (docs/systemes/), code et tests, suite complète, mesure D-076 (dynasties en tête, joueur contre IA),
contrôle `qa-audit` (et `ui-ux` si un écran change), versement sur main, publication, bilan court au porteur.

| Lot | But | Contenu principal | Risque équilibrage | Taille |
|---|---|---|---|---|
| 1 | Objectifs lisibles | Une carte « Ce qu'on attend de vous » : conseil (seul juge du renvoi), propriétaire, président, sponsor titre, avec la raison de chaque cible ; même récapitulatif au bilan de saison | Nul (affichage) | Petit |
| 2 | Le DT comme vrai conseiller | Conseil d'effort moteur revu chaque semaine, conseils de rythme, soufflerie et compréhension, gain estimé d'un changement d'architecture, carte « vos choix et ceux de votre DT » | Nul pour l'IA (mêmes règles) | Moyen |
| 3 | Annonces corrigées par l'expérience | Estimation de l'écran : durée attendue (variante de D-348 la moins perturbante, mesure 64 graines), puis « rendement constaté de vos projets » | Faible, à mesurer | Petit à moyen |
| 4 | Course : de +7 % à +10 % | Consignes selon le circuit avec conseil d'avant-course (D-260 A1), alerte météo plus lisible, moins d'ordres sans effet | À mesurer si l'IA est touchée | Moyen à gros |
| 5 | Ressenti de joueur | Rival de saison, débrief du directeur sportif après la course, bulletin de mi-saison | Nul (affichage, médias) | Petit à moyen |
| 6 | Argent utile et clôture | Usage de la trésorerie (avec le porteur : touche le plafond), difficulté (D-264), noms (D-036), portraits (D-079), phase 15 | Élevé, décisions du porteur | Gros |

Ordre : 1 puis 5 (rapides, sans risque), 2, 3, 4, puis 6. Le lot 6 attend des décisions du porteur.

**État au 22/12 (version 1.99.25)** : lots 1 à 5 livrés (1.99.21 à 1.99.25 ; détail dans `docs/rapports/bilans-autonomes.md`). Lot 4 : il reste en suspens la mesure joueur contre IA sur saisons complètes. Lot 6 : en attente des décisions du porteur.

Limites connues : interdits rappelés par l'état des lieux du 22/12 : pas de baisse du handicap « Simuler » (D-262), pas de meilleur
conseil du stratège (D-309 C, D-264), pas de ligne « ±N places » après la course (D-260 C1).
