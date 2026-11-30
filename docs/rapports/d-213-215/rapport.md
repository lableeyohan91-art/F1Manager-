# Rapport — trains de pneus et stratégies (D-213), consignes d'équipe de l'IA (D-208), carrière du manager (D-215)

> Mesures **indicatives** (D-120). Rapports complets conservés à côté de ce fichier (`d213-sans-trains.md`, `d213-avec-trains.md`,
> `consignes-sans.md`, `consignes-avec.md`, `conseil.md`). Tous les indicateurs suivis sont dans les fichiers complets ; le tableau ci-dessous
> reprend les principaux, favorables et défavorables.

## 1. Trains de pneus comptés (D-213) — 20 graines × 30 saisons, mêmes graines, `course.trains` 0 puis 1

| Indicateur | Sans trains | Avec trains | Objectif |
|---|---|---|---|
| Vainqueurs différents par saison | 8,4 | 8,6 | 3 – 8 (**hors objectif**) |
| Écuries victorieuses par saison | 6,5 | 6,5 | 2 – 5 (**hors objectif**) |
| Part des victoires de l'écurie dominante | 38 % | 37 % | 35 – 80 % |
| Écart 1re–dernière voiture (% du tour) | 0,73 | 0,72 | 1,5 – 4 (**hors objectif**) |
| Écart de points entre les deux premiers | 55 | 51 | — |
| Changements de leader | 3,6 | 3,8 | — |
| Champions pilotes différents sur 30 saisons | 12,8 | 13,2 | 3 – 7 (**hors objectif**) |
| Titre encore ouvert avant la dernière manche | 33 % | 39 % | — |
| Séries de 5 titres constructeurs ou plus | 25 % | 35 % | — |
| Taux d'abandon | 6 % | 7 % | 5 – 15 % |

Lecture : les trains changent la course de l'intérieur (4,7 à 4,9 stratégies différentes par course, cible 3 à 5 atteinte) sans dérégler la
saison. **Défavorable** : un peu plus de séries de titres (25 → 35 %, effectif de 20 séries : à confirmer). Les quatre indicateurs hors
objectif l'étaient déjà avant ; ils relèvent de la grande campagne d'équilibrage (D-095), sans recalibrage ici.

## 2. Consignes d'équipe de l'IA (D-208) — 20 graines × 30 saisons, `course.consignesIA` 0 puis 1

| Indicateur | Sans consignes | Avec consignes |
|---|---|---|
| Vainqueurs différents par saison | 8,8 | 8,1 |
| Écuries victorieuses par saison | 6,5 | 6,1 |
| Part des victoires de l'écurie dominante | 37 % | 40 % |
| Écart 1re–dernière voiture (% du tour) | 0,71 | 0,76 |
| Écart de points entre les deux premiers | 52 | 55 |
| Doublés par saison | 1,3 | 1,6 |
| Champions pilotes différents sur 30 saisons | 12,9 | 13,2 |
| Champion et vice-champion coéquipiers | 11 % | 9 % |
| Lutte pour le titre jusqu'à la dernière manche (écuries différentes) | 28 % | 33 % |
| Séries de 5 titres constructeurs ou plus | 30 % | 40 % |
| Pilotes : changements de position par saison | 10,1 | 9,2 |

Lecture : les consignes concentrent un peu les victoires (moins de vainqueurs différents : **favorable**, car l'objectif est 3 à 8) et
rendent les luttes entre écuries plus fréquentes jusqu'au bout. **Défavorable** : un peu moins de mouvements au classement pilotes, et plus
de séries de titres (30 → 40 %, effectif faible).

## 3. Carrière du manager et conseil (D-215) — 6 graines × 10 saisons, IA seule

| Indicateur (par saison, 11 écuries) | Valeur |
|---|---|
| Avertissements du conseil | 0,47 |
| Avertissements levés (objectif tenu) | **0,02** |
| Renvois de team principal | 0,47 |
| Dividendes pris sur l'argent dormant | 0,82 |
| Reculs de voiture expliqués | 0,17 |

Renvois selon le classement de l'écurie : 20 classées 9e ou plus loin, 8 classées 5e à 8e, aucun dans le top 4.

- **Règle respectée** : aucun renvoi sans avertissement la saison précédente (vérifié en direct sur 3 parties). L'outil comptait 12 renvois
  « sans avertissement » : faux signal, l'événement de l'avertissement est effacé ensuite par l'archivage des vieux faits (volume borné).
- **Défavorable — à décider** : un avertissement est presque toujours suivi d'un renvoi (0,02 levé pour 0,47 donné). Cause : l'objectif
  fixé peut demander un saut énorme. Exemple mesuré : une écurie riche (moyens au 1er rang) finit 10e ; objectif : 3e la saison suivante.
  L'avertissement devient un renvoi différé d'un an, pas une vraie seconde chance. Piste (non appliquée, D-095) : borner l'objectif à
  quelques places de progression (par exemple 3 places au mieux que le rang actuel).
- Pour le joueur, c'est le même conseil : averti en fond de grille avec une écurie riche, il a très peu de chances de se sauver.

## Objectifs non atteints (rappel, tous antérieurs à ces changements)

- Trop de vainqueurs et d'écuries victorieuses par saison.
- Écart de performance entre voitures trop faible (0,7 % contre 1,5 à 4 %).
- Trop de champions différents sur 30 saisons (13 contre 3 à 7).
Ces trois points sont liés (voitures trop proches) : chantier de la grande campagne d'équilibrage.
