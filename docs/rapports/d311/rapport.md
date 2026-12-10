# D-311 — Salaire d'un pilote selon son expérience en F1 : mesure avant/après

10/12/2026. Rapport court (D-120 : mesures indicatives). Règle : valeur de marché d'un pilote × 0,6 s'il n'a jamais couru en F1 ;
× (1 + 3 % par saison en F1, plafonné à +25 %) sinon (`PRIME_EXPERIENCE_F1`, `src/engine/balance/contrats.ts`). Coefficients **provisoires**.

**Conditions identiques :** mêmes 8 graines × 6 saisons, même outil (`tools/diagnostic-marche.mts`), mêmes données (version 1.83 avec
les notes d'Okon et de Pourchère, D-310). Seule différence : la règle D-311 et les saisons 2021-2022 de Schumaker ajoutées aux données.
Avant : commit 2afc06f ; après : commit 5316d1a. Sorties brutes : `donnees/marche-avant.md`, `donnees/marche-apres.md`.

| Indicateur (par saison sauf mention) | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires par saison | 4.63 | 4.71 |
| Signatures de personnel par saison | 18.79 | 18.85 |
| Pilotes rachetés sous contrat par saison | 0.08 | 0.04 |
| Personnel racheté sous contrat par saison | 0.31 | 0.38 |
| Indemnités versées par saison (M€) | 3.01 | 1.36 |
| Rachats refusés par l'employeur par saison | 9.17 | 9.15 |
| Rachats acceptés par l'employeur par saison | 1.04 | 1.08 |
| Contre-attaques (prolongation + augmentation) par saison | 5.94 | 5.94 |
| Signatures d'une star (top 5 en niveau) par saison | 1.94 | 1.88 |
| … dont avec une écurie classée 7e ou plus loin | 0.08 | 0.04 |
| … dont pour un salaire inférieur à l'actuel | 1.02 | 0.69 |
| Signatures avec clause de sortie imposée | 0.75 | 0.56 |
| Clauses déclenchées (pas les podiums) | 0.02 | 0.02 |
| Départs grâce à une clause | 0.00 | 0.00 |
| Salaire moyen signé, pilotes (M€) | 17.9 | 18.3 |
| Signatures de débutants (jamais en F1) par saison | 2.17 | 2.19 |
| Salaire moyen signé, débutants (M€) | 9.2 | 5.4 |
| Signatures de pilotes de grande expérience (7 saisons ou plus) par saison | 1.67 | 1.58 |
| Salaire moyen signé, grande expérience (M€) | 28.7 | 34.7 |
| Salaires des titulaires par écurie en fin de partie (M€/an) | 28.1 | 29.8 |
| Trésorerie moyenne des écuries en fin de partie (M€) | 168.0 | 163.7 |
| Écuries en trésorerie négative en fin de partie (par partie) | 0.00 | 0.00 |

## Lecture

- **Ce qui était voulu se produit** : un débutant signe pour 5,4 M€ en moyenne au lieu de 9,2 M€ ; un pilote de grande expérience pour
  34,7 M€ au lieu de 28,7 M€. Exemple de départ : Okon ≈ 14,2 M€/an (11,3 avant), Pourchère ≈ 6,1 M€/an (10,1 avant).
- **Le marché ne change presque pas de forme** : autant de signatures de titulaires (4,6 → 4,7), autant de débutants signés (2,2), autant
  de stars, autant de refus de rachat.
- **Défavorable, à surveiller** : les salaires des titulaires montent de 28,1 à 29,8 M€ par écurie et par an (+6 %) et la trésorerie
  moyenne de fin de partie baisse de 168,0 à 163,7 M€ (−2,6 %) : les vétérans coûtent plus qu'on n'économise sur les débutants. Aucune
  écurie en trésorerie négative, avant comme après.
- Les indemnités (3,0 → 1,4 M€) et les clauses de sortie (0,75 → 0,56) baissent, mais elles portent sur très peu de cas (moins d'un
  rachat de pilote par saison) : bruit probable, pas un effet établi.

## Objectifs

| Objectif | Résultat | Statut |
|---|---|---|
| Okon plus cher que Pourchère, nettement | 14,2 contre 6,1 M€/an | Atteint |
| Pas de bouleversement du marché | signatures, stars, rachats stables | Atteint |
| Pas de crise financière | 0 écurie en trésorerie négative ; trésorerie −2,6 % | Atteint, à surveiller |
