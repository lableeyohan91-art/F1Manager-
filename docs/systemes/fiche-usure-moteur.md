# Fiche — Usure du moteur, de la partie électrique et de la boîte (proposition, À DISCUTER)

Origine : porteur, 01/12/2026 (« nos moteurs, ils s'usent ? boîte de vitesses ? on change tout ça de temps en temps ? » ; puis
« 3 éléments c'est mieux ; une limite d'utilisation ; au-delà, des places de pénalité ; plus on change, plus ça coûte ; selon ton
usine, ton moteur a une durée de vie plus ou moins longue ; un choc peut user ton moteur de 10 % en plus ; quand il reste moins de
20 %, est-ce qu'on y perd un peu ? »). Inspiration : règlement 2026 (quotas par pilote : 4 moteurs thermiques, 3 batteries…, pénalité
de 10 places puis 5) ; la boîte n'est plus limitée en F1 réelle, sa limite est **un choix de jeu assumé**.

## 1. Aujourd'hui

Rien ne s'use. La panne mécanique est un tirage à chaque course selon la fiabilité de la voiture (`ABANDON_MECANIQUE`), sans
décision possible du joueur.

## 2. Proposition

**Trois éléments par pilote**, chacun avec une jauge de vie (100 % neuf → 0 %) :

| Élément | Regroupe | Quota / saison / pilote | Vie moyenne (Grands Prix) | Dépend de |
|---|---|---|---|---|
| Moteur | thermique, turbo, échappement | 4 | ≈ 5,6 | niveau du **motoriste** |
| Partie électrique | moteur électrique, batterie, électronique | 3 | ≈ 7,4 | niveau du **motoriste** |
| Boîte de vitesses | — | 4 | ≈ 5,6 | **production et fiabilité** de l'écurie |

**Usure à chaque Grand Prix** (essais, qualifications, course) = 1 / vie moyenne, multipliée par :
- le circuit (lignes droites, chaleur) : × 0,8 à × 1,2 ;
- l'écurie : motoriste ou usine solide × 0,87 … faible × 1,13 (valeurs à mesurer) ;
- la conduite : allure « attaque » et carburant « pousser » usent plus (≈ × 1,15) ;
- **un choc** (accident, contact) : + 10 % sur le moteur, + 8 % sur l'électrique, + 15 % sur la boîte (selon l'élément touché).

**Ce que change l'état de l'élément**
- **Neuf ou bien portant (au-dessus de 40 %)** : la voiture est à son plein rendement. Un élément neuf n'apporte **pas de bonus** :
  il évite seulement les pertes. (Un bonus « moteur neuf » pousserait à changer sans cesse ; on peut l'ajouter si vous le voulez.)
- **Entre 40 % et 0 %** : perte de temps progressive. Au plus, à 0 % : moteur 0,30 % du temps au tour (≈ 0,25 s au tour, ≈ 15 s
  sur une course), électrique 0,15 %, boîte 0,05 %. À 10 % de vie, un moteur coûte ≈ 0,2 s au tour.
- **Sous 20 %** : le risque de panne monte fortement (jusqu'à ≈ 12 % par Grand Prix à 0 %) ; à 0 %, l'élément casse.

**Rotation** : chaque élément utilisé reste dans le stock du pilote. On peut remonter un ancien élément pas trop usé **sans pénalité**
(ex. garder le moteur neuf pour Monza, remonter l'ancien à Monaco où la puissance compte peu).

**Au-delà du quota** : 10 places de pénalité sur la grille la première fois, 5 places ensuite (au-delà de 15 places : fond de grille).
Le joueur choisit le Grand Prix où il prend la pénalité (souvent un circuit où l'on dépasse facilement).

**Coût** : chaque élément neuf est payé (sous le plafond budgétaire), quota ou non. Proposition : moteur 1,0 M€, électrique 0,8 M€,
boîte 0,3 M€ — soit ≈ 15 M€ par écurie et par saison avec une gestion normale (2 pilotes), + 1 à 2 M€ par élément en trop.
Les clients paient le motoriste ; les petites écuries en souffrent davantage (c'est voulu, et à mesurer). **Ces montants sont une
dépense nouvelle** : il faudra soit les accepter, soit baisser d'autant un autre poste pour ne pas déséquilibrer l'économie (à trancher).

**Pannes** : les pannes d'éléments remplacent une partie des pannes tirées au hasard d'aujourd'hui ; le reste (autres pièces) est
réduit d'autant, pour garder un nombre total d'abandons comparable (mesure avant/après).

**IA** : mêmes règles et mêmes informations ; elle change un élément sous un seuil qui dépend de son caractère (prudent / joueur),
remonte les anciens éléments sur les circuits peu exigeants et place ses pénalités sur les circuits où l'on dépasse.

**Écrans** : la préparation des qualifications (onglet Voitures) montre les 3 jauges par pilote, le stock (éléments usés
réutilisables) et le compteur « 2 / 4 utilisés » ; un bouton « monter un élément neuf / remonter l'élément n° … » ; une alerte au
tableau de bord quand un élément passe sous 20 %.

## 3. Calibrage indicatif (`tools/calibrage-usure.py`, hors moteur du jeu, 2 000 saisons de 20 GP)

Rapport complet : `docs/rapports/usure/calibrage-indicatif.txt`. Résultat par pilote et par saison, pour une écurie moyenne :

| Façon de gérer | Éléments utilisés (moteur / élec. / boîte) | Pannes d'éléments | Places de pénalité |
|---|---|---|---|
| Aucune gestion (on roule jusqu'à la casse) | 4,0 / 3,0 / 4,0 | **0,58** | 0,9 |
| On change sous 20 % (en remontant les anciens) | 4,3 / 3,8 / 4,5 | 0,25 | **15** |
| Prudent (on change sous 30 %) | 5,0 / 4,0 / 5,1 | 0,25 | **31** |

- Avec un motoriste solide (× 0,87), la gestion « sous 20 % » tient presque dans les quotas (1,6 place de pénalité par saison).
- Avec un motoriste faible (× 1,13), la même gestion coûte ≈ 30 places par saison : **la différence est sans doute trop forte**,
  l'écart entre écuries devra être resserré (± 8 % plutôt que ± 13 %) ; à mesurer dans le vrai jeu.
- Le dilemme existe bien : rouler jusqu'au bout = plus de pannes et des fins de course lentes ; changer tôt = pénalités et argent.

**Défavorable** : changement structurant (sauvegarde, IA, économie, pannes) ; les chiffres ci-dessus viennent d'un modèle simplifié
(pas encore le vrai calendrier, ni les accidents réels du jeu). **Rien n'est définitif** avant la mesure dans le jeu (D-076, D-120).

## 4. Questions au porteur

1. Un **élément neuf sans bonus** (il évite seulement les pertes) : d'accord, ou un petit bonus de puissance quand il est neuf ?
2. **Le coût** : une dépense nouvelle (≈ 15 M€ par saison et par écurie) acceptée telle quelle, ou compensée ailleurs ?
3. **Écart entre écuries** : resserrer à ± 8 % (proposé) pour qu'un motoriste faible ne prenne pas 30 places de pénalité chaque saison ?
4. Le joueur doit-il **valider chaque changement**, ou l'ingénieur peut-il le faire seul en mode délégué (comme les autres décisions) ?

## 5. Mise en œuvre (après validation et après la campagne d'équilibrage en cours)

Format de sauvegarde + migration + test ; coefficients nommés dans `balance/monoplaces.ts` ; usure appliquée après chaque Grand Prix
(événement avec ses causes : circuit, conduite, choc) ; pénalités appliquées à la grille ; commandes communes joueur et IA
(`moteur.monter`) ; mesure avant/après sur les mêmes graines (abandons, pénalités, dépenses, hiérarchie).

## 6. Réponses du porteur (01/12/2026)

1. Élément neuf **sans bonus** : oui.
2. Coût : la dépense (≈ 15 M€ par écurie et par saison) **s'ajoute au plafond budgétaire** (le plafond est relevé d'autant), pour ne pas
   serrer les budgets (« on avait l'impression d'avoir un jeu relativement équilibré financièrement »). Point d'attention signalé : le
   plafond relevé autorise la dépense, mais l'argent sort quand même de la trésorerie ; à mesurer (trésorerie des petites écuries).
3. Écart entre écuries resserré à **± 8 %** : oui.
4. Qui valide un changement d’élément : le joueur, sauf s’il a délégué la technique (l’ingénieur décide alors) : oui.
