# D-368 — Recherche des écuries de tête : mesure avant / après (27/12/2026)

Mesures **indicatives** (D-120). Méthode D-076.

## Dynasties d'abord

| | Avant | Après | Objectif |
| --- | --- | --- | --- |
| Parties avec 5 titres constructeurs d'affilée ou plus | 2 % (1 sur 64) | **6 % (4 sur 64)**, fourchette 2 à 15 % | 25 % au plus : **atteint** |
| Parties avec 5 titres pilotes d'affilée ou plus | 6 % (4 sur 64) | 8 % (5 sur 64) | (même seuil) atteint |
| Plus longue série constructeurs, en moyenne | 2,9 | 3,0 | |
| Plus longue série pilotes, en moyenne | 2,7 | 2,9 | |

La hausse de 1 à 4 parties **peut être du hasard** (écart de 5 points, à plus ou moins 7). Aucune partie n'atteint 6 titres constructeurs d'affilée après (une avant).
La série pilotes d'au moins 3 titres passe de 48 à 58 % : non prouvé non plus, mais c'est le sens défavorable.

## Conclusion

**Les grandes écuries sont un peu moins condamnées, sans dynasties. Mais l'effet est modeste : elles chutent toujours.**

- Leur rang moyen en 2034–2036 passe de 6,9 à 6,5 (environ un tiers de place). En 2036 seul : 6,95 puis 6,70, écart non prouvé. Elles partaient de 2,5.
- La chute est surtout retardée, d'environ un à deux ans (lecture approximative du tableau des rangs, saison par saison).
- Au moins une grande dans le top 3 en 2036 : 50 % des parties avant, 69 % après.
- Grandes (sur 4) classées 7e ou pire en fin de période : 2,3 avant, 1,9 après.
- Le classement continue de se retourner : la corrélation 2027 ↔ 2036 passe de −0,30 à −0,19. Elle reste négative (les premiers finissent plutôt derniers).

Le critère fixé par D-368 pour publier (séries de 5 titres ≤ 25 %) est respecté. La décision revient au porteur ; ce changement ne suffit pas, à lui seul, à « sauver » une grande écurie.

## Le défavorable

- **Moins de champions différents** sur 10 saisons : constructeurs 5,5 → 5,1, pilotes 6,0 → 5,5.
- **Écuries sans aucune victoire en 10 saisons** : 0,2 → 0,4 par partie.
- **Les petites écuries remontent moins** : rang 2034–2036 de 5,1 à 5,5 ; 224 → 207 points par saison. Trésorerie 2036 : 201 → 189 M€.
- **Les écuries moyennes** marquent moins en 2030–2033 (181 → 166 points).
- Titres constructeurs sur les 640 saisons : Aston Martyn 46 → 27, Alpyne 53 → 41, Cadilac 32 → 23.
- Grandes : un peu plus d'amendes, de dépassement du plafond et d'apports exceptionnels (montants très faibles) ; elles conçoivent moins de pièces (19,2 → 16,7 par an), c'est le prix de la recherche.

## Objectifs non atteints (avant comme après)

- **Écuries victorieuses par saison, objectif 2 à 5 (D-290) : 5,9 avant et après. Non atteint.** (La fourchette plus ancienne 4 à 6 de D-081, encore utilisée par l'outil du dépôt, est tenue en moyenne ; 61 à 62 % des saisons sont dedans.)
- **Écart de performance première–dernière voiture, objectif 1,5 à 4 % : 1,16 % puis 1,13 %. Non atteint.**
- Deux « NON / oui » du tableau 7 sont des effets d'arrondi à la limite : vainqueurs différents par saison 8,0 → 8,1 (objectif 3 à 8) et dernière écurie qui marque 90 % → 89 % (objectif 40 à 90 %).

## Le changement agit-il ? Oui

Projets de recherche par grande écurie et par an : 4,6 → 6,5 (en 2027 : 4,3 → 9,0 ; en 2028 : 1,4 → 3,3). Petites : 14,7 → 15,5. Moyennes : 11,6 → 12,8.
Les petites et moyennes changent aussi à partir de 2031 : la règle visait toute écurie **forte à ce moment-là**, donc aussi les anciennes petites devenues fortes (explication lue dans le code, effet par écurie non isolé).
Même après, les grandes cherchent bien moins que les petites (6,5 contre 15,5). La cause de cet écart restant n'a pas été mesurée.

## Ce qui a été fait, et les limites

- 64 parties sans joueur (graines 1 à 64), 10 saisons (2027 à 2036), dans les deux copies : 128 parties, 1 280 saisons.
- Seule différence entre les copies : la ligne `cible--` des prétendants, supprimée dans `rechercheConseillee`.
- Les copies sont en version 1.99.32. La version 1.99.33, publiée pendant la mesure, ne change que des aides pour le joueur : **vérifié sur les graines 1 et 2**, elle donne exactement les mêmes 10 saisons que la copie « avant ».
- « ± » = intervalle à 95 %, l'unité étant la partie. « Au-delà du hasard : oui » signifie que l'écart dépasse cet intervalle. Sur plusieurs centaines de lignes, une vingtaine environ peuvent ressortir « oui » par pur hasard.
- Parties sans joueur : rien n'est dit sur la carrière d'un joueur ni sur ses renvois. Les renvois de directeurs d'écurie par l'IA chez les grandes ne bougent pas (1,0 par partie).
- L'écart avec le testeur (il mesurait 6,9 → 5,5 en 2033 sur 8 parties ; ici 6,55 → 6,05 sur 64) montre que son effet était surestimé par le petit nombre de parties.

Fichiers : `sonde.mts` (mesure), `lancer.sh` (reprise possible), `analyse.mts` (tableaux), `brut/avant` et `brut/apres` (une partie par fichier), `chiffres/tableaux.md` (copie des tableaux ci-dessous).

---

# Tous les indicateurs

## 1. Dynasties

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| Plus longue série de titres constructeurs (moyenne) | 2,92 ± 0,22 | 2,95 ± 0,22 | +0,03 ± 0,35 | non |
| Plus longue série de titres pilotes (moyenne) | 2,73 ± 0,26 | 2,88 ± 0,26 | +0,14 ± 0,27 | non |
| Parties avec une série constructeurs ≥ 3 | 66 % (42/64 ; 53–76 %) | 69 % (44/64 ; 57–79 %) | +3 ± 17 pts (avant seul 15, après seul 17) | non |
| Parties avec une série constructeurs ≥ 4 | 27 % (17/64 ; 17–38 %) | 23 % (15/64 ; 15–35 %) | -3 ± 15 pts (avant seul 13, après seul 11) | non |
| Parties avec une série constructeurs ≥ 5 | 2 % (1/64 ; 0–8 %) | 6 % (4/64 ; 2–15 %) | +5 ± 7 pts (avant seul 1, après seul 4) | non |
| Parties avec une série constructeurs ≥ 6 | 2 % (1/64 ; 0–8 %) | 0 % (0/64 ; 0–6 %) | -2 ± 3 pts (avant seul 1, après seul 0) | non |
| Parties avec une série constructeurs ≥ 7 | 0 % (0/64 ; 0–6 %) | 0 % (0/64 ; 0–6 %) | 0 ± 0 pts (avant seul 0, après seul 0) | non |
| Parties avec une série pilotes ≥ 3 | 48 % (31/64 ; 37–60 %) | 58 % (37/64 ; 46–69 %) | +9 ± 16 pts (avant seul 10, après seul 16) | non |
| Parties avec une série pilotes ≥ 4 | 19 % (12/64 ; 11–30 %) | 25 % (16/64 ; 16–37 %) | +6 ± 11 pts (avant seul 5, après seul 9) | non |
| Parties avec une série pilotes ≥ 5 | 6 % (4/64 ; 2–15 %) | 8 % (5/64 ; 3–17 %) | +2 ± 5 pts (avant seul 1, après seul 2) | non |
| Parties avec une série pilotes ≥ 6 | 3 % (2/64 ; 1–11 %) | 2 % (1/64 ; 0–8 %) | -2 ± 3 pts (avant seul 1, après seul 0) | non |
| Parties avec une série pilotes ≥ 7 | 0 % (0/64 ; 0–6 %) | 0 % (0/64 ; 0–6 %) | 0 ± 0 pts (avant seul 0, après seul 0) | non |

## Détail : séries de 5 titres constructeurs ou plus, par écurie

| Écurie | Avant (parties) | Après (parties) |
| --- | --- | --- |
| Mercédes | 0 | 1 |
| Ferrary | 0 | 0 |
| McLarren | 0 | 0 |
| Red Bul | 1 | 0 |
| Aston Martyn | 0 | 1 |
| Wiliams | 0 | 0 |
| Racing Buls | 0 | 0 |
| Alpyne | 0 | 1 |
| Haass | 0 | 0 |
| Audy | 0 | 0 |
| Cadilac | 0 | 1 |

## Détail : plus longue série de chaque partie (nombre de parties)

| Longueur | Constructeurs avant | Constructeurs après | Pilotes avant | Pilotes après |
| --- | --- | --- | --- | --- |
| 1 | 2 | 2 | 2 | 3 |
| 2 | 20 | 18 | 31 | 24 |
| 3 | 25 | 29 | 19 | 21 |
| 4 | 16 | 11 | 8 | 11 |
| 5 | 0 | 4 | 2 | 4 |
| 6 | 1 | 0 | 2 | 1 |
| 7 | 0 | 0 | 0 | 0 |
| 8 | 0 | 0 | 0 | 0 |
| 9 | 0 | 0 | 0 | 0 |
| 10 | 0 | 0 | 0 | 0 |

## 2. Rang moyen des écuries grandes par saison

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| 2027 | 2,50 ± 0,00 | 2,50 ± 0,00 | 0,00 ± 0,00 | non |
| 2028 | 2,63 ± 0,05 | 2,60 ± 0,05 | -0,03 ± 0,04 | non |
| 2029 | 3,02 ± 0,12 | 3,00 ± 0,11 | -0,02 ± 0,07 | non |
| 2030 | 4,24 ± 0,39 | 3,93 ± 0,29 | -0,31 ± 0,18 | oui |
| 2031 | 5,27 ± 0,40 | 5,04 ± 0,33 | -0,24 ± 0,23 | oui |
| 2032 | 6,39 ± 0,33 | 5,90 ± 0,33 | -0,48 ± 0,34 | oui |
| 2033 | 6,55 ± 0,36 | 6,05 ± 0,33 | -0,49 ± 0,33 | oui |
| 2034 | 6,78 ± 0,32 | 6,38 ± 0,33 | -0,40 ± 0,33 | oui |
| 2035 | 6,89 ± 0,37 | 6,53 ± 0,32 | -0,36 ± 0,33 | oui |
| 2036 | 6,95 ± 0,36 | 6,70 ± 0,28 | -0,25 ± 0,37 | non |
| 10 saisons | 5,12 ± 0,17 | 4,86 ± 0,16 | -0,26 ± 0,14 | oui |
| 2034–2036 | 6,87 ± 0,29 | 6,54 ± 0,27 | -0,34 ± 0,27 | oui |

## 2. Rang moyen des écuries moyennes par saison

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| 2027 | 7,15 ± 0,17 | 7,20 ± 0,18 | +0,06 ± 0,09 | non |
| 2028 | 7,51 ± 0,15 | 7,56 ± 0,16 | +0,05 ± 0,12 | non |
| 2029 | 7,24 ± 0,20 | 7,26 ± 0,19 | +0,02 ± 0,16 | non |
| 2030 | 6,54 ± 0,32 | 6,86 ± 0,31 | +0,32 ± 0,22 | oui |
| 2031 | 6,34 ± 0,44 | 6,57 ± 0,40 | +0,22 ± 0,31 | non |
| 2032 | 6,09 ± 0,41 | 6,33 ± 0,34 | +0,24 ± 0,36 | non |
| 2033 | 6,01 ± 0,37 | 6,35 ± 0,36 | +0,35 ± 0,35 | non |
| 2034 | 6,05 ± 0,43 | 6,24 ± 0,38 | +0,20 ± 0,41 | non |
| 2035 | 6,01 ± 0,37 | 5,97 ± 0,38 | -0,04 ± 0,42 | non |
| 2036 | 5,97 ± 0,36 | 5,80 ± 0,42 | -0,17 ± 0,52 | non |
| 10 saisons | 6,49 ± 0,18 | 6,61 ± 0,19 | +0,13 ± 0,18 | non |
| 2034–2036 | 6,01 ± 0,31 | 6,01 ± 0,33 | -0,00 ± 0,37 | non |

## 2. Rang moyen des écuries petites par saison

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| 2027 | 8,64 ± 0,13 | 8,60 ± 0,13 | -0,04 ± 0,07 | non |
| 2028 | 8,24 ± 0,11 | 8,23 ± 0,11 | -0,01 ± 0,09 | non |
| 2029 | 8,05 ± 0,16 | 8,06 ± 0,16 | +0,00 ± 0,11 | non |
| 2030 | 7,36 ± 0,31 | 7,43 ± 0,29 | +0,07 ± 0,15 | non |
| 2031 | 6,47 ± 0,33 | 6,54 ± 0,31 | +0,07 ± 0,23 | non |
| 2032 | 5,55 ± 0,29 | 5,85 ± 0,29 | +0,30 ± 0,30 | oui |
| 2033 | 5,45 ± 0,33 | 5,68 ± 0,31 | +0,23 ± 0,32 | non |
| 2034 | 5,18 ± 0,34 | 5,44 ± 0,29 | +0,25 ± 0,34 | non |
| 2035 | 5,11 ± 0,28 | 5,49 ± 0,33 | +0,39 ± 0,32 | oui |
| 2036 | 5,08 ± 0,33 | 5,45 ± 0,32 | +0,38 ± 0,43 | non |
| 10 saisons | 6,51 ± 0,16 | 6,68 ± 0,15 | +0,16 ± 0,14 | oui |
| 2034–2036 | 5,12 ± 0,26 | 5,46 ± 0,25 | +0,34 ± 0,31 | oui |

## 2 bis. Rang par écurie

| Écurie | avant 2027 | avant 2030 | avant 2033 | avant 2036 | apres 2027 | apres 2030 | apres 2033 | apres 2036 | avant 10 s. | après 10 s. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Mercédes | 2,5 | 4,0 | 7,1 | 7,1 | 2,5 | 3,5 | 6,6 | 6,8 | 5,3 | 5,0 |
| Ferrary | 2,5 | 4,3 | 5,8 | 6,3 | 2,6 | 4,1 | 4,9 | 5,8 | 4,8 | 4,3 |
| McLarren | 2,2 | 3,6 | 6,8 | 7,5 | 2,3 | 3,4 | 6,6 | 7,4 | 5,2 | 5,0 |
| Red Bul | 2,8 | 5,0 | 6,4 | 6,9 | 2,7 | 4,7 | 6,2 | 6,8 | 5,2 | 5,1 |
| Aston Martyn | 7,9 | 8,2 | 5,7 | 4,7 | 7,9 | 8,6 | 6,3 | 5,5 | 6,8 | 7,3 |
| Wiliams | 5,0 | 3,2 | 5,8 | 7,4 | 5,0 | 3,5 | 5,6 | 6,1 | 5,4 | 5,0 |
| Racing Buls | 8,5 | 8,2 | 6,6 | 5,8 | 8,7 | 8,5 | 7,1 | 5,8 | 7,3 | 7,6 |
| Alpyne | 6,9 | 5,8 | 5,5 | 5,5 | 6,9 | 6,2 | 5,6 | 5,9 | 5,8 | 5,9 |
| Haass | 8,4 | 7,5 | 5,7 | 5,8 | 8,4 | 7,6 | 5,7 | 5,8 | 6,8 | 7,1 |
| Audy | 9,8 | 7,5 | 4,8 | 4,7 | 9,7 | 7,6 | 5,1 | 4,6 | 6,3 | 6,4 |
| Cadilac | 9,5 | 8,6 | 5,8 | 4,4 | 9,3 | 8,4 | 6,4 | 5,5 | 7,2 | 7,3 |

## 2 ter. Points et victoires

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| Points par saison et par écurie, grandes, 2027–2029 | 392 ± 4 | 394 ± 4 | +2 ± 2 | non |
| Victoires par saison et par écurie, grandes, 2027–2029 | 4,50 ± 0,08 | 4,54 ± 0,07 | +0,04 ± 0,05 | non |
| Points par saison et par écurie, grandes, 2030–2033 | 198 ± 13 | 218 ± 11 | +20 ± 8 | oui |
| Victoires par saison et par écurie, grandes, 2030–2033 | 2,10 ± 0,21 | 2,38 ± 0,18 | +0,28 ± 0,16 | oui |
| Points par saison et par écurie, grandes, 2034–2036 | 149 ± 12 | 164 ± 11 | +15 ± 11 | oui |
| Victoires par saison et par écurie, grandes, 2034–2036 | 1,35 ± 0,20 | 1,50 ± 0,18 | +0,15 ± 0,18 | non |
| Points par saison et par écurie, moyennes, 2027–2029 | 93 ± 5 | 91 ± 5 | -2 ± 2 | non |
| Victoires par saison et par écurie, moyennes, 2027–2029 | 0,49 ± 0,09 | 0,42 ± 0,09 | -0,07 ± 0,05 | oui |
| Points par saison et par écurie, moyennes, 2030–2033 | 181 ± 14 | 166 ± 11 | -16 ± 9 | oui |
| Victoires par saison et par écurie, moyennes, 2030–2033 | 1,79 ± 0,26 | 1,53 ± 0,19 | -0,26 ± 0,19 | oui |
| Points par saison et par écurie, moyennes, 2034–2036 | 186 ± 12 | 189 ± 13 | +3 ± 15 | non |
| Victoires par saison et par écurie, moyennes, 2034–2036 | 1,82 ± 0,22 | 1,88 ± 0,22 | +0,07 ± 0,26 | non |
| Points par saison et par écurie, petites, 2027–2029 | 44 ± 3 | 44 ± 3 | -0 ± 1 | non |
| Victoires par saison et par écurie, petites, 2027–2029 | 0,14 ± 0,03 | 0,15 ± 0,04 | +0,01 ± 0,04 | non |
| Points par saison et par écurie, petites, 2030–2033 | 175 ± 10 | 167 ± 10 | -8 ± 7 | oui |
| Victoires par saison et par écurie, petites, 2030–2033 | 1,60 ± 0,18 | 1,51 ± 0,17 | -0,08 ± 0,13 | non |
| Points par saison et par écurie, petites, 2034–2036 | 224 ± 11 | 207 ± 10 | -17 ± 13 | oui |
| Victoires par saison et par écurie, petites, 2034–2036 | 2,37 ± 0,18 | 2,16 ± 0,18 | -0,20 ± 0,23 | non |

## 2 quater. « Grandes condamnées ? » (critères fixés avant lecture)

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| Grandes (sur 4) classées 7e ou pire en moyenne 2034–2036 | 2,31 ± 0,23 | 1,86 ± 0,22 | -0,45 ± 0,27 | oui |
| Grandes (sur 4) dans le top 4 en moyenne 2034–2036 | 0,78 ± 0,18 | 1,05 ± 0,17 | +0,27 ± 0,19 | oui |
| Au moins une grande dans le top 3 en 2036 | 50 % (32/64 ; 38–62 %) | 69 % (44/64 ; 57–79 %) | +19 ± 16 pts (avant seul 8, après seul 20) | oui |
| Au moins un titre constructeurs d’une grande en 2032–2036 | 66 % (42/64 ; 53–76 %) | 75 % (48/64 ; 63–84 %) | +9 ± 13 pts (avant seul 6, après seul 12) | non |
| Titres constructeurs des grandes sur 10 saisons | 5,47 ± 0,42 | 5,91 ± 0,42 | +0,44 ± 0,41 | oui |

## 2 quinquies. Part des titres constructeurs par saison

| Saison | Grandes avant | Grandes après | Petites avant | Petites après |
| --- | --- | --- | --- | --- |
| 2027 | 100 % | 100 % | 0 % | 0 % |
| 2028 | 100 % | 100 % | 0 % | 0 % |
| 2029 | 91 % | 95 % | 0 % | 0 % |
| 2030 | 64 % | 66 % | 9 % | 6 % |
| 2031 | 44 % | 58 % | 23 % | 20 % |
| 2032 | 34 % | 52 % | 39 % | 27 % |
| 2033 | 34 % | 39 % | 33 % | 38 % |
| 2034 | 33 % | 34 % | 44 % | 47 % |
| 2035 | 23 % | 28 % | 55 % | 41 % |
| 2036 | 23 % | 19 % | 48 % | 50 % |

## 2 sexies. Titres constructeurs par écurie (sur toutes les saisons)

| Écurie | Avant | Après |
| --- | --- | --- |
| Mercédes | 76 | 98 |
| Ferrary | 90 | 109 |
| McLarren | 112 | 104 |
| Red Bul | 72 | 67 |
| Aston Martyn | 46 | 27 |
| Wiliams | 57 | 60 |
| Racing Buls | 26 | 29 |
| Alpyne | 53 | 41 |
| Haass | 29 | 29 |
| Audy | 47 | 53 |
| Cadilac | 32 | 23 |

## 3 et 4. Corrélation de rang, champions, victoires

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| Corrélation de rang 2027 ↔ 2028 | 0,83 ± 0,02 | 0,84 ± 0,02 | +0,01 ± 0,01 | oui |
| Corrélation de rang 2027 ↔ 2029 | 0,79 ± 0,02 | 0,78 ± 0,02 | -0,01 ± 0,02 | non |
| Corrélation de rang 2027 ↔ 2030 | 0,54 ± 0,08 | 0,60 ± 0,06 | +0,06 ± 0,04 | oui |
| Corrélation de rang 2027 ↔ 2031 | 0,21 ± 0,09 | 0,32 ± 0,07 | +0,11 ± 0,05 | oui |
| Corrélation de rang 2027 ↔ 2032 | -0,09 ± 0,07 | 0,06 ± 0,08 | +0,15 ± 0,08 | oui |
| Corrélation de rang 2027 ↔ 2033 | -0,14 ± 0,08 | 0,01 ± 0,07 | +0,15 ± 0,08 | oui |
| Corrélation de rang 2027 ↔ 2034 | -0,21 ± 0,08 | -0,03 ± 0,08 | +0,18 ± 0,09 | oui |
| Corrélation de rang 2027 ↔ 2035 | -0,27 ± 0,08 | -0,11 ± 0,07 | +0,16 ± 0,08 | oui |
| Corrélation de rang 2027 ↔ 2036 | -0,30 ± 0,08 | -0,19 ± 0,08 | +0,12 ± 0,09 | oui |
| Champions constructeurs différents sur 10 saisons | 5,52 ± 0,28 | 5,06 ± 0,27 | -0,45 ± 0,39 | oui |
| Champions pilotes différents sur 10 saisons | 5,95 ± 0,40 | 5,47 ± 0,35 | -0,48 ± 0,37 | oui |
| Écuries victorieuses en Grand Prix par an | 5,87 ± 0,11 | 5,93 ± 0,13 | +0,06 ± 0,12 | non |
| Vainqueurs (pilotes) différents par an | 7,97 ± 0,14 | 8,09 ± 0,17 | +0,11 ± 0,15 | non |
| Grands Prix gagnés par les grandes (%) | 51,5 ± 2,3 | 54,8 ± 2,1 | +3,3 ± 1,8 | oui |
| Saisons avec 2 à 5 écuries victorieuses (%) | 42 ± 4 | 42 ± 4 | +0 ± 4 | non |
| Saisons avec 4 à 6 écuries victorieuses (%) | 62 ± 4 | 61 ± 4 | -1 ± 4 | non |

## 5. Projets de recherche lancés par écurie et par an

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| grandes, 10 saisons | 4,60 ± 0,19 | 6,50 ± 0,18 | +1,90 ± 0,19 | oui |
| grandes, 2027 | 4,3 ± 0,1 | 9,0 ± 0,2 | +4,7 ± 0,1 | oui |
| grandes, 2028 | 1,4 ± 0,1 | 3,3 ± 0,2 | +1,9 ± 0,2 | oui |
| grandes, 2029 | 2,8 ± 0,6 | 5,7 ± 1,2 | +3,0 ± 0,6 | oui |
| grandes, 2030 | 3,7 ± 0,6 | 6,4 ± 1,0 | +2,7 ± 0,6 | oui |
| grandes, 2031 | 4,6 ± 0,7 | 6,7 ± 1,1 | +2,1 ± 0,7 | oui |
| grandes, 2032 | 4,3 ± 0,4 | 5,8 ± 0,6 | +1,6 ± 0,6 | oui |
| grandes, 2033 | 5,9 ± 0,6 | 6,6 ± 0,7 | +0,7 ± 0,6 | oui |
| grandes, 2034 | 5,8 ± 0,5 | 6,2 ± 0,7 | +0,4 ± 0,6 | non |
| grandes, 2035 | 6,6 ± 0,7 | 7,9 ± 0,7 | +1,2 ± 0,8 | oui |
| grandes, 2036 | 6,6 ± 0,7 | 7,3 ± 0,7 | +0,6 ± 0,9 | non |
| moyennes, 10 saisons | 11,60 ± 0,37 | 12,79 ± 0,33 | +1,19 ± 0,33 | oui |
| moyennes, 2027 | 19,6 ± 0,9 | 19,6 ± 0,9 | +0,0 ± 0,0 | non |
| moyennes, 2028 | 10,5 ± 0,7 | 10,4 ± 0,7 | -0,1 ± 0,4 | non |
| moyennes, 2029 | 11,9 ± 0,9 | 11,6 ± 0,9 | -0,2 ± 0,5 | non |
| moyennes, 2030 | 12,0 ± 0,9 | 12,6 ± 0,9 | +0,6 ± 0,6 | non |
| moyennes, 2031 | 10,3 ± 1,0 | 11,8 ± 1,0 | +1,5 ± 0,7 | oui |
| moyennes, 2032 | 9,3 ± 1,0 | 10,7 ± 0,8 | +1,4 ± 0,9 | oui |
| moyennes, 2033 | 9,4 ± 1,0 | 12,1 ± 1,1 | +2,7 ± 1,0 | oui |
| moyennes, 2034 | 10,1 ± 1,0 | 12,2 ± 0,8 | +2,1 ± 0,9 | oui |
| moyennes, 2035 | 11,7 ± 1,1 | 14,0 ± 1,1 | +2,3 ± 1,2 | oui |
| moyennes, 2036 | 11,3 ± 0,9 | 12,8 ± 0,9 | +1,5 ± 1,0 | oui |
| petites, 10 saisons | 14,67 ± 0,31 | 15,48 ± 0,34 | +0,81 ± 0,24 | oui |
| petites, 2027 | 24,5 ± 0,3 | 24,6 ± 0,3 | +0,0 ± 0,0 | non |
| petites, 2028 | 14,7 ± 0,6 | 14,7 ± 0,6 | -0,0 ± 0,3 | non |
| petites, 2029 | 14,5 ± 0,6 | 14,6 ± 0,7 | +0,1 ± 0,4 | non |
| petites, 2030 | 15,3 ± 0,7 | 15,0 ± 0,7 | -0,3 ± 0,4 | non |
| petites, 2031 | 14,6 ± 1,0 | 15,3 ± 0,9 | +0,6 ± 0,6 | oui |
| petites, 2032 | 12,6 ± 0,9 | 13,4 ± 0,8 | +0,7 ± 0,6 | oui |
| petites, 2033 | 12,3 ± 0,9 | 14,1 ± 1,0 | +1,8 ± 0,8 | oui |
| petites, 2034 | 12,8 ± 0,8 | 14,1 ± 0,8 | +1,3 ± 0,8 | oui |
| petites, 2035 | 12,6 ± 0,9 | 14,9 ± 1,0 | +2,3 ± 1,0 | oui |
| petites, 2036 | 12,7 ± 0,9 | 14,2 ± 1,0 | +1,5 ± 0,9 | oui |

## 5. Projets de conception de pièces lancés par écurie et par an

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| grandes, 10 saisons | 19,20 ± 0,51 | 16,66 ± 0,36 | -2,54 ± 0,35 | oui |
| grandes, 2027 | 33,3 ± 0,2 | 26,4 ± 0,2 | -6,9 ± 0,1 | oui |
| grandes, 2028 | 24,8 ± 0,3 | 22,0 ± 0,2 | -2,8 ± 0,2 | oui |
| grandes, 2029 | 21,3 ± 0,6 | 17,0 ± 1,4 | -4,3 ± 0,9 | oui |
| grandes, 2030 | 21,9 ± 1,0 | 17,8 ± 1,4 | -4,1 ± 0,7 | oui |
| grandes, 2031 | 19,2 ± 1,5 | 16,1 ± 1,3 | -3,1 ± 1,0 | oui |
| grandes, 2032 | 17,8 ± 1,5 | 16,3 ± 1,0 | -1,5 ± 1,1 | oui |
| grandes, 2033 | 13,3 ± 1,2 | 13,5 ± 1,0 | +0,2 ± 1,1 | non |
| grandes, 2034 | 14,0 ± 1,2 | 14,1 ± 1,0 | +0,1 ± 1,1 | non |
| grandes, 2035 | 12,9 ± 1,1 | 11,2 ± 1,1 | -1,7 ± 1,2 | oui |
| grandes, 2036 | 13,5 ± 1,4 | 12,2 ± 1,0 | -1,2 ± 1,3 | non |
| moyennes, 10 saisons | 14,63 ± 0,57 | 12,97 ± 0,42 | -1,66 ± 0,46 | oui |
| moyennes, 2027 | 11,3 ± 0,5 | 11,3 ± 0,5 | 0,0 ± 0,0 | non |
| moyennes, 2028 | 12,8 ± 0,6 | 12,7 ± 0,6 | -0,1 ± 0,4 | non |
| moyennes, 2029 | 11,5 ± 0,8 | 11,2 ± 0,7 | -0,3 ± 0,4 | non |
| moyennes, 2030 | 12,9 ± 0,9 | 11,5 ± 0,8 | -1,4 ± 0,6 | oui |
| moyennes, 2031 | 15,2 ± 1,2 | 12,4 ± 1,0 | -2,8 ± 0,8 | oui |
| moyennes, 2032 | 16,6 ± 1,5 | 14,4 ± 1,3 | -2,2 ± 1,2 | oui |
| moyennes, 2033 | 16,7 ± 1,5 | 14,4 ± 1,1 | -2,3 ± 1,4 | oui |
| moyennes, 2034 | 17,0 ± 1,3 | 14,8 ± 1,1 | -2,2 ± 1,3 | oui |
| moyennes, 2035 | 15,8 ± 1,4 | 12,3 ± 1,1 | -3,5 ± 1,3 | oui |
| moyennes, 2036 | 16,5 ± 1,4 | 14,6 ± 1,3 | -1,8 ± 1,4 | oui |
| petites, 10 saisons | 14,26 ± 0,45 | 12,57 ± 0,31 | -1,69 ± 0,40 | oui |
| petites, 2027 | 9,0 ± 0,3 | 9,0 ± 0,3 | 0,0 ± 0,0 | non |
| petites, 2028 | 9,9 ± 0,4 | 10,0 ± 0,4 | +0,1 ± 0,3 | non |
| petites, 2029 | 9,7 ± 0,5 | 9,6 ± 0,5 | -0,0 ± 0,3 | non |
| petites, 2030 | 10,6 ± 0,6 | 10,5 ± 0,6 | -0,1 ± 0,4 | non |
| petites, 2031 | 12,4 ± 1,1 | 11,8 ± 0,9 | -0,7 ± 0,6 | oui |
| petites, 2032 | 16,3 ± 1,0 | 14,5 ± 0,8 | -1,8 ± 0,8 | oui |
| petites, 2033 | 18,6 ± 1,1 | 15,3 ± 1,0 | -3,3 ± 1,1 | oui |
| petites, 2034 | 18,5 ± 1,2 | 15,8 ± 1,0 | -2,8 ± 1,1 | oui |
| petites, 2035 | 18,3 ± 1,3 | 13,8 ± 1,4 | -4,4 ± 1,4 | oui |
| petites, 2036 | 19,3 ± 1,3 | 15,5 ± 1,2 | -3,9 ± 1,3 | oui |

## 6. Finances (M€) et incidents, par écurie et par saison

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| Trésorerie de fin de saison, grandes | 171,2 ± 6,4 | 175,0 ± 6,1 | +3,7 ± 3,4 | oui |
| Dette, grandes | 1,2 ± 0,4 | 1,1 ± 0,5 | -0,1 ± 0,4 | non |
| Recettes, grandes | 364,4 ± 4,9 | 368,2 ± 4,6 | +3,8 ± 2,6 | oui |
| Dépenses, grandes | 370,1 ± 4,4 | 373,6 ± 4,0 | +3,5 ± 2,2 | oui |
| Apports exceptionnels, grandes | 0,47 ± 0,18 | 0,71 ± 0,25 | +0,24 ± 0,21 | oui |
| Amendes, grandes | 0,010 ± 0,008 | 0,016 ± 0,010 | +0,005 ± 0,005 | oui |
| Dépassement du plafond, grandes | 0,005 ± 0,004 | 0,008 ± 0,005 | +0,003 ± 0,002 | oui |
| Part des saisons en état de crise ou de tension (%), grandes | 0,2 ± 0,1 | 0,2 ± 0,3 | +0,1 ± 0,3 | non |
| Trésorerie 2036, grandes | 131 ± 10 | 138 ± 10 | +7 ± 9 | non |
| Trésorerie de fin de saison, moyennes | 130,9 ± 5,9 | 129,2 ± 5,8 | -1,7 ± 4,6 | non |
| Dette, moyennes | 3,5 ± 0,9 | 3,5 ± 0,9 | -0,0 ± 0,9 | non |
| Recettes, moyennes | 284,5 ± 4,0 | 284,3 ± 4,2 | -0,2 ± 3,1 | non |
| Dépenses, moyennes | 276,8 ± 3,4 | 277,0 ± 3,7 | +0,2 ± 2,4 | non |
| Apports exceptionnels, moyennes | 0,95 ± 0,30 | 1,18 ± 0,34 | +0,24 ± 0,24 | non |
| Amendes, moyennes | 0,008 ± 0,011 | 0,008 ± 0,008 | +0,000 ± 0,003 | non |
| Dépassement du plafond, moyennes | 0,004 ± 0,005 | 0,004 ± 0,004 | +0,000 ± 0,002 | non |
| Part des saisons en état de crise ou de tension (%), moyennes | 0,4 ± 0,3 | 0,4 ± 0,3 | 0,0 ± 0,3 | non |
| Trésorerie 2036, moyennes | 184 ± 13 | 182 ± 12 | -2 ± 13 | non |
| Trésorerie de fin de saison, petites | 150,8 ± 4,7 | 147,7 ± 5,3 | -3,1 ± 3,4 | non |
| Dette, petites | 2,2 ± 0,6 | 2,4 ± 0,7 | +0,3 ± 0,6 | non |
| Recettes, petites | 290,9 ± 3,9 | 288,4 ± 3,9 | -2,5 ± 2,6 | non |
| Dépenses, petites | 284,8 ± 3,7 | 283,2 ± 3,5 | -1,6 ± 2,5 | non |
| Apports exceptionnels, petites | 0,70 ± 0,16 | 0,85 ± 0,21 | +0,15 ± 0,17 | non |
| Amendes, petites | 0,004 ± 0,003 | 0,005 ± 0,006 | +0,001 ± 0,006 | non |
| Dépassement du plafond, petites | 0,002 ± 0,001 | 0,003 ± 0,003 | +0,001 ± 0,003 | non |
| Part des saisons en état de crise ou de tension (%), petites | 0,0 ± 0,1 | 0,0 ± 0,1 | 0,0 ± 0,1 | non |
| Trésorerie 2036, petites | 201 ± 10 | 189 ± 11 | -12 ± 10 | oui |

## 6 bis. Événements du monde, par partie (10 saisons)

| Indicateur | Avant | Après | Écart après − avant (mêmes graines) | Écart au-delà du hasard ? |
| --- | --- | --- | --- | --- |
| academie.depart, grandes | 50,8 ± 3,0 | 50,6 ± 3,0 | -0,2 ± 0,7 | non |
| academie.depart, petites | 60,1 ± 1,9 | 60,2 ± 1,9 | +0,1 ± 0,7 | non |
| academie.depart, toutes | 158,2 ± 4,5 | 158,4 ± 4,3 | +0,2 ± 1,0 | non |
| conception.erreur_concept, grandes | 281,8 ± 7,3 | 246,4 ± 5,8 | -35,4 ± 5,6 | oui |
| conception.erreur_concept, petites | 206,5 ± 7,0 | 187,8 ± 5,2 | -18,8 ± 6,5 | oui |
| conception.erreur_concept, toutes | 648,8 ± 8,0 | 577,5 ± 7,9 | -71,3 ± 7,6 | oui |
| conception.incident, grandes | 8,8 ± 0,7 | 7,8 ± 0,7 | -1,0 ± 0,6 | oui |
| conception.incident, petites | 8,7 ± 0,7 | 7,5 ± 0,7 | -1,1 ± 0,7 | oui |
| conception.incident, toutes | 23,9 ± 1,2 | 20,6 ± 1,1 | -3,3 ± 1,2 | oui |
| conseil.licenciement_tp, grandes | 1,0 ± 0,2 | 1,0 ± 0,2 | 0,0 ± 0,3 | non |
| conseil.licenciement_tp, petites | 0,1 ± 0,1 | 0,1 ± 0,1 | +0,0 ± 0,1 | non |
| conseil.licenciement_tp, toutes | 1,4 ± 0,3 | 1,3 ± 0,2 | -0,1 ± 0,3 | non |
| contrat.demande_depart, grandes | 20,6 ± 1,1 | 20,9 ± 1,1 | +0,3 ± 0,7 | non |
| contrat.demande_depart, petites | 4,6 ± 0,6 | 4,7 ± 0,5 | +0,1 ± 0,4 | non |
| contrat.demande_depart, toutes | 29,8 ± 1,4 | 30,0 ± 1,4 | +0,1 ± 0,8 | non |
| contrat.depart_accepte, grandes | 7,4 ± 0,7 | 7,9 ± 0,7 | +0,5 ± 0,4 | oui |
| contrat.depart_accepte, petites | 2,8 ± 0,4 | 2,9 ± 0,4 | +0,1 ± 0,3 | non |
| contrat.depart_accepte, toutes | 12,9 ± 0,9 | 13,2 ± 0,9 | +0,3 ± 0,6 | non |
| contrat.depart_refuse, grandes | 12,9 ± 0,9 | 12,7 ± 0,9 | -0,2 ± 0,5 | non |
| contrat.depart_refuse, petites | 1,6 ± 0,3 | 1,7 ± 0,3 | +0,1 ± 0,2 | non |
| contrat.depart_refuse, toutes | 16,3 ± 1,0 | 16,2 ± 1,0 | -0,1 ± 0,6 | non |
| departement.mouvement_effectif, grandes | 13,6 ± 0,6 | 13,5 ± 0,6 | -0,1 ± 0,7 | non |
| departement.mouvement_effectif, petites | 20,8 ± 0,1 | 20,7 ± 0,2 | -0,1 ± 0,2 | non |
| departement.mouvement_effectif, toutes | 51,0 ± 0,7 | 50,8 ± 0,6 | -0,2 ± 0,8 | non |
| departement.recrutement, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| departement.recrutement, petites | 20,8 ± 0,1 | 20,7 ± 0,2 | -0,1 ± 0,2 | non |
| departement.recrutement, toutes | 35,8 ± 0,2 | 35,6 ± 0,3 | -0,3 ± 0,3 | non |
| departement.reduction, grandes | 13,6 ± 0,6 | 13,5 ± 0,6 | -0,1 ± 0,7 | non |
| departement.reduction, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| departement.reduction, toutes | 15,2 ± 0,7 | 15,2 ± 0,6 | +0,0 ± 0,7 | non |
| fabrication.casse, grandes | 46,3 ± 2,0 | 47,0 ± 1,9 | +0,7 ± 1,1 | non |
| fabrication.casse, petites | 48,0 ± 1,9 | 47,9 ± 1,9 | -0,1 ± 1,1 | non |
| fabrication.casse, toutes | 131,7 ± 3,7 | 130,9 ± 3,6 | -0,8 ± 1,4 | non |
| fabrication.rebut, grandes | 55,3 ± 2,6 | 54,3 ± 2,2 | -1,0 ± 2,7 | non |
| fabrication.rebut, petites | 65,8 ± 2,6 | 62,6 ± 2,7 | -3,2 ± 3,0 | oui |
| fabrication.rebut, toutes | 167,3 ± 4,9 | 163,2 ± 5,1 | -4,1 ± 5,3 | non |
| finances.coupe_budget, grandes | 35,8 ± 1,8 | 35,0 ± 1,6 | -0,7 ± 1,1 | non |
| finances.coupe_budget, petites | 38,3 ± 1,8 | 39,0 ± 1,7 | +0,6 ± 1,2 | non |
| finances.coupe_budget, toutes | 107,8 ± 3,0 | 107,9 ± 3,0 | +0,0 ± 1,8 | non |
| finances.crise, grandes | 0,0 ± 0,0 | 0,2 ± 0,1 | +0,1 ± 0,2 | non |
| finances.crise, petites | 0,0 ± 0,0 | 0,1 ± 0,1 | +0,0 ± 0,1 | non |
| finances.crise, toutes | 0,2 ± 0,1 | 0,3 ± 0,2 | +0,1 ± 0,2 | non |
| finances.emprunt, grandes | 2,5 ± 0,6 | 2,3 ± 0,5 | -0,2 ± 0,5 | non |
| finances.emprunt, petites | 5,9 ± 1,0 | 5,4 ± 1,0 | -0,4 ± 0,7 | non |
| finances.emprunt, toutes | 14,2 ± 1,4 | 13,7 ± 1,6 | -0,5 ± 1,1 | non |
| finances.tension, grandes | 0,2 ± 0,2 | 0,3 ± 0,3 | +0,1 ± 0,3 | non |
| finances.tension, petites | 0,8 ± 0,3 | 1,0 ± 0,4 | +0,3 ± 0,3 | non |
| finances.tension, toutes | 2,0 ± 0,6 | 2,3 ± 0,7 | +0,3 ± 0,5 | non |
| gp.abandon, grandes | 108,6 ± 2,6 | 109,8 ± 2,6 | +1,1 ± 1,6 | non |
| gp.abandon, petites | 120,3 ± 3,0 | 120,4 ± 3,0 | +0,0 ± 1,5 | non |
| gp.abandon, toutes | 320,3 ± 5,2 | 320,4 ± 5,1 | +0,1 ± 2,0 | non |
| infrastructure.reduction, grandes | 9,6 ± 1,5 | 8,6 ± 1,3 | -1,0 ± 1,0 | oui |
| infrastructure.reduction, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| infrastructure.reduction, toutes | 9,7 ± 1,5 | 8,7 ± 1,3 | -1,0 ± 1,0 | non |
| marche.offre_rachat, grandes | 53,7 ± 2,7 | 54,0 ± 3,1 | +0,3 ± 2,4 | non |
| marche.offre_rachat, petites | 46,5 ± 3,3 | 48,2 ± 3,1 | +1,7 ± 2,6 | non |
| marche.offre_rachat, toutes | 135,0 ± 4,3 | 138,5 ± 4,7 | +3,5 ± 3,4 | oui |
| marche.rachat_accepte, grandes | 9,4 ± 1,4 | 10,7 ± 1,5 | +1,3 ± 1,2 | oui |
| marche.rachat_accepte, petites | 5,0 ± 1,1 | 6,0 ± 1,4 | +1,0 ± 1,4 | non |
| marche.rachat_accepte, toutes | 18,9 ± 2,1 | 22,2 ± 2,5 | +3,3 ± 2,2 | oui |
| marche.rachat_refuse, grandes | 56,0 ± 2,7 | 56,1 ± 2,9 | +0,1 ± 1,5 | non |
| marche.rachat_refuse, petites | 32,7 ± 2,1 | 32,5 ± 2,5 | -0,2 ± 1,7 | non |
| marche.rachat_refuse, toutes | 115,3 ± 3,7 | 115,2 ± 3,5 | -0,1 ± 2,5 | non |
| media.scandale, grandes | 24,7 ± 1,4 | 25,5 ± 1,6 | +0,8 ± 1,1 | non |
| media.scandale, petites | 23,3 ± 1,3 | 23,7 ± 1,3 | +0,3 ± 1,2 | non |
| media.scandale, toutes | 66,4 ± 2,2 | 67,5 ± 2,5 | +1,0 ± 2,0 | non |
| personne.retraite, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| personne.retraite, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| personne.retraite, toutes | 377,7 ± 2,2 | 376,7 ± 2,2 | -1,0 ± 1,3 | non |
| personne.retraite_annoncee, grandes | 2,9 ± 0,4 | 3,0 ± 0,3 | +0,1 ± 0,3 | non |
| personne.retraite_annoncee, petites | 4,5 ± 0,4 | 4,5 ± 0,4 | -0,1 ± 0,3 | non |
| personne.retraite_annoncee, toutes | 10,8 ± 0,6 | 10,8 ± 0,6 | -0,0 ± 0,3 | non |
| personnel.depart_groupe, grandes | 0,1 ± 0,1 | 0,1 ± 0,1 | +0,0 ± 0,1 | non |
| personnel.depart_groupe, petites | 0,1 ± 0,1 | 0,0 ± 0,0 | -0,0 ± 0,0 | non |
| personnel.depart_groupe, toutes | 0,2 ± 0,1 | 0,2 ± 0,1 | -0,0 ± 0,1 | non |
| proprietaire.rachat, grandes | 0,6 ± 0,2 | 0,7 ± 0,2 | +0,1 ± 0,2 | non |
| proprietaire.rachat, petites | 0,8 ± 0,2 | 0,9 ± 0,2 | +0,0 ± 0,2 | non |
| proprietaire.rachat, toutes | 2,2 ± 0,3 | 2,5 ± 0,2 | +0,3 ± 0,3 | oui |
| proprietaire.retrait, grandes | 1,2 ± 0,3 | 1,3 ± 0,3 | +0,0 ± 0,0 | non |
| proprietaire.retrait, petites | 0,9 ± 0,2 | 0,9 ± 0,2 | 0,0 ± 0,0 | non |
| proprietaire.retrait, toutes | 3,3 ± 0,5 | 3,3 ± 0,5 | +0,0 ± 0,1 | non |
| recherche.decouverte, grandes | 6,3 ± 0,7 | 9,1 ± 0,9 | +2,8 ± 1,0 | oui |
| recherche.decouverte, petites | 23,6 ± 1,5 | 24,5 ± 1,5 | +0,9 ± 1,2 | non |
| recherche.decouverte, toutes | 43,4 ± 1,8 | 48,6 ± 2,1 | +5,2 ± 2,0 | oui |
| reglement.annonce, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.annonce, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.annonce, toutes | 2,0 ± 0,1 | 2,0 ± 0,1 | -0,0 ± 0,1 | non |
| reglement.anti_domination, grandes | 0,3 ± 0,1 | 0,5 ± 0,2 | +0,2 ± 0,2 | oui |
| reglement.anti_domination, petites | 0,2 ± 0,1 | 0,1 ± 0,1 | -0,0 ± 0,1 | non |
| reglement.anti_domination, toutes | 0,5 ± 0,2 | 0,8 ± 0,2 | +0,2 ± 0,2 | non |
| reglement.entree_en_vigueur, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.entree_en_vigueur, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.entree_en_vigueur, toutes | 1,5 ± 0,1 | 1,5 ± 0,1 | 0,0 ± 0,1 | non |
| reglement.evolution_mineure, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.evolution_mineure, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.evolution_mineure, toutes | 5,0 ± 0,4 | 5,0 ± 0,4 | -0,0 ± 0,1 | non |
| reglement.fuite, grandes | 7,2 ± 0,6 | 7,3 ± 0,6 | +0,1 ± 0,5 | non |
| reglement.fuite, petites | 5,8 ± 0,5 | 5,8 ± 0,5 | +0,1 ± 0,5 | non |
| reglement.fuite, toutes | 17,2 ± 1,2 | 17,4 ± 1,3 | +0,2 ± 1,2 | non |
| reglement.lecture, grandes | 6,1 ± 0,5 | 6,1 ± 0,5 | 0,0 ± 0,5 | non |
| reglement.lecture, petites | 6,1 ± 0,5 | 6,1 ± 0,5 | 0,0 ± 0,5 | non |
| reglement.lecture, toutes | 16,8 ± 1,4 | 16,8 ± 1,4 | 0,0 ± 1,3 | non |
| reglement.malus_dominant, grandes | 0,8 ± 0,1 | 0,8 ± 0,1 | +0,1 ± 0,2 | non |
| reglement.malus_dominant, petites | 0,1 ± 0,1 | 0,2 ± 0,1 | +0,0 ± 0,1 | non |
| reglement.malus_dominant, toutes | 1,0 ± 0,2 | 1,1 ± 0,1 | +0,1 ± 0,2 | non |
| reglement.propositions, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.propositions, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.propositions, toutes | 2,4 ± 0,1 | 2,4 ± 0,1 | +0,0 ± 0,2 | non |
| reglement.vote, grandes | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.vote, petites | 0,0 ± 0,0 | 0,0 ± 0,0 | 0,0 ± 0,0 | non |
| reglement.vote, toutes | 0,3 ± 0,2 | 0,4 ± 0,2 | +0,1 ± 0,2 | non |
| sponsor.depart, grandes | 10,7 ± 1,0 | 9,0 ± 1,0 | -1,6 ± 1,0 | oui |
| sponsor.depart, petites | 3,5 ± 0,5 | 4,0 ± 0,6 | +0,5 ± 0,6 | non |
| sponsor.depart, toutes | 18,3 ± 1,3 | 17,3 ± 1,1 | -0,9 ± 1,3 | non |
| sponsor.depart_avec_pilote, grandes | 0,3 ± 0,1 | 0,5 ± 0,2 | +0,2 ± 0,2 | oui |
| sponsor.depart_avec_pilote, petites | 3,5 ± 0,4 | 3,3 ± 0,4 | -0,2 ± 0,3 | non |
| sponsor.depart_avec_pilote, toutes | 5,7 ± 0,6 | 5,8 ± 0,5 | +0,1 ± 0,4 | non |

Valeurs distinctes de l’état de crise relevées : sain, tension, crise.

## 7. Indicateurs du dépôt (equilibrage.ts) : Par saison

| Indicateur | Avant | Après | Écart (mêmes graines) | Au-delà du hasard ? | Objectif | Atteint avant / après (moyenne) |
| --- | --- | --- | --- | --- | --- | --- |
| Vainqueurs de Grand Prix différents par saison | 8,0 | 8,1 | +0,1 ± 0,1 | non | 3,0 – 8,0 | oui / NON |
| Écuries victorieuses par saison | 5,9 | 5,9 | +0,1 ± 0,1 | non | 4,0 – 6,0 | oui / oui |
| Part des victoires de l'écurie dominante | 40 % | 39 % | -1 % ± 1 % | oui | 35 % – 80 % | oui / oui |
| Taux d’abandon par départ | 7 % | 7 % | +0 % ± 0 % | non | 5 % – 15 % | oui / oui |
| Écart de performance 1re–dernière voiture (% temps au tour) | 1,16 | 1,13 | -0,03 ± 0,04 | non | 1,50 – 4,00 | NON / NON |
| Écart de points entre les deux premiers | 53 | 56 | +3 ± 4 | non | — | — |
| Changements de leader du championnat | 3,4 | 3,5 | +0,0 ± 0,3 | non | — | — |
| Doublés par saison (toutes écuries) | 2,1 | 2,0 | -0,1 ± 0,2 | non | — | — |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,63 | 0,64 | +0,00 ± 0,02 | non | — | — |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 2,25 | 2,25 | -0,00 ± 0,08 | non | — | — |
| Victoires inattendues par saison | 2,6 | 2,6 | -0,0 ± 0,2 | non | — | — |
| Courses sous la pluie par saison | 1,5 | 1,5 | 0,0 ± 0,0 | non | — | — |

## 7. Indicateurs du dépôt (equilibrage.ts) : Par série de 10 saisons

| Indicateur | Avant | Après | Écart (mêmes graines) | Au-delà du hasard ? | Objectif | Atteint avant / après (moyenne) |
| --- | --- | --- | --- | --- | --- | --- |
| Champions pilotes différents sur 10 saisons | 6,0 | 5,5 | -0,5 ± 0,4 | oui | 3,0 – 7,0 | oui / oui |
| Champions constructeurs différents sur 10 saisons | 5,5 | 5,1 | -0,5 ± 0,4 | oui | — | — |
| Plus longue série de titres constructeurs consécutifs | 2,9 | 3,0 | +0,0 ± 0,3 | non | — | — |
| Écuries sans aucune victoire sur 10 saisons | 0,2 | 0,4 | +0,2 ± 0,1 | oui | — | — |
| Remontées (+3 places ou plus d’une saison à l’autre) | 13,4 | 12,8 | -0,6 ± 0,8 | non | — | — |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,2 | 4,1 | -0,1 ± 0,2 | non | — | — |
| Transitions de saison sans aucun changement d’étage (D-081) | 4 % | 4 % | -1 % ± 2 % | non | — | — |

## 7. Indicateurs du dépôt (equilibrage.ts) : Proportions, luttes et coéquipiers

| Indicateur | Avant | Après | Écart (mêmes graines) | Au-delà du hasard ? | Objectif | Atteint avant / après (moyenne) |
| --- | --- | --- | --- | --- | --- | --- |
| Saisons où la dernière écurie marque au moins 1 point | 90 % | 89 % | -1 % ± 3 % | non | 40 % – 90 % | NON / oui |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 2 % | 6 % | +5 % ± 7 % | non | 0 % – 25 % | oui / oui |
| Titre encore ouvert avant la dernière manche (définition exacte) | 34 % | 30 % | -4 % ± 5 % | non | — | — |
| Retournement à la dernière manche (le leader perd le titre) | 9 % | 8 % | -1 % ± 3 % | non | — | — |
| Champion et vice-champion coéquipiers | 12 % | 8 % | -3 % ± 3 % | non | — | — |
| Lutte jusqu’à la dernière manche entre coéquipiers | 3 % | 2 % | -1 % ± 2 % | non | — | — |
| Lutte jusqu’à la dernière manche entre écuries différentes | 31 % | 28 % | -3 % ± 5 % | non | — | — |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 14 % | 12 % | -2 % ± 3 % | non | — | — |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 14 % | 12 % | -1 % ± 3 % | non | — | — |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 59 | 59 | +0 ± 5 | non | — | — |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 21 % | 20 % | -0 % ± 4 % | non | — | — |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 22 % | 20 % | -2 % ± 4 % | non | — | — |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 15 % | 13 % | -3 % ± 4 % | non | — | — |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 10 % | 10 % | -0 % ± 3 % | non | — | — |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,42 | 0,42 | -0,00 ± 0,00 | non | — | — |
| Coéquipiers : écart moyen dû aux compétences | 0,22 | 0,22 | -0,00 ± 0,00 | non | — | — |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,02 | -0,00 ± 0,00 | non | — | — |
| Coéquipiers : écart moyen dû à l’aléa | 0,36 | 0,35 | -0,00 ± 0,00 | non | — | — |
| Coéquipiers : part de l’écart quadratique due aux compétences | 28 % | 28 % | -0 % ± 1 % | non | — | — |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % | -0 % ± 0 % | non | — | — |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 72 % | 72 % | +0 % ± 1 % | non | — | — |

## 7. Indicateurs du dépôt (equilibrage.ts) : Compétitivité à toutes les positions

| Indicateur | Avant | Après | Écart (mêmes graines) | Au-delà du hasard ? | Objectif | Atteint avant / après (moyenne) |
| --- | --- | --- | --- | --- | --- | --- |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,83 | 0,83 | +0,00 ± 0,01 | non | — | — |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,93 | 0,92 | -0,00 ± 0,00 | non | — | — |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 | -0,00 ± 0,00 | non | — | — |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,71 | 1,75 | +0,04 ± 0,05 | non | — | — |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 44 % | 45 % | +1 % ± 1 % | non | — | — |
| Pilotes : changements de position par concurrent sur la saison | 8,6 | 8,6 | +0,0 ± 0,1 | non | — | — |
| Pilotes : écart moyen entre voisins (points) — haut | 31,0 | 30,5 | -0,5 ± 0,9 | non | — | — |
| Pilotes : écart moyen entre voisins (points) — milieu | 14,5 | 14,8 | +0,3 ± 0,3 | non | — | — |
| Pilotes : écart moyen entre voisins (points) — bas | 5,1 | 5,0 | -0,1 ± 0,1 | non | — | — |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 98 % | -0 % ± 0 % | non | — | — |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 80 % | +0 % ± 1 % | non | — | — |
| Pilotes : frontières raisonnablement disputées — haut | 51 % | 50 % | -0 % ± 2 % | non | — | — |
| Pilotes : frontières raisonnablement disputées — milieu | 78 % | 78 % | -0 % ± 1 % | non | — | — |
| Pilotes : frontières raisonnablement disputées — bas | 97 % | 98 % | +0 % ± 1 % | non | — | — |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 1 % | +0 % ± 0 % | non | — | — |
| Pilotes : positions déjà acquises — haut | 4 % | 4 % | +0 % ± 1 % | non | — | — |
| Pilotes : positions déjà acquises — milieu | 0 % | 0 % | 0 % ± 0 % | non | — | — |
| Pilotes : positions déjà acquises — bas | 0 % | 0 % | 0 % ± 0 % | non | — | — |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 35 % | 34 % | -1 % ± 1 % | non | — | — |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 1 % | +0 % ± 0 % | non | — | — |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,84 | 0,84 | +0,00 ± 0,01 | non | — | — |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,92 | 0,92 | +0,00 ± 0,01 | non | — | — |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,96 | 0,96 | +0,00 ± 0,00 | non | — | — |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,81 | 0,81 | -0,00 ± 0,04 | non | — | — |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 19 % | 19 % | +0 % ± 1 % | non | — | — |
| Constructeurs : changements de position par concurrent sur la saison | 5,6 | 5,7 | +0,0 ± 0,1 | non | — | — |
| Constructeurs : écart moyen entre voisins (points) — haut | 68,0 | 67,0 | -0,9 ± 2,4 | non | — | — |
| Constructeurs : écart moyen entre voisins (points) — milieu | 34,3 | 33,7 | -0,6 ± 1,1 | non | — | — |
| Constructeurs : écart moyen entre voisins (points) — bas | 19,5 | 19,9 | +0,3 ± 1,3 | non | — | — |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 95 % | +0 % ± 1 % | non | — | — |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 61 % | 61 % | -0 % ± 1 % | non | — | — |
| Constructeurs : frontières raisonnablement disputées — haut | 44 % | 42 % | -2 % ± 3 % | non | — | — |
| Constructeurs : frontières raisonnablement disputées — milieu | 68 % | 69 % | +1 % ± 2 % | non | — | — |
| Constructeurs : frontières raisonnablement disputées — bas | 83 % | 83 % | -0 % ± 2 % | non | — | — |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 2 % | -0 % ± 0 % | non | — | — |
| Constructeurs : positions déjà acquises — haut | 6 % | 5 % | -1 % ± 1 % | non | — | — |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % | +0 % ± 0 % | non | — | — |
| Constructeurs : positions déjà acquises — bas | 0 % | 0 % | 0 % ± 0 % | non | — | — |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 46 % | 46 % | -0 % ± 2 % | non | — | — |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 3 % | -0 % ± 0 % | non | — | — |
