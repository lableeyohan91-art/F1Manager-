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
