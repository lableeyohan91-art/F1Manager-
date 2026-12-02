# Audit d'équilibrage complet — v1.32 (02/12/2026)

Demande du porteur : « refais un audit d'équilibrage complet après tout ça ; passe la simulation long terme de nombreuses saisons ;
ce que ça donne et nos limites ». Mesures **indicatives** (D-120). Aucun réglage modifié pour cet audit.

Mesures : `equilibrage` 30 graines × 10 saisons et 10 graines × **30 saisons** ; hiérarchies 10 × 30 ; finances 12 × 10 et 6 × 30.
Comparaison avec la référence v1.22 et la v1.28 corrigée (campagne du 01/12). Tableau complet des 80 indicateurs :
`tableau-comparatif.md`.

## 1. Les principaux indicateurs

| Indicateur | v1.22 | v1.28 corr. | **v1.32 (10 s.)** | v1.32 (30 s.) | Objectif |
|---|---|---|---|---|---|
| Vainqueurs différents par saison | 7,9 | 7,7 | 8,4 | 8,7 | 3 – 8 (**dépassé**) |
| Écuries victorieuses par saison | 5,8 | 5,6 | 6,2 | 6,5 | 2 – 5 (**dépassé**) |
| Part des victoires de l'écurie dominante | 40 % | 40 % | 37 % | 37 % | 35 – 80 % (limite basse) |
| Taux d'abandon | 7 % | 7 % | 7 % | 7 % | 5 – 15 % |
| Écart 1re – dernière voiture (% du tour) | 0,93 | 1,12 | 0,98 | 0,89 | 1,5 – 4 (**non atteint**) |
| Corrélation voiture ↔ points | 0,70 | 0,72 | 0,65 | 0,60 | — |
| Victoires inattendues par saison | 1,4 | 1,5 | 1,7 | 1,8 | — |
| Champions pilotes différents / 10 saisons | 4,9 | 5,0 | 5,5 | (12,9 sur 30) | 3 – 7 |
| Champions constructeurs différents / 10 saisons | 4,5 | 4,5 | 5,1 | (8,3 sur 30) | — |
| Plus longue série de titres constructeurs | 3,1 | 3,3 | 3,0 | 4,5 (sur 30) | — |
| Écuries sans victoire / 10 saisons | 0,7 | 0,8 | **0,3** | 0 (sur 30) | — |
| Remontées / 10 saisons | 10,6 | 9,6 | **12,0** | 39,5 (sur 30) | — |
| Dernière écurie marque au moins 1 point | 93 % | 87 % | 95 % | 95 % | 40 – 90 % (**dépassé**) |
| Dominations (≥ 120 pts) | 10 % | 11 % | 7 % | 8 % | — |
| Titre ouvert avant la dernière manche | 32 % | 38 % | 40 % | 37 % | — |

## 2. Le long terme (10 parties × 30 saisons)

| Écurie | Place saisons 1–10 | 11–20 | 21–30 | Titres constructeurs (sur 300) |
|---|---|---|---|---|
| Ferrari | 4,3 | 6,2 | 4,2 | 44 |
| Red Bull | 5,1 | 4,8 | 6,9 | 40 |
| McLaren | 4,9 | 7,0 | 5,8 | 37 |
| Audy | 6,3 | 5,0 | 6,4 | 29 |
| Racing Bulls | 7,2 | 6,6 | 5,2 | 29 |
| Williams | 4,9 | 5,5 | 5,6 | 28 |
| Aston | 7,1 | 4,6 | 4,8 | 26 |
| Mercedes | 4,5 | 6,0 | 7,9 | 26 |
| Alpine | 6,5 | 5,2 | 5,8 | 23 |
| Cadillac | 7,3 | 7,2 | 5,5 | 16 |
| **Haas** | **7,8** | **7,8** | **7,8** | **2** |

- Le jeu **tient sur 30 saisons** : aucune dérive, aucune dynastie sans fin (la plus longue série va de 2 à 8 titres selon la partie),
  la grille se resserre un peu avec le temps (écart d'indice 2,98 → 2,82 → 2,51 par décennie).
- **Réformes** (53 sur 290 transitions) : 19 % des écuries du top 3 reculent de 3 places ou plus ; 17 % des écuries du bas en gagnent 3
  ou plus. Les ères rebattent les cartes.
- **Finances** : pas de faillite ni de dette durable ; dépassements du plafond quasi nuls (1 saison sur 120 à 180) ; Haas reste la
  plus pauvre mais finit positive (89 M€ à 10 saisons, 152 M€ à 30).
- **Vitesse** : ≈ 6,5 s par saison simulée (ordinateur chargé), ≈ 7,8 s sur une longue partie ; la sauvegarde de 10 saisons pèse
  ≈ 5,7 Mo.

## 3. Lecture franche : ce qui va, ce qui ne va pas

**Ce qui va**
- La hiérarchie bouge vraiment (12 remontées par 10 saisons, toutes les écuries gagnent des courses), les ères changent la donne,
  le jeu ne s'emballe pas sur 30 saisons, l'économie est stable.
- Les petites écuries remontent sur la durée (Aston, Racing Bulls, Cadillac gagnent 2 places entre la 1re et la 3e décennie).

**Les limites (objectifs dépassés ou non atteints)**
1. **Trop d'égalité en course.** Le jeu a dérivé vers l'excès inverse : 6,2 écuries gagnent au moins une course par saison (objectif
   2 à 5 ; en vraie F1, 3 ou 4), la meilleure voiture compte moins (corrélation 0,60 sur 30 saisons), 13 champions pilotes différents
   en 30 saisons. Les réglages d'aujourd'hui (soufflerie, rattrapage) ont accentué la tendance. Risque : un titre perd de sa valeur,
   une bonne gestion se voit moins.
2. **L'écart de vitesse entre voitures reste trop faible** (0,9 à 1 % du tour, objectif 1,5 à 4 %) depuis le début : les voitures sont
   trop proches ; c'est l'aléa de course qui décide (victoires inattendues 1,7 par saison).
3. **Haas ne progresse jamais** (7,8e en moyenne sur 30 saisons, 2 titres sur 300) : écurie cliente, budget le plus faible, aucun
   levier ne la sort de là.
4. **L'argent dort** : les trésoreries montent (jusqu'à 300 – 350 M€) faute de pouvoir dépenser sous le plafond. Le moteur maison
   (fiche à valider) et des dépenses hors plafond lui donneraient un usage.
5. **Mercedes s'effondre en 3e décennie** (7,9e) : effet probable de l'abandon de la recherche par les grandes écuries (voir rapport
   du 01/12) ; à surveiller.

## 4. Pistes (aucune appliquée sans le porteur)

1. **Redonner du poids à la voiture** : élargir l'écart de performance vers l'objectif (1,5 % au moins), par exemple en réduisant
   l'aléa de course ou en amplifiant l'écart d'indice en temps au tour ; à mesurer, car cela réduit aussi les surprises.
2. **Haas** : levier propre aux écuries clientes pauvres (fiche « piège de la pauvreté » : investisseur, pilote payant).
3. **Usage de l'argent** : moteur maison (fiche écrite), installations hors plafond.
4. **Recherche des grandes écuries** : vérifier le choix de l'IA (elles n'en font presque plus).
