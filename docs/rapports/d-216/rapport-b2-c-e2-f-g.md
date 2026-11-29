# Rapport D-216 — suite : délégation du personnel (B2), stars exigeantes (C), prolongations (E2), remplaçant immédiat (F), mode assisté (G)

> Mesures **indicatives** (D-120). Référence conservée : `marche-apres-b1.md` (même code sans la règle C). Après : `apres-c2.md`,
> `stars.md`, `assiste.md`. Outils : `tools/diagnostic-marche.mts`, `tools/mesure-stars.mts`, `tools/mesure-assiste.mts`.

## B2 — délégation du personnel
- L'équipe déléguée ne remplace plus jamais une recrue que le joueur a choisie lui-même (contrat marqué `choixJoueur`).
- Pour les autres, elle **propose** le remplacement (message, décision « Personnel », carte dans l'écran Marché : faire l'offre ou garder
  la personne en place). Un poste vacant reste pourvu par l'équipe (rien n'est remplacé).
- Test : sur une saison complète, aucun remplacement du personnel du joueur n'est signé sans lui.

## C — une star exige plus d'une petite écurie (`STAR_EXIGEANTE`, provisoire)
Offre d'une des 3 dernières écuries aux 5 meilleurs pilotes, 2 ans, 6 graines (90 cas par ligne) :

| Offre | Sans la règle | Avec la règle |
|---|---|---|
| salaire = sa valeur | 69 % | **22 %** |
| sa valeur + statut de n°1 | 89 % | 56 % |
| valeur × 1,3 | 93 % | 51 % |
| valeur × 1,3 + n°1 | 98 % | 83 % |
| valeur × 1,6 | 96 % | 63 % |
| valeur × 1,6 + n°1 | 98 % | 91 % |

Marché de l'IA (6 graines × 8 saisons), avant → après :

| Indicateur (par saison) | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires | 6,58 | 6,75 |
| Signatures de personnel | 16,33 | 16,21 |
| Pilotes rachetés sous contrat | 0,08 | 0,13 |
| Personnel racheté sous contrat | 0,46 | 0,50 |
| Indemnités versées (M€) | 1,74 | 2,22 |
| Rachats refusés par l'employeur | 1,52 | 1,63 |
| Rachats acceptés par l'employeur | 1,00 | 1,13 |
| Contre-attaques | 1,06 | 1,15 |
| Signatures d'une star (top 5) | 1,81 | 1,73 |
| … avec une écurie 7e ou plus loin | 0,19 | **0,10** |
| … moins payée qu'avant | 0,60 | 0,56 |
| Salaire moyen signé, pilotes (M€) | 17,1 | 16,7 |

- Effet voulu atteint : une star coûte cher à une petite écurie (il faut payer et promettre la place de n°1).
- **Défavorable / à surveiller** : rachats et indemnités légèrement en hausse (les petites écuries se rabattent sur des pilotes sous
  contrat ailleurs) ; effectifs faibles, à confirmer sur plus de graines.
- **Non mesuré** : l'effet sur la remontée d'une petite écurie dirigée par le joueur (le meilleur moment du bilan). À vérifier en jouant :
  si la remontée devient trop dure, baisser `malus` (0,8) ou relever `niveauMin` (15,5).

## E2 — fins de contrat
Écran Équipe : une page avec toutes les fins de contrat de la saison que le joueur gère, l'avis de l'équipe (même calcul que l'IA, sans
aléa : comparaison au meilleur remplaçant libre, continuité, relation, âge) et « Suivre l'avis » / « Suivre tous les avis ».

## F — remplaçant immédiat
Une personne **sans aucun contrat** peut signer pour la saison en cours et rejoint l'écurie dès la signature (il faut une place libre).
Test : un pilote libre engagé en cours de saison arrive tout de suite ; une personne sous contrat ailleurs ne peut pas.

## G — mode assisté : ce n'est pas un défaut
Sur 50 courses × 4 écuries : **2,2 propositions par course** en moyenne ; **29 %** des courses n'en ont aucune (course sèche sans
occasion recommandée). Deux courses de suite sans proposition arrivent donc environ une fois sur 12 : c'est ce que le joueur a vu.
- Amélioration possible (non faite) : quand on saute plusieurs tours (+5, aller à l'arrivée), les tours sautés ne proposent rien.
- Idée : présenter aussi, au plus une fois par course, une occasion « au choix » que le stratège ne recommande pas, avec son avis.
