# D-309 (suite) : d'où vient l'avantage du joueur attentif sur l'IA ?

Date : 14/12/2026. Mesures **indicatives** (D-120). Étude lancée par le porteur (« Lance l'avantage du joueur sur l'IA »).
Rapport précédent : `docs/rapports/campagne-p13/d309/rapport.md` (version 1.78, conservé comme référence).

**Aucun code du jeu n'a été modifié.** Ce rapport mesure et propose.

**Décision du porteur (14/12, D-329) : « Nan on change rien ».** L'avantage est assumé (levier E).

Conditions :
- Code de la version 1.99.3, identique pour toutes les variantes.
- Écuries Alpine, Audy et Haas, 4 saisons par partie (2027 à 2030).
- Mêmes graines d'une variante à l'autre. Joueur attentif : graines 1 à 6. Variantes de laboratoire : graines 1 à 12.
- Outil `tools/joueur-contre-ia.mts`, sans changement. Données et scripts : `donnees/` et `outils/`.

## 1. En bref

1. **Le joueur attentif fait +36 % de points face à l'IA** (Alpine +36 %, Audy +12 %, Haas +61 %). En 1.78, on mesurait +52 %. La baisse n'est pas certaine : elle repose sur 6 graines seulement, et les écarts d'une graine à l'autre sont très grands.
2. **La cause principale est confirmée.** L'écran Voiture conseille au joueur le projet **exact**, calculé sans erreur. Le personnel de l'IA fait le même calcul, mais avec des erreurs (D-260 B). Celles-ci touchent aussi le joueur qui délègue son développement. Le joueur qui suit l'écran dispose donc d'une information parfaite que personne d'autre n'a.
3. **Ce privilège vaut à lui seul environ +33 %** (12 graines). Un ordinateur qui mène l'écurie comme l'IA, mais sans les erreurs du personnel, fait déjà +33 %. Sur les graines 1 à 6, il fait +19 %. Le reste de l'avantage du joueur attentif (environ +15 %) vient de la stratégie d'avant-course et des décisions en course.
4. **Ce privilège dépend directement de la fréquence des erreurs.** Il tombe à +18 % quand on divise les erreurs par deux, et à +2 % (du bruit) quand on les divise par quatre.
5. **Moins d'erreurs pour tout le monde ne change presque rien au niveau d'une écurie face aux autres** : −2 % avec la moitié des erreurs, +5 % sans aucune erreur. Les effets sur la grille entière (écart, dynasties) **n'ont pas été mesurés ici**.
6. **Rappel, et correction de ma part.** L'écart du joueur qui délègue tout chez Audy (−38 %) était déjà expliqué dans D-304 : c'est le « plan simple » des courses simulées (D-262), que le porteur a gardé (D-272). Je l'avais présenté à tort comme inexpliqué.

**Il n'existe pas de plafond.** D-309 fixait un **plancher**, que le joueur attentif atteigne au moins +10 %, et il est tenu. Aucun chiffre ne dit à partir de quand l'avantage est « trop grand ». C'est au porteur de le fixer (voir § 6).

## 2. Ce qui a été mesuré

| Variante | Ce que fait l'écurie suivie | Rivales |
|---|---|---|
| IA0 | L'IA la mène seule, erreurs du personnel normales | erreurs normales |
| ATTENTIF | Joueur simulé : suit les conseils du stratège en course, gère le moteur, lance les projets conseillés par l'écran Voiture, choisit la carte d'avant-course la mieux estimée | erreurs normales |
| EX1 | L'IA la mène, mais **sans erreur du personnel** (laboratoire : effet du seul conseil exact) | erreurs normales |
| IA05 / EX05 | Erreurs ×0,5 pour tous ; EX05 : l'écurie suivie en est exemptée | erreurs ×0,5 |
| IA025 / EX025 | Erreurs ×0,25 pour tous ; EX025 : l'écurie suivie en est exemptée | erreurs ×0,25 |
| SANS | Aucune erreur pour personne | aucune erreur |

**Pourquoi l'exemption représente bien le joueur.** L'écran Voiture présélectionne la pièce et le concept donnés par `meilleurProjet` (`src/ui/jeu/Voiture.tsx`, ligne 173). C'est le calcul exact. Le personnel part du même calcul, puis, dans `decisionsConception` (`src/engine/systems/monoplaces/conception.ts`, vers la ligne 1022) :
- il se trompe de concept avec une probabilité égale à 0,8 × facteur d'erreur ; le concept est décalé de ±0,75 ;
- il ajoute du bruit à son estimation du gain.

Le facteur d'erreur vaut 0,5 × (part liée à la compétence) + 0,5 × 0,7. **Même un personnel parfait garde un facteur de 0,35** : il se trompe de concept sur environ 28 % des projets.

**Limite.** Le joueur simulé clique toujours « valider » sur le conseil. Un vrai joueur peut faire moins bien, s'il choisit autre chose, ou parfois mieux.

## 3. Résultats

Comment lire les tableaux :
- « A / B » : la variante A comparée à la variante B, sur les mêmes graines.
- L'écart en points par saison est donné en moyenne ± écart-type entre les graines. L'erreur type vaut l'écart-type divisé par √6 (pour 6 graines) ou par √12 (pour 12 graines).
- « Parties où A < B » : le nombre de graines où A fait moins de points que B.

### 3.1 Joueur attentif contre IA (graines 1 à 6)

| Écurie | Points | Points/saison (A / B) | Écart/saison | Rang moyen | Podiums/saison | Victoires/saison | Trésorerie finale (M) | Parties où A < B |
|---|---|---|---|---|---|---|---|---|
| Alpine | **+36 %** | 208 / 153 | +55 ± 51 | 4,4 / 5,5 | 5,0 / 3,4 | 1,8 / 0,8 | 190 / 152 | 1/6 |
| Audy | **+12 %** | 73 / 65 | +8 ± 16 | 8,1 / 8,7 | 1,8 / 1,5 | 0,33 / 0,54 | 98 / 88 | 2/6 |
| Haas | **+61 %** | 104 / 65 | +40 ± 40 | 6,7 / 8,0 | 2,2 / 1,3 | 0,38 / 0,29 | 97 / 76 | 1/6 |
| **Ensemble** | **+36 %** | | | | | | | 4/18 |

Les indicateurs défavorables :
- Chez Audy, le joueur attentif gagne **moins de courses** que l'IA (0,33 contre 0,54 par saison).
- Chez Audy, il ne fait que +12 %, et moins bien que l'IA dans 2 parties sur 6.
- Une graine sur six (Haas g1 : 70 points contre 161) est nettement sous l'IA.

### 3.2 Valeur du seul conseil exact : EX1 contre IA0 (12 graines)

| Écurie | Points | Points/saison | Écart/saison | Rang moyen | Podiums/saison | Victoires/saison | Trésorerie | Parties où A < B |
|---|---|---|---|---|---|---|---|---|
| Alpine | +22 % | 132 / 108 | +24 ± 36 | 5,9 / 6,6 | 3,0 / 2,3 | 0,46 / 0,44 | 145 / 137 | 3/12 |
| Audy | +31 % | 78 / 60 | +19 ± 38 | 7,9 / 8,6 | 1,7 / 1,2 | 0,60 / 0,40 | 161 / 120 | 4/12 |
| Haas | +54 % | 92 / 60 | +32 ± 30 | 7,1 / 8,1 | 1,8 / 1,1 | 0,29 / 0,25 | 82 / 64 | 2/12 |
| **Ensemble** | **+33 %** | | | | | | | 9/36 |

Sur les graines 1 à 6 seulement, EX1 fait +19 % face à l'IA. Le joueur attentif fait +15 % face à EX1. Ces 15 % viennent de la stratégie d'avant-course et de la course. Ce supplément est irrégulier : Alpine +24 %, Haas +17 %, **Audy −7 %**. Chez Audy, le joueur attentif fait moins bien que l'ordinateur exempté dans 4 parties sur 6.

### 3.3 Valeur du conseil exact selon la fréquence des erreurs

| Erreurs du personnel | Exempté contre non exempté | Alpine | Audy | Haas | Parties où l'exempté fait moins |
|---|---|---|---|---|---|
| Normales (×1) | EX1 / IA0 | +22 % | +31 % | +54 % | 9/36 |
| ×0,5 | EX05 / IA05 | +21 % | +18 % | +15 % | 10/36 |
| ×0,25 | EX025 / IA025 | +4 % | −2 % | +4 % | 18/36 |

| Erreurs du personnel | Ensemble |
|---|---|
| ×1 | **+33 %** |
| ×0,5 | **+18 %** |
| ×0,25 | **+2 %** |

Le privilège du conseil exact suit la fréquence des erreurs. À ×0,25, il disparaît dans le bruit : l'exempté fait moins bien dans la moitié des parties.

### 3.4 Moins d'erreurs pour tout le monde

| Variante contre IA0 | Alpine | Audy | Haas | Ensemble |
|---|---|---|---|---|
| IA05 (erreurs ×0,5 pour tous) | +0 % | −11 % | +1 % | −2 % |
| SANS (aucune erreur) | +5 % | +13 % | −3 % | +5 % |

Réduire les erreurs pour tous ne change pas, en moyenne, la place de ces trois écuries face aux autres. C'est logique : les rivales en profitent autant. Ces chiffres ne disent rien de :
- l'écart entre la première et la dernière voiture ;
- la variété des vainqueurs ;
- les dynasties.

L'étude de la grille trop serrée (D-327) a montré que le hasard du développement fait une bonne part de l'écart actuel (1,67 %). Il faut s'attendre à ce que **moins d'erreurs resserre encore la grille**. La priorité du porteur est d'éviter les dynasties, et ce risque doit être mesuré avant toute décision.

### 3.5 Détail par graine (points sur 4 saisons : attentif / IA / exempté)

| Écurie | g1 | g2 | g3 | g4 | g5 | g6 |
|---|---|---|---|---|---|---|
| Alpine | 837 / 695 / 453 | 889 / 394 / 644 | 725 / 625 / 602 | 1118 / 933 / 1002 | 671 / 235 / 444 | 755 / 788 / 884 |
| Audy | 302 / 170 / 229 | 160 / 114 / 169 | 763 / 828 / 737 | 134 / 135 / 143 | 202 / 146 / 307 | 180 / 156 / 285 |
| Haas | 70 / 161 / 101 | 473 / 206 / 429 | 235 / 161 / 292 | 608 / 520 / 514 | 679 / 370 / 541 | 439 / 135 / 260 |

La dispersion est très forte. Pour une même écurie, les points varient du simple au triple d'une graine à l'autre. Les pourcentages des tableaux ci-dessus sont donc à prendre comme des ordres de grandeur.

## 4. Comparaison avec la mesure 1.78

| | 1.78 (10/12) | 1.99.3 (14/12) |
|---|---|---|
| Joueur attentif contre IA, ensemble | +52 % (18 graines) | +36 % (6 graines) |
| Alpine | +47 % | +36 % |
| Audy | +22 % | +12 % |
| Haas | +86 % | +61 % |
| Développement seul | +45 % (ATT_DEV, joueur simulé) | +33 % (EX1, laboratoire, 12 graines) |

Les deux mesures n'ont pas été faites sur les mêmes graines ni avec le même code. La baisse est plausible, car le code a changé entre 1.78 et 1.99.3 (coût des projets, D-321, etc.). Mais avec 6 graines, elle n'est **pas démontrée**.

## 5. Ce que ça veut dire

- Une part de l'avantage est **légitime** : c'est le prix de la délégation, et c'est voulu par D-260 B. Un joueur qui s'occupe de son développement doit faire mieux qu'un personnel moyen.
- Mais l'écran Voiture le fait **à la place du joueur**, sans erreur et sans effort. Le joueur n'a ni à réfléchir ni à tester : il lui suffit de valider le conseil. L'avantage ne récompense donc pas une décision du joueur. Il récompense l'accès à une information exacte que même un personnel parfait n'a pas, puisque même ce personnel se trompe de concept sur 28 % des projets.
- Le reste de l'avantage (stratégie d'avant-course, course : environ +15 %) est faible et irrégulier. Il correspond à de vraies décisions du joueur.

## 6. Leviers possibles (rien n'est appliqué)

| Levier | Ce que ça change | Effet attendu sur l'avantage | Risques et coûts |
|---|---|---|---|
| **A. Le conseil de l'écran Voiture vient du personnel**, avec ses erreurs (même tirage que s'il décidait seul) | Le joueur qui valide le conseil fait comme la délégation. Il fait mieux seulement s'il choisit autrement à bon escient, par exemple en testant d'autres concepts ou en recrutant un meilleur directeur technique | De +33 % vers environ 0 pour le développement. Il resterait environ +15 % (course) | Changement d'interface et de moteur, à concevoir (fiche). Le joueur doit pouvoir comprendre pourquoi le conseil était faux : l'erreur est déjà racontée pour l'écurie déléguée (D-260 B). Aucune information parfaite ne doit rester visible ailleurs, sinon le conseil se contourne |
| **B. Réduire les erreurs pour tous** (`IA_ERREURS.intensite` 1 → 0,5) | Un seul réglage | +33 % → +18 % (mesuré) | Probablement une grille encore plus serrée, et moins de raisons pour une écurie de stagner. À mesurer sur 30 graines × 10 saisons avant toute décision (D-076). Contraire à la priorité « éviter les dynasties » si l'écart baisse |
| **C. Faire dépendre les erreurs de la compétence** (`facteurUniforme` 0,7 → plus bas) | Un personnel excellent ne se trompe presque plus ; un personnel faible, toujours autant | Le joueur qui recrute bien rattrape l'avantage du conseil exact : moins d'écart entre attentif et délégué chez les bonnes écuries, le même chez les petites | Non mesuré. Change l'équilibre entre grandes et petites écuries : les petites, souvent moins compétentes, resteraient pénalisées |
| **D. Niveaux de difficulté** (D-264, en veille) | Le joueur choisit si l'écran le conseille exactement ou non | Au choix du joueur | Ajoute un réglage à maintenir. Ne règle pas le fond |
| **E. Ne rien changer** | L'avantage est assumé comme le prix de la délégation | Reste à environ +36 % | Le jeu est plus facile qu'il n'y paraît pour un joueur qui suit l'écran |

**Ma recommandation : A.** C'est le seul levier qui corrige la cause, à savoir une information parfaite donnée gratuitement. Il ne touche pas aux rivales, donc ni à l'écart de la grille ni aux dynasties. Il préserve l'intérêt de bien recruter et de réfléchir. B est simple, mais il agit sur toute la grille, à l'inverse de la priorité actuelle.

## 7. Questions au porteur

1. Quel avantage du joueur attentif est acceptable ? Par exemple +10 à +20 %, ou aucun plafond.
2. Quel levier faut-il étudier (A, B, C, D ou E) ?
3. Avec A : le joueur doit-il pouvoir faire mieux que son personnel, et comment ? Par des essais, par l'avis d'un second ingénieur, ou seulement en recrutant mieux.

## 8. Limites

- Seulement 6 graines pour le joueur attentif, et 12 pour le laboratoire. La dispersion d'une graine à l'autre est très forte.
- Trois écuries seulement, sur 4 saisons.
- Le joueur simulé suit toujours le conseil. Un vrai joueur se trompe, ou essaie autre chose.
- La décomposition entre développement (+19 % sur les graines 1 à 6) et course (+15 %) n'est qu'approchée. Les deux parts ne s'additionnent pas exactement.
- Les indicateurs de grille (écart, vainqueurs, dynasties) n'ont pas été mesurés pour les variantes B et C.

## Fichiers

- `donnees/resultats.md` : tous les tableaux produits par `outils/analyse.py`.
- `donnees/labo/` : 7 variantes × 3 écuries × 12 graines.
- `donnees/att/` : joueur attentif, 3 écuries × 6 graines.
- `outils/taches.txt`, `outils/une.sh` : les 39 tâches lancées ; `outils/analyse.py` : l'analyse (`python3 -I analyse.py <dossier>`).
