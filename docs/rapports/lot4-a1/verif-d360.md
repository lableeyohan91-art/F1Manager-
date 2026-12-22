# Vérification de D-360 (pneus selon le circuit) sur le vrai code — 22/12/2026

Mesures **indicatives** (D-120). Aucun fichier du dépôt modifié. Bancs, données et tableaux : `/tmp/claude-0/s/001481905409/scratchpad/lot4/verif/`.

## En bref

- Le code D-360 du répertoire de travail donne **exactement** les mêmes résultats que le prototype du rapport A1, course par course
  (place, points, nombre d'arrêts) : 18 000 sur 18 000 pour le banc des consignes, 1 280 sur 1 280 pour le joueur assisté + règle.
  **Aucun écart** avec le prototype : tous les chiffres du rapport tiennent, y compris les défavorables.
- La chaleur au-dessus de 25 °C seulement (`max(0, T − 25)`) : le prototype faisait déjà ainsi (il recopiait le calcul de
  `facteurUsure`). Le texte de mon rapport (« température du mois − 25 °C ») était imprécis sur ce point, pas le prototype.
- L'automatique (IA, voitures neutres) est identique à la version d'avant D-360 sur toutes les courses mesurées (6 000 + 1 280).
  Le joueur assisté seul (profil P) aussi : 1 280 sur 1 280 identiques.

## Méthode

- Bancs copiés de ceux du rapport, en retirant toute modification en mémoire des coefficients :
  `verif/banc-reel.mts` (copie de `banc-proto.mts` sans la partie PROTO) et `verif/banc-p-reel.mts` (copie de `banc-p-proto.mts` sans
  la réécriture de `CONSIGNES.pneus`). La charge enregistrée est désormais lue dans le partant (`chargeCircuit` du moteur).
- Mêmes graines que le rapport : banc des consignes, graines 1 à 30, 5 écuries (Haass, Alpyne, Wiliams, Audy, Mercédes), saison 2027,
  variantes automatique / pneus conservateurs / pneus agressifs gardés toute la course. Joueur : Haass graines 1 à 16, Alpyne et
  Wiliams graines 1 à 8, profils A (automatique), P (assisté, conseils recommandés acceptés), PR (P + règle).
- Règle : « pneus conservateurs avant la course si dégradation 4 ou 5, agressifs si dégradation 1 ou 2 ».
- Contrôles d'identité : `python3` sur les fichiers JSON, clé (graine, Grand Prix, écurie, pilote, variante).

## 1. Consignes gardées toute la course (courses sèches, 5 360 courses-pilotes par consigne)

Places gagnées par course face à l'automatique (+ = mieux), intervalle à 95 %, écart de points entre parenthèses.

| Consigne | Tous circuits secs | Dégradation faible (1-2), n = 1 640 | Moyenne (3), n = 2 090 | Forte (4-5), n = 1 630 |
|---|---|---|---|---|
| Pneus conservateurs | −0,14 ± 0,07 (−6 %) | **−0,78 ± 0,11 (−18 %)** | −0,01 ± 0,11 (−6 %) | **+0,34 ± 0,12 (+7 %)** |
| Pneus agressifs | −0,38 ± 0,07 (−7 %) | **+0,25 ± 0,11 (+9 %)** | −0,63 ± 0,12 (−16 %) | −0,69 ± 0,12 (−14 %) |

Rangé par difficulté de dépasser :

| Consigne | Tous | Dépasser facile (1-2), n = 3 530 | Moyen (3), n = 260 | Difficile (4-5), n = 1 570 |
|---|---|---|---|---|
| Pneus conservateurs | −0,14 ± 0,07 (−6 %) | −0,30 ± 0,08 (−8 %) | +0,41 ± 0,30 (−4 %) | +0,14 ± 0,12 (−1 %) |
| Pneus agressifs | −0,38 ± 0,07 (−7 %) | −0,14 ± 0,08 (−1 %) | −0,80 ± 0,33 (−28 %) | −0,83 ± 0,14 (−19 %) |

Écart avec le prototype (`tableau-proto2.md`) : **aucun**, au centième près (courses identiques une à une).

Lecture, favorable et défavorable :
- L'objet de D-360 est atteint : ménager gagne sur les circuits usants, pousser gagne sur les circuits peu usants.
- D-263 tient **en moyenne** : les deux consignes gardées partout perdent encore (−0,14 et −0,38 place).
- Défavorable : la consigne à contre-emploi coûte plus cher qu'avant. Ménager sur un circuit peu usant : −0,78 place (−18 % de
  points), contre −0,49 avant D-360. Pousser sur un circuit usant : −0,69 place, contre −0,16 avant. Une consigne « jusqu'à nouvel
  ordre » oubliée d'une course à l'autre punit donc davantage le joueur.
- Les circuits de dégradation 3 restent défavorables aux pneus agressifs (−0,63), comme avant (−0,60).

## 2. La règle avec l'automatique (6 000 courses-pilotes, sec et pluie)

| Écurie | Places / course | Points | Mieux / pire |
|---|---|---|---|
| Toutes | +0,169 ± 0,047 | 19 441 → 20 296 (+4,4 %) | 22 % / 16 % |
| Haass | +0,175 ± 0,110 | 626 → 647 (+3,4 %) | 23 % / 17 % |
| Alpyne | +0,253 ± 0,112 | 814 → 952 (+17,0 %) | 24 % / 17 % |
| Wiliams | +0,130 ± 0,105 | 4 535 → 4 742 (+4,6 %) | 20 % / 17 % |
| Audy | +0,125 ± 0,107 | 299 → 338 (+13,0 %) | 22 % / 17 % |
| Mercédes | +0,163 ± 0,083 | 13 167 → 13 617 (+3,4 %) | 19 % / 14 % |

Écart avec le prototype : aucun (`verif/regle3-reel.md` identique à `regle3-proto2.md`). Les règles à une seule moitié et les règles
mêlées à la difficulté de dépasser sont dans le même fichier, identiques elles aussi.

Défavorable : « pire » à 16 % (14 à 17 % selon l'écurie), juste au-dessus de l'objectif de 15 %. Gain en places significatif pour
toutes les écuries sauf Wiliams et Audy, où l'intervalle frôle zéro.

## 3. Joueur assisté (P) et joueur assisté + règle (PR)

| Écurie (graines, courses-pilotes) | P face à A | PR face à A | PR face à P |
|---|---|---|---|
| Haass (16, 640) | +2,3 % ; +0,04 ± 0,15 place ; mieux 16 % / pire 17 % | +10,5 % ; +0,08 ± 0,20 ; 28 % / **27 %** | +8,0 % ; +0,04 ± 0,15 ; 21 % / 18 % |
| Alpyne (8, 320) | +12,8 % ; +0,18 ± 0,24 ; 17 % / 13 % | **+41,6 %** ; +0,42 ± 0,30 ; 33 % / 22 % | +25,5 % ; +0,24 ± 0,21 ; 24 % / 18 % |
| Wiliams (8, 320) | +5,8 % ; +0,23 ± 0,19 ; 14 % / 10 % | +12,5 % ; +0,30 ± 0,26 ; 28 % / 20 % | +6,4 % ; +0,07 ± 0,21 ; 21 % / 19 % |
| Moyenne des 3 écuries | +7,0 % | **+21,5 %** | +13,3 % |
| Les 3 regroupées (1 280) | +5,9 % ; +0,13 ± 0,11 ; 16 % / 14 % | +15,9 % ; +0,22 ± 0,14 ; 29 % / **24 %** | +9,4 % ; +0,10 ± 0,11 ; 22 % / 18 % |

Écart avec le prototype : aucun (le rapport donnait +21,6 % pour la moyenne : c'est un arrondi, 21,5 ici). Les profils A et P sont
identiques à la base d'avant D-360, course par course.

Lecture, favorable et défavorable :
- Le total « joueur qui suit le conseil » passe nettement au-dessus de +10 % pour les trois écuries.
- **En places, PR face à P n'est pas significatif** (+0,10 ± 0,11 regroupé ; Haass +0,04, Wiliams +0,07). Le gain en points vient
  surtout de courses où l'on passe dans les points ou près du podium. Il est très concentré chez Alpyne (8 graines : chiffre incertain).
- **Haass : pire dans 27 % des courses** (PR face à A), presque autant que « mieux » (28 %). La règle y ajoute de la variance plus que
  du gain en places.
- « Pire » à 24 % au total (PR face à A) : objectif de 15 % non atteint, comme dans le rapport.
- Le joueur assisté **qui n'applique pas la règle lui-même ne gagne rien** à D-360 (P identique à avant). Le gain passe entièrement par
  la consigne d'avant-course choisie par le joueur, donc par le briefing (`propositions.ts`, l. 144-147) : je n'ai pas vérifié si cette
  ligne du briefing est lue et suivie dans le profil P (elle n'émet pas d'ordre, donc le banc ne la suit pas).

## Ce qui reste incertain

- Une seule saison (2027) ; les 10 circuits hors calendrier 2027 ne sont pas mesurés.
- 8 graines pour Alpyne et Wiliams ; Audy et Mercédes non rejoués avec le joueur.
- L'identité de l'automatique est vérifiée sur les courses de ces bancs (2027, 5 écuries), pas sur une partie sans joueur de plusieurs
  saisons : le test d'empreinte des parties sans joueur reste la vraie preuve.
- Le profil « prise de risque » (pneus agressifs gardés partout) et le profil « mauvais » n'ont pas été rejoués.
