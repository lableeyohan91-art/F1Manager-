# Rapport d’équilibrage — 30 graines × 10 saisons

Scénario grille-2026, graines 1 à 30, 300 saisons simulées en 2 038,6 s. Généré par `npm run equilibrage`.

> Rappel (D-040) : ce sont des **objectifs statistiques**, pas des limites. Le moteur ne lit aucun de ces indicateurs.

## Par saison

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,0 | 6,0 – 11,0 | 3,0 – 8,0 | 64 % | 7,8 |
| Écuries victorieuses par saison | 5,7 | 4,0 – 8,0 | 2,0 – 5,0 | 46 % | 5,7 |
| Part des victoires de l'écurie dominante | 40 % | 25 % – 57 % | 35 % – 80 % | 68 % | 40 % |
| Taux d’abandon par départ | 7 % | 5 % – 10 % | 5 % – 15 % | 96 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,47 | 0,66 – 2,23 | 1,50 – 4,00 | 46 % | 1,49 |
| Écart de points entre les deux premiers | 51 | 5 – 115 | — | — | 51 |
| Changements de leader du championnat | 3,6 | 0,0 – 7,0 | — | — | 3,3 |
| Doublés par saison (toutes écuries) | 2,4 | 0,0 – 5,0 | — | — | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,68 | 0,35 – 0,91 | — | — | 0,67 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 3,00 | 0,55 – 6,15 | — | — | 2,99 |
| Victoires inattendues par saison | 2,9 | 1,0 – 6,0 | — | — | 2,8 |
| Courses sous la pluie par saison | 1,5 | 0,0 – 3,0 | — | — | 1,5 |

## Par série de 10 saisons

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 6,0 | 4,0 – 8,0 | 3,0 – 7,0 | 77 % | 5,6 |
| Champions constructeurs différents sur 10 saisons | 5,3 | 4,0 – 7,0 | — | — | 5,2 |
| Plus longue série de titres constructeurs consécutifs | 2,7 | 2,0 – 4,0 | — | — | 2,6 |
| Écuries sans aucune victoire sur 10 saisons | 0,6 | 0,0 – 1,0 | — | — | 0,6 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 12,7 | 9,0 – 17,0 | — | — | 13,0 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 3,4 – 4,9 | — | — | 4,1 |
| Transitions de saison sans aucun changement d’étage (D-081) | 4 % | 0 % – 22 % | — | — | 3 % |

## Proportions, luttes pour le titre et coéquipiers

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 77 % | — | 40 % – 90 % | — | 76 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 3 % | — | 0 % – 25 % | — | 3 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 36 % | — | — | — | 37 % |
| Retournement à la dernière manche (le leader perd le titre) | 10 % | — | — | — | 10 % |
| Champion et vice-champion coéquipiers | 8 % | — | — | — | 11 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 2 % | — | — | — | 4 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 34 % | — | — | — | 33 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 17 % | — | — | — | 19 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 11 % | — | — | — | 13 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 54 | 5 – 125 | — | — | 55 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 19 % | — | — | — | 20 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 19 % | — | — | — | 22 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 18 % | — | — | — | 20 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 8 % | — | — | — | 11 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,38 – 0,47 | — | — | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,23 | 0,17 – 0,31 | — | — | 0,24 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,01 – 0,02 | — | — | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,33 – 0,38 | — | — | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 30 % | 19 % – 45 % | — | — | 31 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % – 0 % | — | — | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 70 % | 56 % – 83 % | — | — | 69 % |

## Compétitivité à toutes les positions (D-113)

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,72 – 0,92 | — | — | 0,83 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,89 – 0,97 | — | — | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,95 – 0,99 | — | — | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,64 | 1,00 – 2,27 | — | — | 1,69 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 42 % | 27 % – 59 % | — | — | 43 % |
| Pilotes : changements de position par concurrent sur la saison | 8,3 | 6,5 – 10,1 | — | — | 8,4 |
| Pilotes : écart moyen entre voisins (points) — haut | 30,1 | 17,0 – 43,6 | — | — | 29,9 |
| Pilotes : écart moyen entre voisins (points) — milieu | 15,1 | 8,7 – 23,0 | — | — | 15,0 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,1 | 2,3 – 7,7 | — | — | 5,2 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 95 % – 100 % | — | — | 98 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 79 % | 71 % – 86 % | — | — | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 50 % | 20 % – 80 % | — | — | 52 % |
| Pilotes : frontières raisonnablement disputées — milieu | 77 % | 57 % – 100 % | — | — | 77 % |
| Pilotes : frontières raisonnablement disputées — bas | 97 % | 89 % – 100 % | — | — | 97 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 0 % – 5 % | — | — | 1 % |
| Pilotes : positions déjà acquises — haut | 4 % | 0 % – 20 % | — | — | 4 % |
| Pilotes : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 39 % | 23 % – 59 % | — | — | 37 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 0 % – 5 % | — | — | 1 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,85 | 0,72 – 0,95 | — | — | 0,83 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,94 | 0,87 – 0,99 | — | — | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,94 – 0,99 | — | — | 0,97 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,71 | 0,18 – 1,27 | — | — | 0,80 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 15 % | 0 % – 36 % | — | — | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,2 | 3,4 – 7,3 | — | — | 5,4 |
| Constructeurs : écart moyen entre voisins (points) — haut | 68,6 | 32,8 – 104,8 | — | — | 68,6 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 36,7 | 19,5 – 54,8 | — | — | 36,1 |
| Constructeurs : écart moyen entre voisins (points) — bas | 18,4 | 3,0 – 39,5 | — | — | 20,2 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 90 % – 100 % | — | — | 94 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 59 % | 50 % – 70 % | — | — | 60 % |
| Constructeurs : frontières raisonnablement disputées — haut | 40 % | 25 % – 75 % | — | — | 41 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 64 % | 50 % – 100 % | — | — | 67 % |
| Constructeurs : frontières raisonnablement disputées — bas | 86 % | 50 % – 100 % | — | — | 85 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 0 % – 9 % | — | — | 2 % |
| Constructeurs : positions déjà acquises — haut | 6 % | 0 % – 25 % | — | — | 6 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % – 0 % | — | — | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 50 % | 27 % – 73 % | — | — | 49 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 0 % – 9 % | — | — | 3 % |

## Chronique d’exemple (graine 1)

**2027** — champion : Lando Noris
- Lando Noris (McLarren) remporte le titre avec 351 points et 10 victoires, 114 points devant Oscar Piastry (McLarren).
- McLarren décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Sakir.
- Victoire surprise de Max Verstapen (Red Bul) à Monacco.

**2028** — champion : Oscar Piastry
- Oscar Piastry (McLarren) remporte le titre avec 356 points et 8 victoires, 45 points devant Lewis Hammilton (Ferrary).
- Ferrary décroche le titre des constructeurs (17e titre de son histoire).
- Victoire surprise de Alexander Albonn (Wiliams) à Miamy.
- Victoire surprise de Gabriel Bortoletto (Audy) à Spa-Francorchamp.
- Victoire surprise de Max Verstapen (Red Bul) à Marinna Bay.

**2029** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 320 points et 6 victoires, 75 points devant Lando Noris (Red Bul).
- McLarren décroche le titre des constructeurs (12e titre de son histoire).
- Mercédes progresse de la 5e à la 2e place.
- Alpyne progresse de la 6e à la 3e place.
- Ferrary recule de la 1re à la 5e place.
- Wiliams recule de la 3e à la 6e place.

**2030** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 334 points et 9 victoires, 100 points devant Oscar Piastry (Mercédes).
- McLarren décroche le titre des constructeurs (13e titre de son histoire).
- Victoire surprise de Riley Fletcher (Red Bul) à Jedda.
- Cadilac progresse de la 9e à la 5e place.
- Red Bul recule de la 4e à la 7e place.

**2031** — champion : Max Verstapen
- Max Verstapen (Wiliams) remporte le titre avec 342 points et 9 victoires, 117 points devant Kimi Antoneli (Red Bul).
- Wiliams décroche le titre des constructeurs (10e titre de son histoire).
- Victoire surprise de Kimi Antoneli (Red Bul) à Sakir.
- Victoire surprise de Kimi Antoneli (Red Bul) à Gilles-Villeneuves.
- Victoire surprise de Oscar Piastry (Mercédes) à Paul-Ricar.
- Victoire surprise de William Penrose (McLarren) à Hungarorring.
- Victoire surprise de Oscar Piastry (Mercédes) à Monzza.
- Wiliams progresse de la 6e à la 1re place.
- Cadilac progresse de la 5e à la 2e place.
- Red Bul progresse de la 7e à la 4e place.
- Aston Martyn progresse de la 8e à la 5e place.
- Audy progresse de la 10e à la 6e place.
- McLarren recule de la 1re à la 8e place.
- Ferrary recule de la 4e à la 9e place.
- Alpyne recule de la 2e à la 10e place.
- Haass termine la saison sans marquer le moindre point.

**2032** — champion : Oscar Piastry
- Oscar Piastry (Ferrary) remporte le titre avec 308 points et 8 victoires, 86 points devant Kimi Antoneli (Red Bul).
- Ferrary décroche le titre des constructeurs (18e titre de son histoire).
- Ferrary progresse de la 9e à la 1re place.
- Audy progresse de la 6e à la 3e place.
- Alpyne progresse de la 10e à la 4e place.
- Wiliams recule de la 1re à la 5e place.
- Cadilac recule de la 2e à la 7e place.
- Aston Martyn recule de la 5e à la 8e place.
- Mercédes recule de la 3e à la 9e place.
- Haass termine la saison sans marquer le moindre point.

**2033** — champion : Kimi Antoneli
- Kimi Antoneli (Alpyne) remporte le titre avec 335 points et 8 victoires, 108 points devant Oscar Piastry (Ferrary).
- Alpyne décroche le titre des constructeurs (4e titre de son histoire).
- Victoire surprise de Kimi Antoneli (Alpyne) à Kyalamy.
- Victoire surprise de Gabriel Bortoletto (Audy) à Silverston, sous la pluie.
- Alpyne progresse de la 4e à la 1re place.
- Aston Martyn progresse de la 8e à la 2e place.
- Red Bul recule de la 2e à la 8e place.
- Haass termine la saison sans marquer le moindre point.

**2034** — champion : Arvid Linblad
- Arvid Linblad (Racing Buls) remporte le titre avec 250 points et 4 victoires, 32 points devant Théo Pourchère (Ferrary).
- La tête du championnat a changé 4 fois.
- Alpyne décroche le titre des constructeurs (5e titre de son histoire).
- Victoire surprise de Jack Grantham (Cadilac) à Albert Parc.
- Cadilac progresse de la 7e à la 3e place.
- Aston Martyn recule de la 2e à la 6e place.

**2035** — champion : Oscar Piastry
- Oscar Piastry (Cadilac) remporte le titre avec 225 points et 3 victoires, 15 points devant Kimi Antoneli (Alpyne).
- Le titre restait ouvert avant la dernière manche.
- La tête du championnat a changé 8 fois.
- Cadilac décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Oscar Piastry (Cadilac) à Monacco.
- Audy progresse de la 7e à la 4e place.
- Mercédes progresse de la 10e à la 7e place.
- Ferrary recule de la 4e à la 8e place.

**2036** — champion : Kimi Antoneli
- Kimi Antoneli (Ferrary) remporte le titre avec 298 points et 8 victoires, 60 points devant Oscar Piastry (Alpyne).
- La tête du championnat a changé 4 fois.
- Racing Buls décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Kimi Antoneli (Ferrary) à Albert Parc.
- Victoire surprise de Kimi Antoneli (Ferrary) à Suzuca.
- Victoire surprise de Théo Pourchère (Cadilac) à Sakir.
- Victoire surprise de Jack Grantham (Cadilac) à Jedda.
- Ferrary progresse de la 8e à la 3e place.
- Cadilac recule de la 1re à la 4e place.
- Audy recule de la 4e à la 8e place.
- McLarren, pourtant titrée par le passé, n’a remporté aucune course depuis 5 saisons.

