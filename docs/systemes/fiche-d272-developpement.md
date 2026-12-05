# D-272 : suite du bilan du testeur (points 2, 3 et 4) — fiche de propositions

Rédigée le 05/12/2026 par Claude Code. **Validée par le porteur le 05/12/2026** (« 2a oui 3a tout 3b les deux 4a oui 4b non »,
D-273). Le point 5 (effet prévu) a été traité à part, en 1.50.

### Ce qui a été validé et codé (1.51)

- **2-a** : un seul critère, la **jeunesse du règlement** (question révisée après le banc). Réussite × 2,3 les deux premières
  saisons d'un règlement, × 1,8 à la 3e, × 1,3 ensuite. Le double comptage de la soufflerie est supprimé. L'écran donne la chance,
  les deux multiplicateurs et l'espérance ; l'IA choisit avec la même espérance.
- **3-a « tout »** : plafond (3 points, 5 en année de réforme, écart type 1), programme de compréhension, déficit chiffré par
  l'ingénieur (message, écran Voiture, bilan de saison).
- **3-b « les deux »** : le programme prend 40 % des heures de soufflerie **et** 0,15 M€ par semaine. Il double la fonte du déficit.
- **4-a** : les quatre corrections de l'attendu du conseil.
- **4-b « non »** : pas d'objectif minimal de progression.

Toutes les valeurs sont **provisoires** (`src/engine/balance/monoplaces.ts` : `PARI_EVOLUTION`, `COMPREHENSION`,
`PROGRAMME_COMPREHENSION`). Mesures : `docs/rapports/d273/rapport.md`.

Réponses du porteur (05/12) : « 1 on laisse / 2 approfondi, ça doit être mieux seulement circonstanciellement / 3 ah oui c'est
embêtant / 4 bizarre quand même / 5 prise en compte de la soufflerie ».

---

## Point 2 — L'évolution ambitieuse ne doit être payante que dans certaines situations

### Ce qui se passe aujourd'hui (vérifié dans le code)

- **La règle affichée** : projet 2 fois plus long et 2 fois plus cher. La réussite multiplie le gain par 1,8, la déception par 0,3.
  La chance de réussite (environ 50 à 60 %) dépend de la corrélation du responsable du pôle. Espérance affichée : environ × 1,05 pour
  2 fois le temps. Un joueur qui calcule ne la choisit donc jamais.
- **Elle rapporte plus que prévu, pour deux raisons :**
  1. **La soufflerie compte double.** Le bonus de soufflerie dépend du total d'heures de vent reçues par le projet. Or un projet
     2 fois plus long en reçoit 2 fois plus. Une réussite donne donc × 2,4 au lieu de × 1,8 (mesure du testeur, retrouvée dans le
     code).
  2. **La fabrication est le goulot.** Une ambitieuse donne une seule version à fabriquer au lieu de deux. Or 61 % des versions
     conçues ne sont jamais fabriquées. Deux normales rapportent un peu plus par semaine de conception, mais une bonne partie de ce
     gain reste à l'atelier.
- **Rien ne dépend de la situation.** Le multiplicateur est le même pour l'écurie de tête sur un règlement mûr et pour la dernière
  dans un règlement tout neuf. Seule l'IA module sa *fréquence* de choix (+30 % si distancée, −20 % si elle domine), pas le
  rendement.

### Banc de mesure

Voir la section « Résultats du banc » en fin de fiche, avec les tableaux complets dans `docs/rapports/d272/`.

Principe du banc : la même écurie (la meilleure, une du milieu, la dernière au départ) joue « toujours ambitieux » puis « jamais
ambitieux ». Mêmes graines, autres écuries menées par l'IA.

### Proposition (à valider)

1. **Corriger le double comptage de la soufflerie** (correction mécanique, pas un réglage) : pour une ambitieuse, le bonus est
   calculé sur les heures *par semaine de projet normal* (heures ÷ 2). Le × 1,8 annoncé devient le × 1,8 réel.
2. **Rendre le gain d'une réussite dépendant du « terrain à explorer »**, avec les mêmes règles pour le joueur et l'IA. Le
   multiplicateur de réussite va de **× 1,3** (rien à trouver) à **× 2,3** (beaucoup à trouver). Il suit le plus grand des deux
   critères suivants :
   - **Retard sur la meilleure pièce du même type de la grille** : plus on est loin, plus il y a de solutions connues à aller
     chercher. Effet maximal à 3 points de retard (même échelle que le rattrapage D-248).
   - **Jeunesse du règlement** : effet maximal l'année de la réforme, puis il baisse jusqu'à zéro à la 4e saison du règlement.

   Exemples avec une chance de 55 % :

   | Situation | Gain si réussite | Espérance du gain |
   | --- | --- | --- |
   | Leader, règlement mûr | × 1,3 | × 0,85 (pari perdant) |
   | Milieu de grille, règlement de 2 ans | × 1,8 | × 1,13 |
   | Distancé ou règlement neuf | × 2,3 | × 1,40 (pari intéressant) |

   Ces valeurs sont **provisoires** : elles seront calées sur le banc.
3. **Afficher la vérité** : l'écran donne, pour l'option ambitieuse, l'effet prévu en cas de réussite et de déception, et
   l'espérance. Il ajoute une phrase de situation (« règlement encore neuf : il reste beaucoup à trouver » / « règlement mûr : peu à
   gagner, le pari est risqué »).
4. **L'IA choisit avec la même information.** Elle compare l'espérance par semaine de l'ambitieuse et de la normale, au lieu de
   tirer au hasard (30 %, +30 %, −20 %), en gardant une part de hasard et ses erreurs de personnel (D-260).

**Ce que ça ne règle pas** : le goulot de fabrication (61 % des versions jamais fabriquées). L'ambitieuse restera avantagée tant que
fabriquer coûte plus cher que concevoir. C'est un sujet à part (point 7 du testeur, bilan de fin de saison).

**Question au porteur (2-a)** : la fourchette × 1,3 à × 2,3 et les deux critères (retard, jeunesse du règlement) vous conviennent-ils
? Ou préférez-vous un seul critère ?

---

## Point 3 — Le tirage de « compréhension de la voiture » écrase le travail de l'année

### Ce qui se passe aujourd'hui

- **Le tirage.** En semaine 1, chaque voiture reçoit un déficit caché. Il suit une loi normale de moyenne 1,8 point d'indice et
  d'écart type 1,5. Il est doublé l'année d'une réforme et un peu réduit par une équipe à bonne corrélation. Il fond d'environ 8 %
  après chaque Grand Prix.
- **Ce que le testeur a relevé.** Sur 936 saisons, le déficit vaut 2,2 points en moyenne (3,8 en année de réforme) et monte jusqu'à
  13 points. Or l'écart total avec la meilleure voiture n'est que de 1 à 3 points.
- **Sa conséquence.** Avec plus de 5 points de déficit (7 % des saisons), l'écurie finit en moyenne 10,5e, quel que soit le travail
  de l'année précédente.
- **Le joueur n'a aucun levier.** Les « essais renforcés sur la voiture actuelle » prévus par D-261 ont été remis à plus tard.

### Proposition (à valider)

- **A. Plafonner le tirage** : au plus **3 points** (5 l'année d'une réforme), au lieu de 13 aujourd'hui.

  | | Aujourd'hui | Proposé |
  | --- | --- | --- |
  | Moyenne | 1,8 | 1,8 |
  | Écart type | 1,5 | 1,0 |
  | Plafond | aucun | 3 points (5 en année de réforme) |

  Effet attendu : le « mauvais tirage » coûte encore 2 à 4 places en début de saison, mais plus une saison entière.
- **B. Donner le levier : le programme de compréhension.** C'est une nouvelle commande, la même pour le joueur et l'IA. Pendant
  qu'il est actif, l'équipe consacre une part de sa soufflerie et de sa CFD à la voiture actuelle :
  - **effet** : le déficit fond deux fois plus vite (16 % par Grand Prix au lieu de 8 %) ;
  - **prix** : les projets aéro reçoivent 40 % d'heures de moins, donc des évolutions moins bonnes ; il faut aussi une somme fixe
    par semaine, prise sur le budget de développement.

  C'est un vrai choix : comprendre la voiture d'aujourd'hui, ou préparer les évolutions de demain. L'IA le lance quand l'ingénieur
  estime le déficit au-dessus de 1,5 point.
- **C. Le rendre visible.** Le message « Pourquoi notre voiture recule » et le bilan de saison chiffrent ce qu'a coûté le déficit.

**Questions au porteur** :

- **(3-a)** A + B + C, ou seulement le plafond (A) d'abord ?
- **(3-b)** Le prix du levier vous convient-il : soufflerie détournée et argent ? Ou préférez-vous l'argent seul ?

---

## Point 4 — Le conseil renvoie les joueurs actifs, jamais le passif

### Cause trouvée (enquête dans le code, 05/12)

- **Le relevé de l'attendu.** Le classement attendu par le conseil est relevé à l'arrivée du team principal, selon l'indice de la
  voiture, les installations et l'argent (D-222). Ce relevé est **refait après 4 saisons en poste** : « la voiture est devenue la
  sienne ».
- **Le calendrier.** Un joueur arrivé en 2027 voit son attendu recalculé en **2031**, l'année de la première grande réforme. Le
  relevé est fait en semaine 1, *avant* que la voiture de l'année et son déficit de compréhension ne soient en place. Il
  photographie donc la voiture 2030, la meilleure que le joueur ait construite et la mieux comprise.
- **Le piège pour l'actif.**
  1. Le joueur actif a fait monter sa voiture, par exemple au 4e rang à l'indice. Son attendu passe d'environ 10e à 4e.
  2. En 2031, la voiture de la réforme retombe, avec un déficit doublé.
  3. L'écart dépasse 5 places : avertissement, puis renvoi.
  4. L'attendu reste figé jusqu'en 2035. C'est exactement la fenêtre 2031-2035 relevée par le testeur.
- **Le passif est protégé par sa faiblesse.** Sa voiture reste faible, son attendu reste bas, et l'écart n'apparaît jamais.
- **Le message est faux.** « Ce que vous avez trouvé en arrivant » est inexact après le recalcul : c'est ce que le joueur a lui-même
  construit.
- **Mesure de vérification** (partielle : 3 graines, 2027-2036) :
  - l'attendu saute bien de 10 à 3 en 2031 dans une partie, de 10 à 1 en 2035 dans une autre ;
  - le rang de la voiture à l'indice varie beaucoup d'une année à l'autre (11e, puis 2e), donc un relevé sur une seule saison est
    très bruité ;
  - le taux de renvoi lui-même n'est pas encore remesuré sur la version actuelle.

### Proposition (à valider) — on garde l'esprit de D-222

1. **Recalcul sur la moyenne, pas sur le pic.** Le nouvel attendu est la moyenne des rangs à l'indice des saisons en poste, et non
   la dernière voiture.
2. **Pas de recalcul juste avant ou pendant une réforme.** Le recalcul est repoussé après la première saison du nouveau règlement.
3. **Saison de réforme = saison de transition.** Le conseil sait qu'une réforme rebat les cartes. Une saison de réforme ne
   déclenche à elle seule aucun avertissement : il faut deux saisons à au moins 3 places sous l'attendu.
4. **Message juste.** Après un recalcul : « résultats loin de ce que permet la voiture que vous avez construite ».

**Autres voies, non recommandées** :

- **(a) Garder le moins exigeant des deux attendus.** C'est simple, mais le joueur qui réussit ne serait jamais plus attendu.
- **(b) Revenir aux moyens non contrôlés (D-215).** C'est une **remise en cause de D-222**, que le porteur avait choisie après le
  bilan n°2.

**Questions au porteur** :

- **(4-a)** Les points 1 à 4 vous conviennent-ils ?
- **(4-b)** Le testeur demande aussi de « ne pas laisser tranquille un joueur qui ne fait rien ». Faut-il un objectif de progrès
  minimal (par exemple gagner une place en 4 ans) quand l'écurie a les moyens de progresser ? **Risque** : punir les écuries
  pauvres, c'est le piège de la pauvreté (chantier 2).

---

## Résultats du banc (point 2)

Banc du 05/12, mesures **indicatives**. Il porte sur 6 graines × 6 saisons (2027-2032 ; grande réforme en 2031), avec le code de la
1.50 (effet prévu corrigé). Les données brutes sont dans `docs/rapports/d272/donnees/banc-ambitieuse-*.md`.

Rang constructeurs moyen de l'écurie étudiée, en « jamais » puis « toujours » ambitieuse. Écart négatif = l'ambitieuse fait mieux.
Entre parenthèses : nombre de graines où « toujours » fait mieux.

| Saison | Tête (meilleure au départ) | Milieu | Queue (dernière au départ) |
| --- | --- | --- | --- |
| 2027 (2e année du règlement 2026) | 2,2 → 2,0 (1/6) | 7,0 → 6,8 (1/6) | 9,2 → 9,8 (1/6) |
| 2028 | 3,2 → 2,5 (2/6) | 7,7 → 7,2 (3/6) | 9,5 → 9,7 (2/6) |
| 2029 (règlement mûr) | **2,3 → 3,2** (1/6) | 7,0 → 6,5 (2/6) | 9,3 → 9,5 (1/6) |
| 2030 (règlement mûr) | **4,5 → 5,2** (2/6) | 7,5 → 7,0 (4/6) | 8,0 → 7,2 (2/6) |
| 2031 (réforme) | **6,3 → 4,8** (3/6) | **9,2 → 7,0** (5/6) | **5,8 → 4,0** (3/6) |
| 2032 (2e année) | **9,2 → 6,5** (3/6) | 8,8 → 8,3 (3/6) | **6,3 → 4,2** (4/6) |
| Moyenne sur 6 saisons | 4,61 → 4,03 | 7,86 → 7,14 | 8,03 → 7,39 |

**Lecture** (6 graines : tendances, pas des preuves)

- **Aujourd'hui, l'ambitieuse est payante en moyenne pour tout le monde** : environ 0,6 à 0,7 place de mieux sur 6 saisons, quelle que
  soit la position de l'écurie. Le constat du testeur est confirmé.
- **L'avantage est concentré sur la réforme.** En 2031-2032, l'ambitieuse fait gagner 1,5 à 2,7 places, à toutes les écuries. Sur un
  règlement mûr, elle ne rapporte presque rien. Pour l'écurie de tête, elle **coûte** même (2029-2030 : 0,7 à 0,9 place de moins).
- **La dernière écurie n'en profite pas au début** (2027-2029 : légèrement moins bien). Elle en profite à la réforme. Le critère
  « retard sur la meilleure pièce » ne se vérifie donc pas tel quel. Le critère « jeunesse du règlement », lui, est net.
- **Conséquence pour la proposition** : appuyer d'abord le multiplicateur de réussite sur la **jeunesse du règlement** ; donner au
  retard un poids secondaire ; et baisser l'avantage général. Le double comptage de la soufflerie explique une partie de cet avantage.
  La fourchette × 1,3 à × 2,3 reste à caler sur un second banc, une fois les règles écrites.
- **Question 2-a révisée** : je recommande un seul critère principal, la jeunesse du règlement (fort les deux premières saisons, faible
  ensuite), plutôt que deux.
