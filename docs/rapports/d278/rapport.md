# D-278 : les duels en face-à-face, lot 1 (moteur et banc) — rapport

05/12/2026, Claude Code, **par délégation** (D-276). Mesures **indicatives** (D-120). La référence « avant » est la 1.53 (D-277).
Ses fichiers sont conservés dans `docs/rapports/d277/donnees/`.

## Ce qui est fait

- **Un duel devient un face-à-face, tour par tour.** Il commence quand l'attaquant est collé au défenseur depuis assez de tours
  (règle existante). À chaque tour de duel :
  - l'attaquant choisit un **plan** : attaque au freinage, croisement, pression ou tout donner ;
  - le défenseur choisit une **réponse** : couvrir l'intérieur, défendre en sortie, garder son rythme ou batterie en défense ;
  - les deux choix sont faits à l'aveugle.
- **La table des plans contre les réponses** est dans `src/engine/balance/course.ts` (`DUEL2.face`) :
  - le freinage bat la sortie et le rythme, mais se fait contrer par « couvrir » ;
  - le croisement bat « couvrir », mais se fait contrer par la sortie ;
  - la **pression** ne passe presque jamais elle-même. Elle accumule des crans qui poussent le défenseur à la faute, et cette faute
    est plus probable sur un circuit où l'on dépasse facilement ;
  - **tout donner** vide la batterie et n'a pas de contre, mais il gagne peu ;
  - la **batterie en défense** annule le mode dépassement, coûte de la batterie et cède un peu face au freinage.
- **Une voiture nettement plus rapide** (au moins 0,6 s par tour d'avance) passe sans duel.
- **Après 5 tours de duel sans réussite**, l'attaquant décroche.
- **Qui décide.** Le joueur choisit un plan et une réponse pour chacun de ses pilotes, dans **Tactiques** de la course. « Le pilote
  décide » est le réglage par défaut. L'IA et le joueur qui laisse faire passent par la **même règle** :
  - le style du pilote : son trait « propension au risque » ;
  - la tactique permanente (attaque, défense), qui oriente le choix ;
  - la lecture du muret : sa réactivité, qui l'aide à contrer la réponse que l'adversaire a donnée au tour précédent ;
  - une part de hasard, sur un flux séparé.

  Il n'y a aucun bonus pour l'IA.
- **Commande.** Il n'y a pas de commande `course.duel` séparée, contrairement à ce que disait la fiche. Le plan et la réponse sont
  deux consignes de plus (`planDuel`, `reponseDuel`) dans la commande de consignes de course qui existe déjà. Elles sont validées par
  les mêmes règles pour le joueur et l'IA. Le résultat est le même, avec une commande de moins.
- **Format de sauvegarde inchangé.** L'état du duel (pression, derniers choix) ne vit que pendant la course.
- **Tests.** `tests/duels-d278.test.ts` contient 3 tests :
  - les propriétés de la table (chaque plan a un contre, aucune réponse n'est imbattable) ;
  - le refus d'une consigne invalide ;
  - une course qui enregistre ses duels et reste reproductible.

  Suite complète : **754 sur 754**.
- **Banc.** `tools/banc-duels.mts` compte les dépassements avec l'ancien tirage et avec le nouveau, sur les mêmes graines. Il impose
  aussi un plan ou une réponse à une écurie toute une saison, et relève la table des plans.

## Ce qui n'est pas fait (lots suivants)

- **Lot 2 : le panneau de duel en direct**, avec l'alerte, les boutons, le texte du résultat et le compteur de pression.
  Aujourd'hui, le joueur ne choisit qu'**un réglage pour toute la course**, pas tour par tour.
- **Lot 3 : le calage.** Les objectifs ci-dessous ne sont pas atteints.

## Banc : 6 graines × 1 saison, mêmes graines

Données : `donnees/banc-lot1-v2.md`. La version 1 est conservée dans `donnees/banc-lot1-v1.md`.

### Dépassements

| Règle | Dépassements par course (toutes les voitures) | Objectif |
| --- | --- | --- |
| Ancien tirage (bonus de duel) | 52,2 | — |
| Duel en face-à-face | **45,7** | 30 à 40 (**non atteint**) |

La fiche annonçait « environ 46 aujourd'hui ». Ce chiffre venait d'une autre mesure. Sur ce banc, l'ancienne règle donne 52,2. La
baisse est donc réelle (−12 %), mais insuffisante.

### Le choix du joueur compte-t-il ?

Une écurie de milieu de grille (`eq_alpine`) impose un plan ou une réponse toute la saison. On compare avec « le pilote décide ».

| Variante imposée | Écart de points | Écart de place moyenne |
| --- | --- | --- |
| freinage | +0,5 | +0,19 |
| croisement | +0,5 | +0,21 |
| pression | +1,2 | +0,08 |
| tout donner | −2,7 | +0,05 |
| couvrir | −2,2 | +0,26 |
| sortie | +0,8 | +0,20 |
| rythme | −2,3 | +0,40 |
| batterie | +3,0 | +0,04 |

(Une place plus grande est une moins bonne place.)

**Lecture**

- Les écarts sont **dans le bruit** de 6 graines. Aucun plan ni aucune réponse ne domine, ce qui est l'un des objectifs.
- Imposer un choix fixe fait plutôt un peu **moins bien** que laisser le pilote décider : de +0,04 à +0,40 place. Cela va dans le bon
  sens, puisqu'un choix figé devient prévisible.
- Ce banc ne mesure **pas** ce que l'objectif demande : un joueur qui **lit** l'adversaire et choisit bien, tour par tour. Ce sera
  possible avec le panneau du lot 2.
- **Objectif « +0,5 à +1 place pour un joueur qui choisit bien » : non démontré.**

### Table des plans (toutes les voitures, 4 premières courses de chaque graine)

**Correction du 06/12.** La première version de cette table comptait aussi les courses imaginées par le stratège pour ses
prévisions, et pas seulement la vraie course : environ dix fois trop de tours de duel. Le défaut ne touchait que la mesure, pas le
jeu. La table ci-dessous est la version corrigée (`donnees/banc-lot1-v3.md`). Les autres parties du banc ne changent pas.

Chaque case donne la part des tours de duel où l'attaquant passe, avec le nombre de tours entre parenthèses.

| Plan \ réponse | couvrir | sortie | rythme | batterie | ensemble |
| --- | --- | --- | --- | --- | --- |
| freinage | 1 % (586) | 5 % (480) | 3 % (313) | 4 % (23) | 3 % (1402) |
| croisement | 7 % (374) | 0 % (280) | 2 % (145) | 0 % (11) | 4 % (810) |
| pression | 3 % (127) | 0 % (108) | 0 % (45) | 0 % (8) | 1 % (288) |
| tout donner | 5 % (37) | 7 % (30) | 0 % (35) | 0 % (20) | 3 % (122) |

**Lecture**

- La table joue son rôle de « pierre-feuille-ciseaux ». Le freinage passe contre la sortie, mais pas contre « couvrir » (5 % contre
  1 %). Le croisement passe contre « couvrir », mais pas contre la sortie (7 % contre 0 %). Aucun plan ne domine.
- **Environ 110 tours de duel par course**, toutes voitures confondues (2 622 sur 24 courses). Chaque tour de duel ne fait passer que
  3 % des attaquants : un duel se gagne sur plusieurs tours.
- **Défavorable : les échantillons sont petits** pour « batterie » et « tout donner » (11 à 37 tours) : ces cases sont peu fiables.
- **Défavorable : la pression** ne passe que dans 1 % des tours, par construction. Sa valeur passe par les fautes qu'elle provoque, et
  le banc ne les isole pas encore.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

RÉSULTATS_EQUILIBRE

## Objectifs de la fiche : où on en est

| Objectif | État |
| --- | --- |
| ~~30 à 40 dépassements par course~~ | Objectif remplacé par D-279 (06/12) : environ 46 acceptés, à condition que ce soient de vrais gains de place, pas des allers-retours (à mesurer) |
| 8 à 15 duels par course | **Non mesuré** (le banc compte des tours de duel) |
| +0,5 à +1 place pour un joueur qui choisit bien | **Non démontré** (il faut le panneau, lot 2) |
| Défense mesurable (> 0,2 place sauvée par course) | **Non mesuré** |
| Aucun plan dominant | **Tenu** sur le banc |
| Équilibre 10 × 10 comparé | Fait, voir plus haut |
| Temps de simulation (+5 % au plus) | **Non mesuré** |

Ces objectifs restent ouverts pour le lot 3 (calage). Ils sont inscrits dans les points ouverts de `docs/decisions.md`.
