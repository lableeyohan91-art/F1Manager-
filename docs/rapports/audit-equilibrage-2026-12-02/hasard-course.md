# Le hasard en course est-il trop élevé ? (v1.32, 02/12/2026, indicatif)

Mesure : 8 parties × 5 saisons = 800 Grands Prix (`tools/mesure-hasard.mts`). Repères réels : statistiques historiques de la F1
(RacingNews365 : victoires par place de départ ; Autosport : taux de conversion des poles par saison).

| Indicateur | Jeu (v1.32) | Vraie F1 | Verdict |
|---|---|---|---|
| La pole gagne | 46 % | ≈ 43 % toutes époques ; 38 % (2019) à 70 % (2025) | **conforme** |
| Vainqueur parti du top 3 | 84 % | ≈ 78 % toutes époques | conforme (un peu moins de surprises que le réel) |
| Vainqueur parti au-delà de la 5e place | 5 % | ≈ 10 % (estimation, toutes époques) | un peu moins de surprises que le réel |
| Abandons par départ | 8,2 % | ≈ 8 à 10 % (ère moderne) | conforme |
| Voitures de sécurité / VSC par course | 0,54 / 0,52 (69 % des courses en ont au moins une) | calées sur l'historique réel par circuit (données du jeu) | conforme |
| Courses sous la pluie | 7 % | ≈ 10 % | un peu moins que le réel |
| Corrélation grille ↔ arrivée | 0,78 | — | course lisible |
| **La meilleure voiture du circuit fait la pole** | **26 %** | nettement plus (souvent 60 % et plus) | **voilà d'où vient l'ouverture** |
| La meilleure voiture du circuit gagne | 27 % | idem | idem |

## Conclusion

- **Le hasard pendant la course est réaliste**, et même un peu plus sage que la vraie F1 : la pole gagne autant qu'en réalité,
  les vainqueurs partent du top 3 un peu plus souvent qu'en réalité, abandons et neutralisations sont aux taux réels.
- **L'ouverture du jeu vient d'avant la course** : les voitures sont très proches (0,9 à 1 % d'écart sur toute la grille, contre
  1,5 à 4 % visés) et les qualifications sont très ouvertes (la meilleure voiture du circuit ne fait la pole qu'une fois sur quatre ;
  un tiers des poles reviennent à une voiture classée 4e ou moins).
- Si l'on veut un jeu un peu moins ouvert un jour, le bon levier n'est donc **pas** le hasard de course (il est juste), mais
  l'écart entre les voitures ou l'aléa des qualifications.
