# Trop d'égalité : d'où viennent les victoires en trop ? (diagnostic, 18/12/2026)

Point ouvert D-335. Diagnostic seulement (méthode D-095) : **rien n'est changé dans le jeu**. Mesures **indicatives** (D-120).

## Conditions

- Version 1.99.14 (commit `b4bbc0b`), monde tout IA, **16 graines × 12 saisons** (192 saisons, 3 840 Grands Prix par variante).
- Mêmes graines pour toutes les variantes. Chaque variante coupe une seule cause par un réglage de laboratoire existant ; aucune ligne de code du jeu n'est modifiée.
- Outil : `tools/etude-egalite.mts`. Résultats bruts et script d'analyse conservés hors dépôt (bloc-notes de la session) ; tableau complet ci-dessous.
- Cible D-081 : **4 à 6 écuries victorieuses par saison**.

## Résultat principal

| Variante (une cause coupée) | Écuries victorieuses / saison | Écart à la réf. (± marge 95 %) | Saisons > 6 | Saisons dans la cible 4–6 | Victoires du champion | Victoires de la meilleure voiture du GP | Victoires d'une voiture classée 3e ou pire |
|---|---|---|---|---|---|---|---|
| **Référence 1.99.14** | **6,20** | — | **42 %** | **57 %** | 7,3 | 31 % | 48 % |
| Sans aléa de course | 5,74 | −0,46 ± 0,23 | 30 % | 68 % | 7,7 | 34 % | 45 % |
| Sans incidents | 6,06 | −0,15 ± 0,23 | 39 % | 59 % | 7,3 | 33 % | 47 % |
| Sans pannes ni abandons | 6,02 | −0,18 ± 0,22 | 36 % | 62 % | 7,3 | 33 % | 45 % |
| Sans erreurs de pilotage | 6,07 | −0,13 ± 0,23 | 40 % | 59 % | 7,2 | 32 % | 47 % |
| Sans anti-domination (D-190) | 6,20 | −0,01 ± 0,14 | 43 % | 56 % | 7,2 | 31 % | 49 % |
| Sans malus du dominant (D-183) | 6,30 | +0,10 ± 0,14 | 45 % | 54 % | 7,2 | 31 % | 49 % |
| Sans compréhension (D-261) | 6,27 | +0,07 ± 0,24 | 42 % | 57 % | 6,8 | 30 % | 51 % |
| Poids du pilote × 2 (0,15 → 0,30) | 5,67 | −0,53 ± 0,21 | 29 % | 68 % | 7,6 | 26 % | 54 % |
| **Tout le hasard de course coupé** (aléa, incidents, pannes, abandons, erreurs) | **5,44** | −0,77 ± 0,23 | 25 % | 65 % | 8,1 | 36 % | 41 % |

Autres indicateurs suivis (même ordre) — retard moyen de la voiture gagnante sur la meilleure voiture du circuit (% du tour) : 0,18 / 0,16 / 0,17 / 0,16 / 0,17 / 0,18 / 0,18 / 0,17 / 0,22 / 0,14 ; écart de la voiture la plus lente (% du tour) : 1,21 / 1,21 / 1,22 / 1,20 / 1,19 / 1,17 / 1,17 / 1,13 / 1,15 / 1,21 ; vainqueur parti de la pole : 51 / 49 / 55 / 58 / 50 / 50 / 50 / 51 / 55 / 56 %.

Une différence de moins de 0,2 écurie n'est pas significative avec ce nombre de graines.

## Ce que ça montre

1. **Les mécanismes anti-domination ne sont pas en cause.** Couper l'anti-domination (D-190), le malus du dominant (D-183) ou la compréhension (D-261) ne change rien. Il n'y a donc aucune raison de rouvrir ces décisions.
2. **Les événements de course n'expliquent qu'une petite part.** Les voitures classées 3e ou pire gagnent 48 % des Grands Prix. Ces victoires ont lieu avec voiture de sécurité dans 64 % des cas, une proportion égale à celle de l'ensemble des courses (63 %). Elles ont lieu sous la pluie dans 12 % des cas (11 % pour l'ensemble). Un abandon d'une des deux meilleures voitures accompagne 31 % de ces victoires (27 % pour l'ensemble). Couper incidents, pannes ou erreurs fait gagner au plus 0,2 écurie chacun.
3. **Le hasard de course compte, sans tout expliquer.** Couper tout le hasard de course retire 0,8 écurie (6,2 → 5,4) : la moyenne entre dans la cible, mais 25 % des saisons restent au-dessus de 6. Le seul aléa de course (0,30) pèse le plus lourd : −0,5 écurie.
4. **La vraie cause est le resserrement du plateau au fil des saisons.**

   | Année de partie | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
   |---|---|---|---|---|---|---|---|---|---|---|---|---|
   | Écuries victorieuses | 4,2 | 5,0 | 5,4 | 5,9 | 7,7 | 5,9 | 6,8 | 6,6 | 6,8 | 6,6 | 6,9 | 6,6 |
   | Écart de la voiture la plus lente (% du tour) | 1,70 | 1,43 | 1,17 | 1,07 | 1,12 | 1,29 | 1,20 | 1,10 | 1,07 | 1,22 | 1,10 | 1,02 |

   La première saison est dans la cible. Puis le plateau se resserre en trois ou quatre saisons et ne se desserre plus. Les saisons les plus serrées (écart 0,8 %) donnent 7,2 écuries victorieuses, les plus étirées (1,75 %) 5,3. **À partir de la 3e saison, l'écart première–dernière voiture (≈ 1,1 %) est sous la cible de l'outil d'équilibrage (1,5 à 4 %) : objectif non atteint.** C'est la même conclusion que D-293 (proximité des voitures) et que l'étude de la grille serrée (D-327).
5. **Donner plus de poids au pilote resserre aussi le compte des vainqueurs (−0,5).** Mais il le fait autrement : la meilleure voiture gagne moins (26 %), les bons pilotes dans des voitures moyennes gagnent plus. C'est une piste de jeu (le marché des pilotes compte davantage), pas un simple réglage.

## Indicateurs défavorables et limites

- Couper le hasard ou doubler le pilote fait monter les **saisons où le champion gagne 10 Grands Prix ou plus** (34 sur 192 en référence, 53 sans hasard, 56 avec le pilote × 2). Ce n'est pas la définition D-081 des dominations (écart ≥ 120 points), que l'outil ne relève pas encore : à mesurer avant toute décision.
- Champions constructeurs différents sur 12 saisons : 6,3 (réf.), 6,6 (sans hasard), 6,3 (pilote × 2) — pas de dynastie créée.
- Non relevés ici : prétendants au titre, titres ouverts au dernier Grand Prix, dernière écurie qui marque. Ils le seront dans la mesure des options.
- 16 graines : mesure indicative. Le monde est tout IA (pas de joueur).

## Pistes pour la suite (aucune n'est décidée)

| Piste | Effet mesuré | Décision touchée |
|---|---|---|
| A. Baisser l'aléa de course (0,30 → valeur à mesurer) | −0,5 écurie au maximum | **D-074** (réglage C2, validé mais déclaré provisoire, réévaluation prévue) ; conforme à D-081 « aléa non principal » |
| B. Plus de poids au pilote (0,15 → valeur à mesurer) | −0,5 écurie au maximum | **D-074** (même réglage) |
| C. Freiner le resserrement du plateau (la cause principale) | à concevoir puis mesurer | Risque de recouper **D-328, abandonnée** (« que les moyens comptent à long terme ») : je ne propose rien sur ce point sans ton accord |
| Non retenues : anti-domination, malus du dominant, compréhension, incidents, pannes, erreurs | ≈ 0 | — |

A et B ne retirent chacun qu'environ une demi-écurie et ne traitent pas la cause principale. Ensemble, ils pourraient suffire à revenir dans la cible, avec un risque de saisons plus écrasantes à vérifier.
