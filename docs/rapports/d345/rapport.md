# D-345 — Promotions d'ingénieurs limitées aux postes vacants, seuil du mentor à 0

Date : 21/12/2026. Version : 1.99.19. Mesures **indicatives** (D-120), 16 graines × 10 saisons, mêmes graines et mêmes mécaniques que la référence 1.99.16 (`docs/rapports/d340-342/final.json`, conservée).

## Ce qui a été changé

1. **Promotions (option B, porteur)** : un ingénieur de piste ne devient directeur sportif que pour **un poste vacant**. Il ne remplace plus un directeur sportif en place lors du bilan annuel (`marche/personnel.ts`).
2. **Mentor (option A, porteur)** : le seuil d'affinité pour qu'un mentorat démarre passe de 0,2 à **0** (`balance/carriere.ts`, `MENTOR.seuilAffinite`).

Test ajouté : `tests/promotions-mentor-d345.test.ts`.

## Résultat en clair

- **Mentor : objectif atteint.** Avant, il ne se passait pratiquement rien (1 mentorat en 160 saisons). Maintenant : 622 mentorats, environ 7 actifs par saison, et les jeunes pilotes suivis progressent de **+14,5 %** de plus (0,457 contre 0,399 point par saison).
- **Promotions : objectif NON atteint.** On passe seulement de 196 à 182 promotions (−7 %). Raison : la grande majorité des promotions servaient déjà à combler un **poste vacant** (directeur sportif parti dans une autre écurie ou non renouvelé). L'option B ne touche que les remplacements, qui étaient minoritaires.
- **Effet défavorable** : moins de « binômes réunis » (ingénieur qui suit son pilote) : 68 → 49. Les accidents augmentent très légèrement (14,1 → 14,4 par saison, probablement du bruit).

## Variantes mesurées en plus (NON appliquées, à trancher par le porteur)

Option C : rendre la promotion plus exigeante (leadership minimum, âge minimum), en plus de B.

| Variante | Promotions | Signatures de DS externes | Binômes réunis | Mentorats | Progression jeunes avec / sans mentor |
|---|---|---|---|---|---|
| 1.99.16 (référence) | 196 | 64 | 68 | 1 | — / 0,401 |
| **B + A (appliqué)** | 182 | 52 | 49 | 622 | 0,457 / 0,399 |
| B + C1 (leadership ≥ 14, 35 ans) | 170 | 51 | 44 | 634 | 0,457 / 0,391 |
| B + C2 (leadership ≥ 14, 40 ans) | 147 | 51 | 59 | 671 | 0,475 / 0,404 |

C2 est la seule variante qui réduit nettement les promotions (−25 %) tout en limitant la casse sur les binômes (59 contre 68).

## Indicateurs spécifiques complets

| Indicateur | 1.99.16 | B+A (appliqué) | B+C1 | B+C2 |
|---|---|---|---|---|
| tauxAccidentParGP.debutant | 0.042 | 0.042 | 0.043 | 0.042 |
| tauxAccidentParGP.apprenti | 0.034 | 0.035 | 0.035 | 0.036 |
| tauxAccidentParGP.confirme | 0.03 | 0.03 | 0.03 | 0.03 |
| departsParClasse.debutant | 6257 | 6397 | 6394 | 6456 |
| departsParClasse.apprenti | 1.856e+04 | 1.848e+04 | 1.856e+04 | 1.849e+04 |
| departsParClasse.confirme | 4.602e+04 | 4.596e+04 | 4.588e+04 | 4.589e+04 |
| accidentsParSaison | 14.05 | 14.4 | 14.38 | 14.5 |
| recrues.regulariteRiches | 16.28 | 16.23 | 16.3 | 16.26 |
| recrues.regularitePauvres | 16.11 | 15.86 | 15.86 | 15.96 |
| recrues.ageRiches | 26.88 | 26.79 | 26.94 | 26.98 |
| recrues.agePauvres | 27.2 | 26.87 | 26.92 | 27.21 |
| recrues.nRiches | 245 | 245 | 250 | 250 |
| recrues.nPauvres | 152 | 150 | 145 | 147 |
| recrues.debutantsRiches | 119 | 119 | 116 | 112 |
| recrues.debutantsPauvres | 66 | 64 | 65 | 63 |
| ingenieurs.veulentSuivre | 20 | 21 | 21 | 21 |
| ingenieurs.refusIA | 2 | 3 | 2 | 2 |
| ingenieurs.propositionsJoueur | 0 | 0 | 0 | 0 |
| ingenieurs.binomesReunis | 68 | 49 | 44 | 59 |
| ingenieurs.signaturesDirecteurSportif | 64 | 52 | 51 | 51 |
| ingenieurs.promotionsDirecteurSportif | 196 | 182 | 170 | 147 |
| mentorat.debuts | 1 | 622 | 634 | 671 |
| mentorat.fins | 1 | 445 | 455 | 472 |
| mentorat.actifsParSaison | 0 | 6.956 | 7.025 | 6.881 |
| mentorat.progressionJeunesAvecMentor | 0 | 0.457 | 0.457 | 0.475 |
| mentorat.nAvec | 0 | 150 | 153 | 139 |
| mentorat.progressionJeunesSans | 0.401 | 0.399 | 0.391 | 0.404 |
| mentorat.nSans | 1047 | 885 | 902 | 904 |
| erreurEstimationMoyenne | 0.74 | 0.738 | 0.737 | 0.739 |
| piecesEstimees | 2.298e+04 | 2.281e+04 | 2.295e+04 | 2.299e+04 |

## Indicateurs d'équilibrage généraux (tous, avant / après)

Les écarts sont faibles et, à 16 graines, souvent du bruit. Défavorables à surveiller : `serieTitres` (2,31 → 2,62, séries de titres plus longues), `dominationsC` (0,15 → 0,19), `doubles` en baisse. Favorables : `duo` et `lutteCoequipiers` en hausse, `dynasties` toujours à 0.

| Indicateur | Avant (1.99.16) | Après (D-345) | Écart |
|---|---|---|---|
| vainqueurs | 8.18 | 8.32 | +0.137 |
| ecuriesVictorieuses | 6.1 | 6.2 | +0.1 |
| partDominante | 0.383 | 0.38 | -0.00226 |
| abandons | 0.0731 | 0.0737 | +0.000595 |
| ecartPerf | 1.14 | 1.13 | -0.0132 |
| ecartP1P2 | 54.9 | 55.3 | +0.406 |
| leaders | 3.63 | 3.52 | -0.106 |
| doubles | 2.01 | 1.82 | -0.188 |
| correlation | 0.651 | 0.659 | +0.00817 |
| progression | 2.22 | 2.15 | -0.076 |
| inattendus | 2.67 | 2.57 | -0.106 |
| pluie | 1.5 | 1.5 | +0 |
| champions | 5.44 | 5.94 | +0.5 |
| championsC | 5.12 | 5.38 | +0.25 |
| serieTitres | 2.31 | 2.62 | +0.312 |
| sansVictoire | 0.188 | 0.188 | +0 |
| remontees | 13 | 12.7 | -0.312 |
| changementsEtage | 4.18 | 4.19 | +0.0139 |
| sansChangementEtage | 0.0347 | 0.0278 | -0.00694 |
| derniereMarque | 0.869 | 0.875 | +0.00625 |
| dynasties | 0 | 0 | +0 |
| derniereManche | 0.356 | 0.362 | +0.00625 |
| retournement | 0.0625 | 0.0875 | +0.025 |
| duo | 0.05 | 0.106 | +0.0562 |
| lutteCoequipiers | 0.0125 | 0.05 | +0.0375 |
| lutteInter | 0.344 | 0.312 | -0.0312 |
| serrees | 0.125 | 0.119 | -0.00625 |
| dominations | 0.131 | 0.131 | +0 |
| ecartInter | 57.3 | 57.3 | -0.0562 |
| serreesC | 0.206 | 0.2 | -0.00625 |
| dominationsC | 0.15 | 0.194 | +0.0438 |
| serreesCoeq | 0.131 | 0.144 | +0.0125 |
| dominationsCoeq | 0.113 | 0.125 | +0.0125 |
| coeqTotal | 0.428 | 0.43 | +0.00174 |
| coeqComp | 0.231 | 0.236 | +0.00431 |
| coeqForme | 0.0203 | 0.0204 | +0.000189 |
| coeqAlea | 0.355 | 0.354 | -0.00133 |
| coeqPartComp | 0.294 | 0.303 | +0.00893 |
| coeqPartForme | 0.00243 | 0.00242 | -8.7e-06 |
| coeqPartAlea | 0.708 | 0.699 | -0.00844 |
| posP_mob25 | 0.824 | 0.828 | +0.00414 |
| posP_mob50 | 0.923 | 0.928 | +0.00565 |
| posP_mob75 | 0.97 | 0.97 | -8.47e-05 |
| posP_depl | 1.78 | 1.73 | -0.0494 |
| posP_gain2 | 0.453 | 0.458 | +0.00426 |
| posP_chgt | 8.86 | 8.81 | -0.0506 |
| posP_ecH | 30.1 | 28.9 | -1.23 |
| posP_ecM | 14 | 14.3 | +0.267 |
| posP_ecB | 5.37 | 5.47 | +0.1 |
| posP_dispM | 0.986 | 0.983 | -0.00298 |
| posP_dispR | 0.807 | 0.808 | +0.000893 |
| posP_dispRH | 0.537 | 0.556 | +0.0188 |
| posP_dispRM | 0.782 | 0.781 | -0.000893 |
| posP_dispRB | 0.976 | 0.969 | -0.00764 |
| posP_acq | 0.00994 | 0.0116 | +0.0017 |
| posP_acqH | 0.0438 | 0.0513 | +0.0075 |
| posP_acqM | 0 | 0 | +0 |
| posP_acqB | 0 | 0 | +0 |
| posP_stDisp | 0.339 | 0.337 | -0.00199 |
| posP_isol | 0.0142 | 0.0134 | -0.000852 |
| posC_mob25 | 0.833 | 0.838 | +0.00494 |
| posC_mob50 | 0.919 | 0.922 | +0.00273 |
| posC_mob75 | 0.964 | 0.964 | -0.000284 |
| posC_depl | 0.823 | 0.809 | -0.0136 |
| posC_gain2 | 0.183 | 0.184 | +0.000568 |
| posC_chgt | 5.79 | 5.8 | +0.0153 |
| posC_ecH | 62.6 | 61.9 | -0.714 |
| posC_ecM | 33.4 | 34.4 | +1.01 |
| posC_ecB | 22.7 | 21.4 | -1.28 |
| posC_dispM | 0.954 | 0.954 | -0.000625 |
| posC_dispR | 0.627 | 0.631 | +0.00375 |
| posC_dispRH | 0.469 | 0.481 | +0.0125 |
| posC_dispRM | 0.697 | 0.692 | -0.00469 |
| posC_dispRB | 0.806 | 0.809 | +0.00312 |
| posC_acq | 0.0182 | 0.0227 | +0.00455 |
| posC_acqH | 0.05 | 0.0625 | +0.0125 |
| posC_acqM | 0 | 0 | +0 |
| posC_acqB | 0 | 0 | +0 |
| posC_stDisp | 0.447 | 0.481 | +0.0335 |
| posC_isol | 0.0261 | 0.029 | +0.00284 |

## Fichiers

- `apres.json` : équilibrage général après D-345.
- `specifique-apres.json`, `specifique-variante-c1.json`, `specifique-variante-c2.json` : indicateurs spécifiques.
- Référence avant : `docs/rapports/d340-342/final.json` et `specifique-final.json`.

## Question au porteur

Garder B seul, ou ajouter C2 (recommandé : c'est la seule variante qui réduit vraiment les promotions), ou C1 ?
