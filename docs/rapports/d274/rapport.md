# D-274 : réserve pour les casses et bilan du développement (05/12/2026)

Rapport court : les mesures sont **indicatives** (D-120), et les valeurs sont **provisoires**.

- **Validation du porteur (05/12)** : « applique tes reco ne m'avise pas à la conception ».
- **Fiche** : `docs/systemes/fiche-d274-casses-bilan.md`.

## Ce qui change

**Réserve pour les casses**

- Environ 1 M€ par saison par défaut, réglable de 0 à 5 M€ dans Finances.
- Même règle pour le joueur et l'IA : l'IA garde la valeur conseillée.
- Seul le remplacement d'une pièce cassée peut y puiser, à raison d'un exemplaire par voiture abîmée.
- Les projets, les nouvelles versions, la recherche, le programme de compréhension et les options payantes des dilemmes n'y touchent
  pas. Sans budget libre, un dilemme prend l'option gratuite, avec la mention « faute de budget de pièces ».

**Écrans**

- **Fabrication** : elle montre le budget libre et la réserve, et dit quand le budget est limité par le plafond de dépenses.
- **Finances** : on y règle la réserve.
- **Alerte** : une fois par saison, quand le budget libre est presque vide.

**Bilan de saison**

- Pièce par pièce : versions conçues, fabriquées et jamais fabriquées, avec le coût de conception perdu.
- Le gain apporté sur la saison.
- Les casses et les départs avec une pièce réparée en urgence.

**Écart par rapport à la fiche**

- Le moteur au-delà du quota et le surcoût de fatigue d'un projet restent payés même sans budget libre. Ce sont les suites de décisions
  déjà prises.
- Ils peuvent donc entamer la réserve. Voir plus bas : c'est ce qui limite l'effet.

**Correction en passant**

- La ligne « Pièces montées » du bilan affichait toujours 0. Elle comptait un champ que la conception ne remplit plus depuis D-237.
- Elle est remplacée par « Nouvelles versions fabriquées : x sur y conçues ».

## Casses : toutes les écuries de l'IA, 10 graines × 5 saisons, mêmes graines

Outil : `tools/mesure-casses.mts`. Il mesure de l'extérieur, et c'est le même outil avant et après. Données :
`donnees/casses-avant.md` et `donnees/casses-apres.md`.

| Indicateur | Avant (1.51) | Après | Écart |
| --- | --- | --- | --- |
| Départs avec au moins une pièce réparée en urgence | 26,7 % | **21,8 %** | −4,9 points |
| Semaines avec une pièce abîmée et aucun remplacement en cours (par saison et par écurie) | 13,6 | **9,7** | −29 % |
| Saisons-écuries avec au moins 3 semaines bloquées | 68,7 % | 53,1 % | −15,6 points |
| Pièces cassées (par saison et par écurie) | 2,94 | 3,01 | bruit |
| Versions conçues (par saison et par écurie) | 5,85 | 5,95 | bruit |
| Versions jamais fabriquées (IA) | 1,2 % | 1,0 % | — |
| Budget de pièces en fin de saison (M€) | −1,63 (total) | −1,60 (libre, hors réserve) | non comparable |
| Saisons-écuries finissant sous 0,5 M€ | 94,2 % | 93,5 % | — |

**Lecture**

- **Mieux, mais pas réglé.** Les départs avec une pièce abîmée baissent d'environ un cinquième, et les semaines bloquées de 29 %.
- **Il en reste 21,8 %.** La cause est visible dans la dernière ligne : presque toutes les écuries finissent la saison avec un budget de
  pièces négatif, en moyenne −1,6 M€.
- **Pourquoi négatif.** Les dépenses imposées (moteurs au-delà du quota, surcoût de fatigue) passent même sans argent. Elles mangent
  donc la réserve en fin de saison, exactement comme le testeur l'avait vu.
- **Ce qu'il faudrait pour aller plus loin** : que l'IA règle son budget de développement en tenant compte de ces dépenses imposées, ou
  que ces dépenses aient leur propre enveloppe. C'est une nouvelle règle : **à décider par le porteur**, non faite ici.
- **Les versions jamais fabriquées concernent surtout le joueur.** L'IA en perd 1 %, contre 61 % pour le testeur en v1.41. L'IA
  fabrique chaque version dès qu'elle sort. Le bilan montrera désormais ce gâchis au joueur.

## Équilibre : 10 graines × 10 saisons, mêmes graines (D-076)

Les 80 indicateurs sont dans `donnees/equilibrage-comparaison.md`. La référence « avant » est la 1.51, recopiée dans
`donnees/equilibrage-avant.md`.

| Indicateur | Avant (1.51) | Après | Objectif |
| --- | --- | --- | --- |
| Vainqueurs différents par saison | 8,0 | 8,0 | 3–8 |
| Écuries victorieuses par saison | 5,8 | 5,9 | 2–5 (**non atteint**, ancien) |
| Écart 1re–dernière voiture (% du tour) | 1,31 | 1,28 | 1,5–4 (**non atteint**, ancien) |
| Champions pilotes différents sur 10 saisons | 6,6 | 6,4 | 3–7 |
| Champions constructeurs différents | 5,5 | 5,1 | — |
| Remontées (+3 places) | 12,5 | 13,7 | — |
| Titre encore ouvert avant la dernière manche | 39 % | 35 % | — |
| **Saisons très serrées entre écuries différentes (≤ 10 points)** | 17 % | **7 %** | — |
| Dominations pilotes (≥ 120 points) | 9 % | 5 % | — |
| **Domination constructeurs (≥ 150 points)** | 20 % | **27 %** | — |
| Championnat constructeurs serré (≤ 25 points) | 17 % | 26 % | — |
| La dernière écurie marque | 86 % | 89 % | 40–90 % |
| Corrélation voiture ↔ points | 0,65 | 0,65 | — |

**Défavorable**

- Moins de saisons très serrées entre écuries différentes (17 % → 7 %).
- Plus de dominations constructeurs (20 % → 27 %).
- Le titre est un peu moins souvent ouvert avant la dernière manche (39 % → 35 %).
- L'écart entre voitures reste trop faible (défaut ancien).

**Favorable**

- Moins de dominations pilotes.
- Plus de championnats constructeurs serrés.
- Un peu plus de remontées.
- Les champions pilotes sont dans l'objectif 9 fois sur 10.

**Avis.** Les mouvements vont dans les deux sens (moins de dominations pilotes mais plus de dominations constructeurs). Sur 10 graines,
c'est du même ordre que le bruit. La réserve change surtout le **moment** où l'IA dépense, pas combien elle dépense.

## Ce qui n'est pas mesuré

- **Le joueur.** Personne n'a joué un joueur qui règle sa réserve. L'effet de l'alerte et du bilan sur ses choix n'est pas mesurable
  par simulation.
