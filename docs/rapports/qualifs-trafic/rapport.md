# Qualifications : moins de loterie due au trafic (D-225) — rapport (30/11/2026)

Fiche : `docs/systemes/fiche-qualifs-trafic.md`. Mesures INDICATIVES (D-120), 8 graines × 1 saison (160 Grands Prix), mêmes graines.
Outil : `tools/diagnostic-qualifs-trafic.mts`, sur une copie du moteur qui expose le résultat des qualifications (une ligne ajoutée dans
`saison/index.ts` après le calcul de la grille : `(globalThis.__rq ??= {})[gp.id] = rq`, hors aperçu) ; fichiers `avant.md`, `apres.md`.

| Indicateur | Avant | Après |
|---|---|---|
| Tours lancés | 18 609 | 20 040 |
| Tours gênés par le trafic | 42,8 % | 42,0 % |
| Duels de coéquipiers (écart de niveau ≥ 1) gagnés par le meilleur | 78,0 % | 75,8 % |
| … défaites où tous ses tours de la séance décisive étaient gênés | 46 sur 107 | 20 sur 118 |
| Verstapen devant Hadjard | 78,1 % | 71,3 % |
| Victoires depuis la pole | 50,6 % | 46,9 % |

- **Objectif atteint** (porteur : « Hadjar a battu 6 fois Max en 20 GP ») : Verstapen devant 71 % du temps, et le trafic ne décide plus
  qu'une défaite sur six (avant : presque une sur deux). Le reste vient de la forme du week-end, de l'aléa du tour et des erreurs.
- **B (refaire un tour gêné) fait l'essentiel** : 1 431 tours lancés de plus.
- **A (étaler les sorties) : effet faible.** Avec 20 voitures, une dizaine sont toujours en piste : le risque de gêne reste au plafond
  (`traficMax`) quel que soit le moment. Pour que le moment de sortie compte vraiment, il faudrait une gêne calculée sur la proximité
  réelle en piste (voiture lente juste devant), et non sur le nombre de voitures en piste : changement de modèle, proposé au porteur
  (ce n'est pas le réglage C refusé, mais il baisserait aussi le nombre de tours gênés).
- **Défavorable** : le meilleur des deux coéquipiers gagne un peu moins souvent (78 → 76 %), les victoires depuis la pole baissent un peu
  (50,6 → 46,9 %, toujours dans la fourchette 40–50 % de D-198). Défaites totales : 107 → 118.
- Première version de A : des sorties décalées trop tard n'avaient plus le temps de faire leurs tours (16 514 tours) ; corrigé (un
  décalage n'est retenu que si les tours tiennent avant le damier).

## Version 2 : gêne par la proximité en piste (porteur, 30/11 : « choisir le moment où partir comme en vrai »)

La gêne ne dépend plus du nombre de voitures en piste mais de la **proximité réelle** : chaque tour lancé est suivi en 12 points ; une
voiture juste devant (moins de 2 % du tour, ≈ 1,8 s) gêne — lente (tour de sortie ou de rentrée) avec 75 % de chances, perte 0,2 à 1 % ;
rapide (tour lancé, air perturbé) avec 25 %, perte jusqu'à 0,3 %. Le stratège essaie plusieurs moments de sortie et garde celui qui
promet le moins de gêne face aux sorties déjà annoncées (estimation avec erreur), en pesant la piste qui s'améliore. Le joueur garde ses
propres plans et ordres. Fichier : `apres-proximite.md`.

| Indicateur | Avant (départ) | Version 1 | Version 2 (proximité) |
|---|---|---|---|
| Tours lancés | 18 609 | 20 040 | 17 291 |
| Tours gênés par le trafic | 42,8 % | 42,0 % | **8,6 %** |
| Duels de coéquipiers gagnés par le meilleur | 78,0 % | 75,8 % | 81,1 % |
| … défaites dues au seul trafic | 46 sur 107 | 20 sur 118 | **0 sur 92** |
| Verstapen devant Hadjard | 78,1 % | 71,3 % | 77,5 % |
| Victoires depuis la pole | 50,6 % | 46,9 % | 47,5 % |

- **Le moment de sortie compte vraiment** : la gêne vient des voitures lentes rencontrées, et un stratège attentif les évite. Le trafic
  ne décide plus aucun duel ; les défaites restantes viennent de la forme du week-end, de l'aléa du tour et des erreurs.
- Verstapen devant 77,5 % : dans la cible du porteur (70 à 80 %).
- **Défavorable** : 7 % de tours lancés en moins qu'au départ (moins de tours refaits, car moins de gêne, et quelques sorties décalées
  qui n'ont plus le temps de faire leurs deux tours). Réglages provisoires (D-120) : `proximite`, `geneLente`, `geneRapide`,
  `perteRapideMax`, `erreurAffluence`, `decalages`.
- Remplace l'ancien modèle (`traficBase`, `traficMax`), retiré.
