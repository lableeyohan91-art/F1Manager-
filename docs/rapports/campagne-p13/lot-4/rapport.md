# Campagne D-290 — lot 4 : marché et carrières

09/12/2026. Rapport court (D-120 : mesures indicatives). Référence : version 1.70 (Haas à 90 M€, D-294). **Aucun réglage changé.**

## 1. Marché des pilotes (12 graines × 10 saisons, `donnees/marche.md`)

| Indicateur | Valeur | Lecture |
|---|---|---|
| Signatures de titulaires par saison | 4,5 | réaliste |
| Pilotes rachetés sous contrat par saison | 0,04 | rare, comme en vraie F1 |
| Indemnités versées par saison | 1,8 M€ | l'inquiétude de D-287 (4,7 M€, « ×6 ») ne se confirme pas |
| Rachats refusés / acceptés par l'employeur | 5,8 / 0,7 | les écuries gardent leurs pilotes |
| Contre-attaques (prolongation + augmentation) | 3,5 | — |
| Signatures d'une star (top 5) | 1,7 | — |
| … dont dans une écurie 7e ou plus loin | 0,05 | réaliste |
| Clauses de sortie imposées / déclenchées / départs | 0,61 / 0,03 / **0** | **défavorable** : les clauses n'ont aucun effet |
| Salaire moyen signé (pilotes) | 17,5 M€ | — |

## 2. Stars et petites écuries (12 graines, `donnees/stars.md`)

Offre d'une des 3 dernières écuries à l'un des 5 meilleurs pilotes, 2 ans, acceptée au premier tour :

| Offre | Avec la règle D-216 | Sans la règle |
|---|---|---|
| Salaire ×1 | 18 % | 63 % |
| Salaire ×1 + statut de n°1 | 50 % | 81 % |
| Salaire ×1,3 | 46 % | 85 % |
| Salaire ×1,3 + n°1 | **79 %** | 94 % |
| Salaire ×1,6 + n°1 | 88 % | 96 % |

La règle D-216 joue bien son rôle. **À surveiller** : avec 30 % de salaire en plus et le statut de n°1, une star accepte une petite
écurie 4 fois sur 5 ; c'est peut-être trop facile pour le joueur (à revoir au lot 5, joueur face à l'IA).

## 3. Retraites des pilotes (10 graines × 15 saisons, `donnees/retraites.md`)

Âge moyen d'arrêt des titulaires : **34,4 ans** (32 ans ou moins : 32 % ; 33–34 : 31 % ; 35–36 : 13 % ; 37–40 : 14 % ; 41 et plus : 9 %,
presque toujours le vétéran déjà âgé de 41 ans en 2026). 108 retraites annoncées sur 145, 4 surprises. Conforme à D-167 :
**rien à corriger**.

## 4. Cadres techniques : la convergence (12 graines × 10 saisons)

Compétences qui comptent pour la voiture (aérodynamique, conception), moyenne des cadres (directeur technique, responsables aéro et
conception) par écurie (`donnees/cadres-reference.json.gz`) :

| | 2027 | 2029 | 2031 | 2033 | 2035 | 2037 |
|---|---|---|---|---|---|---|
| Écart entre la meilleure et la moins bonne écurie | **6,7** | 4,2 | 4,3 | 3,9 | 4,2 | **3,8** |
| Niveau moyen de la grille | 13,4 | 13,8 | 14,5 | 15,2 | 15,3 | 15,4 |

Les 6 meilleurs cadres travaillent dans des écuries classées en moyenne **5,2e** l'année précédente (le hasard donnerait 6e).

Cause (`donnees/progression-cadres-reference.md`, mêmes personnes suivies d'une saison à l'autre) :

| Cadres restés en poste, niveau de départ | Progression par an |
|---|---|
| sous 13 | **+1,09** |
| 13 à 15 | +0,51 |
| 15 à 17 | +0,24 |
| 17 et plus | +0,13 |

Les nouveaux arrivants (12,4) sont plus faibles que les partants (14,0) : la montée vient de la **progression en poste**. Les cadres
faibles, souvent loin de leur potentiel, progressent huit fois plus vite que les meilleurs ; en quelques saisons, tout le monde se
rejoint. C'est une cause directe de la grille trop serrée (lot 1, point ouvert de D-294).

### Deux leviers essayés, sans effet (mêmes graines, 30 × 10 contre la 1.70)

| Indicateur | 1.70 | A : exigence des stars étendue aux cadres | B : plafonds du personnel alignés sur son profil réel |
|---|---|---|---|
| Écart 1re–dernière voiture (%) | 1,33 | 1,34 | 1,28 |
| Écuries victorieuses par saison | 5,8 | 5,7 | 5,9 |
| Champions pilotes différents (10 saisons) | 6,1 | 6,0 | 6,1 |
| Corrélation voiture ↔ points constructeurs | 0,64 | 0,64 | 0,65 |
| Plus longue série de titres constructeurs | 2,8 | — | 3,1 |
| Domination constructeurs (≥ 150 points) | 18 % | 19 % | 16 % |
| Écart entre cadres en 2037 (aéro + conception) | 3,8 | — | 3,9 |
| Rang moyen de l'écurie des 6 meilleurs cadres | 5,2 | 4,9 | 5,0 |

- **A** (une grande star de l'ingénierie « ne vient pas pour rien » dans une petite écurie, comme les pilotes, D-216) : aucun effet.
- **B** (au lancement, le plafond de chaque compétence d'un membre du personnel suit ses vrais points forts et faibles, au lieu d'être
  tiré au hasard autour du potentiel) : aucun effet notable ; la progression des cadres faibles reste forte (+0,94 par an).

Tableaux complets : `donnees/equilibrage-exigence-cadres.md`, `donnees/equilibrage-plafonds-personnel.md`,
`donnees/progression-cadres-plafonds.md`. **Les deux sont écartés.**

## 5. Conclusion et suite

- Marché des pilotes, stars, retraites : **conformes**, rien changé.
- Clauses de sortie : sans effet dans le jeu (à revoir plus tard, pas urgent).
- Grille trop serrée : la convergence des cadres techniques en est une cause mesurée, mais elle tient à la façon dont le jeu
  **crée** les cadres (âge, potentiel, marge de progression : D-051, D-100) et à leur progression. Aucun petit réglage ne la corrige :
  il faut une **étude à part** (conception, puis variantes mesurées), à décider par le porteur.
