# Rapport d’équilibrage — 30 graines × 10 saisons

Scénario grille-2026, graines 1 à 30, 300 saisons simulées en 2 290,3 s. Généré par `npm run equilibrage`.

> Rappel (D-040) : ce sont des **objectifs statistiques**, pas des limites. Le moteur ne lit aucun de ces indicateurs.

## Par saison

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,1 | 6,0 – 10,0 | 3,0 – 8,0 | 62 % | 8,0 |
| Écuries victorieuses par saison | 6,0 | 4,0 – 8,0 | 2,0 – 5,0 | 39 % | 5,9 |
| Part des victoires de l'écurie dominante | 39 % | 25 % – 55 % | 35 % – 80 % | 66 % | 39 % |
| Taux d’abandon par départ | 7 % | 5 % – 10 % | 5 % – 15 % | 96 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,24 | 0,61 – 1,79 | 1,50 – 4,00 | 31 % | 1,22 |
| Écart de points entre les deux premiers | 49 | 7 – 107 | — | — | 46 |
| Changements de leader du championnat | 3,5 | 0,0 – 7,0 | — | — | 3,7 |
| Doublés par saison (toutes écuries) | 2,3 | 0,0 – 4,0 | — | — | 2,3 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,64 | 0,27 – 0,90 | — | — | 0,65 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,36 | 0,58 – 4,82 | — | — | 2,42 |
| Victoires inattendues par saison | 2,5 | 0,0 – 5,0 | — | — | 2,7 |
| Courses sous la pluie par saison | 1,5 | 0,0 – 3,0 | — | — | 1,5 |

## Par série de 10 saisons

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 5,9 | 5,0 – 7,0 | 3,0 – 7,0 | 93 % | 5,8 |
| Champions constructeurs différents sur 10 saisons | 5,1 | 4,0 – 7,0 | — | — | 4,7 |
| Plus longue série de titres constructeurs consécutifs | 3,0 | 2,0 – 4,0 | — | — | 3,1 |
| Écuries sans aucune victoire sur 10 saisons | 0,4 | — | — | — | 0,4 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,0 | 10,0 – 17,0 | — | — | 12,2 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 3,4 – 4,7 | — | — | 4,1 |
| Transitions de saison sans aucun changement d’étage (D-081) | 5 % | 0 % – 11 % | — | — | 4 % |

## Proportions, luttes pour le titre et coéquipiers

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 83 % | — | 40 % – 90 % | — | 86 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 3 % | — | 0 % – 25 % | — | 10 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 34 % | — | — | — | 40 % |
| Retournement à la dernière manche (le leader perd le titre) | 6 % | — | — | — | 11 % |
| Champion et vice-champion coéquipiers | 12 % | — | — | — | 11 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 3 % | — | — | — | 4 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 31 % | — | — | — | 36 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 13 % | — | — | — | 19 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 9 % | — | — | — | 9 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 53 | 8 – 114 | — | — | 52 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 21 % | — | — | — | 20 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 22 % | — | — | — | 20 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 15 % | — | — | — | 21 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 8 % | — | — | — | 6 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,39 – 0,49 | — | — | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,24 | 0,17 – 0,32 | — | — | 0,23 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,01 – 0,03 | — | — | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,33 – 0,38 | — | — | 0,36 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 31 % | 19 % – 46 % | — | — | 30 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % – 0 % | — | — | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 69 % | 53 % – 83 % | — | — | 70 % |

## Compétitivité à toutes les positions (D-113)

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,71 – 0,93 | — | — | 0,83 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,88 – 0,97 | — | — | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,95 – 0,99 | — | — | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,73 | 1,09 – 2,27 | — | — | 1,69 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 45 % | 27 % – 59 % | — | — | 44 % |
| Pilotes : changements de position par concurrent sur la saison | 8,6 | 7,0 – 10,2 | — | — | 8,6 |
| Pilotes : écart moyen entre voisins (points) — haut | 29,2 | 16,8 – 42,4 | — | — | 29,5 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,7 | 8,4 – 23,7 | — | — | 14,6 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,2 | 2,3 – 7,6 | — | — | 5,2 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 99 % | 95 % – 100 % | — | — | 99 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 71 % – 86 % | — | — | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 53 % | 20 % – 80 % | — | — | 51 % |
| Pilotes : frontières raisonnablement disputées — milieu | 77 % | 57 % – 100 % | — | — | 78 % |
| Pilotes : frontières raisonnablement disputées — bas | 98 % | 89 % – 100 % | — | — | 98 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 0 % – 5 % | — | — | 1 % |
| Pilotes : positions déjà acquises — haut | 4 % | 0 % – 20 % | — | — | 4 % |
| Pilotes : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 35 % | 18 % – 55 % | — | — | 36 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 0 % – 5 % | — | — | 1 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,68 – 0,95 | — | — | 0,84 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,85 – 0,98 | — | — | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,92 – 0,99 | — | — | 0,97 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,82 | 0,36 – 1,27 | — | — | 0,80 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 0 % – 36 % | — | — | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,7 | 3,7 – 7,6 | — | — | 5,5 |
| Constructeurs : écart moyen entre voisins (points) — haut | 67,2 | 34,0 – 102,3 | — | — | 67,9 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 33,1 | 17,5 – 51,3 | — | — | 33,5 |
| Constructeurs : écart moyen entre voisins (points) — bas | 22,5 | 4,0 – 45,5 | — | — | 20,8 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 90 % – 100 % | — | — | 95 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 61 % | 50 % – 80 % | — | — | 61 % |
| Constructeurs : frontières raisonnablement disputées — haut | 43 % | 0 % – 75 % | — | — | 42 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 70 % | 50 % – 100 % | — | — | 70 % |
| Constructeurs : frontières raisonnablement disputées — bas | 80 % | 50 % – 100 % | — | — | 81 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 0 % – 9 % | — | — | 2 % |
| Constructeurs : positions déjà acquises — haut | 6 % | 0 % – 25 % | — | — | 6 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 45 % | 27 % – 73 % | — | — | 46 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 0 % – 9 % | — | — | 3 % |

## Chronique d’exemple (graine 1)

**2027** — champion : Lando Noris
- Lando Noris (McLarren) remporte le titre avec 319 points et 6 victoires, 57 points devant Max Verstapen (Red Bul).
- McLarren décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Sakir.
- Victoire surprise de Max Verstapen (Red Bul) à Monacco.

**2028** — champion : Lewis Hammilton
- Lewis Hammilton (Ferrary) remporte le titre avec 348 points et 10 victoires, 88 points devant Oscar Piastry (McLarren).
- Ferrary décroche le titre des constructeurs (17e titre de son histoire).
- Victoire surprise de George Russel (Mercédes) à Spielbergh.
- Haass termine la saison sans marquer le moindre point.

**2029** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 329 points et 6 victoires, 102 points devant Pierre Gasli (Alpyne).
- Alpyne décroche le titre des constructeurs (4e titre de son histoire).
- Alpyne progresse de la 6e à la 1re place.
- Ferrary recule de la 1re à la 4e place.
- Wiliams recule de la 3e à la 7e place.

**2030** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 299 points et 4 victoires, 65 points devant Isack Hadjard (Alpyne).
- McLarren décroche le titre des constructeurs (12e titre de son histoire).
- Victoire surprise de Jack Grantham (Cadilac) à Shangai, sous la pluie.
- Victoire surprise de Lando Noris (Ferrary) à Gilles-Villeneuves.

**2031** — champion : Max Verstapen
- Max Verstapen (Wiliams) remporte le titre avec 302 points et 7 victoires, 79 points devant William Penrose (McLarren).
- Wiliams décroche le titre des constructeurs (10e titre de son histoire).
- Victoire surprise de Kimi Antoneli (Red Bul) à Gilles-Villeneuves.
- Victoire surprise de Gabriel Bortoletto (Audy) à Lussail.
- Wiliams progresse de la 9e à la 1re place.
- Cadilac progresse de la 7e à la 3e place.
- Racing Buls progresse de la 8e à la 4e place.
- Mercédes recule de la 4e à la 7e place.
- Alpyne recule de la 2e à la 9e place.
- Ferrary recule de la 3e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

**2032** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 266 points et 5 victoires, 31 points devant Oscar Piastry (Ferrary).
- Racing Buls décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Théo Pourchère (Aston Martyn) à Portimau.
- Racing Buls progresse de la 4e à la 1re place.
- Red Bul progresse de la 6e à la 3e place.
- Ferrary progresse de la 10e à la 4e place.
- Aston Martyn recule de la 5e à la 8e place.
- Wiliams recule de la 1re à la 9e place.
- Mercédes recule de la 7e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

**2033** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 380 points et 10 victoires, 176 points devant Pieter Janssens (McLarren).
- Une domination sans partage.
- Red Bul décroche le titre des constructeurs (7e titre de son histoire).
- Victoire surprise de Oscar Piastry (Ferrary) à Gilles-Villeneuves.
- Victoire surprise de Isack Hadjard (Alpyne) à Interlagoss.
- Aston Martyn progresse de la 8e à la 5e place.

**2034** — champion : Oscar Piastry
- Oscar Piastry (McLarren) remporte le titre avec 273 points et 5 victoires, 25 points devant Isack Hadjard (Racing Buls).
- McLarren décroche le titre des constructeurs (13e titre de son histoire).
- Cadilac progresse de la 7e à la 4e place.
- Aston Martyn recule de la 5e à la 9e place.

**2035** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 248 points et 5 victoires, 16 points devant Oscar Piastry (McLarren).
- Retournement lors de la dernière manche : Kimi Antoneli arrache le titre à Oscar Piastry.
- La tête du championnat a changé 8 fois.
- McLarren décroche le titre des constructeurs (14e titre de son histoire).
- Victoire surprise de Florian Wagner (Cadilac) à Shangai.
- Wiliams progresse de la 7e à la 4e place.
- Racing Buls recule de la 2e à la 5e place.
- Ferrary recule de la 5e à la 9e place.

**2036** — champion : Oscar Piastry
- Oscar Piastry (Racing Buls) remporte le titre avec 357 points et 10 victoires, 51 points devant Kimi Antoneli (McLarren).
- McLarren décroche le titre des constructeurs (15e titre de son histoire).
- Racing Buls progresse de la 5e à la 2e place.
- Alpyne progresse de la 7e à la 3e place.
- Aston Martyn progresse de la 8e à la 4e place.
- Red Bul recule de la 2e à la 8e place.

