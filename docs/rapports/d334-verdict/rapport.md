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
