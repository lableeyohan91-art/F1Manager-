# Yas Marinna : comparaison de stratégies d'arrêt — note

06/12/2026, Claude Code, à la demande du porteur après le GP réel d'Abou Dabi (McLaren 1-2 avec un arrêt unique décalé). Mesure
**indicative** (D-120), sans changement du jeu. Outil : `tools/yas-marina-strategies.mts`. Le circuit n'est pas au calendrier 2026
(rotation) : dans ce banc seulement, la dernière manche est déplacée à Yas Marinna (55 tours). La même course est rejouée avec la même
stratégie imposée aux deux pilotes de l'écurie, par la commande du joueur. Les autres écuries gardent leur stratège. 60 graines.
Données : `donnees/mclaren-60.md`, `donnees/alpine-60.md`.

## Place moyenne de l'écurie

| Stratégie | McLaren | Alpine |
| --- | --- | --- |
| Stratège de l'équipe | 4,88 | 12,70 |
| 1 arrêt tôt (tendre puis dur) | 5,13 | 14,24 |
| 1 arrêt classique (moyen puis dur) | **4,78** | 12,99 |
| 1 arrêt décalé (dur long puis moyen) | 4,87 | 13,80 |
| 2 arrêts (tendre, moyen, tendre) | 5,66 | 15,89 |

## Selon la course (McLaren)

| Stratégie | Sec, sans neutralisation (19) | Sec, avec voiture de sécurité ou VSC (34) | Pluie (7) |
| --- | --- | --- | --- |
| Stratège de l'équipe | 5,11 | 4,97 | **3,86** |
| 1 arrêt classique | 4,18 | **4,41** | 8,21 |
| 1 arrêt décalé | **4,13** | 4,59 | 8,21 |
| 2 arrêts | 5,24 | 5,32 | 8,43 |

## Lecture

- **Comme dans la réalité, un seul arrêt gagne à Yas Marinna.** Deux arrêts coûtent environ une place et dix secondes.
- **L'arrêt décalé est le meilleur sur une course sèche et calme** (4,13), à égalité avec l'arrêt classique. Avec une voiture de
  sécurité ou une VSC, il perd un peu (4,59 contre 4,41). La stratégie imposée ne « l'attend » pas : le jeu n'a pas, dans la
  stratégie de départ, de consigne « rester dehors et s'arrêter à la prochaine neutralisation ». C'est ce que McLaren a fait en vrai.
- **Point défavorable : le stratège de McLaren prévoit le plus souvent deux arrêts** (tendre, tendre, moyen : 48 pilotes sur 120 ;
  tendre, moyen, tendre : 35). Sur une course sèche et calme, il perd **environ une place** sur un arrêt unique (5,11 contre 4,13).
  Le stratège d'Alpine choisit, lui, un seul arrêt (dur puis moyen, ou moyen puis dur). La cause n'est pas encore cherchée.
- Sous la pluie, une stratégie sèche imposée ne vaut rien (place 8 environ) : le changement de pneus pour la pluie se donne en course.
- **Une course sur deux (34 sur 60) a une voiture de sécurité ou une VSC.** C'est peut-être beaucoup pour Yas Marinna : à vérifier.
- Échantillons petits par catégorie (19 courses sèches et calmes) : les écarts de moins d'une demi-place sont dans le bruit.

## Pourquoi le stratège de McLaren choisit deux arrêts (06/12, porteur : « oui go »)

**Ce n'est pas la philosophie offensive de l'écurie.** Sans elle (`STRAT_parArretOffensif=0`, `STRAT_tendreDepartOffensif=0`), il
choisit toujours deux arrêts et la place ne change pas (`donnees/` non conservé, 4,92 contre 5,11 dans le bruit).

**C'est son calcul.** Le stratège compare les stratégies par l'usure des pneus et le temps passé aux stands, seulement. À Yas
Marinna, le temps perdu dans la voie des stands est court dans nos données (12 s + 6 s d'entrée et de sortie). Pour les voitures de
tête, qui ont usé des tendres en qualification mais en gardent de neufs, **deux arrêts paraissent moins chers d'environ 2 s**
(Norris : 100,5 s contre 102,3 s pour moyen puis dur). En course, ils coûtent environ une place. **Le calcul ne compte pas la place
perdue en piste** : on ressort derrière des voitures plus lentes, et à Yas Marinna on double mal. La seule correction existante
(`STRATEGIES_VARIEES.parArretDepassementDur`, 3 s par arrêt de plus) ne joue que sur les circuits où l'on double très difficilement
(facilité < 0,3), ce qui exclut Yas Marinna (0,55).

**Sur tout le calendrier** (McLaren, 30 graines par circuit, courses sèches et sans neutralisation ; `donnees/calendrier-synthese.md`) :

| Circuit | Stratège | Meilleur arrêt unique imposé | Écart (place) | Plans à 2 arrêts ou plus |
| --- | --- | --- | --- | --- |
| Albert Park | 9,25 | 5,75 | **+3,50** | 60 % |
| Singapour | 4,80 | 3,30 | **+1,50** | 32 % |
| Spielberg | 6,25 | 5,19 | **+1,06** | 40 % |
| Yas Marinna | 3,80 | 3,00 | **+0,80** | 83 % |
| Mexico | 4,25 | 3,58 | +0,67 | 42 % |
| Spa | 6,29 | 5,79 | +0,50 | 60 % |
| Montréal, Madrid, Monaco, Hungaroring, Silverstone, Monza, Miami | — | — | entre −0,12 et +0,17 | 13 à 48 % |
| Las Vegas, Lusail, Suzuka, Shanghai, Jeddah, Interlagos | — | — | entre −0,27 et −0,50 | 12 à 88 % |
| Sakhir | 4,41 | 5,23 | −0,82 | 95 % |
| Bakou | 4,60 | 5,70 | −1,10 | 5 % |

(Un écart positif : le stratège fait moins bien qu'un arrêt unique imposé.)

**Lecture**

- Le défaut existe ailleurs : sur les circuits où l'on double mal, le stratège choisit trop souvent deux arrêts. Albert Park,
  Singapour, Spielberg et Yas Marinna sont les plus touchés. Là où les pneus s'usent beaucoup (Sakhir, Lusail), ses deux arrêts sont
  justes.
- **Prudence** : chaque ligne repose sur environ 10 à 20 courses sèches et calmes, et le « meilleur des trois arrêts uniques » est
  choisi après coup, ce qui l'avantage. Les écarts de moins d'une place sont dans le bruit ; ceux d'Albert Park et de Singapour sont
  nets.
- Le défaut touche toutes les écuries (même règle) et le joueur qui laisse faire son stratège. Il ne touche pas le joueur qui choisit
  sa stratégie.

**Correction proposée** (appliquée le 07/12 avec 8 s : D-283, `docs/rapports/d283/rapport.md`) : le stratège ajoute à chaque arrêt de plus un **coût de place perdue**,
qui grandit quand on double difficilement (par exemple 8 s × (1 − facilité du circuit) : 0,8 s à Monza, 3,6 s à Yas Marinna, 6,6 s à
Albert Park, 7,4 s à Monaco). Il remplacerait la correction à seuil actuelle. Le coefficient serait calé au banc, puis vérifié par la
campagne d'équilibre (D-076).
