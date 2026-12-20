# Fiche — Grandes avancées et pari d'architecture aux réformes (VALIDÉE, D-258)

Origine : porteur, 01/12/2026 : « pour qu'une petite écurie passe devant une autre, il faudrait plutôt une possibilité qu'une écurie
rate le début d'une nouvelle ère, comme Mercedes après les victoires de Lewis, ou McLaren qui rate le début d'ère puis se rattrape » ;
« les avancées majeures qui font beaucoup progresser, dont on avait parlé, on ne les a plus ? »

## 1. Aujourd'hui (code v1.31, mesures du 01/12)

- **Découvertes** : seulement pendant une recherche visant un règlement futur ; probabilité 0,4 % par domaine et par période,
  ampleur +15 de savoir, copiées ensuite par les autres (50 % par saison). Mesuré : **4 découvertes en 30 saisons**, dont la moitié
  pour des règlements ensuite **rejetés** au vote (perdues).
- **Pari d'architecture** : avant une réforme, chaque écurie choisit une famille (2 ou 3 possibles) ; la mauvaise coûte 20 à 50 % de
  la marge de progression des pièces touchées, **pour toute l'ère**. Aux réformes mesurées : 22 % des écuries du top 3 reculent de 3
  places ou plus ; 15 % des écuries de bas de grille en gagnent 3 ou plus.
- Depuis D-242, les grandes écuries ne font presque plus de recherche (0,4 à 3,6 projets par saison) : peu de découvertes chez elles,
  et leur choix d'architecture repose sur moins de savoir.

## 2. Proposition

**A. Des découvertes rares mais réelles (≈ 1 à 2 par saison sur toute la grille).**
- Possibles pendant **toute** recherche (saison suivante ou règlement futur), plus probables quand on vise un règlement annoncé.
- Probabilité selon le savoir de fond et la vision du directeur technique (comme aujourd'hui), relevée pour viser ≈ 1 à 2 par saison.
- Une découverte faite pour un règlement **rejeté** n'est pas perdue : elle est reportée sur le règlement finalement adopté (à 50 %).
- Effet visible : un événement « percée » dans les actualités, et un gain sensible sur les pièces du domaine (de l'ordre d'une saison
  de développement d'avance), copié peu à peu par les autres (diffusion actuelle).

**B. Rater le début d'une ère, puis se rattraper (McLaren).**
- Le mauvais pari d'architecture reste coûteux au début de l'ère (comme aujourd'hui).
- **Nouveau : changer d'architecture en cours d'ère.** Une écurie peut abandonner sa famille pour celle qui marche (vue chez les
  autres) : projet long (≈ une demi-saison), cher, qui remet à plat les pièces touchées ; ensuite, la pénalité disparaît. C'est l'histoire
  de McLaren : début d'ère raté, gros chantier, retour devant.
- L'IA le fait quand elle est nettement distancée sur les pièces touchées et qu'elle a l'argent ; le joueur le décide.
  D-344 : quand le joueur dirige la technique, son directeur technique lui signale le changement que l'IA ferait (même règle,
  `architectureConseillee`), dans les décisions en attente ; rien n'est appliqué sans le joueur.

**C. Fin de domination (Mercedes après ses titres).** Déjà en partie : usure du succès (D-140), nouvelle ère qui efface le savoir
(D-178, D-183), recherche délaissée par les grosses. À mesurer après A et B ; pas de mécanique nouvelle proposée.

## 3. Mesures prévues (D-076)

Sur 12 graines × 20 saisons (au moins 3 réformes) : découvertes par saison, part des réformes où une écurie du top 3 recule de 3
places ou plus, part où une écurie du bas en gagne 3 ou plus, changements d'architecture et leur effet, champions différents,
dominations.

## 4. Questions au porteur

1. Découvertes **≈ 1 à 2 par saison** sur la grille : la bonne fréquence ?
2. **Changer d'architecture en cours d'ère** (cher, long) : d'accord ?
3. Une découverte pour un règlement rejeté reportée à 50 % sur le règlement adopté : d'accord ?

## 5. Réponses du porteur (02/12/2026)

Les trois questions : oui. Mise en œuvre : `balance/technique.ts` (`DECOUVERTES`), `balance/monoplaces.ts` (`CHANGEMENT_ARCHITECTURE`),
`systems/technique/index.ts` (découvertes, report), `systems/monoplaces/architecture.ts` (changement d'architecture), écran Voiture →
Recherche et avenir (carte « Architecture actuelle »).
