# Rapport D-216 — rachat par offre à l'employeur (B1), boîte de réception (A), case « masquer » (D)

> Mesures **indicatives** (D-120) : 6 graines × 8 saisons, mêmes graines et même code de départ (référence conservée :
> `marche-avant.md`, commit 774e088 ; après : `marche-apres-b1.md`). Outil : `tools/diagnostic-marche.mts`.

## Ce qui change

- Une offre pour une personne sous contrat ailleurs propose l'indemnité exigée à son employeur. Tant qu'il n'a pas accepté, la personne ne
  répond pas. Commande commune au joueur et à l'IA : `marche.reponse_rachat` (offre, accepter).
- Le joueur répond lui-même quand il gère le domaine (décision bloquante) ; sinon la règle de l'IA s'applique.
- Règle de l'IA (`RACHAT_EMPLOYEUR`, provisoire) : refuser de céder un pilier (meilleur pilote, ou à moins de 0,8 point du meilleur ;
  personnel de niveau ≥ 15), sauf en crise financière ou sous administration. Après un refus, elle tente la contre-attaque existante
  (prolonger et augmenter).
- Plus de clause de rachat écrite dans les contrats d'emploi (le coefficient `RACHAT.multiple` est supprimé, n'étant plus lu).
- Refus d'une offre par la personne : désormais un fait (`marche.offre_refusee`), pour la boîte de réception.

## Mesures (tous les indicateurs suivis)

| Indicateur (par saison) | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires | 6,67 | 6,58 |
| Signatures de personnel | 16,31 | 16,33 |
| Pilotes rachetés sous contrat | 0,17 | **0,08** |
| Personnel racheté sous contrat | 0,29 | 0,46 |
| Indemnités versées (M€) | 3,80 | **1,74** |
| Rachats refusés par l'employeur | — | 1,52 |
| Rachats acceptés par l'employeur | — | 1,00 |
| Contre-attaques (prolongation + augmentation) | 1,40 | 1,06 |
| Signatures d'une star (top 5 en niveau) | 1,79 | 1,81 |
| … avec une écurie classée 7e ou plus loin | 0,15 | 0,19 |
| … pour un salaire inférieur à l'actuel | 0,56 | 0,60 |
| Salaire moyen signé, pilotes (M€) | 16,9 | 17,1 |

## Lecture

- Effet attendu : les pilotes rachetés sous contrat sont divisés par deux, les indemnités aussi. Le reste du marché ne bouge presque pas.
- **Défavorable / à surveiller** : le personnel racheté **augmente** (0,29 → 0,46). Cause probable : la contre-attaque ne se déclenche plus
  que sur un refus ; le personnel de niveau < 15 est donc cédé sans qu'on tente de le retenir. Effectif faible (moins d'un cas par
  saison) : à confirmer sur plus de graines.
- Les stars rejoignent toujours le fond de grille (0,15 → 0,19, effectif faible) : ce n'est **pas** l'objet de B1 ; c'est le point C,
  encore à faire.
- Objectif non mesuré ici : l'expérience du joueur (cas Sørensen). Il est couvert par les tests `tests/rachat-employeur.test.ts`
  (l'offre attend la réponse du joueur, refuser garde le pilote, l'acheteur est prévenu).

## Reste à faire dans D-216

B2 (délégation du personnel), C (stars exigeantes, mesure avant / après), E2 (prolongations de janvier), F (remplaçant immédiat),
G (propositions du mode assisté).
