# Rapport — Sorties de piste sous la pluie (D-265), radar et averses (D-267) — 04/12/2026

Mesures **indicatives** (D-120). Comparaisons sur les mêmes graines, avant (version 1.44) et après (version 1.45).
Outils : `tools/mesurer-meteo.mts` (météo tirée, 20 Grands Prix × 300 graines) et `tools/campagne-pluie.mts` (scénarios de pluie
imposés, 4 graines × 20 Grands Prix, Haas jouée selon trois façons de réagir, les autres écuries gérées par l'IA).

## 1. Ce qui a changé

| Changement | Décision | Avant | Après |
|---|---|---|---|
| Sortie de piste avec un pneu inadapté | D-265 | Aucun risque : des slicks sous la pluie ne coûtaient que du temps | Slicks au-dessus de 0,15 d'humidité, intermédiaires au-dessus de 0,65 : risque par tour ; 1 sortie sur 4 = abandon |
| Muret de l'IA | D-265 | Ne voyait que la perte de temps | Ajoute la perte moyenne due au risque de sortie (un abandon compte comme 30 tours perdus) |
| Radar | D-267 | Erreur tirée de nouveau à chaque tour | Erreur de chaque tour visé fixée pour la course, qui se réduit en s'approchant |
| Seconde averse | D-267 | Éclaircie de 3 à 10 tours, averse de 4 à 12 tours | Éclaircie de 8 à 20 tours, averse de 8 à 20 tours |
| Interface | D-265, D-267 | — | Message de sortie de piste avec sa cause ; ingénieur : risque de sortie faible, élevé ou très élevé ; retour en ×1 quand il devient élevé ; « On devrait faire attention à l'essence » |

## 2. Météo tirée (20 Grands Prix × 300 graines, calendrier et climat réels)

| Indicateur | Avant | Radar seul | Après (radar + averses) |
|---|---|---|---|
| Courses avec de la pluie | 11,5 % | 11,5 % | 11,5 % |
| Courses pluvieuses avec deux averses | 14,6 % | 14,6 % | **10,6 %** |
| Éclaircies de moins de 8 tours entre deux averses | 71 % | 71 % | **0 %** |
| Revirements sec ↔ mouillé par course pluvieuse | 0,86 | 0,86 | 0,84 |
| Changements du mot affiché (sèche, humide…) par course pluvieuse | 2,34 | 2,34 | 2,32 |
| Courses à 4 revirements ou plus | 1 tous les 37 saisons | idem | **1 tous les 300 saisons** |
| Radar : changement de la prévision d'un même tour, d'un tour à l'autre | 0,163 | **0,023** | 0,023 |
| Radar : volte-face (prévision à 3 tours qui passe le seuil mouillé et revient) par course pluvieuse | 4,36 | **1,37** | 1,35 |
| Radar : erreur moyenne à 1 / 3 / 6 tours | 0,058 / 0,100 / 0,164 | 0,060 / 0,110 / 0,178 | idem |

**Défavorable** : le radar est un peu moins précis en moyenne (+0,01 à 3 tours, +0,014 à 6 tours). Ses erreurs durent plus longtemps :
il ne change plus d'avis à chaque tour, mais il peut se tromper plusieurs tours de suite. C'est voulu (radar cohérent), mais un radar
qui se trompe plus longtemps pèse un peu plus sur les décisions.

**Constat honnête** : la météo du jeu ne fabrique jamais « 10 averses » dans une course (au plus deux averses). Le ressenti du testeur
venait surtout du radar instable et des éclaircies trop courtes, qui sont corrigés.

## 3. Scénarios de pluie imposés (avant → après)

Places moyennes de Haas (2 voitures). « Anticipation » : pneus pluie 2 tours avant l'arrivée de la pluie. « Pneus gardés » : slicks
gardés pendant l'averse, puis changement après 5 tours si la pluie dure.

### Intensité 0,6 (piste mouillée)

| Scénario | Abandons par course | Sorties de piste par course | Voitures de sécurité par course | Arrêts par course (plateau) | Haas, réaction auto | Haas, anticipation | Haas, pneus gardés |
|---|---|---|---|---|---|---|---|
| sec permanent | 1,90 → 1,90 | 0,00 → 0,00 | 0,57 → 0,57 | 30,2 → 30,3 | 14,3 → 14,3 | — → — | — → — |
| averse courte (30 → 38 %) | 1,94 → 1,95 | 0,00 → 0,04 | 0,59 → 0,60 | 48,3 → 47,8 | 14,4 → 14,5 | 17,8 → 17,9 | 14,1 → 14,3 |
| averse prolongée (30 → 60 %) | 2,01 → 2,02 | 0,00 → 0,04 | 0,62 → 0,64 | 57,4 → 57,0 | 14,2 → 14,4 | 17,6 → 17,5 | 18,6 → 18,7 |
| pluie jusqu’à la fin (dès 60 %) | 2,00 → 2,04 | 0,00 → 0,05 | 0,61 → 0,64 | 43,7 → 43,0 | 13,9 → 14,2 | 15,5 → 15,2 | 17,6 → 17,7 |
| séchage (départ sous la pluie, sec à 40 %) | 2,41 → 2,41 | 0,00 → 0,00 | 0,81 → 0,81 | 35,6 → 35,3 | 14,3 → 14,4 | 18,2 → 18,2 | 16,4 → 16,3 |

### Intensité 0,8 (forte pluie, intensité par défaut)

| Scénario | Abandons par course | Sorties de piste par course | Voitures de sécurité par course | Arrêts par course (plateau) | Haas, réaction auto | Haas, anticipation | Haas, pneus gardés |
|---|---|---|---|---|---|---|---|
| sec permanent | 1,90 → 1,90 | 0,00 → 0,00 | 0,57 → 0,57 | 30,2 → 30,3 | 14,3 → 14,3 | — → — | — → — |
| averse courte (30 → 38 %) | 1,95 → 1,98 | 0,00 → 0,06 | 0,59 → 0,60 | 49,4 → 51,1 | 14,3 → 14,2 | 17,1 → 16,4 | 16,5 → 16,3 |
| averse prolongée (30 → 60 %) | 2,06 → 2,09 | 0,00 → 0,10 | 0,66 → 0,68 | 58,9 → 86,7 | 14,0 → 14,1 | 13,7 → 9,2 | 17,5 → 16,5 |
| pluie jusqu’à la fin (dès 60 %) | 2,01 → 2,05 | 0,00 → 0,11 | 0,62 → 0,65 | 43,9 → 63,1 | 14,0 → 14,1 | 10,2 → 7,6 | 17,0 → 17,2 |
| séchage (départ sous la pluie, sec à 40 %) | 2,41 → 2,41 | 0,00 → 0,00 | 0,81 → 0,81 | 45,6 → 45,5 | 14,2 → 14,2 | 17,4 → 17,4 | 14,0 → 13,8 |

### Intensité 1 (déluge)

| Scénario | Abandons par course | Sorties de piste par course | Voitures de sécurité par course | Arrêts par course (plateau) | Haas, réaction auto | Haas, anticipation | Haas, pneus gardés |
|---|---|---|---|---|---|---|---|
| sec permanent | 1,90 → 1,90 | 0,00 → 0,00 | 0,57 → 0,57 | 30,2 → 30,3 | 14,3 → 14,3 | — → — | — → — |
| averse courte (30 → 38 %) | 2,00 → 2,06 | 0,00 → 0,29 | 0,62 → 0,66 | 79,3 → 83,6 | 13,5 → 13,7 | 10,5 → 9,5 | 18,0 → 17,4 |
| averse prolongée (30 → 60 %) | 2,08 → 2,14 | 0,00 → 0,31 | 0,66 → 0,70 | 84,2 → 83,7 | 13,7 → 13,9 | 9,0 → 9,1 | 17,4 → 17,3 |
| pluie jusqu’à la fin (dès 60 %) | 2,04 → 2,12 | 0,00 → 0,29 | 0,64 → 0,69 | 61,2 → 60,5 | 13,8 → 13,7 | 7,8 → 7,4 | 18,7 → 18,6 |
| séchage (départ sous la pluie, sec à 40 %) | 2,41 → 2,41 | 0,00 → 0,00 | 0,81 → 0,81 | 49,3 → 49,4 | 14,2 → 14,2 | 16,3 → 16,1 | 12,5 → 12,3 |

Objectifs de la fiche D-265 :

| Objectif | Résultat |
|---|---|
| Abandons par course pluvieuse : hausse de 0,5 au plus | **Atteint** : +0,01 à +0,08 |
| Voitures de sécurité : hausse modérée | +0,01 à +0,05 par course |
| Courses sèches : aucun changement | **Atteint** (abandons, voitures de sécurité et place de Haas identiques ; 30,2 → 30,3 arrêts, dû aux mondes qui divergent après les Grands Prix pluvieux réels joués entre deux mesures) |
| « Rester en slicks » sur piste mouillée moins bon que changer dans 80 % des cas | Vérifié en laboratoire (test : 1,7 sortie par voiture et près d'un abandon sur deux en gardant les slicks 25 tours sous une forte pluie, contre 0,04 sortie avec le muret) ; **non mesuré** sur le banc complet |

**Défavorable, à l'intensité 0,8 (forte pluie)** : l'IA fait beaucoup plus d'arrêts (59 → 87 sous l'averse prolongée, 44 → 63 sous la
pluie jusqu'à la fin), et Haas qui anticipe en profite (13,7e → 9,2e ; 10,2e → 7,6e).
Cause, vérifiée : 0,8 est pile la limite où le muret hésitait déjà entre intermédiaires et pneus pluie. Le petit risque des
intermédiaires sur piste détrempée le fait passer aux pneus pluie un peu plus tôt (0,78 au lieu de 0,80), puis revenir aux
intermédiaires quand la piste sèche : un ou deux arrêts de plus. Contrôles :
- avec un abandon compté comme 10 tours ou 3 tours (au lieu de 30), l'effet reste le même (86 arrêts) : il ne vient pas du coût choisi ;
- avec l'ancien radar, l'effet reste le même : il ne vient pas du radar ;
- aux intensités 0,6 et 1, avant et après sont presque identiques. **À l'intensité 1, l'excès d'arrêts existait déjà avant** (79 à 84
  arrêts, et Haas qui anticipe finit 7,8e à 10,5e).

Le vrai défaut est donc **ancien** : quand il change de pneus pour la pluie, le muret de l'IA ne compte pas le coût de l'arrêt face au
temps que les conditions vont durer. Il change dès que le pneu monté perd plus de 1,5 % par tour, même si la pluie ne dure plus que
quelques tours. Le joueur qui anticipe en profite fortement. **À traiter dans une prochaine étape** (muret qui compte la durée prévue
des conditions, avec le radar), après accord du porteur.

## 4. Conclusion

- Les sorties de piste fonctionnent comme prévu, sans hausse sensible des abandons ni des voitures de sécurité pour l'IA.
- Le radar ne change plus d'avis à chaque tour, et les éclaircies trop courtes ont disparu.
- Un défaut ancien du muret de l'IA sous forte pluie apparaît plus clairement. Il est signalé, pas corrigé.
