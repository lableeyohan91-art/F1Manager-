# Recalage de l'usure des consignes de conduite et de pneus (D-263, point 1) — 04/12/2026

Objectif du porteur (04/12) : « 15 % c'est encore trop en fait. La stratégie conservatrice doit pas gagner, je pense, en nominal. »
Mesures **indicatives** (D-120). Rien n'est appliqué au jeu avant validation.

## 1. Réglages comparés

Seuls changent l'usure (et, pour k6, le rythme des consignes conservatrices). Les autres consignes restent identiques.

| Réglage | Conduite conservatrice | Conduite agressive | Pneus conservateurs | Pneus agressifs |
|---|---|---|---|---|
| Actuel (en jeu) | rythme +0,16 ; usure × 0,85 | −0,22 ; × 1,25 | +0,25 ; × 0,78 | −0,27 ; × 1,30 |
| k3 (nuit du 03/12) | +0,16 ; × 0,93 | −0,22 ; × 1,12 | +0,25 ; × 0,88 | −0,27 ; × 1,15 |
| k5 | +0,16 ; × 0,97 | −0,22 ; × 1,12 | +0,25 ; × 0,94 | −0,27 ; × 1,15 |
| **k6 (recommandé)** | **+0,22 ; × 0,95** | −0,22 ; × 1,12 | **+0,32 ; × 0,91** | −0,27 ; × 1,15 |

Rythme : % du temps au tour (positif = plus lent). Code mesuré : version 1.41 (correctif de la voiture de sécurité, muret dynamique).

## 2. Joueur qui délègue (course simulée), 30 saisons, mêmes graines

Écart de points par saison avec la consigne neutre (Alpine neutre : 32,5 pts ; Haas : 28,6 pts).

| Consigne | Alpine actuel | k3 | k5 | k6 | Haas actuel | k3 | k5 | k6 |
|---|---|---|---|---|---|---|---|---|
| Conduite conservatrice | +40 % | +13 % | −3 % | −3 % | +28 % | +8 % | −16 % | −4 % |
| Pneus conservateurs | +39 % | +15 % | 0 % | −5 % | +33 % | +5 % | −4 % | −14 % |
| Conduite + pneus conservateurs | +45 % | +17 % | −13 % | −8 % | +43 % | −2 % | −22 % | −21 % |
| Conduite agressive | −27 % | **+12 %** | **+12 %** | **+12 %** | −26 % | −14 % | −14 % | −14 % |
| Pneus agressifs | −28 % | +1 % | +1 % | +1 % | −27 % | −12 % | −12 % | −12 % |

Saisons où la consigne fait mieux que neutre (k6) : Alpine conduite conservatrice 13/30, pneus conservateurs 15/30 ; Haas 12/30 et 13/30.

## 3. Écuries menées par l'IA, 10 saisons, mêmes graines (k5 et k6)

| Consigne | Mercedes k5 | k6 | Alpine k5 | k6 | Haas k5 | k6 | Audy k5 | k6 |
|---|---|---|---|---|---|---|---|---|
| Conduite conservatrice | −4 % | −4 % | −16 % | −15 % | −10 % | −18 % | +3 % | −21 % |
| Pneus conservateurs | −7 % | −5 % | −31 % | −10 % | −9 % | −20 % | −10 % | −6 % |
| Conduite + pneus conservateurs | −10 % | −10 % | −14 % | −32 % | −22 % | −13 % | −7 % | −30 % |
| Conduite agressive | −1 % | −1 % | −11 % | −11 % | −11 % | −11 % | **+43 %** | **+43 %** |
| Pneus agressifs | −4 % | −4 % | −6 % | −6 % | −5 % | −5 % | **+18 %** | **+18 %** |

Points de référence (neutre) : Mercedes 444, Alpine 48,5, Haas 32,9, Audy 11,0 par saison.

## 4. Par circuit (joueur qui délègue, k6)

Circuits où la consigne fait gagner plus de 0,3 place en moyenne : conduite conservatrice **6** sur 20, pneus conservateurs **4**,
pneus agressifs **4**, conduite agressive 0 (k5 : 1, 4, 4 et 0). Détail : `donnees/par-circuit-sim-k6.md`.

## 5. Lecture

- **Objectif atteint avec k6** : la consigne conservatrice ne gagne plus en moyenne, ni pour le joueur qui délègue (−3 à −14 %), ni pour
  l'IA (−4 à −21 %). Elle reste utile sur 4 à 6 circuits sur 20 : le choix dépend du circuit.
- k5 atteint presque l'objectif mais laisse Audy +3 % et Alpine 0 % en conduite et en pneus conservateurs.

## 6. Points défavorables et limites

- **Conduite agressive** : +12 % pour Alpine en course simulée (15 saisons meilleures sur 30, soit une sur deux) et **+43 % pour Audy en
  mode IA** (7 saisons sur 10 ; pneus agressifs +18 %). Les valeurs agressives sont celles de k3, pas encore retouchées. Audy ne marque
  que 11 points par saison : +43 % représente environ 5 points, et le bruit est fort. À surveiller ; si on veut aussi que l'agressif ne
  gagne pas en moyenne, il faut un essai de plus (usure agressive un peu plus forte).
- **Combinaisons conservatrices** (conduite + pneus) : −8 à −32 %. Ménager tout en même temps devient nettement perdant.
- **Comparaison incomplète en mode IA** : l'actuel et k3 avaient été mesurés en mode IA avant la version 1.41 (muret dynamique). Leurs
  chiffres ne sont pas comparables à ceux-ci et ne sont pas reportés. La course simulée, elle, a la même référence neutre (comparable).
- Audy : peu de points, mesures bruitées.

## 7. Proposition

Appliquer **k6** : conduite conservatrice (rythme +0,22, usure × 0,95), conduite agressive (usure × 1,12), pneus conservateurs (rythme
+0,32, usure × 0,91), pneus agressifs (usure × 1,15). Ensuite : tests complets, version 1.42.

## 8. Second essai : usure des consignes agressives (k6 appliqué en 1.42 pour le reste)

Porteur, 04/12 : l'agressive sert à attaquer quelques tours (dépasser), en consommant beaucoup de pneus. Gardée toute la course, elle ne
doit donc pas gagner en moyenne.

| Réglage | Conduite agressive (usure) | Pneus agressifs (usure) |
|---|---|---|
| k6 (en jeu, 1.42) | × 1,12 | × 1,15 |
| **k7 (recommandé)** | **× 1,17** | **× 1,20** |
| k8 | × 1,22 | × 1,25 |

Écart de points par saison avec la consigne neutre, consigne gardée toute la course :

| Consigne | Alpine simulé k6 / k7 / k8 | Haas simulé k6 / k7 / k8 | Alpine IA k6 / k7 / k8 | Haas IA | Mercedes IA | Audy IA |
|---|---|---|---|---|---|---|
| Conduite agressive | +12 / −10 / −24 % | −14 / −24 / −28 % | −11 / −27 / −13 % | −11 / −23 / −26 % | −1 / −6 / −7 % | **+43 / +30 / +20 %** |
| Pneus agressifs | +1 / −11 / −21 % | −12 / −27 / −23 % | −6 / −14 / −20 % | −5 / −12 / −11 % | −4 / −6 / −9 % | +18 / −18 / −55 % |

Circuits (simulé) où l'agressive fait gagner plus de 0,3 place : k7 conduite 1, pneus 2 ; k8 conduite 0, pneus 1 (k6 : 0 et 4).
Les consignes conservatrices et neutres ne bougent pas (mêmes valeurs que k6).

**Lecture** : k7 suffit pour que l'agressive perde partout en moyenne, sauf Audy. k8 punit trop (−20 à −55 %) sans régler Audy.
**Défavorable** : Audy (11 points par saison) gagne encore en conduite agressive toute la course (+30 % avec k7, 7 saisons sur 10).
Explication probable : partie en fond de grille, elle profite du bonus de dépassement de la conduite agressive et n'a presque rien à
perdre. C'est un comportement plausible (une petite écurie qui prend des risques), mais il reste à surveiller.

## 9. Mesure de contrôle de k7 après la correction des projections (04/12, D-267)

Les mesures k5 à k8 ont été faites avant la correction du bug des projections (version 1.44 : une projection usait pour de vrai les
trains de pneus de la course). Le porteur a demandé de les refaire. Mêmes graines, mêmes écuries, même outil, version 1.44 (k7 + correction).
Tableaux complets : `donnees/sim-k7-controle.md` et `donnees/ia-k7-controle.md`.

Écart de points par saison avec la consigne neutre, consigne gardée toute la course (avant la correction → après) :

| Consigne | Alpine simulé | Haas simulé | Alpine IA | Haas IA | Mercedes IA | Audy IA |
|---|---|---|---|---|---|---|
| Conduite conservatrice | −3 → **−0 %** | −4 → **+1 %** | −15 → −16 % | −18 → −8 % | −4 → −2 % | −21 → +1 % |
| Pneus conservateurs | −5 → −3 % | −14 → −10 % | −10 → −17 % | −20 → −10 % | −5 → −4 % | −6 → **+10 %** |
| Conduite agressive | −10 → −10 % | −24 → −20 % | −27 → −27 % | −23 → −5 % | −6 → −1 % | +30 → **+14 %** |
| Pneus agressifs | −11 → −13 % | −27 → −20 % | −14 → −18 % | −12 → −10 % | −6 → −2 % | −18 → +5 % |
| Les deux agressives | −17 → −18 % | −23 → −29 % | −25 → −27 % | −19 → −9 % | −6 → −2 % | +22 → +10 % |

**Lecture** : k7 tient. Aucune consigne gardée toute la course ne gagne nettement, sauf chez Audy.
**Défavorable** :
- La conduite conservatrice revient à égalité avec le neutre en course simulée (Alpine −0 %, Haas +1 %), au lieu de perdre un peu. Elle
  ne gagne pas, conformément à l'objectif du porteur, mais elle ne coûte plus rien.
- Audy (10 à 12 points par saison) gagne encore avec plusieurs consignes en mode IA (+14 % en conduite agressive, +10 % en pneus
  conservateurs). Cela représente 1 à 2 points par saison, sur 10 saisons : c'est dans le bruit de la mesure, mais à surveiller.
- Les écarts des équipes IA se sont resserrés (Haas : −20 % → −5 à −10 %) : la correction rend l'IA un peu meilleure dans les cas que
  la projection faussait.

Conclusion : **pas de recalage**. Mesure indicative (D-120).
