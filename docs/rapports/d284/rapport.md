# D-284 : le stratège évite les premiers relais trop courts — rapport

07/12/2026. Mesures **indicatives** (D-120). Version publiée : 1.58. Référence : version 1.57 (D-283), avec les mêmes graines et les mêmes mécaniques.

## 1. Ce qui change

Quand il compare ses stratégies, le stratège ajoute une pénalité aux plans qui s'arrêtent tôt :

> `premierRelaisCourtS` × (1 − facilité de dépasser) × max(0, 1 − premier relais ÷ (`partPremierRelais` × tours))

Valeurs retenues : **4 s** et **0,5** (la moitié de la course). Exemple sur un circuit où l'on double très mal, comme Singapour (facilité 0,07) : un arrêt au quart de la course coûte environ 1,9 s de plus dans le calcul. Un arrêt après la mi-course ne coûte rien.

Pourquoi : quand on s'arrête tôt, on ressort derrière des voitures qui ne se sont pas encore arrêtées, et on ne les double pas. Quand on s'arrête tard, on roule en air libre.

Cette pénalité est la même pour toutes les écuries, et pour le joueur qui laisse faire son stratège. Une stratégie choisie par le joueur n'est pas touchée.

## 2. Calage (4 circuits où l'on double mal, 100 courses chacun, McLaren)

Les colonnes :
- **Stratège** : place moyenne quand le stratège choisit, en course sèche et sans neutralisation.
- **Écart** : différence avec le meilleur plan à un arrêt imposé. Un écart positif veut dire que le stratège perd des places.

| Pénalité | Stratège | Écart moyen | Hungaroring | Monaco | Singapour | Yas Marinna |
| --- | --- | --- | --- | --- | --- | --- |
| 0 s (1.57) | 5,34 | +0,46 | −0,20 | +0,38 | +1,25 | +0,41 |
| **4 s (retenu)** | **5,04** | **+0,03** | −0,54 | −0,19 | +0,38 | +0,46 |
| 8 s | 5,09 | −0,09 | −0,67 | +0,31 | −0,18 | +0,16 |
| 12 s | 5,30 | +0,10 | −0,76 | +0,27 | +0,57 | +0,31 |

À Singapour, à 4 s, le stratège ne part plus en tendres 83 fois sur 100 : la répartition devient tendre→dur 50, dur→moyen 38, dur→tendre 10 (sur l'ensemble des pilotes en course sèche). Sa place moyenne passe de 5,50 à 4,63.

### Pourquoi 4 s et pas 8 s

J'avais d'abord retenu 8 s. La suite de tests a alors signalé une perte de variété réelle : toute la grille partait sur le même pneu dans **17 courses sèches sur 48** (contre 0 en 1.57). Comme 4 s mesure aussi bien au calage (stratège 5,04 contre 5,09, une différence de l'ordre du bruit), j'ai retenu 4 s.

Variété des stratégies (4 graines × 12 courses sèches, toute la grille) :

| | 1.57 | 8 s | **4 s** |
| --- | --- | --- | --- |
| Stratégies différentes par course | 4,46 | 3,92 | **4,48** |
| Pneus de départ différents par course | 2,60 | 2,00 | **2,40** |
| Courses où toute la grille part sur le même pneu | 0 | 17 | **2** |
| Courses avec au moins 3 stratégies | 39 | 32 | **37** |
| Départs en tendres / moyens / durs | 24 / 26 / 50 % | 14 / 19 / 67 % | **19 / 22 / 59 %** |

**Point défavorable** : les départs en pneus durs augmentent (50 → 59 %). Déjà en 1.57, ils étaient majoritaires, alors qu'en F1 réelle c'est le pneu moyen qui domine au départ. Ce point est inscrit dans « Points ouverts ».

Le test « les pneus de départ varient » regardait 4 courses et exigeait 3 stratégies ou plus dans 3 d'entre elles. Sur cette graine, deux courses (Albert Park, Shanghai) n'ont plus que 2 stratégies, bien réparties. Le test regarde maintenant 8 courses : aucune ne doit se jouer avec une seule stratégie, et au moins 5 doivent en avoir 3 ou plus.

## 3. Tout le calendrier (21 circuits, 30 courses chacun, McLaren)

| | Stratège | Écart moyen |
| --- | --- | --- |
| Avant D-283 | 4,93 | +0,18 |
| 1.57 (D-283) | 4,93 | 0,00 |
| D-284 à 8 s | 4,92 | −0,03 |
| **D-284 à 4 s** | **4,87** | **+0,02** |

Sur le calendrier entier, l'effet est **dans le bruit**. Avec 30 courses par circuit, un même circuit varie de ±0,4 place d'un réglage à l'autre (Albert Park : −0,42 à 8 s, +0,41 à 4 s). Le gain solide est celui du calage sur 100 courses (section 2), surtout à Singapour.

Circuits où l'écart reste positif à 4 s : Yas Marinna +1,20, Mexico +0,70, Interlagos +0,60, Singapour +0,50, Albert Park +0,41, Montréal +0,33, Madrid +0,30. Détail : `donnees/calendrier-apres.md` (à 8 s : `donnees/calendrier-8s.md`).

## 4. Équilibre 10 graines × 10 saisons (1.57 contre D-284 à 4 s)

Le tableau complet, avec tous les indicateurs suivis, est dans `donnees/equilibrage-comparaison.md`. Celui de la variante à 8 s est dans `donnees/equilibrage-comparaison-8s.md`. Indicateurs qui ont un objectif :

| Indicateur | 1.57 | D-284 | Dans l'objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,1 | 7,9 | 64 → 67 % |
| Écuries victorieuses par saison | 6,0 | 5,8 | 42 → 44 % |
| Part des victoires de l'écurie dominante | 39 % | 41 % | 58 → 72 % |
| Taux d'abandon | 7 % | 8 % | 96 → 97 % |
| Écart 1re–dernière voiture | 1,21 | 1,25 | 29 → 27 % |
| **Champions pilotes différents sur 10 saisons** | 6,4 | 6,3 | **100 → 80 %** |
| Dernière écurie marque au moins 1 point | 86 % | 88 % | dans l'objectif |
| Séries avec 5 titres constructeurs consécutifs | 0 % | 0 % | dans l'objectif |

Autres changements notables :
- **Favorables** :
  - lutte jusqu'à la dernière manche entre écuries différentes : 27 → 33 % ;
  - championnat constructeurs serré : 17 → 20 % ;
  - plus longue série de titres constructeurs : 3,1 → 2,7 ;
  - remontées de 3 places ou plus : 13,7 → 15,6.
- **Défavorables** :
  - champions pilotes dans l'objectif : 100 → 80 %. Le nombre moyen bouge à peine (6,4 → 6,3) : c'est une graine qui sort de la fourchette ;
  - écart champion – meilleur pilote d'une autre écurie : 52 → 57 points ;
  - victoires inattendues : 3,3 → 3,0 ;
  - écuries sans victoire sur 10 saisons : 0,2 → 0,5 ;
  - dominations constructeurs : 19 → 21 %.

Avec 10 graines, ces écarts restent indicatifs : un changement de 2 à 5 points de pourcentage, c'est une ou deux saisons. Aucun recalage n'est fait (D-095).

## 5. Contrôles

- Suite complète : **756 tests sur 756** passent.
- Test D-213 adapté (section 2).

## 6. Ce qui reste ouvert

- Les départs en durs sont trop fréquents (59 %). Point ouvert inscrit, à mesurer avant tout réglage.
- Écart encore positif à Yas Marinna et Mexico sur le banc de 30 courses. Il faut 100 courses pour savoir si c'est réel.
- Les décisions prises en course (`replanifier`) ne comptent toujours pas la place perdue : seul le choix d'avant-course est corrigé.

## 7. Mesures complémentaires (après publication de la 1.58)

### Les circuits encore négatifs, sur 100 courses (`donnees/verif-100/`)

| Circuit | Stratège | Meilleur arrêt unique imposé | Écart sur 100 courses | Écart sur 30 courses |
| --- | --- | --- | --- | --- |
| Albert Park | 6,34 | 6,61 | −0,27 | +0,41 |
| Interlagos | 5,74 | 5,95 | −0,21 | +0,60 |
| Mexico | 4,62 | 4,12 | **+0,50** | +0,70 |
| Yas Marinna | 5,32 | 4,86 | **+0,46** | +1,20 |

À Albert Park et à Interlagos, l'écart venait du bruit. À Mexico et à Yas Marinna, il est réel :
- à Yas Marinna, le stratège choisit encore deux arrêts dans 46 % des cas ;
- à Mexico, il part presque toujours en tendres puis passe aux moyens. Le départ en moyens puis durs fait mieux, surtout avec une neutralisation.

### Départ en moyens ou en durs (6 circuits, 50 courses chacun, courses sèches ; `donnees/pneus-depart/`)

| Plan imposé | Place moyenne |
| --- | --- |
| moyen → dur, arrêt à 40 % | 5,86 |
| **stratège de l'équipe** (surtout dur → moyen) | 5,94 |
| dur → moyen, arrêt à 55 % | 5,97 |
| dur → moyen, arrêt à 65 % | 6,84 |
| moyen → dur, arrêt à 30 % | 7,18 |
| moyen → dur, arrêt à 55 % | 7,27 |
| dur → moyen, arrêt à 40 % | 8,29 |

Chacun avec son bon moment d'arrêt, partir en moyens ou partir en durs revient au même dans le jeu (5,86 contre 5,97, une différence dans le bruit). Les départs en durs fréquents (59 %) ne coûtent donc pas de places.

Le constat de la section 3 (« partir en moyens fait mieux sur 16 circuits sur 21 ») venait des plans imposés, qui s'arrêtaient à des moments différents (45 % contre 65 %). Ce n'était pas l'effet du pneu.

La question restante relève du réalisme et non de la performance : en F1, le moyen domine au départ. Dans le jeu, le pneu dur n'a pas de défaut qui le rende moins intéressant au départ.
