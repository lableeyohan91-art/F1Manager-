# Échelle des potentiels (D-231) — rapport avant / après

Demande du porteur (30/11) : « 19, on est sur un crack générationnel » ; « un très bon pilote devrait être à 17 » ; « Verstappen mérite
ses 19 » ; échelle validée : **19–20 talent générationnel, 18 champion possible, 17 très bon, 15–16 bon, 13–14 moyen** ; Hadjard à 18.

Mesures **indicatives** (D-120), 5 graines × 15 saisons, mêmes graines avant / après : `avant.md`, `apres.md`
(outil `tools/diagnostic-potentiels.mts`).

## Changements

1. **Pilotes réels** (`data/grille-2026/personnes.csv`, colonne potentiel) : Verstapen 20 → 19 ; Antoneli 20 → 18 ; Leclerq, Noris,
   Piastry 19 → 18 ; Hadjard 18 (inchangé) ; Russel, Linblad, Bortoletto, Bearmann 18 → 17.
2. **Pilotes générés au départ** (catégories juniors et réservistes) : cause trouvée des nombreux 19–20 — un réserviste de 20 ans au
   niveau 13 recevait toute la marge d'âge (+4,8) **plus** un bonus large (écart type 2,5). Désormais : 60 % de la marge d'âge
   (`GENERATION_PILOTES.partMargeJeune`), bonus d'écart type 1,2 (`bonusPotentielJeune`). Les nombres jusque-là écrits en dur dans le
   code (niveau des juniors, des réservistes, bonus) sont rangés dans `src/engine/balance/personnages.ts`.
3. **Cohortes annuelles** (jeunes de 14 ans) : inchangées ; elles respectaient déjà l'échelle (≈ 1 pilote à 18 et 0,2 à 19+ par décennie).

## Tous les indicateurs suivis

| Indicateur | Avant | Après |
|---|---|---|
| Pilotes générés au départ à 20 (5 graines) | 8 | 0 |
| … à 19 | 7 | 3 |
| … à 18 | 10 | 3 |
| … à 17 | 36 | 32 |
| … à 16 | 71 | 72 |
| Pilotes générés atteignant un niveau ≥ 17 en 15 saisons | 31 | 24 |
| … ≥ 18 | 16 | 10 |
| … ≥ 19 | 4 | 2 |
| Titres remportés par des pilotes générés (sur 70) | 19 | 16 |
| Niveau moyen des champions | 18,7 | 18,1 |
| Âge moyen des champions | 30,1 | 30,0 |
| Niveau moyen des 3 meilleurs pilotes (2029 / 2035 / 2041) | 18,55 / 18,83 / 18,37 | 18,31 / 18,24 / 18,08 |
| Niveau moyen de la grille (2029 / 2035 / 2041) | 16,19 / 16,42 / 16,05 | 15,91 / 16,08 / 16,01 |
| Antoneli (2031 / 2035) | 19,0 / 19,4 | 18,0 / 18,4 |
| Hadjard (2031 / 2035) | 17,1 / 17,2 | 17,1 / 17,2 (inchangé) |
| Verstapen (2027 / 2031) | 19,3 / 18,8 | 19,3 / 18,8 (inchangé : déclin d'âge) |

## Lecture

- **Objectif atteint** : plus aucun 20 au départ ; les 19 deviennent rares (0,6 par partie au départ, 2 pilotes générés sur 5 parties
  atteignent 19 de niveau en 15 saisons) ; les meilleurs jeunes réels montent vers 18 (champion possible) au lieu de 19–20.
- **Défavorable / à surveiller** : la grille est un peu moins forte (−0,3 au début, l'écart se réduit ensuite à −0,05) et le sommet
  aussi (les 3 meilleurs : −0,2 à −0,6). Effet attendu d'une échelle plus sévère, pas un défaut ; le jeu reste relatif (tout le monde
  baisse ensemble).
- Les moyennes par pilote mélangent les parties où il court encore et celles où il est à la retraite (d'où les creux de Verstapen).
- **Les parties déjà commencées gardent leurs anciens potentiels** (ils sont enregistrés dans la sauvegarde) ; seules les nouvelles
  parties suivent l'échelle.
