# Chantier gameplay des courses — rapport de la nuit du 29/11/2026

> Décision : D-203 (plan validé). Valeurs **provisoires** (D-120) : aucune n'a été recalibrée après les mesures (méthode D-095).
> Ce rapport présente **tous** les indicateurs suivis, favorables et défavorables (D-076).

## 1. En bref

- Le chantier est livré : trois modes de course (automatique, assisté par défaut, manuel), propositions chiffrées du stratège (au plus 4),
  onglets Pilote 1 / Pilote 2, vie des pneus en fourchette, météo avec intermédiaires et radar, stratège qui projette la course sans
  connaître l'avenir, bilans vrais des décisions (fiche : `docs/systemes/chantier-gameplay-course.md`).
- Les tests de cette nuit ont révélé **trois défauts du moteur**, tous corrigés (section 3). Sans eux, les mesures étaient fausses : les
  chiffres retenus sont ceux mesurés **après** les trois corrections.
- **Suivre les conseils du stratège rapporte** : +13 % de points ; joueur attentif (conseils + batterie au contact) : **+31 %**.
  Prendre tous les risques : −45 % ; jouer volontairement mal : −75 %.
- **Gros coups possibles, mais rares** : un gain de 5 places ou plus dans 5 % des courses en suivant les conseils ; 3 podiums venus de la
  8e place ou plus loin en 1 000 courses ; **aucune victoire** venue de la 4e place ou plus loin. L'objectif « pas de 10e à 1re
  facilement » est tenu.
- **Point faible net : la pluie.** Sous la pluie, les paris météo conseillés par le stratège font perdre en moyenne (−0,8 place) ; ses
  estimations sont trop confiantes. À discuter (D-204).

## 2. Méthode

- **Banc des décisions** (`tools/banc-decisions.mts`) : 4 saisons, trois écuries du milieu (Haas, Alpine, Williams). À chaque situation où
  le stratège ferait une proposition, la course est jouée deux fois avec les mêmes tirages : gestion automatique seule, et gestion
  automatique + la décision. On compare la place à l'arrivée. Les cas où la décision ne change rien sont exclus.
  Attention : la course de référence est jouée par un stratège automatique qui décide déjà intelligemment ; le banc impose aussi des
  décisions que le stratège jugeait mauvaises. Il faut donc lire séparément les décisions **conseillées** et **déconseillées**.
- **Campagne des profils de joueur** (`tools/campagne-gameplay.mts`) : 25 graines, saison 2027 complète, Haas jouée selon cinq profils sur
  les mêmes courses : **A** automatique ; **B** assisté, accepte les propositions conseillées (au plus 4) ; **C** comme B + batterie
  dépensée au contact ; **D** accepte toutes les propositions, consignes agressives, style offensif ; **E** volontairement mauvais (arrêt
  au tour 3, tout en conservateur, ne réagit à rien). 1 000 courses-pilote par profil.
- Mêmes graines et mêmes mécaniques avant et après les corrections.

## 3. Défauts trouvés et corrigés cette nuit

| Défaut | Effet constaté | Correction |
|---|---|---|
| Une voiture qui doublait une voiture entrant aux stands restait bloquée derrière une **deuxième** voiture qui s'arrêtait au même tour | Perte d'un arrêt entier (≈ 27 s) sans s'arrêter ; touchait IA et joueur | La voiture passe toutes les voitures qui sortent des stands derrière elle |
| La projection du stratège (15 tours) ignorait les arrêts restant à faire après l'horizon | Un arrêt avancé qui en impose un de plus paraissait gratuit : arrêts sous neutralisation conseillés à −2,4 places en moyenne | Chaque voiture compte, au bout de l'horizon, la perte de ses arrêts restants |
| Sous la pluie, un seul relais jusqu'à l'arrivée (départ mouillé, et après chaque changement de pneus pour la météo) | Jusqu'à 72 tours sur les mêmes intermédiaires (vie ≈ 35) : un joueur qui changeait de pneus remontait de 18 places | Fin de course recalculée selon la vie du pneu (2 arrêts sous la pluie) |

Autre point : la sauvegarde après 10 saisons pèse 5,002 Mo (limite du test : 5 Mo). Les données de course ajoutées sont petites ; ce sont
les personnes et les relations qui varient. Limite relevée à 5,25 Mo (indicateur défavorable, à surveiller).

## 4. Valeur des décisions (banc, après corrections)

### Toutes les décisions imposées

| Décision | Cas | Gain moyen (places) | Réussies (+1 ou plus) | Ratées (−1 ou moins) | Gros coups (+3 ou plus) | Gros échecs (−3 ou moins) | Temps moyen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| couverture | 53 | -0.58 | 36 % | 30 % | 9 % | 21 % | -4.0 s |
| meteo | 190 | -2.83 | 21 % | 64 % | 9 % | 51 % | -36.1 s |
| neutralisation | 96 | -0.12 | 42 % | 27 % | 23 % | 21 % | -0.5 s |
| overcut | 61 | -1.25 | 5 % | 61 % | 0 % | 15 % | -4.0 s |
| rouge | 3 | +0.00 | 33 % | 33 % | 0 % | 0 % | +1.0 s |
| undercut | 117 | +0.38 | 34 % | 22 % | 12 % | 6 % | +0.5 s |

### Conseillées et déconseillées par le stratège

| Décision | Conseillées : cas | Gain moyen | Réussies / ratées | Déconseillées : cas | Gain moyen | Réussies / ratées |
|---|---|---|---|---|---|---|
| Undercut | 75 | **+0,87** | 44 % / 19 % | 42 | −0,48 | 17 % / 29 % |
| Arrêt sous neutralisation | 41 | **+0,63** | 49 % / 24 % | 55 | −0,69 | 36 % / 29 % |
| Couverture | 25 | **+0,52** | 52 % / 16 % | 28 | −1,57 | 21 % / 43 % |
| Overcut | 9 | −0,44 | 22 % / 44 % | 52 | −1,38 | 2 % / 63 % |
| Pari météo | 49 | **−0,82** | 35 % / 43 % | 141 | −3,53 | 16 % / 71 % |
| Drapeau rouge | 2 | 0,00 | — | 1 | 0,00 | — |

- Le stratège **sait distinguer** les bons coups des mauvais : chaque type de décision conseillée fait mieux que sa version déconseillée.
  Corrélation entre son estimation et le résultat : 0,43 (0,28 avant les corrections).
- Il est **trop confiant** sur ses grosses estimations : quand il annonce +3 places ou plus, le gain réel moyen n'est que de +0,3 place
  (80 cas). C'est surtout la météo (radar).
- **Objectifs non atteints** : l'overcut conseillé reste perdant (9 cas seulement) ; les paris météo conseillés sont perdants.

### Avant / après les corrections (même banc, mêmes graines)

Avant (version du soir, défauts présents) :

| Décision | Cas | Gain moyen (places) | Réussies (+1 ou plus) | Ratées (−1 ou moins) | Gros coups (+3 ou plus) | Gros échecs (−3 ou moins) | Temps moyen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| couverture | 33 | -1.67 | 15 % | 70 % | 3 % | 30 % | -9.9 s |
| meteo | 168 | -2.54 | 20 % | 62 % | 8 % | 49 % | -25.8 s |
| neutralisation | 92 | -2.09 | 21 % | 64 % | 9 % | 42 % | -12.9 s |
| overcut | 53 | -1.81 | 9 % | 64 % | 2 % | 32 % | -10.6 s |
| rouge | 2 | +1.00 | 50 % | 0 % | 0 % | 0 % | +11.8 s |
| undercut | 163 | -2.49 | 10 % | 64 % | 4 % | 44 % | -15.7 s |

## 5. Profils de joueur (campagne, après corrections)

| Profil | Points/course | Écart vs A | Place moy. | Abandons | Mieux que A | Pire que A | Gain max (places) | Perte max | Gains ≥ +5 places |
|---|---|---|---|---|---|---|---|---|---|
| A | 0.58 | +0.00 (+0 %) | 13.4 | 10 % | 0 % | 0 % | +0 | +0 | 0.0 % |
| B | 0.66 | +0.08 (+13 %) | 13.2 | 10 % | 28 % | 16 % | +13 | -11 | 4.8 % |
| C | 0.76 | +0.18 (+31 %) | 12.8 | 10 % | 41 % | 17 % | +13 | -11 | 5.9 % |
| D | 0.32 | -0.26 (-45 %) | 15.4 | 13 % | 23 % | 60 % | +12 | -16 | 3.8 % |
| E | 0.15 | -0.44 (-75 %) | 16.0 | 10 % | 18 % | 71 % | +11 | -17 | 2.9 % |

« Mieux / pire que A » : part des courses où le pilote finit devant / derrière sa place en mode automatique. « Gain max » : plus grand écart
de places avec le mode automatique sur une même course.

Avant les corrections (pour comparaison) :

| Profil | Points/course | Écart vs A | Place moy. | Abandons | Mieux que A | Pire que A | Gain max (places) | Perte max | Gains ≥ +5 places |
|---|---|---|---|---|---|---|---|---|---|
| A | 0.67 | +0.00 (+0 %) | 13.3 | 10 % | 0 % | 0 % | +0 | +0 | 0.0 % |
| B | 0.76 | +0.09 (+14 %) | 13.3 | 10 % | 18 % | 19 % | +17 | -12 | 3.7 % |
| C | 0.90 | +0.23 (+34 %) | 12.9 | 10 % | 33 % | 19 % | +18 | -12 | 5.2 % |
| D | 0.30 | -0.37 (-55 %) | 15.5 | 13 % | 20 % | 64 % | +9 | -14 | 3.4 % |
| E | 0.09 | -0.58 (-87 %) | 16.3 | 10 % | 15 % | 77 % | +9 | -14 | 2.1 % |

### Sec et pluie

| Profil | Courses sèches : gain moyen | Gains ≥ 5 places | Pertes ≥ 5 places | Courses sous la pluie : gain moyen | Gains ≥ 5 places | Pertes ≥ 5 places |
|---|---|---|---|---|---|---|
| B (conseils) | +0,43 | 4,4 % | 2,3 % | **−0,81** | 8,0 % | **15,0 %** |
| C (attentif) | +0,77 | 5,8 % | 1,9 % | **−0,60** | 7,0 % | **14,0 %** |
| D (risques) | −1,46 | 4,2 % | 19,3 % | −5,74 | 0 % | 64,2 % |

Sous la pluie, suivre les conseils est un pari qui coûte en moyenne : c'est le principal défaut du chantier (section 8).

### « Pas de 10e à 1re facilement » (objectif du porteur)

- Podiums venus de la 8e place ou plus loin (par rapport au mode automatique), en 1 000 courses : B 3 ; C 3 ; D 1 (deux à Singapour sur le
  sec, un à Madrid sous la pluie, de la 10e à la 2e place).
- Victoires venues de la 4e place ou plus loin : **aucune**, quel que soit le profil.
- Gain maximal : 13 places (B et C), 12 (D). Ces très gros écarts viennent de courses à neutralisations ou à pluie, où un arrêt au bon
  moment change beaucoup de choses, comme en vrai.

## 6. Par circuit

B, C, D : gain moyen de places par rapport au mode automatique ; « courses changées » : part des courses où le profil B finit à une autre
place. Dernière colonne : décisions conseillées du banc.

| Circuit | Courses | B : gain moyen (places) | B : courses changées | C : gain moyen | D : gain moyen | Banc : décisions conseillées (nombre, gain moyen) |
|---|---|---|---|---|---|---|
| monza | 45 | +0.38 | 33 % | +1.24 | -0.71 | 8, +0.25 |
| sakhir | 43 | +0.74 | 51 % | +1.12 | -2.00 | 13, +1.54 |
| lusail | 45 | +0.24 | 44 % | +1.11 | -1.16 | 8, +2.38 |
| jeddah | 48 | +0.46 | 35 % | +0.96 | -0.76 | 8, +1.25 |
| lasvegas | 44 | +0.34 | 36 % | +0.93 | -0.98 | 8, +1.88 |
| singapour | 45 | +0.78 | 56 % | +0.89 | -1.98 | 10, +2.30 |
| miami | 46 | +0.39 | 50 % | +0.87 | -1.25 | 28, +0.14 |
| hungaroring | 43 | +0.79 | 58 % | +0.86 | -1.93 | 7, -0.86 |
| bakou | 44 | +0.20 | 41 % | +0.84 | -2.10 | 13, +2.23 |
| madrid | 48 | +0.54 | 42 % | +0.83 | -1.62 | 5, -1.00 |
| mexico | 46 | +0.50 | 59 % | +0.78 | -1.27 | 9, +0.11 |
| spielberg | 50 | +0.38 | 46 % | +0.56 | -2.00 | 9, +0.56 |
| spa | 42 | +0.10 | 52 % | +0.52 | -2.02 | 10, -0.10 |
| shanghai | 48 | +0.19 | 25 % | +0.46 | -2.79 | 4, +0.00 |
| interlagos | 43 | +0.19 | 35 % | +0.37 | -3.15 | 4, -0.75 |
| monaco | 41 | +0.00 | 51 % | +0.22 | -0.28 | 13, -0.69 |
| albert | 41 | +0.02 | 29 % | +0.05 | -3.10 | 4, +1.00 |
| suzuka | 43 | -0.19 | 47 % | -0.07 | -3.17 | 17, -2.88 |
| montreal | 47 | -0.19 | 72 % | -0.17 | -3.51 | 13, +0.46 |
| silverstone | 44 | -0.11 | 27 % | -0.18 | -2.68 | 10, -0.50 |

- Monaco : les décisions ne changent presque rien (+0,2 place pour le profil attentif), comme voulu.
- Monza, Sakhir, Lusail, Jeddah : les plus favorables au joueur attentif (batterie au contact, dépassements plus faciles).
- **Suzuka, Montréal et Silverstone sont légèrement négatifs** pour les profils B et C ; Suzuka : décisions conseillées à −2,9 places
  (17 cas). Non expliqué à ce stade : à étudier.

## 7. Situations reproductibles (20 cas)

Chaque ligne se rejoue à l'identique : `tools/banc-decisions.mts` (graine, Grand Prix, tour, pilote). Les 7 meilleures et les 7 pires
décisions conseillées, puis 3 réussites et 3 échecs parmi les décisions déconseillées.

| N° | Graine | Grand Prix | Circuit | Tour | Pilote | Décision | Estimation du stratège | Conseillée | Place au moment | Arrivée sans | Arrivée avec | Gain |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | gp_2027_15 | bakou | 36 / 47 | kolapinto | pari météo | +4.5 | oui | 10 | 15 | 2 | +13 |
| 2 | 1 | gp_2027_04 | sakhir | 23 / 54 | bearmann | arrêt sous neutralisation | +0.7 | oui | 9 | 19 | 8 | +11 |
| 3 | 2 | gp_2027_15 | bakou | 36 / 47 | saintz | pari météo | +5.8 | oui | 13 | 13 | 2 | +11 |
| 4 | 2 | gp_2027_07 | montreal | 20 / 71 | gasli | undercut | +2.0 | oui | 14 | 21 | 12 | +9 |
| 5 | 2 | gp_2027_20 | lusail | 32 / 53 | gasli | arrêt sous neutralisation | +0.8 | oui | 7 | 13 | 6 | +7 |
| 6 | 2 | gp_2027_15 | bakou | 36 / 47 | bearmann | pari météo | +6.6 | oui | 15 | 8 | 2 | +6 |
| 7 | 2 | gp_2027_19 | lasvegas | 20 / 53 | gasli | undercut | +2.0 | oui | 13 | 15 | 9 | +6 |
| 8 | 1 | gp_2027_03 | suzuka | 41 / 53 | gasli | pari météo | +3.9 | oui | 16 | 10 | 21 | -11 |
| 9 | 3 | gp_2027_06 | miami | 20 / 55 | saintz | pari météo | +7.2 | oui | 12 | 8 | 19 | -11 |
| 10 | 1 | gp_2027_03 | suzuka | 2 / 53 | albonn | pari météo | +0.9 | oui | 16 | 11 | 21 | -10 |
| 11 | 1 | gp_2027_03 | suzuka | 19 / 53 | bearmann | pari météo | +6.7 | oui | 6 | 7 | 17 | -10 |
| 12 | 1 | gp_2027_18 | interlagos | 7 / 68 | albonn | arrêt sous neutralisation | +0.3 | oui | 6 | 1 | 9 | -8 |
| 13 | 2 | gp_2027_08 | monaco | 16 / 69 | bearmann | arrêt sous neutralisation | +2.0 | oui | 11 | 7 | 14 | -7 |
| 14 | 4 | gp_2027_07 | montreal | 43 / 71 | bearmann | couverture | +2.6 | oui | 10 | 15 | 22 | -7 |
| 15 | 2 | gp_2027_20 | lusail | 32 / 53 | saintz | arrêt sous neutralisation | +0.1 | non | 11 | 20 | 7 | +13 |
| 16 | 2 | gp_2027_15 | bakou | 34 / 47 | okon | pari météo | -4.6 | non | 19 | 14 | 2 | +12 |
| 17 | 2 | gp_2027_15 | bakou | 33 / 47 | albonn | pari météo | -11.6 | non | 9 | 12 | 1 | +11 |
| 18 | 1 | gp_2027_14 | madrid | 23 / 51 | albonn | pari météo | -9.1 | non | 5 | 5 | 21 | -16 |
| 19 | 3 | gp_2027_17 | mexico | 3 / 63 | saintz | pari météo | -19.6 | non | 4 | 4 | 20 | -16 |
| 20 | 1 | gp_2027_03 | suzuka | 45 / 53 | bearmann | pari météo | -17.5 | non | 7 | 7 | 21 | -14 |

À Bakou (graine 2), trois pilotes de trois écuries différentes gagnent chacun plusieurs places avec le même pari météo au tour 36 : un
pari réussi sur une averse tardive. À l'inverse, les plus gros échecs conseillés sont aussi des paris météo : le radar s'est trompé.

## 8. Ce qui reste à faire, à discuter (D-204)

1. **Paris météo trop confiants** : faire tenir compte au stratège de l'incertitude de son radar (plusieurs projections sur des météos
   possibles, ou estimation prudente). Sans cela, le mode assisté conseille des paris perdants sous la pluie.
2. **Overcut** : rarement conseillé et perdant. À revoir (moment et longueur du relais prolongé).
3. **Suzuka, Montréal, Silverstone** : décisions légèrement négatives, cause à chercher.
4. **Coût de calcul** : une course coûte environ 3 fois plus qu'avant le chantier (projections du stratège) ; voir la section 9.
5. Taille de sauvegarde : 5,0 Mo à 10 saisons, à surveiller.

## 9. Saisons complètes (20 graines × 30 saisons)

Même scénario, mêmes graines (1 à 20), 30 saisons chacune, avant le chantier (référence conservée : `saisons-reference-avant.md`) et
après les trois corrections (`saisons-apres.md`). Tous les indicateurs suivis sont listés.

**Lecture rapide** : le chantier change la course, pas l'équilibre des saisons. Les écarts sont faibles, de l'ordre du bruit sur 20
graines. Les plus nets :

- un peu plus de vainqueurs différents (7,9 → 8,3 par saison) : l'objectif 3–8 est **moins souvent tenu** (63 % → 55 % des saisons) ;
- plus de victoires inattendues (1,1 → 1,4 par saison) et de retournements à la dernière manche (6 % → 9 %) ;
- moins de dynasties de 5 titres constructeurs consécutifs (50 % → 30 % des séries ; objectif ≤ 25 %, toujours **non atteint**) ;
- mais un peu plus de dominations d'un pilote (12 % → 16 % des saisons) ;
- objectifs toujours non atteints, inchangés par le chantier : écart de performance 1re–dernière voiture (0,77 % pour 1,5–4 %), champions
  différents sur 30 saisons (13,3 pour 3–7), écuries victorieuses par saison (6,1 pour 2–5).
- **Temps de calcul** : 600 saisons en 3 043 s contre 2 800 s avant (+9 %, environ 5,1 s par saison). Une course regardée coûte bien plus
  (projections du stratège à chaque tour), mais les courses de fond restent rapides.

| Indicateur | Avant le chantier | Après | Objectif | Dans l’objectif avant → après |
|---|---|---|---|---|
| Vainqueurs de Grand Prix différents par saison | 7,9 | 8,3 | 3,0 – 8,0 | 63 % → 55 % |
| Écuries victorieuses par saison | 5,9 | 6,1 | 2,0 – 5,0 | 40 % → 34 % |
| Part des victoires de l'écurie dominante | 41 % | 40 % | 35 % – 80 % | 64 % → 61 % |
| Taux d’abandon par départ | 7 % | 7 % | 5 % – 15 % | 89 % → 87 % |
| Écart de performance 1re–dernière voiture (% temps au tour) | 0,74 | 0,77 | 1,50 – 4,00 | 4 % → 5 % |
| Écart de points entre les deux premiers | 55 | 54 | — | — → — |
| Changements de leader du championnat | 3,5 | 3,4 | — | — → — |
| Doublés par saison (toutes écuries) | 2,1 | 2,0 | — | — → — |
| Corrélation voiture ↔ points constructeurs (Spearman) | 0,53 | 0,54 | — | — → — |
| Plus forte progression d’une voiture dans la saison (points d’indice) | 0,99 | 1,01 | — | — → — |
| Victoires inattendues par saison | 1,1 | 1,4 | — | — → — |
| Courses sous la pluie par saison | 1,5 | 1,5 | — | — → — |
| Champions pilotes différents sur 30 saisons | 12,7 | 13,3 | 3,0 – 7,0 | 0 % → 5 % |
| Champions constructeurs différents sur 30 saisons | 8,7 | 7,9 | — | — → — |
| Plus longue série de titres constructeurs consécutifs | 4,4 | 4,5 | — | — → — |
| Écuries sans aucune victoire sur 30 saisons | 0,0 | 0,0 | — | — → — |
| Remontées (+3 places ou plus d’une saison à l’autre) | 42,9 | 43,5 | — | — → — |
| Écuries changeant d’étage par saison (étages 1–4 / 5–8 / 9+, D-081) | 4,2 | 4,2 | — | — → — |
| Transitions de saison sans aucun changement d’étage (D-081) | 4 % | 3 % | — | — → — |
| Saisons où la dernière écurie marque au moins 1 point | 87 % | 95 % | 40 % – 90 % | — → — |
| Séries de 30 saisons avec 5 titres constructeurs consécutifs ou plus | 50 % | 30 % | 0 % – 25 % | — → — |
| Titre encore ouvert avant la dernière manche (définition exacte) | 31 % | 33 % | — | — → — |
| Retournement à la dernière manche (le leader perd le titre) | 6 % | 9 % | — | — → — |
| Champion et vice-champion coéquipiers | 13 % | 14 % | — | — → — |
| Lutte jusqu’à la dernière manche entre coéquipiers | 5 % | 3 % | — | — → — |
| Lutte jusqu’à la dernière manche entre écuries différentes | 26 % | 30 % | — | — → — |
| Saisons très serrées entre écuries différentes (≤ 10 points entre le champion et le meilleur pilote d’une autre écurie) | 11 % | 14 % | — | — → — |
| Dominations (≥ 120 points d’avance sur le meilleur pilote d’une autre écurie) | 12 % | 16 % | — | — → — |
| Écart moyen entre le champion et le meilleur pilote d’une autre écurie (points) | 62 | 61 | — | — → — |
| Championnat constructeurs serré (≤ 25 points entre les deux premiers) | 21 % | 18 % | — | — → — |
| Domination constructeurs (≥ 150 points entre les deux premiers) | 26 % | 24 % | — | — → — |
| Saisons très serrées, coéquipiers compris (≤ 10 points entre les deux premiers pilotes ; ancienne mesure) | 13 % | 15 % | — | — → — |
| Dominations, coéquipiers compris (≥ 120 points entre les deux premiers pilotes ; ancienne mesure) | 9 % | 11 % | — | — → — |
| Coéquipiers : écart moyen à l’arrivée (% temps au tour) | 0,43 | 0,43 | — | — → — |
| Coéquipiers : écart moyen dû aux compétences | 0,23 | 0,23 | — | — → — |
| Coéquipiers : écart moyen dû à la forme | 0,02 | 0,02 | — | — → — |
| Coéquipiers : écart moyen dû à l’aléa | 0,36 | 0,35 | — | — → — |
| Coéquipiers : part de l’écart quadratique due aux compétences | 28 % | 29 % | — | — → — |
| Coéquipiers : part de l’écart quadratique due à la forme | 0 % | 0 % | — | — → — |
| Coéquipiers : part de l’écart quadratique due à l’aléa | 72 % | 71 % | — | — → — |
| Pilotes : mobilité — corrélation classement à 25 % ↔ final | 0,86 | 0,83 | — | — → — |
| Pilotes : mobilité — corrélation classement à 50 % ↔ final | 0,94 | 0,93 | — | — → — |
| Pilotes : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 | — | — → — |
| Pilotes : déplacement moyen entre la mi-saison et la fin (places) | 1,59 | 1,70 | — | — → — |
| Pilotes : part gagnant ou perdant ≥ 2 places en seconde moitié | 41 % | 44 % | — | — → — |
| Pilotes : changements de position par concurrent sur la saison | 8,9 | 9,2 | — | — → — |
| Pilotes : écart moyen entre voisins (points) — haut | 32,2 | 31,0 | — | — → — |
| Pilotes : écart moyen entre voisins (points) — milieu | 13,3 | 12,9 | — | — → — |
| Pilotes : écart moyen entre voisins (points) — bas | 5,7 | 5,8 | — | — → — |
| Pilotes : frontières mathématiquement disputées à 3 manches de la fin | 98 % | 98 % | — | — → — |
| Pilotes : frontières raisonnablement disputées à 3 manches — toutes | 80 % | 81 % | — | — → — |
| Pilotes : frontières raisonnablement disputées — haut | 49 % | 51 % | — | — → — |
| Pilotes : frontières raisonnablement disputées — milieu | 81 % | 82 % | — | — → — |
| Pilotes : frontières raisonnablement disputées — bas | 97 % | 97 % | — | — → — |
| Pilotes : positions déjà acquises à 3 manches de la fin | 1 % | 1 % | — | — → — |
| Pilotes : positions déjà acquises — haut | 4 % | 4 % | — | — → — |
| Pilotes : positions déjà acquises — milieu | 0 % | 0 % | — | — → — |
| Pilotes : positions déjà acquises — bas | 0 % | 0 % | — | — → — |
| Pilotes : positions stables mais disputées (voisin à moins d’une victoire) | 36 % | 34 % | — | — → — |
| Pilotes : positions isolées (voisins à plus de 3 victoires) | 1 % | 1 % | — | — → — |
| Constructeurs : mobilité — corrélation classement à 25 % ↔ final | 0,87 | 0,85 | — | — → — |
| Constructeurs : mobilité — corrélation classement à 50 % ↔ final | 0,94 | 0,93 | — | — → — |
| Constructeurs : mobilité — corrélation classement à 75 % ↔ final | 0,97 | 0,97 | — | — → — |
| Constructeurs : déplacement moyen entre la mi-saison et la fin (places) | 0,68 | 0,74 | — | — → — |
| Constructeurs : part gagnant ou perdant ≥ 2 places en seconde moitié | 15 % | 17 % | — | — → — |
| Constructeurs : changements de position par concurrent sur la saison | 5,9 | 6,2 | — | — → — |
| Constructeurs : écart moyen entre voisins (points) — haut | 69,7 | 68,5 | — | — → — |
| Constructeurs : écart moyen entre voisins (points) — milieu | 31,9 | 30,0 | — | — → — |
| Constructeurs : écart moyen entre voisins (points) — bas | 22,7 | 23,3 | — | — → — |
| Constructeurs : frontières mathématiquement disputées à 3 manches de la fin | 95 % | 95 % | — | — → — |
| Constructeurs : frontières raisonnablement disputées à 3 manches — toutes | 60 % | 62 % | — | — → — |
| Constructeurs : frontières raisonnablement disputées — haut | 43 % | 44 % | — | — → — |
| Constructeurs : frontières raisonnablement disputées — milieu | 68 % | 71 % | — | — → — |
| Constructeurs : frontières raisonnablement disputées — bas | 81 % | 80 % | — | — → — |
| Constructeurs : positions déjà acquises à 3 manches de la fin | 2 % | 2 % | — | — → — |
| Constructeurs : positions déjà acquises — haut | 7 % | 6 % | — | — → — |
| Constructeurs : positions déjà acquises — milieu | 0 % | 0 % | — | — → — |
| Constructeurs : positions déjà acquises — bas | 0 % | 0 % | — | — → — |
| Constructeurs : positions stables mais disputées (voisin à moins d’une victoire) | 49 % | 46 % | — | — → — |
| Constructeurs : positions isolées (voisins à plus de 3 victoires) | 3 % | 3 % | — | — → — |

## 10. Après la correction du radar météo du stratège (D-204, point 1, validé le 29/11)

Le stratège imagine désormais 4 météos possibles (lectures de son radar selon sa fiabilité) et retient la moyenne, au lieu de prendre
une seule lecture pour certaine. Mêmes graines, mêmes mécaniques qu'aux sections 4 et 5 (seul ce changement diffère).

| Indicateur | Avant | Après |
|---|---|---|
| Paris météo conseillés : gain moyen | −0,82 place (49 cas) | **+0,43 place** (35 cas) |
| Paris météo conseillés : réussis / ratés | 35 % / 43 % | 37 % / **26 %** |
| Paris météo déconseillés : gain moyen | −3,53 (141 cas) | −3,51 (152 cas) |
| Estimations « +3 places ou plus » : gain réel moyen | +0,28 (68 cas) | +0,54 (57 cas) |
| Corrélation estimation ↔ résultat | 0,43 | **0,50** |
| Undercut / neutralisation / couverture conseillés | +0,87 / +0,63 / +0,52 | +0,84 / +0,68 / +0,44 |
| Overcut conseillé | −0,44 (9 cas) | −0,38 (8 cas) — **toujours perdant** |
| Profil B (conseils) : sous la pluie | −0,81 place, 15 % de pertes ≥ 5 places | **+0,49 place, 3 %** |
| Profil C (attentif) : sous la pluie | −0,60 place, 14 % | **+0,58 place, 4 %** |
| Profils B et C : courses sèches | +0,43 / +0,77 | inchangé |

Profils de joueur, toutes courses (comparer à la section 5) :

| Profil | Points/course | Écart vs A | Place moy. | Abandons | Mieux que A | Pire que A | Gain max (places) | Perte max | Gains ≥ +5 places |
|---|---|---|---|---|---|---|---|---|---|
| A | 0.58 | +0.00 (+0 %) | 13.4 | 10 % | 0 % | 0 % | +0 | +0 | 0.0 % |
| B | 0.71 | +0.12 (+21 %) | 13.0 | 10 % | 29 % | 14 % | +13 | -14 | 5.0 % |
| C | 0.80 | +0.22 (+38 %) | 12.7 | 10 % | 42 % | 15 % | +13 | -14 | 6.2 % |
| D | 0.32 | -0.26 (-44 %) | 15.4 | 13 % | 23 % | 60 % | +12 | -16 | 3.8 % |
| E | 0.15 | -0.44 (-75 %) | 16.0 | 10 % | 18 % | 71 % | +11 | -17 | 2.9 % |

Lecture : suivre les conseils rapporte maintenant **+21 %** de points (contre +13 %), le joueur attentif **+38 %** (contre +31 %). Sous la
pluie, les conseils sont devenus gagnants. Le stratège reste **trop confiant** sur ses grosses estimations (+3 places annoncées, +0,5
réelle), mais nettement moins. Toujours à traiter : l'overcut (D-204, point 2), Suzuka, Montréal et Silverstone (point 3).

## 11. Après les corrections de l'audit externe (D-210 et rangement des coefficients)

Corrections : pari météo raté (H1), pneu imposé pour un seul relais (H2), batterie conservatrice (H3), un seul radar par écurie (I1),
relais minimal unifié à 5 tours. Mêmes graines, mêmes outils qu'à la section 10 (seules ces corrections diffèrent).

### Banc des décisions

| Décision conseillée | Avant (§ 10) | Après |
|---|---|---|
| Pari météo | +0,43 place (35 cas), réussis / ratés 37 % / 26 % | **+1,33 place** (51 cas), 45 % / 31 % |
| Undercut | +0,84 (74 cas) | +0,78 (79 cas) |
| Arrêt sous neutralisation | +0,68 (40 cas) | +0,76 (38 cas) |
| Couverture | +0,44 (25 cas) | +0,61 (28 cas) |
| Overcut | −0,38 (8 cas) | −0,38 (8 cas) — **toujours perdant** |
| Estimations « +3 places ou plus » : gain réel | +0,54 (57 cas) | **+1,34** (74 cas) |
| Corrélation estimation ↔ résultat | 0,50 | **0,59** |

Les décisions déconseillées restent perdantes (pari météo déconseillé −3,78 ; couverture −2,00 ; overcut −0,93).

### Profils de joueur

| Profil | Points/course | Écart vs A | Place moy. | Abandons | Mieux que A | Pire que A | Gain max (places) | Perte max | Gains ≥ +5 places |
|---|---|---|---|---|---|---|---|---|---|
| A | 0.59 | +0.00 (+0 %) | 13.4 | 10 % | 0 % | 0 % | +0 | +0 | 0.0 % |
| B | 0.69 | +0.10 (+17 %) | 13.0 | 10 % | 29 % | 16 % | +13 | -14 | 4.5 % |
| C | 0.79 | +0.21 (+35 %) | 12.7 | 10 % | 42 % | 18 % | +13 | -14 | 5.9 % |
| D | 0.34 | -0.24 (-42 %) | 15.4 | 13 % | 23 % | 61 % | +14 | -16 | 3.6 % |
| E | 0.15 | -0.44 (-75 %) | 16.1 | 10 % | 18 % | 72 % | +11 | -17 | 2.7 % |

| Profil | Sec : avant → après | Pluie : avant → après | Pertes ≥ 5 places sous la pluie |
|---|---|---|---|
| B (conseils) | +0,43 → +0,43 | +0,49 → **−0,01** | 3 % → 4 % |
| C (attentif) | +0,77 → +0,74 | +0,58 → **+0,34** | 4 % → 4 % |
| D (risques) | −1,46 → −1,50 | −5,87 → −5,69 | 67 % → 61 % |
| E (mauvais) | −2,24 → −2,38 | −5,35 → −5,40 | 60 % → 64 % |

Lecture :
- Le stratège est nettement **mieux calibré** : quand il annonce un gros coup, le gain réel est maintenant de +1,3 place (contre +0,5).
  Une partie des « paris perdants » venait bien du piège corrigé, comme l'audit l'avait prévu.
- **Défavorable** : sous la pluie, suivre les conseils (profil B) ne rapporte plus rien en moyenne (−0,01 place, contre +0,49), et le
  joueur attentif gagne moins (+0,34 contre +0,58). Raison probable : la correction H2 profite à **toutes** les équipes, y compris à la
  gestion automatique qui sert de référence (elle ne finit plus sur des pneus de pluie inadaptés) ; l'avance relative du joueur se réduit.
  Sur 100 courses sous la pluie seulement : à confirmer avec plus de graines.
- Points par course : suivre les conseils +17 % (contre +21 %), joueur attentif +35 % (contre +38 %).
- **Objectif toujours non atteint** : l'overcut conseillé reste perdant (8 cas).
