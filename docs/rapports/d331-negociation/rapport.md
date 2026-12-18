# D-331 — Négociation en direct avec l'agent : rapport de mesure

18/12/2026. Mesure **indicative** (D-120), pas une campagne d'équilibrage.

## Conditions

- Outil : `tools/diagnostic-marche.mts`, enrichi pour D-331 (refus, ruptures, demandes de l'agent, offres expirées, semaine des signatures, stars vers le top 3).
- 8 graines × 8 saisons, mêmes graines des deux côtés, même outil.
- **Avant** : version 1.99.13 (+ documentation). **Après** : D-331 (commit 1640f84, réglages provisoires `NEGOCIATION_DIRECTE`).
- Données brutes : `avant.txt`, `apres.txt` dans ce dossier.
- Contrôle : les indicateurs déjà suivis donnent, « avant », exactement les mêmes valeurs que la mesure faite avec l'ancien outil.

## Tableau complet (par saison, sauf mention)

| Indicateur | Avant | Après | Lecture |
|---|---|---|---|
| Signatures de pilotes titulaires | 4.39 | 4.59 | ≈ |
| Signatures de personnel | 19.42 | **26.89** | **+38 %**, voir point 2 |
| Pilotes rachetés sous contrat | 0.08 | 0.09 | ≈ |
| Personnel racheté sous contrat | 0.22 | 0.45 | ×2 (petits nombres) |
| Indemnités versées (M€) | 1.96 | 4.02 | ×2, suit le point précédent |
| Rachats refusés par l'employeur | 8.48 | 11.19 | + |
| Rachats acceptés par l'employeur | 1.03 | 1.70 | + |
| Contre-attaques (prolongation + augmentation) | 5.53 | 6.44 | + |
| Signatures d'une star (top 5) | 1.78 | 1.86 | ≈ |
| … avec une écurie 7e ou plus loin | 0.03 | 0.09 | + (petits nombres), voir point 3 |
| … pour un salaire inférieur à l'actuel | 0.63 | 0.69 | ≈ |
| … avec une écurie du top 3 (saison précédente) | 0.97 | **0.78** | **−20 %**, voir point 3 |
| Signatures avec clause de sortie imposée | 0.55 | 0.81 | + |
| Clauses déclenchées | 0.00 | 0.05 | ≈ |
| Départs grâce à une clause | 0.00 | 0.00 | = |
| Salaire moyen signé, pilotes (M€) | 18.9 | 18.8 | ≈ |
| Débutants signés | 2.02 | 2.09 | ≈ |
| Salaire moyen, débutants (M€) | 5.6 | 5.8 | ≈ |
| Pilotes de grande expérience signés | 1.58 | 1.66 | ≈ |
| Salaire moyen, grande expérience (M€) | 34.9 | 34.3 | ≈ |
| Offres refusées par la personne | 17.64 | **6.81** | **−61 %**, voir point 1 |
| … dont ruptures de l'agent | 0.00 | 0.22 | nouveau |
| Demandes chiffrées de l'agent | 0.00 | 3.55 | nouveau |
| Offres expirées sans accord | 0.00 | 0.00 | = |
| Semaine moyenne des signatures de pilotes | 34.0 | 31.9 | 2 semaines plus tôt |
| Salaires des titulaires par écurie, fin de partie (M€/an) | 31.5 | 31.4 | ≈ |
| Trésorerie moyenne des écuries, fin de partie (M€) | 165.9 | 175.3 | + |
| Écuries en trésorerie négative, fin de partie (par partie) | 0.00 | 0.00 | = |

## Lecture

1. **Objectif atteint pour le joueur.** Les refus baissent de 61 %. Une offre trop basse donne maintenant une demande chiffrée (3,6 par saison) au lieu d'un refus définitif. Les ruptures restent rares (0,2 par saison). Les salaires ne montent pas : l'IA paie la demande, mais la demande part du minimum de la personne, pas d'une surenchère sur l'offre.
2. **Défavorable ou à surveiller : le personnel bouge beaucoup plus** (+7,5 signatures par saison, rachats et indemnités doublés). Cause principale probable : la correction du bug des contre-offres au personnel de l'IA. Avant, une contre-offre bloquait le poste jusqu'à la fin du marché, donc beaucoup de remplacements n'aboutissaient jamais. Ils aboutissent maintenant. Je n'ai pas séparé cette cause de l'effet « réponse immédiate ». Si ce va-et-vient paraît trop fort en jeu, le levier est le coût d'un remplacement (`REMPLACEMENT`), pas la négociation.
3. **Défavorable pour le réalisme, favorable contre les dynasties : les stars vont un peu moins dans le top 3** (0,97 → 0,78 par saison) et un peu plus en fond de grille (0,03 → 0,09). Avec une réponse immédiate, une star signe chez la première écurie qui fait une offre correcte, sans attendre une meilleure. L'ordre de passage de l'IA est tiré au sort chaque semaine pour que ce ne soient pas toujours les mêmes. C'est cohérent avec la priorité donnée par le porteur (éviter les dynasties), mais à surveiller.
4. Le marché se conclut environ 2 semaines plus tôt. La trésorerie finale est un peu plus haute (+9 M€ en moyenne), sans écurie en négatif.

## Choix faits par Claude Code, à valider

- **Patience minimale 2** (au lieu de 1 prévu dans la première version des réglages) : avec 1, la sonde a montré que Pourchère pouvait rompre dès la première offre ratée, sans donner son chiffre, c'est-à-dire le défaut que D-331 corrige.
- **Ordre de passage des écuries de l'IA tiré chaque semaine** (point 3).
- **L'agent ne chiffre que le salaire** (v1) : statut, durée et primes apparaissent seulement dans ses raisons.

## Non mesuré

- L'expérience du joueur dans une vraie partie (nombre d'essais avant accord, ressenti de la jauge) : à voir en jeu.
- La part du point 2 due à la correction du bug du personnel.
- Les valeurs de `NEGOCIATION_DIRECTE` sont provisoires (D-120).
