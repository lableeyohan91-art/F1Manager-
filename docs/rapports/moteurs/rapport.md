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
