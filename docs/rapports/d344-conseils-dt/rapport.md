# D-344 — Le directeur technique conseille le joueur : mesure de contrôle

20/12/2026, version 1.99.17. Mesure **indicative** (D-120). Suite du diagnostic D-343 (`docs/rapports/d343-delegation/rapport.md`).

**En bref.** Les trois conseils ont été livrés en 1.99.17. La mesure a montré que le conseil de recherche choisissait mal ses pièces (§ 5). Il est corrigé en 1.99.18 (§ 6). Avec cette correction, un joueur qui suit les conseils fait jeu égal avec l'écurie déléguée (+3 % pour Audy, −4 % pour Alpyne) et n'est plus renvoyé que rarement. Les § 3 et 4 décrivent la version 1.99.17, avant la correction.

## 1. Ce qui a été changé

Le diagnostic D-343 montrait qu'un joueur qui suit l'assistant de conception perdait 890 points sur 10 saisons face à l'écurie entièrement déléguée, et se faisait renvoyer 4 fois sur 12. Ses choix de pièces étaient bons ; il lui manquait surtout la **recherche** et la **préparation du futur moteur**.

Trois corrections, validées par le porteur (« Ok go ») :

- **A. Recherche.** L'écran « Nouveau projet » dit quand un pôle n'a pas lancé la recherche que conseillerait le directeur technique (même règle que l'IA), avec un bouton « Lancer cette recherche ». La pièce « conseillée » pour la conception n'est proposée que dans les pôles qui n'ont pas de recherche à lancer.
- **B. Futur moteur.** L'effort conseillé (usine) et le motoriste conseillé (cliente) sont marqués « conseillé ». **Sans décision du joueur, le choix du directeur technique s'applique** 8 semaines après l'annonce (usine) ou 8 semaines après l'ouverture des signatures, mi-mai (cliente), avec un message. Avant, sans décision, rien n'était préparé. Le délai est rangé dans `GENERATIONS_MOTEUR.delaiConseilJoueur` (8 semaines).
- **C. Architecture.** Quand le directeur technique changerait d'architecture (même règle que l'IA, `architectureConseillee`), la proposition apparaît dans les décisions en attente. Rien n'est appliqué sans le joueur.

L'IA n'est pas modifiée. La règle d'architecture a seulement été sortie dans une fonction partagée.

## 2. Méthode

- Mêmes graines (1 à 12), 10 saisons, mêmes mécaniques que le diagnostic D-343.
- Le joueur est simulé avec des interrupteurs présents seulement dans une copie jetable du dépôt (`interrupteurs-diagnostic.patch`, outil `diagnostic-d344.mts`).
- **D** : tout délégué (référence).
- **Suit l'assistant** : le joueur choisit ses pièces comme l'assistant, lance les recherches conseillées, accepte les changements d'architecture conseillés et ne répond pas aux décisions moteur (le choix du directeur technique s'applique donc après le délai). Il ne gère ni les rythmes, ni la soufflerie, ni les installations.
- **Suit l'assistant, refuse l'architecture** : pareil, sans les changements d'architecture.
- **Ancien assistant** : le joueur du diagnostic D-343, sans conseil de recherche, sur le nouveau code. Seul B s'applique (moteur par défaut).
- Deux écuries : Audy (usine de motoriste, l'écurie de l'audit) et Alpyne (cliente).

## 3. Résultats

Tous les indicateurs suivis :

| Écurie | Variante | Points (10 saisons) | Écart au délégué | Rang moyen | Conceptions / an | Recherches / an | Trésorerie finale (M€) | Renvoyé |
|---|---|---|---|---|---|---|---|---|
| Audy | D (délégué), 1.99.16 et 1.99.17 | 1 441 | — | 6,7 | 15,0 | 15,1 | 248 | 0 / 12 |
| Audy | Ancien assistant, **version 1.99.16** (D-343) | 551 | −890 | — | 35,5 | 1,4 | — | 4 / 12 |
| Audy | Ancien assistant, version 1.99.17 (B seul) | 673 | −768 | 8,6 | 35,6 | 1,2 | 215 | 4 / 12 |
| Audy | **Suit l'assistant**, 1.99.17 | **1 057** | **−384** | 7,8 | 15,6 | 16,0 | 279 | **0 / 12** |
| Audy | Suit l'assistant, refuse l'architecture | 918 | −523 | 8,1 | 15,3 | 15,9 | 263 | 1 / 12 |
| Alpyne | D (délégué) | 1 455 | — | 6,3 | 15,0 | 13,7 | 179 | 1 / 12 |
| Alpyne | **Suit l'assistant**, 1.99.17 | **1 267** | **−188** | 6,8 | 16,1 | 13,0 | 174 | 1 / 12 |

Graine par graine (suit l'assistant contre délégué) : Audy fait mieux sur **3 graines sur 12**, Alpyne sur **4 sur 12**.

La référence déléguée donne exactement les mêmes points qu'en 1.99.16, graine par graine : l'IA et l'écurie déléguée n'ont pas changé.

## 4. Lecture

**Ce qui va mieux :**
- Le joueur qui suit l'assistant gagne **+506 points** sur 10 saisons (551 → 1 057) et **n'est plus renvoyé** (0 sur 12 au lieu de 4 sur 12). Le « renvoyé 5 fois sur 6 » de l'audit vient de là.
- Il lance maintenant autant de recherches que le délégué (16 par an contre 1,4) et ne disperse plus son argent en conceptions (15,6 par an contre 35,5).
- Sa trésorerie finale est un peu meilleure que celle du délégué (279 M€ contre 248 M€ pour Audy).
- Le moteur par défaut (B) apporte environ +120 points à lui seul ; la recherche (A), environ +380.
- Accepter les changements d'architecture conseillés rapporte environ +140 points (1 057 contre 918) : le conseil C est utile.

**Ce qui n'allait pas encore en 1.99.17 (objectif non atteint ; corrigé en 1.99.18, § 6) :**
- Le joueur qui suit l'assistant **reste derrière l'écurie déléguée** : −384 points pour Audy (−27 %), −188 pour Alpyne (−13 %). Il ne fait mieux que le délégué que sur 3 ou 4 graines sur 12.
- L'objectif du porteur (« un joueur qui joue bien bat la délégation ») n'est donc **pas atteint** pour un joueur qui se contente de suivre les conseils.
- L'écart restant ne vient pas du nombre de projets (il est le même). Il vient de ce que le délégué fait et que le joueur simulé ne fait pas : rythmes et soufflerie, programme de compréhension, installations, petite réserve d'argent, effort moteur revu chaque semaine (le choix par défaut, lui, est fait une seule fois, 8 semaines plus tard). Les effets ne s'additionnent pas simplement : en D-343, la somme des écarts mesurés un par un faisait −474 points, et l'ensemble −890.

## 5. Décomposition de l'écart restant (Audy, mêmes 12 graines)

À chaque variante, le joueur simulé « suit l'assistant » reprend **un seul** domaine au directeur technique délégué.

| Variante | Points | Écart au délégué | Écart à « suit l'assistant » | Rang moyen | Conceptions / an | Recherches / an | Trésorerie finale (M€) | Renvoyé | Graines où il bat le délégué |
|---|---|---|---|---|---|---|---|---|---|
| Suit l'assistant (1.99.17) | 1 057 | −384 | — | 7,8 | 15,6 | 16,0 | 279 | 0 / 12 | 3 / 12 |
| + rythmes, soufflerie et compréhension du DT | 1 096 | −345 | +38 | 7,7 | 15,1 | 14,1 | 284 | 0 / 12 | 2 / 12 |
| + effort moteur revu chaque semaine par le DT | 1 171 | −270 | +114 | 7,4 | 15,6 | 15,4 | 305 | 0 / 12 | 3 / 12 |
| + installations du DT | 1 021 | −420 | −36 | 8,0 | 15,2 | 15,9 | 299 | 0 / 12 | 3 / 12 |
| + réserve d'argent du DT | 1 015 | −425 | −42 | 7,8 | 14,4 | 16,5 | 279 | 0 / 12 | 2 / 12 |
| **+ choix des recherches du DT** | **1 548** | **+107** | **+490** | 6,6 | 14,1 | 17,0 | 229 | 0 / 12 | **8 / 12** |
| + choix des pièces du DT | 907 | −534 | −150 | 8,2 | 14,4 | 16,2 | 297 | 0 / 12 | 0 / 12 |

**Cause trouvée : mon conseil de recherche était mauvais.** Il désignait toujours la pièce où l'écurie est le plus en retard. Le directeur technique, lui, répartit ses recherches entre les pièces (tirage au sort, plus la pièce la plus touchée par une réforme annoncée). Mon conseil concentrait donc les recherches sur les mêmes pièces. Il faisait autant de recherches, mais de moindre valeur : environ −490 points sur 10 saisons.

Les autres domaines pèsent peu (entre −42 et +114 points). Les choix de pièces de l'assistant restent meilleurs que ceux du DT (+150), comme en D-343.

## 6. Correction du conseil de recherche et nouvelle mesure

Correction (même décision D-344, point A : « conseiller la recherche comme le DT ») : le conseil reprend **exactement** la règle et le tirage du directeur technique. Il n'y a plus qu'une seule règle, partagée par l'IA et le conseil (`parcourirRechercheDT`). Résultat : l'IA ne change pas ; la référence déléguée redonne les mêmes points, vérifié sur 3 graines.

Conséquence visible pour le joueur : la pièce conseillée pour la recherche peut changer d'une semaine à l'autre. C'est le tirage du DT : il répartit ses recherches.

| Écurie | Variante | Points (10 saisons) | Écart au délégué | Rang moyen | Conceptions / an | Recherches / an | Trésorerie finale (M€) | Renvoyé | Graines où il bat le délégué |
|---|---|---|---|---|---|---|---|---|---|
| Audy | D (délégué) | 1 441 | — | 6,7 | 15,0 | 15,1 | 248 | 0 / 12 | — |
| Audy | **Suit l'assistant, conseil corrigé** | **1 479** | **+38** | 6,8 | 17,2 | 15,3 | 237 | **0 / 12** | **7 / 12** |
| Audy | Suit l'assistant corrigé, refuse l'architecture | 1 321 | −120 | 7,3 | 16,4 | 15,8 | 218 | 2 / 12 | 5 / 12 |
| Alpyne | D (délégué) | 1 455 | — | 6,3 | 15,0 | 13,7 | 179 | 1 / 12 | — |
| Alpyne | **Suit l'assistant, conseil corrigé** | **1 392** | **−63** | 6,6 | 17,5 | 13,3 | 170 | 1 / 12 | **7 / 12** |

**Lecture :**
- Un joueur qui se contente de suivre les conseils fait maintenant **jeu égal** avec l'écurie déléguée : +3 % pour Audy, −4 % pour Alpyne. Il bat le délégué sur 7 graines sur 12 dans les deux cas. En 1.99.16, il faisait −62 % et se faisait renvoyer 4 fois sur 12.
- Défavorable : la trésorerie finale est un peu plus basse que celle du délégué (−11 M€ pour Audy, −9 M€ pour Alpyne). Le joueur fait un peu plus de conceptions (17 par an contre 15).
- Défavorable : refuser les changements d'architecture conseillés coûte environ 160 points et 2 renvois sur 12. Le conseil C compte vraiment.
- Pour Alpyne, un renvoi sur 12, autant que le délégué, mais pas sur la même graine (graine 9 pour le joueur, graine 4 pour le délégué) : un joueur qui suit les conseils peut encore être renvoyé, rarement.
- Objectif du porteur (« un joueur qui joue bien bat la délégation ») : **atteint en moyenne pour un joueur qui suit les conseils, de justesse**. Un joueur qui, en plus, règle les rythmes, la soufflerie et l'effort moteur a de quoi gagner encore 100 à 150 points (§ 5). Mesure indicative (D-120), 12 graines : un écart de ±60 points n'est pas significatif.

Limite de la mesure : le joueur simulé n'est pas un vrai joueur. Il ne lit pas les alertes, ne règle pas le rythme et ne regarde pas la course. Le testeur de l'audit, qui jouait pleinement, était à −5 % du délégué avec l'ancien conseil.

Outils : `diagnostic-d344.mts` et `interrupteurs-diagnostic.patch` (interrupteurs sur la version 1.99.17 ; la mesure corrigée applique en plus la correction du conseil). Résultats bruts : `resultats.json`.
