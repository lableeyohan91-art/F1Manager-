# D-262, étape 1 : course jouée ou simulée (03/12/2026)

Rapport court (D-120, mesures **indicatives**). Outil : `tools/joueur-contre-ia.mts`, 10 graines × 3 saisons, variante DELEGUE (le joueur
délègue tout et simule ses courses). Comparaison dans les mêmes conditions (mêmes graines) :
- **IA** : l'écurie est menée par l'IA (pas de joueur) ;
- **Simulée, stratège automatique** : ancien comportement (paramètre `course.planSimpleJoueur=0`) ;
- **Simulée, plan simple** : nouveau comportement (D-262) : la stratégie prévue se déroule sans réaction en course.

| Écurie | IA | Simulée, stratège auto | **Simulée, plan simple** | Écart plan simple / IA | Place moyenne (IA → plan simple) |
|---|---|---|---|---|---|
| Mercedes | 379 pts/saison | 396 | **363** | −4 % | 6,21 → 6,40 |
| Alpine | 122 | 126 | **107** | −12 % | 11,23 → 11,84 |
| Haas | 46 | 50 | **37** | −20 % | 13,85 → 14,34 |
| Audy | 46 | 54 | **31** | −33 % | 14,32 → 15,08 |

Abandons identiques (le plan simple ne change pas la fiabilité).

## Lecture

- Le plan simple fait **moins bien que l'IA à chaque fois**, ce qui est voulu (« souvent un peu moins bien »), de 0,2 à 0,8 place par course.
- En points, la perte est forte pour les écuries du milieu et du bas de grille (Audy −33 %) : une demi-place de moins vers la 10e place, c'est
  souvent un point de moins. Pour une écurie de tête, l'écart est faible (−4 %).
- **À surveiller** : si la perte des petites écuries paraît trop punitive, l'adoucir sans tricher en laissant le plan simple réagir à la pluie
  avec un délai moyen (aujourd'hui : le plus tard possible).
- Non mesuré : le joueur qui **joue** (mode manuel) ; il faut un profil de « joueur attentif » en manuel pour le banc (étape suivante).
