# Étude de la grille trop serrée — rapport

Version étudiée : 1.99.3 (moteur inchangé depuis la 1.90). Étude de mesure : **aucun réglage du jeu n'a été modifié**. Les variantes ont tourné dans une copie à part du code, jamais publiée (`outils/variantes-code.diff`). Mesures indicatives (D-120).

## 1. En bref

1. **L'objectif de l'écart est atteint en moyenne, mais une saison sur deux seulement.** L'écart entre la meilleure et la moins bonne voiture vaut **1,67 %** du tour (30 graines × 10 saisons). Il valait 1,33 % en 1.70, et l'objectif est de 1,5 à 4 %. C'est la correction D-321 (1.90) qui l'a fait remonter. Il reste sous 1,5 % dans **53 % des saisons**.
2. **Le vrai problème n'est plus la taille de l'écart, mais sa nature.** Après 4 saisons environ, la vitesse d'une voiture n'a **plus aucun lien avec les moyens** de son écurie. La corrélation avec l'effectif d'ingénieurs, les cadres techniques et le savoir tombe de +0,6 / +0,8 en 2027 à environ 0 dès 2032. L'écart qui existe est surtout fait de **hasard**.
3. **La cause : tous les moyens utiles saturent.** Vers 2030, toutes les écuries ont le même effectif utile, des cadres presque égaux et des moteurs presque égaux. Leur plafond technique (la frontière) est le même, car le savoir sature. Sans les sources de hasard, l'écart tombe à **environ 1 %**.
4. **Une anomalie trouvée : des pièces dépassent leur frontière.** Jusqu'à 55 % des pièces la dépassent, de 9 points en moyenne. Or le glossaire dit que l'efficacité est « bornée par la frontière ». Paradoxe : cette anomalie *élargit* l'écart. La corriger seule resserrerait la grille (2,02 → 1,51 % sur les mêmes graines).
5. **Aucun réglage simple ne règle le fond.** Onze variantes ont été mesurées (§5). Celles qui suppriment du hasard resserrent la grille. Celles qui redonnent du poids aux moyens ne l'élargissent pas. Rien n'est changé ; trois voies te sont proposées (§7).

## 2. Référence : tous les indicateurs suivis (30 graines × 10 saisons, mêmes graines qu'au lot 3)

La comparaison complète (82 indicateurs) est dans `donnees/comparaison-1.70-1.99.3.md`, et le rapport brut dans `donnees/equilibrage-1.99.3-30x10.md`. Le tableau ci-dessous reprend tous les indicateurs qui ont un objectif, puis les autres indicateurs d'équilibre des saisons.

| Indicateur | 1.70 (lot 3) | 1.99.3 | Objectif | Dans l'objectif (1.99.3) |
| --- | --- | --- | --- | --- |
| Écart de performance 1re–dernière voiture (% du tour) | 1,33 | **1,67** | 1,5 – 4 | 47 % des saisons |
| Écuries victorieuses par saison | 5,8 | **5,4** | 2 – 5 | 53 % — **au-dessus de l'objectif en moyenne** |
| Vainqueurs de Grand Prix différents par saison | 7,9 | 7,7 | 3 – 8 | 69 % |
| Part des victoires de l'écurie dominante | 39 % | 42 % | 35 – 80 % | 72 % |
| Taux d'abandon par départ | 7 % | 7 % | 5 – 15 % | 93 % |
| Champions pilotes différents sur 10 saisons | 6,1 | 5,8 | 3 – 7 | 87 % |
| Saisons où la dernière écurie marque au moins 1 point | 84 % | **74 %** | 40 – 90 % | dans l'objectif |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs ou plus | 7 % | **13 %** | 0 – 25 % | dans l'objectif |
| Champions constructeurs différents sur 10 saisons | 5,3 | 4,6 | — | — |
| Plus longue série de titres constructeurs consécutifs | 2,8 | 3,1 | — | — |
| Dominations (≥ 120 points d'avance sur une autre écurie) | 10 % | 11 % | — | — |
| Titre encore ouvert avant la dernière manche | 41 % | 36 % | — | — |
| Remontées (+3 places ou plus d'une saison à l'autre) | 13,6 | 10,9 | — | — |
| Corrélation voiture ↔ points constructeurs | 0,64 | 0,70 | — | — |
| Plus forte progression d'une voiture dans la saison (points d'indice) | 2,94 | 3,72 | — | — |

Ce qui joue en défaveur, entre la 1.70 et la 1.99.3 :
- la dernière écurie marque moins souvent (84 → 74 %) ;
- les séries de 5 titres consécutifs sont deux fois plus fréquentes (7 → 13 %) ;
- le titre se joue moins souvent à la dernière manche (41 → 36 %) ;
- il y a moins de remontées (13,6 → 10,9).

Ce sont les effets attendus d'une grille un peu plus étalée. Ils restent tous dans leur objectif quand ils en ont un.

## 3. Comment la grille se resserre (décomposition, 12 graines × 10 saisons)

L'outil `outils/decomp.mts` relève, au premier Grand Prix de chaque saison, l'indice de chaque voiture et ce qui le compose : les six pièces, le moteur, les pneus et le déficit de compréhension. Il relève aussi les moyens de chaque écurie. Ses chiffres sont mesurés au 1er Grand Prix, et ne sont donc pas exactement ceux de l'indicateur ci-dessus (début de saison). Ils servent aux comparaisons. Données : `donnees/decomposition-reference.md`.

### 3.1 Les moyens des écuries s'égalisent

| Saison | Effectif aéro + conception : moyenne (écart-type entre écuries) | Écart-type des cadres techniques | Écart-type du niveau des moteurs | Écart-type de la frontière (points) |
| --- | --- | --- | --- | --- |
| 2027 | 224 (53) | 1,25 | 2,30 | 2,00 |
| 2030 | 265 (19) | 0,73 | 1,15 | 0,93 |
| 2033 | 268 (8) | 0,73 | 0,49 | 0,87 |
| 2036 | 270 (**1,8**) | 0,64 | 0,51 | 1,13 |

- **Effectif** : l'IA recrute jusqu'à de quoi mener 3 projets par pôle (3 × 45 = 135 ingénieurs par pôle, `IA_EFFECTIFS`, `PROJETS.emplacementsMax`). Sous le plafond budgétaire, toutes les écuries finissent par se l'offrir. Au-delà, un ingénieur de plus ne sert à rien : il n'y a pas de 4e projet.
- **Cadres** : ils convergent, comme le lot 4 l'avait montré.
- **Moteurs** : ils convergent aussi, par le rattrapage annuel des motoristes (D-183).
- **Frontière** : elle sature. Elle vaut `5 + 18 × (1 − exp(−savoir / 18))`. Au-delà d'environ 50 points de savoir, 10 points de plus ne rapportent presque rien (0,4 point de frontière). Or le savoir moyen passe de 7 à 68 en 8 saisons. L'avance de savoir des grosses écuries ne se traduit plus en plafond plus haut.

### 3.2 Résultat : la voiture ne suit plus les moyens

Corrélation de rang, au 1er Grand Prix, entre l'indice de la voiture et :

| Saison | l'effectif aéro + conception | les cadres | le savoir | l'indice sans le déficit de compréhension |
| --- | --- | --- | --- | --- |
| 2027 | +0,58 | +0,61 | +0,80 | +0,91 |
| 2029 | +0,45 | +0,43 | +0,44 | +0,78 |
| 2031 | +0,13 | +0,12 | +0,35 | +0,58 |
| 2033 | +0,13 | +0,15 | +0,10 | +0,78 |
| 2036 | −0,01 | +0,13 | +0,10 | +0,72 |

L'ordre des voitures se garde moyennement d'une saison à l'autre sous le même règlement (corrélation +0,52). Il est **tiré au hasard** à chaque nouveau règlement (+0,08).

### 3.3 Ce qui fait l'écart qui reste

1. **Le hasard de conception** :
   - le déficit de compréhension de la voiture neuve, tiré chaque année (×2 l'année d'une réforme). C'est la plus grosse part de l'écart en début de saison à partir de 2030 ;
   - les paris d'architecture à chaque réforme ;
   - les évolutions ambitieuses réussies.
2. **Les pièces qui dépassent leur frontière** (tableau ci-dessous). Une évolution ambitieuse réussie multiplie la part de l'écart comblée par 2 à 3,5, et le rattrapage d'ère par jusqu'à 3. La pièce finit au-delà de son plafond. La copie des pièces propage ensuite ce dépassement aux autres écuries.

| Saison | Pièces au-dessus de leur frontière | Dépassement moyen | 1re voiture : efficacité − frontière | Dernière voiture |
| --- | --- | --- | --- | --- |
| 2029 | 6 % | 2,6 points | −2,5 | −4,2 |
| 2033 | 39 % | 8,4 points | +3,8 | −3,5 |
| 2035 | 55 % | 9,2 points | +5,4 | −1,4 |

3. **Le rattrapage pendant la saison.** Les 3 dernières voitures gagnent 3,2 à 5,0 points dans la saison, contre 1,4 à 3,3 pour les 3 premières. Un projet comble une part de ce qui reste à faire, et la voiture en retard a plus à combler (D-248). L'écart de fin de saison est donc plus petit que celui du début dans 7 saisons sur 10.

## 4. L'anomalie de la frontière

Le glossaire dit : « Efficacité (d'une pièce) : […] Bornée par la frontière. » Dans le code, rien ne borne le résultat d'un projet. La formule est `gain = q × (cible − efficacité actuelle)`, où `q` peut dépasser 1 : 0,12 de base, × 3 de rattrapage au plus, × 3,5 pour une évolution ambitieuse réussie. S'y ajoutent les bonus de soufflerie et d'événements.

C'est une incohérence entre la règle écrite et le code, que je te signale. Ce n'est pas un plantage. Il y a deux façons de la résoudre, et c'est à toi de trancher (§7, point 1) :
- **borner dans le code**, ce qui respecte le glossaire. Mesuré : la grille se resserre (2,02 → 1,51 % sur les 6 mêmes graines), et l'objectif redevient raté une saison sur deux ;
- **changer le glossaire**, en écrivant qu'une évolution réussie peut dépasser la frontière, temporairement. C'est l'état actuel, à assumer.

## 5. Variantes mesurées (6 graines × 10 saisons, mêmes graines ; écart au 1er Grand Prix)

Référence sur ces 6 graines : **2,02 %** en moyenne, 2,48 % à partir de 2032, 73 % des saisons à 1,5 % ou plus.

| Variante | Écart moyen | Écart 2032–2036 | Saisons ≥ 1,5 % | Voiture ↔ effectif (2033–2036) | Lecture |
| --- | --- | --- | --- | --- | --- |
| Référence (6 graines) | 2,02 | 2,48 | 73 % | ≈ +0,1 | — |
| Sans copie des pièces ni diffusion du savoir | 1,85 | 2,07 | 77 % | ≈ +0,1 | La copie n'est pas la cause principale |
| Sans rattrapage d'ère (D-248) | 1,50 | 1,42 | 52 % | ≈ 0 | Plus serré : le rattrapage alimente les dépassements |
| Efficacité bornée par la frontière | 1,51 | 1,48 | 52 % | ≈ +0,1 | Plus serré (§4) |
| Savoir qui sature moins vite (échelle 18 → 40) | 1,56 | 1,68 | 53 % | ≈ +0,1 | Plus serré ; voitures de départ incohérentes avec leur frontière |
| Progrès en points par projet, et non en part de l'écart (avec borne) | 1,52 | 1,45 | 52 % | ≈ +0,1 | Plus serré |
| Le même, sans rattrapage | 1,56 | 1,39 | 55 % | ≈ 0 | Plus serré |
| Savoir sans rendement décroissant ni diffusion, échelle 40, borne | 1,60 | 1,62 | 65 % | ≈ 0 (savoir ≈ +0,45) | Le savoir compte un peu plus, pas l'effectif |
| Sans paris d'architecture | 1,91 | 2,29 | 67 % | ≈ 0 | Peu d'effet |
| Sans paris d'architecture ni déficit de compréhension | 1,95 | 2,64 | 57 % | ≈ +0,1 | Écart plus grand en fin d'ère, plus petit au début |
| **Sans aucun hasard de conception ni dépassement** (ni architecture, ni compréhension, ni rattrapage, et borne) | **1,12** | **1,03** | **18 %** | ≈ +0,1 | **Ce que vaut la grille « réelle »** ; ordre très stable (+0,85 d'une saison à l'autre) |
| 5 projets par pôle au lieu de 3 (effectif utile relevé) | 1,80 | 2,07 | 57 % | **+0,3 à +0,4** | L'argent recompte un peu ; l'écart ne grandit pas |

Les détails de chaque variante sont dans `donnees/variante-*.md`.

## 6. Ce que j'en conclus, franchement

- **L'objectif chiffré est à la limite.** Il n'est plus raté en moyenne (1,67 %), mais il ne tient qu'une saison sur deux. Les écuries victorieuses restent au-dessus de l'objectif (5,4 pour 2 à 5).
- **Le modèle technique est construit pour converger.** Cinq mécanismes empilés ramènent tout le monde au même point :
  1. l'effectif utile plafonné ;
  2. la convergence des cadres ;
  3. le rattrapage des motoristes ;
  4. la frontière qui sature ;
  5. le développement qui comble une part de l'écart restant, accéléré par le rattrapage d'ère, la copie et la diffusion.

  Chacun a été voulu (D-183 : « effacer les dominations »). Ensemble, ils effacent aussi le lien entre les moyens et la voiture.
- **Ce qui reste d'écart vient surtout du hasard.** Pour un jeu de gestion, c'est le point gênant : à long terme, bien gérer son écurie ne se voit presque plus sur la vitesse de la voiture. Les variantes qui retirent ce hasard rendent l'ordre stable et logique, mais la grille tombe à environ 1 %.
- **La vraie F1 sous plafond budgétaire converge aussi** (environ 1 à 1,5 % en 2024–2025). Une grille serrée n'est donc pas irréaliste. Ce qui n'est pas réaliste, c'est que l'ordre soit tiré au sort à chaque réforme et que l'effectif ou les cadres ne comptent plus.
- **Aucun réglage simple ne règle le fond.** J'ai mesuré onze variantes. Celle qui redonne le plus de poids à l'argent (5 projets par pôle) ne creuse pas l'écart. Celles qui bornent ou suppriment le rattrapage le resserrent.

## 7. Propositions (rien n'est décidé)

1. **Anomalie de la frontière** (§4). Deux choix :
   - **(a)** borner dans le code ; la grille se resserre ;
   - **(b)** assumer le dépassement et corriger le glossaire.

   Ma recommandation : **(b) pour l'instant**. Il ne faut pas corriger seul un défaut qui, aujourd'hui, crée de l'écart. On ne le tranche qu'avec la voie 3.
2. **Objectif de l'écart.** Garder 1,5 – 4 %, ou l'abaisser à 1 – 3 % comme le proposait le lot 1 (vraie F1 2024–2025 : environ 1 à 1,5 %). Avec 1 – 3 %, la version actuelle serait dans l'objectif environ 3 saisons sur 4. C'est une estimation : la décomposition donne 82 % au 1er Grand Prix, mais elle donne aussi 59 % pour l'objectif actuel, contre 47 % pour l'indicateur officiel. Il faudrait recompter avec l'outil d'équilibrage.
3. **Chantier de conception « que les moyens comptent à long terme »**. C'est la seule voie qui traite le fond. Elle se fait avec une fiche, ta validation, puis le code et une campagne. Pistes, à mesurer :
   - un effectif utile qui n'est plus plafonné à 3 projets, avec un rendement décroissant (mesuré : +0,3 à +0,4 de lien avec l'argent) ;
   - des cadres qui ne convergent plus (lot 4) ;
   - une frontière qui garde un écart entre les écuries qui savent plus ;
   - moins de hasard à chaque réforme.

   C'est un gros chantier. Il touche des décisions VALIDÉES (D-183, D-248, D-292), qu'il faudrait **rouvrir explicitement**.

Ma recommandation d'ensemble : **2 (abaisser l'objectif) et 1b maintenant**, et **3 plus tard**, si tu juges que « l'argent ne compte plus à long terme » est un vrai problème de jeu. À toi de trancher.

## 8. Objectifs non atteints et limites

- **Non atteint** : l'écart est sous 1,5 % dans 53 % des saisons.
- **Non atteint** : 5,4 écuries victorieuses par saison, au-dessus de l'objectif de 2 à 5.
- **Non atteint** (pas un objectif chiffré, mais demandé implicitement) : le lien entre les moyens et la voiture disparaît après environ 4 saisons.
- **Limites** :
  - les variantes portent sur 6 graines et sont mesurées au 1er Grand Prix, pas avec l'indicateur officiel ;
  - elles servent à comparer, pas à fixer des valeurs ;
  - la variante « échelle 40 » change aussi le niveau moyen des voitures ;
  - aucune n'a été passée au rapport d'équilibrage complet.
