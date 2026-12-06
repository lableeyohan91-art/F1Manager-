# D-281 : calage des duels (lot 3) — bien choisir fait gagner des places — rapport

06/12/2026, Claude Code. Porteur : « passe à la suite », « ok continue ». Mesures **indicatives** (D-120). La référence « avant » est la
1.55, avec les coefficients du lot 1.

## La question

Avec le panneau de duel (D-280), un joueur qui lit l'adversaire et le contre gagne-t-il des places ? L'objectif de la fiche D-278 est
de **+0,5 à +1 place par course**.

## L'outil : un joueur simulé

`tools/banc-joueur-duel.mts` rejoue les mêmes courses trois fois pour la même écurie (Alpine, milieu de grille) :

- **« pilote »** : aucun choix, le pilote décide. C'est la référence.
- **« lecteur »** : à chaque tour de duel, il regarde ce que l'adversaire a joué au tour d'avant et choisit ce qui le contre. Il passe
  par la vraie commande du panneau.
- **« hasard »** : un choix au hasard à chaque tour de duel.

La course est regardée tour par tour, comme un joueur devant l'écran. On compare la place moyenne des deux pilotes à l'arrivée sur
6 graines × 10 courses (60 courses), avec les mêmes graines pour les trois joueurs.

## Ce qui a été trouvé

| Réglage | Lecteur contre « pilote » | Hasard contre « pilote » | Données |
| --- | --- | --- | --- |
| Lot 1 (1.55) | −0,03 place (± 0,11) : **rien** | +0,21 | `joueur-duel-v1.md` |
| + habitude 0,6 | −0,01 (± 0,06) : rien | −0,16 | `joueur-duel-habitude-0.6.md` |
| + habitude 0,8 | +0,22 (± 0,13) : rien | +0,02 | `joueur-duel-habitude-0.8.md` |
| habitude 0,6 + contres ×2,5 | −0,28 (± 0,10) | +0,27 | `joueur-duel-B05-M03.md` |
| **habitude 0,6 + contres ×4 (retenu)** | **−0,42 (± 0,10)** | **+0,39** | `joueur-duel-B08-M04.md` |

(Une place négative est une place gagnée. « ± » : erreur type, course par course.)

**Pourquoi le lot 1 ne rapportait rien.** Deux causes cumulées :

1. **Les pilotes changeaient de choix à chaque tour, au hasard selon leur style.** Savoir ce qu'ils avaient fait au tour d'avant
   n'apprenait rien.
2. **Un bon contre ne pesait presque rien.** Il valait +0,2 point de probabilité, multiplié par la facilité du circuit, soit environ
   +6 % sur un circuit moyen. Un pilote ne fait qu'une quinzaine de tours de duel en attaque par course. Le pilote seul trouvait déjà
   le bon contre une fois sur deux, le joueur qui lit six fois sur dix. La différence se perdait dans le hasard de la course.

## Ce qui change

- **Habitude** (`DUEL2.habitude` = 0,6). Un pilote qui décide seul rejoue son dernier choix de duel 6 fois sur 10. Les autres fois, il
  choisit comme avant : style, tactique, lecture du muret. La règle est la même pour tous. Le pilote du joueur laissé seul a aussi ses
  habitudes, et le muret de l'IA peut les lire.
- **Contres plus forts** (`DUEL2.bonusGagnant` 0,2 → 0,8 ; `DUEL2.malusPerdant` 0,2 → 0,4). Le bon contre double environ les chances
  de passer, et le mauvais choix les écrase.
- Aucun bonus pour l'IA. Le joueur gagne parce qu'il **regarde et choisit à chaque tour**, ce que l'IA ne fait qu'en partie (lecture du
  muret, selon la réactivité du stratège).

## Résultat

- **Un joueur qui lit l'adversaire gagne 0,42 place par course** (± 0,10). C'est un peu sous l'objectif de 0,5 à 1 : **objectif
  presque atteint, pas atteint**.
- **Un joueur qui clique au hasard perd 0,39 place.** Entre bien jouer et mal jouer, il y a environ 0,8 place par course. Le choix
  compte maintenant dans les deux sens.
- **Laisser le pilote décider reste un choix sûr**, entre les deux.

## Effets de bord

### Dépassements et allers-retours (6 graines × 8 premières courses, mêmes courses)

| Règle | Dépassements en piste par course | Part reprise dans les 2 tours |
| --- | --- | --- |
| Ancien tirage | 28,0 | 3 % |
| Duel, 1.55 | 27,0 | 6 % |
| Duel, D-281 | **32,1** (+19 %) | 5 % |

Il y a plus de dépassements, puisqu'un bon contre passe plus souvent. Le porteur accepte qu'il y en ait davantage, à condition que ce
soient de vrais gains de place (D-279) : 95 % tiennent.

### Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Tous les indicateurs sont dans `donnees/equilibrage-comparaison.md`. La référence « avant » est la 1.55 (lot 1), conservée dans
`docs/rapports/d278/donnees/equilibrage-apres.md`.

| Indicateur | Avant (1.55) | Après (D-281) | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,2 | 8,1 | 3–8 (saisons dans l'objectif : 58 % → 65 %) |
| Écuries victorieuses par saison | 6,0 | 6,0 | 2–5 (**non atteint**, ancien) |
| Écart 1re–dernière voiture (% du tour) | 1,18 | 1,25 | 1,5–4 (**non atteint**, ancien) |
| Champions pilotes différents sur 10 saisons | 6,3 | 6,0 | 3–7 (80 % → 80 %) |
| Plus longue série de titres constructeurs | 3,5 | 3,1 | — |
| Titre encore ouvert avant la dernière manche | 35 % | **43 %** | — (favorable) |
| Lutte jusqu'à la dernière manche entre écuries différentes | 33 % | **40 %** | — (favorable) |
| Championnat constructeurs serré (≤ 25 points) | 15 % | **25 %** | — (favorable) |
| Domination constructeurs (≥ 150 points) | 24 % | **17 %** | — (favorable) |
| Dominations (≥ 120 points sur une autre écurie) | 12 % | 11 % | — |
| Victoires inattendues par saison | 2,6 | 3,1 | — |
| Remontées de 3 places ou plus | 14,3 | **13,1** | — (défavorable) |
| Saisons où la dernière écurie marque un point | 89 % | **93 %** | 40–90 % (**sorti de l'objectif**, défavorable) |
| Taux d'abandon | 8 % | 7 % | 5–15 % |

**Lecture**

- Les écarts restent proches du bruit sur 10 graines, mais ils penchent cette fois **du côté favorable** : plus de titres ouverts
  avant la dernière manche (35 % → 43 %), plus de championnats constructeurs serrés (15 % → 25 %), moins de dominations constructeurs
  (24 % → 17 %).
- Cela compense en partie la hausse des dominations constatée au lot 1 : 7 % en 1.53, 12 % en 1.55, 11 % maintenant.
- **Défavorables** : un peu moins de remontées d'une saison à l'autre (14,3 → 13,1). La dernière écurie marque au moins un point dans
  93 % des saisons, au-dessus de l'objectif de 90 %. Ce n'est pas grave en soi, mais c'est signalé.
- Aucun autre recalage n'est fait (D-095).

## Ce qui reste

- **Le joueur simulé est un « bon lecteur » simple** : il contre toujours le dernier coup. Un joueur réel peut faire mieux, par exemple
  en variant pour ne pas devenir prévisible au muret de l'IA, ou moins bien.
- **Une seule écurie est mesurée (Alpine).** Une écurie de tête, qui défend plus souvent qu'elle n'attaque, n'est pas mesurée.
- **La défense seule n'est pas isolée.** Le lecteur attaque et défend à la fois.
- Le panneau dit maintenant « Il a joué … (il le refait souvent) », pour que le joueur comprenne pourquoi la lecture marche.
- Tests : suite complète **755 sur 755**.

## Mesure complémentaire : écurie de tête, attaque seule, défense seule (06/12)

Porteur : « go ». Même joueur simulé, mêmes 6 graines × 10 courses, avec deux joueurs de plus : **« attaque »**, qui lit
l'adversaire seulement quand il attaque, et **« défense »**, qui le lit seulement quand il défend. Dans l'autre rôle, le pilote décide.
Données : `donnees/joueur-duel-roles-alpine.md`, `donnees/joueur-duel-roles-mercedes.md`, `donnees/defense-alpine.md`.

| Joueur | Alpine (milieu de grille) | Mercedes (tête de grille) |
| --- | --- | --- |
| lit partout | −0,42 (± 0,10) | +0,04 (± 0,11) : rien |
| attaque seule | −0,26 (± 0,06) | −0,02 (± 0,04) : rien |
| défense seule | +0,09 (± 0,10) : rien | +0,08 (± 0,11) : rien |
| hasard | +0,39 (± 0,13) | +0,11 (± 0,14) : rien |

(Place moyenne contre « le pilote décide » ; négatif = places gagnées.)

**Lecture**

- **Le gain vient de l'attaque.** En défense, lire l'adversaire ne rapporte rien de mesurable. **Objectif de la fiche D-278
  « défense mesurable, plus de 0,2 place sauvée par course » : non atteint.**
- **Une écurie de tête ne gagne rien, et ne perd rien non plus en jouant au hasard.** Elle est rarement en duel : une voiture nettement
  plus rapide passe sans duel (D-279), et devant, elle a de l'avance. Ce n'est pas un défaut : le panneau de duel est un outil du
  milieu de grille.

**Pourquoi la défense ne rapporte rien** (`donnees/defense-alpine.md`, tours où une voiture d'Alpine est attaquée)

- Un bon contre en défense marche **tour par tour** : quand la réponse bat le plan, la place n'est perdue que dans 5 % des tours,
  contre 10 % quand le plan bat la réponse.
- Mais le défenseur qui lit **ne devine juste que dans 43 % des tours, contre 33 % quand le pilote décide seul**. Il y a trois
  raisons :
  1. l'attaquant de l'IA lit aussi la dernière réponse de la défense et change de plan pour la battre ;
  2. le premier tour d'un duel ne donne rien à lire ;
  3. la pression n'a pas de contre.
- Dix points de plus de bonnes réponses, sur un écart de cinq points de perte : la place sauvée est trop petite pour se voir. Au total,
  la voiture perd sa place dans 7,5 % des tours de défense, que le joueur lise ou non.
- En attaque, le même écart joue beaucoup plus fort : un bon contre ajoute 0,8 point de probabilité, un mauvais n'en retire que 0,4.
  Comme la chance de passer ne descend pas sous zéro, la défense a peu à gagner.

**Pistes (non appliquées, décision du porteur)**

- **A. Ne rien changer.** La défense reste passive, et le panneau sert surtout à attaquer.
- **B. Une défense bien lue repousse l'attaquant.** Quand la réponse bat le plan, l'attaquant perd quelques dixièmes et sort plus
  vite du duel. La défense sauverait des tours de duel, et pas seulement le tour en cours.
- **C. Durcir le contre en défense** (malus 0,4 → 0,8). C'est l'effet le plus faible : la chance de passer est déjà proche de zéro
  quand la défense contre.
