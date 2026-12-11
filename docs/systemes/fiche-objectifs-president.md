# Fiche de conception — objectifs du président sur 3, 6 et 9 saisons (D-314)

Statut : **VALIDÉE** (porteur, 11/12/2026 : « Q1 a, Q2 top 8, Q3 ok, Q4 nouveau plan »), mise en œuvre le 11/12 (§ 6).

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

## 3 bis. Mesure sur 10 saisons (code 1.83, 10/12/2026, indicatif D-120)

Audy, 12 parties dirigées par l'IA, 6 parties d'un joueur qui délègue tout ; part des parties où Audy finit dans le top N **cette
saison-là** (données : outil `tools/joueur-contre-ia.mts`, `<écurie> <variante> <graine> 1 10`).

| Saison | Classement moyen (IA / délégué) | top 8 | top 7 | top 5 | top 4 | top 3 |
|---|---|---|---|---|---|---|
| 3 | 8,5 / 9,0 | 41 % / 33 % | 33 % / 0 % | 0 % / 0 % | 0 % / 0 % | 0 % / 0 % |
| 6 | 5,2 / 6,5 | 83 % / 83 % | 75 % / 83 % | 50 % / 33 % | 50 % / 33 % | 41 % / 16 % |
| 9 | 4,4 / 6,5 | 100 % / 83 % | 91 % / 50 % | 66 % / 33 % | 58 % / 16 % | 33 % / 16 % |

Lecture : Audy plafonne autour de la 9ᵉ place les 3 premières saisons, puis fait un **grand bond en 5ᵉ saison** (classement moyen
7,8 → 5,5 pour l'IA). Le titre arrive dans 1 partie sur 12 environ par saison à partir de la 7ᵉ. Défavorable : sur 12 parties, deux
finissent la 10ᵉ saison 9ᵉ et 11ᵉ (rechute possible). Avec la 1.82 sur 18 parties, le top 8 en 3ᵉ saison était atteint à 61 % : à
ce niveau, la différence (41 %) est surtout due au hasard du petit nombre de parties.

**Paliers recommandés** (mis à jour) : **top 8 en 3 saisons** (environ une partie sur deux pour l'IA), **top 4 en 6 saisons** (ta
proposition : une partie sur deux pour l'IA, une sur trois pour un joueur qui délègue), **top 3 en 9 saisons** (« se battre pour le
titre » : une partie sur trois pour l'IA). Le top 7 en 3 saisons reste trop dur (33 % pour l'IA, aucune partie déléguée).

## 4. Proposition

**Le plan du président** : à l'arrivée d'un team principal (joueur ou IA), le président fixe trois paliers au classement constructeurs,
jugés à la fin de la 3ᵉ, de la 6ᵉ et de la 9ᵉ saison. Les paliers partent du rang attendu selon les moyens (la même mesure que le
conseil), pour toutes les écuries : mêmes règles pour le joueur et l'IA. Pour Audy, d'après les mesures (§ 3 bis) : **8ᵉ en 3 saisons**, **4ᵉ en 6 saisons**, **3ᵉ ou mieux en 9 saisons** (« se battre
pour le titre »).

**Effet** (à choisir, question 1) : un palier atteint donne une prime (apport du propriétaire majoré la saison suivante, mécanique
existante de l'objectif annuel) ; un palier manqué peut, ou non, déclencher l'avertissement du conseil (mécanique existante).

**Où le voir** : une carte « Objectifs du président » en tête de l'écran **Direction** (paliers, échéance, classement actuel, « en bonne
voie » / « en retard »), avec l'objectif de l'année. Le tableau de bord garde sa ligne d'objectif de l'année.

**Tutoriel** : après la bulle de fin du directeur technique, une bulle du président (son nom, sur l'écran Direction) : « Bienvenue.
Mon plan pour Audy : 8ᵉ dans trois ans, 4ᵉ dans six, se battre pour le titre dans neuf. Tu les retrouveras ici, dans Direction. »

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

## 6. Réponses du porteur et mise en œuvre (11/12/2026)

Réponses : **(1) a** — prime seulement, aucune sanction ; **(2) top 8** en 3 saisons ; **(3) ok** — carte en tête de Direction et bulle
du président ; **(4) nouveau plan** — après le 3e palier, et à l'arrivée d'un nouveau team principal (renvoi, changement d'écurie).

Mise en œuvre :
- Moteur : `src/engine/systems/economie/president.ts`. Paliers = arrondi(1 + (attendu − 1) × part), parts 0,78 / 0,33 / 0,22
  (`PLAN_PRESIDENT`, `src/engine/balance/finances.ts`), bornés au nombre d'écuries. Audy (attendue 10e) : 8e / 4e / 3e ;
  Cadillac (11e) : 9e / 4e / 3e ; une écurie attendue 7e : 6e / 3e / 2e ; Mercédès (1re) : 1re / 1re / 1re.
- Le plan commence la saison de l'arrivée si elle a lieu avant la semaine 8 (avant le premier Grand Prix), sinon la suivante.
- Jugement au bilan de janvier, juste après l'objectif annuel du propriétaire. Palier atteint → apport de la saison × 1,15 (multiplie
  l'éventuel bonus de l'objectif annuel), **seulement si le palier demande une progression** (place meilleure que l'attendu) et si
  l'écurie est attendue 5e ou au-delà : même garde-fou que l'objectif annuel (D-179), qui évitait d'enrichir les dynasties.
- Mêmes règles pour le joueur et l'IA (toutes les écuries ont un plan).
- Attribut `Finances.planPresident` (format 61, migration sans conversion : le plan est fixé à la première semaine jouée). Lu par :
  l'apport du propriétaire (via `bonusApport`), l'écran Direction, le tutoriel.
- Écrans : carte « Objectifs du président » en tête de Direction (paliers, échéance, « en bonne voie » / « en retard », résultat) ;
  bulle du président, dernière étape du tutoriel, sur l'écran Direction. Pas de portrait : le président n'est pas un personnage du jeu
  (pictogramme neutre).
- Mesure avant/après (D-076) : `docs/rapports/campagne-p13/d314/rapport.md`.

