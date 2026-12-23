# Joueur appliqué sur 10 saisons — mesure longue, version 1.99.26 (23/12/2026)

Mesure **indicative** (D-120), méthode D-076. Aucun fichier du jeu modifié. Tableaux complets : `tableaux.md`. Parties : `donnees/`
(noms altérés). Scripts : `banc.mts`, `lancer.sh`, `convertir.py`, `analyse.py`, `crochet.diff` (voir « Banc »).

**Échantillon** : 24 graines × 10 saisons, pour Haass, Mercédes et Aston Martyn. 168 parties (24 IA, 144 avec joueur).
Les « ± » sont des intervalles à 95 %, sur des écarts comparés graine par graine.

## Dynasties (en tête)

Grille entière, titre constructeurs. La partie IA est la même quelle que soit l'écurie observée.

| Sur 24 parties de 10 saisons | IA | Appliqué avec Mercédes | avec Aston Martyn | avec Haass |
|---|---|---|---|---|
| Plus longue série de titres (moyenne) | 2,83 | 2,67 | 2,58 | 2,54 |
| Plus longue série (maximum) | 5 | 5 | 4 | 4 |
| Parties avec 3 titres de suite ou plus | 13 | 11 | 13 | 11 |
| **Parties avec 5 titres de suite ou plus** | **2** | **2** | **0** | **0** |
| Champions différents sur 10 saisons | 5,25 | 5,46 | 5,46 | 5,50 |

- **Aucune hausse des dynasties avec un joueur**, ni en constructeurs, ni en pilotes (tableau 1 de `tableaux.md`). La légère baisse
  peut être du hasard (écarts de −0,17 à −0,29 ± 0,5).
- Aucune partie à 7 titres de suite.
- **Signal à surveiller : avec Mercédes, le joueur gagne plus de titres constructeurs** : 37 sur 240 (appliqué) et 29 (assisté),
  contre 22 pour l'IA, soit +0,62 ± 0,50 titre par partie (appliqué). Ces titres ne s'enchaînent pas : jamais plus de 3 de suite
  (4 pour Mercédes en IA), aucune partie à 5. Les titres pilotes montent moins (28 contre 21).
- Aston Martyn (+4 titres) et Haass (−3) : rien de net.

## La réponse : l'avance du joueur appliqué est-elle réelle ?

**Oui pour le sens, avec une taille encore mal connue.** Toutes écuries ensemble, le joueur appliqué marque **+22,5 % ± 10,3** de points
de plus que l'IA sur 10 saisons, et fait mieux sur 20 graines sur 24.

| Appliqué − IA, points | Saisons 1-3 | Saisons 4-6 | Saisons 7-10 | 10 saisons | Parties mieux (10 saisons) |
|---|---|---|---|---|---|
| Mercédes | +3,8 % ± 3,8 | +9,8 % ± 16,4 | +21,6 % ± 33,1 | **+9,3 % ± 10,3** | 15/24 |
| Aston Martyn | +43,0 % ± 23,0 | +23,6 % ± 25,7 | +23,5 % ± 26,4 | **+25,1 % ± 22,5** | 18/24 |
| Haass | +18,4 % ± 17,2 | +42,7 % ± 27,7 | +29,7 % ± 24,1 | **+33,1 % ± 19,5** | 17/24 |
| Les trois ensemble | +21,7 % ± 8,9 | +25,3 % ± 13,1 | +25,0 % ± 16,9 | **+22,5 % ± 10,3** | 20/24 |

**Réserve importante** : les deux moitiés de l'échantillon ne donnent pas la même taille.

| Les trois ensemble, appliqué − IA | Saisons 1-3 | 10 saisons |
|---|---|---|
| Graines 1 à 12 | +18,3 % ± 11,0 | +36,7 % ± 14,6 |
| Graines 13 à 24 (toutes neuves) | +25,2 % ± 15,6 | **+10,9 % ± 13,1** |

Sur les graines neuves seules, l'avance sur 10 saisons n'est pas démontrée. Le « +22 % » est à lire comme « probablement entre +10 et
+30 % ». Les graines 1 à 12 de Haass et Mercédes reprennent aussi, sur les 3 premières saisons, les parties de la mesure précédente.

### Objectif « +10 % de points »

- **Haass** : atteint (+33 %, borne basse +14 %).
- **Aston Martyn** : atteint en moyenne (+25 %), pas sûr (borne basse +3 %).
- **Mercédes** : **non atteint** (+9,3 %, de −1 à +20 %). En saisons 1-3, quand elle est encore une écurie de tête : +3,8 % ± 3,8.

### L'écart grandit-il ou s'efface-t-il ?

- **Il ne s'efface pas.** En points par saison, il a plutôt tendance à grandir, sans que la hausse soit démontrée (début → fin :
  Mercédes +15 → +27, Aston Martyn +16 → +47, Haass +9 → +45).
- **Il devient beaucoup plus incertain** : les mondes divergent. La ressemblance entre la partie IA et la partie avec joueur
  (corrélation des points) passe d'environ 0,85-0,93 en 2027 à 0,2-0,6 en fin de partie.
- **Mercédes n'est une écurie de tête qu'au début** : en IA, elle passe de 449 points (2,5e) en 2027 à 128 points (7,6e) en 2036.
- **Aston Martyn n'est pas « milieu-haut » au début** (26 points en 2027, comme Haass) : elle monte ensuite (219 points en 2036).
  Il manque donc un vrai milieu-haut stable.

## Renvois du joueur (défavorable, nouveau)

| | Assisté | Appliqué |
|---|---|---|
| Mercédes | **9 renvois sur 24** | **12 sur 24** |
| Aston Martyn | 1 sur 24 | 1 sur 24 |
| Haass | 0 | 0 |

- Tous les renvois Mercédes tombent entre 2031 et 2035, pendant le déclin de l'écurie. La mesure précédente (3 saisons) n'en voyait aucun.
- Après un renvoi, l'IA reprend l'écurie. Le tableau principal mesure donc « la partie d'un joueur », renvoi compris : sur Mercédes en
  saisons 7-10, 54 saisons sur 96 seulement sont encore dirigées par le joueur.
- En ne gardant que les saisons avec le joueur en poste (tableau 9, **qui favorise le joueur** car les mauvaises parties sortent) :
  Mercédes +3,8 % / +10,0 % / +36,6 % par tranche.
- Cause **non vérifiée** : attentes élevées envers une écurie qui décline. On ne sait pas si un directeur de l'IA serait renvoyé autant.

## Assisté, et la part de la consigne de pneus

- **Assisté − IA** (sans consigne) : +13,7 % ± 11,7 toutes écuries ensemble, mieux sur 19 graines sur 24. Par écurie, aucun n'est
  significatif sur 10 saisons (Mercédes +7,1 ± 10,8 ; Aston Martyn +15,9 ± 23,0 ; Haass +18,0 ± 25,3). Sur les graines 13-24 : +4,8 ± 17,5.
- **La consigne de pneus ajoute** +7,6 % ± 7,5 (appliqué − assisté), à la limite du hasard. Elle est nette en début de partie pour
  Mercédes (+3,9 % ± 2,3, mieux sur 19 graines sur 24) et s'efface ensuite dans le bruit (−2,9 % ± 23,6 en saisons 7-10).

## Autres indicateurs (moyenne par saison sur 10 saisons, appliqué contre IA)

| | Mercédes IA → appliqué | Aston Martyn | Haass |
|---|---|---|---|
| Points constructeurs | 219,7 → 240,2 | 138,6 → 173,4 | 117,6 → 156,5 |
| Place constructeurs | 5,64 → 5,15 | 6,88 → 5,78 | 7,33 → 6,15 |
| Victoires | 2,16 → 2,75 | 1,27 → 1,77 | 0,99 → 1,40 |
| Podiums | 6,6 → 7,5 | 3,9 → 5,2 | 3,3 → 4,4 |
| Points du meilleur pilote | 147 → 155 | 97 → 121 | 81 → 104 |
| Points du second pilote | 72 → 86 | 41 → 52 | 37 → 52 |
| Trésorerie de fin de saison (M€) | 157 → 180 | 164 → 204 | 86 → 98 |
| Trésorerie après la 10e saison (M€) | 113 → 131 | 234 → **324** | 108 → 123 |
| Abandons (%) | 6,9 → 6,5 | 7,2 → 7,1 | 7,7 → 7,5 |

- **Défavorable (lot 6, D-362)** : la trésorerie qui dort augmente avec un joueur, surtout Aston Martyn (+90 ± 47 M€ au bout de 10 ans).
- Aucune saison finie à découvert, dans aucune direction.
- Grille : écuries victorieuses par saison (5,9 à 6,1), victoires du champion (7,1 à 7,3) et écarts entre 1er et 2e (constructeurs
  85 à 93 contre 93 ; pilotes 48 à 52 contre 55) ne changent pas nettement.
- Détail avec incertitudes, place des pilotes, saison par saison et graine par graine : `tableaux.md`.

## Ce qui a été comparé

| Nom | Qui dirige | Courses |
|---|---|---|
| IA (référence) | l'IA | automatiques |
| Assisté | joueur, 8 domaines délégués | conseils recommandés acceptés (au plus 4 décisions « au choix » par course) |
| Appliqué | idem | idem, plus la consigne de pneus du briefing avant chaque course |

Mêmes graines (1 à 24), mêmes mécaniques, 2027 à 2036. « Tout délégué » **non mesuré** cette fois. Le joueur simulé ne fait, hors
courses, que l'affectation des ingénieurs de piste : ce n'est pas un « joueur complet ».

## Banc (à relire avant de s'y fier)

- Le banc précédent resimulait la course à chaque tour (environ 14 heures pour ce volume). Dans une **copie de travail** du moteur, hors
  dépôt, j'ai ajouté un point d'observation tour par tour (`crochet.diff`) et la course n'est resimulée que lorsqu'un ordre s'ajoute.
  Environ 7 fois plus rapide.
- **Vérifié** : sur la graine 1, résultats identiques course par course à l'ancienne méthode non modifiée (Haass et Mercédes,
  appliqué, 9 saisons, 180 courses chacun ; Haass assisté, 8 saisons ; IA, 10 saisons). Seule différence : un champ d'information sur
  les consignes, mal recopié par mes fichiers intermédiaires, non utilisé.
- Le moteur de la copie est celui du dépôt à la fin de la mesure. Trois fichiers d'interface (`src/ui/`) ont changé dans le dépôt
  pendant la mesure (pas par moi) : sans effet sur les simulations.
- Ma commande d'attente de fin a été arrêtée à sa limite de 2 h ; la mesure, lancée à part, s'est terminée normalement.

## Observation en marge : les stratèges de l'IA voient les ordres futurs du joueur

- **Vu** : pendant la mise au point, un arrêt d'une voiture de l'IA s'est déplacé du tour 23 au tour 20 selon que la simulation
  connaissait ou non un ordre donné plus tard à une voiture du joueur.
- **Lu dans le code** (`src/engine/systems/saison/course-piste.ts`, fonction `projeter`) : la projection des stratèges reprend les ordres
  des tours **à venir** de tous les partants.
- **Conséquences probables, non mesurées** : en course, l'IA « sait » ce que le joueur a ordonné pour plus tard ; et quand le joueur
  donne un ordre, le passé déjà affiché peut changer. À vérifier par un test, puis à trancher (l'IA n'est pas censée avoir d'avantage caché).

## Limites

- Trois écuries sur onze. Beaucoup d'indicateurs comparés : un résultat « significatif » isolé peut être dû au hasard.
- Les pourcentages des petites écuries portent sur peu de points au début (26 points par saison : +5 points font +19 %).
- La consigne de pneus est suivie parfaitement, à chaque course, pour les deux pilotes.

## Pistes (à décider, rien n'est tranché)

1. Vérifier la projection qui lit les ordres futurs (un test).
2. Regarder les renvois sur une écurie qui décline : attentes du propriétaire, et comparaison avec un directeur de l'IA.
3. Ne pas régler l'avance du joueur sur ces chiffres avant les campagnes prévues (D-095, D-120). Pour resserrer l'intervalle, ajouter
   des graines (environ 1 h 30 par tranche de 12 graines et 3 écuries avec ce banc).
