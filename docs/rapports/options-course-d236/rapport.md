# Options de course qui comptent (D-236, étape 2) : mesure préalable sur prototype

02/12/2026 · indicatif (D-120) · prototype jetable, **aucune règle du jeu modifiée** (code du prototype : `prototype.diff`,
banc : `banc-prototype.mts.txt`).

## Méthode

Mondes réels (grille 2026), saison complète, 20 GP par graine. Pour chaque GP et chaque écurie, la course est rejouée deux fois
avec les **mêmes tirages** : pilotes passifs (consignes de départ) contre pilotes « actifs ». Le joueur actif suit une règle simple :
- **duel** (voiture devant à moins de 1 s) : attaque forte ; batterie gardée hors des luttes, rechargée en douceur ;
- **défense** dans le dernier tiers si une voiture est à moins de 1 s derrière ;
- **fin de course** : conduite et pneus agressifs les 10 derniers tours, si les pneus tiennent largement.

Indicateur : places gagnées à l'arrivée par voiture et par course (positif = le joueur actif finit devant).

## Résultats

| Règles | IA | Gain du joueur actif / course | Devant (top 5) | Milieu | Fond | Dépassements / course | Pole gagnante |
|---|---|---|---|---|---|---|---|
| **Aujourd'hui** (6 graines) | passive | **+0,006** | −0,15 | −0,12 | +0,21 | 45,9 | 47 % |
| Duel modéré (M1) (6 graines) | passive | +0,19 | −0,07 | −0,02 | +0,53 | ≈ 47 | ≈ 47 % |
| Duel modéré (M1) (6 graines) | active aussi | +0,20 ¹ | +0,38 | +0,43 | −0,11 | 57,4 (+25 %) | 43 % |
| Duel fort (M2) (3 graines) | passive | +0,31 | −0,04 | +0,12 | +0,71 | 47,9 | 48 % |
| Duel fort (M2) (3 graines) | active aussi | +0,36 ¹ | +0,59 | +0,62 | −0,02 | 62,9 (+37 %) | 43 % |

¹ IA active : perte du joueur qui reste passif face à une IA active (même chose vue de l'autre côté).

Détail par commande (règles M1, IA passive, 6 graines) : duel et batterie **+0,10** ; fin de course **+0,05** ; défense ≈ 0.
Aujourd'hui : duel −0,03 (il change l'arrivée dans 31 % des cas, autant en mal qu'en bien : du hasard), fin de course +0,04,
défense 0. Tout agressif toute la course : −1,5 place (aucune option ne domine).

Réglages du prototype. M1 : en duel (2 tours de suite à moins de 1 s), attaque forte +15 points de chance (au lieu de +6), batterie
+25 points pour 2 unités (au lieu de +12 pour 1), défense +15 ; fin de course : surplus d'usure des consignes compté à 30 %
quand les pneus finissent la course. M2 : +25, +35, +22, usure à 15 %.

## Ce qu'il faut retenir

1. **Aujourd'hui, les commandes ne rapportent rien** (+0,006 place) : le constat de D-236 est confirmé.
2. **Le duel et la batterie peuvent donner une vraie valeur** : +0,2 (modéré) à +0,35 place par course (≈ 5 à 8 places
   cumulées sur une saison). **L'objectif de 0,5 à 1 place n'est pas atteint**, même en version forte.
3. **L'attaque de fin de course reste presque inutile** (+0,05) : les écarts en fin de course sont trop grands pour qu'un tour
   plus rapide change une place. Recommandé de **ne pas** en faire une option.
4. **Coût de réalisme** : si l'IA joue aussi les duels (D-236 : mêmes règles), les dépassements augmentent de 25 % (M1) à 37 % (M2),
   alors qu'ils sont déjà nombreux (≈ 46 par course). Il faudrait alors baisser la chance de base de dépasser (nouvel équilibrage).
5. Le gain va surtout aux voitures du fond face à une IA passive, et aux voitures de devant et du milieu face à une IA active.

Limites : la règle du joueur actif est simple (un vrai joueur peut faire mieux ou moins bien) ; 3 graines seulement pour M2.


---

# Mise en œuvre : version forte (D-252), 02/12/2026

Porteur : « ça me va qu'on ait plus de dépassements qu'en vrai, ça reste un jeu, donc version forte ». Réglages du jeu (`DUEL`,
`src/engine/balance/course.ts`) : ceux de M2, **sans** l'attaque de fin de course (abandonnée). L'IA, et le joueur qui délègue (course
simulée), jouent les duels aux mêmes règles. Aucune compensation de la facilité de dépasser (choix du porteur).

## 1. Valeur des commandes (jeu réel, 6 graines × 20 GP, mêmes tirages)

Une écurie reste passive (consignes de départ) face à une IA qui joue les duels :

| | Perte de l'écurie passive / course | Devant (top 5) | Milieu | Fond |
|---|---|---|---|---|
| Après D-252 | **−0,30 place** | −0,45 | −0,55 | ≈ 0 |

Autrement dit, un joueur qui joue les duels comme l'IA gagne ≈ 0,3 place par course sur celui qui ne fait rien (aujourd'hui avant :
+0,006). Objectif 0,5 à 1 place **non atteint** (signalé, D-076). Le fond de grille ne gagne rien : il a rarement une voiture à moins
d'une seconde devant lui assez longtemps.

## 2. Tous les indicateurs de course (8 parties × 5 saisons = 800 GP, mêmes graines ; avant = v1.32/v1.33, code de course identique)

| Indicateur | Avant (v1.33) | Après (D-252) |
|---|---|---|
| Grands Prix | 800,00 | 800,00 |
| Pole gagnante (%) | 46,50 | 46,88 |
| Vainqueur parti du top 3 (%) | 83,50 | 81,50 |
| Vainqueur parti au-delà de P5 (%) | 5,12 | 6,38 |
| Vainqueur = meilleure voiture (%) | 26,62 | 26,25 |
| Abandons (%) | 8,22 | 8,20 |
| Places gagnées ou perdues par voiture (moyenne abs,) | 3,15 | 3,13 |
| Podium avec une voiture hors top 3 (%) | 81,00 | 81,12 |
| Neutralisations par course | 1,08 | 1,07 |

Dépassements par course (banc ci-dessus) : **≈ 46 → 58 (+26 %)**, voulu par le porteur.

Lecture : le hasard et la hiérarchie des courses ne bougent presque pas (les duels se jouent dans les deux sens) ; un peu plus de
victoires venues de loin (5,1 → 6,4 %, plus proche de la F1 récente, 4 à 8 %). Aucun indicateur ne se dégrade nettement.

## 3. Limites

- La règle de l'IA est simple (attaque forte en duel, batterie gardée pour les luttes, défense en fin de course) ; un joueur plus fin
  peut faire mieux.
- Le joueur en mode manuel ou assisté décide seul : s'il ne fait rien, il perd ≈ 0,3 place par course face à l'IA. Les écrans
  l'avertissent (« Duel : … », ⚔ attaque, 🛡 défend).
