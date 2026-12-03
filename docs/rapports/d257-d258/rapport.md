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

## 5. Après D-259 (mesures du 02/12, mêmes graines, mêmes outils)

D-259 applique les trois propositions ci-dessus : préparation du moteur **sous le plafond**, changement d'architecture de l'IA plus
exigeant (demi-saison, famille adoptée par 2 écuries, avance due à l'architecture ≥ 1 point), découvertes à 30 % seulement liées au
savoir fondamental. Mesures **indicatives** (D-120), 8 parties par case pour l'effort, 12 × 20 saisons pour le reste.

**Correction après mesure (03/12).** La suite de tests a révélé un bug de D-259 : l'année où la préparation commence (annonce en
cours d'année), les usines avaient déjà engagé leur développement et **dépassaient le plafond** (Ferrari 215,8 M€, Red Bull 218,8 M€,
Mercedes 206,2 M€ pour 200,2). Corrigé : la part qui ne tient plus sous le plafond cette année-là se paie hors plafond. **Les mesures
ci-dessous ont été faites avant la correction** : la première année, les usines ont dépensé un peu plus qu'elles n'auraient dû, ce qui
a pu avantager légèrement les efforts soutenu et maximal. Les conclusions restent indicatives ; à remesurer dans la grande campagne.

### 5.1 Effort de préparation du moteur (sous plafond)

Place moyenne au championnat constructeurs dans les saisons du nouveau moteur (`place`, plus petit = mieux), avance du moteur en
points (`avance1` à `avance6`), trésorerie, dette, part des parties avec un échec de préparation.

**Audy (usine, mot_audi)**

| Indicateur | aucun | prudent | soutenu | maximal |
|---|---|---|---|---|
| place avant le nouveau moteur | 7.84 | 8.03 | 8.31 | 8.91 |
| place avec le nouveau moteur | 5.92 | **5.11** | 5.61 | 6.29 |
| avance1 | -2.63 | -1.57 | -0.24 | 0.93 |
| avance2 | -1.96 | -1.23 | -0.29 | 0.61 |
| avance3 | -1.07 | -0.75 | -0.21 | 0.31 |
| avance4 | -0.35 | -0.25 | -0.07 | 0.10 |
| avance5 | 0.12 | 0.13 | 0.15 | 0.17 |
| avance6 | -0.94 | -0.56 | 0.01 | 0.51 |
| trésorerie (M€) | 164.12 | 255.88 | 164.62 | 197.38 |
| dette | 0.00 | 0.00 | 0.00 | 0.00 |
| échec de préparation (part) | 0.00 | 0.00 | 0.00 | 0.50 |

**Mercedes (usine, mot_mercedes)**

| Indicateur | aucun | prudent | soutenu | maximal |
|---|---|---|---|---|
| place avant le nouveau moteur | 2.84 | 3.00 | 3.59 | 3.94 |
| place avec le nouveau moteur | **5.29** | 5.69 | 5.49 | 6.28 |
| avance1 | -2.36 | -1.27 | 0.07 | 0.45 |
| avance2 | -1.57 | -0.84 | 0.15 | 0.43 |
| avance3 | -0.90 | -0.53 | 0.04 | 0.21 |
| avance4 | -0.43 | -0.31 | -0.13 | -0.07 |
| avance5 | 0.04 | 0.06 | 0.08 | 0.09 |
| avance6 | -0.83 | -0.43 | 0.12 | 0.49 |
| trésorerie (M€) | 177.25 | 198.75 | 187.00 | 144.50 |
| dette | 0.00 | 0.00 | 0.00 | 8.12 |
| échec de préparation (part) | 0.00 | 0.00 | 0.00 | 0.88 |

**Lecture.**
- Objectif atteint sur le principe : **l'effort maximal n'est plus le meilleur choix** (avant D-259 : maximal = meilleure place pour
  les deux usines ; maintenant : la plus mauvaise). Le moteur reste meilleur avec plus d'effort (avance1 de −2,6 à +0,9), mais la
  voiture en pâtit, car l'argent est pris sur son développement.
- **Défavorable : le balancier est peut-être allé trop loin.** Pour Mercedes, « aucun effort » donne la meilleure place (5,29). Pour
  Audy, « prudent » est le meilleur. Si cela se confirme, un joueur malin ne préparera jamais à fond : le choix n'est plus un vrai
  dilemme non plus. Mais les écarts (≈ 1 place) sont du même ordre que le bruit : la « place avant » varie déjà de 1,1 place
  entre les cases (2,84 → 3,94) alors que rien n'a encore changé. **8 parties ne suffisent pas pour conclure.**
- Défavorable : l'effort maximal échoue souvent (Audy 50 %, Mercedes 88 % des parties) et endette Mercedes (8 M€ en moyenne).
- À mesurer dans la grande campagne : 30 parties par case, pour savoir si « prudent / soutenu » est le bon compromis.

### 5.2 Découvertes, architecture, réformes (12 parties × 20 saisons)

| Indicateur | Avant D-258 | D-258 | D-259 |
|---|---|---|---|
| découvertes par saison (grille) | 0.12 | 1.90 | **4.96** |
| dont pour un règlement futur | 0.12 | 1.30 | 3.43 |
| découvertes reportées (par partie) | 0.00 | 0.00 | 0.00 |
| changements d'architecture lancés (par partie) | 0.00 | 5.92 | 5.92 |
| changements adoptés (par partie) | 0.00 | 5.67 | 5.83 |
| réformes par partie | 3.08 | 3.25 | 3.33 |
| réformes où une écurie du top 3 recule de 3+ places (part) | 0.81 | 0.77 | 0.95 |
| réformes où une écurie du bas (8–11) gagne 3+ places (part) | 0.89 | 0.82 | 0.82 |
| champions constructeurs différents par partie | 7.25 | 6.08 | **7.33** |
| plus longue série de titres constructeurs | 3.83 | 4.42 | **3.75** |
| places gagnées un an après un changement d'architecture | — | 0.14 (n=66) | **0.47** (n=70) |

**Lecture.**
- **Favorable : la domination recule de nouveau.** Champions différents 6,08 → 7,33 (au niveau d'avant D-258, un peu au-dessus),
  plus longue série 4,42 → 3,75, et les réformes font davantage reculer les écuries du top 3 (77 % → 95 %).
- Favorable : un changement d'architecture de l'IA rapporte maintenant **+0,47 place** (au lieu de +0,14). Elle choisit mieux.
- **Inattendu : l'IA ne change pas moins souvent (5,92 chantiers par partie).** La règle plus stricte n'a pas réduit le nombre, car
  le vrai frein est « une fois par règlement et par écurie », déjà atteint. Elle a seulement amélioré le choix. Ce n'est pas un
  problème en soi (le changement est utile), mais l'objectif « rare » n'est pas atteint.
- **Objectif dépassé : 4,96 découvertes par saison** au lieu des 1 à 2 visées. En coupant le lien avec le savoir (70 %), les petites
  écuries en font beaucoup plus, sans que celles des grandes diminuent. Proposition : baisser la base de 0,02 à ≈ 0,008
  pour revenir vers 2 par saison. Non appliqué (méthode D-095 : on documente, on ne recalibre pas sans décision).
- Report des découvertes : **toujours jamais déclenché**. Explication trouvée : presque aucune découverte ne porte sur un projet de
  règlement ensuite rejeté (17 découvertes sur 781 « futures », toutes sur des règlements qui n'ont pas eu le temps d'entrer en
  vigueur avant la fin des 20 saisons). L'IA cherche surtout sur le règlement **annoncé**. Le report sert donc surtout au joueur qui
  parie tôt sur un projet ; le test le vérifie.

### 5.3 Propositions (à décider par le porteur)

1. Découvertes : base 0,02 → 0,008 (visée : ≈ 2 par saison), puis remesurer.
2. Effort moteur : garder D-259, mais remesurer avec 30 parties par case avant de conclure que « maximal » est devenu trop pénalisant.
