# Audit v1.74, point 3a (n° 2 de la liste D-315) : budget de pièces négatif en fin d'année

11/12/2026 · version 1.85 · mesures **indicatives** (D-120).

## 1. Le défaut

Le testeur voyait le budget de pièces de son écurie passer sous zéro en fin d'année. Quatre causes trouvées dans le code :

1. **Budget retenu trop tôt** : `utileDeLAnnee` gardait le budget de la semaine 1, calculé avant que le budget de l'année soit fixé.
   Si le budget fixé ensuite était plus élevé, l'enveloppe ne suivait pas ; s'il était plus bas, elle restait trop haute.
2. **Semaine 1** : avant la fixation du budget, l'enveloppe calculée était d'environ −100 M€ (l'écran affichait déjà 0).
3. **Changement d'architecture** (22 M€) : seule la trésorerie était vérifiée, pas le budget de pièces. Pire cas : −66 M€ (graine 3).
4. **Dépenses obligatoires** : éléments du groupe propulseur au-delà du quota (4 à 9 M€ par partie sur 4 saisons) et supplément
   du rythme intensif (≈ 1 M€), payés même quand l'enveloppe est vide.

## 2. Ce qui est corrigé

| Cause | Correction | Joueur et IA |
| --- | --- | --- |
| 1 | Le budget retenu monte quand le budget fixé monte (cliquet, plafonné au budget de développement) | même règle |
| 2 | Tant que le budget de l'année n'est pas fixé, l'enveloppe vaut 0 | même règle |
| 3 | Un changement d'architecture est refusé si le budget de pièces restant ne couvre pas son coût (message « Budget de pièces insuffisant cette année ») ; l'IA ne le tente pas non plus | même règle |
| 4 | **Non corrigé** (voir § 4) | — |

## 3. Mesures

### Budget libre négatif (6 graines × 6 saisons, semaine 1 exclue)

| | Avant | Après |
| --- | --- | --- |
| Saisons-écuries avec budget libre négatif | 97 / 396 (24 %) | 79 / 396 (20 %) |
| Pire cas | −25,8 M€ | **−2,56 M€** |
| Moyenne des cas négatifs | −2,42 M€ | −0,71 M€ |

Les négatifs restants viennent tous de la cause 4, en fin de saison (semaines 46 à 51), une fois le budget dépensé.

### Équilibrage (10 graines × 10 saisons, mêmes graines, tous les indicateurs dans `donnees/`)

Avant = 1.84. Les différences restent dans le bruit d'une campagne de 100 saisons. Indicateurs suivis :

| Indicateur | Avant | Après |
| --- | --- | --- |
| Vainqueurs différents par saison | 8,1 | 8,3 |
| Écuries victorieuses par saison | 6,0 | 6,1 |
| Part des victoires de l'écurie dominante | 41 % | 40 % |
| Taux d'abandon | 7 % | 7 % |
| Écart 1re–dernière voiture (% temps au tour) | 1,23 | 1,31 |
| Écart de points entre les deux premiers | 58 | 56 |
| Changements de leader | 3,2 | 3,3 |
| Plus forte progression d'une voiture (points d'indice) | 2,78 | 2,75 |
| Victoires inattendues par saison | 2,4 | 2,6 |
| Champions pilotes différents / 10 saisons | 6,0 | 5,9 |
| Champions constructeurs différents / 10 saisons | 4,9 | 5,1 |
| Plus longue série de titres constructeurs | 3,0 | 2,7 |
| Remontées (+3 places) | 13,3 | 13,7 |
| Écuries changeant d'étage par saison | 4,3 | 4,1 |
| Dernière écurie marque au moins 1 point | 85 % | 83 % |
| Titre ouvert avant la dernière manche | 25 % | 24 % |
| Retournement à la dernière manche | 10 % | 6 % |
| Saisons très serrées (écuries différentes) | 16 % | 15 % |
| Dominations (≥ 120 pts) | 13 % | 11 % |
| Écart moyen champion / meilleur autre | 63 | 61 |
| Constructeurs serrés (≤ 25 pts) | 19 % | 21 % |
| Domination constructeurs (≥ 150 pts) | 18 % | 15 % |

Défavorables (faiblement) : écart 1re–dernière voiture +0,08, dernière écurie qui marque −2 points de %, retournements 10 → 6 %.

## 4. Variante écartée : payer les dépenses obligatoires sur la réserve des casses

Essayée pour traiter la cause 4 : elle ramenait le pire cas à −3,56 M€ mais **déséquilibrait le jeu** (même campagne) :
écart 1re–dernière voiture 1,23 → 1,35, remontées 13,3 → 11,8, dernière écurie qui marque 85 → 80 %, 0,4 écurie sans victoire
sur 10 saisons (0 avant), saisons très serrées 16 → 7 %. Cause probable : la réserve vidée, les casses de fin de saison ne sont plus
réparées. Données : `donnees/equilibrage-variante-reserve-ecartee.md`.

## 5. Point ouvert

Les dépenses obligatoires (cause 4) peuvent encore faire passer le budget libre à environ −1 à −3 M€ en fin de saison.
Choix au porteur : les laisser (c'est une dépense subie, montrée telle quelle), les compter hors du budget de pièces, ou prévenir
le joueur quand le budget ne couvre plus les remplacements obligatoires.
