# D-314 — Plan du président : mesure avant/après (11/12/2026)

Mesure **indicative** (D-120). Comparaison dans des conditions identiques (D-076) : mêmes graines, même code (commit e55cdd8) ;
« avant » = plan créé et jugé, mais sans effet (`president.bonusPalier=0`) ; « après » = prime de +15 % d'apport par palier atteint.
Toutes les écuries sont jouées par l'IA. Données : `donnees/`.
La mesure a été lancée avant la correction D-316 (académies recrutant avant la partie), qui n'est donc pas incluse.

## Rappel de la règle

Trois paliers au classement des constructeurs, à 3, 6 et 9 saisons : place = arrondi(1 + (attendu − 1) × part), parts 0,78 / 0,33 /
0,22. Palier atteint et écurie attendue au-delà du top 4 : apport du propriétaire × 1,15 la saison suivante. Palier manqué : rien.

## Paliers et classement par écurie (20 graines × 10 saisons)

Parties : avant 20, après 20 ; saisons par partie 10

## Paliers (après)
| Palier | jugés | atteints | primes | Audy atteint |
|---|---|---|---|---|
| 1 | 263 | 42 % | 28 % | 13/20 |
| 2 | 206 | 24 % | 18 % | 9/20 |
| 3 | 148 | 22 % | 15 % | 6/16 |
Primes par partie (toutes écuries) : 6.7

## Monde (avant → après)
| Champions différents sur la partie | 5.10 | 5.55 |
| Plus longue série de titres | 2.70 | 2.85 |

## Par écurie : rang moyen (toutes saisons) et trésorerie finale (M€), avant → après
| Écurie | rang avant | rang après | écart | tréso avant | tréso après |
|---|---|---|---|---|---|
| ferrari | 4.24 | 4.17 | -0.08 | 134 | 136 |
| mclaren | 4.83 | 4.77 | -0.06 | 100 | 118 |
| redbull | 4.89 | 4.80 | -0.08 | 152 | 161 |
| williams | 4.95 | 4.92 | -0.04 | 104 | 101 |
| mercedes | 4.96 | 4.79 | -0.17 | 130 | 127 |
| alpine | 6.33 | 6.36 | +0.03 | 158 | 164 |
| audi | 6.53 | 6.70 | +0.17 | 179 | 169 |
| aston | 6.98 | 6.95 | -0.03 | 201 | 217 |
| haas | 7.17 | 7.20 | +0.03 | 88 | 95 |
| cadillac | 7.37 | 7.43 | +0.06 | 154 | 169 |
| racingbulls | 7.76 | 7.92 | +0.17 | 141 | 137 |

## Audy (IA), rang par saison, avant → après
| Saison | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| avant | 9.6 | 9.0 | 8.2 | 7.4 | 6.8 | 4.9 | 4.5 | 4.8 | 4.7 | 5.3 |
| après | 9.6 | 9.0 | 8.2 | 7.5 | 7.0 | 5.2 | 4.7 | 5.1 | 4.9 | 5.9 |
Audy top 8 en saison 3 : avant 45 %, après 45 %
Audy top 4 en saison 6 : avant 50 %, après 45 %
Audy top 3 en saison 9 : avant 40 %, après 30 %


## Lecture

- **Le plan ne change pas mesurablement le classement.** Rangs moyens par écurie : écarts de −0,17 à +0,17 place, du même ordre
  que le bruit de 20 graines. Les écuries qui touchent des primes (attendues 5e ou plus loin) ne remontent pas plus vite.
- **Défavorable : Audy (IA) ne progresse pas plus avec le plan**, plutôt un peu moins (3e ou mieux en saison 9 : 40 % → 30 % ;
  top 4 en saison 6 : 50 % → 45 %). Sur 20 parties, c'est dans le bruit, mais l'objectif d'aider les petites écuries à remonter
  n'est **pas démontré**.
- **Défavorable : la prime part surtout en trésorerie.** Trésoreries finales : +18 M€ McLaren, +16 Aston, +15 Cadillac, −10 Audy ;
  l'argent de la prime n'est pas converti en performance de façon visible.
- **Difficulté des paliers** : 1er palier atteint 42 % du temps (Audy 13 fois sur 20), 2e 24 %, 3e 22 % (Audy 6 sur 16 ; 4 parties
  n'arrivent pas au 3e palier en 10 saisons, le plan de départ pouvant commencer la saison suivante). Le premier palier est accessible,
  les suivants sont exigeants, comme voulu (« 3e ou mieux pour se battre pour le titre »).
- Monde : champions différents sur 10 saisons 5,10 → 5,55 ; plus longue série de titres 2,70 → 2,85.

Conclusion provisoire : le plan donne un cap lisible au joueur, sans effet mesurable sur l'équilibre. La prime de 15 % est trop
faible (ou trop lente) pour être un levier de remontée ; à revoir seulement si le porteur veut qu'elle en soit un.

## Équilibrage général (10 graines × 10 saisons, `npm run equilibrage`) — tous les indicateurs

| Indicateur | Avant | Après |
|---|---|---|
| Vainqueurs de Grand Prix différents par saison | 7,9 | 7,8 |
| Écuries victorieuses par saison | 5,8 | 5,9 |
| Part des victoires de l'écurie dominante | 42 % | 42 % |
| Taux d’abandon par départ | 7 % | 7 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,33 | 1,32 |
| Écart de points entre les deux premiers | 60 | 63 |
| Changements de leader du championnat | 3,4 | 3,3 |
| Doublés par saison (toutes écuries) | 2,4 | 2,4 |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,63 | 0,62 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,82 | 2,82 |
| Victoires inattendues par saison | 2,7 | 2,8 |
| Courses sous la pluie par saison | 1,5 | 1,5 |
| Champions pilotes différents sur 10 saisons | 5,3 | 5,2 |
| Champions constructeurs différents sur 10 saisons | 5,0 | 5,5 |
| Plus longue série de titres constructeurs consécutifs | 2,9 | 3,0 |
| Écuries sans aucune victoire sur 10 saisons | 0,2 | 0,1 |
| Remontées (+3 places ou plus d’une saison à l’autre) | 14,9 | 14,3 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,6 | 4,5 |
| Transitions de saison sans aucun changement d’étage (D-081) | 1 % | 0 % |
| Saisons où la dernière écurie marque au moins 1 point | 85 % | 87 % |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 10 % | 10 % |
| Titre encore ouvert avant la dernière manche (définition exacte) | 28 % | 28 % |
| Retournement à la dernière manche (le leader perd le titre) | 7 % | 7 % |
| Champion et vice-champion coéquipiers | 7 % | 9 % |
| Lutte jusqu’à la dernière manche entre coéquipiers | 2 % | 3 % |
| Lutte jusqu’à la dernière manche entre écuries différentes | 26 % | 25 % |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 15 % | 10 % |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 19 % | 21 % |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 66 | 69 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 22 % | 19 % |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 25 % | 26 % |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 15 % | 11 % |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 16 % | 18 % |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,42 | 0,42 |
| Coéquipiers : écart moyen dû aux compétences | 0,22 | 0,22 |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,02 |
| Coéquipiers : écart moyen dû à l’aléa | 0,35 | 0,35 |
| Coéquipiers : part de l’écart quadratique due aux compétences | 28 % | 28 % |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 72 % | 73 % |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,82 | 0,82 |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,92 |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,74 | 1,78 |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 44 % | 46 % |
| Pilotes : changements de position par concurrent sur la saison | 8,7 | 8,7 |
| Pilotes : écart moyen entre voisins (points) — haut | 31,2 | 31,7 |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,6 | 14,3 |
| Pilotes : écart moyen entre voisins (points) — bas | 5,2 | 5,3 |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 98 % |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 81 % |
| Pilotes : frontières raisonnablement disputées — haut | 52 % | 51 % |
| Pilotes : frontières raisonnablement disputées — milieu | 77 % | 80 % |
| Pilotes : frontières raisonnablement disputées — bas | 98 % | 98 % |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 1 % |
| Pilotes : positions déjà acquises — haut | 5 % | 5 % |
| Pilotes : positions déjà acquises — milieu | 0 % | 0 % |
| Pilotes : positions déjà acquises — bas | 0 % | 0 % |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 36 % | 35 % |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 2 % |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,82 |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,92 |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,96 |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,82 | 0,83 |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 19 % |
| Constructeurs : changements de position par concurrent sur la saison | 5,4 | 5,5 |
| Constructeurs : écart moyen entre voisins (points) — haut | 69,9 | 70,1 |
| Constructeurs : écart moyen entre voisins (points) — milieu | 33,4 | 33,1 |
| Constructeurs : écart moyen entre voisins (points) — bas | 21,6 | 21,8 |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 94 % | 94 % |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 61 % | 62 % |
| Constructeurs : frontières raisonnablement disputées — haut | 44 % | 43 % |
| Constructeurs : frontières raisonnablement disputées — milieu | 69 % | 71 % |
| Constructeurs : frontières raisonnablement disputées — bas | 81 % | 81 % |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 2 % |
| Constructeurs : positions déjà acquises — haut | 7 % | 7 % |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % |
| Constructeurs : positions déjà acquises — bas | 0 % | 0 % |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 45 % | 44 % |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 3 % |
