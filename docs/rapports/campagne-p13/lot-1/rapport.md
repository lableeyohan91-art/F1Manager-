# Campagne d'équilibrage (D-290) — lot 1 : hiérarchie des voitures — rapport

Date : 08/12/2026. Version livrée : **1.63** (`e341963`). Référence : 1.62 (étiquette `reference-campagne-p13`).
Mesures **indicatives** (D-120). Cause détaillée : `diagnostic.md`. Données brutes : `donnees/`.

## 1. En bref

- **Problème trouvé** : l'ordre des voitures s'inversait en 10 saisons. Mercedes passait de 1re à 9e en moyenne, Cadillac de 11e à 4e. Ce n'était pas du hasard.
- **Deux causes, deux corrections (D-291)** :
  1. la préparation du moteur de la génération suivante se paie **hors plafond** (remise en cause de D-259, point 1, validée par toi) ;
  2. un grand département d'ingénieurs **accélère davantage** les projets (exposant 0,6 → 0,85, vitesse maximale 1,8 → 2,5).
- **Résultat** : la corrélation entre l'ordre de 2027 et celui de 2036 passe de −0,31 à −0,04 (12 graines). L'inversion a disparu.
- **Non atteint** : l'écart entre la meilleure et la moins bonne voiture reste à 1,24 %, sous l'objectif de 1,5 %. Aucun levier simple ne l'y amène (§4).
- Correctif en passant : une même demande de départ pouvait revenir deux mois après un refus, la même saison. La suite de tests l'a détecté avec la nouvelle trajectoire. Le refus reste désormais en mémoire jusqu'à la saison suivante.
- Suite complète : 760 tests sur 760.

## 2. Hiérarchie à long terme (6 graines × 10 saisons, puis 6 de plus)

Corrélation de rang avec l'ordre de 2027 : 1 = même ordre, 0 = sans rapport, −1 = ordre inversé.

| Saison | 1.62 (graines 1–6) | 1.63 (graines 1–6) | 1.62 (graines 7–12) | 1.63 (graines 7–12) |
|---|---|---|---|---|
| 2030 | 0,49 | 0,71 | 0,43 | 0,64 |
| 2033 | −0,20 | −0,09 | −0,23 | 0,02 |
| 2036 | −0,35 | −0,09 | −0,31 | −0,04 |

Variantes écartées, mesurées dans les mêmes conditions :
- **Ingénieurs moins chers sous le plafond** : l'inversion disparaît aussi (−0,10), mais l'écart entre voitures s'effondre (0,46 % en 2036).
- **Les deux à la fois** : pas mieux que la variante retenue seule.

Ce qui reste défavorable : après 5 ou 6 saisons, l'ordre devient à peu près **aléatoire** (corrélation proche de 0). L'ordre ne s'inverse plus, mais il garde peu de continuité. En vraie F1, une grosse écurie peut chuter, mais une partie de la hiérarchie tient sur 10 ans. La cause : les forces de fond des écuries convergent. En 2036, la compétence des cadres techniques est entre 14,6 et 17,3 partout, et les grandes réformes remettent les compteurs à zéro. La convergence des cadres relève du lot 4 (marché du personnel).

## 3. Tous les indicateurs d'équilibrage (30 graines × 10 saisons, mêmes graines)

| Indicateur | 1.62 | 1.63 | Objectif | Dans l'objectif 1.62 → 1.63 |
|---|---|---|---|---|
| Vainqueurs de GP différents par saison | 8,0 | 8,1 | 3 – 8 | 63 % → 62 % |
| Écuries victorieuses par saison | 5,9 | 6,0 | 2 – 5 | **43 % → 39 %** |
| Part des victoires de l'écurie dominante | 39 % | 39 % | 35 – 80 % | 66 % → 66 % |
| Taux d'abandon par départ | 7 % | 7 % | 5 – 15 % | 94 % → 96 % |
| Écart 1re–dernière voiture (% du tour) | 1,22 | 1,24 | 1,5 – 4 | **32 % → 31 %** |
| Écart de points entre les deux premiers | 46 | 49 | — | — |
| Changements de leader du championnat | 3,7 | 3,5 | — | — |
| Doublés par saison | 2,3 | 2,3 | — | — |
| Corrélation voiture ↔ points constructeurs | 0,65 | 0,64 | — | — |
| Plus forte progression d'une voiture dans la saison | 2,42 | 2,36 | — | — |
| Victoires inattendues par saison | 2,7 | 2,5 | — | — |
| Champions pilotes différents sur 10 saisons | 5,8 | 5,9 | 3 – 7 | 87 % → 93 % |
| Champions constructeurs différents sur 10 saisons | 4,7 | 5,1 | — | — |
| Plus longue série de titres constructeurs | 3,1 | 3,0 | — | — |
| Écuries sans victoire sur 10 saisons | 0,4 | 0,4 | — | — |
| Remontées (+3 places d'une saison à l'autre) | 12,2 | 13,0 | — | — |
| Écuries changeant d'étage par saison | 4,1 | 4,1 | — | — |
| Dernière écurie marque au moins 1 point | 86 % | 83 % | 40 – 90 % | oui → oui |
| Séries avec 5 titres constructeurs consécutifs | 10 % | 3 % | 0 – 25 % | oui → oui |
| Titre ouvert avant la dernière manche | 40 % | 34 % | — | — |
| Retournement à la dernière manche | 11 % | 6 % | — | — |
| Lutte jusqu'au bout entre écuries différentes | 36 % | 31 % | — | — |
| Saisons très serrées entre écuries différentes | 19 % | 13 % | — | — |
| Dominations (≥ 120 points) | 9 % | 9 % | — | — |
| Championnat constructeurs serré | 20 % | 21 % | — | — |
| Domination constructeurs | 20 % | 22 % | — | — |
| Coéquipiers : écart moyen à l'arrivée | 0,43 % | 0,43 % | — | — |

Les indicateurs des positions en cours de saison (mobilité, écarts entre voisins, frontières disputées) ne bougent pas : écarts de 0,01 au plus. Leur liste complète est dans `donnees/avant.md` et `donnees/apres2.md`.

Lecture : sur une saison isolée, presque rien ne change, ce qui était attendu. Le lot corrige la **trajectoire sur 10 ans**, que ces indicateurs ne voient pas.
Défavorables, mais dans le bruit (±5 points sur 30 graines) : un peu moins de fins de saison serrées (titre ouvert avant la dernière manche 40 → 34 %, saisons très serrées 19 → 13 %), et un peu plus d'écuries victorieuses par saison (5,9 → 6,0, objectif dépassé dans les deux versions).

## 4. Objectif non atteint : l'écart entre voitures

Leviers testés sur la version corrigée (6 graines × 10 saisons, écart 1re–dernière en 2033 / 2036) :

| Variante | 2033 | 2036 | Corrélation 2036 |
|---|---|---|---|
| Version corrigée seule | 1,63 | 0,89 | −0,09 |
| Copie des pièces divisée par deux | 1,50 | 1,16 | −0,34 |
| Copie divisée par deux, sans bonus de retard | 1,38 | 1,07 | −0,23 |
| Rattrapage d'ère adouci (force 2 → 1) | 1,29 | 0,99 | 0,00 |
| Copie divisée par deux + rattrapage adouci | 1,30 | 0,92 | −0,37 |

Aucun levier ne tient 1,5 % dans la durée, et ceux qui creusent l'écart ramènent une partie de l'inversion. Je n'ai donc rien changé de ce côté (méthode D-095 : pas de réglage qui déplace le problème).

Ma lecture franche : l'objectif de 1,5 à 4 % est peut-être trop haut pour ce modèle. En vraie F1, l'écart était de 1 à 1,5 % en 2024–2025. Deux voies possibles :
- **(a)** accepter environ 1,2 % et abaisser l'objectif à 1 – 3 % ;
- **(b)** chercher plus profond : écart de départ des pièces, plafond de la frontière, poids du personnel. C'est un chantier de conception, pas un réglage.

Je te pose la question au moment du rapport du lot ; je n'ai rien décidé.

## 5. À surveiller

- **Lot 3** : avec la préparation moteur hors plafond, l'effort maximal peut redevenir presque toujours le meilleur choix (constat de D-258). À mesurer avec les finances des motoristes.
- **Lot 4** : la compétence des cadres techniques converge entre écuries. C'est une piste pour la continuité de la hiérarchie.
- La validation s'est faite sur 30 graines au lieu des 100 prévues par le plan. La comparaison est au même nombre de graines, mais l'incertitude est plus grande, d'environ ±5 points sur les pourcentages.
