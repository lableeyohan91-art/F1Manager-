# D-282 : une défense bien lue repousse l'attaquant (piste B) — rapport

06/12/2026, Claude Code. Porteur : « b », puis « on passe à la suite ». Mesures **indicatives** (D-120). Même banc que D-281
(`tools/banc-joueur-duel.mts`, 6 graines × 10 courses, joueurs « attaque seule » et « défense seule »). Référence : la 1.56.

## Ce qui a été essayé

Quand la réponse du défenseur bat le plan de l'attaquant et que celui-ci ne passe pas, l'attaquant est repoussé :
- il perd du temps (`perteContreS`) ;
- et/ou son duel avance vers le décrochage (`toursContre`).

## Résultats (Alpine ; écart de place contre « le pilote décide », négatif = places gagnées)

| Réglage | Lit partout | Attaque seule | Défense seule | Données |
| --- | --- | --- | --- | --- |
| 1.56 (rien) | −0,42 (± 0,10) | −0,26 (± 0,06) | +0,09 (± 0,10) | `d281/donnees/joueur-duel-roles-alpine.md` |
| 0,3 s + 1 tour | −0,06 (± 0,08) | +0,10 (± 0,08) | −0,07 (± 0,08) | `joueur-duel-alpine-03s-1tour.md` |
| 0,1 s | −0,43 (± 0,12) | −0,38 (± 0,10) | +0,16 (± 0,08) | `joueur-duel-alpine-01s.md` |
| 1 tour seulement | −0,27 (± 0,10) | −0,16 (± 0,05) | −0,07 (± 0,07) | `joueur-duel-alpine-1tour.md` |
| 0,6 s | −0,16 (± 0,20) | −0,33 (± 0,09) | −0,16 (± 0,17) | `joueur-duel-alpine-06s.md` |

Mercedes, réglage 0,3 s + 1 tour : rien de mesurable dans aucun rôle (`joueur-duel-mercedes-03s-1tour.md`).

## Lecture

- **Aucun réglage ne donne à la défense un gain net.** Selon le réglage, la défense seule va de +0,16 à −0,16 place, toujours dans le
  bruit (± 0,07 à 0,17). **L'objectif « défense > 0,2 place sauvée par course » reste non atteint.**
- **Défavorable :** les réglages forts (0,3 s et plus) **détruisent le gain de l'attaque**, de −0,42 à −0,06 ou −0,16 place. Un
  attaquant repoussé a moins de tours pour passer, y compris le joueur qui lit bien.
- **La vraie cause n'est pas la récompense, mais la prédiction.** Le défenseur qui lit ne devine le plan de l'attaquant que dans 43 %
  des tours, contre 33 % pour le pilote seul (`d281/donnees/defense-alpine.md`). Une plus grosse récompense multiplie un écart de
  dix points seulement, et ajoute du hasard.

## Décision prise

- **Le code est retiré** : le jeu reste comme en 1.56. Rien n'est publié.
- La piste B est **à rediscuter** avec le porteur (D-282).
