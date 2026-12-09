# Lot 1 (suite) — Nouvelle ère plus marquée (D-292, version 1.65)

Rapport court (D-120 : mesures indicatives). Données : `donnees/nouvelle-ere/`.

## Ce qui change

Demande du porteur (09/12) : « améliorer le potentiel des voitures et la baisser bcp plus d'une génération à l'autre ».

| Réglage (`src/engine/balance/monoplaces.ts`) | Avant | Après | Effet |
| --- | --- | --- | --- |
| `FRONTIERE.etendue` (gain maximal du savoir, points) | 14 | 18 | La meilleure voiture possible monte plus haut |
| `FRONTIERE.echelleSavoir` | 12 | 18 | Ce plafond s'atteint plus lentement : le savoir accumulé compte plus longtemps |
| `RECONCEPTION.coupeReforme` (points × intensité) | 3 | 6 | Chute deux fois plus forte à chaque grande réforme |

C'est une **remise en cause** de D-171 (frontière) et de D-175, point 3 (coupe de 3 points).

## Variantes essayées (6 graines × 10 saisons, écart 1re–dernière voiture)

| Variante | Écart moyen | Écart 2031–2036 | Corrélation 2027 ↔ 2036 |
| --- | --- | --- | --- |
| Réglage 1.64 | 1,28 % | 1,26 % | −0,09 |
| Coupe 6 seule | 1,34 % | 1,36 % | −0,09 |
| Plafond plus haut seul | 1,47 % | 1,53 % | −0,28 |
| **Les deux (retenu)** | **1,69 %** | **1,89 %** | −0,23 |

Sur 12 graines, la corrélation 2036 vaut −0,05 (1.64) contre −0,14 (retenu) : la différence est dans le bruit de mesure.
Désactiver l'anti-domination, le rattrapage, le retard de diffusion ou la réforme moteur ne change pas ce chiffre.

## Mesure de contrôle (30 graines × 10 saisons, comparée à la 1.64, mêmes graines)

Tous les indicateurs suivis par l'outil sont dans `donnees/nouvelle-ere/d292.md`. Résumé :

| Indicateur | Objectif | 1.64 | 1.65 | Sens |
| --- | --- | --- | --- | --- |
| Écart 1re–dernière voiture | 1,5 – 4 % | 1,24 % (31 % des saisons dans l'objectif) | **1,49 %** (45 %) | favorable, **objectif toujours pas atteint en moyenne (à 0,01 près)** |
| Écuries victorieuses par saison | 2 – 5 | 6,0 (39 %) | 5,7 (48 %) | favorable, encore au-dessus de l'objectif |
| Vainqueurs différents par saison | 3 – 8 | 8,1 (62 %) | 7,8 (68 %) | favorable |
| Part des victoires de l'écurie dominante | 35 – 80 % | 39 % (66 %) | 40 % (72 %) | favorable |
| Taux d'abandon | 5 – 15 % | 7 % | 7 % | neutre |
| Champions pilotes différents sur 10 saisons | 3 – 7 | 5,9 (93 %) | 5,6 (100 %) | favorable |
| Champions constructeurs différents | — | 5,1 | 5,2 | neutre |
| Plus longue série de titres constructeurs | — | 3,0 | 2,6 | neutre |
| Séries avec 5 titres consécutifs | 0 – 25 % | 3 % | 3 % | neutre |
| Titre ouvert avant la dernière manche | — | 34 % | 37 % | favorable |
| Dominations (≥ 120 points d'avance) | — | 9 % | 13 % | **défavorable** |
| Domination constructeurs (≥ 150 points) | — | 22 % | 22 % | neutre |
| Dernière écurie qui marque au moins 1 point | 40 – 90 % | 83 % | 76 % | **défavorable** (reste dans l'objectif) |
| Écuries sans victoire sur 10 saisons | — | 0,4 | 0,6 | **défavorable** (léger) |
| Plus forte progression d'une voiture dans la saison | — | 2,36 | 2,99 | neutre (le développement pèse plus) |
| Corrélation voiture ↔ points constructeurs | — | 0,64 | 0,67 | favorable (la voiture compte un peu plus) |
| Coéquipiers : écart à l'arrivée | — | 0,43 % | 0,43 % | neutre |

Tests : suite complète 760 / 760.

## Lecture franche

- Les voitures s'écartent davantage, comme demandé, et les réformes rebattent plus fort les cartes.
- L'objectif d'écart (1,5 %) n'est atteint qu'à la limite : une saison sur deux. Ce n'est pas encore définitif.
- Le revers : un peu plus de dominations (9 → 13 %) et une dernière écurie un peu plus souvent à zéro point.
- La hiérarchie de départ ne tient toujours pas sur 10 saisons (corrélation proche de 0). C'est voulu en partie (nouvelle ère), mais à suivre au lot 4.
