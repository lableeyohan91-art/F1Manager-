# Fiche — Batterie et carburant : un vrai effet en course (04/12/2026)

Statut : **VALIDÉE** (D-267). Code à venir. Aucun code avant validation.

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

### 3.2 Mode dépassement automatique, comme le DRS (porteur, 04/12, D-267)

**Rappel honnête** : dans le règlement réel de 2026, le DRS (l'aileron arrière qui s'ouvre) disparaît. Il est remplacé par l'**aéro active**
(toutes les voitures, dans toutes les lignes droites, déjà prise en compte dans les profils de circuits) et par le **mode dépassement**
(un supplément d'énergie électrique à moins d'une seconde de la voiture de devant). Le mode dépassement joue donc le rôle du DRS dans
notre jeu inspiré de 2026. Le porteur veut qu'il soit **automatique, comme le DRS**.

- **Déclenchement automatique** : une voiture à **moins d'une seconde** de celle de devant (mesuré au passage de la ligne, comme le DRS)
  a le mode dépassement pour le tour suivant. Aucun bouton.
- **Effet** : **+15 points de chance de dépasser** sur ce tour. Il remplace le bonus d'aspiration actuel (+10 points, déjà automatique
  à moins d'une seconde), qui ne pesait pas assez.
- **Coût** : il puise dans la batterie (une unité de plus). **Batterie vide = mode dépassement réduit de moitié.** C'est ce qui donne un
  sens aux choix de batterie : dépenser trop tôt prive du mode dépassement au moment utile.
- **Train de DRS** : si la voiture attaquée est elle-même à moins d'une seconde de la voiture de devant, elle a aussi le mode
  dépassement, et son bonus **annule** celui de l'attaquant pour sa défense. Résultat attendu, comme en vrai : une file de voitures
  à moins d'une seconde les unes des autres, où personne ne double, jusqu'à ce que la tête de la file s'échappe. Dès que la voiture de
  devant perd le mode (elle sort de la seconde), elle redevient vulnérable.
- **Mêmes règles pour l'IA et le joueur** : c'est la piste qui décide, pas le muret.

### 3.3 Ce que voit le joueur

- La jauge de batterie, avec le nombre de tours de dépense restants (« 3 tours de dépense »).
- Un petit témoin « mode dépassement » sur la voiture qui en profite, et l'indication « train » quand plusieurs voitures se suivent à
  moins d'une seconde.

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

- Coefficients : `CONSIGNES.batterie`, `CONSIGNES.carburant` et un nouveau bloc `MODE_DEPASSEMENT` (seuil en secondes, bonus de dépassement, coût en unités, part conservée batterie vide, effet train), remplaçant `PISTE.bonusAspiration` dans `src/engine/balance/course.ts`. Tous nommés, commentés, avec leur unité.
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

1. ~~Ordre de grandeur~~ : **accepté** (porteur, 04/12 : « on gagne une moyenne par tour, au final c'est pas mal »).
2. ~~Mode dépassement~~ : **oui, automatique comme le DRS, avec l'effet train** (§3.2).
3. ~~Panne sèche~~ : **pas de panne** (porteur, 04/12). Une voiture qui a trop poussé lève le pied, comme aujourd'hui. Dès que le calcul
   de carburant devient négatif (l'essence restante ne suffit plus pour finir au rythme actuel), l'ingénieur prévient : « On devrait
   faire attention à l'essence. » C'est une information, pas un ordre (D-262).

## 8. D-304 (10/12) : « Récupération légère » gratuite quand la batterie est pleine

Constat du lot 5 (`docs/rapports/campagne-p13/lot-5/rapport.md`, §3) : en « Récupération légère », le pilote levait le pied à chaque
tour (+0,25 % du tour), **même batterie pleine**, alors qu'il n'y avait rien à recharger. Piège caché pour le joueur.

Règle nouvelle (moteur de course, `partUtileRecuperation`) : le coût de rythme d'un mode de récupération (légère ou forte) est
multiplié par la **part utile** de la recharge en plus :

- part utile = (place libre dans la batterie − recharge normale du tour) ÷ (recharge en plus du mode), bornée entre 0 et 1 ;
- batterie pleine (ou presque, la recharge normale suffit) : **0**, aucun coût ;
- batterie basse : **1**, coût entier, comme avant.

Aucun coefficient nouveau. Même règle pour l'IA et le joueur. À l'écran (consignes de course, onglet Batterie, et carte du pilote en
direct) : « Batterie pleine ». Mesure avant/après : rapport D-304.
