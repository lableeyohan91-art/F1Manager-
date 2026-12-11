# D-316 — Pas de grand espoir libre au début de la partie (11/12/2026)

## Demande du porteur

À l'arrivée chez Audy, la liste des pilotes proposait Felix Wagner (22 ans, potentiel A−, 17/20) pour ≈ 0,5 M€/an.
Porteur : « un truc qui ne doit pas arriver », puis « on veut juste pas d'espoir de ce niveau dispo en début de partie.
Ce genre de profil on ira les chercher en académie ». Le porteur a ensuite demandé de garder les deux corrections ci-dessous.

## Causes

1. **Académies vides au départ.** Les académies recrutaient en semaine 2 ; le joueur choisit son pilote en semaine 1. Au
   lancement, les 135 juniors étaient tous libres, dont 12 à 19 de potentiel 16 ou plus selon la graine.
2. **Salaire au barème des juniors.** La valeur de marché d'un junior était calculée avec la référence des juniors (≈ 0,2 à
   0,5 M€), même pour un baquet de titulaire. Un titulaire débutant de même niveau vaut ≈ 6 M€ (Pourchère, 15,2 : 6,06 M€).
   L'IA, elle, utilisait déjà la valeur de titulaire pour ses offres : le joueur seul profitait de l'écart.

## Corrections

- (a) À la création du monde, les académies font le recrutement de l'hiver précédent (daté de l'année précédente, âges 14 à 21
  ans à ce moment, donc jusqu'à 22 ans au départ).
- (b) La liste des pilotes proposés au joueur exclut les affiliés d'une autre académie (règle `engageablePar`, déjà appliquée à l'IA).
- (c) Un junior ou un réserviste à qui l'on offre un baquet de titulaire juge l'offre comme un titulaire débutant (`valeurOffre`),
  joueur comme IA. Les rapports de recrutement et la fiche affichent ce salaire.

## Effet au départ (5 graines, Audy)

| Graine | Espoirs de potentiel ≥ 16 libres, avant | après (dont 14 ans) | Juniors de la liste proposée, après (potentiel / niveau) |
|---|---|---|---|
| 1 | 16 | 2 (2) | 15 / 13,2 et 14 / 12,6 |
| 2 | 12 | 1 (1) | 14 / 13,5 et 14 / 12,5 |
| 3 | 17 | 3 (3) | 15 / 14,1 et 15 / 12,6 |
| 4 | 19 | 3 (3) | 14 / 13,3 et 15 / 12,9 |
| 5 | 19 | 3 (3) | 15 / 13,1 et 15 / 13,0 |

Les seuls espoirs encore libres ont 14 ans (niveau 6 à 11, hors de portée d'un baquet de F1) : ils avaient 13 ans au recrutement
de l'hiver précédent, sous l'âge minimal des académies, qui les recrutent en semaine 2. Avant, la liste proposait des juniors de
niveau 13,5 à 15,2 et de potentiel 15 à 17 pour 0,2 à 0,35 M€/an.

## Marché sur 8 graines × 6 saisons (mêmes graines ; avant = commit e55cdd8, après = (a)+(b)+(c))

| Indicateur | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires par saison | 4.75 | 4.67 |
| Signatures de personnel par saison | 18.83 | 19.17 |
| Pilotes rachetés sous contrat par saison | 0.04 | 0.08 |
| Personnel racheté sous contrat par saison | 0.35 | 0.13 |
| Indemnités versées par saison (M€) | 1.34 | 2.11 |
| Rachats refusés par l'employeur par saison | 9.19 | 8.75 |
| Rachats acceptés par l'employeur par saison | 1.10 | 1.02 |
| Contre-attaques (prolongation + augmentation) par saison | 5.98 | 5.56 |
| Signatures d'une star (top 5 en niveau) par saison | 1.90 | 1.90 |
| … dont avec une écurie classée 7e ou plus loin | 0.04 | 0.00 |
| … dont pour un salaire inférieur à l'actuel | 0.69 | 0.71 |
| Signatures avec clause de sortie imposée | 0.58 | 0.60 |
| Clauses déclenchées (pas les podiums) | 0.02 | 0.02 |
| Départs grâce à une clause | 0.00 | 0.00 |
| Salaire moyen signé, pilotes (M€) | 18.3 | 18.5 |
| Signatures de débutants (jamais en F1) par saison | 2.21 | 2.21 |
| Salaire moyen signé, débutants (M€) | 5.4 | 5.4 |
| Signatures de pilotes de grande expérience (7 saisons ou plus) par saison | 1.60 | 1.63 |
| Salaire moyen signé, grande expérience (M€) | 34.7 | 34.8 |
| Salaires des titulaires par écurie en fin de partie (M€/an) | 29.8 | 29.8 |
| Trésorerie moyenne des écuries en fin de partie (M€) | 164.1 | 168.1 |
| Écuries en trésorerie négative en fin de partie (par partie) | 0.00 | 0.00 |

Lecture (indicative, D-120) : les écarts sont du même ordre que le bruit d'une mesure de 8 graines. Défavorables ou à
surveiller : indemnités versées 1,34 → 2,11 M€ par saison (rachats de pilotes 0,04 → 0,08) ; signatures d'une star par une écurie
classée 7e ou plus loin 0,04 → 0,00 ; contre-attaques 5,98 → 5,56. Salaire moyen d'un débutant inchangé (5,4 M€). Aucun indicateur
ne sort d'une plage connue.

## Effet secondaire

Le recrutement initial ajoute des contrats d'affiliation avant le début de la partie : le monde d'une même graine n'est plus
identique à celui de la 1.83 (par exemple, Audy peut être attendue 11e au lieu de 10e, et son plan du président devient
9e / 4e / 3e au lieu de 8e / 4e / 3e).

## Tests

`tests/junior-baquet.test.ts` : valeur de titulaire pour un junior en baquet, offre au salaire de junior refusée ; aucun espoir de
potentiel ≥ 16 libre au départ (graines 1 à 3) ; aucun affilié d'une autre académie dans la liste du joueur.
