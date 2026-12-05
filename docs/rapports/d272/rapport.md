# D-272, point 5 : l'effet prévu compte la soufflerie et la CFD (05/12/2026)

Ce rapport est court : les mesures sont **indicatives** (D-120). La consigne du porteur (05/12) était « prise en compte de la
soufflerie ».

## Ce qui change

- **Ce que le joueur voit.** L'effet prévu d'un projet (écran de conception) compte désormais ce que la soufflerie et la CFD apportent
  à la pièce. Les formules sont les mêmes qu'en fin de conception.
  - **Le bonus des heures de vent.** Les heures sont estimées à partir de l'allocation de la semaine, partagée avec les projets aéro en
    cours, sur toute la durée du projet.
  - **Le gain des variantes CFD.** L'équipe garde la variante qui *paraît* la meilleure. En moyenne, elle dépasse l'attendu de
    σ × E[max de n tirages] × σ / √(σ² + σpréd²).
- **Pourquoi la CFD aussi.** La mesure a montré que la soufflerie seule ne corrigeait qu'environ 40 % de l'écart. Le reste venait des
  variantes CFD.
- **Le choix de l'IA change aussi.** Elle choisit ses projets avec le même calcul (`meilleurProjet` → `efficaciteAttendue`). Les mêmes
  règles s'appliquent au joueur et à l'IA.
- **Non traité : l'évolution ambitieuse.** L'écran annonce toujours l'effet d'une évolution normale. Ce sera fait avec le point 2 (fiche
  `docs/systemes/fiche-d272-developpement.md`).

## Prévu contre conçu

Mesure : 3 graines, 40 semaines, toutes écuries. On ne garde que les projets dont la pièce montée n'a pas changé pendant la
conception. Outil : `tools/diagnostic-prevu-precis.mts`.

| Projets | Version | Nombre | Écart moyen conçu − prévu (points d'efficacité) | Écart absolu moyen | Sous-estimés de plus de 0,05 |
| --- | --- | --- | --- | --- | --- |
| Aéro, normaux | 1.49 | 137 | +0,49 | 0,54 | 75 % |
| Aéro, normaux | soufflerie seule | 149 | +0,30 | 0,40 | 56 % |
| Aéro, normaux | **soufflerie + CFD** | 144 | **+0,11** | **0,34** | **37 %** |
| Aéro, ambitieux | 1.49 | 81 | +1,13 | 1,34 | 50 % |
| Aéro, ambitieux | soufflerie + CFD | 78 | +0,69 | 1,39 | 51 % |
| Châssis et suspensions, normaux | 1.49 | 129 | +0,03 | 0,17 | 38 % |
| Châssis et suspensions, normaux | soufflerie + CFD | 120 | −0,00 | 0,17 | 34 % |

**Lecture**

- **Aéro normal.** L'effet prévu n'est plus sous-estimé que de 0,11 point, contre 0,49 avant.
- **Écart restant.** Il vient des projets qui reçoivent beaucoup de CFD (4 ou 5 variantes) : leur estimation des ressources reste
  prudente.
- **Heures de soufflerie : prévision un peu trop haute.** Elle annonce environ 10 heures par projet normal, pour environ 8 reçues.
- **Aéro ambitieux.** Il reste très sous-estimé, comme attendu (voir plus haut).
- **Pièces mécaniques.** Elles étaient déjà justes et ne bougent pas.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Le tableau complet des 80 indicateurs est dans `donnees/equilibrage-comparaison.md`. Les rapports bruts sont dans
`donnees/equilibrage-avant.md` et `donnees/equilibrage-apres.md`.

| Indicateur | Avant (1.49) | Après | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 7,9 | 8,1 | 3–8 |
| Écuries victorieuses par saison | 5,7 | 5,8 | 2–5 |
| Écart 1re–dernière voiture (% du tour) | 1,45 | **1,29** | 1,5–4 |
| Plus forte progression d'une voiture dans la saison (points d'indice) | 3,12 | 2,63 | — |
| Champions pilotes différents sur 10 saisons | 7,0 | 6,1 | 3–7 |
| Champions constructeurs différents | 5,4 | 5,7 | — |
| Série de 5 titres constructeurs consécutifs ou plus | 0 % | **10 %** | 0–25 % |
| Titre encore ouvert avant la dernière manche | 31 % | **23 %** | — |
| Dominations pilotes (≥ 120 points) | 15 % | 12 % | — |
| Domination constructeurs (≥ 150 points) | 28 % | 25 % | — |
| Remontées (+3 places) | 16,5 | 17,6 | — |
| La dernière écurie marque | 86 % | 93 % | 40–90 % |
| Corrélation voiture ↔ points | 0,59 | 0,57 | — |

**Défavorable**

- L'écart entre la première et la dernière voiture se resserre encore (1,29 %). Il était déjà sous l'objectif de 1,5 à 4 %.
- Le titre est un peu moins souvent ouvert avant la dernière manche (23 % contre 31 %).
- Une série de 5 titres apparaît dans 1 partie sur 10. C'est une seule graine : non significatif sur 10 parties, mais à surveiller.
- La plus forte progression d'une voiture dans la saison baisse.

**Favorable ou neutre**

- Un peu moins de dominations.
- Plus de remontées.
- Les champions pilotes entrent dans l'objectif plus souvent (80 % des séries contre 50 %).

**Avis**

- Les écarts sont du même ordre que le bruit attendu sur 10 graines. La mesure ne montre ni gain ni dégât net.
- La correction est une correction d'estimation : elle rend vrai ce que voient le joueur et l'IA. Ce n'est pas un réglage.
- **L'écart entre voitures trop faible** est un défaut ancien, connu (D-261). Il est à traiter à la grande campagne d'équilibrage, pas
  ici.

## Ce qui n'est pas mesuré

- **Le joueur contre l'IA.** Il n'est pas mesuré ici. Le joueur voit maintenant un effet prévu plus juste pour l'aéro, sans gain
  caché.
- **Le taux de renvoi** (point 4). Il n'est pas remesuré.
