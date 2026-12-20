# D-343 — Pourquoi le directeur technique délégué développe mieux que le joueur qui suit l'assistant

Diagnostic du 20/12/2026, sur la version 1.99.16. **Aucune modification du jeu.** Mesures indicatives (D-120).

## 1. Question

L'audit du testeur (`docs/echanges/2026-12-20-bilan-testeur-v19915-audy-10-saisons.txt`) fait deux constats :

- l'écurie entièrement déléguée bat le joueur appliqué ;
- le joueur qui suit l'assistant de conception est renvoyé 5 fois sur 6.

Il faut savoir **ce que le directeur technique (DT) délégué fait de mieux**.

## 2. Méthode

- **Écurie** : Audy, qui fabrique son propre moteur. Tout est délégué, sur 12 graines × 10 saisons, avec les mêmes graines pour toutes les variantes.
- **Principe** : on retire au DT délégué **une seule de ses décisions à la fois**.
  - La variante correspond alors à un joueur qui fait tout comme le DT, sauf ce point qu'il oublie ou qu'il décide comme l'assistant.
  - Les interrupteurs n'existent que dans une copie jetable du dépôt (`interrupteurs-diagnostic.patch`), jamais dans le jeu.
- **Les variantes** :
  - choix des pièces comme l'assistant (pièce et concept au meilleur gain par million, sans les erreurs du personnel) ;
  - pas de recherche ;
  - pas de préparation du futur moteur ;
  - pas de changement d'architecture ;
  - pas de gestion du rythme, de la soufflerie et du programme de compréhension ;
  - pas de projets d'installations ;
  - pas de réserve d'argent.
- **« Comme l'assistant »** : tout cela à la fois, ce qui correspond au joueur de l'audit qui suit l'écran.
  - Seule différence : la fabrication reste celle du DT. Ce joueur simulé est donc un peu avantagé.
- **Outil** : `diagnostic-d343.mts`. Résultats bruts : `resultats.json`.

## 3. Résultats (tous les indicateurs mesurés)

| Variante | Points sur 10 saisons | Écart au délégué | Parties où ≥ délégué | Projets de conception par an | Projets de recherche par an | Dépense en conception (M€, 10 ans) | Installations lancées | Trésorerie finale (M€) | Rang moyen, 5 dernières saisons | Renvois du joueur |
|---|---|---|---|---|---|---|---|---|---|---|
| **Tout délégué (référence)** | **1 441** | — | — | 15,0 | 15,1 | 181 | 6,4 | 248 | 5,1 | 0 |
| Choix des pièces comme l'assistant | 1 695 | **+255** | 10/12 | 15,7 | 13,9 | 190 | 6,4 | 229 | 4,6 | 0 |
| Sans recherche | 1 033 | **−407** | 3/12 | 34,1 | 0,3 | 413 | 6,3 | 237 | 6,9 | 1 |
| Sans préparation du moteur | 1 163 | **−278** | 3/12 | 13,1 | 16,6 | 159 | 6,4 | 275 | 6,6 | 0 |
| Sans changement d'architecture | 1 344 | −97 | 9/12 | 14,6 | 15,5 | 176 | 6,4 | 241 | 5,6 | 1 |
| Sans rythme, soufflerie, compréhension | 1 385 | −56 | 4/12 | 13,5 | 17,1 | 162 | 6,3 | 246 | 5,6 | 0 |
| Sans réserve d'argent | 1 431 | −10 | 7/12 | 15,3 | 14,9 | 185 | 6,4 | 238 | 5,0 | 0 |
| Sans projets d'installations | 1 496 | +55 | 4/12 | 14,7 | 15,2 | 178 | 0,0 | 261 | 5,2 | 0 |
| Architecture **et** moteur ensemble | 1 130 | −311 | 3/12 | 13,0 | 16,8 | 157 | 6,4 | 262 | 6,8 | 1 |
| **Comme l'assistant (tout à la fois)** | **551** | **−890** | **0/12** | 35,5 | 1,4 | 431 | 0,9 | 221 | 9,5 | **4 sur 12** |

Points par saison, en moyenne :

| Saison | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Tout délégué | 5 | 21 | 48 | 111 | 210 | 207 | 200 | 210 | 240 | 190 |
| Comme l'assistant | 20 | 54 | 111 | 58 | 62 | 32 | 24 | 36 | 94 | 61 |
| Sans recherche | 14 | 37 | 68 | 46 | 135 | 134 | 188 | 144 | 163 | 104 |
| Sans préparation du moteur | 5 | 21 | 49 | 119 | 141 | 168 | 160 | 165 | 214 | 120 |

On retrouve le profil de l'audit. Le joueur qui suit l'assistant prend de l'avance les 3 premières saisons, en concevant deux fois plus de pièces pour la voiture actuelle. Il s'effondre ensuite, dès que la voiture de l'année suivante, ou celle du nouveau règlement, compte.

## 4. Ce que cela veut dire

1. **Les choix de pièces de l'assistant sont bons.** Ils sont même meilleurs que ceux du DT (+255 points) : le DT commet les erreurs de son équipe (D-260), pas l'assistant. Le problème n'est donc pas la règle de choix des pièces.
2. **Cause n° 1 : la recherche (−407 points).**
   - Le DT réserve environ la moitié de ses emplacements à la recherche : 15 projets par an.
   - L'écran « Nouveau projet », lui, conseille toujours une pièce à concevoir et la présélectionne. Il ne dit jamais « le DT mettrait cet emplacement en recherche ».
   - Le conseil de recherche (D-318) n'apparaît que sur une carte à part.
   - Résultat : deux fois plus de petites pièces, et deux fois plus d'argent dépensé en conception (413 M€ contre 181).
3. **Cause n° 2 : la préparation du futur moteur (−278 points).**
   - Pour une écurie qui fabrique son moteur, le choix de l'effort de préparation est une décision « non bloquante ». Sans réponse, **rien n'est préparé**, et la génération suivante part de loin.
   - Le DT, lui, choisit toujours. L'écran ne dit pas ce qu'il choisirait.
   - Pour une écurie cliente, l'enjeu est le choix du motoriste. Il n'a pas été mesuré ici.
4. **Le reste pèse peu** :
   - architecture seule : −97, avec 9 parties sur 12 au niveau du délégué ;
   - rythme : −56 ;
   - réserve : −10 ;
   - installations : +55 ;
   - tous ces écarts sont proches du bruit.
5. **Les causes s'additionnent mal** : ensemble, elles coûtent −890 points, plus que leur somme. Sans recherche, les emplacements libérés se remplissent de petites pièces qui vident le budget. La voiture recule, et le conseil renvoie le joueur (4 parties sur 12).

## 5. Limites

- Une seule écurie, constructeur motoriste. Pour une écurie cliente, l'effet du moteur sera différent.
- Le joueur simulé fabrique comme le DT. Le vrai joueur de l'audit avait en plus à gérer la fabrication lui-même.
- Courses simulées : les courses jouées n'entrent pas dans cette mesure.
- 12 graines : un écart de moins d'environ 100 points n'est pas significatif.

## 6. Correction proposée (à valider par le porteur)

La règle est la même partout : **l'assistant conseille ce que ferait le DT**. C'est le principe déjà validé en D-318 (« même règle, mêmes informations »).

1. **Recherche dans l'assistant de conception.** Quand un pôle a moins de projets de recherche que ce que ferait le DT :
   - l'écran « Nouveau projet » conseille d'abord **la recherche**, avec la pièce et l'horizon, lançable en un clic ;
   - la pièce à concevoir n'est plus présélectionnée ni marquée « conseillé » dans ce cas ;
   - le joueur garde le choix.
2. **Préparation du moteur.**
   - L'écran affiche l'effort que choisirait le DT (« conseillé »).
   - Sans décision du joueur au bout d'un délai, **le choix du DT s'applique**, au lieu de « rien n'est préparé ». C'est déjà la règle des dilemmes techniques (« sans réponse, la recommandation s'applique »).
   - Même principe pour le choix du motoriste d'une écurie cliente.
3. **Architecture.** Quand le DT changerait d'architecture, la liste des décisions le signale, avec le gain estimé.

**Objectif mesuré** : avec ces conseils suivis, le joueur doit atteindre au moins le niveau du délégué. D'après la variante « choix des pièces comme l'assistant », on peut attendre jusqu'à +15 % au-dessus du délégué. C'est voulu : le joueur attentif évite les erreurs de l'équipe.

**Mesure de contrôle** : même outil, mêmes graines, plus une écurie cliente. Les indicateurs généraux d'équilibrage ne bougent pas, puisque l'IA n'est pas modifiée. Je le vérifierai quand même.

**Autres points de l'audit, traités à part** :

- casses non réparables faute de budget (audit 3b) ;
- aéro surestimée de 17 % (3c) ;
- objectifs du propriétaire et du président contradictoires (5) ;
- gain en course +7 % au lieu de +10 % (4) ;
- texte « niveau 14 contre 0 » (2) : corrigé, livré avec la prochaine version.
