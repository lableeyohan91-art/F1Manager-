# Fiche : le pneu de départ compte à l'envol (D-285, VALIDÉE le 07/12)

07/12/2026. Rédaction : Claude Code. Porteur : « B » (rendre le dur moins intéressant au départ). **Aucun code avant validation.**

## 1. Le problème

- **Trop de départs en durs.** 59 % de la grille part en durs en course sèche (50 % en 1.57). En F1, c'est le pneu moyen qui domine au départ. Le dur sert surtout aux voitures qui partent du fond pour décaler leur stratégie.
- **Ce n'est pas une erreur de calcul du stratège.** Dans le jeu, partir en moyens ou en durs, chacun avec son bon moment d'arrêt, donne la même place (5,86 contre 5,97, rapport D-284 §7). Le jeu ne donne aucune raison de ne pas partir en durs.
- **Deux causes :**
  - **Le départ ignore le pneu.** L'envol dépend de la place sur la grille, de la compétence « départs » et du hasard (`PISTE.ecartGrilleS`, `departParPoint`, `departSigmaS`), jamais du pneu monté.
  - **Le stratège ne voit pas l'ordre des pneus.** Son estimation du coût est la même pour « moyens puis durs » et « durs puis moyens », relais pour relais. Depuis D-284, le premier relais long (souvent en durs) l'emporte quand deux plans miroirs sont à égalité.

## 2. Ce qui se passe en F1 (connaissance générale, sans chiffre précis)

- Au départ, un pneu plus tendre accroche mieux à l'envol et dans le premier tour, quand le réservoir est plein et que les pneus sont encore loin de leur bonne température.
- Le dur met plus longtemps à monter en température. On perd des places dans le premier tour, et on ne les reprend pas facilement là où l'on double mal.
- On voit donc surtout des départs en moyens. Le tendre sert sur les circuits peu dégradants, ou pour gagner des places au départ. Le dur sert aux voitures qui partent loin, pour décaler leur stratégie.

Je n'ai pas de chiffres sourcés sur la répartition réelle des départs. Je propose un objectif de forme, à confirmer par le porteur (§6).

## 3. Mécanique proposée

### 3.1 L'envol selon le pneu (cœur de la proposition)

Au départ, on ajoute à l'écart de chaque voiture un terme qui dépend du pneu monté :

> départ = place × `ecartGrilleS` − compétence « départs » + aléa **+ `ENVOL[pneu]`**

Nouvelle table dans `src/engine/balance/course.ts`, en secondes :

| Pneu | Valeur proposée | Ordre de grandeur |
| --- | --- | --- |
| tendre | −0,10 s | gagne environ 0,4 place à l'envol (une place sur la grille = 0,25 s) |
| moyen | 0 | référence |
| dur | +0,35 s | perd environ 1,4 place à l'envol |
| pluie, intermédiaire | 0 | inchangé |

Le premier tour se joue déjà en peloton dans le jeu : l'air perturbé, les dépassements et les duels font le reste. Une place perdue à l'envol se reprend d'autant plus mal que le circuit est difficile, sans règle supplémentaire.

Ces valeurs sont **provisoires** (D-120) et seront calées au banc (§5).

### 3.2 Le stratège le sait

Une pénalité que le stratège ignore serait une pénalité cachée : il continuerait à partir en durs et perdrait des places.

On ajoute donc l'envol du pneu de départ au coût estimé d'une stratégie, converti en % du tour (`ENVOL[pneu] ÷ temps au tour × 100`). Cela vaut :
- dans `strategiesPossibles` (choix de l'IA et du stratège du joueur) ;
- dans `coutStrategie` (écarts affichés sur les cartes de stratégie du joueur).

Comme pour D-283, une place perdue en peloton coûte plus que ces quelques dixièmes. Si le calage montre que le stratège sous-estime l'envol, on le multipliera par un facteur lié à la difficulté de dépasser (même forme que `coutPlaceParArretS`), mais seulement s'il le faut.

### 3.3 Ce qui ne change pas

- **Même règle pour l'IA et le joueur.** Un joueur qui impose un départ en durs subit le même envol, et la carte le lui montre.
- **Le bonus « départ en durs au fond de la grille » (`departDurFondGrille`) est gardé.** C'est le cas réaliste du dur au départ : il sera simplement moins souvent choisi ailleurs.
- **Pas de changement de format de sauvegarde** : aucun nouvel attribut n'est stocké.
- **Les courses sous la pluie ne changent pas.**

## 4. Critique (ce qui peut mal tourner)

1. **Interaction avec D-284.** Un départ en moyens a souvent un premier relais plus court, que D-284 pénalise. Les deux règles tirent en sens contraire. C'est voulu (l'une coûte à l'envol, l'autre au moment de l'arrêt), mais le réglage doit les mesurer ensemble.
2. **Le tendre peut devenir trop attirant** sur les circuits peu dégradants. C'est réaliste dans une certaine mesure, mais il faut surveiller la part de départs en tendres et le nombre d'arrêts.
3. **Effet sur l'équilibre.** Les écuries de tête partent devant et n'ont pas à prendre le dur ; les écuries du fond le prennent plus souvent. Si les voitures de fond qui partent en durs perdent davantage, l'écart en course grandit un peu. À mesurer (équilibrage 10 × 10).
4. **Variété des stratégies.** La faire baisser serait refaire l'erreur de D-284 à 8 s. On garde les indicateurs de variété comme garde-fou.
5. **Les qualifications ne changent pas.** Le pneu de départ reste libre ; aucune règle « partir avec ses pneus de Q2 » n'est ajoutée. C'est une autre décision, hors de cette fiche.

## 5. Plan de mesure (avant / après, mêmes graines)

- **Variété** (4 graines × 12 courses sèches, toute la grille) :
  - pneus de départ en tendres, moyens et durs ;
  - stratégies différentes par course ;
  - courses où toute la grille part sur le même pneu ;
  - courses avec au moins 3 stratégies.
- **Stratège** (21 circuits × 30 courses, puis 100 courses sur les circuits qui s'écartent) : place moyenne et écart au meilleur arrêt unique imposé. On vérifie qu'il ne perd pas de places.
- **Banc de l'envol** : places gagnées ou perdues au premier tour selon le pneu de départ, à grille égale.
- **Équilibre** 10 × 10 : tous les indicateurs, comparés à la 1.58.
- **Calage** : 3 jeux de valeurs pour le dur (+0,2, +0,35, +0,5 s), le tendre à −0,1 s.

## 6. Objectifs proposés (à confirmer par le porteur)

- Le **moyen** est le pneu de départ le plus fréquent en course sèche.
- **Dur au départ : au plus 30 %**, surtout en fond de grille.
- **Tendre au départ : entre 10 et 30 %.**
- Variété au moins égale à la 1.58 (aucune perte du type « toute la grille sur le même pneu »).
- Le stratège ne perd pas de places en moyenne face au meilleur arrêt unique imposé (calendrier).

## 7. Attributs et systèmes concernés

- `ENVOL` (nouveau, `balance/course.ts`). Lu par :
  - le départ (`course-piste.ts`) ;
  - l'estimation des stratégies (`course-tours.ts`, `strategiesPossibles`) ;
  - les cartes du joueur (`propositions.ts`, `coutStrategie`).
- Aucun attribut stocké. Terme du glossaire à ajouter : **envol** (temps gagné ou perdu au départ selon le pneu monté).

## 8. Questions au porteur

1. **Objectifs du §6 :** les valeurs vous conviennent-elles (dur ≤ 30 %, moyen en tête, tendre entre 10 et 30 %) ?
2. **Le tendre :** doit-il aussi gagner un peu à l'envol (−0,1 s), ou seul le dur est-il pénalisé ?
