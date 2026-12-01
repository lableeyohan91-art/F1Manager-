# Recherche dans les emplacements des pôles (D-242) — rapport court (D-120)

Version 1.27, 01/12/2026. Mesure indicative : 4 graines × 3 saisons, mêmes graines avant (v1.26, programmes) et après (projets),
outil `tools/banc-recherche.mts`. Fichiers : `recherche-avant.md`, `recherche-apres.md`.

## Ce qui a changé
- Les 2 programmes de recherche (domaine, horizon, part du budget, sans place) sont remplacés par des **projets de recherche** : une pièce,
  un horizon (saison suivante ou règlement annoncé / proposé), dans un emplacement du pôle de la pièce — **le même que la conception**.
- Durée = durée de conception de la pièce ; coût = 2 × coût de conception ; pendant le projet, les domaines de la pièce reçoivent le savoir
  d'un ancien programme de part 0,32 × vitesse du projet (ingénieurs, rythme, fatigue).
- IA : recherche selon le moment de la saison (aucun emplacement avant la semaine 20, puis 1, puis 2 après la semaine 36 ; +1 pour une
  écurie distancée ou une réforme l'année suivante ; −1 pour un prétendant avant la fin de saison).

## Calibrage de la part d'un projet (parité avec l'ancien système, pas un recalibrage d'équilibre)
| Part d'un projet | Savoir moyen de la grille (fin de saison) |
|---|---|
| Avant (programmes) | 213,7 |
| 0,15 | 148,6 |
| 0,25 | 183,4 |
| **0,32 (retenu)** | **208,5** |

## Résultats (avant → après, toutes les écuries)
| Écurie | Savoir total | Rang constructeurs |
|---|---|---|
| Alpine | 185,2 → 192,3 | 6,3 → 6,7 |
| Aston Martin | 197,4 → 183,3 | 8,7 → 8,3 |
| Audi | 191,5 → 206,4 | 9,8 → 9,3 |
| Cadillac | 165,1 → 144,0 | 9,2 → 10,4 |
| Ferrari | 275,1 → 269,8 | 3,1 → 3,2 |
| Haas | 180,0 → 146,8 | 7,8 → 8,2 |
| McLaren | 243,5 → 243,7 | 2,3 → 2,2 |
| Mercedes | 256,1 → 255,4 | 2,4 → 2,2 |
| Racing Bulls | 199,6 → 175,3 | 8,7 → 8,0 |
| Red Bull | 249,5 → 251,2 | 2,3 → 2,5 |
| Williams | 208,0 → 205,6 | 5,5 → 5,1 |

## Lecture
- **Défavorable** : les écuries aux petites équipes techniques (Haas, Cadillac, Racing Bulls) produisent moins de savoir qu'avant (−12 à
  −18 %) : un projet avance à la vitesse des ingénieurs du pôle ; l'écart avec les grandes se creuse un peu (lien avec le « piège de la
  pauvreté », chantier 2). À reprendre dans la campagne d'équilibrage.
- Les grandes écuries sont à parité ; les rangs bougent dans le bruit de 4 graines (sauf Cadillac, −1,2 place).
- L'IA lance 11 à 23 projets de recherche par saison (projets de 5 à 6 semaines).
