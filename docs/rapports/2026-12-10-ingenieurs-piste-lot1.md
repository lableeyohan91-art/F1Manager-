# Ingénieurs de piste, lot 1 — mesure avant/après (D-302, version 1.77)

Rapport court (D-120 : mesures indicatives) mais complet sur les indicateurs suivis (D-076). Conception : §9 de
`docs/systemes/fiche-ingenieurs-de-piste.md`.

## 1. Conditions

- **Avant** : version 1.76 (commit `b5e71eb`), copie séparée du dépôt. **Après** : 1.77 (ingénieurs de piste).
- Mêmes graines (1 à 16), mêmes mécaniques, 7 saisons simulées par graine (6 saisons complètes mesurées, 96 saisons au total),
  monde sans joueur. Script : `tools/mesure-ingenieurs-piste.mts` (lancé sur chaque copie du dépôt, 2 × 8 graines).
- **Limite de la comparaison** : les 22 ingénieurs sont créés en dernier, pour ne pas décaler les tirages du monde de départ ; mais les
  personnes créées en cours de partie ont des identifiants décalés, donc des tirages différents. La comparaison graine par graine ne
  vaut donc rien : seules les **moyennes** sur 96 saisons se comparent. Un écart inférieur à environ deux erreurs types est du bruit.

## 2. Tableau complet (moyennes sur 96 saisons, ou sur 16 parties pour la taille, le temps et la cohérence)

| Indicateur | Avant (1.76) | Après (1.77) | Écart | Lecture |
| --- | --- | --- | --- | --- |
| Écart de points champion – 2e (pilotes) | 50,5 (σ 42,5) | 57,1 (σ 43,9) | +6,6 | bruit (erreur type de l'écart ≈ 6,2) |
| Écart de points champion – 2e (constructeurs) | 103,1 (σ 80,7) | 97,9 (σ 79,2) | −5,2 | bruit |
| Vainqueurs différents par saison | 7,72 (σ 1,48) | 7,55 (σ 1,55) | −0,17 | bruit (≈ 0,22) ; **toujours au-dessus de l'objectif** (voir §4) |
| Champions différents en 6 saisons | 3,88 | 4,00 | +0,13 | bruit |
| Abandons (% des départs) | 7,92 | 7,87 | −0,04 | inchangé |
| Écart moyen du 2e au vainqueur (% du tour) | 0,302 | 0,304 | +0,002 | inchangé |
| **Perte moyenne due au réglage (% du tour)** | **0,062** | **0,058** | **−0,004** | effet voulu : les ingénieurs règlent un peu mieux en moyenne (−6 %) |
| Changements de baquet titulaire par saison | 4,07 | 4,13 | +0,05 | inchangé ; **objectif 1 – 3 non atteint** (avant comme après) |
| Personnes dans le monde | 490,6 | 525,6 | +35,0 | 22 ingénieurs actifs + leur vivier + quelques retraités |
| Personnes actives | 132 | 154 | +22 | les 22 ingénieurs de piste |
| Ingénieurs de piste actifs | — | 22 | | toujours 2 par écurie |
| Ingénieurs de piste libres (vivier) | — | 8,6 (σ 2,2) | | jamais à court |
| Affectations pilote → ingénieur | — | 22 | | chaque titulaire a son ingénieur (IA) |
| Synergie moyenne (fin de partie, binômes conservés) | — | 47,5 | | |
| Binômes « Légendaires » par partie (fin) | — | 9 | | sur ≈ 57 binômes conservés par partie |
| **Taille de la sauvegarde (Ko, fin de partie)** | **5 162** | **5 597** | **+435 (+8,4 %)** | **défavorable** (voir §3) |
| **Temps de calcul (s pour 7 saisons)** | **42,0** | **46,6** | **+4,6 (+11 %)** | **défavorable** (voir §3) |
| Incohérences en fin de partie (16 parties) | 1 | 1 | 0 | la même dans les deux cas, déjà connue : « Hammilton, 49 ans, titulaire » (graine 8), sans lien |

## 3. Effet des ingénieurs (mesure à part, 3 graines, début de partie puis 4 saisons plus tard)

Multiplicateur de l'erreur de réglage (1 = sans effet ; moins de 1 = mieux) :

| Graine | Saison | Réglages : min / moyenne / max | Analyse : min / moyenne / max | Synergie moyenne des binômes actifs |
| --- | --- | --- | --- | --- |
| 1 | 2027 | 0,85 / 0,97 / 1,05 | 0,87 / 0,98 / 1,10 | 48 |
| 1 | 2031 | 0,83 / 0,94 / 1,00 | 0,81 / 0,92 / 1,00 | 59 |
| 2 | 2027 | 0,85 / 0,97 / 1,11 | 0,89 / 0,99 / 1,09 | 51 |
| 2 | 2031 | 0,81 / 0,91 / 1,00 | 0,81 / 0,91 / 0,99 | 55 |
| 3 | 2027 | 0,85 / 0,97 / 1,12 | 0,87 / 0,97 / 1,07 | 43 |
| 3 | 2031 | 0,79 / 0,93 / 1,04 | 0,81 / 0,93 / 1,05 | 41 |

En temps au tour : l'erreur de réglage de base vaut ≈ 0,068 % du tour ; entre le meilleur binôme (0,79) et le moins bon (1,12),
l'écart est d'environ **0,02 % du tour** (≈ 0,02 s sur un tour de 90 s). C'est l'ordre de grandeur voulu (critique n°1 de la fiche :
moins de 0,05 %). Un pilote **sans ingénieur** (1,3) perd ≈ 0,02 % du tour de plus qu'avec un ingénieur moyen.

## 4. Ce qui est défavorable ou non atteint (dit franchement)

1. **Sauvegarde +8,4 %** (5,2 → 5,6 Mo en fin de partie de 7 saisons) et **calcul +11 %**. La cause principale n'est pas le système des
   ingénieurs lui-même (0,5 s sur 28 s pour 4 saisons, mesuré à part) mais les **22 personnages en plus** : chacun a des souvenirs, des
   relations, une carrière, et passe dans le marché du personnel. C'était le risque n°3 de la fiche. Pas d'action pour l'instant ;
   si la taille gêne sur téléphone, le levier est le vivier (réserve minimale de 6 libres) ou un compactage plus fort de la mémoire du
   personnel.
2. **Les notes des ingénieurs montent avec les années** (facteur moyen 0,97 → 0,92 en 4 saisons) : c'est la progression normale du
   personnel (D-051), mais elle rend l'effet moyen un peu plus fort avec le temps. À regarder à la grande campagne d'équilibrage.
3. **Mobilité des ingénieurs** : sur une partie observée, 5 des 22 ingénieurs ont changé d'écurie en 2 saisons (marché du personnel
   ordinaire), ce qui casse des binômes. C'est réaliste, mais l'histoire « l'ingénieur suit son pilote » n'existe pas encore (lot 3).
4. Objectifs déjà non atteints avant ce lot, **inchangés** : vainqueurs différents par saison (7,6 pour un objectif de 2 à 5) et
   changements de baquet (4,1 pour 1 à 3). Ce lot n'y change rien, et ne devait rien y changer.

## 5. Provisoire

Toutes les valeurs (`src/engine/balance/ingenieurs.ts`) sont provisoires (D-120) : effet ±25 %, pénalité sans ingénieur ×1,3, gain de
synergie 2 par Grand Prix, érosion de 20 % par saison de séparation.

## 6. Tests ajustés (suite complète : 775/780 au premier passage, puis 780/780)

| Test | Cause | Ajustement |
| --- | --- | --- |
| `baquet-libere` (format) | le format passe de 59 à 60 | compare au format courant |
| `saison` (taille après 10 saisons) | 6,22 Mo pour une limite de 5,8 Mo (hausse du §4) | limite relevée à 6,3 Mo, comme pour les recruteurs (D-249) |
| `budget-developpement` | les deux budgets testés ont le même budget utilisable : seul le hasard sépare le nombre de pièces (graines 1 à 3, avant : 87/89, 81/81, 85/85 ; après : 93/91, 79/79, 84/84) | tolérance de 3 pièces ; le défaut surveillé (moitié moins de pièces) reste détecté |
| `sponsoring` (2 tests) | avec les tirages décalés, Audy fait un vrai podium en mai 2028 et a déjà eu l'opération de la saison (une seule par saison) | le scénario retire cette opération avant de tester le mécanisme |

Aucun de ces échecs ne venait d'un défaut du jeu.
