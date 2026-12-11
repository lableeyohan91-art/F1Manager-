# D-319 — Plan recommandé par le stratège (audit v1.74, point 5)

Rapport court (D-120 : mesures indicatives). Date : 11/12/2026. Version 1.87 (avant) et 1.88 (après).

## Constat du testeur

Le plan « Recommandée par le stratège » n'est pas le plus rapide affiché dans 52 % des cas. Le testeur estime que suivre le plus rapide fait gagner +0,91 place.

## Mesure 1 : imposer le plan affiché le plus rapide (1.87)

Banc `donnees/banc-plus-rapide-affiche.mts` : 8 graines × 12 Grands Prix × 6 voitures, soit 1 173 voitures. Dans 525 cas (45 %), le plan recommandé diffère du plus rapide affiché. On impose alors ce plan à la voiture, seule (les autres gardent le leur), et on compare sa place finale.

| Recommandé → plus rapide affiché | Cas | Gain moyen (places) |
|---|---|---|
| 1 arrêt → 1 arrêt | 191 | +0,88 |
| 1 arrêt → 2 arrêts | 171 | **−1,69** |
| 2 arrêts → 1 arrêt | 17 | +2,35 |
| 2 arrêts → 2 arrêts | 146 | +0,43 |
| **Ensemble** | 525 | **−0,03** (médiane 0 ; 205 mieux, 142 pareil, 178 moins bien) |

Le « +0,91 » du testeur ne tient pas en moyenne. La cause : l'écran comptait le temps pur seulement, sans les places perdues dans le trafic à chaque arrêt (D-283 à D-285). Il faisait donc paraître les plans à 2 arrêts meilleurs qu'ils ne sont.

## Mesure 2 : quelle règle fait gagner des places ? (1.87)

Banc `donnees/banc-regles.mts` : 8 graines × 12 Grands Prix × 6 voitures, soit 546 voitures (graines impaires). Chaque règle est imposée seule à la voiture.

| Règle imposée | Diffère du stratège | Gain quand elle diffère | Gain moyen sur toutes les voitures |
|---|---|---|---|
| T : temps pur le plus court (l'écran de la 1.87) | 51 % | +0,08 | +0,04 |
| **S : coût complet le plus faible (temps + places perdues)** | 44 % | **+0,78** (116 mieux, 60 moins bien) | **+0,35** |
| M : temps pur le plus court, même nombre d'arrêts que le stratège | 40 % | +0,85 | +0,34 |
| SM : coût complet le plus faible, même nombre d'arrêts | 41 % | +0,78 | +0,32 |

Le coût complet est la bonne mesure. Pour S, le détail par arrêts en plus est le suivant : −1 arrêt, +0,97 (31 cas) ; même nombre, +0,82 (198 cas) ; +1 arrêt, −0,33 (12 cas).

**Limite** : le gain est mesuré pour une seule voiture qui change de plan. Si toute la grille appliquait la même règle, les gains de places s'annuleraient en partie.

## Mesure 3 : pourquoi le stratège s'écarte du coût complet (1.87)

Script `donnees/causes.mts` : 4 graines × 8 Grands Prix, soit 682 voitures. On retire un ingrédient du choix du stratège à la fois.

| Variante | Choix ≠ coût complet | Arrêts moyens | Stratégies distinctes (somme par GP) |
|---|---|---|---|
| Actuel | 44 % | 1,28 | 45 |
| Sans le plan commun de l'écurie | 46 % | 1,29 | 53 |
| Sans l'erreur du stratège | 29 % | 1,28 | 39 |
| Sans la philosophie (arrêt en plus, départ en tendres) | 37 % | 1,27 | 45 |
| Sans le départ en durs du fond de grille | 34 % | 1,29 | 41 |
| Tout retiré | 0 % | 1,26 | **24** |

Aucun ingrédient ne domine. Les retirer tous rend le choix « parfait », mais **divise presque par deux la variété des stratégies** (45 → 24), qui était un objectif de D-213 et de D-290.

## Ce qui est fait en 1.88 (A)

- Les écarts et les temps affichés (cartes de départ, plans A à D) comptent les places perdues en piste. C'est la même fonction que le stratège (`coutPisteS`, extraite de `choisirStrategie` sans changement de calcul).
- Les cartes « 1 arrêt » et « 2 arrêts » sont les meilleures au coût complet.
- Un texte explique ce que comptent les temps affichés.
- Simulation inchangée : l'empreinte du monde après 60 semaines est identique (`1412b35e4da23f`), et l'IA n'utilise pas ces fonctions.

## Ce qui reste à décider (B)

Corriger le choix du stratège lui-même touche toutes les écuries IA et la variété des stratégies (mesure 3). Le choix revient au porteur (point ouvert dans `docs/decisions.md`).
