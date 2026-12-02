# Moteurs : programme moteur et réformes (essai, 02/12/2026, indicatif D-120)

Question du porteur : « ça aura quel impact sur les autres écuries motoristes ? Tout le monde sera au maximum ? Mercedes va encore
progresser ? » ; « comment ça marche les moteurs aux changements de réglementation ? »

## 1. Aujourd'hui (code v1.34)

- Chaque intersaison, le niveau d'un motoriste progresse un peu (rendement décroissant vers le plafond technique), reçoit l'ADUO s'il est
  en retard de 2 % ou 4 % de puissance, rattrape 15 % de l'écart au meilleur, plus un aléa.
- **Une réforme du règlement ne touche pas le niveau des motoristes** : une réforme « motorisation » change seulement le savoir des
  écuries sur l'architecture et l'énergie (leurs pièces), pas la puissance du moteur fourni.

## 2. Ce que donne le jeu réel (3 parties, 10 saisons)

- Graine 1 : départ `2027 Mercédes 19.0 | Ferrary 17.0 | Red Bul Forde 16.0 | Honnda 12.0 | Audy 13.0` → 10 ans plus tard `2037 Mercédes 21.2 | Ferrary 19.2 | Red Bul Forde 19.4 | Honnda 19.7 | Audy 18.4`
- Graine 2 : départ `2027 Mercédes 19.0 | Ferrary 17.0 | Red Bul Forde 16.0 | Honnda 12.0 | Audy 13.0` → 10 ans plus tard `2037 Mercédes 20.3 | Ferrary 19.9 | Red Bul Forde 20.0 | Honnda 19.1 | Audy 19.9`
- Graine 3 : départ `2027 Mercédes 19.0 | Ferrary 17.0 | Red Bul Forde 16.0 | Honnda 12.0 | Audy 13.0` → 10 ans plus tard `2037 Mercédes 19.6 | Ferrary 19.3 | Red Bul Forde 18.6 | Honnda 19.3 | Audy 19.5`

**Les moteurs se rejoignent déjà tout seuls** : en 8 à 10 saisons, Audy et Honda passent de 12–13 à ≈ 18,5–20, Mercédès stagne vers
19–21 ; l'écart final est de 1 à 2 points (≈ 0,6 à 1,2 % de puissance).

## 3. Essai du programme moteur (modèle seul des niveaux de moteur, 3 000 tirages, même formule que le jeu)

Le modèle seul converge un peu plus vite que le jeu réel (même tendance). Variantes : gain du programme décroissant avec le niveau
(« absolu ») ou selon le retard sur le meilleur (« retard ») ; IA raisonnable (maximal si en retard de 2 points, soutenu à partir de
0,75, sinon prudent) ou tout le monde au maximum.


### Aujourd'hui (pas de programme)
| Année | Mercédès | Ferrary | Red Bull | Audy | Honda | Écart 1er–dernier | Audy meilleur moteur |
|---|---|---|---|---|---|---|---|
| 5 | 19.8 | 19.0 | 18.7 | 17.9 | 18.0 | 2.8 | 3 % |
| 10 | 20.8 | 20.5 | 20.4 | 20.1 | 20.2 | 2.4 | 12 % |
| 20 | 22.7 | 22.7 | 22.7 | 22.7 | 22.7 | 2.0 | 23 % |

### Programme, gain absolu décroissant, IA raisonnable
| Année | Mercédès | Ferrary | Red Bull | Audy | Honda | Écart 1er–dernier | Audy meilleur moteur |
|---|---|---|---|---|---|---|---|
| 5 | 20.6 | 20.4 | 20.3 | 19.9 | 19.9 | 2.0 | 11 % |
| 10 | 22.3 | 22.3 | 22.3 | 22.3 | 22.3 | 1.9 | 20 % |
| 20 | 23.5 | 23.5 | 23.5 | 23.5 | 23.5 | 1.2 | 36 % |

### Programme, gain selon le retard, IA raisonnable
| Année | Mercédès | Ferrary | Red Bull | Audy | Honda | Écart 1er–dernier | Audy meilleur moteur |
|---|---|---|---|---|---|---|---|
| 5 | 20.4 | 20.3 | 20.2 | 20.0 | 20.0 | 1.9 | 13 % |
| 10 | 22.4 | 22.5 | 22.4 | 22.4 | 22.4 | 1.6 | 22 % |
| 20 | 23.6 | 23.7 | 23.7 | 23.7 | 23.7 | 0.9 | 45 % |

### Programme, gain absolu, TOUT LE MONDE au maximum
| Année | Mercédès | Ferrary | Red Bull | Audy | Honda | Écart 1er–dernier | Audy meilleur moteur |
|---|---|---|---|---|---|---|---|
| 5 | 21.6 | 21.1 | 20.9 | 20.4 | 20.5 | 2.4 | 7 % |
| 10 | 23.2 | 23.1 | 23.0 | 23.0 | 23.0 | 1.7 | 22 % |
| 20 | 23.6 | 23.6 | 23.6 | 23.6 | 23.6 | 1.1 | 41 % |

### Programme, gain selon le retard, TOUT LE MONDE au maximum
| Année | Mercédès | Ferrary | Red Bull | Audy | Honda | Écart 1er–dernier | Audy meilleur moteur |
|---|---|---|---|---|---|---|---|
| 5 | 21.1 | 20.9 | 20.7 | 20.4 | 20.5 | 2.1 | 11 % |
| 10 | 23.3 | 23.3 | 23.3 | 23.3 | 23.3 | 1.3 | 35 % |
| 20 | 23.8 | 23.8 | 23.8 | 23.8 | 23.8 | 0.7 | 58 % |


## 4. Conclusions

1. **Le programme moteur tel que proposé apporte peu** : les moteurs convergent déjà ; il accélère seulement une convergence qui a
   lieu de toute façon, et pousse tout le monde vers le plafond. Avec tout le monde au maximum, l'ordre ne change presque pas au début
   (Mercédès reste devant les 5 premières années) : de l'argent dépensé pour peu de décision.
2. **Le vrai manque** : au bout de 10 ans, les moteurs sont presque identiques et le restent ; aucune réforme ne rebat les cartes
   (pas d'« effet 2014 » où un motoriste prend une avance nette avec un nouveau règlement).
3. Proposition : un **programme « nouveau moteur » qui prépare la prochaine réforme moteur** (voir la fiche `fiche-moteur-maison.md`,
   section 5) : c'est là qu'investir devient un vrai pari (quand, combien, avec quel risque).

---

# Mesure de D-253, première version (02/12/2026, indicatif D-120)

12 parties × 20 saisons, mêmes graines, sans (`moteur.reforme=0`) et avec la règle ; outil `tools/mesure-moteurs.mts`, analyse
`tools/analyse-moteurs.py`.

| Indicateur | Sans la règle | Avec D-253 |
|---|---|---|
| Parties × saisons | 12 × 20 | 12 × 20 |
| Écart moteur 1er–dernier, saison 5 (points) | 2,91 | 2,60 |
| Écart moteur 1er–dernier, saison 10 (points) | 2,28 | 1,96 |
| Écart moteur 1er–dernier, saison 15 (points) | 2,47 | 1,73 |
| Écart moteur 1er–dernier, saison 20 (points) | 2,30 | 1,60 |
| Écart moteur moyen sur toutes les saisons | 2,93 | 2,61 |
| Motoristes différents en tête du classement moteur / partie | 3,42 | 4,00 |
| Réformes moteur / partie | 0,00 | 1,67 |
| Réformes où le meilleur moteur change | 0,00 | 0,65 |
| Saut de niveau moyen à une réforme (valeur absolue) | 0,00 | 1,43 |
| Plus grand saut (points) | 0,00 | 3,62 |
| Niveau Mercédès saisons 5 / 10 / 20 | 19.2 / 20.6 / 22.6 | 19.5 / 21.3 / 23.5 |
| Niveau Ferrary saisons 5 / 10 / 20 | 18.9 / 20.0 / 22.6 | 19.5 / 21.0 / 23.2 |
| Niveau Red Bull saisons 5 / 10 / 20 | 17.8 / 19.7 / 22.4 | 18.4 / 21.1 / 23.4 |
| Niveau Audy saisons 5 / 10 / 20 | 17.1 / 19.4 / 22.3 | 17.7 / 20.6 / 23.1 |
| Niveau Honda saisons 5 / 10 / 20 | 17.7 / 19.7 / 22.1 | 18.3 / 21.0 / 22.9 |
| Champions constructeurs différents / partie | 7,17 | 7,58 |
| Place moyenne eq_mercedes | 5,44 | 5,30 |
| Place moyenne eq_ferrari | 4,34 | 4,78 |
| Place moyenne eq_redbull | 5,32 | 5,42 |
| Place moyenne eq_audi | 6,62 | 6,43 |
| Place moyenne eq_mclaren | 4,88 | 5,00 |
| Place moyenne eq_aston | 5,78 | 5,95 |
| Place moyenne eq_haas | 8,25 | 8,25 |
| Place moyenne eq_cadillac | 6,94 | 6,50 |
| Place moyenne eq_williams | 5,77 | 5,81 |
| Place moyenne eq_alpine | 6,00 | 6,21 |
| Place moyenne eq_racingbulls | 6,68 | 6,36 |
| Trésorerie finale eq_mercedes (M€) | 177,58 | 221,17 |
| Trésorerie finale eq_ferrari (M€) | 188,08 | 177,92 |
| Trésorerie finale eq_redbull (M€) | 223,83 | 206,83 |
| Trésorerie finale eq_audi (M€) | 216,08 | 232,08 |

Réformes moteur par partie (avec la règle) : 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3 ; **2 parties sur 12 n'en ont aucune en 20 ans.**

## Lecture franche

- **Objectif non atteint** : la réforme rebat bien l'ordre (le meilleur moteur change dans 65 % des réformes, saut moyen 1,4 point,
  jusqu'à 3,6), mais elle **resserre** les moteurs au lieu de créer une ère dominée : l'écart 1er–dernier baisse (2,3 → 1,6 point en
  saison 20). Cause : tout le monde repart de la moyenne, et la préparation des uns et des autres se compense.
- **Les niveaux continuent de monter vers le plafond** (≈ 23 en saison 20, plafond 24) : la réforme ne fait pas redescendre les
  moteurs ; le souci du porteur (« si on n'y touche pas, ils sont au max ») reste entier.
- **Pas de garantie** : la réforme moteur dépend du vote ; 2 parties sur 12 n'en ont aucune.
- Effets sur les écuries : faibles et dans le bruit (champions différents 7,2 → 7,6 ; Cadillac 6,9 → 6,5 ; Ferrary 4,3 → 4,8).

## Pistes (à décider par le porteur)

1. Un **calendrier moteur à part** (nouvelle génération tous les 8 à 12 ans, annoncée 3 ans avant) : réforme garantie.
2. Une **nouvelle génération repart plus bas** (base = moyenne − quelques points) : de la marge de développement revient, la
   préparation et le pari pèsent davantage, et les moteurs ne saturent plus au plafond.
3. Ensuite, nouvelle mesure avant toute mise en ligne.

---

# Mesure de D-254 : générations de moteurs (2031 puis tous les 8 à 12 ans), clientes, prix (02/12/2026, indicatif D-120)

12 parties × 20 saisons, mêmes graines ; « sans » = `moteur.reforme=0` (ancien fonctionnement).

| Indicateur | Sans la règle | Avec D-253 |
|---|---|---|
| Parties × saisons | 12 × 20 | 12 × 20 |
| Écart moteur 1er–dernier, saison 5 (points) | 2,91 | 2,01 |
| Écart moteur 1er–dernier, saison 10 (points) | 2,28 | 2,06 |
| Écart moteur 1er–dernier, saison 15 (points) | 2,47 | 2,23 |
| Écart moteur 1er–dernier, saison 20 (points) | 2,30 | 2,36 |
| Écart moteur moyen sur toutes les saisons | 2,93 | 2,74 |
| Motoristes différents en tête du classement moteur / partie | 3,42 | 4,33 |
| Réformes moteur / partie | 0,00 | 2,00 |
| Réformes où le meilleur moteur change | 0,00 | 0,79 |
| Saut de niveau moyen à une réforme (valeur absolue) | 0,00 | 1,09 |
| Plus grand saut (points) | 0,00 | 4,11 |
| Niveau Mercédès saisons 5 / 10 / 20 | 19.2 / 20.6 / 22.6 | 17.9 / 19.8 / 21.9 |
| Niveau Ferrary saisons 5 / 10 / 20 | 18.9 / 20.0 / 22.6 | 17.7 / 19.2 / 22.2 |
| Niveau Red Bull saisons 5 / 10 / 20 | 17.8 / 19.7 / 22.4 | 18.5 / 19.6 / 22.0 |
| Niveau Audy saisons 5 / 10 / 20 | 17.1 / 19.4 / 22.3 | 17.8 / 19.2 / 21.9 |
| Niveau Honda saisons 5 / 10 / 20 | 17.7 / 19.7 / 22.1 | 17.9 / 19.4 / 21.8 |
| Champions constructeurs différents / partie | 7,17 | 6,92 |
| Place moyenne eq_mercedes | 5,44 | 4,93 |
| Place moyenne eq_ferrari | 4,34 | 4,95 |
| Place moyenne eq_redbull | 5,32 | 4,99 |
| Place moyenne eq_audi | 6,62 | 6,09 |
| Place moyenne eq_mclaren | 4,88 | 5,78 |
| Place moyenne eq_aston | 5,78 | 5,66 |
| Place moyenne eq_haas | 8,25 | 8,31 |
| Place moyenne eq_cadillac | 6,94 | 6,93 |
| Place moyenne eq_williams | 5,77 | 6,07 |
| Place moyenne eq_alpine | 6,00 | 6,20 |
| Place moyenne eq_racingbulls | 6,68 | 6,10 |
| Trésorerie finale eq_alpine (M€) | 156,92 | 147,67 |
| Trésorerie finale eq_aston (M€) | 292,50 | 243,50 |
| Trésorerie finale eq_audi (M€) | 216,08 | 180,08 |
| Trésorerie finale eq_cadillac (M€) | 183,92 | 253,58 |
| Trésorerie finale eq_ferrari (M€) | 188,08 | 180,17 |
| Trésorerie finale eq_haas (M€) | 117,92 | 92,83 |
| Trésorerie finale eq_mclaren (M€) | 226,67 | 152,50 |
| Trésorerie finale eq_mercedes (M€) | 177,58 | 168,42 |
| Trésorerie finale eq_racingbulls (M€) | 205,67 | 178,58 |
| Trésorerie finale eq_redbull (M€) | 223,83 | 285,00 |
| Trésorerie finale eq_williams (M€) | 122,42 | 98,08 |
| Écuries endettées en fin de partie (dette > 0) / partie | 0,17 | 1,08 |
| Changements de motoriste / partie | 0,00 | 6,83 |
| Fournitures obligatoires / partie | 0,00 | 0,00 |

## Lecture franche

- **Garanti** : 2 générations par partie (2031, puis 2039 à 2043). Le meilleur moteur change à **79 %** des générations ; plus grand
  saut 4,1 points ; 4,3 motoristes différents en tête du classement moteur par partie (3,4 avant).
- **Saturation freinée, pas supprimée** : niveaux ≈ 21,9 en saison 20 (22,6 avant), toujours en hausse entre deux générations.
- **Pas d'ère dominée** : l'écart entre moteurs reste ≈ 2 points (les préparations de l'IA se ressemblent : 1,4 à 4,2 points). La
  génération rebat l'ordre, sans créer de domination à la Mercédès 2014. Objectif non atteint si c'est ce qu'on veut.
- **Clientes** : 6,8 changements de motoriste par partie (≈ 3,4 par génération sur 7 clientes : beaucoup) ; aucune fourniture
  obligatoire (l'IA signe toujours à temps). McLaren recule (4,9 → 5,8 de place moyenne), Mercédès progresse (5,4 → 4,9).
- **Prix des moteurs** : écuries endettées en fin de partie **0,2 → 1,1** par partie ; trésorerie finale Haas 118 → 93 M€, Williams
  122 → 98, McLaren 227 → 153. Le prix pèse sur les petites, sans faillite constatée.
- Champions constructeurs différents : 7,2 → 6,9 (pas de gain de variété).

---

# Mesure de D-255 + D-256 (générations tous les 5 à 8 ans, écart qui se referme, préparation relative, profils) — 02/12/2026

12 parties × 20 saisons, mêmes graines ; « sans » = ancien fonctionnement.

| Indicateur | Sans la règle | Avec D-253 |
|---|---|---|
| Parties × saisons | 12 × 20 | 12 × 20 |
| Écart moteur 1er–dernier, saison 5 (points) | 2,91 | 2,82 |
| Écart moteur 1er–dernier, saison 10 (points) | 2,28 | 2,09 |
| Écart moteur 1er–dernier, saison 15 (points) | 2,47 | 1,74 |
| Écart moteur 1er–dernier, saison 20 (points) | 2,30 | 1,76 |
| Écart moteur moyen sur toutes les saisons | 2,93 | 2,60 |
| Motoristes différents en tête du classement moteur / partie | 3,42 | 4,83 |
| Réformes moteur / partie | 0,00 | 2,83 |
| Réformes où le meilleur moteur change | 0,00 | 0,79 |
| Saut de niveau moyen à une réforme (valeur absolue) | 0,00 | 2,09 |
| Plus grand saut (points) | 0,00 | 7,01 |
| Niveau Mercédès saisons 5 / 10 / 20 | 19.2 / 20.6 / 22.6 | 15.9 / 18.7 / 22.1 |
| Niveau Ferrary saisons 5 / 10 / 20 | 18.9 / 20.0 / 22.6 | 15.8 / 18.7 / 22.4 |
| Niveau Red Bull saisons 5 / 10 / 20 | 17.8 / 19.7 / 22.4 | 16.9 / 19.0 / 21.7 |
| Niveau Audy saisons 5 / 10 / 20 | 17.1 / 19.4 / 22.3 | 15.9 / 19.0 / 22.0 |
| Niveau Honda saisons 5 / 10 / 20 | 17.7 / 19.7 / 22.1 | 16.1 / 18.8 / 21.9 |
| Champions constructeurs différents / partie | 7,17 | 6,58 |
| Place moyenne eq_mercedes | 5,44 | 5,15 |
| Place moyenne eq_ferrari | 4,34 | 5,15 |
| Place moyenne eq_redbull | 5,32 | 5,01 |
| Place moyenne eq_audi | 6,62 | 6,01 |
| Place moyenne eq_mclaren | 4,88 | 5,75 |
| Place moyenne eq_aston | 5,78 | 5,33 |
| Place moyenne eq_haas | 8,25 | 8,54 |
| Place moyenne eq_cadillac | 6,94 | 6,91 |
| Place moyenne eq_williams | 5,77 | 6,24 |
| Place moyenne eq_alpine | 6,00 | 5,94 |
| Place moyenne eq_racingbulls | 6,68 | 5,97 |
| Trésorerie finale eq_alpine (M€) | 156,92 | 136,67 |
| Trésorerie finale eq_aston (M€) | 292,50 | 208,58 |
| Trésorerie finale eq_audi (M€) | 216,08 | 206,83 |
| Trésorerie finale eq_cadillac (M€) | 183,92 | 169,33 |
| Trésorerie finale eq_ferrari (M€) | 188,08 | 201,08 |
| Trésorerie finale eq_haas (M€) | 117,92 | 88,00 |
| Trésorerie finale eq_mclaren (M€) | 226,67 | 258,67 |
| Trésorerie finale eq_mercedes (M€) | 177,58 | 166,17 |
| Trésorerie finale eq_racingbulls (M€) | 205,67 | 165,58 |
| Trésorerie finale eq_redbull (M€) | 223,83 | 244,83 |
| Trésorerie finale eq_williams (M€) | 122,42 | 112,50 |
| Écuries endettées en fin de partie (dette > 0) / partie | 0,17 | 0,75 |
| Changements de motoriste / partie | 0,00 | 4,00 |
| Fournitures obligatoires / partie | 0,00 | 0,00 |
| Avance du meilleur moteur sur la moyenne, année 1 de la génération | — | 1,53 |
| Avance du meilleur moteur sur la moyenne, année 2 de la génération | — | 1,30 |
| Avance du meilleur moteur sur la moyenne, année 3 de la génération | — | 1,02 |
| Avance du meilleur moteur sur la moyenne, année 4 de la génération | — | 0,89 |
| Avance du meilleur moteur sur la moyenne, année 5 de la génération | — | 0,70 |
| Avance du meilleur moteur sur la moyenne, année 6+ de la génération | — | 0,69 |
| Points forts différents parmi les 5 moteurs, par génération | — | 3,00 |

## Lecture franche

- **La marche existe** : avance du meilleur moteur sur la moyenne 1,53 point en année 1 (≈ 0,9 % de puissance), puis 1,30, 1,02, 0,89,
  0,70. **Objectif partiellement atteint** : la baisse après l'année 3 est trop lente (plancher ≈ 0,7 point, entretenu par l'aléa annuel
  des motoristes).
- **Plus de plafond** : les moteurs repartent plus bas à chaque génération (≈ 16 en saison 5, 22 en saison 20).
- **Caractères variés** : 3 points forts différents en moyenne parmi les 5 moteurs de chaque génération.
- **Clientes** : 4 changements de motoriste par partie (≈ 1,4 par génération) ; aucune fourniture obligatoire.
- **Argent** : écuries endettées en fin de partie 0,17 → 0,75 par partie (prix moitié moindre : 1,1 → 0,75) ; Haas 118 → 88 M€.
- **Défavorable** : champions constructeurs différents 7,2 → 6,6 ; Ferrary 4,3 → 5,2 et McLaren 4,9 → 5,8 de place moyenne.
- Correction en cours : rattrapage plus fort en fin de génération (20/40/65/85/90 %) et aléa annuel des motoristes divisé par deux.

## Après correction (rattrapage 20/40/65/85/90 %, aléa annuel ÷ 2) — 12 parties × 14 saisons

| Avance du meilleur moteur sur la moyenne (points) | Année 1 | 2 | 3 | 4 | 5 | 6+ |
|---|---|---|---|---|---|---|
| Avant correction (12 × 20) | 1,53 | 1,30 | 1,02 | 0,89 | 0,70 | 0,69 |
| **Version mise en ligne** | **1,61** | **1,23** | **0,71** | **0,48** | **0,33** | **0,35** |

Conforme à la demande du porteur : vraie avance en années 1 et 2, moindre en 3, faible en 4, presque nulle ensuite. Écuries
endettées en fin de partie : 0,5 par partie (14 saisons ; non comparable aux mesures sur 20 saisons). Les autres indicateurs (places,
champions, trésorerie) n'ont pas été remesurés sur 20 saisons après cette correction : à refaire lors de la campagne d'équilibrage.
