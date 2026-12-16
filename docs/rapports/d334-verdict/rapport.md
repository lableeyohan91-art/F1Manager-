# D-334 — Verdict en piste : banc de 16 graines (15/12/2026)

Mesure **indicative** (D-120). Code mesuré : 1.99.11 (verdict dès les essais libres, retour à l'ancienne version proposé par le directeur technique, automatique si délégué).

## 1. Conditions

- Écuries suivies : Audy, Alpine, Haas. Modes : `ia` (l'écurie suivie jouée par l'IA) et `toujours` (l'écurie suivie lance toujours l'option ambitieuse). Graines 1 à 16, 10 saisons par partie.
- Référence : les parties du rapport D-330 (`amb/res` pour les graines 1 à 8, `amb/var/REF` pour les graines 9 à 16), conservées. **Reproductibilité vérifiée** : deux parties de référence relancées avec le code figé donnent exactement les mêmes chiffres.
- Variantes, mêmes graines, mêmes mécaniques par ailleurs :
  - **V03** : verdict en piste, échec à −0,3 (réglage livré en 1.99.11) ;
  - **V0** : verdict en piste, échec à 0 (contrôle : le recul compte-t-il ?).
- 192 parties de variante, aucune partie vide ni en échec.

## 2. Résultat principal : objectif non atteint

Objectif : avantage de « toujours ambitieux » sur l'IA **≤ +10 %**.

| Variante | Audy | Alpine | Haas | Ensemble | Parties où « toujours » fait moins que l'IA |
|---|---|---|---|---|---|
| Référence | +43 % | +39 % | +70 % | **+49 %** | 7/48 |
| V03 (livré) | +49 % | +44 % | +107 % | **+61 %** | 9/48 |
| V0 | +64 % | +61 % | +113 % | **+75 %** | 3/48 |

**L'objectif n'est pas atteint, et l'écart se creuse** (+49 % → +61 %). Le verdict en piste, tel que réglé, va dans le mauvais sens.

## 3. Effet sur chaque mode (variante / référence, mêmes graines)

| Variante | Mode | Audy | Alpine | Haas | Ensemble |
|---|---|---|---|---|---|
| V03 | ia | +1 % | −5 % | −18 % | **−7 %** |
| V03 | toujours | +5 % | −2 % | −0 % | **+1 %** |
| V0 | ia | +2 % | −4 % | −17 % | −6 % |
| V0 | toujours | +16 % | +11 % | +4 % | +10 % |

L'écart ne grandit pas parce que « toujours » gagne plus, mais parce que **l'IA perd** (−7 %, −18 % pour Haas).

## 4. Tous les indicateurs suivis

| Variante | Mode | Points/saison | Rang moyen | Indice voiture final | Part ambitieuse | Paris réussis | Pièces au-delà de la cible |
|---|---|---|---|---|---|---|---|
| Référence | ia | 129 | 6,9 | 27,63 | 16 % | 58 % | 6 % |
| Référence | toujours | 192 | 5,6 | 29,62 | 100 % | 57 % | 24 % |
| V03 | ia | 120 | 7,2 | 25,55 | 9 % | 59 % | 3 % |
| V03 | toujours | 194 | 5,6 | 27,00 | 100 % | 56 % | 24 % |
| V0 | ia | 121 | 7,2 | 26,22 | 12 % | 56 % | 4 % |
| V0 | toujours | 212 | 5,3 | 27,29 | 100 % | 56 % | 24 % |

Verdicts (moyenne par partie, écurie suivie) :

| Variante | Mode | Paris réussis | Paris ratés | Dont ancienne version remontée |
|---|---|---|---|---|
| V03 | ia | 2,7 | 2,3 | 79 % |
| V03 | toujours | 20,5 | 16,6 | 72 % |
| V0 | ia | 3,5 | 3,3 | 62 % |
| V0 | toujours | 21,4 | 16,8 | 62 % |

Indicateurs défavorables :
- l'IA lance **presque deux fois moins** d'ambitieuses (16 % → 9 %) ;
- l'indice voiture final baisse pour tout le monde (−2,1 pour l'IA, −2,6 pour « toujours ») : tout le plateau parie moins, donc progresse moins ;
- Haas joué par l'IA perd 18 % de ses points.

## 5. Pourquoi (diagnostic)

1. **L'échec coûte trop peu en pratique.** Le verdict tombe aux essais libres ; dans 72 à 79 % des échecs, l'ancienne version est remontée avant les qualifications. La pièce ratée ne court presque jamais un Grand Prix. Le −0,3 ne pèse donc presque rien sur les résultats. C'est le risque annoncé dans la fiche (§ 8) quand le verdict a été avancé aux essais libres.
2. **Mais l'IA croit que l'échec coûte cher.** Sa décision de lancer une ambitieuse repose sur l'espérance du pari, qui compte maintenant l'échec à −0,3. L'espérance baisse, l'IA parie moins. Or la réalité mesurée montre que le pari reste aussi rentable qu'avant (« toujours » : +1 %). **L'IA est devenue prudente à tort** : elle sous-estime un pari qui est en fait sans risque.
3. Le contrôle V0 le confirme : sans recul (échec à 0), « toujours » gagne +10 % parce que le reste du plateau, dont l'IA, parie moins.

En clair : on a rendu l'échec effrayant sur le papier, mais pas coûteux sur la piste. Seule l'IA a eu peur.

## 6. Conflit avec D-317 (remise en cause partielle, à trancher)

Avec l'échec à −0,3, l'espérance calculée de l'ambitieuse dans un règlement neuf, pour un responsable moyen, tombe à 1,79 fois une normale (au lieu de plus de 2), ce qui contredit D-317. Mais ce chiffre est celui de la formule, pas celui de la piste : en pratique, « toujours » garde ses points. Le conflit vient du même défaut que le § 5.2 : la formule ne correspond plus au jeu réel.

## 7. Pistes (aucune n'est codée)

- **A. Faire vraiment coûter l'échec** : le verdict tombe **à la fin du Grand Prix** (recommandation d'origine de la fiche), ou l'ancienne version ne peut pas être remontée avant le Grand Prix suivant. La pièce ratée court alors au moins un Grand Prix. C'est une **remise en cause** de votre réponse « dès les essais libres » (§ 8 de la fiche).
- **B. Corriger le calcul de l'IA** : qu'elle estime l'échec comme ce qu'il est réellement (retour à l'ancienne version, perte de la fabrication), pas comme un −0,3 couru. Ce n'est pas un bonus caché : elle évaluerait juste correctement. Seule, cette piste ramène l'IA à son niveau d'avant, mais ne réduit pas l'avantage de « toujours » sous +49 %.
- **C. A + B ensemble** : l'échec coûte vraiment, et l'IA le calcule juste. C'est la seule combinaison qui peut viser +10 %. À mesurer.
- **D. Revenir en arrière** (`pari.verdict = 0`) en attendant : on retrouve la référence (+49 %).

Recommandation : **C**, mesurée par un nouveau banc de 16 graines avant toute campagne 30 × 10. La campagne 30 × 10 prévue n'a pas de sens tant que le banc va dans le mauvais sens.

## 8. Fichiers

- Résultats bruts : bac à sable de la session (`b334/V03`, `b334/V0`, référence assemblée `b334/REFC`), non versionnés.
- Outil : `tools/banc-ambitieuse-projets.mts` (champ `verdicts`).

---

# Second banc (16/12/2026) : verdict à la fin du Grand Prix (D-334 bis)

Même protocole, mêmes graines (1 à 16), même référence. Code non publié (copie figée de la révision D-334 bis). 192 parties, aucune vide.

- **C** (choix du porteur) : verdict à la fin du premier Grand Prix + calcul de l'IA corrigé (déception comptée 0 pour décider).
- **A** (contrôle) : verdict à la fin du Grand Prix seul (déception comptée −0,3 pour décider, comme en 1.99.11).

## Résultat : objectif non atteint

| Variante | Audy | Alpine | Haas | Ensemble | Parties où « toujours » fait moins que l'IA |
|---|---|---|---|---|---|
| Référence | +43 % | +39 % | +70 % | **+49 %** | 7/48 |
| 1.99.11 (essais libres) | +49 % | +44 % | +107 % | **+61 %** | 9/48 |
| **C** | +36 % | +37 % | +78 % | **+46 %** | 7/48 |
| A | +21 % | +54 % | +87 % | **+49 %** | 5/48 |

Objectif : +10 % au plus. **Non atteint** : C fait +46 %. Selon la règle D-334 ter, fixée avant le résultat, **on enlève l'évolution ambitieuse**.

## Effet sur chaque mode (variante / référence, mêmes graines)

| Variante | Mode | Audy | Alpine | Haas | Ensemble |
|---|---|---|---|---|---|
| C | ia | +18 % | +4 % | −17 % | +3 % |
| C | toujours | +12 % | +3 % | −13 % | +1 % |
| A | ia | +33 % | +0 % | −5 % | +10 % |
| A | toujours | +12 % | +11 % | +5 % | +9 % |

## Tous les indicateurs suivis

| Variante | Mode | Points/saison | Rang moyen | Indice voiture final | Part ambitieuse | Paris réussis | Pièces au-delà de la cible |
|---|---|---|---|---|---|---|---|
| Référence | ia | 129 | 6,9 | 27,63 | 16 % | 58 % | 6 % |
| Référence | toujours | 192 | 5,6 | 29,62 | 100 % | 57 % | 24 % |
| C | ia | 132 | 6,8 | 26,64 | 12 % | 58 % | 5 % |
| C | toujours | 194 | 5,7 | 26,89 | 100 % | 56 % | 26 % |
| A | ia | 141 | 6,8 | 25,60 | 9 % | 60 % | 3 % |
| A | toujours | 210 | 5,2 | 26,90 | 100 % | 57 % | 25 % |

| Variante | Mode | Paris réussis / partie | Paris ratés / partie | Dont ancienne version remontée |
|---|---|---|---|---|
| C | ia | 4,0 | 3,0 | 75 % |
| C | toujours | 20,5 | 15,6 | 72 % |
| A | ia | 3,4 | 2,2 | 76 % |
| A | toujours | 20,1 | 16,6 | 72 % |

## Lecture

- La correction de l'IA fonctionne : avec C, l'IA n'est plus pénalisée (+3 % contre −7 % en 1.99.11) et parie davantage qu'avec A (12 % contre 9 %).
- Faire courir un Grand Prix à la pièce ratée ne suffit pas : « toujours ambitieux » ne perd presque rien (+1 % avec C). Une course avec une pièce moins bonne pèse peu face au gain d'une réussite (gain × 2 à 3,5, environ 57 % de réussite).
- Indicateurs défavorables : l'indice de voiture final baisse pour tout le monde (−1 à −3 points) ; Haas recule dans les deux modes avec C (−13 % et −17 %).
- **Bruit de mesure important** : à 16 graines, une écurie peut varier de ±20 à 30 % sans cause claire (Audy jouée par l'IA : +33 % avec A, alors qu'elle parie moins). Les écarts par écurie sont donc indicatifs. La conclusion d'ensemble (+46 % contre un objectif de +10 %) est, elle, très au-delà de ce bruit.

## Conséquence

Règle D-334 ter : retrait de l'évolution ambitieuse, en remise en cause de D-261, D-273 et D-317. Retrait proposé au porteur, en attente de son accord. Rien n'est publié : le jeu en ligne reste en 1.99.11.
