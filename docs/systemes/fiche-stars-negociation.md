# Fiche — une star ne négocie pas avec n'importe qui ; clause de sortie sur résultats (D-219)

> Statut : **VALIDÉE** le 30/11 (réponses du porteur aux 4 questions). Valeurs PROVISOIRES (D-120), dans `src/engine/balance/contrats.ts`
> (`STAR_NEGOCIATION`). Complète D-216 (C), qui reste : une star qui accepte de négocier exige toujours plus d'une écurie faible.

## Intention (porteur)

« Comme au foot : si Guingamp propose un contrat à Mbappé, il ne va même pas les écouter. » Une écurie qui remonte devient peu à peu
fréquentable ; un grand qui chute perd les meilleurs. Pour convaincre une star, on peut lui offrir une **clause de sortie** : s'il n'a pas
de podiums, il peut partir.

## Règles

1. **Star** : un des `nombreStars` (5) meilleurs pilotes en activité (niveau de métier ; égalité : identifiant).
2. **Refus de négocier** : la star n'accepte même pas d'offre d'une écurie classée au-delà de son seuil : la n°1 ne parle qu'aux 3
   premières, les n°2 et n°3 aux 5 premières, les n°4 et n°5 aux 7 premières (`seuils`). Classement de référence : constructeurs de la
   dernière saison terminée (à défaut, rang de la voiture). L'offre est refusée à la validation (« X ne souhaite pas négocier avec votre
   écurie ») : mêmes règles pour le joueur et l'IA (D-012). Une prolongation par l'écurie actuelle n'est pas concernée.
3. **Clause de sortie sur résultats**, choisie dans l'offre d'un pilote : « au moins un podium la 1re saison » (`podium_1`) ou « au moins
   deux podiums sur les deux premières saisons » (`podiums_2`). Elle rassure une star : elle lui retire une part de l'exigence D-216 (C)
   (`partClausePodium1`, `partClausePodiums2` : la première rassure plus).
4. **Déclenchement** : jugée à la fin de la saison concernée (après le dernier Grand Prix). Condition non remplie : le pilote est **libre de
   partir** sans indemnité et sans l'accord de son écurie, **seulement entre la fin de cette saison et le premier Grand Prix de la suivante**
   (porteur : « on ne peut partir qu'entre la fin d'une saison et le début d'une autre, sauf un pilote sans contrat »). Signé ailleurs, il
   rejoint sa nouvelle écurie à l'intersaison. S'il ne trouve pas mieux, il reste et la clause s'éteint. Condition remplie : la clause
   s'éteint.
5. Fait et message dans la boîte de réception quand une clause se déclenche (écurie du joueur, des deux côtés).

## Attributs et lecteurs

| Attribut | Lu par |
|---|---|
| `Contrat.clauses.sortieResultats` (type, première saison) | jugement de fin de saison (règle 4) |
| `Contrat.clauses.sortieLibreJusqua` (date) | disponibilité (pas d'indemnité ni d'accord), arrivée possible en début de saison |

## Mesures (D-076)

Avant / après sur le marché de l'IA (mêmes graines) : signatures de stars, stars dans les écuries du fond, rachats. Test : refus de
négocier selon le rang, clause déclenchée sans podium, départ permis seulement dans la fenêtre.

## Réalisation et mesure (30/11)

Marché de l'IA, 6 graines × 8 saisons, avant (D-216 C seule) → après (D-219) :

| Indicateur (par saison) | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires | 6,75 | 6,44 |
| Signatures de personnel | 16,21 | 16,15 |
| Pilotes rachetés sous contrat | 0,13 | 0,17 |
| Personnel racheté sous contrat | 0,50 | 0,40 |
| Indemnités versées (M€) | 2,22 | 1,47 |
| Rachats refusés / acceptés par l'employeur | 1,63 / 1,13 | 1,50 / 1,08 |
| Contre-attaques | 1,15 | 1,13 |
| Signatures d'une star (top 5) | 1,73 | 1,54 |
| … avec une écurie 7e ou plus loin | 0,10 | **0,00** |
| … moins payée qu'avant | 0,56 | 0,52 |
| Salaire moyen signé, pilotes (M€) | 16,7 | 15,6 |

- Effet voulu : plus aucune star ne rejoint le fond de grille.
- **À surveiller** : un peu moins de signatures de pilotes (6,75 → 6,44) et un salaire moyen plus bas : les stars bougent moins.
- L'IA n'utilise pas encore la clause de sortie dans ses offres (seul le joueur la propose) : à décider (mêmes armes pour l'IA ?).
- Non mesuré : la remontée d'une petite écurie du joueur ; à vérifier en jouant.
