# Fiche — Batterie et carburant : un vrai effet en course (04/12/2026)

Statut : **proposition, à valider par le porteur** (D-266 point 2, conception À DISCUTER). Aucun code avant validation.

Demande du porteur (04/12) : « donner un vrai effet, oui » (batterie et carburant en course), après le bilan du testeur (Audy, v1.41,
3 saisons jouées).

## 1. Constat

| Mesure du testeur (240 GP joués) | Résultat |
|---|---|
| Batterie « Récupération légère » (444 ordres) et « Dépense » (221 ordres) | **0,00 place** en moyenne ; la moitié des « Dépense » ne change pas le temps d'un dixième |
| Carburant « Pousser » les 10 derniers tours | +0,6 s en moyenne, +0,03 place |
| Assistance batterie en duel (automatique, case cochée par défaut) | Le seul usage utile de la batterie |

Pourquoi, dans le moteur (`src/engine/balance/course.ts`) :

- **Batterie** : la réserve fait 4 unités. « Dépense » fait gagner 0,15 % du tour (≈ 0,13 s) par tour, pendant 2 à 3 tours seulement :
  ≈ 0,4 s en tout. « Récupération » coûte 0,14 % du tour par tour. Ces écarts sont noyés dans l'aléa d'un tour (≈ 0,3 s).
- **Carburant** : « Pousser » fait gagner 0,12 % du tour (≈ 0,1 s) pour 4 % de consommation en plus. Sur 10 tours, ≈ 1 s.
- La batterie ne compte vraiment que dans un duel, où l'assistance automatique la dépense déjà au bon moment.

## 2. Principe

Comme pour les consignes de conduite et de pneus (D-263) :

1. **Aucun réglage gardé toute la course ne doit gagner en moyenne.** Dépenser sans arrêt vide la batterie ; pousser sans arrêt oblige
   à économiser plus tard.
2. **Bien choisir le moment doit rapporter**, et assez pour se voir : de l'ordre d'une demi-seconde par tour pendant quelques tours.
3. **Mêmes règles pour l'IA** : son muret utilise les mêmes leviers, avec les erreurs liées à la compétence de son directeur sportif
   (D-260).

## 3. Batterie

### 3.1 Dépense et récupération plus marquées

| Mode | Aujourd'hui | Proposé |
|---|---|---|
| Dépense | −0,15 % du tour, ≈ 2 à 3 tours | **−0,5 % du tour (≈ 0,45 s)**, environ 3 tours de réserve pleine |
| Normal | 0 | 0 (recharge normale) |
| Récupération légère | +0,03 % | **+0,25 % du tour**, recharge deux fois plus vite |

Calage : un cycle « vider puis remplir » reste **à peu près neutre** en temps. L'intérêt est de choisir *où* on place les tours rapides :
- pour **attaquer** une voiture à portée ;
- pour **l'undercut** (tour de sortie des stands) ;
- pour **résister** dans les derniers tours ;
- et récupérer quand on est seul en piste.

### 3.2 Mode dépassement (inspiré du règlement 2026)

- Une voiture à **moins d'une seconde** de celle de devant peut activer le **mode dépassement**. Il lui donne un supplément d'énergie
  pendant un tour, au prix d'une unité de réserve en plus.
- Effet : **+15 points de chance de dépasser** sur ce tour, en plus de l'assistance automatique du duel.
- Il ne sert qu'en attaque, et seulement à portée. C'est un vrai moment de décision : l'utiliser maintenant, ou garder la batterie pour
  la fin de course.
- L'IA l'utilise selon les mêmes règles.

### 3.3 Ce que voit le joueur

- La jauge de batterie, avec le nombre de tours de dépense restants (« 3 tours de dépense »).
- Le bouton « Mode dépassement » n'apparaît que quand la voiture est à moins d'une seconde de celle de devant.

## 4. Carburant

| Mode | Aujourd'hui | Proposé |
|---|---|---|
| Pousser | −0,12 % du tour, consommation × 1,04 | **−0,4 % du tour (≈ 0,35 s)**, consommation × 1,10 |
| Normal | 0 | 0 |
| Économiser (lever le pied) | +0,1 %, × 0,97 | **+0,3 % du tour**, consommation × 0,92 |

- La marge de carburant au départ reste faible (1 %). Pousser **8 à 10 tours** oblige donc à économiser à peu près autant de tours
  ensuite.
- C'est la vraie décision : **quand pousser** (pour revenir sur une voiture, réussir l'undercut, attaquer en fin de course), et quand
  économiser pour le payer. Rouler en « Pousser » toute la course mène à une panne sèche ou à une fin de course très lente : ce choix
  ne doit jamais gagner.
- La **charge de carburant au départ** (déjà choisie avant la course) devient un vrai choix lié. Moins d'essence rend la voiture plus légère, mais oblige à
  économiser plus tôt.
- L'ingénieur informe : « carburant : 2 tours de marge » ou « il faut économiser 4 tours ». Il donne une information, pas un ordre
  (D-262).

## 5. Coefficients et attributs lus

- Coefficients : `CONSIGNES.batterie`, `CONSIGNES.carburant` et un nouveau bloc `MODE_DEPASSEMENT` (seuil en secondes, bonus de
  dépassement, coût en unités), dans `src/engine/balance/course.ts`. Tous nommés, commentés, avec leur unité.
- Attributs lus : réserve de la batterie, carburant consommé, écart avec la voiture de devant, point « énergie » du moteur (D-256, déjà
  lu par la recharge).
- Systèmes lecteurs : course sur la piste (temps au tour, dépassements), muret de l'IA (décisions), interface (jauges, bouton, ingénieur).
- **Pas de changement de format de sauvegarde** : ces états ne vivent que pendant une course.

## 6. Mesures de contrôle

Mêmes graines, avant et après, avec tous les indicateurs (D-076) :

| Indicateur | Objectif |
|---|---|
| Chaque mode gardé toute la course (banc complet, 4 écuries) | Ne gagne pas en moyenne |
| Joueur qui place la dépense et le mode dépassement aux bons moments (programme de test) | **+0,2 à +0,4 place par course** |
| Carburant poussé au bon moment (undercut, fin de course) | Gain visible (+0,1 à +0,2 place) |
| Pannes sèches | Rares chez l'IA (moins d'une course sur 50) |
| Hiérarchie sur 10 saisons | Dans les bornes actuelles |

**Risque** : si la batterie devient trop forte, la course se joue surtout sur elle et le reste (pneus, stratégie) compte moins. Le
calage visera un effet du même ordre que les consignes de pneus, pas plus.

## 7. Questions au porteur

1. **Ordre de grandeur** : environ 0,45 s par tour en dépense pendant 3 tours, et 0,35 s par tour en poussant le carburant. Ça te
   paraît juste ?
2. **Mode dépassement** (activable à moins d'une seconde de la voiture de devant, comme dans le règlement 2026) : on l'ajoute ?
   Ma recommandation : oui. C'est le « vrai moment » qui manque à la batterie, et il prépare le futur axe des tactiques de dépassement.
3. **Panne sèche** : si on a trop poussé, la voiture est-elle obligée de lever le pied (fin de course lente, comme aujourd'hui), ou
   peut-elle vraiment tomber en panne et abandonner ? Ma recommandation : lever le pied obligatoire. C'est moins brutal et plus
   lisible.
