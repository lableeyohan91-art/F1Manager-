# Rapport D-287 — Coups précoces de l'IA hors du pic du mercato

Date : 07/12/2026. Statut : **À RELIRE** (décidé par délégation). Mesures **indicatives** (D-120). Fiche : `docs/systemes/fiche-mercato-hors-pic.md`.

## 1. Ce qui a changé

De la semaine 10 à la semaine 25, toutes les 2 semaines, chaque écurie de l'IA a 5 % de chance de tenter une offre pour la saison suivante. La cible doit être l'un des 5 meilleurs pilotes du vivier, et l'écurie fait au plus une offre de ce type par saison. Elle passe par la même commande et les mêmes règles que le joueur. Aucun nouveau champ, aucun changement du format de sauvegarde.

## 2. Coups précoces observés (4 graines × 6 saisons)

- **19 coups précoces**, soit 0,79 par saison.
- Issues : **12 acceptés**, 5 refusés, 2 expirés.
- Exemples : Red Bull signe Noris en semaine 16, Williams signe Hammilton en semaine 12, Haas signe Antoneli en semaine 14. Red Bull se fait refuser par Leclerq, Racing Bulls par Janssens. Liste complète : `donnees/precoces.txt`.

**Lecture.** Le taux de succès (63 %) est élevé pour une mesure qui se voulait rare. Une star qui reçoit tôt une offre correcte l'accepte souvent, parce que l'IA ne propose qu'à ceux qu'elle juge atteignables. Ce n'est pas une anomalie, mais cela avance une bonne partie des grosses signatures au printemps. Pour le joueur, c'est une concurrence réelle : il ne peut plus attendre l'été tranquillement.

## 3. Marché (diagnostic, 4 graines × 6 saisons, mêmes graines)

| Indicateur | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires par saison | 5,00 | 5,04 |
| Signatures de personnel par saison | 17,04 | 17,46 |
| Pilotes rachetés sous contrat par saison | 0,08 | 0,17 |
| Personnel racheté sous contrat par saison | 0,25 | 0,17 |
| Indemnités versées par saison (M€) | 0,72 | **4,68** |
| Rachats refusés par l'employeur par saison | 6,54 | 7,04 |
| Rachats acceptés par l'employeur par saison | 0,67 | 0,79 |
| Contre-attaques par saison | 4,25 | 4,42 |
| Signatures d'une star (top 5) par saison | 1,96 | 2,17 |
| … dont avec une écurie classée 7e ou plus loin | 0,04 | 0,08 |
| … dont pour un salaire inférieur à l'actuel | 0,79 | 1,00 |
| Signatures avec clause de sortie imposée | 0,75 | 0,75 |
| Clauses déclenchées | 0,04 | 0,00 |
| Départs grâce à une clause | 0,00 | 0,00 |
| Salaire moyen signé, pilotes (M€) | 16,8 | 17,0 |

**Le « cercle »** (une écurie qui gagne attire les meilleurs pilotes) fonctionne déjà. Une star ne signe presque jamais avec une écurie classée 7e ou plus loin : 1 cas sur 24 saisons avant, 2 après. Rien n'est ajouté pour le cercle.

**Défavorable :** les indemnités de rachat passent de 0,7 à 4,7 M€ par saison. Les coups précoces visent plus souvent des pilotes encore sous contrat (0,08 → 0,17 rachat par saison). Le montant reste faible face aux budgets, mais il est multiplié par 6.

## 4. Équilibrage (10 graines × 10 saisons, référence 1.59)

Tableau complet, avec tous les indicateurs : `donnees/equilibrage-comparaison.md`. Ici, les indicateurs qui ont un objectif et ceux qu'on surveille.

| Indicateur | 1.59 | D-287 | Objectif | Dans l'objectif |
|---|---|---|---|---|
| Vainqueurs différents par saison | 7,9 | 8,0 | 3 – 8 | 64 % → 60 % |
| Part des victoires de l'écurie dominante | 41 % | 40 % | 35 – 80 % | 68 % → 63 % |
| Écart 1re–dernière voiture (%) | 1,18 | 1,17 | 1,5 – 4 | 28 % → 26 % |
| Champions pilotes différents sur 10 saisons | 5,8 | 6,2 | 3 – 7 | **100 % → 80 %** |
| Champions constructeurs différents sur 10 saisons | 4,6 | 4,6 | — | — |
| Séries avec 5 titres constructeurs consécutifs | 10 % | 10 % | 0 – 25 % | — |
| Plus longue série de titres constructeurs | 2,8 | 3,1 | — | — |
| Dernière écurie marque au moins 1 point | 91 % | 85 % | 40 – 90 % | — |
| Titre ouvert avant la dernière manche | 42 % | 41 % | — | — |
| Saisons très serrées entre écuries | 10 % | **17 %** | — | — |
| Constructeurs serré (≤ 25 points) | 16 % | 19 % | — | — |
| Domination constructeurs (≥ 150 points) | 20 % | **24 %** | — | — |

**Lecture.** Le marché change qui va où, et cela se répercute sur des saisons entières. Les écarts sont donc surtout du hasard déplacé, dans les deux sens :
- Favorables : plus de saisons très serrées (10 % → 17 %), plus de championnats constructeurs serrés (16 % → 19 %).
- Défavorables : 2 séries sur 10 ont maintenant plus de 7 champions pilotes différents (objectif 3 à 7), un peu plus de dominations constructeurs (20 % → 24 %), et la dernière écurie marque un peu moins souvent (91 % → 85 %).

Rien ne justifie un recalage (D-095).

## 5. Points ouverts

- Les 5 % de chance sont **gardés** (08/12, porteur : « comme tu le sens »). Raison : environ une grosse signature précoce tous les deux ans, ce qui est proche de la vraie F1, où certaines annonces tombent dès l'hiver. Valeur provisoire, à revoir lors de la campagne d'équilibrage du marché.
- L'indemnité de rachat multipliée par 6 est à surveiller lors de la campagne d'équilibrage du marché.
