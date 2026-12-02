# Rapport — tuyaux des recruteurs (D-257), découvertes et changement d'architecture (D-258), effort moteur

Date : 02/12/2026. Mesures **indicatives** (D-120) ; coefficients provisoires.

## 1. Effort moteur : pourquoi tout le monde ne se met pas en effort maximal ?

Méthode : on impose un effort à un motoriste (Audy, puis Mercédès), les autres restent à l'IA. Mêmes graines (8 parties × 14 saisons,
2026–2039, deux générations de moteurs). Commande de mesure : paramètre `moteur.effortImpose.<motoriste>` (outil seulement).
Outils : `tools/mesure-moteurs.mts`, `tools/analyse-effort-moteur.py`.

- `placeAvant` : place constructeurs de l'usine avant 2031 (contrôle : identique d'une colonne à l'autre).
- `place` : place moyenne à partir de 2031. `avanceN` : niveau du moteur moins la moyenne des motoristes, en année N de la génération.
- `treso`, `dette` : en fin de partie (M€). `echec` : part des parties où au moins un programme maximal a mal tourné.


### mot_audi

| Indicateur | aucun | prudent | soutenu | maximal |
|---|---|---|---|---|
| placeAvant | 7.75 | 7.81 | 7.81 | 7.94 |
| place | 5.57 | 5.85 | 4.72 | 4.26 |
| avance1 | -2.61 | -1.55 | -0.23 | 0.94 |
| avance2 | -1.95 | -1.22 | -0.29 | 0.62 |
| avance3 | -1.07 | -0.72 | -0.20 | 0.31 |
| avance4 | -0.35 | -0.24 | -0.07 | 0.10 |
| avance5 | 0.12 | 0.13 | 0.15 | 0.17 |
| avance6 | -0.96 | -0.54 | 0.01 | 0.51 |
| treso | 156.50 | 170.25 | 175.50 | 167.38 |
| dette | 0.00 | 0.00 | 0.00 | 0.00 |
| echec | 0.00 | 0.00 | 0.00 | 0.50 |
| parties | 8 | 8 | 8 | 8 |

### mot_mercedes

| Indicateur | aucun | prudent | soutenu | maximal |
|---|---|---|---|---|
| placeAvant | 2.81 | 2.84 | 2.84 | 2.84 |
| place | 5.82 | 5.07 | 4.97 | 4.56 |
| avance1 | -2.42 | -1.36 | -0.03 | 0.37 |
| avance2 | -1.62 | -0.88 | 0.08 | 0.37 |
| avance3 | -0.93 | -0.55 | 0.00 | 0.17 |
| avance4 | -0.44 | -0.32 | -0.14 | -0.09 |
| avance5 | 0.04 | 0.06 | 0.08 | 0.09 |
| avance6 | -0.86 | -0.42 | 0.14 | 0.48 |
| treso | 182.12 | 177.75 | 171.00 | 154.00 |
| dette | 0.00 | 0.00 | 0.00 | 0.00 |
| echec | 0.00 | 0.00 | 0.00 | 0.88 |
| parties | 8 | 8 | 8 | 8 |

**Lecture.**
- L'effort maximal donne la meilleure place pour les deux usines (Audy 4,3 contre 4,7 en soutenu ; Mercédès 4,6 contre 5,0), **malgré
  les échecs** (au moins un échec dans 50 % et 88 % des parties). Son coût pèse peu : aucune dette ; −17 M€ de trésorerie finale pour
  Mercédès par rapport au soutenu, rien de net pour Audy (les meilleures places rapportent des primes).
- **Défavorable : l'effort maximal est presque une stratégie dominante** pour une usine qui a l'argent. Les freins actuels (coût hors
  plafond, risque d'échec, avance relative) ne suffisent pas. Pistes (non codées, à décider) : plafond de dépenses moteur, rendement
  décroissant, ou échec plus coûteux.
- L'avance se referme bien : en année 5, tous les efforts donnent la même chose (+0,1 à +0,2).
- L'IA, elle, tire son effort au sort (40 % maximal) : elle ne joue pas « au mieux ».

## 2. Découvertes et changement d'architecture (D-258)

Méthode : 12 parties × 20 saisons, mêmes graines, code d'avant (`c834b8f`) contre code d'après (`384a635`).
Outils : `tools/mesure-decouvertes.mts`, `tools/analyse-d258.py`.

| Indicateur | Avant | Après |
|---|---|---|
| decouvertes | 0.12 | 1.90 |
| futur | 0.12 | 1.30 |
| reportees | 0.00 | 0.00 |
| chantiers | 0.00 | 5.92 |
| adoptions | 0.00 | 5.67 |
| réformes / partie | 3.08 | 3.25 |
| réformes où une écurie du top 3 recule de 3+ places (part) | 0.81 | 0.77 |
| réformes où une écurie du bas (8–11) gagne 3+ places (part) | 0.89 | 0.82 |
| champions constructeurs différents / partie | 7.25 | 6.08 |
| plus longue série de titres constructeurs | 3.83 | 4.42 |
| places gagnées après un changement d’architecture (n=66) | 0.00 | 0.14 |
| parties × saisons | 12 × 20 | 12 × 20 |

**Lecture.**
- Objectif atteint : **1,9 découverte par saison** sur la grille (visé 1 à 2 ; avant : 0,12), dont 1,3 pour un règlement futur.
- Report des découvertes d'un règlement rejeté : **jamais déclenché** dans ces 12 parties (aucune découverte sur un règlement ensuite
  rejeté). Vérifié seulement par le test.
- **Défavorable : l'IA change beaucoup d'architecture (5,9 chantiers par partie, ≈ 2 par réforme) pour presque rien** (+0,14 place
  en moyenne, un an après). Elle paie 25 M€ pour un gain quasi nul : son critère (1 point d'efficacité d'écart entre familles) se
  déclenche sur des écarts qui tiennent aux écuries plus qu'à l'architecture.
- **Défavorable : moins de champions différents (7,25 → 6,08 par partie) et des séries de titres plus longues (3,8 → 4,4).** Les
  réformes rebattent un peu moins les cartes (top 3 qui recule de 3 places : 81 % → 77 %). Hypothèses : les découvertes dépendent du
  savoir fondamental (les riches en font plus) ; le changement d'architecture efface la sanction d'un mauvais pari. À vérifier.
- Objectif non atteint : D-258 devait aider les écuries à rater puis rattraper un début d'ère, **pas** renforcer les dominations.

## 3. Tuyaux des recruteurs (D-257)

Vérifiés par les tests (`tests/recruteurs-reseau-d257.test.ts`) : 1 à 4 tuyaux par recruteur, personnes en moyenne sous-estimées par
le paddock, réseau fort = recherche plus profonde et plus de tuyaux. Effet sur la qualité des recrues : **non mesuré** (à faire lors
de la campagne d'équilibrage).

## 4. Propositions (à décider par le porteur)

1. Effort moteur : ajouter un frein (plafond de dépenses moteur recommandé).
2. Changement d'architecture de l'IA : critère plus exigeant (écart observé sur plusieurs écuries et au moins une demi-saison), pour
   qu'il reste rare et utile.
3. Découvertes : les rendre moins dépendantes du savoir fondamental, pour qu'elles profitent aussi aux petites écuries.
