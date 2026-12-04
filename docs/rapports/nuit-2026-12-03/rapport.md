# Nuit du 03 au 04/12 — toutes les options de course, en joueur et en IA

Demande du porteur : « comparer tous les types de conduite, toutes les options qu'on peut avoir en course, les unes avec les autres ;
le moteur de fond en comble, en tant que joueur et en tant qu'IA ». Mesures **indicatives** (D-120), mêmes graines partout
(comparaison contrefactuelle : même monde, une seule chose change). Le conteneur a redémarré deux fois pendant la nuit : les mesures
perdues ont été relancées ; aucune n'est mélangée entre deux versions du code (voir « Méthode »).

## 1. Ce qu'il faut retenir

1. **Un vrai bug trouvé et corrigé (en local, pas publié)** : la voiture de sécurité effaçait les tours de retard. Une Haas restée en
   slicks sous la pluie, 247 s (2 tours et demi) derrière, revenait dans le peloton et finissait 7e. Désormais : un tour rendu au plus
   sous voiture de sécurité (la voiture se dédouble, comme en F1 depuis 2021), aucun sous drapeau rouge. Test ajouté.
2. **La consigne « Conservation » (conduite) et « pneus conservateurs » gagnent presque toujours**, pour l'IA comme pour le joueur,
   et toute consigne agressive tenue toute la course fait perdre. Cause démontrée : l'**usure des pneus** (−15 % en conservation,
   +25 % en attaque pour la conduite ; −22 % / +30 % pour les pneus) fait gagner ou perdre **un arrêt** (≈ 20 s), alors que la
   perte de rythme ne coûte que 7 à 8 s par course. Le risque d'accident, lui, ne pèse presque rien.
3. **Exploitation confirmée côté joueur** : en course simulée, un joueur qui met seulement « Conservation » passe chez Alpine de
   37 à 57 points par saison — **plus que l'IA (48)**, alors que la simulation devait être « un peu moins bonne ».
4. **Recalage proposé (k3)**, mesuré sur 4 écuries × 10 saisons : plus aucune consigne ne gagne partout ; « neutre » redevient le bon
   choix moyen, chaque consigne seule reste à ±11 % ; la conservation gagne sur 4 à 6 circuits sur 20 (au lieu de 12 à 13), l'attaque
   sur 1 à 2. **Rien n'est appliqué au jeu sans votre accord.**
5. **Muret dynamique de l'IA (3 styles, votre choix B)** : il ne creuse pas les écarts, il les resserre un peu (dominations
   constructeurs 31 % → 25 %). **Objectif dépassé** : 7,5 champions pilotes différents en 10 saisons (objectif 3 à 7 ; 6,6 sans).
6. Les tactiques (attaque, défense, batterie en duel) n'ont **aucun effet** quand c'est l'IA qui gère l'écurie : son muret les reprend
   en main dès le premier tour (voulu). Pour le joueur, elles fonctionnent : « attaque forte » toute la course rapporte de +10 %
   (Mercedes, 10 saisons sur 10) à +24 % (Audy).

## 2. Méthode

- Outil `tools/banc-course-complet.mts` (nouveau) : une écurie applique une consigne (ou une combinaison) à ses deux titulaires toute
  la saison ; course par course : points, places, abandons, pluie, stratégie. Trois modes : **IA** (l'écurie reste à l'IA), **joueur
  simulé** (le joueur délègue tout ; plan simple), **joueur manuel** (course jouée sans aucun ordre).
- Écuries : Mercedes (haut), Alpine et Haas (milieu), Audy (bas). 1 saison × 10 graines par variante (soit 10 saisons).
- 24 variantes : chaque consigne seule (conduite, pneus, carburant, batterie, duel, attaque, défense, charge) et des combinaisons.
- Versions : le **banc IA « avant »** a tourné avant le correctif de la voiture de sécurité ; tout le reste (calages, modes joueur,
  campagne d'équilibrage) après. Chaque tableau compare des variantes d'une même version.
- Limite : chez Audy, l'écurie marque très peu (11 points par saison) : un pourcentage d'écart y est très bruité ; la **place
  moyenne** est plus fiable.

## 3. Banc IA (avant correctif) — l'écurie garde une consigne toute la course

Écart de points par saison avec « neutre » (tableaux complets : `donnees/banc-ia-avant-correctif.md`).

| Consigne | Mercedes | Alpine | Haas | Audy |
|---|---|---|---|---|
| Conduite conservatrice | +6 % | +5 % | +30 % | +61 % |
| Pneus conservateurs | +4 % | +9 % | +25 % | +77 % |
| Conduite + pneus conservateurs | +4 % | +24 % | +40 % | +54 % |
| Conduite agressive | −11 % | −33 % | −18 % | −9 % |
| Pneus agressifs | −12 % | −31 % | −9 % | −18 % |
| Tout agressif | −15 % | −42 % | −53 % | −36 % |
| Carburant conservateur | −6 % | −25 % | −18 % | −25 % |
| Carburant agressif | −1 % | −19 % | −9 % | −12 % |
| Batterie déploiement (toute la course) | −4 % | −20 % | −14 % | −15 % |
| Batterie récupération (toute la course) | −3 % | −17 % | −5 % | −20 % |
| Charge réduite | −6 % | −10 % | −17 % | −34 % |
| Charge de réserve | −2 % | −18 % | −6 % | −6 % |
| Attaque, défense, duel, batterie conservatrice | 0 | 0 | 0 | 0 (repris par le muret) |

Lecture : carburant, charge et modes de batterie tenus **toute la course** font perdre : c'est normal, ce sont des outils pour un
moment précis (fin de course, panne sèche à éviter, attaque). Le problème est la conduite et les pneus : la conservation gagne sur
**12 à 13 circuits sur 20**.

Décomposition (Haas, Alpine, 10 × 3 saisons) : avec l'usure des pneus rendue neutre, la conservation **perd** (−12 à −15 %) et
l'attaque **gagne** (+13 à +58 %) ; avec le risque d'accident rendu neutre, rien ne change. C'est donc bien l'usure.

## 4. Recalage de la conduite et des pneus (avec le correctif)

Quatre réglages essayés (fichiers `donnees/calage-k*.md`, et par circuit `donnees/calage-k*-par-circuit.md`) :

| Réglage | Conduite : usure conservatrice / agressive | Pneus : usure conservateurs / agressifs | Temps au tour |
|---|---|---|---|
| Actuel | 0,85 / 1,25 | 0,78 / 1,30 | inchangé |
| k1 | 0,95 / 1,10 | 0,90 / 1,15 | inchangé |
| k2 | 0,95 / 1,10 | 0,93 / 1,10 | inchangé |
| **k3 (proposé)** | **0,93 / 1,12** | **0,88 / 1,15** | inchangé |
| k4 | 0,85 / 1,25 (inchangé) | 0,78 / 1,30 (inchangé) | conservation et attaque 2 fois plus marquées |

Résultat de k3 (écart de points avec « neutre », mode IA) :

| Consigne | Mercedes | Alpine | Haas | Audy |
|---|---|---|---|---|
| Conduite conservatrice | +2 % | −1 % | −8 % | +12 % |
| Pneus conservateurs | −2 % | −1 % | +1 % | +12 % |
| Conduite agressive | −1 % | −11 % | −11 % | +43 % |
| Pneus agressifs | −4 % | −6 % | −5 % | +18 % |
| Conduite + pneus conservateurs | −5 % | −13 % | −6 % | +29 % |
| Conduite + pneus agressifs | −3 % | −12 % | +9 % | +95 % (≈ +10 points) |
| Tout conservateur | −9 % | −24 % | −21 % | −14 % |
| Tout agressif | −5 % | −15 % | +6 % | +8 % |

Circuits (sur 20) où la consigne fait gagner plus de 0,3 place en moyenne :

| Consigne | Avant | k3 |
|---|---|---|
| Conduite conservatrice | 12 | 4 |
| Pneus conservateurs | 13 | 6 |
| Pneus agressifs | 3 | 2 |
| Conduite agressive | 0 | 1 |

Pourquoi k3 plutôt que les autres : k1 et k2 penchent vers l'attaque (pneus agressifs +3 à +55 % en k2) ; k4 marche aussi, mais
punit plus fort (une consigne seule jusqu'à −22 %) et rend la conservation combinée très perdante (−30 %). **Défavorable** : chez
Audy, l'attaque reste gagnante en k3 (peu de points, résultat bruité : place moyenne 15,49 → 15,03) ; l'attaque toute la course reste
rarement utile ailleurs (1 à 2 circuits) — c'est cohérent avec son rôle (quelques tours pour dépasser), mais à surveiller.

**k3 côté joueur (course simulée, 10 saisons)** — tableau complet : `donnees/joueur-simule-k3.md`.

| Consigne | Mercedes avant → k3 | Alpine avant → k3 | Haas avant → k3 | Audy avant → k3 |
|---|---|---|---|---|
| Conduite conservatrice | +8 % → +1 % | +55 % → +40 % | +38 % → +17 % | +34 % → +2 % |
| Pneus conservateurs | +5 % → −3 % | +48 % → +21 % | +28 % → +13 % | +13 % → +21 % |
| Conduite agressive | −11 % → 0 % | −20 % → +24 % | −16 % → −19 % | −43 % → +5 % |
| Pneus agressifs | −13 % → +2 % | −20 % → +10 % | −8 % → +6 % | −43 % → +1 % |

L'exploitation **diminue nettement mais ne disparaît pas** chez Alpine et Haas. Chez Alpine, la conservation et l'attaque
gagnent *toutes les deux* face au neutre (places moyennes 13,40 et 13,42 contre 13,65) : signe d'un fort bruit (l'écurie se bat
autour de la 10e place, où une place de plus ou de moins fait basculer les points). 

Vérification sur **30 saisons** (graines 1 à 30 ; Alpine et Haas ; course simulée ; `donnees/joueur-simule-30-saisons.md`) :

| Consigne | Alpine actuel → k3 | Haas actuel → k3 |
|---|---|---|
| Conduite conservatrice | +40 % (24/30 saisons meilleures) → +13 % (18/30) | +28 % (23/30) → +8 % (15/30) |
| Pneus conservateurs | +39 % (23/30) → +15 % (16/30) | +33 % (22/30) → +5 % (13/30) |
| Conduite agressive | −27 % (8/30) → +12 % (15/30) | −26 % (10/30) → −14 % (7/30) |
| Pneus agressifs | −28 % (4/30) → +1 % (14/30) | −27 % (6/30) → −12 % (8/30) |

Avec k3, la conservation n'est plus meilleure qu'une saison sur deux environ : elle devient un vrai choix, plus une évidence.
**Reste défavorable** : en simulation, un petit avantage à la conservation subsiste (+5 à +15 %). Si vous le jugez encore trop
fort, l'étape suivante serait une usure de 0,95 (au lieu de 0,93) pour la conduite conservatrice, à mesurer.

## 5. Le joueur

### Course simulée (réglage actuel)

Écart avec « neutre » quand le joueur simule toute la saison avec une consigne (tableau complet : `donnees/joueur-simule-actuel.md`) :

| Consigne | Mercedes | Alpine | Haas | Audy |
|---|---|---|---|---|
| Conduite conservatrice | +8 % | +55 % | +38 % | +34 % |
| Pneus conservateurs | +5 % | +48 % | +28 % | +13 % |
| Attaque forte | +10 % | +11 % | +14 % | +24 % |
| Défense toujours | +3 % | +14 % | +3 % | −14 % |
| Sans batterie en duel | −3 % | −2 % | −6 % | −16 % |
| Conduite agressive | −11 % | −20 % | −16 % | −43 % |
| Tout agressif | −19 % | −33 % | −48 % | −53 % |

Point de comparaison : avec la consigne neutre, la saison simulée rapporte moins que l'IA (Alpine 37 contre 48 ; c'est voulu, la
simulation ne réagit à rien) ; avec « Conservation », elle rapporte **plus** (57). C'est l'exploitation à corriger.

### Joueur contre IA (3 saisons × 10 graines, avec le correctif)

Même monde, mêmes graines ; l'écurie est menée par l'IA, par un joueur qui délègue tout (courses simulées), par un joueur attentif
(courses en mode assisté : il suit les conseils recommandés, au plus 4 au choix, et gère la batterie au contact ; moteur poussé), ou
par un joueur passif (ne délègue rien, ne fait rien). Points par saison (`donnees/joueur-contre-ia-et-styles.md`) :

| Écurie | IA | Joueur qui délègue (simulé) | Joueur attentif | Joueur passif |
|---|---|---|---|---|
| Mercedes | 391 | 377 (−4 %) | 360 (−8 %) | 165 |
| Alpine | 128 | 100 (−22 %) | 139 (+8 %) | 9 |
| Haas | 46 | 38 (−17 %) | 53 (+16 %) | 5 |
| Audy | 51 | 45 (−12 %) | 36 (−30 %) | 3 |

Lecture : la simulation rapporte moins que l'IA, comme voulu, mais l'écart est grand chez Alpine et Haas (surtout la pluie, voir §7).
**Défavorable** : le joueur attentif fait *moins bien* que l'IA chez Mercedes et Audy — suivre les conseils recommandés n'est pas
toujours payant ; à examiner (conseils trop nombreux ? gestion de la batterie au contact coûteuse ? effort moteur ?).

### Course jouée sans aucun ordre (réglage actuel)

Le joueur choisit « Jouer la course » mais ne donne aucun ordre : le plan préparé s'exécute, rien d'automatique (pas de changement de
pneus sous la pluie). Tableau complet : `donnees/joueur-manuel-actuel.md`.

| Consigne | Mercedes | Alpine | Haas | Audy |
|---|---|---|---|---|
| Conduite conservatrice | +12 % | +69 % | +35 % | +20 % |
| Pneus conservateurs | +8 % | +58 % | +26 % | −6 % |
| Attaque forte | +9 % | +4 % | +3 % | −2 % |
| Défense toujours | +4 % | +11 % | +14 % | −23 % |
| Conduite agressive | −8 % | −11 % | −15 % | −56 % |
| Tout agressif | −15 % | −17 % | −36 % | −35 % |

Points par saison avec la consigne neutre : Mercedes 390, Alpine 30, Haas 24, Audy 12 — moins qu'en simulation (409, 37, 29, 12) et
que l'IA (444, 49, 33, 11). C'est voulu : sans ordre, personne ne change les pneus sous la pluie (Mercedes : 14 points par course
mouillée contre 20 pour l'IA). Même conclusion qu'ailleurs : la conservation est le choix gagnant sans réfléchir.

## 6. L'IA : muret dynamique à 3 styles

Campagne complète 10 graines × 10 saisons, muret fixe contre muret dynamique, avec le correctif (tous les indicateurs :
`donnees/comparaison-muret.md`). Extraits, favorables et défavorables :

| Indicateur | Muret fixe | Muret dynamique |
|---|---|---|
| Champions pilotes différents sur 10 saisons (objectif 3–7) | 6,6 | **7,5 (hors objectif)** |
| Champions constructeurs différents sur 10 saisons | 6,0 | 5,9 |
| Plus longue série de titres constructeurs | 2,5 | 2,2 |
| Part des victoires de l'écurie dominante | 43 % | 41 % |
| Dominations constructeurs (≥ 150 points) | 31 % | 25 % |
| Championnat constructeurs serré (≤ 25 points) | 15 % | 22 % |
| Saisons très serrées entre écuries (pilotes, ≤ 10 points) | 14 % | 10 % |
| Retournement à la dernière manche | 6 % | 3 % |
| Titre encore ouvert avant la dernière manche | 28 % | 26 % |
| La dernière écurie marque au moins 1 point | 72 % | 81 % |
| Écart de performance 1re–dernière voiture (objectif 1,5–4) | 1,51 | **1,41 (hors objectif)** |
| Corrélation voiture ↔ points constructeurs | 0,63 | 0,60 |

Lecture : le muret dynamique **ne creuse pas** les écarts (votre exigence) ; il les resserre légèrement. Deux indicateurs sortent de
leur objectif (champions pilotes, écart de performance) ; à confirmer sur plus de graines avant d'en conclure quoi que ce soit.

Style du muret imposé à une écurie (les autres gardent le leur), 3 saisons × 10 graines, points par saison :

| Écurie | Prudent | Normal | Offensif | Dynamique |
|---|---|---|---|---|
| Mercedes | 372 | 393 | 388 | 391 |
| Alpine | 117 | 142 | 128 | 128 |
| Haas | 36 | 35 | 44 | 46 |
| Audy | 49 | 50 | 61 | 51 |

Lecture : sans conduite liée au style (retour aux 3 styles), la prudence coûte un peu partout et ne rapporte rien de visible ;
l'offensif aide les petites écuries (Haas, Audy) et coûte un peu à Alpine. Le dynamique suit cette logique (Haas au niveau de
l'offensif ; Mercedes au niveau du normal). **Défavorable** : chez Alpine, le dynamique fait −10 % par rapport au normal.

## 7. Autres constats

- **Batterie « agressive »** : identique à « normale » quand le muret ne gère pas la lutte (la batterie sert déjà aux duels par
  défaut). Sans conséquence pour vous : l'écran du joueur ne propose que Dépense / Normal / Récupération légère.
- **Slicks gardés sous la pluie** : même après le correctif, aucun risque de sortie de piste propre aux mauvais pneus (seule la perte
  de temps compte, environ 13 % du tour à forte pluie). En F1, c'est surtout le risque d'accident qui interdit ce pari. Proposition :
  un risque de sortie qui monte avec l'humidité pour des slicks (nouvelle mécanique : fiche de conception d'abord).
- **Course simulée sous la pluie** : le plan simple réagit au plus tard (tours de délai maximum) ; c'est ce qui coûte le plus en
  simulation (Alpine −22 %, Haas −17 % par rapport à l'IA). La question « faut-il adoucir la réaction à la pluie en simulation ? »
  reste ouverte.

## 8. Décisions demandées

1. **Recalage k3** de l'usure des consignes conduite et pneus (vous et l'IA, mêmes règles) : oui / non / autre réglage ?
2. **Correctif de la voiture de sécurité** (bug) : publier avec la prochaine version ?
3. **Muret dynamique** : le garder malgré 7,5 champions pilotes sur 10 saisons (au-dessus de l'objectif), ou mesurer d'abord sur
   plus de graines ?
4. **Risque de sortie en slicks sous la pluie** : faut-il une fiche de conception ?

## 9. Ce qui n'est pas publié

Tout est enregistré en local (commits du muret dynamique, du retour aux 3 styles, du correctif, des outils et de ce rapport). La
suite complète de tests sera lancée avant toute publication.
