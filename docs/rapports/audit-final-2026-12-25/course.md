# Audit final du moteur de course (25/12/2026)

Version auditée : commit `a0a3460` (1.99.28), **copie figée** extraite dans le dossier temporaire. Le dossier de travail du dépôt était
modifié pendant l'audit par une autre session (fichiers `qualif-chrono.ts` et `course-piste.ts`, non validés) : aucune mesure n'a été faite
sur ces modifications, sauf la contre-mesure du constat M1 (signalée). Aucun fichier de `src/` ni de `tests/` n'a été modifié par cet audit.

**Aucune décision VALIDÉE n'est remise en cause.** Les corrections proposées pour M2 et M3 changent le comportement du muret décrit par
D-267 et D-269 : elles demandent l'accord du porteur et une mesure comparée (D-076).

## Ce qui a été fait

Trois sondes, sur des parties entières (graines variées, tous les circuits du calendrier, 3 saisons par graine) :

- **Sonde A** (`sonde-a2.mts`) : 661 Grands Prix sans joueur ou avec un joueur qui simule ses courses (11 graines). Pour chaque Grand Prix,
  la course vue en direct (`apercuGrandPrix`) est calculée dans l'état exact où l'écran « Regarder » la montre (semaine du Grand Prix, avant
  d'avancer), puis comparée au résultat enregistré ; la course est aussi rejouée tour par tour avec une vingtaine de contrôles à chaque tour.
  Courses mesurées : 71 avec averse, 49 parties sous la pluie, 361 voitures de sécurité, 342 VSC, 27 drapeaux rouges, 1 269 abandons,
  18 106 arrêts.
- **Sonde B** (`sonde-b.mts`) : 84 Grands Prix joués par un joueur (6 écuries, modes manuel et assisté) qui donne 1 290 ordres au hasard
  (arrêt, consignes, rester dehors, garder les pneus, aileron, nouvelle fin de course, choix de duel gardé ou non, consigne d'équipe, plans).
  Après chaque ordre, le tour déjà vu est recalculé ; à la fin, tous les tours déjà vus sont recalculés une seconde fois.
- **Sonde C** (`sonde-c.mts`) : consignes d'équipe données pour le tour suivant quand deux coéquipiers se suivent (232 essais).

Scripts et résultats : `/tmp/claude-0/s/001481905409/scratchpad/audit-course/` (sondes, scripts de diagnostic `diag-*.mts`, fichiers
`a2-*.json`, `b-*.json`, `c-*.log`). Exemple : `npx tsx sonde-a2.mts <copie du code> 7 3 sortie.json`.

## Constats, classés par gravité

### Élevée

**G1 — La course vue en direct n'est pas le résultat enregistré quand deux Grands Prix se suivent (semaines consécutives).** Vérifié.

- Mesure : 42 Grands Prix sur 661 (6 %) ont un classement enregistré différent de l'arrivée vue en direct ; 40 de ces 42 sont des Grands
  Prix courus la semaine qui suit le précédent (40 sur 266, soit 15 % des week-ends consécutifs). Écart : vainqueur différent 3 fois,
  podium touché 8 fois, places dans les points 33 fois.
- Cause : le système `equipe.ingenieursPiste` passe **avant** `saison.grandsPrix` dans la semaine (`systems/saison/index.ts:852`). Il fait
  grandir la synergie pilote-ingénieur du Grand Prix précédent (`systems/humain/ingenieurs-piste.ts:253`, `faireGrandirSynergies`). Quand
  le joueur regarde la course, cette croissance n'a pas encore eu lieu ; elle a lieu juste avant le calcul de la vraie course. Elle change
  le calme à la radio (`calmeIngenieur`), la désobéissance (`pDesobeir`), l'estimation de l'usure (`fEstime`) et donc les stratégies.
  Diagnostic par système : l'aperçu ne change qu'après ce système (aucun des systèmes d'économie, qui passent aussi avant, ne le change).
- Reproduction : graine 1, `gp_2027_10` (Silverston, semaine 27, après le Grand Prix de la semaine 26) : places 9 à 11 différentes ;
  graine 1, `gp_2027_20` (Lussail) : places 9 à 12.

**G2 — Pièce fragile trouvée aux essais libres : la course en direct ne la voit pas.** Vérifié.

- Mesure : 2 Grands Prix sur 661 (les deux seuls écarts hors week-ends consécutifs).
- Cause : `essaisLibres(…, appliquer)` (`systems/saison/essais.ts:80`). Dans la vraie course, la pièce fragile trouvée est réparée avant
  le calcul des pannes (la fiabilité remonte : `monoplaces/physique.ts:120`) ; dans l'aperçu (`appliquer = false`) elle reste fragile. De
  plus, le second pilote de l'écurie ne fait plus le même tirage (la condition `fragile && f.chance(…)` court-circuite le tirage), ce qui
  décale son réglage d'essais.
- Reproduction : graine 7, `gp_2029_17` : en direct, le pilote `per_camaro` (Haass) abandonne au tour 13 sur panne ; dans le résultat
  enregistré, il finit 15e (événement `essais.piece` du coéquipier `per_hadjard`, pièce `pce_haas_chassis_10`). Même Grand Prix, graine 4.

### Moyenne

**M1 — Consigne d'équipe en direct : le passé affiché peut changer (même famille que D-364).** Vérifié sur la version 1.99.28.

- Mesure : 5 essais sur 232 changent le tour déjà vu. Les projections des stratèges (`projeter`, `course-piste.ts:878`) copient toute la
  liste des consignes d'équipe, y compris celles données plus tard par le joueur.
- Reproduction : graine 8, `gp_2027_04` (Sakir), tour 19 ; graine 8, `gp_2027_06` (Miamy), tours 31 et 35 ; graine 7, `gp_2027_04`, tour 23.
- **Correction en cours dans le dossier de travail** (session tierce, non validée, `course-piste.ts` juste après la ligne 885 : filtre
  `x.tour <= e.tour + 1`). Contre-mesure sur ce dossier : 0 essai sur 215. Il faudra ajouter un test (graines ci-dessus) avant de la livrer.

**M2 — Le muret de l'IA garde des intermédiaires sur une piste sèche jusqu'à l'arrivée.** Vérifié.

- Mesure : dans 29 des 71 courses avec averse (41 %), des voitures de l'IA roulent au moins 8 tours en intermédiaires ou en pneus pluie sur
  piste sèche (humidité < 0,15) ; 174 voitures concernées, il reste en moyenne 12 tours quand la sonde le relève, et souvent elles finissent
  la course ainsi.
- Cause : le radar (`course-piste.ts:1118`) ajoute une erreur puis la borne à 0 : sur une piste sèche, une erreur négative donne 0 mais une
  erreur positive donne de l'humidité. La prévision est donc **toujours biaisée vers la pluie** quand la piste est sèche (à 6 tours,
  environ +0,12 en moyenne, et 0,25 ou plus une fois sur cinq). `rentableMeteo` (`course-piste.ts:1129`) suppose ensuite que la dernière
  prévision dure 6 tours de plus et compte très cher le risque de sortie en pneus secs sur piste humide : le passage aux pneus secs n'est
  jamais « rentable ».
- Reproduction : graine 1, `gp_2027_03` (Suzuca), pilote `per_russel` : intermédiaires montés au tour 36, piste à 0 dès le tour 42, il
  finit la course (tour 53) en intermédiaires ; trace : radar à 0,13–0,32 alors que la piste est à 0, gain calculé négatif ou sous le
  seuil à chaque tour. Le même biais touche le radar montré au joueur et les projections des stratèges.

**M3 — Un arrêt prévu monte le pneu prévu au départ, même s'il ne convient plus à la piste.** Vérifié.

- Mesure : 20 arrêts de l'IA montent des intermédiaires sur piste sèche (humidité 0), dans 3 courses parties sous la pluie ; 86 cas de deux
  arrêts à 1 ou 2 tours d'intervalle dans 21 courses (dont des arrêts pour pneus secs un tour avant l'arrivée de la pluie, puis un arrêt pour
  intermédiaires au tour suivant).
- Cause : l'arrêt prévu (`tempsDuTour`, `course-piste.ts:346`) monte `composes[relais + 1]` sans regarder l'humidité ; pour une course
  partie sous la pluie, le plan du départ ne contient que des pneus de pluie (`course-piste.ts:1372`). La réaction à la météo attend son
  délai, puis M2 l'empêche de changer.
- Reproduction : graine 5, `gp_2028_03` (Suzuca), `per_noris` : piste sèche dès le tour 25, arrêt prévu au tour 27 pour des intermédiaires
  neufs, nouvel arrêt au tour 29 pour des pneus moyens (même cas pour 8 autres voitures).

**M4 — La règle des deux composés sur piste sèche ne s'applique pas aux ordres du joueur en course.** Vérifié.

- Mesure : 5 courses sur 84 avec ordres au hasard finissent avec un seul composé sec (par exemple « moyen » sans arrêt, ou
  « moyen-moyen-moyen ») ; l'IA, jamais (0 sur 661).
- Cause : la nouvelle fin de course (`planRestant`) et l'arrêt avec pneu imposé ne vérifient pas la règle (`direct.ts:41-52` ;
  `course-piste.ts:799`) ; si moins de 10 tours restent, `replanifier` (`course-piste.ts:1240`) garde le pneu imposé sans la règle.
- Reproduction : graine 12, `gp_2027_02` (Shangai), `per_hammilton` en mode manuel : course finie en pneus moyens seulement, sans arrêt
  (vraisemblablement par l'ordre « nouvelle fin de course sans arrêt » tiré au hasard). C'est une faille que le joueur peut exploiter ; la règle reste à trancher (refus de l'ordre, ou pénalité).

### Faible

- **F1 — Ordre de course incohérent avec les temps, pendant un tour.** Vérifié. 89 fois dans 78 courses, jusqu'à 0,53 s ; jamais à
  l'arrivée (aucun classement final touché). Cause : une voiture qui double des voitures dans la voie des stands est placée devant elles,
  puis son temps est relevé derrière la voiture encore devant (`course-piste.ts:505-512`), ce qui peut la mettre derrière en temps une
  voiture qu'elle a passée. Effet visible : écart négatif affiché en direct. Graine 1, `gp_2027_10`, tour 45 (`per_strol` et `per_saintz`).
- **F2 — Les projections oublient les ordres passés du joueur.** Lu dans le code, effet pas mesuré. Depuis D-364, la projection ne
  garde que les ordres du tour suivant (`course-piste.ts:900`) : les consignes que le joueur a fixées plus tôt (attaque, défense, batterie)
  ne sont plus « protégées » dans la projection (`consignesDuelIA` les reprend), et le choix de duel gardé est perdu. Les estimations des
  stratèges et les propositions faites au joueur en mode assisté sont un peu fausses. Correction simple : garder `o.tour <= e.tour + 1`.
- **F3 — Un ordre peut compter deux fois dans une projection faite pendant le tour.** Lu dans le code. Les projections lancées par le
  stratège pendant le tour `t` rejouent les ordres du tour `t`, déjà appliqués : « rester dehors N tours » y vaut 2 N tours.
- **F4 — Validations du moteur plus larges que l'écran.** Vérifié. `course.strategie` est accepté en pleine course tant qu'aucun ordre
  n'a été donné après le tour 1 (6 fois sur 6 au tour 5, le passé change ; `direct.ts:141`) ; `course.ordre` et `course.consigneEquipe`
  acceptent un tour déjà couru. L'écran ne le permet pas.
- **F5 — Cause d'abandon.** Lu dans le code, jamais observé. Une voiture tirée pour une panne plus tard, qui sort de piste avant, est
  enregistrée en « mécanique » (`index.ts:490`, `course-piste.ts:414`).
- **F6 — Humidité connue un tour plus tôt par la réaction automatique.** Lu dans le code ; c'est peut-être voulu. La réaction
  automatique (IA et voitures du joueur en mode assisté) lit l'humidité du tour à venir (`reagirMeteo`, `replanifier`), les propositions
  faites au joueur lisent celle du tour fini (`propositions.ts:50`).

## Ce qui a été contrôlé sans anomalie

Sur 661 + 84 courses et tous leurs tours : aucun temps négatif ni non fini, aucune voiture arrêtée qui repart, jamais deux arrêts dans un
tour ni d'arrêt au dernier tour, batterie toujours entre 0 et le maximum, aucun pilote classé deux fois, places continues, points conformes
au barème, aucun abandon classé, écarts croissants à l'arrivée, course rejouée tour par tour identique à l'aperçu (déterminisme), relais qui
couvrent toujours la course. Aucun pneu sec monté hors de la dotation (les « 3 trains durs » relevés sont un train déjà utilisé remonté,
permis). Les tours très courts relevés sont le dédoublement sous voiture de sécurité (voulu). Consigne de pneus selon le circuit (D-360) :
tous les appels passent la charge du circuit. Ordres d'arrêt, consignes, rester dehors, garder les pneus, aileron, nouvelle fin de course,
choix de duel, plans : aucun ne change le passé (environ 1 200 ordres).

## Options de correction

**G1 et G2 (ce qui est vu doit être ce qui compte)**

1. Faire grandir la synergie à la fin du Grand Prix (dans la vraie course) et non au début de la semaine suivante ; pour les essais, que
   l'aperçu calcule la pièce trouvée comme la vraie course (même tirage dans les deux cas, pièce comptée comme réparée sans l'écrire).
   Joueur : la course regardée est toujours le résultat. Coût faible. Risque : les parties sans joueur changent un peu (même graine, autre
   résultat) : rapport comparé D-076 nécessaire.
2. Placer `equipe.ingenieursPiste` après `saison.grandsPrix`. Plus simple, mais un ingénieur affecté dans la semaine d'un Grand Prix ne
   compterait qu'à la course suivante (le commentaire de D-302 voulait l'inverse), et G2 reste à corriger à part.

Recommandation : option 1, avec un test « aperçu complet = résultat » sur des week-ends consécutifs et une pièce fragile.

**M2 et M3 (météo)**

1. Radar sans biais (erreur qui ne pousse pas toujours vers la pluie quand la piste est sèche) et, à chaque arrêt prévu, pneu choisi selon
   la piste du moment. Joueur : radar plus juste ; l'IA cesse ses courses en intermédiaires sur le sec. Risque : change le muret de D-269,
   donc les résultats sous la pluie : à mesurer.
2. Seulement le choix du pneu à l'arrêt prévu (M3). Coût minime, mais M2 reste.

Recommandation : option 1, mesurée sur les courses avec averse.

**M4 (deux composés)** : au porteur de choisir entre refuser l'ordre qui rend la règle impossible (comme pour la stratégie de départ) ou
appliquer une pénalité à l'arrivée, la même pour tous.

## Incertain

- La fréquence de G2 dépend des pièces fragiles et des programmes d'essais ; elle peut être plus haute pour un joueur qui programme des
  essais de pièce.
- F2 et F3 sont lus dans le code ; leur effet sur les décisions n'a pas été mesuré.
- Les comptes de M2 et M3 viennent de seuils choisis pour la sonde (humidité < 0,15 pendant 8 tours ; arrêts à 2 tours au plus).
