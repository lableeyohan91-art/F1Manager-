# Lot 4, point A1 : des consignes qui dépendent du circuit — enquête (22/12/2026)

Mesures **indicatives** (D-120). Aucun fichier du dépôt modifié. Scripts, données et tableaux : `/tmp/claude-0/s/001481905409/scratchpad/lot4/`.

## En tête : décisions validées touchées

- **Option 1 (information seule)** : ne touche aucune décision validée.
- **Option 2 (usure selon le circuit)** : touche le **calage D-263 point 1 (k6 et k7, VALIDÉE)**. Ce calage dit : « la consigne conservatrice
  ne gagne pas en conditions nominales », et l'agressive ne gagne pas si on la garde toute la course. Avec l'option 2, ces deux règles
  restent vraies **en moyenne sur le calendrier**. Mais ménager les pneus gagnerait sur les circuits très usants, et les pousser
  gagnerait sur les circuits peu usants. C'est ce que demande A1 (D-260, VALIDÉE). C'est aussi ce que le rapport D-263 jugeait
  acceptable (« utile sur 4 à 6 circuits sur 20 »). Il faut quand même l'accord du porteur.
- **Fiche A1** : elle prévoit qu'un directeur sportif compétent de l'IA applique parfois le conseil. Je recommande de **ne pas coder
  cette clause** au début (voir § 4). Ne pas la coder modifie la conception validée : c'est à signaler au porteur.
- D-262 (handicap « Simuler »), D-309 C et D-260 C1 ne sont touchés par aucune option.

## 0. La mesure la plus récente : environ +7 %

- **Bilan du testeur du 20/12** (`docs/echanges/2026-12-20-bilan-testeur-v19915-audy-10-saisons.txt`, version 1.99.15, Audy, 800 GP
  joués) : en course, le joueur fait **+7 %** de points face à l'IA (6 315 contre 5 885). Il faisait +3 % au 13/12. Le rapport D-343 reprend
  ce chiffre.
- **Mon banc le recoupe** (version actuelle). Un joueur en mode assisté qui accepte les conseils recommandés (profil P de la campagne G)
  fait **+7,0 %** de points face à l'automatique. C'est la moyenne de Haass (+2,3 %, 16 graines), Alpyne (+12,8 %, 8 graines) et
  Wiliams (+5,8 %, 8 graines), sur 1 280 courses-pilotes. Il gagne +0,13 ± 0,11 place par course, finit mieux dans 16 % des courses et
  moins bien dans 14 %.
- Le +52 % de D-309 compte aussi le développement de la voiture. Ce n'est pas un chiffre de course seule.

## 1. Les consignes qui existent, et ce que fait l'automatique

**Avant la course.** La commande est `course.consignes` (`course-tours.ts`, l. 197-214). Elle est réservée au team principal et au
directeur sportif. Les consignes valent « jusqu'à nouvel ordre », donc aussi pour les courses suivantes. L'écran Équipe propose la
conduite, les pneus, le carburant et la batterie (agressive / neutre / conservatrice) et la charge de carburant. Le moteur accepte en plus :
duel, attaque, défense, plan et réponse de duel (`types.ts`, l. 846-860). La conduite et les pneus changent l'usure **avant** le choix de
la stratégie (`facteurUsure`, `index.ts`, l. 310) : un pilote qui ménage ses pneus peut se voir proposer un arrêt de moins.

**Pendant la course.** Les ordres (`OrdreCourse`) changent les mêmes consignes. Ils donnent aussi les arrêts (prolonger, rester,
aileron), le panneau de duel et la nouvelle fin de course.

**L'automatique** (IA, et joueur qui ne fixe rien) :
- Il ne donne **jamais** de consigne d'avant-course : toutes ses voitures roulent en neutre (`index.ts`, l. 306, `CONSIGNES_NEUTRES`).
  Rien dans le moteur ne met l'IA en conduite ou en pneus autres que neutres (vérifié par recherche dans le code).
- Le muret gère la lutte à chaque tour (`consignesDuelIA`, `course-piste.ts`, l. 700-755). Il ne réagit qu'avec la probabilité
  `reactionMuret`, qui dépend de la compétence de son directeur sportif (D-260 A2). Ce qu'il règle :
  - batterie dépensée dans les derniers tours, rechargée en douceur hors lutte sous 2 unités ;
  - assistance en duel seulement en lutte ;
  - attaque forte à moins d'1 s de la voiture de devant ;
  - défense « toujours » dans les 30 derniers % de la course si une voiture suit à moins d'1 s.
- Le stratège décide de l'undercut, de la couverture, des arrêts sous neutralisation et des changements de pneus pour la météo, selon
  son style et sa compétence.
- **Constat en marge (lu dans le code, pas mesuré) : des consignes d'avant-course sont effacées au départ.** Au premier tour
  (`course-piste.ts`, l. 708-716), l'attaque, la défense et le duel d'avant-course sont effacés, et la batterie « conservatrice » repasse
  en neutre. Cela vaut pour toute voiture qui n'est ni en mode manuel ni en course simulée, donc aussi pour le joueur en mode assisté.
  À l'écran, choisir avant la course « Batterie : conservatrice » n'a donc pas d'effet en mode assisté. Cela relève de la tâche du lot 4
  « moins d'ordres sans effet ».

## 2. Le gain de chaque consigne dépend-il du circuit ? (mesuré)

**Banc** (`banc-a1.mts`). Pour chaque Grand Prix 2027, la même course est rejouée avec la consigne gardée toute la course, puis comparée
à l'automatique : mêmes tirages, rien n'est écrit dans le monde. Volume : 30 graines × 20 GP × 5 écuries (Haass, Alpyne, Wiliams, Audy,
Mercédes), soit 6 000 courses-pilotes par consigne, dont 5 360 sur le sec. Écart type d'une course : environ 2 à 3 places. Les
consignes de conduite, de pneus, de carburant et de charge sont données avant la course ; l'attaque et la défense par un ordre au tour 1,
puisque celles d'avant-course sont effacées au départ.

Chaque case donne les places gagnées par course (+ = mieux), avec un intervalle à 95 %, puis entre parenthèses l'écart de points.
Courses sèches.

| Consigne gardée toute la course | Tous circuits | Dépasser facile (1-2), n = 3 530 | Moyen (3), n = 260 | Difficile (4-5), n = 1 570 |
|---|---|---|---|---|
| Conduite conservatrice | −0,20 ± 0,06 (−7 %) | −0,38 ± 0,07 (−11 %) | +0,38 ± 0,34 (+4 %) | +0,12 ± 0,13 (−0 %) |
| Conduite agressive | −0,43 ± 0,08 (−8 %) | −0,16 ± 0,09 (−1 %) | −0,90 ± 0,37 (−23 %) | −0,96 ± 0,16 (−19 %) |
| Pneus conservateurs | −0,30 ± 0,06 (−10 %) | −0,54 ± 0,07 (−15 %) | +0,15 ± 0,30 (−5 %) | +0,17 ± 0,12 (−0 %) |
| Pneus agressifs | −0,30 ± 0,07 (−7 %) | +0,01 ± 0,08 (+1 %) | −0,85 ± 0,33 (−29 %) | −0,90 ± 0,14 (−21 %) |
| Conduite et pneus conservateurs | −0,57 ± 0,07 (−18 %) | −0,97 ± 0,08 (−25 %) | +0,32 ± 0,36 (−1 %) | +0,19 ± 0,15 (−5 %) |
| Carburant économe | −0,70 ± 0,05 (−17 %) | −0,88 ± 0,07 (−21 %) | −0,25 ± 0,25 (−11 %) | −0,36 ± 0,09 (−10 %) |
| Carburant poussé | −0,51 ± 0,06 (−9 %) | −0,66 ± 0,07 (−11 %) | −0,38 ± 0,27 (−6 %) | −0,21 ± 0,10 (−5 %) |
| Charge réduite | −0,51 ± 0,05 (−10 %) | −0,64 ± 0,07 (−12 %) | −0,35 ± 0,25 (−5 %) | −0,25 ± 0,08 (−6 %) |
| Attaque forte (ordre au tour 1) | +0,00 ± 0,02 (−0 %) | −0,01 ± 0,03 | +0,04 ± 0,09 | +0,02 ± 0,03 |
| Attaque basse (ordre au tour 1) | −0,39 ± 0,05 (−7 %) | −0,47 ± 0,06 | −0,42 ± 0,22 | −0,21 ± 0,08 |
| Défense « toujours » (ordre au tour 1) | −0,03 ± 0,04 (−1 %) | +0,00 ± 0,05 | −0,02 ± 0,22 | −0,11 ± 0,07 |
| Défense « rythme » (ordre au tour 1) | −0,10 ± 0,03 (−3 %) | −0,12 ± 0,04 | −0,05 ± 0,13 | −0,05 ± 0,05 |
| Pneus conservateurs au tour 1 (la stratégie ne change pas) | −0,27 ± 0,05 (−8 %) | −0,44 ± 0,07 | +0,14 ± 0,24 | +0,06 ± 0,09 |

Même mesure, rangée par dégradation des pneus du circuit :

| Consigne | Dégradation faible (1-2), n = 1 640 | Moyenne (3), n = 2 090 | Forte (4-5), n = 1 630 |
|---|---|---|---|
| Conduite conservatrice | −0,39 ± 0,11 (−11 %) | +0,03 ± 0,11 (−2 %) | −0,29 ± 0,11 (−9 %) |
| Conduite agressive | −0,31 ± 0,14 (−3 %) | −0,67 ± 0,13 (−14 %) | −0,26 ± 0,13 (−5 %) |
| Pneus conservateurs | −0,49 ± 0,11 (−11 %) | −0,06 ± 0,11 (−6 %) | −0,40 ± 0,11 (−14 %) |
| Pneus agressifs | −0,06 ± 0,12 (+1 %) | −0,60 ± 0,12 (−16 %) | −0,16 ± 0,12 (−3 %) |

Le détail par circuit (20 circuits, 150 à 190 courses chacun) et par écurie est dans `analyse-complete.md`.

**Ce qu'on en tire :**

1. **Aucune consigne gardée toute la course ne gagne en moyenne.** L'objectif de D-263 tient.
2. **Ce qui dépend vraiment du circuit, c'est la difficulté de dépasser, pas l'usure.**
   - Là où dépasser est difficile (difficulté 3 à 5), ménager les pneus avant la course gagne un peu : +0,15 à +0,19 place. Les
     consignes agressives y perdent environ 0,9 place.
   - Là où dépasser est facile, c'est l'inverse : ménager coûte 0,4 à 1 place, pousser les pneus ne coûte rien.
   - Le mécanisme est mesuré (`arrets.md`). Sur un circuit difficile, ménager fait parfois choisir un arrêt de moins (10 à 22 % des
     courses), et ces courses-là rapportent +1,4 à +2,4 places. Pousser fait parfois ajouter un arrêt, qui coûte 2,3 places. Sur un
     circuit facile, le rythme perdu se transforme en places perdues.
3. **L'usure du circuit ne crée presque pas de dépendance**, pour une raison de structure. Calcul de rythme pur (`analytique.csv`,
   meilleure stratégie avec et sans la consigne) : les pneus conservateurs perdent 7 à 14 s par course sur **tous** les circuits, Sakir
   comme Monacco. Quand l'usure monte, le stratège raccourcit les relais, et le gain d'une usure réduite de 9 % ne croît que comme la
   racine carrée de l'usure. Allonger seulement la vie avant la falaise n'y change rien non plus : un essai à +15 % ou +30 % de vie, fait
   sur une copie du moteur, ne fait gagner aucun arrêt (`analytique3.mts`).
4. **L'effet dépend de la place de l'écurie.** Sur les circuits difficiles, ménager les pneus rapporte au milieu de grille (Haass +0,30
   place, Alpyne +0,20, Wiliams +0,21) et coûte à l'écurie de tête (Mercédes −0,22). Comme les points se concentrent chez Mercédes, la
   moyenne en points tombe à 0.

## 3. Une règle simple tirée des données du circuit, et sa mesure

**Recherche de la règle** (`regles.py`). J'ai testé plusieurs centaines de règles à un seuil sur une seule donnée du circuit : dégradation, risque
d'accident, difficulté de dépasser, chaleur, usure. Les seuils ont été choisis sur les graines 1 à 15, puis contrôlés sur les
graines 16 à 30.
- La meilleure : « **pneus conservateurs avant la course si dépasser est difficile (3 ou plus)** ». Elle fait +0,05 place par course à
  l'apprentissage et +0,04 ± 0,05 au contrôle, avec −0,3 % et −1,5 % de points (toutes écuries).
- Pour comparer, une liste « la meilleure consigne de chaque circuit » apprise sur les graines 1 à 15 (ce qu'on s'interdit dans le jeu)
  tombe à **−1,3 %** au contrôle. Hors de la difficulté de dépasser, les écarts entre circuits ne sont que du bruit.

**Mesure de la règle avec un joueur simulé** (`banc-p.mts`). Il s'agit du profil P de la campagne G (mode assisté, conseils
recommandés acceptés, au plus 4 décisions au choix), avec ou sans la règle. Mêmes graines, mêmes tirages, saison 2027.

| Écurie (graines) | P face à l'automatique | P + règle face à l'automatique | P + règle face à P | Mieux / pire (P + règle face à l'automatique) |
|---|---|---|---|---|
| Haass (16) | +2,3 % | **+10,8 %** | +8,3 % (+0,17 ± 0,13 place) | 25 % / 21 % |
| Alpyne (8) | +12,8 % | +15,5 % | +2,4 % (+0,08 ± 0,17) | 25 % / 18 % |
| Wiliams (8) | +5,8 % | +2,9 % | **−2,7 %** (−0,02 ± 0,12) | 21 % / 16 % |
| **Moyenne des 3** | **+7,0 %** | **+9,7 %** | **+2,6 %** (+0,10 ± 0,08 place) | 24 % / 19 % |

La règle seule, sans le mode assisté, fait : Haass +3,1 %, Alpyne +2,2 %, Wiliams −0,4 %.

**Lecture :**
- La règle donne en moyenne **+2,6 points de %**. Elle s'applique sur 7 circuits sur 20 en 2027 : Albert Parc, Gilles-Villeneuves,
  Monacco, Spielbergh, Hungarorring, Marinna Bay et Interlagoss.
- Elle mène le total à environ +10 %, mais seulement de justesse, et le résultat n'est pas solide : la règle gagne chez Haass, ne gagne
  presque rien chez Alpyne et perd chez Wiliams.
- **Objectifs non atteints** : « pire dans 15 % des courses au plus » (19 %) ; un gain net pour chaque écurie.

## 4. La plus petite modification du moteur qui crée cette dépendance

### Option 1 — Aucune modification du moteur : un conseil d'avant-course tiré de la difficulté de dépasser

- **Pour le joueur** : une ligne du briefing (`briefingCourse`, `propositions.ts`). Par exemple : « Dépasser est difficile ici : si nous
  partons dans le peloton, ménager les pneus avant le départ peut faire gagner un arrêt. » Elle s'appuie sur la donnée
  `difficulteDepassement` et sur la place de départ (la règle « dépasser difficile et départ au-delà de la 5e place » donne les mêmes
  résultats). Aucune liste écrite en dur.
- **Mesure** : +2,6 points de % (de +7,0 à +9,7 %) ; pas solide d'une écurie à l'autre (Wiliams −2,7 %).
- **Pour l'IA** : rien ne change. Pas de risque pour les dynasties.
- **Coût** : petit (un texte, un test).
- **Risques** : gain faible et changeant ; le conseil se trompe pour une écurie de tête.

### Option 2 (recommandée) — L'effet de la consigne de pneus suit l'usure du circuit

**La formule.** La « charge » du circuit est la partie circuit de l'usure, déjà calculée dans `facteurUsure` :
charge = (dégradation ÷ 3)^1,5 × (1 + 0,015 × (température du mois − 25 °C)). Elle n'a pas d'unité. Elle vaut 1 pour une dégradation
de 3 à 25 °C, 0,19 pour Monacco et environ 2,6 pour Lussail en été.

Le multiplicateur d'usure de la consigne de pneus devient :
- pneus conservateurs : 0,91 − 0,17 × (charge − 1), borné entre 0,62 et 0,97 ;
- pneus agressifs : 1,20 + 0,15 × (charge − 1), borné entre 1,08 et 1,45.

À charge 1, rien ne change (valeurs k6 et k7). Le rythme des consignes et la conduite restent tels quels. L'idée, réaliste : ménager ses
pneus sert là où ils chauffent et s'usent, et ne sert à rien sur un circuit qui ne les use pas.

**Les fichiers.**
- `src/engine/balance/course.ts` : une nouvelle constante `PNEUS_SELON_CIRCUIT`, valeurs PROVISOIRES (D-120) :
  - `penteConservatrice: 0.17` (baisse du multiplicateur par unité de charge) ;
  - `usureConservatriceMin: 0.62`, `usureConservatriceMax: 0.97` (bornes du multiplicateur, sans unité) ;
  - `penteAgressive: 0.15` (hausse du multiplicateur par unité de charge) ;
  - `usureAgressiveMin: 1.08`, `usureAgressiveMax: 1.45` (bornes, sans unité) ;
  - `chargeReference: 1` (sans unité).
- Une seule fonction, `usureConsignePneus(niveau, charge)`, lue par :
  - `facteurUsure` (`course-tours.ts`) ;
  - `facteurConsigneUsure` (`course-piste.ts`) : la charge passe par le partant, dans un nouveau champ calculé dans `index.ts` ;
  - les vies de pneus affichées (`propositions.ts`, l. 182 et 308 ; `course-piste.ts`, l. 897).
- Aucun nouvel état sauvegardé, donc pas de migration. Il faut un test unitaire, et le terme « charge du circuit » à ajouter au
  glossaire.

**Mesure** (prototype appliqué dans le banc, en mémoire, sans toucher au dépôt ; mêmes graines) :
- Consignes gardées toute la course (6 000 courses) :
  - pneus conservateurs sur dégradation forte : **+0,34 ± 0,12 place (+7 %)**, contre −0,40 aujourd'hui ;
  - pneus agressifs sur dégradation faible : **+0,25 ± 0,11 (+9 %)**, contre −0,06 ;
  - en moyenne, les deux perdent encore (−0,14 et −0,38 place), donc D-263 tient en moyenne.
- Règle lisible « **pneus conservateurs si dégradation 4 ou 5, agressifs si dégradation 1 ou 2** » (sans seuil appris), automatique +
  règle : +0,17 ± 0,05 place, +4,4 % de points. Le gain est positif pour les 5 écuries : Haass +3,4 %, Alpyne +17 %, Wiliams +4,6 %,
  Audy +13 %, Mercédes +3,4 %.
- Joueur P + règle face à l'automatique : **+21,6 %** (Haass +10,5 %, Alpyne +41,6 %, Wiliams +12,5 %). Face à P : +13,3 %, mais
  seulement +0,10 ± 0,11 place, ce qui n'est pas significatif en places. Mieux 29 %, pire 24 %.
- Avec 8 graines, le chiffre d'Alpyne est très incertain.

**Pour l'IA.** Elle reste neutre, et le multiplicateur neutre vaut 1 quelle que soit la charge. Une partie sans joueur est donc
**identique** à aujourd'hui : dynasties, hiérarchie et champions ne changent pas. C'est une déduction tirée du code, à confirmer par
le test d'empreinte des parties sans joueur.

**La clause de la fiche** (l'IA applique le conseil si son directeur sportif est compétent). Si on la code, une écurie de l'IA qui
appliquerait toujours la règle gagnerait environ +0,17 place par course (Mercédes +3,4 % de points). Avec une chance p selon la
compétence, le gain serait d'environ p × cela. Les écuries de tête ont en général de bons directeurs sportifs : cela renforcerait un peu
les dynasties. Il faudrait alors une mesure de 10 graines × 10 saisons (D-076).

**Coût** : moyen (moteur, briefing, tests, mesure D-076).

**Risques** :
- Touche D-263 k6 et k7 (voir l'en-tête).
- « Pire » reste à 24 %, au-dessus de l'objectif de 15 %.
- Sur les circuits de dégradation 5 et par temps chaud, ménager réduit l'usure de 38 %, ce qui est fort.
- Le profil « prise de risque » reste perdant (pneus agressifs −0,38 place en moyenne). Le profil « mauvais » perd un peu moins sur les
  circuits usants. C'est une estimation : ces deux profils n'ont pas été rejoués.

### Option 3 — Les deux

L'option 2, avec un briefing qui donne aussi la difficulté de dépasser. Règle « conservateurs si dépasser 3 ou plus ou dégradation 4 ou
plus ; agressifs si dégradation 2 ou moins et dépasser 2 ou moins », automatique + règle (prototype) : +0,22 ± 0,06 place, +3,5 % de
points, mais pire 25 %. Plus riche, mais moins lisible.

**Ma recommandation** (je propose, le porteur tranche) :
- l'option 2 avec l'IA neutre (sans la clause du directeur sportif) ;
- un briefing qui donne la charge du circuit en mots (« les pneus vont souffrir / peu souffrir ») et rappelle la difficulté de dépasser ;
- corriger au passage les consignes d'avant-course effacées au départ ;
- les consignes d'avant-course valant aussi pour les courses suivantes, le conseil devrait proposer une consigne « pour cette course
  seulement », ou rappeler de la remettre en neutre.

## Ce qui reste incertain

- Une seule saison (2027, les 20 mêmes circuits). Les 10 circuits du vivier hors calendrier 2027 ne sont pas mesurés.
- Le joueur simulé : 8 graines pour Alpyne et Wiliams, ce qui est bruité. Audy et Mercédes n'ont pas été rejoués avec le joueur.
- Le prototype de l'option 2 a été fait dans le banc (multiplicateur posé avant chaque Grand Prix). Les projections du stratège en
  course utilisent donc la même valeur, mais rien n'a été codé ni testé dans le jeu.
- Pas de mesure de saisons complètes, ni des dynasties avec la clause du directeur sportif.
- Les pentes 0,17 et 0,15 ne sont pas optimisées. Un premier essai à 0,08 et 0,10 ne suffisait pas (pneus conservateurs sur dégradation forte : −0,11 place).
