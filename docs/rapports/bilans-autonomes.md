# Bilans courts du mode autonome (D-353)

## Version 1.99.34 — 27/12/2026 (en ligne)

**Ce qui change** (D-368, « mesurer puis publier ») : une écurie de tête ne perd plus un emplacement de recherche avant la fin de saison
(le conseil du directeur technique au joueur suit la même règle).

**Mesure** (64 parties × 10 saisons sans joueur, `docs/rapports/recherche-tete-d368/rapport.md`) : séries de 5 titres d'affilée
1 → 4 sur 64 (objectif ≤ 16 : atteint) ; grandes écuries en 2034-2036 6,87e → 6,54e ; au moins une grande dans le top 3 en 2036 :
50 % → 69 %. Défavorable : champions différents 5,5 → 5,1 ; petites écuries 5,12e → 5,46e. Effet modeste : la chute des grandes est
retardée d'un à deux ans, pas supprimée (coût fixe des grandes : à étudier avec le porteur).

**Contrôles** : suite complète 882 sur 882 ; partie sans joueur changée (attendu) : graine 1 `7f24ecebaa488ea9`, graine 7
`db0c27a0339e4d7b`.

## Version 1.99.33 — 27/12/2026 (en ligne)

**Ce qui change pour vous** (aides retenues sur le bilan du testeur, D-368)
- Aileron abîmé sans arrêt prévu : comparaison « rester en piste » / « arrêt exprès » (pneus neufs non comptés, c'est écrit).
- Voiture de sécurité : sous VSC, places perdues tout de suite (environ) ; sous voiture de sécurité, explication (peloton regroupé,
  chiffre impossible à prévoir de façon fiable).
- « Batterie presque vide » ne ralentit plus la course.
- Rappel « Vous pouvez ajouter X M€ à la voiture cette année », borné par la trésorerie (20 M€ gardés) ; rien en fin de saison.
- Avant une réforme : vos recherches pour la réforme face à celles des rivaux.

**Contrôles** : l'agent qualité a trouvé 5 défauts dans la première version (dont un rappel budgétaire qui proposait plus que la
trésorerie) ; corrigés avant publication. Suite complète 881 sur 881. Non testé automatiquement : les textes de la course (aileron,
voiture de sécurité, batterie).

## Version 1.99.32 — 27/12/2026 (en ligne)

- Radar des qualifications : plus de fausse alerte de pluie sur une séance sèche (avant, environ une fois sur 9 par pilote, la première
  sortie était avancée pour rien). Même correction que le radar de course (D-367).
- Retour de la retraite : un seul par carrière, confirmé par le porteur.
- Contrôles : suite complète 878 sur 878.

## Version 1.99.31 — 25/12/2026 (en ligne)

**Ce qui change pour vous** (D-367, comparaison aux vraies courses : `docs/rapports/intermediaires-sec/rapport.md`)
- Intermédiaires sur piste sèche : environ 12 % du tour perdu (avant 3,5 %) ; pneus pluie 18 % (estimé).
- Radar juste sur piste sèche : il ne prévoit plus de pluie qui ne vient pas.
- IA : à un arrêt prévu, pneu adapté à la piste ; elle repasse aux pneus secs quand la piste sèche.

**Mesure** (77 courses avec averse, mêmes graines) : voitures de l'IA 8 tours ou plus en pneus de pluie sur le sec 200 → 3 ;
défavorable : arrêts par voiture 1,49 → 1,66, arrêts rapprochés 54 → 58. Partie sans joueur changée (attendu).

**Contrôles** : suite complète 876 sur 876.

## Version 1.99.30 — 25/12/2026 (en ligne)

**Ce qui change pour vous** (vos décisions sur l'audit, D-366)
- Finir une course sur le sec sans deux types de pneus secs différents : disqualification à l'arrivée, pour tous (l'IA ne
  l'enfreint jamais : partie sans joueur identique).
- Un seul retour de la retraite par carrière (j'ai compris « un max » ainsi ; à corriger si vous vouliez un âge maximal).
- Réservistes payés comme des réservistes : le mieux payé passe d'environ 18 M€ à 1,5 M€ ; toutes les écuries gardent le leur.
- Vérifié : les intermédiaires sur le sec coûtent déjà environ 3 s par tour.

**Contrôles** : suite complète 872 sur 873 ; le seul échec (un « 2 » écrit en dur, interdit par les règles du projet) est corrigé et
ses tests repassent ; suite complète non relancée après ce renommage sans effet.

**Format de sauvegarde 68** : les anciennes parties se chargent.

## Version 1.99.29 — 25/12/2026 (en ligne) — audit final

Quatre audits (code, moteur de course, écrans, santé des parties longues) : `docs/rapports/audit-final-2026-12-25/`.

**Ce qui change pour vous**
- La course regardée en direct donne exactement le résultat enregistré, y compris quand deux Grands Prix se suivent (avant : un
  week-end sur sept environ, parfois un autre vainqueur) et quand une pièce fragile est trouvée aux essais.
- Qualifications : envoyer une voiture en piste ne change plus les temps déjà affichés des autres.
- Une consigne d'équipe en direct ne change plus les tours déjà vus.
- Téléphone tenu droit : la fenêtre « Faire une offre » est de nouveau utilisable (à vérifier sur votre téléphone).
- Textes : « d'Audy », « pilote de réserve », 1er / 1re, virgules décimales, « 1 point », pas de rang avant la première course.

**Contrôles** : suite complète 869 sur 869 ; sonde de l'audit sur 3 graines × 60 Grands Prix : 0 écart entre direct et résultat
(10 avant).

**Points défavorables et restes**
- Les grilles de qualifications d'une graine donnée ne sont plus les mêmes qu'avant (tirage repéré autrement, aucune règle changée).
- À trancher par vous (Points ouverts de `docs/decisions.md`) : règle des deux composés contournable par vos ordres ; pneus pluie gardés
  sur le sec par l'IA ; vieux pilotes qui reviennent de la retraite en boucle ; réservistes payés comme des titulaires ; taille de la
  sauvegarde ; derniers points d'écran (M€ avec un point, boutons du duel petits, temps d'arrêt au stand, mots « F1 »).

## Version 1.99.28 — 23/12/2026 (en ligne)

**Ce qui change pour vous**
- Course regardée : un ordre donné au tour N ne change plus les tours déjà affichés. Avant, après une voiture de sécurité, les
  stratèges de l'IA des tours passés « connaissaient » votre ordre à l'avance (10 courses sur 48, 0 après) (D-364).

**Mesure longue joueur contre IA** (24 graines × 10 saisons, Haass, Mercédes, Aston Martyn ; faite avant la correction ;
`docs/rapports/joueur-saisons-long/rapport.md`)
- Joueur appliqué : +22,5 % ± 10,3 de points face à l'IA, mieux sur 20 graines sur 24 ; l'écart ne s'efface pas avec les saisons.
- Objectif +10 % : atteint pour Haass (+33 %), en moyenne pour Aston Martyn (+25 %), **non atteint pour Mercédes (+9,3 %)**.
- Dynasties : pas de hausse avec un joueur (2 parties sur 24 à 5 titres de suite, comme l'IA).

**Points défavorables**
- Graines neuves seules : +10,9 % ± 13,1, donc non démontré à elles seules.
- Mercédes décline au fil des saisons : le joueur y est renvoyé dans 12 parties sur 24.
- Avec Mercédes, le joueur prend plus de titres que l'IA (37 contre 22 sur 240), sans en enchaîner plus de 3 : à surveiller.

**Contrôles** : suite complète, 869 tests sur 869 ; partie sans joueur identique (graines 1 et 7).

## Version 1.99.27 — 23/12/2026 (en ligne)

**Ce qui change pour vous**
- Graphique de la fenêtre Météo : le numéro du tour en cours est écrit au-dessus du trait pointillé.
- Téléphone : bouton météo et croix de fermeture plus faciles à toucher (zone de 44 px, même apparence).

**Contrôles** : suite complète 867 sur 868 ; le test manquant (`jalon-a`, 6 saisons) avait dépassé son délai à cause de la mesure longue
qui tournait en même temps ; relancé seul, il passe. Captures vérifiées sur téléphones et ordinateur.

**En cours** : mesure longue joueur contre IA (10 saisons).

## Version 1.99.26 — 23/12/2026 (en ligne)

**Ce qui change pour vous**
- Quand vous quittez une écurie (renvoi, départ, retraite), l'IA qui la reprend ne garde plus vos consignes de course, votre style de
  stratégie ni vos programmes d'essais (D-363).

**Mesure joueur contre IA** (12 graines × 3 saisons, `docs/rapports/joueur-saisons/rapport.md`)
- Joueur appliqué (mode assisté et consigne de pneus du briefing) : +2,7 % de points (écurie de tête), +9,6 % (milieu de grille).
  Non significatif.
- La consigne de pneus selon le circuit fait l'essentiel de l'avance ; le mode assisté seul est à peine au niveau de l'IA.

**Points défavorables**
- Objectif +10 % non atteint pour l'écurie de tête, non démontré pour le milieu de grille.
- Tout déléguer sans regarder les courses fait nettement moins bien que l'IA : −7,6 % (tête), −39 % (milieu).

**Contrôles** : suite complète, 868 tests sur 868.

**Vos décisions (D-362)** : argent : primes et salaires seulement (déjà possible : salaires des pilotes et des cadres hors plafond, rien
d'ajouté) ; difficulté : après votre test ; noms et portraits : avant publication.

## Version 1.99.25 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Radar en mots** : la barre météo dit « mouillée dans ≈ 3 t. » ou « piste sèche, stable » ; la fenêtre Météo donne le tour en cours
  et « mouillée dès le tour 14 ».

**Contrôles**
- Suite complète : 867 tests sur 867.
- Course sous la pluie : dès le tour 3, « détrempée dans ≈ 6 t. » ; la pluie arrive vers le tour 9-10.

**Points défavorables**
- La prévision reste imparfaite (fiabilité du radar de votre équipe). Pour éviter les fausses annonces, un changement n'est dit que
  s'il tient deux tours prévus de suite, et « humide » n'est jamais annoncé depuis une piste sèche.

**Bilan du plan** : les lots 1 à 5 sont terminés. Le lot 6 (argent utile, difficulté, noms, portraits) attend vos décisions.

## Version 1.99.24 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Course en direct sur téléphone couché** : les boutons « Stratégie » et « Stand » étaient invisibles (cartes pilote coupées). Ils
  sont maintenant en tête de carte ; la colonne des pilotes défile ; l'ingénieur devient une icône 🎧.
- **Alertes météo** (information, jamais d'ordre) : quand les pneus d'un pilote ne conviennent plus à la piste, et un ou deux tours
  avant un arrêt prévu en pneus inadaptés (mode manuel).
- **Textes** : le message météo passe en tête ; « la piste s'assèche, mais reste trop humide pour les pneus secs » ; « pour piste
  humide » dans la fenêtre Stand ; la batterie « conservatrice » d'avant-course n'agit qu'en mode manuel, et l'écran le dit.

**Contrôles**
- Suite complète : 866 tests sur 866.
- Course sous la pluie sur le banc de l'agent interface : première alerte au tour 9 (26 % d'eau) au lieu du tour 11 ; arrêt prévu en
  pneus secs sur piste détrempée signalé 1 à 2 tours avant.
- Affichage vérifié par captures sur deux téléphones simulés et sur ordinateur. Une régression sur ordinateur (« S… ») a été vue et
  corrigée avant publication.

**Points défavorables**
- Rien n'a été essayé sur un vrai téléphone : le vôtre sera le vrai test.
- Le radar ne dit toujours pas en mots dans combien de tours la pluie arrive.

**Prochaine étape**
- Fin du lot 4 : le radar en mots (« mouillée dans environ 3 tours ») et le numéro de tour dans la fenêtre Météo.

## Version 1.99.23 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Écran aéro juste** (D-361) : l'effet prévu d'un projet aéro annonçait trop. Une pièce donne maintenant en moyenne 91 % du gain
  annoncé, contre 81 % avant.

**Contrôles**
- Suite complète : 866 tests sur 866, après un ajustement justifié : le test « plus de budget ne donne pas moins de pièces » tolère
  6 pièces d'écart au lieu de 3. Sur 4 graines, les écarts vont de 0 à 5 pièces, par hasard entre deux parties ; le défaut surveillé
  en ferait perdre environ 45.
- Dynasties : 4 puis 5 parties sur 64 avec cinq titres constructeurs de suite, soit le hasard. Les autres indicateurs ne bougent pas.

**Points défavorables**
- L'IA utilise la même estimation : ses choix de pièces changent un peu (environ 2 % des décisions).
- Les pièces mécaniques donnent 70 % du gain annoncé au lieu de 72 %. Cette correction ne les vise pas : reste à traiter.

**Prochaine étape**
- Lot 4 : rendre visibles les consignes d'avant-course que le muret reprend dès le premier tour (batterie, lutte).

## Version 1.99.22 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Pneus selon le circuit** (D-360, votre accord du 22/12) : « Pneus : conservatrice » protège davantage sur un circuit qui use
  beaucoup, « agressive » coûte moins sur un circuit qui use peu. Le briefing du stratège dit quelle consigne convient et prévient si
  celle d'un pilote est à contre-emploi. Sur un circuit moyen, rien ne change.
- **Rendement constaté** (Technique) : ce que vos derniers projets ont donné, comparé à ce qui était annoncé au lancement.
- **Corrections** : objectif du propriétaire décrit à l'envers, avertissement du conseil après un rachat invisible, seuils du conseil
  faux avec une annonce « viser le titre », recherches du directeur technique incomplètes, dernier palier du président absent du
  bilan, hausse de budget conseillée trop faible, et un bug ancien : ouvrir l'écran Technique pouvait relever votre budget de pièces.

**Contrôles**
- Suite complète : 866 tests sur 866.
- L'IA joue à l'identique de la 1.99.21, au bit près (deux graines, deux saisons).
- Pneus : la mesure sur le vrai code reproduit celle du prototype (18 000 courses identiques sur 18 000).

**Points défavorables**
- Pneus : en suivant le briefing, environ +13 % de points, mais pas de gain net en places, et moins bien que l'automatique une course
  sur quatre (objectif : une sur sept). Une consigne oubliée sur le mauvais circuit coûte plus cher qu'avant, d'où l'avertissement.
- Format de sauvegarde 66 → 67 : migration automatique ; le rendement constaté n'apparaît qu'après quelques projets.

**Prochaine étape**
- **1.99.23** : l'écran aéro annonce juste (gain obtenu / annoncé ×0,81 → ×0,91, sans hausse des dynasties sur 64 parties). Suite de
  tests en cours.
- Puis la suite du lot 4 : rendre visibles les ordres d'avant-course que le muret reprend au premier tour.

## Version 1.99.21 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Casses** : une pièce cassée se remplace dès que l'argent restant suffit. Un moteur usé n'est remonté que s'il tient une course ;
  sinon on achète un neuf. Quand une fabrication est refusée, le message dit quoi faire.
- **« Ce qu'on attend de vous »** (accueil et Direction) : les exigences du conseil, du propriétaire, du président et du sponsor titre,
  avec ce qui se passe si on les rate. Seul le conseil peut vous renvoyer.
- **« Rival au championnat »** : l'écurie juste devant vous, l'écart de points et son évolution.
- **« Débrief »** du directeur sportif après chaque course. **« Bulletin de mi-saison »**.
- **« Ce que ferait votre directeur technique »** (Technique → Projets) : les points où vos réglages diffèrent des siens.

**Contrôles**
- Suite complète : 861 tests sur 861.
- Les nouvelles cartes ne changent rien à la simulation : même monde au bit près, sur deux graines et deux saisons.
- Casses : mesure sur 16 parties de 10 saisons. Les dynasties et les indicateurs ne bougent pas.
- L'agent interface a relu les écrans et trouvé 13 points. Corrigés avant publication : un rang faux dans la carte du rival, l'ordre
  de l'accueil sur téléphone et des textes ambigus.

**Reste ouvert**
- Remesure de la règle « usé seulement s'il tient une course » : en cours, j'ajouterai les chiffres au rapport
  `docs/rapports/d350-352/`.
- Tout ce qui précède est marqué « À RELIRE » (D-354 à D-358).

**Prochaine étape**
- Le « rendement constaté de vos projets » est codé. Il sort avec la prochaine version, car il change le format de sauvegarde.
- Ensuite : la course (lot 4). Un agent mesure circuit par circuit quelles consignes paient vraiment.
- Le travail continue sur la branche `fin-du-jeu`.
