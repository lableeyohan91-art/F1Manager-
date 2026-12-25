# Audit final : santé des parties longues (version 1.99.28)

Date : 25/12/2026. Mesure seulement, aucun code du jeu modifié. **Code mesuré : commit a0a3460 (copie figée au début de l'audit).** Les corrections enregistrées pendant l'audit (fda5395, 4d96770 : qualifications, consignes, textes, réserve des casses) ne sont **pas** mesurées ; le bloc des retours de retraite n'y a pas changé. Mesures **indicatives** (D-120). Aucune référence d'une version antérieure n'a été rejouée : ce rapport ne dit pas si un indicateur a progressé ou reculé (ce n'est pas une comparaison D-076).

## Titres consécutifs (priorité : éviter les dynasties)

Plus longue série de titres d'affilée dans chaque partie de 12 saisons (12 parties par ligne) :

| | Pilotes : séries (moyenne) | Parties avec 4 ou plus | Champions différents sur 12 saisons | Constructeurs : séries (moyenne) | Parties avec 4 ou plus | Écuries championnes différentes |
| --- | --- | --- | --- | --- | --- | --- |
| Sans joueur | 3,25 (max 5) | 4 / 12 | 5,8 | 3,00 (max 5) | 4 / 12 | 6,0 |
| Joueur délégué | 3,00 (max 5) | 2 / 12 | 6,3 | 3,00 (max 4) | 4 / 12 | 5,5 |

- Saisons 1 à 6 contre 7 à 12, champions pilotes différents : 3,92 puis 3,08 sans joueur ; 4,00 puis 3,58 avec délégué. Léger resserrement, peut-être dû au hasard (12 parties).
- Sur 3 parties de 30 saisons : plus longue série pilotes 3 à 5, constructeurs 3 à 5 ; 14 à 17 champions différents, 8 à 10 écuries championnes. Pas de dérive visible, mais 3 parties seulement.
- L'écart entre « sans joueur » et « délégué » (2 parties contre 4 sur 12 à 4 titres pilotes) peut être du hasard.

## Ce qui a été simulé

- 24 parties de 12 saisons : graines 1 à 12, sans joueur et avec joueur délégant tout (écuries Haass, Mercédes, Aston Martyn, Williams, à tour de rôle). 288 saisons, 5 816 Grands Prix.
- 3 parties de 30 saisons : graines 1 et 7 sans joueur, graine 2 avec délégué.
- Contrôles : cohérence du moteur à mi-saison et en fin de saison ; nombres non finis dans tout l'état ; 2 voitures par écurie à chaque Grand Prix, pilote ou position en double ; saisons terminées ; homonymes ; bornes des compétences, états, installations, départements ; lignes comptables négatives ; rendez-vous oubliés ; saisons juniors ; sauvegarde relue tous les 6 ans puis 20 semaines comparées à l'original.
- Non couvert : joueur actif (écrans, décisions à la main), mémoire et temps sur téléphone.

## Anomalies, par gravité

**Aucune anomalie bloquante ou grave.** Aucun plantage, aucune valeur non finie, aucune saison inachevée, aucune écurie disparue ou incomplète, aucun contrat double, aucun vivier vide durablement, aucune divergence après rechargement, aucune écurie placée en administration.

### Moyenne

**1. Retraites et retours en boucle chez les vieux pilotes** (vérifié).
- Graine 8 sans joueur : Lewis Hammilton se retire fin 2028, revient fin 2030, reste sans volant, se retire fin 2031, revient fin 2033 à 48 ans. Il a 49 ans en 2034, libre. Graine 10 : Fernando Alonzo revient à 48 ans fin 2029.
- Le contrôle de cohérence du jeu le signale (« âge peu plausible, 49 ans ») dans 4 parties sur 24 : graines 8 et 10, avec et sans joueur (2030 et 2034).
- Aucun de ces revenants n'a signé dans les parties mesurées.
- Cause : `src/engine/systems/carriere/index.ts`, `bilanCarrieres` (bloc « Retours », D-072) : retour possible si retraite de 2 ans au plus, ambition ≥ 14, niveau ≥ 14, 15 % par an. Aucun âge maximal (`RETOUR`, `src/engine/balance/carriere.ts:137`), et aucune limite au nombre de retours.
- Effet : annonces répétées dans le fil et la chronique, vivier libre encombré. Proposition : âge maximal de retour, ou un seul retour par carrière (à décider par le porteur).

### Faible

**2. La sauvegarde grossit sans plafond net** (vérifié sur 30 saisons).
- 3,2 Mo à la saison 1, 7,2 Mo à la saison 12, 9,9 Mo à la saison 30 (compressé : 0,35 / 0,75 / 1,0 Mo). Après la saison 18, environ +0,13 Mo brut par saison.
- Ce qui grandit entre la saison 12 et la 30 (graine 1) : Grands Prix passés 1,0 → 2,2 Mo (jamais effacés : 20 par saison, 600 à la saison 30), relations 1,9 → 2,3 Mo (9 700 → 11 500, ralentit nettement), archives des retraités 0,04 → 0,17, saisons juniors 0,19 → 0,33, finances, classements et articles d'archive (environ +0,1 à 0,15 chacun).
- Aucune purge trouvée pour les Grands Prix (`src/engine/systems/saison/index.ts`). La Chronique (48 → 347 entrées) est conservée par conception.
- `docs/systemes/memoire.md` borne les souvenirs (respecté : environ 550 au total) mais ne borne ni les relations ni les Grands Prix.
- Pas un problème à 30 saisons ; à surveiller sur téléphone.

**3. Le temps de calcul double puis se stabilise** (vérifié, un seul processus, graine 1).
- Saisons 1, 6, 12, 18, 24, 30 : 8,2 / 11,3 / 13,9 / 15,5 / 14,0 / 17,2 s. Pas de croissance continue nette après la saison 12.
- Le plus coûteux : `monoplaces.conception` (2,8 s → 5 à 7 s), puis `marche.transferts` (1,2 → 3 s).
- Semaines les plus longues à la saison 12 : semaine 50, 1,0 s (dont `humain.finsDeContrat` 0,8 s) ; semaine 26, 0,8 s (`marche.transferts`). Sur téléphone ce sera plus lent, non mesuré. Avec 3 processus en parallèle, pointes jusqu'à 3,4 s.
- Lecture de la sauvegarde : 20 à 160 ms sur ce serveur.

**4. Pilotes de réserve payés comme des titulaires** (montants vérifiés, cause supposée).
- Maximum par saison jusqu'à 28,8 M€ (31,7 sur 30 saisons), alors que certains titulaires gagnent 0,2 M€.
- Graine 8 : Okon réserve à 14,2 M€ (2028), Gasli à 17,2 M€ (2030), Saintz à 15,8 M€ (2031), contrats signés directement comme réservistes.
- Piste (supposée) : prétention salariale calculée sur le niveau sans tenir compte du poste de réserve (`src/engine/systems/marche/index.ts`, `POSTES_MARCHE`, ligne 50 ; formule non inspectée).

**5. Petits dépassements de plafond** (vérifié).
- 23 cas sur 3 168 bilans d'écurie (12 saisons), 3 M€ au plus ; 26 sur 990 (30 saisons), 3,9 M€ au plus. Une amende est appliquée. Comportement peut-être voulu (casses en fin d'année) : cause non vérifiée.

### Pour information

- **Joueur délégué renvoyé** : 3 parties sur 12 (Mercédes graines 2 et 10, en 2031 et fin 2033 ; Aston Martyn graine 11, en 2034), et la partie longue graine 2. Il reste sans poste jusqu'à la fin ; le monde continue normalement. Échantillon trop petit pour juger.
- **Trésoreries qui dorment** (déjà connu) : jusqu'à 711 M€ à la saison 12, environ 800 sur 30 saisons. Elles ne s'emballent pas sans borne (dividendes), mais l'écart avec les écuries pauvres est grand.
- **Âge moyen des titulaires** : 27,7 → environ 28,4 à la saison 12 ; entre 26,5 et 30 sur les parties longues, donc cyclique, sans dérive.
- **Installations** : niveau moyen 6,6 → 7,2 à 7,5 en 30 saisons (maximum 10) : lente montée générale.
- **Ingénieurs libres** : environ 50 → 35 en 30 saisons. Vivier non vide, à surveiller.
- **Offres de l'IA refusées** par les règles (personne déjà signée, indemnité trop basse, pilote qui ne parle qu'aux premières écuries) : fréquentes mais normales ; aucun blocage constaté.
- **Règlements et moteurs** : continuent d'évoluer jusqu'à la saison 30 (générations 2038/39, 2044-2047, 2051-2056), aucun blocage.

## Indicateurs par saison

### Sans joueur (12 graines, moyennes par saison)

| Saison | Temps (s, 3 processus) | Sauvegarde (Mo brut / compressé) | Événements au journal | Relations | Personnes | Trésorerie min / médiane / max (M€) | Écuries endettées (sur 132) | Dette max | En tension ou crise | Dépassements de plafond | Salaire max titulaire / réserve | Âge moyen / max des titulaires | Écuries victorieuses |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 13.0 | 3.20 / 0.35 | 3100 | 2579 | 430 | 14 / 95 / 306 | 4 | 28 | 0 | 0 | 55 / 22.8 | 27.7 / 43 | 4.1 |
| 2028 | 11.6 | 3.91 / 0.43 | 3104 | 3619 | 458 | 14 / 103 / 297 | 21 | 39 | 0 | 1 | 70.8 / 22.8 | 27.1 / 44 | 4.8 |
| 2029 | 12.9 | 4.37 / 0.47 | 3169 | 4431 | 489 | 10 / 119 / 310 | 19 | 68 | 1 | 0 | 70.8 / 22.4 | 26.8 / 45 | 5.0 |
| 2030 | 14.9 | 4.87 / 0.53 | 3421 | 5189 | 525 | 23 / 132 / 319 | 17 | 63 | 0 | 1 | 83 / 22 | 27.0 / 37 | 6.2 |
| 2031 | 14.4 | 5.31 / 0.57 | 3473 | 6209 | 562 | 22 / 153 / 354 | 17 | 59 | 0 | 0 | 83 / 23.4 | 27.0 / 36 | 6.6 |
| 2032 | 15.0 | 5.72 / 0.61 | 3713 | 6849 | 592 | 38 / 161 / 419 | 13 | 66 | 0 | 0 | 79.4 / 25.7 | 27.2 / 37 | 6.2 |
| 2033 | 15.9 | 6.07 / 0.64 | 3850 | 7329 | 611 | 24 / 153 / 495 | 10 | 66 | 0 | 2 | 73.1 / 25.7 | 27.7 / 38 | 6.3 |
| 2034 | 16.4 | 6.32 / 0.67 | 3788 | 8004 | 615 | 11 / 156 / 538 | 10 | 57 | 1 | 2 | 72.2 / 23.1 | 28.0 / 38 | 6.7 |
| 2035 | 16.6 | 6.47 / 0.68 | 3702 | 8281 | 614 | 11 / 156 / 597 | 14 | 48 | 2 | 0 | 72.2 / 23.1 | 28.2 / 39 | 6.3 |
| 2036 | 18.3 | 6.69 / 0.71 | 3768 | 8544 | 613 | 12 / 158 / 586 | 13 | 65 | 1 | 0 | 56.9 / 19.9 | 28.0 / 40 | 6.2 |
| 2037 | 18.0 | 6.92 / 0.73 | 3780 | 8962 | 614 | 16 / 162 / 553 | 14 | 64 | 2 | 2 | 60 / 22.3 | 28.2 / 41 | 6.1 |
| 2038 | 17.2 | 7.16 / 0.75 | 3896 | 9291 | 615 | 14 / 155 / 711 | 14 | 67 | 2 | 2 | 60 / 28.8 | 28.1 / 40 | 6.8 |

### Joueur qui délègue tout (12 graines, moyennes par saison)

| Saison | Temps (s, 3 processus) | Sauvegarde (Mo brut / compressé) | Événements au journal | Relations | Personnes | Trésorerie min / médiane / max (M€) | Écuries endettées (sur 132) | Dette max | En tension ou crise | Dépassements de plafond | Salaire max titulaire / réserve | Âge moyen / max des titulaires | Écuries victorieuses |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2027 | 11.3 | 3.21 / 0.35 | 3126 | 2582 | 430 | 15 / 97 / 306 | 5 | 28 | 0 | 0 | 55 / 22.8 | 27.6 / 43 | 4.2 |
| 2028 | 11.0 | 3.92 / 0.43 | 3107 | 3617 | 458 | 16 / 103 / 295 | 19 | 40 | 0 | 1 | 70.8 / 22.8 | 27.0 / 44 | 4.8 |
| 2029 | 11.8 | 4.40 / 0.48 | 3229 | 4430 | 488 | 11 / 120 / 298 | 20 | 68 | 1 | 0 | 70.8 / 22.9 | 26.8 / 45 | 5.5 |
| 2030 | 13.4 | 4.90 / 0.53 | 3483 | 5189 | 525 | 19 / 141 / 329 | 18 | 64 | 0 | 1 | 77.9 / 22.9 | 26.9 / 37 | 6.3 |
| 2031 | 15.3 | 5.34 / 0.57 | 3542 | 6211 | 563 | 17 / 151 / 349 | 17 | 66 | 0 | 0 | 76 / 25.3 | 27.2 / 38 | 6.8 |
| 2032 | 15.2 | 5.77 / 0.62 | 3790 | 6890 | 593 | 22 / 152 / 399 | 12 | 57 | 0 | 0 | 79.3 / 25.3 | 27.4 / 37 | 6.8 |
| 2033 | 17.4 | 6.12 / 0.65 | 3916 | 7393 | 612 | 13 / 158 / 441 | 11 | 57 | 1 | 0 | 79.3 / 24.3 | 27.6 / 38 | 6.8 |
| 2034 | 17.0 | 6.38 / 0.68 | 3872 | 8067 | 615 | 12 / 162 / 455 | 14 | 61 | 1 | 3 | 57.2 / 25.6 | 28.0 / 38 | 6.5 |
| 2035 | 18.3 | 6.58 / 0.70 | 3855 | 8380 | 615 | 8 / 164 / 585 | 14 | 78 | 3 | 0 | 56 / 25.6 | 28.4 / 39 | 6.3 |
| 2036 | 19.1 | 6.80 / 0.72 | 3919 | 8652 | 613 | 17 / 150 / 617 | 12 | 78 | 0 | 2 | 47.9 / 19.7 | 28.2 / 40 | 6.7 |
| 2037 | 18.1 | 6.99 / 0.73 | 3854 | 9099 | 616 | 25 / 160 / 505 | 15 | 79 | 0 | 3 | 75.3 / 19.1 | 28.4 / 41 | 6.4 |
| 2038 | 17.8 | 7.23 / 0.76 | 3955 | 9416 | 617 | 11 / 171 / 610 | 17 | 87 | 2 | 3 | 75.3 / 18.7 | 28.7 / 42 | 7.6 |

## Reproduire

Sonde : `docs/rapports/audit-final-2026-12-25/sonde.mts` (`npx tsx sonde.mts <racine> <IA|DELEGUE> <graine> <saisons> <sortie> [écurie]`), lanceur `lancer-sonde.sh`. Résultats bruts (non versionnés) : `/tmp/claude-0/s/001481905409/scratchpad/audit-sante/out` et `long`.
