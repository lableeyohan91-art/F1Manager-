# D-261 : essais du développement pendant la saison (03/12/2026)

Rapport court (D-120 : mesures **indicatives**). Prototype désactivé par défaut (`pari.actif`, `comprehension.actif`) : rien ne change
dans le jeu tant que le porteur n'a pas validé. Porteur, 03/12 : « fais des essais déjà pour mesurer la réussite ».

## Ce qui est essayé (fiche `docs/systemes/fiche-developpement-en-saison.md`)

- **Piste 1, paris** : l'IA lance parfois un projet « ambitieux » (deux fois plus long et cher) qui réussit (gain × 2,5 ou × 1,8) ou déçoit
  (gain × 0,3), avec une chance selon la corrélation du responsable du pôle. Choix de l'IA : 30 %, + 30 % si distancée, − 20 % si elle mène.
- **Piste 2, compréhension** : chaque voiture neuve a un déficit caché (en moyenne 0,6 point d'indice, × 3 dans la variante « × 3 »),
  qui fond de ≈ 8 % par Grand Prix (plus vite avec une équipe compétente).

## Mouvement pendant la saison (10 graines × 3 saisons, 330 écurie-saisons)

| Réglage | Écart moyen (places) | Bougent ≥ 2 places | Bougent ≥ 3 places | 1re saison, écart moyen |
|---|---|---|---|---|
| Référence (1.38) | 1,10 | 16 % | 3 % | 0,72 |
| Paris, réussite × 2,5 | 1,91 | 40 % | 24 % | 1,10 |
| Paris, réussite × 1,8 | 1,34 | 24 % | 9 % | 0,75 |
| Compréhension × 1 | 1,11 | 17 % | 6 % | 0,87 |
| Compréhension × 3 | 1,28 | 22 % | 8 % | 0,97 |
| **Paris × 1,8 + compréhension × 3** | **1,58** | **32 %** | **16 %** | **1,07** |

Objectif : 20 à 30 % (atteint par paris × 1,8, compréhension × 3 ; légèrement dépassé par la combinaison, 32 %) ; 1re saison ≥ 1 place
(atteint seulement par paris × 2,5 et la combinaison).

## Équilibre sur 10 saisons (10 graines ; principaux indicateurs, tableaux complets dans `donnees/`)

| Indicateur | Réf. | Paris 2,5 | Paris 1,8 | Compr. × 1 | Compr. × 3 | Combinaison |
|---|---|---|---|---|---|---|
| Champions constructeurs différents | 5,4 | 5,6 | 5,5 | 5,5 | 5,4 | **6,1** |
| Champions pilotes différents | 5,9 | 6,9 | 6,1 | 6,1 | 6,9 | 6,3 |
| Séries avec 5 titres consécutifs | 0 % | 0 % | 10 % | 0 % | 0 % | 10 % |
| Remontées (+3 places d'une saison à l'autre) | 14,4 | 13,3 | 14,8 | 13,5 | 19,2 | 16,5 |
| Saisons sans changement d'étage | 7 % | 3 % | 2 % | 2 % | 1 % | 1 % |
| Écart 1re–dernière voiture (%, objectif 1,5–4) | 1,07 | 2,98 | 1,35 | 1,20 | 1,12 | 1,44 |
| Saisons où la dernière écurie marque (objectif 40–90 %) | 95 % | 52 % | 88 % | 92 % | 87 % | 76 % |
| Titre ouvert avant la dernière manche | 30 % | 39 % | 27 % | 43 % | 36 % | 29 % |
| Dominations pilotes (≥ 120 points) | 11 % | 12 % | 11 % | 10 % | 16 % | 14 % |
| Domination constructeurs (≥ 150 points) | 17 % | 23 % | 21 % | 24 % | 25 % | **27 %** |
| Victoires inattendues par saison | 2,3 | 4,0 | 2,5 | 2,8 | 3,4 | 3,7 |
| Écuries sans victoire sur 10 saisons | 0,1 | 0,1 | 0,3 | 0,3 | 0,6 | 0,4 |

## Lecture

- **Réussi** : la combinaison (paris × 1,8 + compréhension × 3) fait bouger 32 % des écuries pendant la saison (16 % aujourd'hui), la
  1re saison n'est plus figée, il y a plus de champions différents (6,1) et de remontées (16,5), et deux indicateurs passent dans leur
  objectif (écart entre voitures 1,44 %, presque dans 1,5–4 ; dernière écurie qui marque : 76 %).
- **Défavorable** : plus de dominations au championnat constructeurs (17 → 27 %) et pilotes (11 → 14 %) ; une série de 5 titres
  apparaît dans 1 partie sur 10 ; le titre n'est pas plus souvent ouvert (29 %).
- **Paris × 2,5** : trop fort (40 % des écuries bougent, la dernière ne marque qu'une saison sur deux).
- 10 graines restent peu : écarts de quelques points non significatifs.
- **Non mesuré** : l'interface (choix « ambitieux » pour le joueur, message de l'ingénieur sur la compréhension) n'existe pas encore ;
  le joueur contre IA n'est pas mesuré.

## Décision (03/12, D-261 VALIDÉE)

Réglage retenu : paris × 1,8 + compréhension × 3, actifs par défaut en version 1.39 (`PARI_EVOLUTION.gainReussite` = 1,8 ;
`COMPREHENSION.moyenne` = 1,8, `ecart` = 1,5 : équivalents exacts des paramètres de laboratoire mesurés ci-dessus). Valeurs provisoires :
à reprendre à la grande campagne d'équilibrage, en surveillant les dominations. Levier « essais renforcés sur la voiture actuelle » : plus tard.
