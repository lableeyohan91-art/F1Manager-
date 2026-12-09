# Campagne D-290 — lot 3 : économie

09/12/2026. Rapport court (D-120 : mesures indicatives). Référence : version 1.69 (moteur identique à la 1.65, nouvelle ère D-292).

## 1. Questions posées

1. Une petite écurie pauvre peut-elle remonter, ou reste-t-elle prisonnière (« piège de la pauvreté », chantier 2) ?
2. Cadillac (écurie nouvelle, constructeur) progresse-t-elle de façon crédible ?
3. Prix des moteurs clients (point ouvert D-254) : que se passe-t-il pour une écurie qui ne peut pas payer ?

Outils : `tools/diagnostic-finances.mts` (12 graines × 10 saisons, comptes annuels par écurie),
`tools/analyse-diagnostic-finances.py`, `tools/diagnostic-cadillac.mts` (30 parties × 10 saisons), `src/cli/equilibrage.ts`
(30 graines × 10 saisons, indicateurs d'ensemble).

## 2. Les écuries pauvres remontent… sauf Haas

12 graines × 10 saisons (`donnees/remontees-avant.md`) :

- Écuries classées 8e ou pire en 2027 : 48 cas. **75 %** atteignent le top 5 en 10 saisons (délai moyen 4,9 saisons), **65 %** le
  top 3.
- Racing Bulls (9,8e en 2027 → 4,8e en 2036), Audi (9,5 → 6,8), Cadillac (10,1 → 7,0) : jamais ou presque jamais au
  développement minimum.
- **Haas** est l'exception : 7,2e en 2027 → **9,4e** en 2036, 10e ou 11e dans 10 graines sur 12, **22 saisons sur 120** au
  développement minimum (15 M€), dette moyenne 19,6 M€ en fin de partie.

Cause (comptes 2027–2029, M€ par an) :

| Écurie | Recettes | dont apport du propriétaire | dont sponsors | Développement |
|---|---|---|---|---|
| Haas | **215** | **59** | **32** | 55 |
| Racing Bulls | 234 | 97 | 36 | 62 |
| Cadillac | 270 | 136 | 33 | 85 |
| Audi | 291 | 134 | 53 | 81 |
| Alpine | 292 | 100 | 53 | 81 |

Haas a le propriétaire le moins généreux du plateau (famille, 60 M€ contre 100 à 140 M€ pour les autres petites écuries). Le budget
de l'IA (`deciderBudget`) prend recettes − dépenses fixes : il ne reste à Haas que 15 à 50 M€ pour développer. Quand elle recule,
ses primes baissent : cercle vicieux. Les rachats aident peu : 8 graines sur 12, mais tard (2031 à 2036) et souvent par un fonds
à 84 – 98 M€ ; seul un rachat par un constructeur (145 M€, une graine) la fait remonter (2e en 2036). Un rachat par lassitude ou
par administration peut tirer un repreneur moins riche (une graine : 55,6 M€) : voulu, seul le rachat par investisseur
(levier A, D-179) garantit +40 %.

## 3. Correction retenue (D-294, porteur : « B pour Haas ») : apport de départ de Haas 60 → 90 M€

Changement de **donnée** uniquement (`data/grille-2026/finances.csv`), aucune mécanique modifiée. Justification : la vraie écurie a un
partenaire constructeur important en 2026 ; 90 M€ la laisse la plus pauvre des petites écuries (Racing Bulls 100, Alpine 100).

### Économie, mêmes 12 graines × 10 saisons (`donnees/finances-avant.json.gz`, `donnees/finances-haas90.json.gz`)

| Écurie | Place 2036 avant → après | Meilleure place (moy.) | Parties avec top 3 | Parties avec titre | Dév. moyen (M€/an) | Saisons dév. ≤ 16 M€ | Dette fin (M€) |
|---|---|---|---|---|---|---|---|
| **Haas** | **9,4 → 8,4** | 5,5 → 4,0 | 3 → 6 | 1 → 3 | **47 → 71** | **22 → 0** | 19,6 → 15,1 |
| Alpine | 5,1 → 5,8 | 2,4 → 3,8 | 10 → 4 | 6 → 3 | 78 → 78 | 0 → 0 | 1,5 → 2,0 |
| Aston | 4,3 → 5,3 | 2,2 → 2,9 | 10 → 8 | 6 → 5 | 72 → 71 | 0 → 1 | 0 → 0 |
| Audi | 6,8 → 6,4 | 2,9 → 3,2 | 9 → 7 | 3 → 3 | 80 → 80 | 0 → 0 | 0 → 0 |
| Cadillac | 7,0 → 7,1 | 4,2 → 4,1 | 6 → 5 | 4 → 0 | 84 → 83 | 0 → 0 | 0 → 0 |
| Ferrari | 4,8 → 5,2 | 1,4 → 1,5 | 12 → 12 | 8 → 7 | 62 → 61 | 0 → 2 | 2,2 → 2,4 |
| McLaren | 5,0 → 6,1 | 1,0 → 1,0 | 12 → 12 | 12 → 12 | 62 → 59 | 2 → **10** | 1,9 → 5,9 |
| Mercedes | 6,6 → 7,8 | 1,2 → 1,1 | 12 → 12 | 9 → 11 | 59 → 57 | 2 → 5 | 1,3 → 5,7 |
| Racing Bulls | 4,8 → 3,7 | 3,0 → 3,1 | 8 → 9 | 2 → 5 | 67 → 66 | 4 → 4 | 0 → 0,8 |
| Red Bull | 6,3 → 4,2 | 1,5 → 1,3 | 12 → 11 | 6 → 10 | 65 → 66 | 4 → 4 | 5,8 → 2,5 |
| Williams | 6,0 → 6,0 | 1,8 → 1,8 | 11 → 11 | 6 → 7 | 76 → 73 | 2 → 2 | 2,7 → 5,1 |

Lecture :

- **Objectif atteint pour Haas** : plus aucune saison au développement minimum, développement +24 M€ par an, top 3 deux fois plus
  souvent. Elle reste la petite écurie la plus faible (8,4e en 2036), ce qui est voulu.
- **Défavorable / à surveiller** : les autres écuries bougent beaucoup (Alpine 10 → 4 parties avec top 3 ; McLaren 2 → 10 saisons au
  développement minimum ; Cadillac 4 → 0 titre). Leurs développements moyens ne changent presque pas (± 3 M€) : ce sont surtout des
  parties qui se déroulent autrement (effet papillon) sur un petit échantillon (12 graines). Les indicateurs d'ensemble sur
  30 graines (section 4) servent à trancher.

## 4. Indicateurs d'ensemble (30 graines × 10 saisons, mêmes graines que la référence 1.65)

Tableau complet (tous les indicateurs) : `donnees/equilibrage-haas90.md` ; référence : lot 1 (`../lot-1/donnees/nouvelle-ere/d292.md`).

| Indicateur | Objectif | Référence 1.65 | Haas à 90 M€ | Sens |
|---|---|---|---|---|
| Écart 1re–dernière voiture (% du tour) | 1,5 – 4 | 1,49 | **1,33** | défavorable (plus loin de l'objectif) |
| Écuries victorieuses par saison | 2 – 5 | 5,7 | 5,8 | défavorable (bruit probable) |
| Vainqueurs différents par saison | 3 – 8 | 7,8 | 7,9 | neutre |
| Part des victoires de l'écurie dominante | 35 – 80 % | 40 % | 39 % | neutre |
| Champions pilotes différents sur 10 saisons | 3 – 7 | 5,6 | 6,1 | défavorable (plus de champions) |
| Champions constructeurs différents sur 10 saisons | — | 5,2 | 5,3 | neutre |
| Plus longue série de titres constructeurs | — | 2,6 | 2,8 | neutre |
| Dernière écurie marque au moins 1 point | 40 – 90 % | 76 % | 84 % | favorable (dans l'objectif) |
| Corrélation voiture ↔ points constructeurs | — | 0,67 | 0,64 | neutre |
| Remontées de 3 places ou plus par saison | — | 13,0 | 13,6 | neutre |
| Titre encore ouvert avant la dernière manche | — | 37 % | 41 % | favorable |
| Dominations (≥ 120 points) | — | 13 % | 10 % | neutre |
| Domination constructeurs (≥ 150 points) | — | 22 % | 18 % | neutre |
| Taux d'abandon | 5 – 15 % | 7 % | 7 % | neutre |
| Coéquipiers : écart à l'arrivée | — | 0,43 | 0,43 | neutre |

Lecture : rien ne se dérègle, mais **l'écart entre la première et la dernière voiture diminue** (1,49 → 1,33 %), ce qui éloigne un
peu plus un objectif déjà non atteint depuis le lot 1. C'est logique : Haas était très souvent la dernière voiture, loin derrière ;
elle se rapproche du peloton. Autrement dit, une partie de l'écart « dans l'objectif » venait d'une écurie condamnée. **Objectif
d'écart toujours non atteint** ; à reprendre au lot 4 ou dans une décision à part (D-291 : aucun levier simple ne l'y amène).

## 5. Cadillac (30 parties × 10 saisons, avant correction de Haas — `donnees/cadillac-30x10.md`)

| Saison | 2027 | 2029 | 2031 | 2033 | 2036 |
|---|---|---|---|---|---|
| Place moyenne | 9,7 | 9,2 | 7,1 | 6,2 | 6,2 |
| Top 5 (part des parties) | 0 % | 0 % | 27 % | 33 % | 50 % |

Montée lente et crédible : trois saisons en fond de grille, puis l'argent du constructeur paie à partir de 2030. 10 titres
constructeurs sur 300 saisons (3 %) ; au moins un titre dans 8 parties sur 30 ; 7 parties sur 30 finissent encore 9e ou pire en
2036. L'impression « Cadillac gagne trop » venait d'un échantillon de 12 parties : **rien à corriger**.

## 6. Moteurs clients (D-254, fermé)

Prix mesuré : 5 à 8 M€ par an (prix divisé par deux par le porteur, D-255). **Aucune écurie n'a été incapable de payer**, Haas
comprise, sur 12 graines × 10 saisons. C'est moins que la vraie F1 (15 à 20 M€ environ) : choix assumé du porteur.
Porteur, 09/12 : « oui ferme D-254 ». Prix actuel conservé.

## 7. Ce qui reste ouvert

- Mobilité générale : les écuries de tête de 2027 (McLaren 1,6e → 5,0e, Mercedes 2,6e → 6,6e) reculent beaucoup en 10 saisons. Les
  petites écuries développent plus que les grandes (78 – 84 M€ contre 59 – 65 M€), car les grandes ont plus de dépenses fixes sous
  le plafond. À regarder au lot 4 (marché, cadres techniques) avant tout réglage.
- Objectif « 2 à 5 écuries victorieuses par saison » toujours non atteint (lot 2).
