# D-246 — soufflerie pilotée : mesure des 4 réglages de puissance (indicatif, D-120)

12 graines × 10 saisons (`tools/diagnostic-hierarchies.mts`), mêmes graines pour tous ; l'IA suit le conseil du responsable aéro
(« beaucoup » sur sa pièce la plus en retard). Tableau complet par écurie : `tableau.md` (`tools/analyse-soufflerie.py`).

| Indicateur | Réf. v1.28 (sans D-246) | V0 pilotage seul | V1 effet direct 0,5 | V2 effet 0,5 + barème ×2 | V3 effet 1 + barème ×2 |
|---|---|---|---|---|---|
| Écart d'indice 1re – dernière voiture | 3,31 | 3,24 | 2,94 | 2,99 | **2,88** |
| Champions constructeurs différents / 10 saisons | 4,6 | 4,4 | 4,2 | 4,5 | 4,2 |
| Remontées (+3 places) / 10 saisons | 10,0 | 10,3 | 9,8 | **12,4** | 11,1 |
| Place moyenne des 6 petites écuries | 7,35 | 7,40 | 7,48 | 7,41 | 7,36 |
| Place des 6 petites en saison 10 | 5,99 | 6,31 | 6,44 | 6,29 | 5,97 |

## Lecture franche

- **Objectif non atteint** : aucun réglage ne fait remonter les petites écuries de façon mesurable. Leur place moyenne bouge de
  moins de 0,15 place, c'est dans le bruit de 12 graines.
- **Ce qui bouge** : l'écart de performance se resserre (−13 % avec V3), et le barème doublé (V2) donne plus de remontées (+24 %).
  Le nombre de champions ne change pas.
- **Pourquoi c'est faible** : la soufflerie ne touche que 4 pièces sur 6 et n'améliore que la pièce en cours ; or les grandes écuries
  conçoivent et fabriquent **deux fois plus de pièces** (campagne du 01/12 : 15 contre 7 par saison) parce qu'elles ont l'argent.
  Une pièce un peu meilleure ne compense pas deux fois moins de pièces.

## Pistes pour un levier vraiment puissant (à mesurer, choix du porteur)

1. **Les heures accélèrent aussi la conception** : plus d'heures = projet plus court, donc plus de pièces dans l'année pour
   l'écurie qui a le barème le plus favorable (c'est la quantité, pas la qualité, qui manque aux petites).
2. **Barème plus marqué** (×3) avec un effet direct plus fort (1,5 à 2), pour voir le plafond de ce levier.
3. Équilibrage de la quantité : limiter le nombre de pièces neuves par saison pour tous (règlement fictif « nombre de
   mises à jour »), ce qui réduit l'avantage de l'argent.
