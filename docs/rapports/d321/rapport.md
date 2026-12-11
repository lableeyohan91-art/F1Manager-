# D-321 — Effet prévu d'un projet : partir de la version déjà en route (audit v1.74, point 9)

Rapport court (D-120 : mesures indicatives). Date : 11/12/2026. Avant : 1.89. Après : correction D-321.

## Constat du testeur

Le gain d'une pièce aéro montée ne fait qu'environ ×0,68 de l'effet prévu (châssis et suspensions : ×0,92).

## Cause mesurée (1.89)

Script `donnees/mesure.mts` : 8 graines × 3 saisons, toutes les écuries, environ 4 300 projets conçus. On compare l'effet annoncé au
lancement (l'écran, avant le clic) et le gain monté : l'efficacité de la nouvelle version moins celle de la pièce que la voiture 1
portait juste avant le montage.

| Évolution normale (1.89) | Montées | Gain monté ÷ annonce |
|---|---|---|
| Aéro, aucune autre version montée entre le lancement et le montage | 745 | ×1,13 |
| Aéro, une autre version de la même pièce montée entre-temps | 314 | **×0,51** |
| Châssis, aucune autre version montée | 461 | ×1,23 |
| Châssis, une autre version montée entre-temps | 131 | **×0,49** |

Un projet comble une part de l'écart entre la pièce de départ et la cible. Si une version déjà conçue (en attente ou en fabrication)
est montée avant la fin du projet, celui-ci part d'elle : l'écart restant est plus petit et le gain est environ moitié moindre.
L'écran, l'assistant et l'IA comptaient pourtant à partir de la pièce montée au lancement. Un joueur qui enchaîne les projets sur
les mêmes pièces, comme le testeur, tombe souvent dans ce cas.

## Correction

L'effet prévu (écran), le projet conseillé (assistant) et le choix de l'IA partent de la « version en route » : une version conçue,
en fabrication ou en réserve, non montée, que l'équipe estime meilleure que la pièce montée (`versionEnRoute`, `referenceProjet`).
L'écran l'indique : « La version N de cette pièce est déjà en route… Si vous ne la montez pas, le gain sera plus grand. »
Format de sauvegarde inchangé.

## Annonce contre gain monté, après la correction (mêmes graines)

| Évolution normale | Avant | Après |
|---|---|---|
| Aéro, toutes les pièces montées | ×0,90 | **×1,12** |
| Aéro, version en route au lancement | ×0,51 | ×1,03 |
| Châssis, toutes les pièces montées | ×0,99 | ×1,09 |
| Châssis, version en route au lancement | ×0,49 | ×0,86 |

Détail : `donnees/annonce-montage.txt`.

Il reste un surplus de ×1,1 à ×1,2 quand aucune version n'est en route. Il vient en grande partie d'un biais de sélection : seules les
versions jugées meilleures sont montées, les moins bonnes restent à l'atelier. Ce biais est encore plus fort pour les ambitieuses de
châssis (×1,7 à ×2,2 sur les pièces montées), car une ambitieuse qui déçoit est rarement montée. Ce n'est pas une erreur de l'annonce.

## Équilibrage 10 graines × 10 saisons (mêmes graines que la référence D-317 ×3,5)

Les versions 1.87 à 1.89 n'ont pas changé la simulation, donc la référence D-317 vaut pour la 1.89. Tableau complet de tous les
indicateurs : `donnees/comparaison-complete.md`.

**Défavorables**
- Écart entre la 1re et la dernière voiture : 1,58 → 1,79 (objectif 1,5 à 4).
- Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus : 0 % → 20 % (2 séries sur 10).
- Part des victoires de l'écurie dominante : 41 → 44 %.
- Écuries sans victoire sur 10 saisons : 0,4 → 0,6.
- Retournements à la dernière manche : 10 → 6 %.
- Domination constructeurs : 22 → 24 %.
- Champions pilotes différents : 5,2 → 6,3. C'est plus de variété, mais la part des séries dans l'objectif (3 à 7) passe de 100 à 80 %.

**Favorables**
- Dominations pilotes : 18 → 14 % (coéquipiers compris : 16 → 9 %).
- Changements de leader du championnat : 3,3 → 3,7.

**Neutres ou petits** : titre ouvert avant la dernière manche 34 → 33 %, remontées 10,8 → 10,6, plus forte progression d'une voiture
dans la saison 3,48 → 4,09.

Lecture : l'IA ne lance plus de projets sur une pièce dont une version est déjà en route. Elle développe donc plus efficacement, et
plus encore les écuries qui ont les moyens. La grille s'écarte un peu. Avec 10 graines, plusieurs de ces écarts restent dans le bruit
(une série de 5 titres consécutifs de plus ou de moins pèse 10 points de %).
