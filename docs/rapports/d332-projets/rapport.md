# D-332 : combien de projets en même temps ? 3 ou 2 par pôle

Date : 17/12/2026. Mesure **indicative** (D-120).

## Question

Le porteur a demandé le 15/12 : « on peut faire combien de projets en même temps ? Trop, j'ai l'impression. » Aujourd'hui, chaque écurie peut mener 3 projets dans chaque pôle (aérodynamique et conception), soit 6 en tout (D-181). Ce banc compare cette règle à une règle de 2 projets par pôle, soit 4 en tout.

## Conditions

- Les 11 écuries sont jouées par l'IA. 30 graines (1 à 30), 15 saisons par partie, les mêmes graines et les mêmes mécaniques pour les deux variantes.
- Code : version 1.99.12, sans l'évolution ambitieuse. On y ajoute un paramètre de laboratoire, `projets.parPole`, qui vaut 3 par défaut. Ce paramètre n'est pas encore sur main.
- Outil : `tools/banc-dynasties.mts`. Il relève aussi le nombre de projets lancés, le budget de développement non dépensé et la trésorerie.
- Seul le nombre de projets change. Les écuries gardent le même nombre d'ingénieurs. Avec 2 projets, chaque projet reçoit donc plus d'ingénieurs et avance plus vite (rendement décroissant, D-181).
- Les 60 parties sont terminées, sans fichier vide. La variante « 3 par pôle » est identique, graine par graine, à la variante SANS du banc des dynasties (vérifié sur la graine 1).

## Tous les indicateurs suivis

| Indicateur | 3 par pôle (actuel) | 2 par pôle |
|---|---|---|
| Champions constructeurs différents (sur 15 saisons) | 6,5 | 6,7 |
| Plus longue série de titres, en moyenne | 3,3 | 3,2 |
| Parties avec une série de 4 titres ou plus | 12/30 | 9/30 |
| Part des titres de l’écurie la plus titrée | 30 % | 29 % |
| Victoires du champion par saison | 7,2 | 7,5 |
| Écuries victorieuses par saison | 6,2 | 6,1 |
| Saisons dans la cible D-081 (4 à 6) | 55 % | 59 % |
| Saisons sous la cible (moins de 4) | 2 % | 3 % |
| Saisons au-dessus de la cible (plus de 6) | 44 % | 38 % |
| Écart de points 1er–2e constructeurs | 88 | 90 |
| Écart d’indice 1re–dernière voiture | 3,74 | 3,98 |
| Écart d’indice 1re–2e voiture | 0,34 | 0,36 |
| Indice moyen des voitures en fin de saison | 21,67 | 21,79 |
| Stabilité de la hiérarchie, année de règlement neuf (ρ) | 0,38 | 0,38 |
| Stabilité de la hiérarchie, autres années (ρ) | 0,75 | 0,76 |
| Projets de conception lancés par écurie et par saison | 18,2 | 16,3 |
| Projets de recherche lancés par écurie et par saison | 9,3 | 10,1 |
| Budget de développement non dépensé en fin de saison (M€ par écurie) | 0,2 | 0,3 |
| Trésorerie moyenne en fin de saison (M€) | 166 | 165 |

Ces écarts sont petits. Avec 30 graines, la plupart restent dans le bruit de la mesure.

## Lecture

**Pour l'équilibre du championnat, passer à 2 projets par pôle ne change presque rien, et plutôt dans le bon sens :**

- un peu moins de dominations : 9 parties sur 30 ont une série de 4 titres ou plus, contre 12 ;
- un peu moins d'excès d'égalité : 38 % des saisons ont plus de 6 écuries victorieuses, contre 44 % ; la cible D-081 est atteinte dans 59 % des saisons, contre 55 % ;
- les voitures progressent autant : l'indice moyen en fin de saison vaut 21,8 contre 21,7 ; le budget est dépensé, et la trésorerie ne change pas.

**Indicateurs défavorables ou à surveiller :**

1. Le champion gagne un peu plus de Grands Prix (7,5 contre 7,2), et les écarts d'indice et de points s'élargissent légèrement (de 3,7 à 4,0 entre la première et la dernière voiture). C'est faible, et cela va dans le sens recherché tant qu'il y a trop d'égalité.
2. L'IA lance environ 10 % de projets de conception en moins (16,3 contre 18,2 par écurie et par saison) et un peu plus de projets de recherche (10,1 contre 9,3). En fin de saison, la recherche de l'IA peut occuper les deux emplacements d'un pôle. Ce n'était pas possible avec 3 emplacements.
3. **Non mesuré** : la charge pour le joueur, qui est la raison de la question. Avec 2 projets par pôle, il a au plus 4 projets à suivre, contre 6. Le banc ne joue pas le joueur et ne dit pas si cette charge est plus agréable.

## Si la règle passe à 2

- Il faut un réglage nommé dans `src/engine/balance/capacites.ts`. L'effectif visé par l'IA doit rester celui d'aujourd'hui : il est calculé sur 3 projets, et c'est ainsi que le banc l'a mesuré. Ce point est à séparer du nombre de projets.
- Dans une ancienne sauvegarde, les projets déjà en cours continuent jusqu'au bout. On ne peut simplement pas en lancer de nouveau tant qu'un pôle en a 2 ou plus. Les écrans lisent déjà ce nombre et s'adaptent tout seuls.
- La suite complète des tests, puis la publication.
