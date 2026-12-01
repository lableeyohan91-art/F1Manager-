# Technique en trois métiers, étape A + B : concevoir, puis fabriquer (D-237) — rapport court (D-120)

Version 1.23, 01/12/2026. Mesure **indicative** (D-120) : 4 graines × 3 saisons, mêmes graines avant et après, outil
`tools/banc-technique.mts`. Référence conservée : `reference-avant.md` (v1.22) ; mesure : `mesure-apres.md` (v1.23).

## Ce qui a changé
- La conception donne une **version** rangée à l'atelier (estimée par le responsable), sans la monter ; l'équipe du pôle est libérée.
- La **fabrication** est une commande à part : version, quantité (1 à 4 : voiture 1, voiture 2, rechanges), approche (normale,
  accélérée, urgente : délai × 1 / 0,6 / 0,35, coût × 1 / 1,25 / 1,5, risque de rebut 3 / 10 / 22 % plus la fatigue de l'atelier).
  Les exemplaires sortent l'un après l'autre : la **voiture 2 peut porter une autre version que la voiture 1**, et la course en tient compte.
- L'IA (et le directeur technique délégué) fabrique deux exemplaires en approche normale toute version qui apporte un gain estimé.
- Format de sauvegarde 48 (table des fabrications) ; les projets déjà en fabrication dans une ancienne partie se terminent comme avant.

## Résultats (toutes les écuries, aucun indicateur retiré)

| Écurie | Versions montées / saison (avant → après) | Efficacité moyenne des pièces | Rang constructeurs |
|---|---|---|---|
| Alpine | 11,2 → 14,5 | 10,52 → 10,94 | 6,6 → 6,3 |
| Aston Martin | 7,6 → 9,5 | 10,12 → 10,46 | 9,1 → 8,7 |
| Audi | 9,7 → 11,5 | 10,43 → 10,76 | 9,4 → 9,6 |
| Cadillac | 11,8 → 14,1 | 9,70 → 9,91 | 9,5 → 10,0 |
| Ferrari | 7,5 → 9,7 | 13,20 → 13,39 | 3,2 → 3,0 |
| Haas | 6,8 → 10,4 | 10,36 → 10,85 | 7,8 → 7,5 |
| McLaren | 6,6 → 8,8 | 12,58 → 12,72 | 2,2 → 2,1 |
| Mercedes | 6,4 → 8,1 | 12,83 → 12,90 | 2,1 → 2,3 |
| Racing Bulls | 8,8 → 10,4 | 10,92 → 11,14 | 8,4 → 8,4 |
| Red Bull | 8,2 → 10,0 | 13,09 → 13,33 | 2,6 → 2,7 |
| Williams | 10,6 → 13,2 | 11,15 → 11,40 | 5,2 → 5,5 |

Écart d'indice entre la meilleure et la moins bonne voiture (fin de saison) : 3,94 → 3,83.

## Lecture
- **Défavorable / à surveiller** : le développement va **plus vite pour tout le monde** (+20 à +50 % de versions montées, +0,2 à
  +0,4 point d'efficacité). Cause : un projet ne paie plus que sa conception (avant : conception + 3 exemplaires d'office), et une version
  jugée moins bonne n'est plus fabriquée, donc l'argent économisé finance d'autres projets. Sans recalibrage (D-095), à reprendre
  dans la grande campagne d'équilibrage.
- La hiérarchie bouge peu (rangs à ±0,5 près, dans le bruit de 4 graines) ; l'écart entre la meilleure et la moins bonne voiture
  baisse un peu (3,94 → 3,83).
- **Non mesuré** : l'usage des approches accélérée et urgente (l'IA ne prend que la normale), les rebuts, les pièces de rechange (elles
  ne servent pas encore : pas de casse de pièce en course). Ce sont les prochains points de l'étape.
