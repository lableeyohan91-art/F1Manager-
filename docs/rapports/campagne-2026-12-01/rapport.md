# Campagne d'équilibrage du 01/12/2026 — v1.22 → v1.28 (D-076)

Demandée par le porteur (« la campagne d'équilibrage, c'est quand ? »). Mesures **indicatives** (D-120) ; **aucun réglage
d'équilibrage n'a été modifié** pour cette campagne (D-095). Seule une correction de bug (réserve de l'IA) a été faite entre la
deuxième et la troisième mesure.

## 1. Ce qui est comparé (mêmes graines, mêmes outils)

| Version | Contenu | Mesure |
|---|---|---|
| v1.22 (`85d3f61`) | référence précédente, conservée | avant |
| v1.27 (`a3e61e6`) | conception / fabrication (D-237 à D-241), recherche dans les emplacements (D-242) | **faussée par un bug** (voir 2) |
| v1.28 + correction (`056ea8b`) | même chose, bug de la réserve corrigé | après |

Outils : `equilibrage` 30 graines × 10 saisons ; `diagnostic-finances` et `diagnostic-hierarchies` 12 graines × 10 saisons ;
`banc-technique` et `banc-recherche` 8 graines × 5 saisons. Fichiers complets dans ce dossier.

## 2. Bug trouvé pendant la campagne (corrigé)

Depuis D-242, il n'y a plus de programmes de recherche ; pourtant l'IA mettait toujours de côté ≈ 45 % de son budget pièces « pour
la recherche » et cessait de développer quand l'enveloppe passait sous ce montant (audit v1.26, point 3-a, aggravé en v1.27).
Effet mesuré en v1.27 : 1,7 écurie sans victoire sur 10 saisons (au lieu de 0,7), 7,9 remontées (au lieu de 10,6), 23 % de séries
avec 5 titres d'affilée (au lieu de 10 %). Corrigé : l'IA ne garde plus de réserve sans programme.

## 3. Tous les indicateurs suivis

Tableau complet : `tableau-equilibrage.md` (80 indicateurs, trois colonnes). Les principaux :

| Indicateur | v1.22 | v1.27 (bug) | v1.28 corrigé | Objectif |
|---|---|---|---|---|
| Vainqueurs différents par saison | 7,9 | 7,5 | 7,7 | 3 – 8 |
| Écuries victorieuses par saison | 5,8 | 5,3 | 5,6 | 2 – 5 (**dépassé**) |
| Part des victoires de l'écurie dominante | 40 % | 42 % | 40 % | 35 – 80 % |
| Taux d'abandon | 7 % | 7 % | 7 % | 5 – 15 % |
| Écart 1re – dernière voiture (% du tour) | 0,93 | 1,16 | 1,12 | 1,5 – 4 (**non atteint**, 21 % des saisons) |
| Corrélation voiture ↔ points (Spearman) | 0,70 | 0,80 | 0,72 | — |
| Champions pilotes différents / 10 saisons | 4,9 | 4,9 | 5,0 | 3 – 7 |
| Champions constructeurs différents / 10 saisons | 4,5 | 4,1 | 4,5 | — |
| Plus longue série de titres constructeurs | 3,1 | 3,7 | 3,3 | — |
| Écuries sans victoire / 10 saisons | 0,7 | 1,7 | 0,8 | — |
| Remontées (+3 places) / 10 saisons | 10,6 | 7,9 | **9,6** (en baisse) | — |
| Séries avec 5 titres d'affilée ou plus | 10 % | 23 % | 13 % | 0 – 25 % |
| Dernière écurie marque au moins 1 point | 93 % | 86 % | 87 % | 40 – 90 % |
| Titre ouvert avant la dernière manche | 32 % | 39 % | 38 % | — |
| Domination constructeurs (≥ 150 pts) | 20 % | 20 % | 17 % | — |

## 4. Par écurie (12 graines × 10 saisons, et banc technique 8 × 5)

| Écurie | Place moy. v1.22 | v1.28 | Versions montées / saison v1.22 | v1.28 | Savoir fin de saison v1.22 | v1.28 | Trésorerie finale v1.22 | v1.28 |
|---|---|---|---|---|---|---|---|---|
| Alpine | 6,8 | 6,1 | 10,3 | 10,6 | 237 | 229 | 160 | 172 |
| Aston | 8,2 | 7,4 | 7,8 | 9,2 | 251 | 232 | 278 | 277 |
| Audy | 7,3 | 7,0 | 9,7 | 9,2 | 247 | 252 | 206 | 206 |
| Cadillac | 8,5 | 8,3 | 10,8 | 9,2 | 216 | 202 | 204 | **154** |
| Ferrari | 4,1 | 3,9 | 7,2 | **15,5** | 320 | **216** | 178 | 186 |
| Haas | 8,2 | 8,3 | 7,5 | 7,2 | 232 | 194 | 117 | 112 |
| McLaren | 3,3 | 4,3 | 6,8 | **14,7** | 292 | **206** | 185 | 183 |
| Mercedes | 3,8 | 3,9 | 6,0 | **14,8** | 308 | **189** | 191 | 193 |
| Racing Bulls | 6,5 | 7,0 | 8,7 | 9,7 | 258 | 230 | 225 | 242 |
| Red Bull | 4,0 | 4,5 | 8,0 | **15,7** | 306 | 235 | 269 | 270 |
| Williams | 5,4 | 5,3 | 9,4 | 14,7 | 258 | 226 | 136 | 133 |

Écart d'indice meilleure – moins bonne voiture (banc technique) : 3,39 → 4,03.

## 5. Lecture franche

**Favorable**
- Le jeu reste dans ses objectifs principaux : vainqueurs variés, 5 champions différents sur 10 saisons, abandons normaux,
  aucune hausse des dominations (17 % contre 20 %).
- Le bug de la réserve est corrigé ; sans lui, la v1.27 figeait la hiérarchie.

**Défavorable**
- **Les grandes écuries développent deux fois plus** qu'avant (≈ 15 versions montées par saison contre 7) : la fabrication
  séparée profite d'abord à ceux qui ont l'argent. Les petites (Haas, Cadillac, Aston) restent autour de 7 à 9.
- **L'écart de performance se creuse** (3,39 → 4,03 au banc technique) et les **remontées baissent** (10,6 → 9,6).
- **Les grandes écuries ne font presque plus de recherche** (0,4 à 3,6 projets par saison) : elles conçoivent. Leur savoir
  baisse fortement (Mercedes 308 → 189). Effet probable : elles seront fragiles aux réformes, ce qui peut être voulu, mais n'est
  pas encore mesuré sur une réforme.
- **Cadillac** finit avec 50 M€ de moins en caisse qu'avant (154 contre 204).
- L'écart 1re – dernière voiture en course reste **sous l'objectif** (1,12 % contre 1,5 – 4 %), comme avant.
- Limite de mesure : le diagnostic des hiérarchies ne compte plus les pièces montées depuis D-237 (colonne à 0) ; le banc technique
  le remplace ici. Outil à mettre à jour.

## 6. Pistes (aucune appliquée sans le porteur)

1. **Soufflerie pilotée et levier de rattrapage (D-246)** : c'est exactement le problème qu'elle doit corriger. 4 niveaux mesurés
   (rapport à part, en cours).
2. Recherche des grandes écuries : vérifier sur des parties avec réforme qu'elles en paient le prix (sinon, revoir le choix de l'IA).
3. Trésorerie de Cadillac à suivre avec l'usure mécanique (D-245), qui ajoute une dépense.
