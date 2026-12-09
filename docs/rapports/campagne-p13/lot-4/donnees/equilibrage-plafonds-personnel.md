# Rapport d’équilibrage — 30 graines × 10 saisons

Scénario grille-2026, graines 1 à 30, 300 saisons simulées en 1 930,3 s. Généré par `npm run equilibrage`.

> Rappel (D-040) : ce sont des **objectifs statistiques**, pas des limites. Le moteur ne lit aucun de ces indicateurs.

## Par saison

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,1 | 6,0 – 10,0 | 3,0 – 8,0 | 61 % | 7,9 |
| Écuries victorieuses par saison | 5,9 | 4,0 – 8,0 | 2,0 – 5,0 | 45 % | 5,8 |
| Part des victoires de l'écurie dominante | 39 % | 29 % – 55 % | 35 % – 80 % | 70 % | 39 % |
| Taux d’abandon par départ | 7 % | 5 % – 9 % | 5 % – 15 % | 94 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,28 | 0,58 – 1,84 | 1,50 – 4,00 | 33 % | 1,33 |
| Écart de points entre les deux premiers | 49 | 6 – 113 | — | — | 45 |
| Changements de leader du championnat | 3,6 | 0,0 – 7,0 | — | — | 3,5 |
| Doublés par saison (toutes écuries) | 2,3 | 0,0 – 5,0 | — | — | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,65 | 0,25 – 0,91 | — | — | 0,64 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,90 | 0,39 – 6,01 | — | — | 2,94 |
| Victoires inattendues par saison | 2,7 | 0,0 – 6,0 | — | — | 2,9 |
| Courses sous la pluie par saison | 1,5 | 0,0 – 3,0 | — | — | 1,5 |

## Par série de 10 saisons

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 6,1 | 5,0 – 8,0 | 3,0 – 7,0 | 83 % | 6,1 |
| Champions constructeurs différents sur 10 saisons | 5,1 | 4,0 – 7,0 | — | — | 5,3 |
| Plus longue série de titres constructeurs consécutifs | 3,1 | 2,0 – 5,0 | — | — | 2,8 |
| Écuries sans aucune victoire sur 10 saisons | 0,2 | — | — | — | 0,5 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,4 | 9,0 – 17,0 | — | — | 13,6 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 3,7 – 4,9 | — | — | 4,1 |
| Transitions de saison sans aucun changement d’étage (D-081) | 5 % | 0 % – 22 % | — | — | 4 % |

## Proportions, luttes pour le titre et coéquipiers

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 86 % | — | 40 % – 90 % | — | 84 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 10 % | — | 0 % – 25 % | — | 7 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 38 % | — | — | — | 41 % |
| Retournement à la dernière manche (le leader perd le titre) | 8 % | — | — | — | 11 % |
| Champion et vice-champion coéquipiers | 9 % | — | — | — | 12 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 3 % | — | — | — | 4 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 35 % | — | — | — | 37 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 14 % | — | — | — | 16 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 10 % | — | — | — | 10 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 53 | 7 – 119 | — | — | 50 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 21 % | — | — | — | 24 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 16 % | — | — | — | 18 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 16 % | — | — | — | 17 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 8 % | — | — | — | 7 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,39 – 0,49 | — | — | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,24 | 0,17 – 0,32 | — | — | 0,24 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,01 – 0,02 | — | — | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,33 – 0,38 | — | — | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 31 % | 19 % – 45 % | — | — | 31 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % – 0 % | — | — | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 69 % | 54 % – 82 % | — | — | 69 % |

## Compétitivité à toutes les positions (D-113)

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,70 – 0,93 | — | — | 0,83 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,88 – 0,97 | — | — | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,95 – 0,99 | — | — | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,71 | 1,18 – 2,36 | — | — | 1,73 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 45 % | 27 % – 59 % | — | — | 45 % |
| Pilotes : changements de position par concurrent sur la saison | 8,6 | 6,9 – 10,4 | — | — | 8,6 |
| Pilotes : écart moyen entre voisins (points) — haut | 29,3 | 16,2 – 43,2 | — | — | 29,5 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,8 | 9,0 – 22,9 | — | — | 14,7 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,2 | 2,3 – 7,6 | — | — | 5,1 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 95 % – 100 % | — | — | 99 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 71 % – 86 % | — | — | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 53 % | 20 % – 80 % | — | — | 53 % |
| Pilotes : frontières raisonnablement disputées — milieu | 78 % | 57 % – 100 % | — | — | 78 % |
| Pilotes : frontières raisonnablement disputées — bas | 98 % | 89 % – 100 % | — | — | 98 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 0 % – 5 % | — | — | 1 % |
| Pilotes : positions déjà acquises — haut | 4 % | 0 % – 20 % | — | — | 3 % |
| Pilotes : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 35 % | 18 % – 50 % | — | — | 35 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 0 % – 5 % | — | — | 1 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,71 – 0,95 | — | — | 0,83 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,84 – 0,98 | — | — | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,93 – 0,99 | — | — | 0,96 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,83 | 0,36 – 1,27 | — | — | 0,83 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 0 % – 36 % | — | — | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,5 | 3,7 – 7,3 | — | — | 5,5 |
| Constructeurs : écart moyen entre voisins (points) — haut | 66,3 | 36,8 – 100,0 | — | — | 68,2 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 35,6 | 18,5 – 55,3 | — | — | 35,3 |
| Constructeurs : écart moyen entre voisins (points) — bas | 19,6 | 4,0 – 40,0 | — | — | 18,5 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 90 % – 100 % | — | — | 95 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 61 % | 50 % – 70 % | — | — | 61 % |
| Constructeurs : frontières raisonnablement disputées — haut | 43 % | 25 % – 75 % | — | — | 43 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 66 % | 50 % – 100 % | — | — | 68 % |
| Constructeurs : frontières raisonnablement disputées — bas | 85 % | 50 % – 100 % | — | — | 85 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 0 % – 9 % | — | — | 2 % |
| Constructeurs : positions déjà acquises — haut | 5 % | 0 % – 25 % | — | — | 5 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 46 % | 27 % – 73 % | — | — | 46 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 0 % – 9 % | — | — | 3 % |

## Chronique d’exemple (graine 1)

**2027** — champion : Lando Noris
- Lando Noris (McLarren) remporte le titre avec 341 points et 8 victoires, 77 points devant Max Verstapen (Red Bul).
- McLarren décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Sakir.
- Victoire surprise de Max Verstapen (Red Bul) à Monacco.
- Victoire surprise de Alexander Albonn (Wiliams) à Hermanos Rodrigues.

**2028** — champion : Oscar Piastry
- Oscar Piastry (McLarren) remporte le titre avec 359 points et 9 victoires, 74 points devant Lewis Hammilton (Ferrary).
- La tête du championnat a changé 5 fois.
- McLarren décroche le titre des constructeurs (12e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Hungarorring.
- Victoire surprise de Max Verstapen (Red Bul) à Marinna Bay.
- Racing Buls termine la saison sans marquer le moindre point.

**2029** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 363 points et 10 victoires, 142 points devant Oscar Piastry (Mercédes).
- Une domination sans partage.
- McLarren décroche le titre des constructeurs (13e titre de son histoire).
- Mercédes progresse de la 5e à la 2e place.

**2030** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 338 points et 7 victoires, 123 points devant Lando Noris (Ferrary).
- Une domination sans partage.
- McLarren décroche le titre des constructeurs (14e titre de son histoire).
- Victoire surprise de Oliver Bearmann (Haass) à Gilles-Villeneuves.
- Wiliams recule de la 3e à la 6e place.
- Audy recule de la 8e à la 11e place.

**2031** — champion : Max Verstapen
- Max Verstapen (Wiliams) remporte le titre avec 325 points et 9 victoires, 91 points devant Kimi Antoneli (Red Bul).
- Wiliams décroche le titre des constructeurs (10e titre de son histoire).
- Victoire surprise de William Penrose (McLarren) à Hungarorring.
- Wiliams progresse de la 6e à la 1re place.
- Cadilac progresse de la 8e à la 4e place.
- McLarren recule de la 1re à la 5e place.
- Ferrary recule de la 2e à la 7e place.
- Audy progresse de la 11e à la 8e place.

**2032** — champion : Oscar Piastry
- Oscar Piastry (Ferrary) remporte le titre avec 260 points et 6 victoires, 30 points devant Kimi Antoneli (Red Bul).
- Le titre restait ouvert avant la dernière manche.
- La tête du championnat a changé 6 fois.
- Ferrary décroche le titre des constructeurs (17e titre de son histoire).
- Victoire surprise de Oscar Piastry (Ferrary) à Kyalamy.
- Victoire surprise de Oscar Piastry (Ferrary) à Monacco.
- Ferrary progresse de la 7e à la 1re place.
- Audy progresse de la 8e à la 2e place.
- Wiliams recule de la 1re à la 4e place.
- Alpyne progresse de la 9e à la 6e place.
- McLarren recule de la 5e à la 8e place.
- Mercédes recule de la 2e à la 9e place.

**2033** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 345 points et 6 victoires, 159 points devant Isack Hadjard (Alpyne).
- Une domination sans partage.
- Red Bul décroche le titre des constructeurs (7e titre de son histoire).
- Victoire surprise de Oliver Bearmann (Haass) à Silverston, sous la pluie.
- Victoire surprise de Pieter Janssens (Ferrary) à Madrit.
- Alpyne progresse de la 6e à la 2e place.
- Ferrary recule de la 1re à la 4e place.
- Audy recule de la 2e à la 5e place.
- Haass progresse de la 11e à la 8e place.

**2034** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 246 points et 3 victoires, 57 points devant Daan Vos (Wiliams).
- La tête du championnat a changé 8 fois.
- Wiliams décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de William Penrose (McLarren) à Silverston.
- Victoire surprise de William Penrose (McLarren) à Sepanng.
- Cadilac progresse de la 6e à la 2e place.
- Racing Buls progresse de la 11e à la 7e place.
- Alpyne recule de la 2e à la 8e place.
- Haass recule de la 8e à la 11e place.

**2035** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 233 points et 5 victoires, 46 points devant Oscar Piastry (Cadilac).
- Le titre restait ouvert avant la dernière manche.
- Red Bul décroche le titre des constructeurs (8e titre de son histoire).
- Victoire surprise de Oscar Piastry (Cadilac) à Monacco.
- Victoire surprise de Oliver Bearmann (Haass) à Sepanng, sous la pluie.
- Victoire surprise de Arvid Linblad (Racing Buls) à Marinna Bay.
- Audy progresse de la 6e à la 2e place.
- Wiliams recule de la 1re à la 4e place.
- Alpyne progresse de la 8e à la 5e place.
- Mercédes progresse de la 10e à la 7e place.
- Ferrary recule de la 4e à la 10e place.

**2036** — champion : Arvid Linblad
- Arvid Linblad (Racing Buls) remporte le titre avec 293 points et 7 victoires, 18 points devant Kimi Antoneli (Wiliams).
- Le titre restait ouvert avant la dernière manche.
- La tête du championnat a changé 7 fois.
- Racing Buls décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Gabriel Bortoletto (Audy) à Albert Parc.
- Victoire surprise de Mateus Machado (Audy) à Suzuca.
- Victoire surprise de Oscar Piastry (Red Bul) à Silverston.
- Racing Buls progresse de la 8e à la 1re place.
- Ferrary progresse de la 10e à la 4e place.
- Cadilac recule de la 3e à la 6e place.
- Red Bul recule de la 1re à la 7e place.
- Alpyne recule de la 5e à la 8e place.
- Mercédes recule de la 7e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

