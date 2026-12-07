# D-283 : le stratège compte la place perdue en piste à chaque arrêt — rapport

07/12/2026, Claude Code. Porteur : « oui ». Mesures **indicatives** (D-120). Référence « avant » : la 1.56. Diagnostic de départ :
`docs/rapports/yas-marina-strategies/rapport.md`.

## Ce qui change

Pour choisir la stratégie de départ, le stratège ajoute au coût estimé de chaque stratégie (usure des pneus et temps aux stands)
**`coutPlaceParArretS` × (1 − facilité de dépasser du circuit)** secondes **par arrêt**. Avec 8 s, cela donne :
- 0,8 s à Monza ;
- 3,6 s à Yas Marinna ;
- 6,6 s à Albert Park ;
- 7,4 s à Monaco.

Cela remplace l'ancienne correction (3 s par arrêt de plus, seulement là où la facilité était < 0,3).

- Même règle pour toutes les écuries et pour le joueur qui laisse faire son stratège. La stratégie choisie par le joueur n'est pas
  touchée.
- **Non touché** : les recalculs en course (après une neutralisation, propositions au joueur) gardent le calcul pneus + stands.

## Calage (McLaren, 30 graines par circuit, 21 circuits, courses sèches sans neutralisation)

Écart moyen entre le stratège et le meilleur arrêt unique imposé (place ; négatif = le stratège fait mieux) :

| Coût par arrêt | Place moyenne du stratège | Écart au meilleur arrêt unique | Données |
| --- | --- | --- | --- |
| Avant (1.56) | 4,93 | +0,18 | `donnees/calendrier-avant.md` |
| 4 s | 4,88 | +0,03 | `donnees/calendrier-cout-4.md` |
| **8 s (retenu)** | 4,93 | **0,00** | `donnees/calendrier-cout-8.md` |
| 12 s | 4,91 | −0,06 | `donnees/calendrier-cout-12.md` |

Circuits touchés (8 s) :

| Circuit | Plans à deux arrêts ou plus | Écart au meilleur arrêt unique |
| --- | --- | --- |
| Albert Park | 60 % → 20 % | +3,50 → +0,58 |
| Yas Marinna | 83 % → 55 % | +0,80 → +0,50 |
| Spielberg | 40 % → 25 % | +1,06 → +1,32 |
| Mexico | 42 % → 12 % | +0,67 → +0,75 |
| Spa | 60 % → 35 % | +0,50 → −0,07 |
| Montréal | 48 % → 30 % | +0,17 → −0,92 |
| **Singapour** | 32 % → 32 % | +1,50 → +1,50 (**inchangé**) |

**Lecture**

- Le stratège ne perd plus de places, en moyenne, face à un arrêt unique imposé (+0,18 → 0,00).
- **Défavorable / non résolu** : Singapour (+1,5 place) et Spielberg (+1,3) restent mal joués. À Singapour, l'ancienne correction
  s'appliquait déjà ; les deux arrêts y viennent sans doute de l'usure estimée des pneus, pas de la place. Non cherché.
- La place moyenne de McLaren ne bouge pas (4,93) : toutes les écuries changent en même temps, et ce qu'une gagne, une autre le perd.
- Chaque circuit repose sur 10 à 20 courses. Le « meilleur des trois arrêts uniques » est choisi après coup, ce qui l'avantage. Les
  écarts de moins d'une place sont dans le bruit.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Tous les indicateurs sont dans `donnees/equilibrage-comparaison.md`. La référence « avant » est la 1.56, conservée dans
`docs/rapports/d281/donnees/equilibrage-apres.md`.

| Indicateur | Avant (1.56) | Après (D-283) | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,1 | 8,1 | 3–8 (65 % → 64 %) |
| Écuries victorieuses par saison | 6,0 | 6,0 | 2–5 (**non atteint**, ancien) |
| Écart 1re–dernière voiture (% du tour) | 1,25 | 1,21 | 1,5–4 (**non atteint**, ancien) |
| Champions pilotes différents sur 10 saisons | 6,0 | 6,4 | 3–7 (80 % → **100 %**) |
| Séries avec 5 titres constructeurs consécutifs | 10 % | **0 %** | 0–25 % |
| Saisons où la dernière écurie marque un point | 93 % | **86 %** | 40–90 % (**revenu dans l'objectif**) |
| Remontées de 3 places ou plus | 13,1 | 13,7 | — |
| Titre encore ouvert avant la dernière manche | 43 % | **35 %** | — (défavorable) |
| Lutte jusqu'à la dernière manche entre écuries différentes | 40 % | **27 %** | — (défavorable) |
| Championnat constructeurs serré (≤ 25 points) | 25 % | **17 %** | — (défavorable) |
| Domination constructeurs (≥ 150 points) | 17 % | 19 % | — |
| Champion et vice-champion coéquipiers | 9 % | 16 % | — |
| Victoires inattendues par saison | 3,1 | 3,3 | — |
| Taux d'abandon | 7 % | 7 % | 5–15 % |

**Lecture**

- **Favorables** :
  - la dernière écurie revient dans l'objectif (93 % → 86 %) ;
  - 100 % des séries ont 3 à 7 champions différents ;
  - plus aucune série de 5 titres constructeurs de suite.
- **Défavorables** : moins de fins de saison disputées entre écuries différentes. Le titre est encore ouvert avant la dernière manche
  dans 35 % des saisons (43 % avant), la lutte jusqu'au bout entre écuries différentes passe de 40 % à 27 %, et les championnats
  constructeurs serrés de 25 % à 17 %.
- Ces trois indicateurs reviennent à peu près à leur niveau de la 1.55 (35 %, 33 %, 15 %) : la hausse de D-281 était déjà
  proche du bruit sur 10 graines. Aucun recalage (D-095).

## Tests

- Le test « une écurie offensive s'arrête plus souvent » plaçait le stratège sur un circuit moyen (facilité 0,5). Avec la place perdue,
  deux arrêts n'y sont plus candidats : le test est déplacé sur un circuit où l'on double facilement (0,9).
- Nouveau test : là où l'on double mal, le stratège s'arrête moins souvent.
- Suite complète : 754 sur 755 avant cette adaptation. Le seul échec était ce test. Le fichier corrigé passe (11 sur 11).
