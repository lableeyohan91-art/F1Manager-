# D-317 : évolution ambitieuse annoncée juste (audit v1.74, point 1)

11/12/2026 · version 1.86 · mesures **indicatives** (D-120), valeurs **provisoires**.

## 1. Le défaut

Le testeur (audit v1.74) : l'évolution ambitieuse rapporte bien plus que ce que l'écran annonce ; « tout en ambitieuse » bat le jeu
réfléchi 10 graines sur 12, et le directeur technique délégué bat le joueur qui lit l'écran.

Mesure sur la 1.85 (8 graines × 4 saisons, 4 939 projets de l'IA, `donnees/mesure.mts`), gain obtenu moins gain annoncé, en efficacité
de la pièce (la pénalité de concept s'annule) :

| | Normale | Ambitieuse |
| --- | --- | --- |
| Pièces aéro | +0,27 | +0,76 (gain pur annoncé 1,68, obtenu 2,48 : **+48 %**) |
| Autres pièces | +0,15 | +0,37 (1,25 → 1,67 : **+33 %**) |

La chance de réussite affichée est juste (57 % annoncés, 56 % obtenus).

## 2. Les causes

1. **Écart relevé à la fin du projet.** Le gain est une part de l'écart à la meilleure pièce visée, relevé à la FIN de la conception ;
   les rivaux progressent pendant ce temps : l'écart grandit de 16 % pendant une ambitieuse (deux fois plus longue), de 9 % pendant
   une normale. L'écran l'annonce avec l'écart du lancement.
2. **Variantes CFD comptées deux fois.** Un projet ambitieux reçoit deux fois plus de CFD, donc plus de variantes (la meilleure est
   gardée) ; D-273 avait corrigé la même chose pour les heures de soufflerie, pas pour la CFD. Seule, cette correction ramène le surplus
   aéro de +48 % à +39 % : c'est la plus petite des deux causes.

L'hypothèse du testeur sur la fabrication (une seule fabrication pour un gros gain) est juste mais voulue : elle n'est pas modifiée.

## 3. La correction (porteur, 11/12 : « Ok A go », puis « 3.5 si mieux »)

- **Cible relevée au lancement** (`ProjetConception.cibleLancement`), pour tous les projets, joueur et IA : le calcul de fin suit
  l'effet prévu à l'écran.
- **CFD par semaine de projet normal** pour une ambitieuse, comme les heures de vent.
- **Multiplicateurs de réussite relevés** : 2,3 → **3,5** dans un règlement neuf, 1,3 → **2** dans un règlement mûr (déception ×0,3
  inchangée). Avec une chance d'environ 57 %, l'espérance vaut ≈ 2,1 dans un règlement neuf (mieux que deux normales, qui prennent le
  même temps) et ≈ 1,3 dans un règlement mûr (moins bien). 3,5 est le plus petit multiplicateur qui rend l'ambitieuse payante dans un
  règlement neuf.
- **IA** : elle compare l'espérance à deux projets normaux (`espérance / facteurDuree − 1`, pente 2), avec les mêmes informations que
  le joueur.
- **Écran** : il ajoute ce que vaut l'ambitieuse par semaine de conception face à une évolution normale (« plus rentable » ou « moins
  rentable » en moyenne).
- Format de sauvegarde 62 (champ facultatif ; un projet en cours d'une ancienne sauvegarde garde l'ancienne règle).

## 4. Annonce contre résultat après correction (mêmes 8 graines × 4 saisons, réglage ×4)

| | Normale | Ambitieuse |
| --- | --- | --- |
| Pièces aéro | +0,21 | +0,23 (3,21 → 3,44 : +7 %) |
| Autres pièces | +0,07 | +0,23 (2,10 → 2,33 : +11 %) |

L'ambitieuse ne dépasse plus son annonce que comme une normale (petit surplus commun à tous les projets, non corrigé ici : à suivre).
Part des projets de l'IA lancés en ambitieuse : règlement neuf 70 % → 60 %, deux ans 38 % → 12 %, mûr 15 % → 5 %.

## 5. Équilibrage (10 graines × 10 saisons, mêmes graines, TOUS les indicateurs)

Références : 1.85 ; correction seule (multiplicateurs inchangés) ; correction + ×4 ; correction + ×3,5 (retenu).

**Défavorables** (×3,5 contre 1.85) : dominations constructeurs 15 → 22 %, dominations pilotes 11 → 18 %, remontées 13,7 → 10,8,
dernière écurie qui marque 83 → 77 %, champions constructeurs différents 5,1 → 4,6, 0,4 écurie sans victoire (0 avant), saisons très
serrées 15 → 12 %. **Favorables** : titre ouvert avant la dernière manche 24 → 34 %, lutte jusqu'à la dernière manche entre écuries
différentes 24 → 31 %, écart 1re–dernière voiture 1,31 → 1,58 % (entre dans la fourchette de la F1 réelle, 1,5–4 %).

Prudence : 10 × 10 saisons, c'est peu ; une partie des écarts entre ×4 et ×3,5 est du bruit. Le choix de ×3,5 repose sur le calcul
du § 3, pas sur ces écarts.

| Indicateur | 1.85 | Correction seule | ×4 | **×3,5 (retenu)** |
| --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,3 | 8,0 | 7,7 | 8,0 |
| Écuries victorieuses par saison | 6,1 | 5,9 | 5,5 | 5,7 |
| Part des victoires de l'écurie dominante | 40 % | 40 % | 43 % | 41 % |
| Taux d’abandon par départ | 7 % | 7 % | 7 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,31 | 1,39 | 1,84 | 1,58 |
| Écart de points entre les deux premiers | 56 | 54 | 59 | 58 |
| Changements de leader du championnat | 3,3 | 3,6 | 3,3 | 3,3 |
| Doublés par saison (toutes écuries) | 2,1 | 2,3 | 2,9 | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,62 | 0,67 | 0,70 | 0,70 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,75 | 2,77 | 4,39 | 3,48 |
| Victoires inattendues par saison | 2,6 | 3,1 | 3,2 | 2,8 |
| Courses sous la pluie par saison | 1,5 | 1,5 | 1,5 | 1,5 |
| Champions pilotes différents sur 10 saisons | 5,9 | 5,9 | 5,2 | 5,2 |
| Champions constructeurs différents sur 10 saisons | 5,1 | 4,7 | 4,4 | 4,6 |
| Plus longue série de titres constructeurs consécutifs | 2,7 | 2,9 | 3,0 | 3,2 |
| Écuries sans aucune victoire sur 10 saisons | 0,0 | 0,6 | 0,4 | 0,4 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,7 | 13,1 | 13,0 | 10,8 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,1 | 4,0 | 4,0 | 3,8 |
| Transitions de saison sans aucun changement d’étage (D-081) | 3 % | 9 % | 4 % | 8 % |
| Saisons où la dernière écurie marque au moins 1 point | 83 % | 82 % | 79 % | 77 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 0 % | 0 % | 0 % | 0 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 24 % | 31 % | 25 % | 34 % |
| Retournement à la dernière manche (le leader perd le titre) | 6 % | 10 % | 8 % | 10 % |
| Champion et vice-champion coéquipiers | 11 % | 14 % | 15 % | 12 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 0 % | 1 % | 3 % | 3 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 24 % | 30 % | 22 % | 31 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 15 % | 12 % | 9 % | 12 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 11 % | 14 % | 15 % | 18 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 61 | 60 | 67 | 63 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 21 % | 21 % | 17 % | 20 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 15 % | 21 % | 26 % | 22 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 15 % | 12 % | 11 % | 12 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 9 % | 10 % | 11 % | 16 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,43 | 0,43 | 0,43 |
| Coéquipiers : écart moyen dû aux compétences | 0,23 | 0,24 | 0,23 | 0,23 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,02 | 0,02 | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,35 | 0,35 | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 30 % | 31 % | 30 % | 30 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % | 0 % | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 70 % | 68 % | 70 % | 71 % |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,83 | 0,82 | 0,84 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,93 | 0,92 | 0,93 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 | 0,97 | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,75 | 1,71 | 1,82 | 1,75 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 44 % | 44 % | 46 % | 45 % |
| Pilotes : changements de position par concurrent sur la saison | 8,6 | 8,5 | 8,3 | 8,3 |
| Pilotes : écart moyen entre voisins (points) — haut | 30,3 | 29,4 | 32,2 | 31,0 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,2 | 15,0 | 15,4 | 15,4 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,5 | 5,1 | 4,8 | 4,9 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 99 % | 99 % | 98 % | 98 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 79 % | 79 % | 80 % |
| Pilotes : frontières raisonnablement disputées — haut | 52 % | 52 % | 51 % | 52 % |
| Pilotes : frontières raisonnablement disputées — milieu | 78 % | 76 % | 75 % | 77 % |
| Pilotes : frontières raisonnablement disputées — bas | 97 % | 97 % | 98 % | 98 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 1 % | 1 % | 1 % |
| Pilotes : positions déjà acquises — haut | 4 % | 4 % | 5 % | 6 % |
| Pilotes : positions déjà acquises — milieu | 0 % | 0 % | 0 % | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | 0 % | 0 % | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 35 % | 36 % | 36 % | 36 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 1 % | 1 % | 2 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,83 | 0,83 | 0,85 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,92 | 0,92 | 0,93 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,96 | 0,97 | 0,96 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,85 | 0,82 | 0,81 | 0,79 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 21 % | 19 % | 18 % | 18 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,7 | 5,6 | 5,0 | 5,3 |
| Constructeurs : écart moyen entre voisins (points) — haut | 65,5 | 66,8 | 75,3 | 70,5 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 33,2 | 36,6 | 37,2 | 38,2 |
| Constructeurs : écart moyen entre voisins (points) — bas | 23,5 | 18,1 | 15,1 | 16,6 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 95 % | 94 % | 95 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 60 % | 62 % | 60 % | 60 % |
| Constructeurs : frontières raisonnablement disputées — haut | 43 % | 45 % | 39 % | 41 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 67 % | 66 % | 67 % | 64 % |
| Constructeurs : frontières raisonnablement disputées — bas | 79 % | 86 % | 89 % | 89 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 2 % | 2 % | 2 % |
| Constructeurs : positions déjà acquises — haut | 5 % | 6 % | 6 % | 5 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % | 0 % | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | 0 % | 0 % | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 43 % | 44 % | 47 % | 45 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 3 % | 4 % | 3 % |

## 6. Points ouverts

- Petit surplus commun à tous les projets (le gain obtenu dépasse l'annonce d'environ 0,1 à 0,2 point d'efficacité) : cause non cherchée.
- Le joueur « tout en ambitieuse » contre le jeu réfléchi est à remesurer par le testeur sur la 1.86.
