# Fiche de conception — objectifs du président sur 3, 6 et 9 saisons (D-314)

Statut : **À DISCUTER** (10/12/2026). Mesure sur 10 saisons en cours pour caler les paliers 2 et 3.

## 1. Intention du porteur (10/12/2026)

> « Un onglet, pas à part, dans un des menus déjà existants, où on a nos objectifs donnés par le président du groupe. Après [le
> directeur technique], on va voir le président et il nous rappelle simplement, via une phrase, nos objectifs. […] 3 saisons pour être
> dans le top 7 des constructeurs, 6 saisons pour le top 4, horizon 9 saisons pour se battre pour le titre. […] Je te laisse le définir
> par rapport à tous les tests que tu as faits. Un objectif réaliste à 3 ans, pas très compliqué, puis un peu plus ambitieux. »

## 2. Ce qui existe déjà

| Mécanique | Ce qu'elle fait |
|---|---|
| **Objectif annuel du propriétaire** (D-179, D-215) | Chaque janvier : « gagner une place » au classement constructeurs, jamais plus que ce que permettent les moyens. Atteint en progressant : apport du propriétaire +15 % la saison suivante. Affiché sur l'accueil et dans Finances. |
| **Jugement du conseil** (D-215) | Compare le classement au **rang attendu** selon les moyens (voiture, installations, budget). Très en dessous : avertissement (objectif d'une saison), puis renvoi s'il n'est pas tenu. Mêmes règles pour l'IA et le joueur. |
| Écran **Direction** (menu Plus) | Délégations et fédération. Aucun objectif. |

Il n'existe **pas d'objectif à plusieurs saisons** : c'est donc **une mécanique nouvelle** (contrairement au tutoriel). Règle du projet :
un objectif que rien ne lit n'existe pas. Il faut qu'il ait un effet (§ 4, question 1).

## 3. Ce que disent les mesures (Audy, partie de 4 saisons, code 1.82, indicatif D-120)

« IA » : Audy dirigée par l'IA (manager compétent moyen), 18 parties. « Délégué » : joueur qui délègue tout, 18 parties.

| Classement constructeurs en 3ᵉ saison | IA | Délégué |
|---|---|---|
| top 9 | 83 % | 66 % |
| **top 8** | **61 %** | **44 %** |
| top 7 | 27 % | 11 % |
| top 7 au moins une fois en 3 saisons | 61 % | 38 % |

Classement moyen d'Audy : 9,4 (1ʳᵉ saison) → 8,6 → 8,2 → 6,6 (4ᵉ saison, IA). En 4ᵉ saison, l'IA atteint le top 4 dans 27 % des parties.

**Franchement** : « top 7 en 3 saisons » n'est **pas** « pas très compliqué ». Même l'IA ne le réussit qu'une fois sur quatre (et un
joueur qui délègue, une fois sur dix). Pour un premier palier atteignable, **top 8** (6 fois sur 10 pour l'IA) correspond à ce que tu
décris. Les paliers à 6 et 9 saisons seront fixés avec la mesure sur 10 saisons en cours (12 parties IA, 6 déléguées, code 1.83).

## 4. Proposition

**Le plan du président** : à l'arrivée d'un team principal (joueur ou IA), le président fixe trois paliers au classement constructeurs,
jugés à la fin de la 3ᵉ, de la 6ᵉ et de la 9ᵉ saison. Les paliers partent du rang attendu selon les moyens (la même mesure que le
conseil), pour toutes les écuries : mêmes règles pour le joueur et l'IA. Pour Audy, d'après les mesures : **8ᵉ en 3 saisons**, puis
provisoirement **5ᵉ en 6 saisons** et **3ᵉ ou mieux en 9 saisons** (« se battre pour le titre »), à confirmer par la mesure.

**Effet** (à choisir, question 1) : un palier atteint donne une prime (apport du propriétaire majoré la saison suivante, mécanique
existante de l'objectif annuel) ; un palier manqué peut, ou non, déclencher l'avertissement du conseil (mécanique existante).

**Où le voir** : une carte « Objectifs du président » en tête de l'écran **Direction** (paliers, échéance, classement actuel, « en bonne
voie » / « en retard »), avec l'objectif de l'année. Le tableau de bord garde sa ligne d'objectif de l'année.

**Tutoriel** : après la bulle de fin du directeur technique, une bulle du président (son nom, sur l'écran Direction) : « Bienvenue.
Mon plan pour Audy : 8ᵉ dans trois ans, 5ᵉ dans six, se battre pour le titre dans neuf. Tu les retrouveras ici, dans Direction. »

**Ce que ça demande** : un champ « plan » par écurie (nouveau format de sauvegarde, migration et test), les coefficients dans
`src/engine/balance/finances.ts`, le jugement dans le système du conseil, une mesure avant/après de toutes les écuries (D-076 : effet
des primes sur les finances et la hiérarchie).

## 5. Questions au porteur

1. **Effet du plan** : (a) prime seulement si le palier est atteint, aucune sanction (le renvoi reste réglé par le conseil actuel) —
   ma recommandation, peu de risque pour l'équilibre ; (b) prime si atteint, avertissement du conseil si manqué (plus de pression, mais
   un palier manqué pourrait coûter sa place au joueur) ; (c) autre.
2. **Palier à 3 saisons** : top 8 (recommandé, d'après les mesures), ou top 7 (ta proposition, plus dur que « pas très compliqué ») ?
3. **Écrans** : carte en tête de **Direction** et bulle du président à la fin du tutoriel : d'accord ?
4. **Après 9 saisons** (ou après un renvoi, une arrivée dans une autre écurie) : le président fixe un nouveau plan de 3 paliers ?
