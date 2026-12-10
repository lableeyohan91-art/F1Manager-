# Campagne D-290 — lot 5 : le joueur face à l'IA

10/12/2026. Rapport court (D-120 : mesures **indicatives**). Version mesurée : 1.77 (courses) et 1.78 (saisons ; la 1.78 ne change
que l'interface). **Aucun réglage changé.** Question du plan (`docs/etudes/plan-campagne-equilibrage-2026-12.md`, ligne 5) : un joueur
attentif gagne-t-il au moins 10 % de points ? Le jeu est-il trop facile ou trop dur ?

**Réponse courte :** un joueur qui suit les conseils du stratège fait **à peu près jeu égal avec l'IA, un peu mieux** (+4 % de
points par saison en moyenne, +0,27 place par course) : **l'objectif de +10 % n'est pas atteint**. Les mauvaises décisions sont, elles,
bien punies. Deux défauts trouvés : un **piège de la batterie** (la gestion « intuitive » fait perdre) et un **écart inexpliqué** du
joueur qui délègue tout (Audi, Haas). Rien n'est corrigé sans l'accord du porteur.

## 0. Comparabilité avec la référence

Référence : les mesures brutes de la version 1.73 (09/12, `donnees/campagne-g.md`, `donnees/joueur-contre-ia.md`), mêmes outils, mêmes
graines. **Attention :** depuis la 1.73, la grille 2027 a changé (D-300, 1.75 : pilote lié parti, nouveau pilote chez Haass) et les
ingénieurs de piste sont arrivés (1.77). Les mondes ne sont donc **pas identiques graine à graine** : la comparaison avant/après n'est
que statistique. Le bruit est grand : Haas marque peu de points (5 à 45 par graine sur une saison), et sur les **mêmes** 6 graines de la
1.73, le joueur attentif donnait +2 % de points contre −18 % sur 8 graines. D'où un second indicateur, plus stable : les **places
gagnées par course** (même course, mêmes tirages, abandon compté 21e), avec leur intervalle à 95 %.

## 1. Course par course (Haas, 6 graines × 20 Grands Prix, 240 courses-pilotes)

Outil `tools/campagne-g.mts` : la même course est rejouée avec chaque profil, tout le reste identique. Données
`donnees/campagne-g-v177.json.gz`.

| Profil | Points (A = 130) | Places par course (± 95 %) | Mieux / pire que A |
|---|---|---|---|
| A : automatique (référence) | 130 | — | — |
| **P : mode assisté, suit les conseils recommandés** (au plus 4 au choix) | 168 (+29 %) | **+0,27** (± 0,26) | 24 % / 15 % |
| PB : comme P, plus la batterie « intuitive » (dépense au contact, recharge sinon) | 139 (+7 %) | +0,03 (± 0,30) | 24 % / 32 % |
| P0 : mode assisté, refuse toutes les propositions | 114 (−12 %) | −0,14 (± 0,14) | 6 % / 8 % |
| C : « attentif » à ses propres règles (arrêt sous neutralisation, undercut, batterie) | 110 (−15 %) | −0,21 (± 0,29) | 23 % / 36 % |
| C sans la batterie (arrêts seulement) | 121 (−7 %) | −0,10 (± 0,26) | 24 % / 23 % |
| C batterie seulement | 117 (−10 %) | −0,16 (± 0,21) | 18 % / 27 % |
| C avec « Dépense » au contact au lieu de la recharge | 128 (−2 %) | −0,01 (± 0,33) | 32 % / 31 % |
| D : prise de risque (tout agressif) | 54 (−58 %) | −1,35 (± 0,42) | — |
| E : mauvaise stratégie (durs au tour 3, tout conservateur) | 12 (−91 %) | −3,52 (± 0,47) | — |

Référence 1.73 (8 graines) : C −0,46 place (± 0,25), D −1,75, E −4,25. Sur les graines 1 à 6 : C −0,37.

Lecture :
- **Les erreurs coûtent cher** (D, E) : le jeu punit bien les mauvaises décisions.
- **Suivre le stratège rapporte** environ un quart à un tiers de place par course (+0,27, à la limite de la signification ; D-236
  annonçait ≈ 0,3). Le +29 % de points est gonflé par une graine (46 points contre 18) : sans elle, +9 %.
- Le joueur « attentif » qui applique ses propres règles simples **ne bat plus l'automatique** : le stratège (D-260) évalue lui-même
  l'arrêt sous neutralisation ; un arrêt décidé à 40 % du relais, sans calcul, fait moins bien et bloque le stratège pour ce tour.
- **La gestion « intuitive » de la batterie fait perdre** dans tous les profils (P → PB : −0,24 place par course ; C : −0,1 à −0,2).

## 2. Sur plusieurs saisons (3 écuries × 6 graines × 4 saisons, 96 parties)

Outil `tools/joueur-contre-ia.mts`, analyse `tools/analyse-joueur-ia.py`, tableaux complets `donnees/joueur-contre-ia-v178.md`.
Nouveau profil **CONSEILS** : comme AVERTI (conseils recommandés en course, effort moteur ou meilleur fournisseur), **sans** la gestion
de la batterie. Correction de l'outil : depuis la 1.77, le joueur affecte lui-même ses ingénieurs de piste ; les profils DELEGUE,
AVERTI, MOTEUR et CONSEILS prennent le meilleur ingénieur libre (sinon leurs pilotes auraient roulé sans ingénieur), PASSIF ne fait rien.

Écart apparié avec l'IA (mêmes graines), **points par saison** (fourchette des 6 graines) et places gagnées au classement des
constructeurs :

| Écurie | DELEGUE | AVERTI | **CONSEILS** | MOTEUR | PASSIF |
|---|---|---|---|---|---|
| Alpine (IA : 145 pts) | −9,5 (−78 à +52) · −0,04 | −0,1 (−37 à +30) · +0,12 | **+12,8** (−1 à +25) · +0,38 | — | −140 · −4,75 |
| Audi (IA : 50 pts) | −9,6 (−36 à +11) · −0,46 | −5,7 (−22 à +8) · −0,42 | **−0,2** (−16 à +17) · −0,12 | −10,6 · −0,50 | −49 · −2,29 |
| Haas (IA : 72 pts) | −15,6 (−70 à +75) · −0,33 | −10,2 (−54 à +34) · +0,12 | **−2,0** (−52 à +51) · +0,62 | — | −71 · −2,62 |
| Rappel 1.73 | −34,0 / −10,5 / −9,9 | −26,5 / −6,5 / +12,8 | (n'existait pas) | −12,8 (Audi) | −139 / −51 / −49 |

Tous les autres indicateurs (rang moyen, rang de la dernière saison, podiums, victoires, trésorerie finale, ordres par course) sont dans
`donnees/joueur-contre-ia-v178.md`. Défavorables à noter : la trésorerie finale de CONSEILS et d'AVERTI chez Audi est bien plus basse
que celle de l'IA (63 et 74 M€ contre 98 M€ : l'effort moteur imposé coûte cher) ; AVERTI gagne moins de victoires que l'IA dans les
trois écuries.

Lecture :
- **CONSEILS fait mieux qu'AVERTI dans les trois écuries** (+12,9, +5,5, +8,2 points par saison) : c'est la batterie (§ 3).
- **CONSEILS ≈ IA** : +3,5 points par saison en moyenne (≈ +4 %). **Objectif +10 % non atteint.**
- **PASSIF** s'effondre (dernier ou presque) : ne rien faire est bien puni.

## 3. Le piège de la batterie (cause trouvée)

Dans le moteur de course (`course-piste.ts`, rythme du tour) :
1. **« Récupération légère » coûte +0,25 % du tour à chaque tour, même batterie pleine** : le pilote lève le pied sans rien recharger.
2. **Un ordre de batterie du joueur retire la batterie au muret** jusqu'à un ordre « Normal » (D-286). Or le muret ne recharge que sous
   2 unités, et vide la batterie dans les derniers tours (D-267).

Le joueur qui fait « ce que tout le monde ferait » (dépenser au contact, recharger le reste du temps) perd donc du temps sans le voir :
−0,24 place par course, 5 à 13 points par saison. Ce n'est pas un choix difficile, c'est un piège caché : à corriger.

## 4. Le joueur qui délègue tout reste derrière l'IA (en partie expliqué)

DELEGUE est sous l'IA dans les trois écuries, en 1.73 comme en 1.78. Une partie est **voulue** : une course simulée suit un plan simple,
sans réaction (D-262). Laboratoire (paramètre `course.planSimpleJoueur=0`, `donnees/delegue-sans-plan-simple.md`) :

| Écurie | DELEGUE − IA | Sans plan simple |
|---|---|---|
| Alpine | −9,5 | **−0,5** (expliqué) |
| Audi | −9,6 | −8,6 (**inexpliqué**) |
| Haas | −15,6 | −17,8 (**inexpliqué**) |

Comme au bilan du testeur (D-272, point 1 : « moitié inexpliquée »), il reste un écart chez Audi et Haas. Pistes, non vérifiées : des
règles écrites pour « l'écurie du joueur » (une quarantaine de branches dans le moteur : conception, stands, finances, marché) qui ne
font pas exactement la même chose que l'IA quand tout est délégué. **Enquête technique à faire** (pas un réglage d'équilibrage).

## 5. Robustesse

`tools/robustesse-joueur.mts`, 4 graines × 6 saisons, tout délégué : **0 anomalie** (un team principal par écurie, deux titulaires,
état du joueur cohérent, aucune exception). Le joueur n'a pas été renvoyé (`donnees/robustesse-v178.txt`).

## 6. Objectifs

| Objectif | Résultat | Statut |
|---|---|---|
| Joueur attentif ≥ +10 % de points | CONSEILS +4 % en moyenne (+9 %, 0 %, −3 %) ; course par course +0,27 place | **Non atteint** |
| Les mauvaises décisions sont punies | D −1,35 place, E −3,52, PASSIF −49 à −140 points par saison | Atteint |
| Le joueur qui délègue ≈ l'IA (moins le plan simple voulu) | Alpine oui ; Audi, Haas : −9 à −18 points par saison inexpliqués | **Non atteint** |
| Aucune anomalie sur plusieurs saisons | 0 anomalie | Atteint |

## 7. Propositions (à valider par le porteur)

1. **Batterie (recommandé en premier).** « Récupération légère » ne coûte plus rien quand la batterie est pleine : le pilote ne lève le
   pied que s'il y a de l'énergie à reprendre (comme en vrai). En plus, à l'écran : « Batterie pleine » à côté du mode. Changement de
   mécanique de course : mesure avant/après complète (D-076) sur la campagne G et le joueur face à l'IA.
2. **Enquête sur l'écart du joueur qui délègue** (Audi, Haas) : comparer semaine par semaine une écurie déléguée et la même menée par
   l'IA, trouver la règle qui diffère. Correction de bug si c'en est un, sinon décision.
3. **Ensuite seulement**, si le joueur attentif reste sous +10 % : décider si l'objectif est le bon. Le joueur gagne aussi hors des
   courses (développement, marché, ingénieurs) ; ce lot ne mesure que les courses et le moteur. Pas de bonus artificiel (D-076).
