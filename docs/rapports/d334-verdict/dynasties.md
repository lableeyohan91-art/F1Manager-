# Banc des dynasties : avec et sans l'option ambitieuse (D-334 ter)

Date : 17/12/2026. Mesure **indicative** (D-120).

## Pourquoi ce banc

D-334 ter prévoit de retirer l'option ambitieuse, puisque l'objectif de +10 % n'est pas atteint (+46 %, voir `rapport.md`). Le porteur a demandé si ce retrait risque de recréer des dominations. La priorité du projet est d'éviter les dynasties. Ce banc compare donc les dynasties avec et sans l'option ambitieuse.

## Conditions

- Les 11 écuries sont jouées par l'IA. 30 graines (1 à 30), 15 saisons par partie, les mêmes graines et les mêmes mécaniques pour les trois variantes.
- Code : la version 1.99.11 avec le diff D-334 bis, non publié (copie gelée).
- Outil : `tools/banc-dynasties.mts <graine> <saisons> [réglages]`.
- Variantes :
  - **REF** (`pari.verdict=0`) : l'option ambitieuse sans verdict en piste, comme avant la version 1.99.11.
  - **C** (`pari.verdict=1`) : l'option ambitieuse avec verdict à la fin du Grand Prix et l'IA corrigée (D-334 bis).
  - **SANS** (`pari.actif=0`) : aucune écurie ne lance de projet ambitieux, ce qui simule le retrait de l'option.
- Les 90 parties sont terminées, sans fichier vide ni erreur.

## Tous les indicateurs suivis

Les valeurs sont des moyennes sur les 30 parties ou sur les 450 saisons.

| Indicateur | REF | C | SANS | Sens souhaité |
|---|---|---|---|---|
| Champions constructeurs différents (sur 15 saisons) | 6,1 | 6,3 | **6,5** | plus haut |
| Plus longue série de titres, en moyenne | 3,3 | 3,3 | 3,3 | plus bas |
| Plus longue série de titres, au maximum | 5 | **7** | 6 | plus bas |
| Parties avec une série de 4 titres ou plus | 10/30 | 10/30 | **12/30** | plus bas |
| Part des titres de l'écurie la plus titrée | 34 % | 32 % | **30 %** | plus bas |
| Victoires du champion par saison | 8,2 | 7,6 | **7,2** | plus bas |
| Écuries victorieuses par saison | 5,5 | 5,9 | 6,2 | cible 4 à 6 |
| Saisons dans la cible D-081 (4 à 6 écuries victorieuses) | **73 %** | 65 % | 55 % | plus haut |
| Saisons sous la cible (moins de 4) | 5 % | 2 % | 2 % | plus bas |
| Saisons au-dessus de la cible (plus de 6) | **22 %** | 33 % | 44 % | plus bas |
| Écart de points 1er–2e constructeurs | 103 | 96 | **88** | plus bas |
| Écart d'indice 1re–dernière voiture | 7,17 | 5,38 | **3,74** | plus bas |
| Écart d'indice 1re–2e voiture | 0,58 | 0,51 | **0,34** | plus bas |
| Stabilité de la hiérarchie, année de règlement neuf (ρ) | 0,51 | 0,42 | **0,38** | plus bas (rebattage) |
| Stabilité de la hiérarchie, autres années (ρ) | 0,78 | 0,76 | 0,75 | plus bas |
| Part ambitieuse des projets | 12 % | 9 % | 0 % | sans objet |

En gras : la meilleure valeur de chaque ligne.

## Lecture

**Le retrait de l'option ambitieuse ne recrée pas de dominations. Il en enlève.** Sans elle, le plateau est plus serré : l'écart entre la première et la dernière voiture est divisé par deux (3,7 au lieu de 7,2). Il y a plus de champions différents, les titres sont moins concentrés et le champion gagne moins de Grands Prix. Le règlement neuf rebat mieux les cartes. L'option ambitieuse creuse donc les écarts : ce sont surtout les écuries déjà fortes qui en tirent profit.

**Indicateurs défavorables à SANS :**

1. **Trop d'égalité.** 44 % des saisons comptent plus de 6 écuries victorieuses, contre 22 % pour REF. La cible D-081 n'est atteinte que dans 55 % des saisons, contre 73 % pour REF. Le risque n'est plus la dynastie : c'est un championnat où tout le monde gagne. **Objectif D-081 non atteint**, par excès.
2. **Séries un peu plus fréquentes.** 12 parties sur 30 ont une série de 4 titres ou plus, contre 10. Avec 30 graines, 2 parties d'écart restent dans le bruit. La série moyenne est la même (3,3). La plus longue série est de 6 saisons sans l'option, contre 7 pour C et 5 pour REF.
3. **Hiérarchie stable hors règlement neuf.** Les ρ valent 0,75 à 0,78 dans les trois variantes : l'option ambitieuse n'y change rien.

**Limites :** 30 graines et une mesure indicative. Seule l'IA joue : le banc ne dit pas ce que gagnerait un joueur humain qui utilise bien l'option. Ce point est déjà mesuré dans `rapport.md` (+46 %).

## Conséquence pour D-334 ter

Le retrait ne contredit pas la priorité « éviter les dynasties » : il va dans son sens. Le surplus d'égalité (plus de 6 écuries victorieuses) relève de la méthode D-095. On le mesure et on le documente, sans recalibrer à chaud. Il sera traité lors d'une campagne d'équilibrage.

## Contrôle après le retrait (version 1.99.12, D-335)

Le code de la version 1.99.12, où l'ambitieuse est retirée, a été lancé sur les graines 1, 2 et 3 (15 saisons). Les 45 saisons sont **identiques** à celles de la variante SANS : champions, écarts, indices et ordre d'arrivée. Les chiffres de SANS ci-dessus valent donc pour la version publiée.

Effets de bord relevés par la suite de tests (818 tests) :
- La sauvegarde après 10 saisons pèse 6,49 Mo, contre une limite de 6,45 Mo. Aucune donnée n'est ajoutée, c'est le déroulé de la partie qui change. La limite passe à 6,6 Mo.
- Un test supposait qu'une écurie pauvre à budget maximal voit sa trésorerie s'effondrer. Sans ambitieuse, la trésorerie de Haas reste positive, donc la direction financière ne coupe plus rien. Le test part maintenant d'une trésorerie réduite de 50 M€. La règle de coupe elle-même n'a pas changé.
