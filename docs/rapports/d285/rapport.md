# D-285 : le pneu de départ compte à l'envol — rapport

07/12/2026. Fiche : `docs/systemes/fiche-pneus-depart.md`. Mesures **indicatives** (D-120). Version publiée : 1.59. Référence : 1.58 (D-284), avec les mêmes graines et les mêmes mécaniques.

## 1. Ce qui change

- **L'envol dépend du pneu de départ** (`ENVOL`) : le tendre gagne 0,1 s, le moyen sert de référence, le dur perd 0,35 s. Une place sur la grille vaut 0,25 s.
- **Le stratège le sait.** Il ajoute ce temps au coût estimé de chaque stratégie, ce qui vaut aussi pour les cartes du joueur. Il compte en plus les places ainsi perdues, comme une place perdue à un arrêt (D-283) : envol ÷ 0,25 s × 8 s × (1 − facilité) × `envolPlaceFacteur`, avec un facteur de **0,25**.
- **Ce qui n'a pas changé :**
  - même règle pour toutes les écuries et pour le joueur ;
  - pas de changement de format de sauvegarde ;
  - la pluie n'est pas touchée ;
  - le bonus de départ en durs en fond de grille est gardé.

## 2. Calage (4 graines × 12 courses sèches, toute la grille)

| Réglage | Tendre | Moyen | Dur | Stratégies par course | Pneus de départ différents | Toute la grille sur le même pneu | Courses avec 3 stratégies ou plus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1.58 (sans envol) | 19 % | 22 % | 59 % | 4,48 | 2,40 | 2 | 37 |
| Envol seul, dur +0,2 s | 20 % | 26 % | 54 % | 4,42 | 2,52 | 1 | 38 |
| Envol seul, dur +0,35 s | 22 % | 33 % | 46 % | 4,54 | 2,56 | 0 | 38 |
| Envol seul, dur +0,5 s | 20 % | 36 % | 45 % | 4,60 | 2,58 | 0 | 38 |
| + places, facteur 0,1 | 22 % | 45 % | 34 % | 4,46 | 2,60 | 0 | 39 |
| **+ places, facteur 0,25 (retenu)** | **28 %** | **52 %** | **20 %** | **4,13** | **2,67** | **0** | **37** |
| + places, facteur 0,5 | 34 % | 56 % | 10 % | 3,73 | 2,23 | 5 | 34 |
| + places, facteur 1 | 41 % | 52 % | 7 % | 3,75 | 2,21 | 5 | 34 |

- **Le temps seul ne suffit pas.** Il plafonne vers 45 % de départs en durs. Le stratège ne voyait que quelques dixièmes, alors qu'une place perdue en peloton coûte bien plus. La fiche avait prévu ce cas (§3.2).
- **Le bonus de fond de grille n'est pas en cause.** Le réduire (2 s au lieu de 4, ou à partir de la 18e place au lieu de la 15e) laisse le dur vers 40 %.
- **Répartition avec le réglage retenu :**
  - devant (14 premières places) : 8 % de départs en durs ;
  - au fond : 40 % de durs. C'est le cas réaliste, celui d'une voiture qui décale sa stratégie.
- **Objectifs du porteur :** les trois sont atteints (moyen en tête, dur ≤ 30 %, tendre entre 10 et 30 %).
- **Défavorable :** un peu moins de stratégies différentes par course (4,48 → 4,13). En revanche, il y a plus de pneus de départ différents par course (2,40 → 2,67) et aucune course où toute la grille part sur le même pneu.

Données : `donnees/calage-envol.txt`, plus les essais du facteur rapportés ci-dessus.

## 3. Le stratège, sur tout le calendrier (21 circuits × 30 courses, McLaren)

| | Stratège | Écart au meilleur arrêt unique imposé |
| --- | --- | --- |
| 1.57 | 4,93 | 0,00 |
| 1.58 | 4,87 | +0,02 |
| **1.59** | **4,86** | **−0,28** |

Le stratège bat maintenant le meilleur arrêt unique imposé sur 15 circuits sur 21.

Écarts encore positifs :
- Yas Marinna +1,30 ;
- Madrid +0,60 ;
- Mexico +0,29 ;
- Monza +0,17 ;
- Spielberg +0,12.

Yas Marinna reste le cas à traiter. Le stratège y choisit encore deux arrêts dans 50 % des cas. Détail : `donnees/calendrier-apres.md`.

## 4. Équilibre 10 graines × 10 saisons (1.58 contre 1.59)

Le tableau complet, avec tous les indicateurs, est dans `donnees/equilibrage-comparaison.md`. Indicateurs qui ont un objectif :

| Indicateur | 1.58 | 1.59 | Dans l'objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 7,9 | 7,9 | 67 → 64 % |
| Écuries victorieuses par saison | 5,8 | 5,9 | 44 → 47 % |
| Part des victoires de l'écurie dominante | 41 % | 41 % | 72 → 68 % |
| Taux d'abandon | 8 % | 7 % | 97 → 99 % |
| Écart 1re–dernière voiture | 1,25 | 1,18 | 27 → 28 % |
| Champions pilotes différents sur 10 saisons | 6,3 | 5,8 | 80 → 100 % |
| Dernière écurie marque au moins 1 point | 88 % | 91 % | dans l'objectif |
| **Séries avec 5 titres constructeurs consécutifs** | **0 %** | **10 %** | dans l'objectif (0–25 %) |

Autres indicateurs notables :
- **Favorables** :
  - titre encore ouvert avant la dernière manche : 35 → 42 % ;
  - lutte jusqu'à la dernière manche entre écuries différentes : 33 → 37 % ;
  - écuries sans victoire sur 10 saisons : 0,5 → 0,2.
- **Défavorables** :
  - champions constructeurs différents : 5,1 → 4,6 ;
  - une série sur dix compte 5 titres constructeurs consécutifs (0 avant) ;
  - championnat constructeurs serré : 20 → 16 % ;
  - saisons très serrées entre écuries différentes : 13 → 10 % ;
  - victoires inattendues : 3,0 → 2,7 ;
  - remontées de 3 places ou plus : 15,6 → 14,6.

Avec 10 graines, ces écarts restent indicatifs. Aucun recalage (D-095).

## 5. Contrôles

- Suite complète : **760 tests sur 760** passent.
- Nouveau fichier de tests `tests/envol.test.ts` : valeurs de l'envol, ancien calcul inchangé sans temps au tour, plans miroirs distingués, envol compté dans les stratégies possibles.

## 6. Ce qui reste ouvert

- Yas Marinna : deux arrêts trop fréquents (+1,30 place sur 30 courses, +0,46 sur 100 courses en 1.58). À traiter ensuite.
- La baisse du nombre de stratégies différentes par course (4,48 → 4,13) est à surveiller.

## 7. Yas Marinna, après la publication (100 courses, McLaren ; `donnees/yas-100/`)

Question : pourquoi le stratège y perd-il encore des places ?

- **L'usure estimée est juste**, à 0,4 % près.
- **Sur le papier, deux arrêts ne coûtent que 3,4 s de plus qu'un seul** (contre 11 s à Bakou). Le bonus des stratèges offensifs (D-213, `parArretOffensif`) suffit alors à les faire choisir.

| Course sèche et calme | Stratège | Meilleur arrêt unique imposé | Écart | Plans à 2 arrêts |
| --- | --- | --- | --- | --- |
| 1.59 | 5,22 | 4,42 | +0,80 | 51 % |
| Sans bonus offensif (essai) | 5,22 | 4,68 | +0,54 | 16 % |

Sans le bonus, les deux arrêts deviennent rares, mais le stratège ne gagne rien en course calme : il part alors en tendres puis durs, à peine meilleur. Il ne gagne qu'avec une neutralisation (5,18 → 4,86).

**Rien n'est changé.** Le bonus offensif sert la variété des stratégies sur tout le calendrier, et le retirer ne règle pas Yas Marinna. Le défaut reste ouvert ; il est mesuré, sans recalage (D-095).
