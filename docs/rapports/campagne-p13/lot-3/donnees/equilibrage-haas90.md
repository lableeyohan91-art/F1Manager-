# Rapport d’équilibrage — 30 graines × 10 saisons

Scénario grille-2026, graines 1 à 30, 300 saisons simulées en 2 193,7 s. Généré par `npm run equilibrage`.

> Rappel (D-040) : ce sont des **objectifs statistiques**, pas des limites. Le moteur ne lit aucun de ces indicateurs.

## Par saison

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 7,9 | 6,0 – 10,0 | 3,0 – 8,0 | 67 % | 7,8 |
| Écuries victorieuses par saison | 5,8 | 4,0 – 8,0 | 2,0 – 5,0 | 44 % | 5,7 |
| Part des victoires de l'écurie dominante | 39 % | 25 % – 55 % | 35 % – 80 % | 63 % | 40 % |
| Taux d’abandon par départ | 7 % | 5 % – 9 % | 5 % – 15 % | 95 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,33 | 0,54 – 2,28 | 1,50 – 4,00 | 38 % | 1,49 |
| Écart de points entre les deux premiers | 45 | 7 – 107 | — | — | 51 |
| Changements de leader du championnat | 3,5 | 0,0 – 7,0 | — | — | 3,3 |
| Doublés par saison (toutes écuries) | 2,4 | 0,0 – 5,0 | — | — | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,64 | 0,22 – 0,90 | — | — | 0,67 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,94 | 0,65 – 5,99 | — | — | 2,99 |
| Victoires inattendues par saison | 2,9 | 0,0 – 6,0 | — | — | 2,8 |
| Courses sous la pluie par saison | 1,5 | 0,0 – 3,0 | — | — | 1,5 |

## Par série de 10 saisons

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 6,1 | 5,0 – 8,0 | 3,0 – 7,0 | 87 % | 5,6 |
| Champions constructeurs différents sur 10 saisons | 5,3 | 4,0 – 6,0 | — | — | 5,2 |
| Plus longue série de titres constructeurs consécutifs | 2,8 | 2,0 – 4,0 | — | — | 2,6 |
| Écuries sans aucune victoire sur 10 saisons | 0,5 | 0,0 – 1,0 | — | — | 0,6 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,6 | 10,0 – 17,0 | — | — | 13,0 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 3,7 – 5,0 | — | — | 4,1 |
| Transitions de saison sans aucun changement d’étage (D-081) | 4 % | 0 % – 11 % | — | — | 3 % |

## Proportions, luttes pour le titre et coéquipiers

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 84 % | — | 40 % – 90 % | — | 76 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 7 % | — | 0 % – 25 % | — | 3 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 41 % | — | — | — | 37 % |
| Retournement à la dernière manche (le leader perd le titre) | 11 % | — | — | — | 10 % |
| Champion et vice-champion coéquipiers | 12 % | — | — | — | 11 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 4 % | — | — | — | 4 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 37 % | — | — | — | 33 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 16 % | — | — | — | 19 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 10 % | — | — | — | 13 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 50 | 8 – 120 | — | — | 55 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 24 % | — | — | — | 20 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 18 % | — | — | — | 22 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 17 % | — | — | — | 20 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 7 % | — | — | — | 11 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,39 – 0,48 | — | — | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,24 | 0,17 – 0,31 | — | — | 0,24 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,01 – 0,03 | — | — | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,33 – 0,38 | — | — | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 31 % | 20 % – 43 % | — | — | 31 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % – 0 % | — | — | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 69 % | 56 % – 82 % | — | — | 69 % |

## Compétitivité à toutes les positions (D-113)

| Indicateur | Moyenne | 10 % – 90 % | Objectif | Dans l’objectif | Référence P3 |
| --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,71 – 0,92 | — | — | 0,83 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,87 – 0,97 | — | — | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,95 – 0,99 | — | — | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,73 | 1,09 – 2,45 | — | — | 1,69 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 45 % | 27 % – 64 % | — | — | 43 % |
| Pilotes : changements de position par concurrent sur la saison | 8,6 | 6,6 – 10,3 | — | — | 8,4 |
| Pilotes : écart moyen entre voisins (points) — haut | 29,5 | 17,0 – 44,0 | — | — | 29,9 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,7 | 8,6 – 22,9 | — | — | 15,0 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,1 | 2,2 – 7,3 | — | — | 5,2 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 99 % | 95 % – 100 % | — | — | 98 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 71 % – 86 % | — | — | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 53 % | 20 % – 80 % | — | — | 52 % |
| Pilotes : frontières raisonnablement disputées — milieu | 78 % | 57 % – 100 % | — | — | 77 % |
| Pilotes : frontières raisonnablement disputées — bas | 98 % | 89 % – 100 % | — | — | 97 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 0 % – 5 % | — | — | 1 % |
| Pilotes : positions déjà acquises — haut | 3 % | 0 % – 20 % | — | — | 4 % |
| Pilotes : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 35 % | 18 % – 55 % | — | — | 37 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 0 % – 5 % | — | — | 1 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,66 – 0,95 | — | — | 0,83 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,83 – 0,98 | — | — | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,93 – 0,99 | — | — | 0,97 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,83 | 0,36 – 1,45 | — | — | 0,80 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 0 % – 45 % | — | — | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,5 | 3,5 – 7,5 | — | — | 5,4 |
| Constructeurs : écart moyen entre voisins (points) — haut | 68,2 | 34,3 – 103,3 | — | — | 68,6 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 35,3 | 18,3 – 52,8 | — | — | 36,1 |
| Constructeurs : écart moyen entre voisins (points) — bas | 18,5 | 3,0 – 37,0 | — | — | 20,2 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 90 % – 100 % | — | — | 94 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 61 % | 50 % – 80 % | — | — | 60 % |
| Constructeurs : frontières raisonnablement disputées — haut | 43 % | 25 % – 75 % | — | — | 41 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 68 % | 50 % – 100 % | — | — | 67 % |
| Constructeurs : frontières raisonnablement disputées — bas | 85 % | 50 % – 100 % | — | — | 85 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 0 % – 9 % | — | — | 2 % |
| Constructeurs : positions déjà acquises — haut | 5 % | 0 % – 25 % | — | — | 6 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | — | — | — | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | — | — | — | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 46 % | 27 % – 73 % | — | — | 49 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 0 % – 9 % | — | — | 3 % |

## Chronique d’exemple (graine 1)

**2027** — champion : Lando Noris
- Lando Noris (McLarren) remporte le titre avec 322 points et 5 victoires, 47 points devant Max Verstapen (Red Bul).
- McLarren décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Max Verstapen (Red Bul) à Sakir.
- Victoire surprise de Max Verstapen (Red Bul) à Monacco.

**2028** — champion : Oscar Piastry
- Oscar Piastry (McLarren) remporte le titre avec 329 points et 5 victoires, 42 points devant Lewis Hammilton (Ferrary).
- McLarren décroche le titre des constructeurs (12e titre de son histoire).
- Victoire surprise de Kimi Antoneli (Mercédes) à Suzuca, sous la pluie.
- Victoire surprise de Max Verstapen (Red Bul) à Marinna Bay.
- Audy progresse de la 11e à la 6e place.

**2029** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 355 points et 10 victoires, 112 points devant Lando Noris (Red Bul).
- McLarren décroche le titre des constructeurs (13e titre de son histoire).
- Victoire surprise de Isack Hadjard (Alpyne) à Jedda.
- Victoire surprise de Oliver Bearmann (Haass) à Monacco.
- Mercédes progresse de la 5e à la 2e place.
- Alpyne progresse de la 8e à la 5e place.
- Ferrary recule de la 2e à la 6e place.
- Audy recule de la 6e à la 9e place.

**2030** — champion : Max Verstapen
- Max Verstapen (McLarren) remporte le titre avec 288 points et 6 victoires, 67 points devant Lando Noris (Ferrary).
- McLarren décroche le titre des constructeurs (14e titre de son histoire).
- Ferrary progresse de la 6e à la 3e place.
- Cadilac progresse de la 10e à la 6e place.
- Wiliams recule de la 4e à la 9e place.

**2031** — champion : Max Verstapen
- Max Verstapen (Wiliams) remporte le titre avec 262 points et 6 victoires, 26 points devant Kimi Antoneli (Red Bul).
- Le titre restait ouvert avant la dernière manche.
- Wiliams décroche le titre des constructeurs (10e titre de son histoire).
- Victoire surprise de Kimi Antoneli (Red Bul) à Sakir.
- Victoire surprise de William Penrose (McLarren) à Portimau.
- Wiliams progresse de la 9e à la 1re place.
- Cadilac progresse de la 6e à la 2e place.
- McLarren recule de la 1re à la 6e place.
- Ferrary recule de la 3e à la 11e place.

**2032** — champion : Oscar Piastry
- Oscar Piastry (Wiliams) remporte le titre avec 286 points et 5 victoires, 1 point devant Kimi Antoneli (Red Bul).
- Le titre s’est joué à quelques points : une des saisons les plus serrées.
- Retournement lors de la dernière manche : Oscar Piastry arrache le titre à Kimi Antoneli.
- La tête du championnat a changé 5 fois.
- Red Bul décroche le titre des constructeurs (7e titre de son histoire).
- Victoire surprise de Oscar Piastry (Wiliams) à Monacco.
- Audy progresse de la 10e à la 4e place.
- Racing Buls progresse de la 9e à la 6e place.
- Ferrary progresse de la 11e à la 8e place.
- Mercédes recule de la 4e à la 10e place.
- McLarren recule de la 6e à la 11e place.

**2033** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 392 points et 10 victoires, 112 points devant Oscar Piastry (Wiliams).
- Red Bul décroche le titre des constructeurs (8e titre de son histoire).
- McLarren termine la saison sans marquer le moindre point.

**2034** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 247 points et 5 victoires, 44 points devant Oscar Piastry (Cadilac).
- La tête du championnat a changé 11 fois.
- Red Bul décroche le titre des constructeurs (9e titre de son histoire).
- Victoire surprise de Théo Pourchère (Aston Martyn) à Albert Parc.
- Victoire surprise de Théo Pourchère (Aston Martyn) à Suzuca, sous la pluie.
- Victoire surprise de Oscar Piastry (Cadilac) à Monacco.
- Racing Buls progresse de la 7e à la 3e place.

**2035** — champion : Kimi Antoneli
- Kimi Antoneli (Red Bul) remporte le titre avec 263 points et 5 victoires, 46 points devant Florian Wagner (Wiliams).
- La tête du championnat a changé 4 fois.
- Wiliams décroche le titre des constructeurs (11e titre de son histoire).
- Victoire surprise de Théo Pourchère (Aston Martyn) à Suzuca.
- Victoire surprise de Oscar Piastry (Cadilac) à Monacco.

**2036** — champion : Arvid Linblad
- Arvid Linblad (Racing Buls) remporte le titre avec 350 points et 8 victoires, 57 points devant Kimi Antoneli (Aston Martyn).
- Racing Buls décroche le titre des constructeurs, le premier de son histoire.
- Victoire surprise de Daniel Yardley (Wiliams) à Gilles-Villeneuves.
- Victoire surprise de Pieter Janssens (Ferrary) à Spielbergh.
- Racing Buls progresse de la 5e à la 1re place.
- Ferrary progresse de la 9e à la 4e place.
- Cadilac recule de la 3e à la 8e place.
- Red Bul recule de la 2e à la 9e place.
- Haass termine la saison sans marquer le moindre point.
- McLarren, pourtant titrée par le passé, n’a remporté aucune course depuis 5 saisons.

