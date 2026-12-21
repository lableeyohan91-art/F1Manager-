# Enquête Yas Marinna, suite : d'où vient l'erreur du stratège sur « 1 arrêt contre 2 arrêts » ? (D-284 / D-285, option B)

21/12/2026. **Diagnostic seulement** : aucun code ni réglage du jeu n'est modifié. Mesures **indicatives** (D-120).
Suite de `rapport.md` (même dossier), §4 et §7-B.

## 1. En bref

- L'erreur du stratège sur l'écart entre 1 et 2 arrêts est confirmée **sur les 30 circuits** : en moyenne **9,8 s** d'erreur par circuit (de 0,3 s à 29 s).
- **Cause 1 (falaise tirée au hasard) : démontrée, mais faible.** Elle pèse 0,1 à 1,5 s selon le circuit. Elle n'explique ni Catalunia (Barcelone), ni Sakir (Sakhir).
- **Une autre cause, non prévue, explique Catalunia, Sakir, Lussail, Sepanng et Istambull** : derrière une autre voiture, un pneu s'use **35 % plus vite** (réglage `PNEUS_VARIABLES.suiviUsure` = 0,35). Le stratège l'ignore. Les longs relais d'un plan à 1 arrêt arrivent donc à la falaise plus tôt que prévu. Effet : 11 à 22 s sur ces cinq circuits.
- **Cause 2 (coût d'un arrêt en piste) : démontrée, et c'est la plus grosse ailleurs.** Un arrêt de plus coûte en réalité **0,5 à 27,6 s** de trafic selon le circuit, contre 0,8 à 7,4 s comptés par le stratège. Elle explique Hungarorring, Zandvort, Gilles-Villeneuves (Montréal), Interlagoss, Silverston (Silverstone), Suzuca, Spielbergh.
- **À Yas Marinna, la cause 2 n'est pas en cause** (le forfait y est même un peu trop cher). Les 3,4 s d'erreur viennent des arrêts avancés en course (+1,9 s) et de l'usure derrière les autres (+1,9 s). Cela **corrige** une affirmation du premier rapport (voir §7).
- **Cartes de stratégie du joueur** : le signe (« 1 arrêt » ou « 2 arrêts » plus rapide) est juste en moyenne sur les 30 circuits. Mais l'écart affiché est **au moins 2 fois trop petit** sur 20 circuits sur 30.
- Trois corrections testées **hors du jeu** ramènent l'erreur moyenne de 9,8 s à **2,2 s**. Rien n'est appliqué : c'est à toi de décider (§10).

## 2. Méthode

Outils : `tools/strategie-causes.mts` (mesure), `tools/strategie-causes-sonde.mjs` (sonde de lecture), `tools/analyse-strategie-causes.py` (analyse).
Données : `suite/resume.json` (tous les résultats), `suite/paires.json` (une ligne par pilote et par course).

**Comme l'enquête précédente :**
- pour chaque graine, la dernière manche de la saison est courue sur le circuit étudié ;
- le stratège calcule son meilleur plan à 1 arrêt et son meilleur plan à 2 arrêts, avec son propre calcul (celui des cartes du joueur) ;
- la même course (même graine) est rejouée deux fois : 1 arrêt imposé, puis 2 arrêts imposés ;
- on compare l'écart **prévu** entre les deux plans et l'écart **réel**.

**Ce qui est nouveau :**
- **Deux écuries par graine** : McLarren (comparaison avec l'enquête précédente) et une écurie qui change à chaque graine (toute la grille, de la tête au fond).
- **Les 30 circuits**, 150 graines chacun.
- **Un relevé tour par tour** de chaque voiture : part des pneus dans le temps du tour, perte aux stands, temps perdu derrière une autre voiture (bloqué, ou dans l'air perturbé), aléas.
  - Ce relevé passe par une sonde de **lecture** : au chargement du moteur, trois appels de lecture sont ajoutés en mémoire au fichier de la course sur la piste. Le fichier du dépôt n'est pas modifié. La sonde n'est pas livrée.
  - Contrôle : la somme des morceaux redonne exactement le temps de course de chaque voiture (écart nul).
  - Contrôle : une course rejouée sans plan imposé redonne exactement la course de référence.
- **On calcule ce qui se serait passé** avec la vie « moyenne » du pneu au lieu de la vie tirée, et avec l'usure « sans trafic ». C'est ce qui permet de séparer les causes.

**Volumes :**
- 4 500 courses tirées ; on ne garde que les courses **sèches et sans neutralisation** : **1 200 courses**. Les autres sont écartées (2 390 avec neutralisation, 910 avec pluie).
- **4 591 paires** « même pilote, même course, 1 arrêt contre 2 arrêts » (25 à 59 courses par circuit).
- Pour les causes 1 et 2, toutes les voitures des courses de référence : **59 438 relais** et **35 004 arrêts**.
- Le « ± » est l'erreur type de la moyenne. Les quatre pilotes d'une même course ne sont pas tout à fait indépendants : l'incertitude réelle est un peu plus grande (environ × 1,5).

**Contrôle avec l'enquête précédente** (McLarren, graines 1 à 40) : mêmes ordres de grandeur.

| Circuit | Écart prévu (avant / maintenant) | Écart réel (avant / maintenant) |
| --- | --- | --- |
| Catalunia (Barcelone) | −32,9 / −32,6 s | −67,4 / −69,1 s |
| Sakir (Sakhir) | −7,6 / −7,4 s | −21,1 / −18,8 s |
| Silverston (Silverstone) | +8,1 / +8,1 s | +33,4 / +29,3 s |
| Bakou | +12,6 / +12,6 s | +13,4 / +14,5 s |
| Yas Marinna | +1,5 / +1,5 s | +3,9 / +2,4 s |

## 3. Cause 1 : la falaise tirée au hasard

Rappel : dans le calcul du stratège, un train « meurt » toujours au même tour. En course, sa vie réelle est tirée au hasard (± 10 % en moyenne).

**Mesures (59 438 relais, toutes voitures) :**
- La vie réelle tirée est, en moyenne, **égale** à la vie prévue (rapport 1,00). Le stratège ne se trompe pas en moyenne sur la vie.
- Le hasard coûte quand même un peu, car un pneu qui meurt tôt coûte plus qu'un pneu qui meurt tard ne rapporte.
- Surcoût moyen dû au hasard, selon la longueur du relais rapportée à la vie prévue :

| Longueur du relais / vie prévue | Relais | Surcoût dû au hasard de la vie | Surcoût dû à l'usure derrière d'autres voitures | Erreur totale sur le temps des pneus du relais |
| --- | --- | --- | --- | --- |
| moins de 0,7 | 1 085 | +0,0 s | +1,5 s | +2,2 s |
| 0,7 à 0,8 | 5 009 | +0,1 s | +1,8 s | +2,5 s |
| 0,8 à 0,9 | 10 759 | +0,4 s | +2,3 s | +2,9 s |
| 0,9 à 1,0 | 15 885 | +0,8 s | +4,0 s | +5,3 s |
| 1,0 à 1,1 | 19 075 | +1,0 s | +5,7 s | +7,2 s |
| 1,1 à 1,2 | 6 489 | +0,8 s | +7,6 s | +8,3 s |
| 1,2 à 1,4 | 1 136 | +0,7 s | +9,4 s | +9,6 s |

- Le hasard de la vie coûte **au plus 1 s par relais**, pour les relais qui frôlent la falaise.
- Sur l'écart entre 1 et 2 arrêts, il pèse **−0,1 à −1,5 s** selon le circuit (moyenne −0,6 ± 0,1 s). Le signe est celui attendu : il pénalise un peu plus le plan à 1 arrêt.
- **Conclusion : la cause 1 existe, mais elle est faible.** Elle n'explique aucun des grands écarts.

### Les arrêts avancés en course

- En course calme, le stratège avance **12 % des arrêts** (4 351 sur 35 004), de **3 tours** en moyenne. Il n'en retarde presque jamais (86).
- **La falaise n'y est pour rien.** En course sèche et calme, seuls l'undercut et la couverture (réaction à l'arrêt d'un rival) font avancer un arrêt. Aucune règle ne fait rentrer une voiture parce que ses pneus s'effondrent.
- 14 % des voitures ont au moins un arrêt avancé. Selon le calcul du stratège lui-même, cela leur coûte **+1,4 s** de pneus. Le gain espéré est en piste (places reprises), et il n'est pas mesuré à part ici.
- Un plan à 2 arrêts est avancé **plus souvent** qu'un plan à 1 arrêt (981 arrêts avancés contre 412 dans les paires). Effet sur l'erreur 1 / 2 arrêts : **+1,3 ± 0,1 s** en moyenne, jusqu'à +4,8 s à Monacco.

## 4. Une cause non prévue : l'usure derrière une autre voiture

- Dans le jeu, une voiture à moins d'une seconde d'une autre use ses pneus **35 % plus vite** (`PNEUS_VARIABLES.suiviUsure`).
- Le calcul du stratège n'en tient **pas compte**.
- Les voitures passent **21 à 46 %** de leurs tours dans cette situation.
- Conséquence : la falaise arrive **plus tôt** que prévu. Un relais prévu juste avant la falaise (0,9 à 1,0 de sa vie) passe en réalité **2,5 tours** dans la falaise. Le hasard de la vie n'y est pour presque rien : c'est l'usure dans le trafic.
- Les longs relais (plans à 1 arrêt) en souffrent le plus sur les circuits qui usent beaucoup.
- Effet sur l'erreur 1 / 2 arrêts : **−22,0 s à Catalunia, −14,6 s à Sakir, −13,2 s à Sepanng, −12,9 s à Lussail, −11,1 s à Istambull**.
- Sur d'autres circuits, l'effet change de signe (+2 à +4 s à Albert Parc, Marinna Bay, Portimau) : là, c'est le plan à 2 arrêts qui passe plus de tours dans le trafic.
- Un plan à 2 arrêts passe **plus de tours** derrière une autre voiture qu'un plan à 1 arrêt : par exemple 26 % contre 44 % à Gilles-Villeneuves, 21 % contre 34 % à Silverston.

C'est l'hypothèse « la falaise coûte plus que prévu » du premier rapport : le constat était juste, **la raison était fausse**. Ce n'est pas le hasard de la vie, c'est l'usure dans le trafic.

## 5. Cause 2 : le coût d'un arrêt en piste

Rappel : le stratège compte partout un coût fixe par arrêt, 8 s × (1 − facilité du circuit). Soit 0,8 s sur les circuits faciles (facilité 0,9) et 7,4 s à Monacco (facilité 0,07).

**Mesure de référence : le même pilote, la même course, avec un arrêt de plus.**
- On compare le temps perdu derrière d'autres voitures (bloqué, ou dans l'air perturbé) entre le plan à 2 arrêts et le plan à 1 arrêt.
- On le compare à ce que le stratège compte en plus pour ce deuxième arrêt.

| Circuit | Facilité | Forfait du stratège (par arrêt) | Coût réel d'un arrêt de plus | dont air perturbé / bloqué | Places perdues à la sortie des stands | Temps derrière les voitures passées devant | Part de la grille à 2 arrêts ou plus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gilles-Villeneuves | 0,18 | 6,6 s | **+27,6 ± 2,1 s** | +1,7 / +26,0 | 4,7 | 8,0 s | 34 % |
| Hungarorring | 0,18 | 6,6 s | **+21,9 ± 1,7 s** | +2,1 / +19,8 | 3,8 | 5,0 s | 3 % |
| Interlagoss | 0,33 | 5,4 s | **+21,3 ± 1,5 s** | +3,7 / +17,6 | 4,8 | 6,4 s | 24 % |
| Zandvort | 0,18 | 6,6 s | **+21,1 ± 1,9 s** | +4,7 / +16,4 | 3,7 | 5,5 s | 4 % |
| Spielbergh | 0,18 | 6,6 s | **+18,8 ± 1,4 s** | +3,9 / +14,9 | 5,3 | 8,1 s | 53 % |
| Suzuca | 0,55 | 3,6 s | **+15,7 ± 1,3 s** | +4,6 / +11,1 | 4,3 | 4,5 s | 17 % |
| Marinna Bay | 0,07 | 7,4 s | **+15,6 ± 2,0 s** | +0,6 / +14,9 | 6,7 | 7,4 s | 1 % |
| Silverston | 0,9 | 0,8 s | **+14,1 ± 1,2 s** | +4,5 / +9,6 | 4,9 | 3,7 s | 16 % |
| Monacco | 0,07 | 7,4 s | **+13,9 ± 2,9 s** | +1,1 / +12,8 | 4,0 | 8,1 s | 0 % |
| Albert Parc | 0,18 | 6,6 s | +11,8 ± 1,5 s | +1,9 / +9,9 | 4,2 | 5,5 s | 2 % |
| Imolla | 0,33 | 5,4 s | +9,8 ± 1,3 s | +2,9 / +6,9 | 5,8 | 5,5 s | 0 % |
| Shangai | 0,55 | 3,6 s | +9,7 ± 0,8 s | +1,4 / +8,2 | 5,3 | 4,5 s | 1 % |
| Portimau | 0,18 | 6,6 s | +9,4 ± 1,2 s | +1,1 / +8,3 | 5,6 | 7,1 s | 2 % |
| Austen | 0,9 | 0,8 s | +8,8 ± 0,7 s | +2,1 / +6,6 | 4,5 | 3,9 s | 28 % |
| Bakou | 0,55 | 3,6 s | +7,4 ± 0,8 s | +0,8 / +6,6 | 4,3 | 2,5 s | 0 % |
| Miamy | 0,9 | 0,8 s | +7,2 ± 0,7 s | +1,8 / +5,4 | 5,4 | 3,1 s | 55 % |
| Kyalamy | 0,55 | 3,6 s | +7,0 ± 1,0 s | +1,5 / +5,5 | 5,8 | 6,5 s | 25 % |
| Madrit | 0,9 | 0,8 s | +6,4 ± 0,8 s | +0,8 / +5,6 | 6,5 | 3,2 s | 0 % |
| Spa-Francorchamp | 0,55 | 3,6 s | +5,1 ± 0,7 s | +1,6 / +3,6 | 3,6 | 3,7 s | 43 % |
| Hermanos Rodrigues | 0,55 | 3,6 s | +5,1 ± 0,7 s | +0,8 / +4,3 | 5,6 | 5,5 s | 16 % |
| Istambull | 0,33 | 5,4 s | +4,9 ± 0,9 s | +2,5 / +2,3 | 5,4 | 4,7 s | 88 % |
| Monzza | 0,9 | 0,8 s | +4,6 ± 0,6 s | +0,9 / +3,7 | 4,6 | 3,5 s | 5 % |
| Paul-Ricar | 0,55 | 3,6 s | +4,5 ± 0,6 s | +1,5 / +2,9 | 4,6 | 4,2 s | 48 % |
| Las Vegaz | 0,9 | 0,8 s | +3,8 ± 0,4 s | +0,5 / +3,2 | 4,5 | 2,1 s | 2 % |
| Jedda | 0,9 | 0,8 s | +3,5 ± 0,5 s | +1,4 / +2,1 | 3,2 | 2,7 s | 15 % |
| Yas Marinna | 0,55 | 3,6 s | **+2,9 ± 0,5 s** | +0,4 / +2,5 | 5,8 | 5,4 s | 31 % |
| Sepanng | 0,9 | 0,8 s | +1,6 ± 0,7 s | +1,0 / +0,6 | 6,4 | 2,9 s | 98 % |
| Lussail | 0,9 | 0,8 s | +1,5 ± 0,5 s | +1,0 / +0,6 | 6,6 | 3,2 s | 93 % |
| Sakir | 0,9 | 0,8 s | +0,5 ± 0,4 s | +0,3 / +0,2 | 6,5 | 2,3 s | 98 % |
| Catalunia | 0,55 | 3,6 s | −2,4 ± 0,6 s | +0,2 / −2,6 | 5,4 | 3,0 s | 100 % |

Ce que l'on voit :
- **Le forfait est trop faible sur 25 circuits sur 30** : 2 à 4 fois sur les circuits où l'on double mal, et jusqu'à 17 fois sur les circuits faciles (Silverston : 14,1 s contre 0,8 s).
- Il est à peu près juste à Sepanng et Lussail, et trop cher à Yas Marinna, Sakir et Catalunia.
- **La facilité ne suffit pas à prévoir le coût.** Deux circuits « faciles » (0,9) : 14,1 s à Silverston, 0,5 s à Sakir.
- **Ce qui compte aussi : ce que fait le reste de la grille.**
  - Là où presque tout le monde s'arrête deux fois (Sakir, Sepanng, Lussail, Catalunia), un arrêt de plus ne coûte presque rien : on ressort au milieu de voitures qui s'arrêtent aussi.
  - Là où presque tout le monde s'arrête une fois (Hungarorring, Zandvort, Silverston), on ressort derrière des voitures qu'il faut redépasser.
- Même sur un circuit facile, doubler n'est pas automatique : il faut aller nettement plus vite que la voiture de devant. C'est pourquoi le coût ne tombe pas à zéro quand la facilité approche 1.
- Une formule simple résume mal les 30 circuits : « 2,2 s + 15,7 s × (1 − facilité) » n'explique que 42 % des différences entre circuits. En ajoutant la part de la grille à 1 arrêt, 49 %.
- **Le moment de l'arrêt** (toutes les voitures, 35 004 arrêts) :
  - arrêt dans le premier quart de la course : 7,3 places perdues en sortie, 6,2 s derrière les voitures passées devant ;
  - entre 25 et 40 % : 5,8 places, 4,4 s ; entre 40 et 70 % : 4,5 places, 3,7 à 4,6 s ; après 70 % : 4,9 places, 4,7 s.
  - Selon la place : en tête (1 à 3), 3,2 places et 3,0 s ; au milieu (4 à 12), 6,5 places et 5,9 s ; au fond, 4,5 places et 3,0 s.
- La mesure « arrêt par arrêt » (temps passé derrière les voitures qui ont doublé pendant l'arrêt, 2 à 8 s) est **plus petite** que le coût réel d'un arrêt de plus. Un arrêt de plus ne coûte pas seulement les voitures croisées à la sortie : il fait aussi passer plus de tours dans le trafic sur toute la course.

## 6. Décomposition de l'erreur 1 arrêt / 2 arrêts, circuit par circuit

Erreur = (écart réel) − (écart prévu par le stratège), en secondes, plan à 2 arrêts moins plan à 1 arrêt. Positif : les 2 arrêts coûtent plus que prévu.
La somme des colonnes redonne exactement l'erreur.

| Circuit | Erreur | Cause 1 : hasard de la vie | Cause 1 : arrêts avancés | Usure derrière une voiture | Cause 2 : trafic après l'arrêt | Reste |
| --- | --- | --- | --- | --- | --- | --- |
| Catalunia | **−29,3 ± 1,7** | −0,3 | +0,3 | **−22,0** | −6,6 | −0,7 |
| Sakir | **−16,0 ± 1,2** | −0,9 | +0,1 | **−14,6** | −0,4 | −0,3 |
| Lussail | **−14,3 ± 1,2** | −0,7 | +0,3 | **−12,9** | +0,6 | −1,6 |
| Sepanng | **−13,1 ± 1,5** | −1,5 | +0,1 | **−13,2** | +0,7 | +0,8 |
| Istambull | **−11,8 ± 1,6** | −1,1 | +0,5 | **−11,1** | −1,1 | +1,0 |
| Hermanos Rodrigues | −3,3 ± 1,2 | −0,9 | +2,5 | −4,5 | +1,3 | −1,7 |
| Paul-Ricar | −1,5 ± 1,0 | −0,5 | +1,8 | −2,5 | +0,7 | −1,1 |
| Spa-Francorchamp | −1,3 ± 1,3 | −0,5 | +1,5 | −3,6 | +1,4 | −0,1 |
| Jedda | −0,6 ± 1,0 | −0,4 | +1,9 | −3,3 | +2,6 | −1,4 |
| Monzza | −0,3 ± 1,1 | −0,3 | +0,4 | −4,9 | +3,8 | +0,7 |
| Las Vegaz | +1,1 ± 0,8 | −0,5 | +1,4 | −3,0 | +2,9 | +0,3 |
| Bakou | +2,1 ± 1,3 | −0,2 | +3,0 | −2,6 | +3,5 | −1,6 |
| Miamy | +3,1 ± 1,5 | −0,9 | +0,2 | −5,0 | +6,3 | +2,4 |
| Yas Marinna | **+3,4 ± 0,9** | −0,1 | **+1,9** | **+1,9** | −0,7 | +0,4 |
| Monacco | +5,1 ± 3,9 | −0,4 | +4,8 | +0,9 | +6,2 | −6,4 |
| Spielbergh | +7,1 ± 2,2 | −0,8 | +1,1 | −5,9 | **+11,7** | +1,0 |
| Portimau | +7,5 ± 1,7 | −0,5 | +2,6 | +2,7 | +2,7 | −0,1 |
| Imolla | +8,1 ± 1,9 | −0,4 | +2,2 | +2,5 | +4,3 | −0,5 |
| Kyalamy | +8,5 ± 1,6 | −0,5 | +1,9 | +2,6 | +3,4 | +1,1 |
| Madrit | +9,1 ± 1,4 | −0,2 | +2,6 | +1,1 | +5,5 | +0,2 |
| Austen | +10,2 ± 1,3 | −0,9 | +0,1 | −0,2 | +7,9 | +3,3 |
| Shangai | +10,4 ± 1,2 | −0,6 | +1,4 | +1,5 | +5,9 | +2,3 |
| Albert Parc | +11,9 ± 2,1 | −0,8 | +1,8 | +3,9 | +5,2 | +1,9 |
| Marinna Bay | +13,0 ± 2,6 | −0,1 | +2,7 | +3,3 | **+8,0** | −1,0 |
| Suzuca | +13,4 ± 2,0 | −0,4 | +0,2 | −1,0 | **+11,9** | +2,8 |
| Silverston | +14,7 ± 2,0 | −1,1 | −0,1 | −0,6 | **+13,2** | +3,2 |
| Interlagoss | +15,1 ± 2,5 | −0,7 | +0,3 | −3,1 | **+15,5** | +3,1 |
| Gilles-Villeneuves | +18,2 ± 3,3 | −0,6 | +0,7 | −5,0 | **+20,6** | +2,6 |
| Zandvort | +18,8 ± 2,5 | −0,6 | +1,7 | +2,1 | **+14,3** | +1,2 |
| Hungarorring | +20,4 ± 2,2 | −0,9 | +1,7 | +2,6 | **+15,1** | +1,9 |

« Reste » : erreurs aux stands, erreur d'estimation de l'usure, aléas du tour, batterie, attente au double arrêt, chauffe des pneus selon la température. Aucun de ces morceaux ne dépasse 3 s en moyenne, sauf à Monacco (−6,4 s, sur 23 courses seulement, ± 3,9 s).

**Sur l'ensemble des 4 591 paires** : erreur moyenne +2,2 ± 0,4 s, faite de morceaux qui se compensent :
- trafic après l'arrêt (cause 2) : **+4,9 ± 0,2 s** ;
- usure derrière une voiture : **−3,8 ± 0,2 s** ;
- arrêts avancés : +1,3 ± 0,1 s ;
- hasard de la vie (cause 1) : −0,6 ± 0,1 s ;
- tout le reste : +0,5 s.

**Selon la place sur la grille** (les deux écuries étudiées) :
- places 1 à 5 : erreur +4,5 ± 0,5 s ;
- places 6 à 12 : +4,2 ± 0,7 s, dont trafic +7,4 s (le milieu de peloton souffre le plus des arrêts) ;
- places 13 à 22 : −4,7 ± 0,6 s, dont pneus −6,5 s (au fond, on roule souvent derrière quelqu'un : les longs relais s'usent plus).

## 7. Ce qui est démontré, et ce qui ne l'est pas

**Démontré :**
- La cause 1 (hasard de la vie du pneu) existe, mais elle est faible : moins de 1,5 s sur l'écart 1 / 2 arrêts, partout.
- Les arrêts avancés en course viennent de l'undercut et de la couverture, pas de la falaise. Ils pèsent environ +1,3 s en moyenne.
- L'usure plus rapide derrière une autre voiture, ignorée par le stratège, explique les gros écarts « 2 arrêts meilleurs que prévu » (Catalunia, Sakir, Lussail, Sepanng, Istambull).
- La cause 2 (coût d'un arrêt en piste) explique les gros écarts « 2 arrêts pires que prévu » (Hungarorring, Zandvort, Gilles-Villeneuves, Interlagoss, Silverston, Suzuca, Spielbergh, Marinna Bay).
- Le forfait 8 s × (1 − facilité) ne suit pas le coût réel : celui-ci dépend aussi de ce que fait le reste de la grille.

**Correction du premier rapport (Yas Marinna)** :
- Il disait : « le coût de la place perdue à chaque arrêt (3,6 s) est donc trop faible ici ». **C'est faux.** À Yas Marinna, un arrêt de plus coûte en réalité 2,9 ± 0,5 s de trafic, un peu **moins** que les 3,6 s comptés.
- Les voitures à 2 arrêts redoublent bien davantage, mais cela ne coûte presque pas de temps.
- L'erreur de Yas Marinna (+3,4 s) vient des arrêts avancés (+1,9 s) et de l'usure dans le trafic, plus forte sur le plan à 2 arrêts (+1,9 s).

**Non démontré, ou non mesuré :**
- Le gain réel des arrêts avancés (undercut) : on mesure leur coût en pneus, pas les places qu'ils font gagner.
- Les courses avec neutralisation ou pluie (73 % des courses tirées) : écartées ici. L'enquête précédente y trouvait une erreur plus grande (+5,9 s à Yas Marinna).
- L'effet sur le championnat (points, classement des écuries).
- Les corrections du §10 n'ont **pas** été essayées dans le jeu : elles sont recalculées à part, sur les mêmes deux plans.

## 8. Indicateurs défavorables et favorables

**Défavorables :**
- **Objectif non atteint** : l'écart prévu entre 1 et 2 arrêts est faux de plus de 5 s sur **21 circuits sur 30**, de plus de 10 s sur **15 circuits**.
- Les écarts affichés sont au moins 2 fois trop petits sur 20 circuits sur 30, jusqu'à 5 fois (par exemple +9,6 s affichés à Hungarorring pour +30,0 s réels, +2,4 s à Austen pour +12,6 s).
- Pilote par pilote, le bon plan des deux est indiqué dans seulement 50 % des cas à Paul-Ricar (pile ou face), 60 % à Spa-Francorchamp, 61 % à Hermanos Rodrigues, 62 % à Istambull, 65 % à Kyalamy, 66 % à Yas Marinna.
- Le stratège choisit encore souvent 2 arrêts là où c'est plus lent : Yas Marinna 42 %, Paul-Ricar 43 %, Miamy 35 %, Kyalamy 35 %, Spielbergh 34 %, Spa-Francorchamp 31 %, Austen 19 %.
  - Ordre de grandeur de la perte : jusqu'à **4 s par voiture et par course calme** (Kyalamy 4,0 s, Istambull 3,8 s, Spielbergh 3,7 s, Gilles-Villeneuves 3,1 s, Lussail 2,7 s, Yas Marinna 2,4 s, Austen 2,4 s). C'est une estimation grossière : le stratège choisit parmi bien d'autres plans que ces deux-là.
- La cause 2 vient en partie de la stratégie du reste de la grille : toute correction changera aussi ce que font les autres. Il faudra mesurer de nouveau.

**Favorables :**
- **Le signe est juste en moyenne sur les 30 circuits** : la carte dit bien lequel des deux plans est le plus rapide, en moyenne.
- Là où les écarts sont grands, le choix du stratège est bon : 2 arrêts à Catalunia (100 %), Sakir (98 %), Sepanng (98 %) ; 1 arrêt à Hungarorring, Zandvort, Monacco, Imolla, Madrit (98 à 100 %).
- L'usure estimée et la vie moyenne des pneus sont justes en moyenne (rapport vie réelle / vie prévue : 1,00).
- Le défaut touche **toutes les écuries de la même façon**, joueur qui délègue compris : ce n'est pas un avantage caché pour l'IA.
- Sur 9 circuits, l'erreur reste sous 3,5 s : Hermanos Rodrigues, Paul-Ricar, Spa-Francorchamp, Jedda, Monzza, Las Vegaz, Bakou, Miamy, Yas Marinna.

## 9. Effet sur les cartes de stratégie affichées au joueur

Les cartes (D-319) utilisent exactement ce calcul : temps des pneus et des arrêts, plus `coutPisteS`. Tout ce qui précède s'applique donc à l'écran.

| Circuit | « 2 arrêts » affiché (par rapport à 1 arrêt) | Réel |
| --- | --- | --- |
| Hungarorring | +9,6 s | +30,0 s |
| Zandvort | +8,5 s | +27,3 s |
| Gilles-Villeneuves | +7,5 s | +25,8 s |
| Interlagoss | +8,8 s | +23,9 s |
| Silverston | +6,4 s | +21,1 s |
| Austen | +2,4 s | +12,6 s |
| Yas Marinna | +2,5 s | +5,8 s |
| Sakir | −13,1 s | −29,1 s |
| Catalunia | −40,4 s | −69,7 s |

- Le joueur qui lit « +2,4 s » à Austen peut croire les deux plans équivalents. Ils ne le sont pas : environ 12 s d'écart, plus d'une place.
- À Catalunia, la carte dit bien « 2 arrêts », mais elle sous-estime le gain de près de 30 s.
- Ce que le joueur ne peut pas savoir : l'erreur vient surtout du trafic, invisible sur la carte.

## 10. Propositions de correction (chiffrées, NON appliquées)

Les trois corrections ont été recalculées **à part**, sur les mêmes plans, sans rejouer de course. Les corrections B et C sont mesurées sur les graines paires et testées sur les impaires (et l'inverse), pour ne pas tricher avec les données.

| Correction | Erreur moyenne par circuit (valeur absolue) |
| --- | --- |
| Aucune (aujourd'hui) | 9,8 s |
| A. Falaise attendue avec la vie tirée au hasard | 9,9 s |
| B. Usure derrière une voiture, part de tours mesurée par circuit et par nombre d'arrêts | 8,0 s (avec A) |
| C. Coût d'un arrêt en piste mesuré par circuit | 5,3 s |
| A + B + C | **2,2 s** |
| Variante simple : B avec deux parts fixes (27 % à 1 arrêt, 34 % à 2 arrêts) + C par la formule 2,2 s + 15,7 s × (1 − facilité) | 6,3 s |

Détail circuit par circuit (erreur restante, en s) :

| Circuit | Aujourd'hui | A seule | A + B | C seule | A + B + C |
| --- | --- | --- | --- | --- | --- |
| Catalunia | −29,3 | −28,4 | −15,1 | −22,7 | −8,5 |
| Sakir | −16,0 | −14,4 | −4,8 | −15,7 | −4,5 |
| Lussail | −14,3 | −12,6 | −3,8 | −14,8 | −4,3 |
| Sepanng | −13,1 | −11,5 | −2,7 | −13,8 | −3,4 |
| Istambull | −11,8 | −10,1 | −3,1 | −10,5 | −1,8 |
| Hermanos Rodrigues | −3,3 | −2,4 | +0,3 | −4,6 | −1,0 |
| Paul-Ricar | −1,5 | −1,0 | −0,1 | −2,2 | −0,7 |
| Spa-Francorchamp | −1,3 | −0,3 | +2,1 | −2,3 | +1,1 |
| Jedda | −0,6 | +0,6 | +2,9 | −3,2 | +0,2 |
| Monzza | −0,3 | +1,0 | +4,9 | −3,7 | +1,5 |
| Las Vegaz | +1,1 | +2,0 | +4,5 | −1,8 | +1,6 |
| Bakou | +2,1 | +2,7 | +4,2 | −1,1 | +1,0 |
| Miamy | +3,1 | +4,8 | +8,1 | −3,0 | +2,0 |
| Yas Marinna | +3,4 | +3,0 | +0,4 | +4,0 | +1,1 |
| Monacco | +5,1 | +6,2 | +7,1 | −0,8 | +1,1 |
| Spielbergh | +7,1 | +8,8 | +13,3 | −4,7 | +1,5 |
| Portimau | +7,5 | +7,3 | +3,9 | +4,8 | +1,2 |
| Imolla | +8,1 | +8,3 | +5,2 | +3,4 | +0,5 |
| Kyalamy | +8,5 | +8,4 | +4,5 | +5,5 | +1,4 |
| Madrit | +9,1 | +9,1 | +7,2 | +3,6 | +1,8 |
| Austen | +10,2 | +11,0 | +10,7 | +2,4 | +2,9 |
| Shangai | +10,4 | +10,7 | +8,4 | +4,4 | +2,4 |
| Albert Parc | +11,9 | +11,8 | +7,5 | +6,7 | +2,3 |
| Marinna Bay | +13,0 | +12,7 | +8,5 | +4,9 | +0,4 |
| Suzuca | +13,4 | +14,7 | +14,8 | +0,9 | +2,3 |
| Silverston | +14,7 | +16,0 | +16,3 | +1,6 | +3,2 |
| Interlagoss | +15,1 | +16,8 | +19,1 | −0,9 | +3,1 |
| Gilles-Villeneuves | +18,2 | +20,1 | +23,6 | −1,5 | +3,9 |
| Zandvort | +18,8 | +19,4 | +15,8 | +4,2 | +1,2 |
| Hungarorring | +20,4 | +20,9 | +18,0 | +5,3 | +2,9 |

**Ce que chaque correction voudrait dire dans le jeu :**

- **A. Falaise attendue** : le stratège compterait le coût moyen de la falaise avec une vie tirée au hasard, au lieu du coût à vie moyenne.
  - Effet : 0,1 à 1,9 s par plan. **Ne réduit pas l'erreur à elle seule.** Utile seulement pour la cohérence. Priorité basse.
- **B. Usure dans le trafic** : le stratège multiplierait l'usure par (1 + 0,35 × part des tours passés derrière une voiture).
  - Part mesurée par circuit : 21 à 35 % des tours avec 1 arrêt, 23 à 46 % avec 2 arrêts.
  - **Seule, elle aggrave** la moitié des circuits (Spielbergh, Gilles-Villeneuves, Interlagoss, Miamy) : elle supprime une erreur qui compensait l'erreur de trafic. **À ne faire qu'avec C.**
- **C. Coût en piste mesuré par circuit** : remplacer 8 s × (1 − facilité) par un coût par arrêt mesuré au banc pour chaque circuit (0,5 s à Sakir, 27,6 s à Gilles-Villeneuves ; Catalunia : −2,4 s).
  - C'est la plus efficace seule (9,8 → 5,3 s).
  - Une formule à partir de la facilité seule fait beaucoup moins bien (7,9 s).
- **Inconvénients de B et C, à peser :**
  - Les valeurs mesurées dépendent de l'équilibrage du moment. Il faudra les **mesurer de nouveau** après chaque changement de pneus, de dépassement ou de stratégie (comme `tools/calage-30-circuits.mts`).
  - Le coût en piste dépend de ce que fait le reste de la grille. Si tous les stratèges changent ensemble, ce coût change aussi : il faudra sans doute deux ou trois allers-retours mesure → correction.
  - Risque déjà vu en D-284 : **toute la grille sur la même stratégie**. Les corrections pousseraient vers 1 arrêt là où le trafic coûte cher, et vers 2 arrêts là où l'usure est forte. La diversité des stratégies doit être surveillée.
  - Ce sont des changements d'équilibrage : rapport complet obligatoire (D-076), avec la même comparaison qu'ici.

**À mesurer avant / après** (mêmes graines, 30 circuits, cet outil et ceux de D-285) :
1. l'erreur 1 / 2 arrêts par circuit (ce rapport) ;
2. l'écart de places entre le stratège et le meilleur plan simple imposé (indicateur de D-285) ;
3. la diversité des stratégies : part de 1 / 2 / 3 arrêts, pneus de départ, par circuit ;
4. les écarts affichés sur les cartes contre les écarts réels ;
5. les courses avec neutralisation et avec pluie (écartées ici) ;
6. les points des écuries sur une saison (aucun avantage pour l'IA ni pour le joueur) ;
7. le temps de calcul d'une course.

**Ma recommandation** : décider d'abord si l'on veut corriger (A + B + C, ou seulement C), puis faire un essai dans le jeu, mesuré comme ci-dessus. Je déconseille B sans C. A peut attendre.

## 11. Limites

- Seulement les courses sèches et calmes (27 % des courses tirées).
- Deux plans par pilote seulement : le meilleur 1 arrêt et le meilleur 2 arrêts selon le stratège. Avec une correction, ces plans changeraient ; les gains du §10 sont donc une estimation.
- Les corrections A et B sont calculées avec des trains neufs (approximation : la plupart des relais de course partent sur un train neuf).
- 25 à 59 courses par circuit : ± 0,4 à 3,9 s selon le circuit. Monacco, Marinna Bay et Bakou ont le moins de courses calmes (23 à 25).
- La saison étudiée est la première (voitures de 2026), dernière manche déplacée sur chaque circuit.
- La mesure « arrêt par arrêt » (§5, places et temps derrière les voitures passées devant) sous-estime le coût réel d'un arrêt de plus. La mesure qui fait foi est la comparaison du même pilote avec un arrêt de plus.

## 12. Reproduire

```
npx tsx tools/strategie-causes.mts <circuits séparés par des virgules | tous> 1 150 > sortie.ndjson
python3 tools/analyse-strategie-causes.py docs/rapports/yas-enquete/suite/resume.json sortie1.ndjson [sortie2.ndjson]
```

- Deux processus en parallèle (15 circuits chacun) : environ 45 minutes.
- Les relevés bruts (55 Mo) ne sont pas conservés dans le dépôt ; ils se refont à l'identique avec ces commandes (moteur déterministe).
- `CONTROLE=1` vérifie, à chaque graine, que la course de référence se rejoue à l'identique.
- Sonde : `tools/strategie-causes-sonde.mjs` ajoute en mémoire trois appels de lecture à `src/engine/systems/saison/course-piste.ts` (fin du calcul du temps d'un tour, fin d'un tour en piste, départ). Si le fichier du moteur change, la sonde refuse de se charger plutôt que de mesurer de travers.
