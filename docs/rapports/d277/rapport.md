# D-277 : le budget de pièces ne devient plus négatif tout seul — rapport

05/12/2026, Claude Code, **par délégation** (D-276). Mesures **indicatives** (D-120). La référence « avant » est la 1.52 (D-274), conservée
dans `donnees/*-avant.md`.

## Ce qui a été trouvé

Le point ouvert de D-274 supposait que les **dépenses imposées** (moteurs au-delà du quota, surcoût de l'intensif) vidaient la réserve
pour les casses. Une instrumentation temporaire (3 graines × 2 saisons, retirée ensuite) a montré que ce n'était qu'une petite part :

| Cause de dépassement du budget de pièces (par saison et par écurie) | M€ |
| --- | --- |
| Moteurs, batteries, boîtes au-delà du quota | 0,26 |
| Fabrication au-delà du budget libre | 0,07 |
| Surcoût du rythme intensif | 0,03 |
| **Total des achats au-delà du budget** | **0,36** |
| Budget de pièces en fin de saison | **−2,29** |

Le reste vient d'un budget qui **baisse après avoir été dépensé** :

1. **La coupe de trésorerie.** Quand la trésorerie de fin d'année s'annonçait négative, le jeu retirait 20 % du budget de
   développement de **toute l'année**, y compris l'argent déjà dépensé. Le commentaire du code disait pourtant « on coupe le
   développement restant ». C'est un bug. Il touchait aussi l'écurie du joueur, sans aucun message.
2. **Les frais fixes apparus en cours d'année.** C'est surtout la préparation d'un moteur de nouvelle génération (D-259), environ
   **+6,9 M€ par saison et par écurie**. Elle réduisait la place sous le plafond, donc le budget « utile » de l'année, alors que ce
   budget était déjà dépensé.

## Ce qui change

- **La coupe de trésorerie** porte sur 20 % du budget **libre qui reste**. La réserve pour les casses est épargnée. Le joueur reçoit un
  message.
- **Le budget utile de l'année** est retenu au premier calcul de l'année. Ensuite, il ne baisse que par une décision : une coupe, ou un
  budget réduit par le joueur. Le plafond reste respecté par le calcul exact de la place restante, qui existait déjà. Le test
  « aucun dépassement involontaire » passe.
- **Les moteurs au-delà du quota restent payés quand même**, car une voiture ne roule pas sans moteur. Ils peuvent entamer la réserve,
  comme une casse. Il n'y a **pas d'enveloppe séparée** : une fois les deux vraies causes corrigées, elle n'est pas nécessaire.
- Format de sauvegarde 57 (champ facultatif `depensesTechniques.utileMEUR`).
- Tests : `tests/budget-d277.test.ts` (3 tests). Suite complète : **751 sur 751**.

## Casses : toutes les écuries de l'IA, 10 graines × 5 saisons, mêmes graines

Outil : `tools/mesure-casses.mts`. C'est le même outil qu'en D-274.

| Indicateur | Avant (1.52) | Après | Écart |
| --- | --- | --- | --- |
| Départs avec au moins une pièce abîmée | 21,8 % | **19,3 %** | −2,5 points |
| Semaines avec une pièce abîmée sans remplacement en cours | 9,68 | **7,49** | −23 % |
| Saisons-écuries avec au moins 3 semaines bloquées | 53,1 % | 45,8 % | −7,3 points |
| Pièces cassées par saison et par écurie | 3,01 | 3,05 | bruit |
| Versions conçues par saison et par écurie | 5,95 | 6,07 | +2 % |
| Versions jamais fabriquées | 1,0 % | 0,8 % | — |
| Budget de pièces libre en fin de saison (M€) | −1,60 | **−0,35** | +1,25 |
| Saisons-écuries finissant sous 0,5 M€ | 93,5 % | 93,6 % | inchangé |

**Lecture**

- **Mieux.** Depuis la 1.51, les départs avec une pièce abîmée sont passés de 26,7 % à 19,3 %.
- **Pas réglé.** Il en reste presque un sur cinq. L'IA dépense tout son budget libre : c'est voulu, l'argent non dépensé est perdu en fin
  d'année. Une casse de fin de saison tombe donc souvent sur une réserve déjà utilisée par une casse précédente.
- **Ce qui irait plus loin** (non fait, à décider) : une réserve conseillée plus grande pour l'IA en fin de saison, ou une IA qui
  ralentit ses nouvelles versions quand la réserve est entamée.
- **Une pièce abîmée coûte 2,5 points d'efficacité sur une voiture.** Avec 19 % des départs touchés, c'est un handicap fréquent mais
  limité. L'équilibre ne bouge presque pas (voir plus bas).

## Finances de l'IA (5 graines × 5 saisons, mêmes graines)

Outil : `tools/mesure-finances-saison.mts`. Comme la coupe de trésorerie retire maintenant moins d'argent, on vérifie que les écuries
pauvres ne finissent pas plus souvent dans le rouge.

| Indicateur (fin de saison, toutes les écuries) | Avant (1.52) | Après | Écart |
| --- | --- | --- | --- |
| Trésorerie moyenne (M€) | 149,7 | 141,7 | **−8,0** (défavorable) |
| Dette moyenne (M€) | 2,3 | 3,1 | +0,8 (défavorable) |
| Saisons-écuries avec une trésorerie négative | 0 % | 0 % | — |
| Saisons-écuries en crise ou sous administration | 0 % | 0 % | — |
| Coupes de trésorerie par saison et par écurie | 0,34 | 0,33 | — |

**Lecture.** Les écuries dépensent un peu plus de leur budget, puisqu'il ne leur est plus repris après coup : leur trésorerie baisse
d'environ 5 %. Aucune ne passe dans le rouge et aucune n'entre en crise sur ces 275 saisons-écuries. C'est à surveiller sur des parties
plus longues.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Tous les indicateurs sont dans `donnees/equilibrage-comparaison.md`.

| Indicateur | Avant (1.52) | Après | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,0 | 8,1 | 3–8 (61 % des saisons dans l'objectif) |
| Écuries victorieuses par saison | 5,9 | 6,0 | 2–5 (**non atteint**, ancien) |
| Écart 1re–dernière voiture (% du tour) | 1,28 | 1,31 | 1,5–4 (**non atteint**, ancien) |
| Champions pilotes différents sur 10 saisons | 6,4 | 6,6 | 3–7 (séries dans l'objectif : 90 % → **80 %**) |
| Champions constructeurs différents | 5,1 | 5,0 | — |
| Plus longue série de titres constructeurs | 2,4 | 2,8 | — |
| Remontées de 3 places ou plus | 13,7 | 15,1 | — |
| Titre encore ouvert avant la dernière manche | 35 % | 36 % | — |
| Saisons très serrées entre écuries différentes | 7 % | 15 % | — |
| Championnat constructeurs serré (≤ 25 points) | 26 % | **17 %** | — (défavorable) |
| Domination constructeurs (≥ 150 points) | 27 % | 21 % | — |
| Taux d'abandon | 7 % | 8 % | 5–15 % |

**Lecture.** Les écarts sont de l'ordre du bruit sur 10 graines, dans les deux sens. Défavorables : moins de championnats constructeurs
serrés (26 % → 17 %) et une série de 10 saisons de plus au-dessus de 7 champions différents. Favorables : plus de saisons très serrées
entre écuries (7 % → 15 %), moins de dominations constructeurs (27 % → 21 %), plus de remontées. Aucun recalage n'est proposé (D-095).

## Ce qui n'est pas mesuré

- L'effet sur un joueur réel, qui garde parfois du budget : la correction de la coupe lui évite une perte silencieuse, mais elle n'est pas
  chiffrée ici.
- Les saisons d'une grande réforme, où la préparation du moteur pèse le plus : elles sont incluses dans les 10 × 10, mais pas isolées.
