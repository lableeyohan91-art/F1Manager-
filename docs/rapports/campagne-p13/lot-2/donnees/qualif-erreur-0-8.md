# Rapport d’équilibrage — 30 graines × 10 saisons

Scénario grille-2026, graines 1 à 30, 300 saisons simulées en 2 057,6 s. Généré par `npm run equilibrage`.

> Rappel (D-040) : ce sont des **objectifs statistiques**, pas des limites. Le moteur ne lit aucun de ces indicateurs.

## Par saison

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 7,8 | 6,0 – 10,0 | 3,0 – 8,0 | 70 % | 7,8 |
| Écuries victorieuses par saison | 5,7 | 4,0 – 8,0 | 2,0 – 5,0 | 47 % | 5,7 |
| Part des victoires de l'écurie dominante | 41 % | 29 % – 60 % | 35 % – 80 % | 72 % | 40 % |
| Taux d’abandon par départ | 7 % | 5 % – 10 % | 5 % – 15 % | 96 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,53 | 0,77 – 2,49 | 1,50 – 4,00 | 50 % | 1,49 |
| Écart de points entre les deux premiers | 53 | 9 – 117 | — | — | 51 |
| Changements de leader du championnat | 3,4 | 0,0 – 7,0 | — | — | 3,3 |
| Doublés par saison (toutes écuries) | 2,5 | 0,0 – 5,0 | — | — | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,67 | 0,35 – 0,91 | — | — | 0,67 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 3,03 | 0,46 – 6,17 | — | — | 2,99 |
| Victoires inattendues par saison | 2,8 | 0,0 – 6,0 | — | — | 2,8 |
| Courses sous la pluie par saison | 1,5 | 0,0 – 3,0 | — | — | 1,5 |

## Par série de 10 saisons

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 5,7 | 4,0 – 7,0 | 3,0 – 7,0 | 93 % | 5,6 |
| Champions constructeurs différents sur 10 saisons | 5,0 | 3,0 – 7,0 | — | — | 5,2 |
| Plus longue série de titres constructeurs consécutifs | 2,7 | 2,0 – 4,0 | — | — | 2,6 |
| Écuries sans aucune victoire sur 10 saisons | 0,6 | 0,0 – 1,0 | — | — | 0,6 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 12,8 | 9,0 – 19,0 | — | — | 13,0 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 3,2 – 5,1 | — | — | 4,1 |
| Transitions de saison sans aucun changement d’étage (D-081) | 3 % | 0 % – 11 % | — | — | 3 % |

## Proportions, luttes pour le titre et coéquipiers

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 74 % | — | 40 % – 90 % | — | 76 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 7 % | — | 0 % – 25 % | — | 3 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 32 % | — | — | — | 37 % |
| Retournement à la dernière manche (le leader perd le titre) | 6 % | — | — | — | 10 % |
| Champion et vice-champion coéquipiers | 12 % | — | — | — | 11 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 5 % | — | — | — | 4 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 27 % | — | — | — | 33 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 10 % | — | — | — | 19 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 13 % | — | — | — | 13 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 59 | 11 – 125 | — | — | 55 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 20 % | — | — | — | 20 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 24 % | — | — | — | 22 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 12 % | — | — | — | 20 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 9 % | — | — | — | 11 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,38 – 0,48 | — | — | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,24 | 0,17 – 0,32 | — | — | 0,24 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,01 – 0,02 | — | — | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,32 – 0,38 | — | — | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 31 % | 20 % – 45 % | — | — | 31 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % – 0 % | — | — | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 69 % | 53 % – 83 % | — | — | 69 % |

## Compétitivité à toutes les positions (D-113)

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,71 – 0,93 | — | — | 0,83 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,88 – 0,97 | — | — | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,95 – 0,99 | — | — | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,67 | 1,09 – 2,27 | — | — | 1,69 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 43 % | 27 % – 59 % | — | — | 43 % |
| Pilotes : changements de position par concurrent sur la saison | 8,3 | 6,6 – 10,1 | — | — | 8,4 |
| Pilotes : écart moyen entre voisins (points) — haut | 30,7 | 18,2 – 45,6 | — | — | 29,9 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,9 | 8,6 – 23,1 | — | — | 15,0 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,1 | 2,3 – 7,6 | — | — | 5,2 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 99 % | 95 % – 100 % | — | — | 98 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 71 % – 86 % | — | — | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 50 % | 20 % – 80 % | — | — | 52 % |
| Pilotes : frontières raisonnablement disputées — milieu | 78 % | 57 % – 100 % | — | — | 77 % |
| Pilotes : frontières raisonnablement disputées — bas | 98 % | 89 % – 100 % | — | — | 97 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 0 % – 5 % | — | — | 1 % |
| Pilotes : positions déjà acquises — haut | 4 % | 0 % – 20 % | — | — | 4 % |
| Pilotes : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 37 % | 23 % – 55 % | — | — | 37 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 0 % – 5 % | — | — | 1 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,68 – 0,95 | — | — | 0,83 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,85 – 0,98 | — | — | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,93 – 0,99 | — | — | 0,97 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,78 | 0,36 – 1,27 | — | — | 0,80 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 18 % | 0 % – 36 % | — | — | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,4 | 3,5 – 7,6 | — | — | 5,4 |
| Constructeurs : écart moyen entre voisins (points) — haut | 69,2 | 36,5 – 106,0 | — | — | 68,6 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 36,9 | 18,5 – 55,3 | — | — | 36,1 |
| Constructeurs : écart moyen entre voisins (points) — bas | 19,7 | 3,5 – 39,5 | — | — | 20,2 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 94 % | 90 % – 100 % | — | — | 94 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 60 % | 50 % – 70 % | — | — | 60 % |
| Constructeurs : frontières raisonnablement disputées — haut | 42 % | 25 % – 75 % | — | — | 41 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 66 % | 50 % – 100 % | — | — | 67 % |
| Constructeurs : frontières raisonnablement disputées — bas | 84 % | 50 % – 100 % | — | — | 85 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 3 % | 0 % – 9 % | — | — | 2 % |
| Constructeurs : positions déjà acquises — haut | 7 % | 0 % – 25 % | — | — | 6 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 47 % | 27 % – 73 % | — | — | 49 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 0 % – 9 % | — | — | 3 % |

## Chronique d’exemple (graine 1)

**2027** — champion : Lando Noris
- Lando Noris (McLarren) remporte le titre avec 320 points et 6 victoires, 47 points devant Max Verstapen (Red Bul).
- McLarren décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Sakir.
- Victoire surprise de Max Verstapen (Red Bul) à Monacco.

**2028** — champion : Oscar Piastry
- Oscar Piastry (McLarren) remporte le titre avec 312 points et 5 victoires, 4 points devant Lewis Hammilton (Ferrary).
- Le titre s’est joué à quelques points : une des saisons les plus serrées.
- Retournement lors de la dernière manche : Oscar Piastry arrache le titre à Lewis Hammilton.
- Ferrary décroche le titre des constructeurs (17e titre de son histoire).
- Victoire surprise de Alexander Albonn (Wiliams) à Miamy.
- Victoire surprise de Max Verstapen (Red Bul) à Spielbergh.
- Victoire surprise de Max Verstapen (Red Bul) à Hungarorring.

**2029** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 341 points et 8 victoires, 125 points devant Oscar Piastry (Mercédes).
- Une domination sans partage.
- McLarren décroche le titre des constructeurs (12e titre de son histoire).
- Mercédes progresse de la 5e à la 2e place.
- Alpyne progresse de la 6e à la 3e place.
- Ferrary recule de la 1re à la 5e place.
- Wiliams recule de la 3e à la 7e place.

**2030** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 299 points et 6 victoires, 93 points devant Lando Noris (Ferrary).
- McLarren décroche le titre des constructeurs (13e titre de son histoire).
- Cadilac progresse de la 9e à la 6e place.
- Audy recule de la 6e à la 10e place.

**2031** — champion : Max Verstapen
- Max Verstapen (Wiliams) remporte le titre avec 265 points et 3 victoires, 37 points devant Kimi Antoneli (Red Bul).
- Le titre restait ouvert avant la dernière manche.
- Cadilac décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Gabriel Bortoletto (Audy) à Kyalamy.
- Victoire surprise de Kimi Antoneli (Red Bul) à Sakir.
- Victoire surprise de Oscar Piastry (Mercédes) à Monacco.
- Victoire surprise de Liam Lauson (Racing Buls) à Marinna Bay, sous la pluie.
- Victoire surprise de Théo Pourchère (Aston Martyn) à Lussail.
- Cadilac progresse de la 6e à la 1re place.
- Wiliams progresse de la 9e à la 2e place.
- Audy progresse de la 10e à la 4e place.
- McLarren recule de la 1re à la 6e place.
- Alpyne recule de la 2e à la 9e place.
- Ferrary recule de la 3e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

**2032** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 297 points et 7 victoires, 82 points devant Jack Grantham (Cadilac).
- La tête du championnat a changé 4 fois.
- Red Bul décroche le titre des constructeurs (7e titre de son histoire).
- Victoire surprise de Théo Pourchère (Aston Martyn) à Sakir.
- Racing Buls progresse de la 8e à la 3e place.
- Ferrary progresse de la 10e à la 4e place.
- Wiliams recule de la 2e à la 8e place.
- Mercédes recule de la 5e à la 10e place.

**2033** — champion : Kimi Antoneli
- Kimi Antoneli (Alpyne) remporte le titre avec 321 points et 8 victoires, 92 points devant Oscar Piastry (Ferrary).
- La tête du championnat a changé 7 fois.
- Alpyne décroche le titre des constructeurs (4e titre de son histoire).
- Alpyne progresse de la 7e à la 1re place.
- Wiliams progresse de la 8e à la 4e place.
- Red Bul recule de la 1re à la 7e place.
- Racing Buls recule de la 3e à la 9e place.
- Haass termine la saison sans marquer le moindre point.

**2034** — champion : Oscar Piastry
- Oscar Piastry (Ferrary) remporte le titre avec 228 points et 2 victoires, 8 points devant Kimi Antoneli (Alpyne).
- Le titre s’est joué à quelques points : une des saisons les plus serrées.
- Le titre restait ouvert avant la dernière manche.
- La tête du championnat a changé 10 fois.
- Cadilac décroche le titre des constructeurs (2e titre de son histoire).
- McLarren progresse de la 6e à la 2e place.
- Racing Buls progresse de la 9e à la 5e place.
- Wiliams recule de la 4e à la 8e place.

**2035** — champion : Kimi Antoneli
- Kimi Antoneli (Alpyne) remporte le titre avec 314 points et 8 victoires, 134 points devant Florian Wagner (Audy).
- Une domination sans partage.
- Alpyne décroche le titre des constructeurs (5e titre de son histoire).
- Wiliams progresse de la 8e à la 2e place.
- McLarren recule de la 2e à la 7e place.
- Ferrary recule de la 4e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

**2036** — champion : Kimi Antoneli
- Kimi Antoneli (Alpyne) remporte le titre avec 290 points et 6 victoires, 62 points devant Oscar Piastry (Cadilac).
- Cadilac décroche le titre des constructeurs (3e titre de son histoire).
- McLarren progresse de la 7e à la 4e place.
- Haass termine la saison sans marquer le moindre point.
- Mercédes, pourtant titrée par le passé, n’a remporté aucune course depuis 5 saisons.

