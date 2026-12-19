# Ingénieurs de piste, lot 2 (D-338) : mesure avant/après (19/12/2026)

Mesures **indicatives** (D-120). Monde tout IA, **16 graines × 10 saisons**, mêmes graines avant et après. Outil :
`tools/mesure-radio-ingenieurs.mts`. Tableaux bruts : `apres-premier-reglage.txt`, `apres-reglage-retenu.txt`.

- **Avant** : version 1.99.14 (commit `17016d5`).
- **Après, premier réglage** : coefficients de la fiche (§ 10.2).
- **Après, réglage retenu** : effet de l'ingénieur sur la désobéissance divisé par trois environ (voir § 2).

## 1. Résultats

| Indicateur (par saison, sauf mention) | Avant | Premier réglage | Réglage retenu |
|---|---|---|---|
| Désobéissances aux consignes | 3,11 | 1,81 (−42 %) | **2,56 (−17 %)** |
| dont victoire ou podium en jeu | non relevé (*) | 0,56 | 0,84 |
| Places cédées sur consigne | 7,37 | 7,08 | 7,12 |
| Conflits de binôme | 0 | 8,89 | 9,68 |
| Articles nés d'une désobéissance | 0 | 6,58 | 9,53 |
| Articles au total | 246,3 | 252,0 | 254,0 (+3 %) |
| Petites erreurs de pilotage (toutes) | 97,7 | 97,5 | 97,3 |
| Abandons | 32,8 | 32,7 | 32,8 |
| Écuries victorieuses | 6,09 | 5,99 | 5,99 |
| Synergie moyenne des binômes en fin de saison | 45,4 | 43,6 | 43,6 (−1,8) |
| Champions constructeurs différents sur 10 saisons | 5,62 | 5,94 | 5,44 |
| Part des victoires de l'écurie dominante | 39,1 % | 38,9 % | 38,1 % |

(*) Avant, toutes les désobéissances avaient la même importance ; l'enjeu n'était pas relevé.

Marges (95 %) : désobéissances ± 0,35 ; écuries victorieuses ± 0,2 ; erreurs ± 0,7 ; synergie ± 0,7. Les écarts d'écuries
victorieuses, d'erreurs, d'abandons et de champions sont dans le bruit.

## 2. Ce qui a été corrigé après la première mesure

Avec les coefficients de la fiche, l'ingénieur retirait **42 %** des désobéissances. La fiche (validée) disait que la consigne passerait
« un peu mieux » et que la relation avec le directeur resterait la cause principale : ce n'était pas le cas. Raison : la baisse de
l'ingénieur s'ajoute à une probabilité de base faible (0,04), elle pesait donc presque autant qu'elle. Réglage retenu :
`desobeissanceParPointCommunication` 0,004 → **0,0015** et `desobeissanceParSynergie` 0,03 → **0,01** (−17 %). Valeurs provisoires.

## 3. Lecture franche

- **Ce qui marche** : la presse parle des refus de consigne (≈ 3,7 articles par refus, un par média qui le retient) ; les binômes
  sacrifiés perdent de la complicité ; l'équilibre du championnat ne bouge pas.
- **Ce qui ne se voit pas** : le calme sous pression ne change pas le nombre total d'erreurs (−0,4 sur 97, dans le bruit). C'est attendu :
  les erreurs sous pression ne sont qu'une petite partie des erreurs (derniers 15 % de la course, sur le podium, voiture à moins d'une
  seconde). L'outil ne les compte pas à part : **objectif non vérifié** sur ce point précis, l'effet par situation est seulement testé.
- **Défavorable** : la synergie moyenne baisse de 1,8 point (les effets du lot 1 diminuent un peu, comme voulu) ; +3 % d'articles.
- **Non mesuré** : le joueur face à l'IA. Les règles sont les mêmes pour tous ; la différence pour le joueur vient de ses propres
  consignes en direct.
