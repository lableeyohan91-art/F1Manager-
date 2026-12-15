# D-330 — Étude de l'évolution ambitieuse (audit v1.99.3, point 3a)

**Date** : 14/12/2026 · **Code mesuré** : 1.99.4 (`7569c9b`) · **Statut** : mesure seule. **Aucun réglage n'est changé** ; les variantes sont des essais de laboratoire, non validés.

## 1. La question

Dans son audit, le testeur note qu'avec Audy, **choisir l'évolution ambitieuse pour tous les projets** donne de bien meilleurs résultats que de suivre l'écran. Pourtant, la plupart du temps, l'écran annonce l'ambitieuse « moins rentable ». Un joueur réfléchi qui écoute le jeu fait donc moins bien qu'un joueur qui coche toujours la même case. Il fait même moins bien que le directeur technique délégué.

L'étude cherche à savoir si c'est vrai, pourquoi, et quels leviers pourraient le corriger.

## 2. Méthode

- **Outil** : `tools/banc-ambitieuse-projets.mts` (dépôt). Il suit une écurie, et pour ses nouveaux projets il impose l'un de trois comportements :
  - **jamais** l'ambitieuse ;
  - **toujours** l'ambitieuse ;
  - le choix de l'**IA**, la même règle que pour les autres écuries et le domaine délégué.
- **Les onze autres écuries** jouent normalement (IA).
- **Parties** : Audy, Alpine et Haas ; 8 graines × 10 saisons ; mêmes graines pour tous les comportements et toutes les variantes.
- **Volume** :
  - référence : 72 parties ;
  - variantes : 3 × 48 parties (comportements toujours et IA seulement).
- **Données** : brutes dans `donnees/bruts.tar.gz`, tableaux dans `donnees/*.md`.
- **Rappel de la règle actuelle** (D-261, D-273, D-317) :
  - une ambitieuse dure et coûte deux fois plus qu'un projet normal ;
  - elle réussit avec une chance qui dépend du responsable du pôle (50 % en moyenne) ;
  - si elle réussit, son gain est multiplié par 3,5 dans un règlement neuf, puis jusqu'à ×2 dans un règlement mûr ;
  - si elle déçoit, son gain est multiplié par 0,3 ;
  - l'écran affiche l'espérance de ce multiplicateur et la compare à 2, la durée : il dit « plus rentable » si l'espérance vaut plus de 2, « moins rentable » sinon.

**Limite importante** : 8 graines, c'est peu.
- Les écarts par écurie bougent de plusieurs dizaines de points d'une graine à l'autre.
- Seuls les ordres de grandeur et le chiffre « Ensemble » sont à lire.
- Ce sont des mesures **indicatives** (D-120).

## 3. Résultat de référence : le testeur a raison

Points cumulés sur 10 saisons, mêmes graines (`donnees/reference.md`) :

| Écurie | toujours / jamais | **toujours / IA** | IA / jamais | Parties où toujours fait moins bien que l'IA |
|---|---|---|---|---|
| Audy | | +50 % | | 1/8 |
| Alpine | | +32 % | | 2/8 |
| Haas | | +36 % | | 1/8 |
| **Ensemble** | **+123 %** | **+39 %** | **+61 %** | 4/24 |

- Cocher **toujours** l'ambitieuse rapporte en moyenne **39 % de points de plus** que le choix de l'IA. L'IA prend l'ambitieuse pour 15 % de ses projets.
- **Ne jamais la prendre** rapporte moitié moins que de toujours la prendre.
- Le joueur « réfléchi » de l'audit, qui suit l'écran et la prend rarement, se rapproche du « jamais ». Cela explique qu'il perde contre le directeur technique délégué.

### Pourquoi : l'annonce de l'écran est juste en moyenne, mais la moyenne ne compte pas

Rendement projet par projet, toutes écuries et tous comportements de la référence :

| Projets | Nombre | Part de l'écart comblée (q) moyenne | Part qui dépasse la cible | Gain par 100 jours | Gain par M€ |
|---|---|---|---|---|---|
| Normales | 6225 | 0,26 | 0 % | 4,84 | 1,42 |
| Ambitieuses réussies | 1476 | 0,95 | 46 % | | |
| Ambitieuses déçues | 1187 | −0,11 | | | |
| Ambitieuses (toutes) | 2663 | | | **4,73** | **1,40** |

**En moyenne, une ambitieuse rapporte autant qu'une normale par jour et par euro.** L'écran, qui raisonne en moyenne par semaine, ne se trompe donc pas beaucoup.

Ce qui fait gagner l'ambitieuse ne se voit pas dans la moyenne : il y a une **asymétrie entre réussite et échec**.

1. **Une réussite peut dépasser la frontière.** Le gain n'est pas plafonné à la cible visée.
   - Une ambitieuse réussie dépasse sa cible dans 46 % des cas, de 3,5 points en moyenne.
   - Les pièces au-delà de la cible représentent 0 % des pièces en « jamais », 6 % avec l'IA et 24 % en « toujours ».
   - Cette avance dure jusqu'à la prochaine réforme. Le glossaire corrigé le 14/12 (D-327) l'assume.
2. **Un échec ne coûte presque rien en voiture.**
   - Une pièce déçue moins bonne que celle en place n'est pas montée.
   - On perd du temps et de l'argent, jamais de performance.
3. **Hypothèse non vérifiée** : le barème des points est très favorable aux coups d'éclat pour une écurie de milieu de grille.
   - Une voiture irrégulière mais parfois très bonne marque plus qu'une voiture régulière de même niveau moyen, car on ne peut pas marquer moins que zéro.
   - Plus d'ambitieuses rendent la voiture plus irrégulière, donc plus de points pour la même moyenne.

Le rapport ambitieuse / normale (gain par 100 jours) varie selon l'année.

| Année | 2027 | 2028 | 2029 | 2030 | 2031 | 2032 | 2033 | 2034 | 2035 | 2036 |
|---|---|---|---|---|---|---|---|---|---|---|
| Rapport | 1,54 | 0,66 | 0,59 | 1,12 | 1,16 | 1,03 | 0,74 | 0,83 | 1,18 | 1,14 |

- Il dépasse 1 l'année des réformes et la suivante, et reste sous 1 ensuite.
- C'est ce que visait D-317 : battre deux normales dans un règlement neuf, pas dans un règlement mûr.
- Malgré cela, « toujours » gagne aussi dans les années mûres, pour les raisons ci-dessus.

## 4. Les trois leviers essayés

- **G25** : multiplicateur de réussite fixe à ×2,5, quel que soit l'âge du règlement (paramètre `pari.gainReussite=2.5`).
- **G2** : multiplicateur fixe à ×2 (`pari.gainReussite=2`).
- **CAP** : une ambitieuse réussie ne peut pas dépasser la cible visée au lancement.
  - C'est une modification du code, appliquée seulement dans une copie de laboratoire : `outils/variante-plafond-cible.diff`, 2 lignes, paramètre `labo.plafondCible=1`.
  - L'écran et l'IA n'ont pas été adaptés : ils annoncent toujours l'espérance sans plafond, donc trop haut.

Chaque variante s'applique à **toute la grille** : à l'écurie suivie comme aux onze autres. Les deux premières changent aussi la décision de l'IA, qui lit la même espérance que l'écran.

### Tous les indicateurs suivis (`donnees/variantes.md`)

**Toujours ambitieux contre IA** (le problème à corriger : l'objectif est de ramener ce chiffre vers 0 %) :

| Variante | Audy | Alpine | Haas | **Ensemble** | Parties où toujours < IA |
|---|---|---|---|---|---|
| Référence | +50 % | +32 % | +36 % | **+39 %** | 4/24 |
| G25 | +68 % | +52 % | +137 % | **+77 %** | 0/24 |
| G2 | +31 % | +6 % | +17 % | **+17 %** | 7/24 |
| CAP | −6 % | +19 % | +52 % | **+16 %** | 7/24 |

**Effet de chaque variante sur l'écurie suivie**, comparé à la référence, mêmes graines :

| Variante | Comportement | Audy | Alpine | Haas | Ensemble |
|---|---|---|---|---|---|
| G25 | IA | +14 % | +2 % | −26 % | −2 % |
| G25 | toujours | +28 % | +17 % | +29 % | +24 % |
| G2 | IA | +20 % | +17 % | +8 % | +15 % |
| G2 | toujours | +4 % | −6 % | −7 % | −3 % |
| CAP | IA | +28 % | −7 % | −26 % | −1 % |
| CAP | toujours | −20 % | −16 % | −17 % | −18 % |

**Indicateurs détaillés** (moyenne des 3 écuries suivies) :

| Variante | Comportement | Points par saison | Rang moyen | Indice voiture final | Part d'ambitieuses | Paris réussis | Pièces au-delà de la cible |
|---|---|---|---|---|---|---|---|
| Référence | IA | 135 | 6,8 | 27,08 | 15 % | 56 % | 6 % |
| Référence | toujours | 187 | 5,6 | 28,61 | 100 % | 56 % | 24 % |
| G25 | IA | 132 | 6,9 | 22,96 | 5 % | 51 % | 1 % |
| G25 | toujours | 233 | 5,0 | 24,35 | 100 % | 58 % | 14 % |
| G2 | IA | 155 | 6,3 | 23,25 | 5 % | 56 % | 1 % |
| G2 | toujours | 182 | 5,8 | 23,33 | 100 % | 56 % | 8 % |
| CAP | IA | 133 | 6,9 | 22,56 | 16 % | 58 % | 0 % |
| CAP | toujours | 154 | 6,4 | 23,80 | 100 % | 57 % | 0 % |

**Rendement projet par projet** (gain par 100 jours de conception, `donnees/rendement-par-projet.txt`) :

| Variante | Normales | Ambitieuses |
|---|---|---|
| Référence | 4,42 | 4,73 |
| G25 | 3,83 | 2,66 |
| G2 | 3,32 | 2,33 |
| CAP | 3,20 | 2,66 |

### Lecture, défauts compris

- **G25 aggrave le problème** : l'avantage de « toujours » passe de +39 % à +77 %.
  - Dans un règlement neuf, l'espérance tombe sous 2. L'IA abandonne alors presque l'ambitieuse (5 % des projets).
  - La grille adverse s'affaiblit, et celui qui coche « toujours » la domine d'autant plus.
  - **À écarter.**
- **G2 réduit l'avantage à +17 %, mais rend l'option absurde.**
  - L'espérance (≈ 1,15) est toujours sous 2 : l'écran dirait toujours « moins rentable » et l'IA ne la prendrait presque jamais.
  - Pourtant « toujours » gagne encore 17 %. **L'écran donnerait un conseil faux en permanence.**
  - Le dépassement de la frontière disparaît presque (1 %), ce qui touche à l'écart de la grille (voir §5).
  - **Déconseillé.**
- **CAP réduit l'avantage à +16 %, sans changer le comportement de l'IA** (16 % d'ambitieuses, comme avant).
  - C'est le levier le plus ciblé : il supprime l'effet 1 du §3.
  - **Trois défauts** :
    - **C'est une remise en cause d'une décision VALIDÉE ce matin** (D-327, porteur : glossaire corrigé, « le dépassement de la frontière par un projet très réussi est assumé »). Le plafond ne toucherait que les ambitieuses, mais il contredit cette idée.
    - L'écran et l'IA devraient être corrigés : leur espérance compte des gains qui n'existeraient plus.
    - Audy passe à −6 % mais Haas reste à +52 % : sur 8 graines, le résultat par écurie n'est pas fiable.
- **Objectif non atteint** : **aucune variante ne ramène l'avantage de « toujours » près de zéro.**
  - Le meilleur résultat est +16 %, et « toujours » bat encore l'IA dans 17 parties sur 24.
  - Le reste vient probablement des effets 2 et 3 du §3 (échec sans perte de performance, coups d'éclat payants). Ce n'est pas mesuré séparément.
- **Effet sur le niveau de toute la grille** : dans les trois variantes, l'indice des voitures en fin de partie baisse d'environ 15 % (de 27 à 23 environ).
  - Le dépassement de la frontière, par toutes les écuries, faisait monter le niveau absolu.
  - C'est sans effet direct sur le classement, mais c'est le signe que la variante change l'équilibre de toute la grille, pas seulement le choix du joueur.

## 5. Ce qui n'est pas mesuré

- **Écart de la grille et dynasties** :
  - D-327 a montré qu'une partie de l'écart entre les voitures vient des pièces qui dépassent leur frontière, et l'écart est déjà jugé trop serré (1,67 %, objectif 1,5 – 4 %).
  - G2 et CAP suppriment presque tout dépassement : ils risquent de resserrer encore la grille.
  - À l'inverse, une ambitieuse plus forte (G25) risque de créer des séries de titres.
  - Votre priorité est d'éviter les dynasties. **Il faudrait une campagne de 30 graines × 10 saisons avant toute décision.**
- **Un vrai joueur** : le banc compare des comportements extrêmes (« toujours », « jamais »). Un joueur réel mélange les deux, selon l'écran.
- **La cause du reste (+16 %)** : les effets 2 et 3 sont des hypothèses. Un banc court permettrait de les séparer, par exemple en montant aussi les pièces déçues, ou en mesurant la régularité de la voiture.

## 6. Ce que je propose

Franchement, aucun des trois leviers essayés n'est bon à appliquer tel quel :
- G25 aggrave le problème ;
- G2 rend l'écran faux en permanence ;
- CAP défait ce que vous avez validé ce matin et laisse +16 %.

Le vrai défaut est double :
- **l'ambitieuse est trop rentable dès qu'on la prend souvent** ;
- **l'écran la juge sur une moyenne par semaine** qui ne montre pas pourquoi elle gagne : réussite sans plafond, échec sans perte.

Pistes possibles, à choisir :

- **A. Ne rien changer maintenant.**
  - Les valeurs de l'ambitieuse sont déjà déclarées provisoires (D-273, D-317) et seront reprises à la grande campagne d'équilibrage.
  - On note le problème et ces mesures pour cette campagne.
  - Défaut : le joueur averti garde un moyen simple de gagner +39 %.
- **B. Mesurer d'abord la cause du reste**, par un banc court (environ 1 h 30) qui sépare les effets 2 et 3, puis revenir avec un levier qui vise cette cause.
- **C. Faire coûter l'échec** : une ambitieuse déçue est montée quand même, ou fait perdre de la performance.
  - Cela supprime l'effet 2 et rend le pari réellement risqué.
  - À mesurer, avec une modification du code et une conception à valider.
- **D. Plafonner la réussite (CAP)**, puis adapter l'écran et l'IA, et lancer la campagne de 30 × 10.
  - **C'est une remise en cause de D-327**, à décider explicitement.
- **E. Corriger seulement l'écran** : au lieu de « plus / moins rentable », il expliquerait le pari (« rare mais peut dépasser la frontière ; un échec ne coûte que du temps »).
  - Le joueur réfléchi ne serait plus trompé, sans toucher à l'équilibre.
  - Cela peut s'ajouter à A, B ou C.

**Ma recommandation** : **B puis C**, avec **E** tout de suite.
- E est bon marché et répare ce qui choque dans l'audit : le jeu conseille mal.
- B dit si C suffit, avant de toucher à l'équilibre de toute la grille.

## 7. Calcul B (15/12/2026) : d'où vient le reste de l'avantage ?

Demande du porteur : « fais le calcul de B déjà ». Mesure **indicative** (D-120), pas d'équilibrage appliqué.

### Méthode

- **16 graines** (1 à 16) × 3 écuries (Audy, Alpine, Haas) × 2 conduites (« toujours ambitieux », « comme l'IA »), 10 saisons. Mêmes graines et même code (commit 7d03b33) pour les trois variantes.
- **REF** : le jeu tel quel. Les graines 1 à 8 sont celles du §4, les graines 9 à 16 sont nouvelles.
- **CAP** : une ambitieuse réussie ne dépasse pas la cible visée (comme au §4).
- **DET** : CAP, **plus** le pari rendu sans hasard. Au lieu d'un tirage réussite / échec, chaque ambitieuse reçoit exactement son gain moyen attendu (`esperancePari`). Même moyenne, aucune surprise.
- Les réglages CAP et DET n'existent que dans un dossier d'essai. Ils ne sont pas dans le jeu.
- Données : `donnees/calcul-b-16-graines.md` (tableaux), `donnees/bruts-calcul-b.tar.gz` (192 parties).

### Résultats (tous les indicateurs suivis)

Avantage de « toujours » sur l'IA (points cumulés sur 10 saisons, graines appariées) :

| Variante | Audy | Alpine | Haas | Ensemble | Parties où « toujours » fait moins bien que l'IA |
|---|---|---|---|---|---|
| REF | +43 % | +39 % | +70 % | **+49 %** | 7 / 48 |
| CAP | +13 % | +9 % | +64 % | **+23 %** | 15 / 48 |
| DET | +5 % | −8 % | +31 % | **+6 %** | 22 / 48 |

Effet de chaque variante, par rapport à REF, mêmes graines :

| Variante | Conduite | Audy | Alpine | Haas | Ensemble |
|---|---|---|---|---|---|
| CAP | IA | +19 % | +1 % | −23 % | +0 % |
| CAP | toujours | −6 % | −21 % | −26 % | −18 % |
| DET | IA | +13 % | +18 % | −15 % | +7 % |
| DET | toujours | −17 % | −22 % | −34 % | −24 % |

| Variante | Conduite | Points / saison | Rang moyen | Indice voiture final | Part d'ambitieuses | Paris réussis | Pièces au-delà de la cible |
|---|---|---|---|---|---|---|---|
| REF | IA | 129 | 6,9 | 27,63 | 16 % | 58 % | 6 % |
| REF | toujours | 192 | 5,6 | 29,62 | 100 % | 57 % | 24 % |
| CAP | IA | 129 | 7,0 | 23,23 | 16 % | 59 % | 0 % |
| CAP | toujours | 158 | 6,4 | 24,30 | 100 % | 57 % | 0 % |
| DET | IA | 138 | 6,7 | 24,09 | 15 % | 58 % | 0 % |
| DET | toujours | 146 | 6,6 | 24,28 | 100 % | 56 % | 0 % |

Rendement des projets (gain d'efficacité par 100 jours / par M€) :

| Variante | Normales | Ambitieuses |
|---|---|---|
| REF | 4,43 / 1,29 | 4,48 / 1,32 |
| CAP | 3,08 / 0,89 | 2,48 / 0,72 |
| DET | 2,75 / 0,80 | 2,74 / 0,80 |

### Lecture, défauts compris

- **Sur 16 graines, l'avantage de départ est plus grand qu'annoncé** : +49 % au lieu de +39 % sur 8 graines. Le chiffre du §4 était optimiste.
- **L'avantage a deux causes, à peu près à parts égales** :
  1. **le dépassement de la cible** (effet 1) : CAP le fait tomber de +49 % à +23 % ;
  2. **le hasard du pari lui-même** : à moyenne égale, sans tirage (DET), il tombe à +6 %. Avec +6 % et 22 parties sur 48 perdues contre l'IA, « toujours » n'est plus nettement meilleur.
- **Pourquoi le hasard rapporte, à moyenne égale** : un pari réussi donne une pièce meilleure, qui reste ; un pari raté ne fait perdre que du temps, la voiture garde sa pièce. Les bonnes surprises s'accumulent, les mauvaises s'effacent. C'est l'effet 2 du §3 (« échec sans perte »), maintenant mesuré.
- **Ce qui ne va pas** :
  - **Haas reste à +31 %** même en DET. Le résultat par écurie est encore instable sur 16 graines, ou l'effet dépend de la place de l'écurie.
  - **L'IA gagne aussi à DET** (+7 %) : son propre hasard lui coûtait des points. Une correction du hasard touche donc toute la grille, pas seulement le joueur.
  - **L'indice des voitures de toute la grille baisse d'environ 13 à 16 %** avec CAP ou DET (27,6 → 23 à 24). C'est le même signal qu'au §4 : la grille entière change, avec un risque de resserrer encore l'écart (D-327).
  - **DET n'est pas une proposition de jeu** : un pari sans hasard n'est plus un pari. Il sert seulement à isoler la cause.
- **Objectif non atteint** : aucune variante jouable ne ramène l'avantage près de zéro. DET y arrive (+6 %), mais il supprime le principe même du pari.

### Conséquence pour les pistes du §6

- **La piste C (faire coûter l'échec) vise exactement la seconde cause.** Si une ambitieuse ratée est montée quand même (pièce moins bonne que prévu), ou fait perdre un peu de performance, le pari redevient un vrai risque. À concevoir puis mesurer.
- **La piste D (CAP)** ne règle que la première moitié. Elle reste une remise en cause de D-327.
- **C et D ensemble** sont la seule combinaison qui ressemble à DET tout en gardant le hasard. À mesurer avec la campagne de 30 graines × 10 saisons, à cause de l'effet sur l'écart de la grille.
