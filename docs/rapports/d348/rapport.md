# D-348 — Estimation aéro corrigée (option A, « écran juste »)

Date : 22/12/2026. Mesures **indicatives** (D-120). Avant = code avec C2 (D-346) sans la correction ; après = même code avec la correction. Mêmes graines, mêmes mécaniques. **Non publié** : porteur, 22/12 : « Publier sans l'aéro ». Code et test retirés (ils restent dans l'historique git, commits 0bfd1b2 et 3055882) ; le texte des cartes de stratégie, lui, est publié en 1.99.20.

## Ce qui a été changé

`ressourcesPrevues` (`src/engine/systems/monoplaces/conception.ts`), les heures de soufflerie et la CFD qu'un projet aéro devrait recevoir, compte désormais :
1. la durée **attendue** du projet (vitesse prévue : productivité, ingénieurs, fatigue, accélération par le vent), au lieu de la durée nominale ;
2. le pôle aéro **plein** (au moins 1 autre projet « normal », D-336 = 2 emplacements), même s'il n'est pas encore lancé ;
3. le niveau de soufflerie **choisi** (par défaut celui conseillé par le responsable aéro, que l'IA applique).

Aucun coefficient nouveau : la formule reprend ceux de la conception réelle. L'IA utilise la même estimation que l'écran du joueur (choix du projet, conseils, directeur technique délégué) : ses choix changent.

Texte des cartes de stratégie (D-347, option « ne pas publier ») : elles disent maintenant que le trafic n'est compté qu'à peu près et que l'usure derrière une autre voiture ne l'est pas.

Test ajouté : `tests/aero-estimation-d348.test.ts` (heures annoncées / reçues entre 0,77 et 1,3 ; ancien code : 1,62, le test échoue bien).

## Objectif : atteint

10 graines × 10 saisons, toutes écuries, projets aéro normaux (`tools/diagnostic-prevu-precis.mts`, fichiers `aero-avant.txt` / `aero-apres.txt`) :

| | Avant | Après |
|---|---|---|
| Heures de soufflerie annoncées par pièce | 11,5 | 7,5 |
| Heures réellement reçues | 6,2 | 6,2 |
| Gain annoncé (points d'efficacité) | 1,69 | 1,40 |
| Gain obtenu | 1,37 | 1,27 |
| **Obtenu / annoncé** | **×0,81** | **×0,90** |
| Pièces mécaniques, obtenu / annoncé (non visées) | ×0,72 | ×0,74 |

Écart restant aéro (×0,90) : surtout les « versions en route » (D-321) jamais montées, non traitées (option B écartée).

**Constat nouveau, non traité** : les pièces mécaniques sont encore plus surestimées (×0,72). Ajouté aux points ouverts.

## Effets défavorables (à trancher)

1. **Dynasties en hausse.** Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus : 16 graines 0 % → 13 % ; **32 graines 3 % → 16 % (1 → 5 séries sur 32)**. Plus longue série de titres : 2,72 → 3,03. Reste dans la cible de l'outil (0–25 %), mais va contre la priorité du porteur (éviter les dynasties). Sur 32 séries, l'écart n'est pas certain statistiquement (1 contre 5), mais il va dans le même sens sur les deux moitiés des graines (16 premières : 0 → 2 ; 16 suivantes : 1 → 3).
2. **Test `budget-developpement` en échec** : avec un budget plus haut, l'IA fait 86 pièces contre 90 avec un budget plus bas (tolérance du test : 3). Passe sur l'ancien code. Non assoupli.
3. Remontées (écuries qui grimpent de plusieurs places) : 13,2 → 11,7 ; écuries sans victoire sur 10 saisons : 0,13 → 0,22.

Effets favorables : retournements en fin de saison 0,08 → 0,12 ; dominations constructeurs 0,21 → 0,18 ; champions différents stables (5,8).

Cause probable de la hausse des dynasties (**non vérifiée**) : l'ancienne estimation gonflait l'aéro de toutes les écuries ; l'IA lançait plus de pièces aéro, dont le gain réel était plus faible que prévu, ce qui freinait un peu tout le monde. Avec l'estimation juste, l'IA choisit mieux, et l'écurie la mieux dotée en profite le plus.

## Tous les indicateurs suivis (32 graines × 10 saisons)

| Indicateur | Clé | Avant (C2 seul) | Après (C2 + D-348) |
|---|---|---|---|
| Vainqueurs de Grand Prix différents par saison | vainqueurs | 8.131 | 8.066 |
| Écuries victorieuses par saison | ecuriesVictorieuses | 6.013 | 5.903 |
|  | partDominante | 0.385 | 0.3917 |
| Taux d’abandon par départ | abandons | 0.07238 | 0.07244 |
| Écart de performance 1re–dernière voiture (% temps au tour) | ecartPerf | 1.174 | 1.18 |
| Écart de points entre les deux premiers | ecartP1P2 | 51.32 | 52.02 |
| Changements de leader du championnat | leaders | 3.462 | 3.744 |
| Doublés par saison (toutes écuries) | doubles | 2.009 | 2.094 |
| Corrélation voiture ↔ points constructeurs (Spearman) | correlation | 0.6577 | 0.667 |
| Plus forte progression d’une voiture dans la saison (points d’indice) | progression | 2.312 | 2.347 |
| Victoires inattendues par saison | inattendus | 2.634 | 2.788 |
| Courses sous la pluie par saison | pluie | 1.425 | 1.425 |
| Champions pilotes différents sur 10 saisons | champions | 5.812 | 5.781 |
| Champions constructeurs différents sur 10 saisons | championsC | 5.25 | 5.281 |
| Plus longue série de titres constructeurs consécutifs | serieTitres | 2.719 | 3.031 |
| Écuries sans aucune victoire sur 10 saisons | sansVictoire | 0.125 | 0.2188 |
| Remontées (+3 places ou plus d’une saison à l’autre) | remontees | 13.22 | 11.66 |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | changementsEtage | 4.146 | 3.924 |
| Transitions de saison sans aucun changement d’étage (D-081) | sansChangementEtage | 0.03819 | 0.05903 |
| Saisons où la dernière écurie marque au moins 1 point | derniereMarque | 0.8656 | 0.8812 |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | dynasties | 0.03125 | 0.1562 |
| Titre encore ouvert avant la dernière manche (définition exacte) | derniereManche | 0.4094 | 0.3688 |
| Retournement à la dernière manche (le leader perd le titre) | retournement | 0.07812 | 0.1219 |
| Champion et vice-champion coéquipiers | duo | 0.1031 | 0.1 |
| Lutte jusqu’à la dernière manche entre coéquipiers | lutteCoequipiers | 0.0375 | 0.01562 |
| Lutte jusqu’à la dernière manche entre écuries différentes | lutteInter | 0.3719 | 0.3531 |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | serrees | 0.1344 | 0.15 |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | dominations | 0.1062 | 0.1219 |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | ecartInter | 54.39 | 56.52 |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | serreesC | 0.1938 | 0.1781 |
| Domination constructeurs (≥ 150 points entre les deux premiers) | dominationsC | 0.2094 | 0.1812 |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | serreesCoeq | 0.1469 | 0.1625 |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | dominationsCoeq | 0.09062 | 0.1031 |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | coeqTotal | 0.4263 | 0.4251 |
| Coéquipiers : écart moyen dû aux compétences | coeqComp | 0.2298 | 0.2253 |
| Coéquipiers : écart moyen dû à la forme | coeqForme | 0.02021 | 0.01998 |
| Coéquipiers : écart moyen dû à l’aléa | coeqAlea | 0.3517 | 0.354 |
| Coéquipiers : part de l’écart quadratique due aux compétences | coeqPartComp | 0.2972 | 0.2878 |
| Coéquipiers : part de l’écart quadratique due à la forme | coeqPartForme | 0.002446 | 0.002348 |
| Coéquipiers : part de l’écart quadratique due à l’aléa | coeqPartAlea | 0.7021 | 0.7121 |
|  | posP_mob25 | 0.8376 | 0.8355 |
|  | posP_mob50 | 0.9295 | 0.9313 |
|  | posP_mob75 | 0.9705 | 0.9721 |
|  | posP_depl | 1.684 | 1.686 |
|  | posP_gain2 | 0.4354 | 0.442 |
|  | posP_chgt | 8.613 | 8.647 |
|  | posP_ecH | 29.39 | 30.19 |
|  | posP_ecM | 14.68 | 14.5 |
|  | posP_ecB | 5.192 | 5.264 |
|  | posP_dispM | 0.9853 | 0.9845 |
|  | posP_dispR | 0.8036 | 0.8006 |
|  | posP_dispRH | 0.5181 | 0.52 |
|  | posP_dispRM | 0.7893 | 0.7763 |
|  | posP_dispRB | 0.9733 | 0.9753 |
|  | posP_acq | 0.009091 | 0.01009 |
|  | posP_acqH | 0.04 | 0.04437 |
|  | posP_acqM | 0 | 0 |
|  | posP_acqB | 0 | 0 |
|  | posP_stDisp | 0.3555 | 0.354 |
|  | posP_isol | 0.01222 | 0.01179 |
|  | posC_mob25 | 0.8405 | 0.8458 |
|  | posC_mob50 | 0.9236 | 0.9261 |
|  | posC_mob75 | 0.9648 | 0.967 |
|  | posC_depl | 0.8091 | 0.7687 |
|  | posC_gain2 | 0.1875 | 0.1753 |
|  | posC_chgt | 5.65 | 5.597 |
|  | posC_ecH | 64.24 | 66.77 |
|  | posC_ecM | 35.37 | 34.34 |
|  | posC_ecB | 19.27 | 20.62 |
|  | posC_dispM | 0.9562 | 0.9509 |
|  | posC_dispR | 0.6109 | 0.6175 |
|  | posC_dispRH | 0.4391 | 0.4539 |
|  | posC_dispRM | 0.6633 | 0.6719 |
|  | posC_dispRB | 0.85 | 0.8359 |
|  | posC_acq | 0.01733 | 0.01761 |
|  | posC_acqH | 0.04688 | 0.04688 |
|  | posC_acqM | 0.0007813 | 0.001563 |
|  | posC_acqB | 0 | 0 |
|  | posC_stDisp | 0.4761 | 0.4787 |
|  | posC_isol | 0.02841 | 0.02983 |

Mesure sur 16 graines (mêmes conclusions, plus bruitée) : `equilibrage-16-avant.json` / `equilibrage-16-apres.json`.

## Lot 3, étape A — variante « durée attendue seule » (mesure du 22/12, 64 graines × 10 saisons)

Mêmes graines (1 à 64), même banc (`tools/banc-dynasties.mts`), version de base = 1.99.21 + lots suivants non publiés, variante = seule la
durée attendue du projet entre dans `ressourcesPrevues` (ni pôle aéro plein, ni soufflerie conseillée). Mesure indicative (D-120).

| Indicateur | Base | Variante |
|---|---|---|
| Plus longue série de titres constructeurs (moyenne) | 2,77 | 2,84 |
| Parties avec 5 titres consécutifs ou plus | 4 / 64 (6 %) | 5 / 64 (8 %) |
| Champions différents sur 10 saisons | 5,34 | 5,34 |
| Écart de points au championnat constructeurs | 87,5 | 86,3 |
| Écuries ayant gagné au moins un Grand Prix par saison | 5,93 | 5,96 |
| Victoires du champion par saison | 7,27 | 7,22 |

Lecture : aucune hausse des dynasties au-delà du hasard (une partie de plus sur 64 ; la correction A complète en donnait 1 → 5 sur 32).
Le critère de l'étape A (« publication seulement si les dynasties ne montent pas au-delà du hasard ») est rempli. Reste à mesurer ce que
la variante corrige à l'écran (rapport obtenu / annoncé, référence ×0,81 ; correction A complète ×0,90).
