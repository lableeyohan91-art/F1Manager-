# D-344 — Le directeur technique conseille le joueur : mesure de contrôle

20/12/2026, version 1.99.17. Mesure **indicative** (D-120). Suite du diagnostic D-343 (`docs/rapports/d343-delegation/rapport.md`).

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

**Ce qui ne va pas encore (objectif non atteint) :**
- Le joueur qui suit l'assistant **reste derrière l'écurie déléguée** : −384 points pour Audy (−27 %), −188 pour Alpyne (−13 %). Il ne fait mieux que le délégué que sur 3 ou 4 graines sur 12.
- L'objectif du porteur (« un joueur qui joue bien bat la délégation ») n'est donc **pas atteint** pour un joueur qui se contente de suivre les conseils.
- L'écart restant ne vient pas du nombre de projets (il est le même). Il vient de ce que le délégué fait et que le joueur simulé ne fait pas : rythmes et soufflerie, programme de compréhension, installations, petite réserve d'argent, effort moteur revu chaque semaine (le choix par défaut, lui, est fait une seule fois, 8 semaines plus tard). Les effets ne s'additionnent pas simplement : en D-343, la somme des écarts mesurés un par un faisait −474 points, et l'ensemble −890.

## 5. Suite

Une décomposition de l'écart restant est en cours sur les mêmes 12 graines. À chaque variante, le joueur simulé reprend un seul domaine au délégué : rythmes et soufflerie, moteur revu par l'IA, installations, réserve, choix des recherches, choix des pièces. Ses résultats seront ajoutés ici (§ 6). Rien n'est modifié dans le jeu sans décision du porteur.

Limite de la mesure : le joueur simulé n'est pas un vrai joueur. Il ne lit pas les alertes, ne règle pas le rythme et ne regarde pas la course. Un vrai joueur attentif fait mieux ; le testeur de l'audit, qui jouait pleinement, était à −5 % du délégué.
