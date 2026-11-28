# Grand chantier gameplay des courses — diagnostic et propositions (29/11/2026)

> Demande du porteur : « rendre les courses passionnantes à jouer », sans rééquilibrage global des voitures, des pilotes ni des
> championnats. Étape 1 (diagnostic) et étape 2 (propositions). **Rien n'est implémenté** : j'attends ta validation (CLAUDE.md).
> Relu : CLAUDE.md, fiches 13a, 13b, 13b+, 13c, 13d, 13e, rapports 13a à 13d et des campagnes A–G, `balance/course.ts`,
> `course-piste.ts`, `course-tours.ts`, `stratege.ts`, `direct.ts`, tests. Mesures nouvelles faites pour ce diagnostic, sans changer
> aucun coefficient.

## 1. Ce que dit vraiment le moteur aujourd'hui (mesures)

| Mesure | Valeur | Ce que ça veut dire |
| --- | --- | --- |
| Longueur du 1er relais prévu / vie du pneu | médiane **1,00** (10 % : 0,58 ; 90 % : 1,64) | la stratégie fait rouler chaque relais **jusqu'au bord de la falaise** |
| Falaise | +0,4 % par tour au-delà de la vie, cumulé (5e tour : +2 % ≈ 1,8 s) | pas de zone « pneus usés mais exploitables » |
| Gain des pneus neufs au 1er tour (moyens, 20 tours d'usure, circuit moyen) | 0,9 % ≈ **0,8 s** (dont 0,6 % de mise en température perdue) | gain réel mais modeste |
| Probabilité de dépasser par tour, 0,3 s plus rapide (compétences égales) | Monza **30 %**, circuit moyen 15 %, Monaco **4 %** | sur la plupart des circuits, une voiture plus rapide passe en quelques tours |
| Probabilité, 1 s plus rapide | Monza **65 %**, moyen 33 %, Monaco 8 % | |
| Perte derrière une voiture (air perturbé) | 0,25 s par tour, quel que soit le circuit | être bloqué coûte peu, sauf à Monaco et Singapour |
| Arrêt avancé de 2 tours (mêmes courses, pneus prévus) | −1,3 place en moyenne, mieux 18 % / pire 47 % | **voir § 2.1 : en partie un artefact** |
| Arrêt retardé de 2 tours | −0,6 place, mieux 18 % / pire 36 % | |
| Style prudent / équilibré / offensif | +0,3 / 0,0 / −0,1 place | la couverture (prudent) protège, l'undercut ne rapporte pas |
| Joueur attentif qui gère sa batterie (campagne G) | +19 % de points | seul levier vraiment rentable aujourd'hui |

## 2. Les causes, une par une

### 2.1 Une partie des « arrêts qui coûtent toujours » vient de nos tests, et d'un vrai défaut de contrôle

En suivant tour par tour les courses où l'arrêt anticipé coûtait le plus, j'ai trouvé deux mécanismes qui ne sont pas de la stratégie :
- **Le stratège automatique agit aussi sur les voitures du joueur.** À Miami, le stratège de Haas avait déjà avancé le 1er arrêt (tour 12) ;
  l'ordre « s'arrêter au tour 18 », calculé au départ, a donc avancé le **2e** arrêt, et la voiture a fini sur 37 tours de durs. Le
  joueur ne contrôle pas vraiment ses voitures : son plan bouge sous ses yeux. **C'est un défaut de conception de la 13d-13e.**
- **Un arrêt demandé sur pneus secs en pleine pluie** (Suzuka) bloque la réaction automatique (mon correctif d'hier : « le choix du
  joueur l'emporte ») : la voiture reste 11 tours en slicks sur piste mouillée. Le comportement est logique pour un ordre explicite, mais
  il montre qu'un ordre doit être **une décision prise à un instant, avec l'information de cet instant**, pas un plan figé au départ.
**Conséquence** : mes chiffres d'hier (« tout écart au moment optimal coûte 1 à 2,6 places ») sont **pessimistes** ; je les ai mal
interprétés en les attribuant uniquement à la physique. Il faut des tests **au point de décision** (« à ce tour, dans cette situation :
s'arrêter maintenant, ou pas ») pour mesurer la vraie valeur d'un undercut.

### 2.2 La position en piste vaut peu, donc l'undercut rapporte peu (limites 1 et 3)

Un undercut gagne une place **parce qu'il est difficile de la prendre en piste**. Chez nous, sur la majorité des circuits, une voiture
plus rapide de 0,3 s par tour passe en 3 à 7 tours, et l'air perturbé ne coûte que 0,25 s par tour : rester derrière n'est pas une
vraie prison, donc la sortir par les stands n'a pas beaucoup de valeur. À Monaco et Singapour (4 % par tour), la position vaut cher —
mais le gain des pneus neufs (≈ 0,8 s au 1er tour) est trop petit pour combler un écart de plus d'1 s, et l'on ressort souvent dans le
trafic, où l'on ne double pas non plus.

### 2.3 Les relais finissent au bord de la falaise : l'overcut n'existe pas (limite 6)

La stratégie optimise le temps de pneus seul ; avec une usure linéaire et une falaise brutale, son optimum est **exactement** au début
de la falaise. Prolonger de quelques tours fait donc payer la falaise tout de suite. Il manque la zone réelle où des pneus usés restent
exploitables pour un pilote qui les gère bien, et où les pneus neufs mettent du temps à fonctionner (chaleur de piste, trafic).

### 2.4 Le prudent gagne parce que couvrir est presque gratuit (limite 2)

La couverture (s'arrêter juste après la voiture qui suit) garde la place à coup presque sûr, puisque l'undercut adverse rapporte peu ;
l'undercut, lui, coûte. Le style prudent profite d'une asymétrie, pas d'une vraie sagesse.

### 2.5 Les essais libres changent trop peu (limite 4)

L'erreur de réglage du week-end est petite (0,2 % au départ, 0,04 % après trois séances) : environ 0,3 place par course entre le meilleur
et le moins bon programme. Et le joueur ne voit pas ce qu'il a appris (aucune information de rythme ou d'usure n'est restituée).

### 2.6 Le joueur n'a ni conseils ni explications (limite 7)

- Aucun conseil avant la course ; pendant la course, seulement le plan et les tours faits sur les pneus.
- Le stratège ne **propose** rien : il décide seul (et sur les voitures du joueur, cf. 2.1).
- Le journal dit ce qui s'est passé (« perd 1 place »), jamais **pourquoi** ni **combien la décision a rapporté**.

### 2.7 La météo ne permet pas de vrais paris (§ 4 de la demande)

Piste **mouillée ou sèche** (rien entre les deux), un seul pneu pluie (pas d'intermédiaires), pas d'intensité, **pas de radar ni de
prévision** : le joueur parie à l'aveugle, ou ne parie pas.

### 2.8 Neutralisations : opportunités en partie automatiques (§ 5)

Arrêt sous voiture de sécurité ou VSC : règle automatique (part du relais faite). Drapeau rouge : changement de pneus automatique pour
tous ; aucun choix avant la reprise. Rester en piste pour garder la position n'est jamais un choix réfléchi de l'IA.

### 2.9 Les leviers : la batterie est utile, les autres moins (§ 6)

- Conduite agressive : −0,22 % au tour, usure × 1,25, accidents ; pas de lien avec la **fatigue** ni avec les **petites erreurs** du tour
  (elles suivent la consigne du départ).
- Batterie : 4 unités, dépensées seulement au contact ; c'est le levier gagnant (campagne G), mais il ne se **prépare** pas vraiment sur
  plusieurs tours.
- Carburant : effet très faible (charge de départ comprise).
- Pneus agressifs : −0,27 % au tour, usure × 1,3 ; utile pour un relais court, mauvais en fin de relais (attaque finale −0,9 place).

### 2.10 L'IA ne vise rien (§ 8)

Son style vient de la seule personnalité du directeur sportif ; elle ignore sa position, le niveau de sa voiture et l'objectif de la
course (marquer des points, viser le podium, défendre une victoire). Elle ne prolonge jamais un relais exprès, n'anticipe jamais la
pluie, ne reste jamais en piste exprès sous voiture de sécurité.

## 3. Ce qui est réaliste, et ce qui ne l'est pas (franchement)

- **Réaliste et décisif** : rendre la position en piste plus précieuse selon le circuit, donner une vraie courbe de vie aux pneus, faire
  des conseils et des explications à partir du moteur. C'est ce qui crée tes courses « Alpine P11 sous VSC ».
- **Point dur n°1 — les conseils ne doivent pas tricher.** L'aperçu de la course connaît les tirages futurs (il « voit » l'avenir). Le
  stratège ne peut donc **pas** utiliser l'aperçu pour conseiller : il faut une **projection** séparée, faite avec ce que l'équipe sait
  (écarts, tours faits, son estimation imparfaite de l'usure, la prévision météo), et des tirages à part. Sinon le conseil est infaillible.
- **Point dur n°2 — l'explication, elle, peut utiliser le moteur.** Après coup, rejouer la course sans la décision (mêmes tirages) dit la
  vérité : « sans votre arrêt, vous finissiez 9e ; vous finissez 7e ». C'est honnête, et c'est le meilleur outil pour apprendre.
- **Risque** : rendre les dépassements plus difficiles réduit leur nombre (aujourd'hui ≈ 25 par course en saison). Il faudra le surveiller
  circuit par circuit (Monza doit rester un festival, Monaco une procession).
- **Risque mobile** : trop d'alertes tuent le plaisir. Il faut un budget d'interventions par course et un seuil d'enjeu.
- **Ton critère 11 (championnats équilibrés)** : modifier les pneus et les dépassements change un peu les résultats de toutes les courses.
  Ce n'est pas un rééquilibrage des voitures ni des pilotes, mais je mesurerai les championnats avant/après sur les mêmes graines (D-076),
  et je te signalerai tout écart.

## 4. Propositions, par petits ensembles (chacun testé avant le suivant)

| Lot | Contenu | Pourquoi | Risque principal |
| --- | --- | --- | --- |
| **1. Contrôle et banc de décision** | Trois modes : **automatique** (le stratège gère), **assisté** (il gère, mais propose les décisions importantes au joueur, qui accepte ou refuse), **manuel** (il ne touche plus aux voitures du joueur). Ordres « à ce tour » relatifs à la situation (le prochain arrêt, pas un tour figé). **Banc contrefactuel au point de décision** : chaque situation réelle (bloqué derrière, voiture de sécurité, pluie qui arrive…) est jouée avec et sans la décision, mêmes tirages. | Sans ça, on ne mesure pas la vraie valeur des décisions (§ 2.1) | aucun sur l'équilibre |
| **2. Vie des pneus** | Courbe d'usure en trois zones (neuf → exploitable → falaise), plus progressive ; mise en température qui dépend du composé et de la température de piste ; un pilote bon gestionnaire tient plus longtemps dans la zone exploitable. La stratégie automatique ne s'arrête plus pile au bord de la falaise. | Overcut possible, undercut plus net quand les pneus de l'autre déclinent (§ 2.3) | stratégies à 1 ou 2 arrêts à revérifier |
| **3. Valeur de la position en piste** | Air perturbé selon le circuit (virages rapides, longueur de suivi) ; dépassement qui demande une vraie avance de rythme sur les circuits difficiles ; trafic à la sortie des stands mesuré et visible. Pas de bonus « undercut » : seulement des temps et des écarts. | L'undercut rapporte là où la position compte (§ 2.2, 2.4) | moins de dépassements : surveillé par circuit |
| **4. Météo à paris** | Piste qui mouille et sèche **progressivement** (humidité de 0 à 1), pluie d'**intensité** variable, pneus **intermédiaires**, **radar** : prévision à quelques tours, avec une erreur qui dépend du stratège et de l'horizon. Le bon pneu dépend de l'humidité réelle. | Paris A, B, D de ta demande (§ 2.7) | lot le plus gros ; format de sauvegarde 38 |
| **5. Neutralisations** | Sous VSC et voiture de sécurité, proposition d'arrêt chiffrée (gain estimé, risque de trafic) ; choix « rester en piste » pour l'IA selon sa position ; **drapeau rouge : choix des pneus avant la reprise**. Fréquences inchangées. | § 5 de ta demande | aucun sur les fréquences |
| **6. Leviers** | Conduite agressive liée à la fatigue et aux petites erreurs **du tour** ; batterie qu'on **prépare** (recharge plus lente en conservateur, attaque qui vide plus vite) ; carburant agressif qui impose vraiment une économie plus tard. Toujours trois niveaux. | « préparer une attaque », agressivité permanente perdante mais utile (§ 2.9) | le neutre doit rester raisonnable |
| **7. Stratège conseiller** | Briefing d'avant-course (stratégies envisageables, dégradation, difficulté à dépasser, fenêtres d'arrêt, risque de pluie, adversaires à surveiller) et propositions en course, calculés par une **projection sans connaissance de l'avenir**, avec une erreur qui dépend de sa compétence stratégie ; même le meilleur se trompe parfois. | § 7 de ta demande ; point dur n°1 | conseils trop bons ou trop mauvais : mesurés |
| **8. IA à objectifs** | Appétit de risque selon la position, le niveau de la voiture, l'écart au groupe devant/derrière et l'objectif (points, podium, défendre) ; mêmes décisions possibles que le joueur (undercut, couverture, prolonger, anticiper la pluie, rester en piste). | § 8 de ta demande | IA trop agressive : mesurée |
| **9. Explications vraies** | Après chaque décision importante, bilan chiffré par le moteur : course rejouée sans la décision, mêmes tirages (« arrêt sous VSC : 8,2 s économisées, 2 places gagnées ») ; causes listées quand elles sont plusieurs (pneus, trafic, arrêt, batterie). | § 10 de ta demande ; point dur n°2 | coût de calcul (≈ 20 ms par rejeu : acceptable) |
| **10. Mobile** | Mode assisté par défaut ; **au plus 3 à 5 propositions par course**, seulement quand l'enjeu estimé est d'au moins une place ; avance rapide jusqu'au prochain moment clé. | § 9 de ta demande | — |
| **11. Essais libres** | Le joueur reçoit ce qu'il a appris (usure mesurée sur longs relais, rythme en simulation de qualification) ; cette information nourrit les conseils du stratège. Effet direct des réglages inchangé. | § 2.5 | — |
| **12. Campagne** | Banc au point de décision sur **au moins 1 000 situations réelles** ; 20 scénarios **reproductibles trouvés dans de vraies courses** (graine, circuit, tour), jamais fabriqués ; tests par circuit (Monaco, Monza, Barcelone, Spa, Singapour, forte dégradation) ; campagne 20 × 30 avant/après sur les mêmes graines. | § 11 de ta demande | — |

**Ordre proposé** : 1 → 2 → 3 (puis mesure : l'undercut et l'overcut existent-ils ?) → 9 et 10 (le joueur voit et comprend) → 5 → 6 →
7 → 8 → 4 (le plus gros) → 11 → campagne finale. Chaque lot est livré avec ses tests de non-régression et un rapport court.

## 5. Ce qui touche à des décisions déjà validées (à confirmer)

1. **D-199 (stratège)** : aujourd'hui il décide seul pour toutes les écuries, joueur compris. Le lot 1 en fait un **conseiller** pour le
   joueur (modes assisté et manuel). C'est une modification de D-199.
2. **D-095 / D-120 (pas de recalibrage prématuré)** : les lots 2, 3 et 6 changent des coefficients de pneus, de dépassement et de
   consignes. Ce n'est pas un rééquilibrage des voitures ni des pilotes, mais c'est un changement d'équilibre des courses ; je mesurerai
   les championnats avant/après (D-076).
3. **D-198 (météo 13c-2)** : le lot 4 remplace la piste « mouillée ou sèche » par une humidité progressive et ajoute les intermédiaires
   (sauvegarde : format 38, migration et test).
4. **Fréquences des neutralisations (D-198)** : inchangées, comme tu le demandes.

## 6. Questions pour toi

1. Valides-tu ce diagnostic et l'ordre des lots ?
2. **Mode par défaut** : assisté, comme tu le proposes ? Et le nombre maximal de propositions par course (je propose 4) ?
3. **Lot 4 (météo)** : on fait tout (humidité, intensité, intermédiaires, radar), ou d'abord radar + intermédiaires ?
4. **Drapeau rouge** : règle de notre jeu pour les pneus à la reprise : **changement libre** (comme en F1 actuelle), ou changement
   obligatoire de composé ?

## 7. Retours du porteur (29/11) — propositions ajustées, EN ATTENTE DE VALIDATION

Le porteur : « après je valide ». Ajustements intégrés :
- **Lot 2 (pneus)** : « trop prévisible, la durée de vie devrait être une **fourchette** selon la température, la chauffe (on attaque ou
  pas), on suit une voiture de près ou pas ». La vie réelle d'un train devient incertaine : température de piste, consigne d'attaque,
  tours passés dans l'air perturbé d'une autre voiture (surchauffe), aléa propre au train. L'équipe n'en voit qu'une **estimation en
  fourchette**, plus précise avec un bon stratège et les longs relais des essais libres.
- **Lot 3 (undercut)** : réponse à « pourquoi l'undercut n'apporte pas ? » : le gain existe (≈ 0,8 s au 1er tour, ≈ 1,3 s au 2e, contre
  des pneus de 20 tours), mais la mise en température en mange une partie et, sur la plupart des circuits, on double facilement en piste,
  donc passer par les stands n'apporte rien de plus. Les lots 2 et 3 traitent les deux causes, sans bonus nommé.
- **Lot 10 (météo)** : tout est fait (humidité progressive, intensité, radar imparfait), **intermédiaires** indispensables.
- **Drapeau rouge** : changement de pneus **libre**.
- **Question encore sans réponse** : mode assisté par défaut et nombre maximal de propositions par course (Claude Code propose 4).

Statut : **VALIDÉ** le 29/11 (porteur : « 1 oui, 2 ok »), avec trois demandes en plus :
- garder en course un **onglet Pilote 1 / Pilote 2** avec les consignes, quel que soit le mode ;
- des **erreurs de stratégie** (bons et mauvais choix des stratèges, IA comme joueur) qui rebattent les cartes ;
- un joueur peut réussir de gros coups et gagner quelques places, ou en perdre (fatigue, erreurs), mais **ne doit pas passer
  facilement de la 10e à la 1re place** ; tout tester comme IA et comme joueur, en course et selon les circuits.
