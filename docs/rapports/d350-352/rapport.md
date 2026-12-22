# Mesure D-350 à D-352 (casses et budget)

Date : 22/12/2026. Méthode D-076. **Mesure indicative (D-120), chiffres provisoires.** Aucun code ni coefficient modifié par cette mesure.

## En tête : dynasties et séries de titres

Aucune évolution. Aucune série de 10 saisons avec 5 titres constructeurs d'affilée ou plus, ni avant ni après (0 sur 16). La plus longue série moyenne passe de 2,9 à 2,8, soit un seul titre d'écart sur 16 séries : c'est du hasard.

| Indicateur | Avant | Après | Écart | Objectif | Atteint (avant/après) |
| --- | --- | --- | --- | --- | --- |
| Plus longue série de titres constructeurs consécutifs | 2,9 | 2,8 | -0,06 | — | — |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 0 % | 0 % | 0 | 0 % – 25 % | oui/oui |
| Champions pilotes différents sur 10 saisons | 6,0 | 5,8 | -0,25 | 3,0 – 7,0 | oui/oui |
| Champions constructeurs différents sur 10 saisons | 5,4 | 5,3 | -0,12 | — | — |

## Ce qui a changé

- **Avant** : version 1.99.20 (commit 9597ea7). **Après** : avec D-350 à D-352 (commit 4c4954a).
- **D-350** : bug corrigé. La pièce cassée se remplace quand l'argent restant suffit, même s'il est inférieur à la réserve. Concerne le joueur et l'IA.
- **D-351** : le refus de fabrication dit quoi faire. Texte seulement, aucun effet mesurable en simulation.
- **D-352** : moteur, électrique ou boîte cassé sans ancien élément en bon état et sans budget : le joueur remonte un ancien usé, comme l'IA le faisait déjà. **Ne concerne que le joueur qui dirige lui-même la technique.**

Sans joueur (équilibrage général), seul D-350 peut donc changer quelque chose.

## Résumé

| Sujet | Constat |
| --- | --- |
| Équilibrage général | Pas de changement net. Les écarts sont petits et vont dans les deux sens |
| Bug D-350 | Corrigé : 903 semaines-écuries bloquées à tort avant, 0 après (10 écuries IA, 8 parties de 10 saisons) |
| Refus de fabrication, IA | 2 662 → 2 185 (−18 %) pour un exemplaire. Il en reste beaucoup : surtout des budgets réellement épuisés (2 080 → 2 362) |
| Refus de fabrication, écurie suivie (Audy) | 106 → 103 : aucun effet visible (le bug ne s'y produisait pas dans ces parties) |
| Départs avec pièce abîmée, IA | 4 171 → 4 004 (−4 %), effet faible |
| Dépassements du budget de pièces | Inchangés (105 → 104 saisons-écuries, −65,9 → −65,6 M€) |
| D-352 | **Non mesuré directement** (voir plus bas) |

## Objectifs des décisions

- D-350 (le remplacement couvert ne doit plus être refusé) : **atteint**, 0 cas restant.
- D-351 (le refus dit quoi faire) : **non mesuré**, c'est un texte à relire à l'écran.
- D-352 (même règle pour le joueur et l'IA) : **non mesuré en partie simulée** ; conforme à la lecture du code.

## Effets favorables

- Le refus injustifié disparaît.
- Moins de refus et un peu moins de départs avec une voiture abîmée pour l'IA.
- Pas de dépassement de budget en plus au total des 8 parties (partie par partie, cela monte ou descend).

## Effets défavorables ou limites

- Une partie de l'argent débloqué se paie plus tard : les refus pour « budget réellement épuisé » (+14 %) et « budget négatif » (418 → 541) augmentent. Explication probable, non vérifiée : l'argent dépensé pour remplacer une casse n'est plus là pour la suivante.
- La trésorerie minimale d'une écurie IA en fin de partie descend à 4 M€ après, contre 26 avant (graine 1). C'est un cas unique : hasard possible, non vérifié.
- Objectifs non atteints, avant comme après : vainqueurs différents par saison, écuries victorieuses et écart de performance (voir tableaux). Ces décisions ne les visaient pas.
- **D-352 et le « moteur usé »** : l'ancien élément remonté est presque mort. Sur la graine 11 (276 remontages, toutes écuries), la vie restante médiane est de 14 % (maximum 20 %), soit moins d'une course pour un moteur (5,6 courses neuf). Le porteur parlait de « 2 courses avec un moteur usé » : en pratique c'est plutôt une, avec une perte de temps et un risque de panne, puis une nouvelle « casse ».

## D-352 : ce qui a pu être mesuré

La sonde prend une écurie « joueur » (Audy) qui délègue tout : elle suit la règle de l'IA avant comme après, **D-352 n'y apparaît pas**.

Une variante où le joueur reprend la technique a été lancée. Ce joueur simulé ne fait alors rien (ni développement, ni fabrication, ni changement préventif d'élément) : il ne manque jamais d'argent et n'a aucun ancien élément en vie. Le cas D-352 ne s'y produit donc jamais (0 sur 493 casses, avant comme après). **Cette variante ne mesure pas D-352.**

Estimation indirecte, à prendre avec prudence : dans les écuries IA, qui suivent déjà la règle, le cas « ni ancien en bon état, ni budget, un usé disponible » représente 1 956 des 2 699 casses d'éléments (72 %), soit environ 2,4 par écurie et par saison. Un joueur qui gère comme l'IA et dépense tout son budget de pièces recevrait alors un élément usé là où il recevait un neuf. Ce chiffre inclut les casses en chaîne de l'élément usé lui-même. Un joueur qui garde de l'argent n'est pas concerné. Le comportement de la règle est vérifié par le test `tests/casses-budget-d350-d352.test.ts` (non relancé ici).

## Équilibrage général : tous les indicateurs

16 graines × 10 saisons (160 saisons par version), mêmes graines. Fichiers : `equilibrage-avant.json`, `equilibrage-apres.json`.

Lecture : les deux versions partent des mêmes graines, mais les parties divergent dès la première différence. Sur cet échantillon, quelques points d'écart sur une proportion, ou quelques dixièmes sur une moyenne, peuvent n'être que du hasard. Les quatre indicateurs de titres sont dans le premier tableau.

### Saisons, séries, proportions, coéquipiers

| Indicateur | Avant | Après | Écart | Objectif | Atteint (avant/après) |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,1 | 8,3 | +0,12 | 3,0 – 8,0 | **non**/**non** |
| Écuries victorieuses par saison | 6,1 | 6,2 | +0,09 | 4,0 – 6,0 | **non**/**non** |
| Part des victoires de l'écurie dominante | 39 % | 38 % | -0,2 pt | 35 % – 80 % | oui/oui |
| Taux d’abandon par départ | 7 % | 7 % | -0,0 pt | 5 % – 15 % | oui/oui |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,12 | 1,12 | +0,00 | 1,50 – 4,00 | **non**/**non** |
| Écart de points entre les deux premiers | 55 | 56 | +1,38 | — | — |
| Changements de leader du championnat | 3,7 | 3,7 | +0,01 | — | — |
| Doublés par saison (toutes écuries) | 2,0 | 2,0 | -0,01 | — | — |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,64 | 0,65 | +0,00 | — | — |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,22 | 2,20 | -0,03 | — | — |
| Victoires inattendues par saison | 2,6 | 2,7 | +0,10 | — | — |
| Courses sous la pluie par saison | 1,5 | 1,5 | 0 | — | — |
| Écuries sans aucune victoire sur 10 saisons | 0,1 | 0,1 | +0,06 | — | — |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,5 | 13,3 | -0,25 | — | — |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,3 | 4,4 | +0,10 | — | — |
| Transitions de saison sans aucun changement d’étage (D-081) | 3 % | 3 % | +0,7 pt | — | — |
| Saisons où la dernière écurie marque au moins 1 point | 92 % | 92 % | 0 | 40 % – 90 % | **non**/**non** |
| Titre encore ouvert avant la dernière manche (définition exacte) | 41 % | 38 % | -3,1 pt | — | — |
| Retournement à la dernière manche (le leader perd le titre) | 9 % | 8 % | -1,9 pt | — | — |
| Champion et vice-champion coéquipiers | 11 % | 9 % | -1,2 pt | — | — |
| Lutte jusqu’à la dernière manche entre coéquipiers | 4 % | 3 % | -0,6 pt | — | — |
| Lutte jusqu’à la dernière manche entre écuries différentes | 38 % | 35 % | -2,5 pt | — | — |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 14 % | 14 % | 0 | — | — |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 14 % | 13 % | -0,6 pt | — | — |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 58 | 59 | +1,21 | — | — |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 19 % | 16 % | -2,5 pt | — | — |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 25 % | 23 % | -1,9 pt | — | — |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 16 % | 16 % | 0 | — | — |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 12 % | 11 % | -0,6 pt | — | — |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,43 | +0,00 | — | — |
| Coéquipiers : écart moyen dû aux compétences | 0,23 | 0,24 | +0,00 | — | — |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,02 | +0,00 | — | — |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,35 | +0,00 | — | — |
| Coéquipiers : part de l’écart quadratique due aux compétences | 30 % | 30 % | +0,3 pt | — | — |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % | -0,0 pt | — | — |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 70 % | 70 % | -0,4 pt | — | — |

### Compétitivité à toutes les positions (D-113)

| Indicateur | Avant | Après | Écart | Objectif | Atteint (avant/après) |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,83 | -0,00 | — | — |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,93 | +0,00 | — | — |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 | -0,00 | — | — |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,70 | 1,69 | -0,02 | — | — |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 44 % | 44 % | +0,1 pt | — | — |
| Pilotes : changements de position par concurrent sur la saison | 8,8 | 8,8 | -0,01 | — | — |
| Pilotes : écart moyen entre voisins (points) — haut | 29,7 | 29,8 | +0,10 | — | — |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,3 | 14,2 | -0,02 | — | — |
| Pilotes : écart moyen entre voisins (points) — bas | 5,3 | 5,4 | +0,04 | — | — |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 98 % | -0,0 pt | — | — |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 81 % | 81 % | +0,1 pt | — | — |
| Pilotes : frontières raisonnablement disputées — haut | 52 % | 53 % | +0,3 pt | — | — |
| Pilotes : frontières raisonnablement disputées — milieu | 80 % | 80 % | -0,1 pt | — | — |
| Pilotes : frontières raisonnablement disputées — bas | 97 % | 98 % | +0,2 pt | — | — |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 1 % | 0 | — | — |
| Pilotes : positions déjà acquises — haut | 5 % | 5 % | 0 | — | — |
| Pilotes : positions déjà acquises — milieu | 0 % | 0 % | 0 | — | — |
| Pilotes : positions déjà acquises — bas | 0 % | 0 % | 0 | — | — |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 36 % | 36 % | +0,1 pt | — | — |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 1 % | +0,0 pt | — | — |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,84 | +0,00 | — | — |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,93 | +0,00 | — | — |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,96 | +0,00 | — | — |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,81 | 0,80 | -0,01 | — | — |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 18 % | -0,5 pt | — | — |
| Constructeurs : changements de position par concurrent sur la saison | 5,8 | 5,8 | +0,04 | — | — |
| Constructeurs : écart moyen entre voisins (points) — haut | 63,1 | 62,5 | -0,65 | — | — |
| Constructeurs : écart moyen entre voisins (points) — milieu | 34,0 | 34,4 | +0,37 | — | — |
| Constructeurs : écart moyen entre voisins (points) — bas | 20,7 | 21,3 | +0,52 | — | — |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 96 % | 96 % | +0,1 pt | — | — |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 62 % | 62 % | -0,2 pt | — | — |
| Constructeurs : frontières raisonnablement disputées — haut | 46 % | 46 % | -0,2 pt | — | — |
| Constructeurs : frontières raisonnablement disputées — milieu | 68 % | 68 % | -0,3 pt | — | — |
| Constructeurs : frontières raisonnablement disputées — bas | 83 % | 83 % | -0,3 pt | — | — |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 2 % | +0,1 pt | — | — |
| Constructeurs : positions déjà acquises — haut | 6 % | 6 % | +0,2 pt | — | — |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % | 0 | — | — |
| Constructeurs : positions déjà acquises — bas | 0 % | 0 % | 0 | — | — |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 48 % | 47 % | -0,7 pt | — | — |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 3 % | +0,2 pt | — | — |

## Indicateurs propres aux casses

Sonde sur 10 saisons. « Audy » est l'écurie suivie, « Reste » les 10 autres (totaux). Une « semaine-écurie » est une semaine où une écurie se voit refuser au moins un remplacement. La sonde et l'instrumentation (compteurs ajoutés dans une **copie temporaire** du moteur) sont hors dépôt, dans le dossier temporaire de la session : elles ne sont pas conservées durablement.

Les lignes « cas D-352 » et « très usés remontés » sont égales : tous les remontages viennent de ce cas.

### Graines demandées (11, 23, 7), joueur qui délègue tout

| Indicateur | Audy avant | Audy après | Reste (10) avant | Reste (10) après |
| --- | --- | --- | --- | --- |
| saisons-écuries observées | 30 | 30 | 300 | 300 |
| Pièces : refus de fabrication, commande complète (semaines-écuries) | 29 | 34 | 862 | 718 |
| Pièces : refus même pour 1 exemplaire normal (semaines-écuries) | 27 | 32 | 782 | 624 |
| ... dont argent restant suffisant mais bloqué par la réserve (le bug D-350) | 0 | 0 | 152 | 0 |
| ... dont budget réellement épuisé | 20 | 38 | 729 | 748 |
| ... dont budget négatif | 11 | 4 | 141 | 160 |
| ... dont limités par le plafond de dépenses | 0 | 8 | 66 | 31 |
| Départs avec pièce abîmée | 62 | 72 | 1449 | 1357 |
| Départs observés | 1200 | 1200 | 12000 | 12000 |
| Départs abîmés sans fabrication en cours | 15 | 21 | 573 | 462 |
| Semaines avec au moins une pièce abîmée | 122 | 137 | 2469 | 2321 |
| Perte moyenne par départ abîmé (% du tour) | 0,124 | 0,119 | 0,120 | 0,121 |
| Pièces cassées réparées en urgence | 27 | 27 | 282 | 276 |
| Pièces cassées remplacées par une réserve | 69 | 71 | 547 | 551 |
| Coupes de budget | 25 | 21 | 268 | 277 |
| Moteur/élec./boîte cassé : ancien en bon état remonté possible | 0 | 0 | 0 | 0 |
| Moteur/élec./boîte cassé : neuf (quota ou budget disponible) | 35 | 36 | 230 | 230 |
| Moteur/élec./boîte cassé : ni ancien ni budget, un usé disponible (cas D-352) | 88 | 82 | 581 | 589 |
| Moteur/élec./boîte cassé : ni ancien ni budget ni usé (neuf obligatoire) | 5 | 5 | 47 | 50 |
| Éléments neufs hors quota achetés | 34 | 44 | 430 | 413 |
| ... dont payés sans budget pièces suffisant | 5 | 5 | 47 | 50 |
| Coût des éléments hors quota (M€) | 19,9 | 26,6 | 252,6 | 246,1 |
| Éléments très usés (vie ≤ 40 %) remontés | 88 | 82 | 581 | 589 |
| ... dont vie ≤ 20 % | 88 | 82 | 581 | 589 |
| Saisons-écuries finissant avec un budget pièces négatif | 4 | 3 | 38 | 37 |
| Somme des dépassements (M€) | -1,5 | -1,1 | -22,6 | -22,0 |
| Reste de budget pièces en fin de saison, total (M€) | 15,7 | 14,5 | 299,2 | 293,1 |
| Dépenses de projets/pièces, total (M€) | 2287,1 | 2319,5 | 19976,0 | 19845,1 |
| Trésorerie de fin de partie, moyenne (M€) | 194,7 | 245,3 | 165,8 | 158,9 |
| Trésorerie de fin de partie, minimum (M€) | 179 | 185 | 28 | 22 |

### Huit graines (11, 23, 7, 1 à 5), joueur qui délègue tout

Cinq graines ont été ajoutées pour juger du hasard.

| Indicateur | Audy avant | Audy après | Reste (10) avant | Reste (10) après |
| --- | --- | --- | --- | --- |
| saisons-écuries observées | 80 | 80 | 800 | 800 |
| Pièces : refus de fabrication, commande complète (semaines-écuries) | 112 | 107 | 2814 | 2460 |
| Pièces : refus même pour 1 exemplaire normal (semaines-écuries) | 106 | 103 | 2662 | 2185 |
| ... dont argent restant suffisant mais bloqué par la réserve (le bug D-350) | 0 | 0 | 903 | 0 |
| ... dont budget réellement épuisé | 94 | 110 | 2080 | 2362 |
| ... dont budget négatif | 38 | 29 | 418 | 541 |
| ... dont limités par le plafond de dépenses | 10 | 22 | 104 | 76 |
| Départs avec pièce abîmée | 205 | 211 | 4171 | 4004 |
| Départs observés | 3208 | 3208 | 32080 | 32080 |
| Départs abîmés sans fabrication en cours | 60 | 65 | 1848 | 1599 |
| Semaines avec au moins une pièce abîmée | 380 | 390 | 7065 | 6825 |
| Perte moyenne par départ abîmé (% du tour) | 0,117 | 0,117 | 0,122 | 0,121 |
| Pièces cassées réparées en urgence | 69 | 72 | 821 | 833 |
| Pièces cassées remplacées par une réserve | 170 | 157 | 1527 | 1515 |
| Coupes de budget | 56 | 57 | 776 | 784 |
| Moteur/élec./boîte cassé : ancien en bon état remonté possible | 0 | 0 | 0 | 0 |
| Moteur/élec./boîte cassé : neuf (quota ou budget disponible) | 97 | 97 | 610 | 603 |
| Moteur/élec./boîte cassé : ni ancien ni budget, un usé disponible (cas D-352) | 253 | 247 | 1938 | 1956 |
| Moteur/élec./boîte cassé : ni ancien ni budget ni usé (neuf obligatoire) | 11 | 11 | 139 | 140 |
| Éléments neufs hors quota achetés | 110 | 106 | 1126 | 1105 |
| ... dont payés sans budget pièces suffisant | 11 | 11 | 139 | 140 |
| Coût des éléments hors quota (M€) | 65,8 | 63,4 | 672,5 | 668,1 |
| Éléments très usés (vie ≤ 40 %) remontés | 253 | 247 | 1938 | 1956 |
| ... dont vie ≤ 20 % | 253 | 247 | 1938 | 1956 |
| Saisons-écuries finissant avec un budget pièces négatif | 10 | 7 | 105 | 104 |
| Somme des dépassements (M€) | -3,0 | -2,3 | -65,9 | -65,6 |
| Reste de budget pièces en fin de saison, total (M€) | 43,3 | 40,9 | 723,9 | 712,8 |
| Dépenses de projets/pièces, total (M€) | 6284,5 | 6267,5 | 52834,0 | 52251,4 |
| Trésorerie de fin de partie, moyenne (M€) | 259,6 | 278,4 | 164,3 | 170,9 |
| Trésorerie de fin de partie, minimum (M€) | 166 | 175 | 26 | 4 |

### Variante « technique reprise » (graines 11, 23, 7)

Joueur passif : les colonnes Audy ne représentent pas un joueur réel. Les colonnes « Reste » montrent les mêmes tendances que ci-dessus, en plus faible.

| Indicateur | Audy avant | Audy après | Reste (10) avant | Reste (10) après |
| --- | --- | --- | --- | --- |
| saisons-écuries observées | 30 | 30 | 300 | 300 |
| Pièces : refus de fabrication, commande complète (semaines-écuries) | 0 | 0 | 858 | 828 |
| Pièces : refus même pour 1 exemplaire normal (semaines-écuries) | 0 | 0 | 817 | 730 |
| ... dont argent restant suffisant mais bloqué par la réserve (le bug D-350) | 0 | 0 | 133 | 0 |
| ... dont budget réellement épuisé | 0 | 0 | 682 | 748 |
| ... dont budget négatif | 0 | 0 | 207 | 176 |
| ... dont limités par le plafond de dépenses | 0 | 0 | 69 | 55 |
| Départs avec pièce abîmée | 169 | 163 | 1432 | 1483 |
| Départs observés | 1200 | 1200 | 12000 | 12000 |
| Départs abîmés sans fabrication en cours | 169 | 163 | 542 | 562 |
| Semaines avec au moins une pièce abîmée | 346 | 317 | 2498 | 2532 |
| Perte moyenne par départ abîmé (% du tour) | 0,156 | 0,157 | 0,116 | 0,115 |
| Pièces cassées réparées en urgence | 20 | 20 | 260 | 258 |
| Pièces cassées remplacées par une réserve | 54 | 54 | 546 | 535 |
| Coupes de budget | 13 | 12 | 270 | 276 |
| Moteur/élec./boîte cassé : ancien en bon état remonté possible | 0 | 0 | 0 | 0 |
| Moteur/élec./boîte cassé : neuf (quota ou budget disponible) | 493 | 493 | 241 | 235 |
| Moteur/élec./boîte cassé : ni ancien ni budget, un usé disponible (cas D-352) | 0 | 0 | 612 | 605 |
| Moteur/élec./boîte cassé : ni ancien ni budget ni usé (neuf obligatoire) | 0 | 0 | 54 | 53 |
| Éléments neufs hors quota achetés | 13 | 13 | 415 | 420 |
| ... dont payés sans budget pièces suffisant | 0 | 0 | 54 | 53 |
| Coût des éléments hors quota (M€) | 10,0 | 10,0 | 240,8 | 246,1 |
| Éléments très usés (vie ≤ 40 %) remontés | 0 | 0 | 612 | 605 |
| ... dont vie ≤ 20 % | 0 | 0 | 612 | 605 |
| Saisons-écuries finissant avec un budget pièces négatif | 0 | 0 | 38 | 43 |
| Somme des dépassements (M€) | 0 | 0 | -20,0 | -24,3 |
| Reste de budget pièces en fin de saison, total (M€) | 1862,2 | 1876,3 | 271,4 | 264,9 |
| Dépenses de projets/pièces, total (M€) | 436,9 | 436,9 | 19785,1 | 19737,6 |
| Trésorerie de fin de partie, moyenne (M€) | 305,7 | 301,3 | 175,9 | 175,9 |
| Trésorerie de fin de partie, minimum (M€) | 202 | 199 | 41 | 45 |

### Partie par partie

| Partie (graine) | Version | Audy : refus 1 ex. | Audy : départs abîmés | Audy : trésorerie finale | Reste : refus 1 ex. | Reste : bloqués par la réserve | Reste : départs abîmés | Reste : saisons-écuries en dépassement | Reste : trésorerie moyenne / minimum |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | avant | 5 | 25 | 222 | 348 | 87 | 502 | 15 | 149 / 28 |
| 11 | après | 21 | 31 | 295 | 209 | 0 | 488 | 14 | 134 / 22 |
| 23 | avant | 5 | 20 | 183 | 196 | 36 | 442 | 10 | 168 / 51 |
| 23 | après | 5 | 23 | 185 | 187 | 0 | 418 | 10 | 167 / 32 |
| 7 | avant | 17 | 17 | 179 | 238 | 29 | 505 | 13 | 180 / 37 |
| 7 | après | 6 | 18 | 256 | 228 | 0 | 451 | 13 | 176 / 46 |
| 1 | avant | 0 | 15 | 166 | 520 | 251 | 607 | 8 | 141 / 54 |
| 1 | après | 0 | 12 | 175 | 325 | 0 | 604 | 11 | 150 / 4 |
| 2 | avant | 41 | 48 | 527 | 281 | 182 | 492 | 13 | 181 / 32 |
| 2 | après | 41 | 43 | 643 | 280 | 0 | 495 | 15 | 191 / 51 |
| 3 | avant | 7 | 17 | 190 | 398 | 198 | 530 | 12 | 134 / 26 |
| 3 | après | 7 | 25 | 191 | 301 | 0 | 484 | 15 | 140 / 37 |
| 4 | avant | 11 | 26 | 218 | 299 | 0 | 504 | 21 | 203 / 89 |
| 4 | après | 3 | 24 | 175 | 342 | 0 | 518 | 16 | 242 / 49 |
| 5 | avant | 20 | 37 | 392 | 382 | 120 | 589 | 13 | 159 / 51 |
| 5 | après | 20 | 35 | 307 | 313 | 0 | 546 | 10 | 168 / 51 |
| 11 (technique reprise) | avant | 0 | 45 | 202 | 302 | 57 | 460 | 14 | 149 / 55 |
| 11 (technique reprise) | après | 0 | 54 | 199 | 268 | 0 | 503 | 15 | 153 / 48 |
| 23 (technique reprise) | avant | 0 | 80 | 422 | 263 | 60 | 453 | 10 | 185 / 41 |
| 23 (technique reprise) | après | 0 | 67 | 388 | 213 | 0 | 452 | 13 | 178 / 45 |
| 7 (technique reprise) | avant | 0 | 44 | 293 | 252 | 16 | 519 | 14 | 193 / 54 |
| 7 (technique reprise) | après | 0 | 42 | 317 | 249 | 0 | 528 | 15 | 197 / 83 |

## Ce qui reste incertain

- Effet de D-352 sur un vrai joueur : non mesuré.
- Trésorerie de fin de partie : le signe change d'une partie à l'autre (Audy : de −85 à +116 M€ selon la graine). Aucune conclusion.
- « Limités par le plafond » pour Audy (10 → 22) : petits nombres, probablement du hasard.
- Le neuf « obligatoire », payé sans budget, existe toujours : 139 → 140 cas pour l'IA.

## Pistes (propositions, rien n'est décidé)

- Si le porteur veut vraiment « 2 courses avec un moteur usé », l'élément remonté (14 % de vie en médiane) ne le permet pas. Cela se discute à part.
- Pour mesurer D-352 côté joueur, il faudrait un joueur simulé qui développe, fabrique et change ses éléments.
