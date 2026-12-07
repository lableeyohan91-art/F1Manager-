# Fiche — Coups précoces de l'IA hors du pic du mercato (D-287)

Statut : **À RELIRE** (décidé par délégation le 07/12/2026, consigne du porteur : « valide toutes les bonnes idées d'office »).

## 1. Constat

Depuis D-193, le mercato est ouvert toute l'année. Mais hors du pic de l'été et de l'automne (semaines 26 à 48), l'IA se contente de **répondre** aux offres. Elle n'en lance aucune.

Conséquence : seul le joueur peut agir au printemps. Il peut approcher une star dès la semaine 10, sans aucune concurrence. C'est un avantage qui ne correspond pas à la vraie F1, où une grosse signature peut tomber tôt dans l'année.

## 2. Règle proposée

Hors du pic (de la semaine `semaineMin` à la semaine FENETRE.debut − 1), toutes les FENETRE.pas semaines :

- chaque écurie gérée par l'IA tente un « coup précoce » avec une probabilité `probabilite` ;
- le tirage est déterministe : `tirageLocal('marche.precoce', écurie, année, semaine)` ;
- la cible doit être un pilote **d'exception** : rang < `rangMax` dans le vivier (le classement qui sert déjà au plan de l'IA) ;
- l'écurie doit avoir une place à pourvoir pour la saison suivante (même calcul de besoins que le plan d'été) ;
- elle peut faire **au plus `offresParSaison` coup(s) précoce(s) par saison** ;
- l'offre vise la saison suivante et passe par la commande `marche.offre`, avec les mêmes règles que pour le joueur (salaire, durée, clause exigée par une star, règle de débauchage du plan d'été) ;
- le pilote répond comme à n'importe quelle offre : il compare l'écurie (force, prestige, salaire) à sa situation.

Rien n'est garanti : un pilote d'exception refuse une écurie faible. C'est voulu, c'est le « cercle » : une écurie qui gagne attire les meilleurs.

## 3. Coefficients (src/engine/balance/marche.ts, `COUPS_PRECOCES`)

| Nom | Valeur | Unité | Rôle |
|---|---|---|---|
| `semaineMin` | 10 | semaine | début des coups précoces (après la présaison) |
| `probabilite` | 0.05 | par écurie et par passage | rareté |
| `rangMax` | 5 | rang dans le vivier | seuls les 5 meilleurs |
| `offresParSaison` | 1 | offre | plafond par écurie |

Ordre de grandeur : 11 écuries × 8 passages × 5 % ≈ 4 tentatives par saison, avant les filtres (place libre, cible disponible).

## 4. Le « cercle » (D-193, second sous-point)

Il existe déjà en partie : dans `evaluerOffre` (humain/decision.ts), un pilote pèse la force de l'écurie et son prestige, et une star exige un rang minimal. Rien de nouveau n'est codé pour le cercle. On **mesure** avec `tools/diagnostic-marche.mts` la ligne « signatures d'une star avec une écurie classée 7e ou plus loin ». Si elle n'est pas proche de 0, le cercle est trop faible et ce sera un point à relire.

## 5. Ce qui ne change pas

- D-275 : aucun titulaire ne change d'écurie pendant la saison. Un coup précoce prépare toujours la saison suivante.
- Les pré-accords à deux saisons restent réservés au pic d'automne.
- Le joueur garde exactement les mêmes possibilités.

## 6. Mesure prévue

- Diagnostic du marché avant/après, mêmes graines.
- Équilibrage (comparer-equilibrage) avant/après.
- Test : sur une graine, au moins un coup précoce IA apparaît en N saisons. Toute offre IA lancée hors du pic vise un pilote du top `rangMax`.

## 7. Glossaire

« Coup précoce » : offre lancée par une écurie de l'IA hors du pic du mercato, pour un pilote d'exception.
