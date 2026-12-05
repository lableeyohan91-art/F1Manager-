# D-273 : évolution ambitieuse, compréhension de la voiture, attendu du conseil (05/12/2026)

Rapport court : les mesures sont **indicatives** (D-120) et les valeurs **provisoires**. Validation du porteur (05/12) : « 2a oui 3a
tout 3b les deux 4a oui 4b non ». Fiche : `docs/systemes/fiche-d272-developpement.md`.

## Ce qui change

- **Évolution ambitieuse (2-a)**
  - Le gain d'une réussite dépend de l'âge du règlement : × 2,3 les deux premières saisons, × 1,8 à la 3e, × 1,3 ensuite.
  - La déception reste à × 0,3.
  - La soufflerie n'est plus comptée deux fois.
  - L'écran et l'IA utilisent la même espérance.
- **Compréhension (3-a, 3-b)**
  - Le déficit est plafonné à 3 points, ou 5 l'année d'une réforme.
  - L'ingénieur le chiffre en dixièmes au tour.
  - Nouveau **programme de compréhension** : la fonte va deux fois plus vite, contre 40 % des heures de soufflerie et 0,15 M€ par
    semaine.
  - L'IA le lance à partir de 1,5 point estimé.
- **Conseil (4-a)**
  - Au renouvellement, l'attendu devient la moyenne des rangs notés.
  - Il n'est pas renouvelé l'année d'une réforme ni la saison qui la précède.
  - Une saison de réforme seule ne déclenche pas d'avertissement grave.
  - Le message est corrigé.
- **Pas d'objectif minimal (4-b).**

## Banc de l'évolution ambitieuse : avant (1.50) contre après

**Méthode.** 6 graines × 6 saisons (2027-2032 ; réforme en 2031), mêmes graines que le banc de la fiche. Outil :
`tools/banc-ambitieuse.mts`.

**Lecture du tableau.** On compare le rang constructeurs moyen « jamais ambitieuse » et « toujours ambitieuse ». Entre parenthèses :
nombre de graines où « toujours » fait mieux. Données : `donnees/banc-ambitieuse-*.md` (après) et `../d272/donnees/` (avant).

| Saison | Tête avant | Tête après | Milieu avant | Milieu après | Queue avant | Queue après |
| --- | --- | --- | --- | --- | --- | --- |
| 2027 (règlement de 2 ans) | 2,2 → 2,0 | 2,3 → 2,3 | 7,0 → 6,8 | 8,0 → 7,8 | 9,2 → 9,8 | 10,2 → 10,0 |
| 2028 | 3,2 → 2,5 | 2,7 → 2,8 | 7,7 → 7,2 | 8,2 → 8,0 | 9,5 → 9,7 | 9,0 → 9,0 |
| 2029 (mûr) | 2,3 → 3,2 | 2,5 → 3,5 | 7,0 → 6,5 | 7,0 → 7,2 | 9,3 → 9,5 | 9,2 → 9,2 |
| 2030 (mûr) | 4,5 → 5,2 | 4,7 → 5,5 | 7,5 → 7,0 | 7,7 → 8,3 | 8,0 → 7,2 | 7,7 → 7,3 |
| 2031 (réforme) | 6,3 → 4,8 | 7,2 → 5,2 (3/6) | 9,2 → 7,0 | 8,2 → 8,3 (1/6) | 5,8 → 4,0 | 8,2 → 6,8 (4/6) |
| 2032 (2e année) | 9,2 → 6,5 | 9,2 → 5,2 (5/6) | 8,8 → 8,3 | 8,0 → 7,2 (4/6) | 6,3 → 4,2 | 6,2 → 5,2 (4/6) |
| **Gain moyen sur 6 saisons** | **0,58 place** | **0,67 place** | **0,72 place** | **0,02 place** | **0,64 place** | **0,47 place** |

**Lecture**

- **Règlement mûr (2029-2030).** L'ambitieuse ne rapporte plus rien au milieu de grille (elle coûte même 0,2 à 0,6 place). Elle
  coûte toujours à l'écurie de tête. C'est l'effet voulu : sur un règlement mûr, le pari est perdant.
- **Réforme (2031-2032).** Elle reste payante, surtout la 2e année (1 à 4 places). Exception : le milieu en 2031, qui n'y gagne plus
  rien. Sur 6 graines, c'est peut-être du bruit.
- **Au total, l'avantage général baisse** pour le milieu et la queue, mais **pas pour la tête** (0,58 → 0,67). Elle en profite surtout
  en 2032, sur un règlement neuf, où un gros gain fait remonter une écurie tombée après la réforme.
- **Objectif non atteint en entier.** « L'ambitieuse ne doit être payante que dans certaines situations » : c'est vrai pour le
  règlement mûr. Mais en 2027, règlement de 2 ans, le × 2,3 ne rapporte presque rien à personne. La 1re année du règlement 2026 est
  avant le début du banc (2026 n'est pas mesuré).
- **6 graines seulement** : ce sont des tendances, pas des preuves.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Les **80 indicateurs** sont dans `donnees/equilibrage-comparaison.md`. Avant = 1.50, référence conservée : rapport « après » de D-272,
recopié dans `donnees/equilibrage-avant.md`. Après = `donnees/equilibrage-apres.md`.

| Indicateur | Avant (1.50) | Après | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,1 | 8,0 | 3–8 |
| Écuries victorieuses par saison | 5,8 | 5,8 | 2–5 (**non atteint**, ancien) |
| Écart 1re–dernière voiture (% du tour) | 1,29 | 1,31 | 1,5–4 (**non atteint**, ancien) |
| Plus forte progression d'une voiture dans la saison | 2,63 | 2,42 | — |
| Champions pilotes différents sur 10 saisons | 6,1 | 6,6 | 3–7 |
| Champions constructeurs différents | 5,7 | 5,5 | — |
| Série de 5 titres constructeurs ou plus | 10 % | 0 % | 0–25 % |
| Titre encore ouvert avant la dernière manche | 23 % | **39 %** | — |
| Lutte jusqu'à la dernière manche entre écuries différentes | 21 % | 35 % | — |
| Dominations pilotes (≥ 120 points) | 12 % | 9 % | — |
| Domination constructeurs (≥ 150 points) | 25 % | 20 % | — |
| Corrélation voiture ↔ points | 0,57 | 0,65 | — |
| **Remontées (+3 places d'une saison à l'autre)** | 17,6 | **12,5** | — |
| **Écuries changeant d'étage par saison** | 5,3 | **4,2** | — |
| Transitions sans aucun changement d'étage | 0 % | 3 % | — |
| La dernière écurie marque | 93 % | 86 % | 40–90 % (de nouveau atteint) |
| Victoires inattendues par saison | 4,0 | 3,0 | — |

**Défavorable**

- **Moins de mouvement d'une saison à l'autre.** Les remontées passent de 17,6 à 12,5, les changements d'étage de 5,3 à 4,2. La cause
  la plus probable est le plafond du tirage de compréhension : un mauvais tirage ne fait plus chuter une écurie pendant toute une
  saison. Les rebonds qui suivaient ces chutes disparaissent aussi.
- Moins de victoires inattendues (4,0 → 3,0).
- La plus forte progression dans la saison baisse encore (2,63 → 2,42).
- L'écart entre voitures reste trop faible (1,31 % pour 1,5 à 4 %). C'est un défaut ancien (D-261), qui n'a pas été corrigé ici.

**Favorable**

- Le titre est plus souvent ouvert avant la dernière manche (23 % → 39 %).
- Plus de luttes entre écuries différentes jusqu'au bout.
- Moins de dominations.
- Plus de série de 5 titres.
- La voiture explique mieux les points (corrélation 0,65) : moins de hasard « caché » dans le classement.

**Avis.** Sur 10 graines, la plupart des écarts sont dans le bruit. La baisse des remontées est la plus nette, et elle a une
explication mécanique. Elle est à surveiller à la grande campagne. Si elle se confirme, le plafond de 3 points est le premier réglage
à revoir.

## Ce qui n'est pas mesuré

- **Le taux de renvoi d'un joueur actif.** Il n'est pas remesuré en carrière complète. Le jeu ne sait pas simuler un joueur « actif »
  sans un banc dédié. Les tests vérifient les règles : moyenne des rangs, pas de renouvellement autour d'une réforme. Le point reste
  dans « Points ouverts ».
- **L'usage du programme de compréhension par le joueur.** On ne sait pas encore s'il vaut son prix (soufflerie et argent). Les
  valeurs sont provisoires.
