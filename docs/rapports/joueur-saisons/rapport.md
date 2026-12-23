# Joueur appliqué sur des saisons complètes — version 1.99.25 (22/12/2026)

Mesure **indicative** (D-120). Aucun fichier du jeu modifié. Tableaux complets : `tableaux.md`. Données : `donnees/`. Banc : `banc.mts`,
`lancer.sh`, `analyse.py` (chemins du dossier temporaire de la session, à adapter pour rejouer).

## Dynasties (en tête)

| Sur 12 parties de 3 saisons | IA | Tout délégué | Assisté | Appliqué |
|---|---|---|---|---|
| **Haass suivie** : même champion constructeurs 3 saisons de suite | 1 | 3 | 3 | 1 |
| Haass suivie : même champion pilotes 3 saisons de suite | 2 | 1 | 1 | 2 |
| **Mercédes suivie** : même champion constructeurs 3 saisons de suite | 1 | 0 | 3 | 2 |
| Mercédes suivie : même champion pilotes 3 saisons de suite | 2 | 1 | 1 | 1 |
| Titres constructeurs de Mercédes (sur 36) | 10 | 6 | 10 | 12 |
| dont les 3 titres d'une même partie | 1 | 0 | 1 | 2 |

- Aucun écart net : 1 ou 2 parties sur 12 de différence peuvent n'être que du hasard.
- À surveiller : avec une écurie de tête, le joueur appliqué prend un peu plus de titres que l'IA (12 contre 10 sur 36). Non significatif.
- Trois saisons sont trop courtes pour juger les dynasties. Haass n'est jamais championne.

## En bref

- **Écurie de tête (Mercédes)** : le joueur appliqué fait un peu mieux que l'IA : **+2,7 % de points (± 4,4)**, place au championnat
  2,08 contre 2,33 (−0,25 ± 0,33). Mieux sur 8 parties sur 12. Non significatif sur 3 saisons.
- **Milieu de grille (Haass)** : **+9,6 % de points (± 15,1)**, place 7,83 contre 8,06. Mieux sur 8 parties, moins bien sur 3, égal sur 1.
  Non significatif. En saison 1 seule : +1,2 % (± 15,7), donc rien de visible.
- **Le mode assisté seul ne suffit pas** : −1,3 % (Mercédes) et +3,1 % (Haass) face à l'IA.
- **La consigne de pneus du briefing apporte le plus gros de l'avance.** Face au joueur assisté sans consigne : Mercédes +4,1 % (± 4,0),
  mieux sur 10 parties sur 12 ; Haass +6,3 % (± 17,3), mieux sur 8. En saison 1, la plus propre à comparer : Mercédes +4,0 % (± 2,5),
  Haass −6,1 % (± 21,1).
- **Tout déléguer sans regarder les courses est nettement pire que l'IA** : Mercédes −7,6 % (± 4,1), Haass −39 % (± 29), moins bien
  sur 11 parties sur 12 dans les deux cas.
- **Objectif +10 % face à l'IA : non atteint** pour l'écurie de tête ; pas démontré pour le milieu de grille (+9,6 %, mais l'incertitude
  va d'environ −5 % à +25 %).

## Ce qui a été comparé

| Nom | Qui dirige | Courses |
|---|---|---|
| IA (référence) | l'IA, pas de joueur | automatiques |
| Tout délégué | un joueur, les 8 domaines délégués | non regardées |
| Assisté | idem | mode assisté : conseils recommandés acceptés (au plus 4 décisions « au choix » par course) |
| Appliqué | idem | assisté, plus la consigne de pneus du briefing avant chaque course (`course.consignes`), remise en neutre quand le circuit est moyen |

- Mêmes graines (1 à 12), 3 saisons (2027 à 2029), Haass et Mercédes : 96 parties. Les quatre directions partagent le même monde de
  départ ; ensuite les mondes divergent, et une partie de l'écart des saisons 2 et 3 est du hasard.
- « Laisse le reste à l'équipe » : le joueur fait une seule chose en dehors des courses, affecter les ingénieurs de piste (pas de
  délégation pour cela). Pas de réglage moteur, pas de gestion de la batterie, pas de choix de stratégie avant course. Les propositions de
  personnel restent sans réponse.
- Règle de pneus : conservatrice si charge ≥ 1,5, agressive si ≤ 0,6, neutre entre les deux (les seuils du briefing). Sur les deux
  écuries : 30 % conservatrice, 40 % neutre, 30 % agressive.
- Aucun renvoi du joueur dans les 72 parties avec joueur.

## Résultats par saison (moyennes sur 12 graines)

| Points constructeurs | IA | Tout délégué | Assisté | Appliqué | Appliqué − IA |
|---|---|---|---|---|---|
| Mercédes 2027 | 463,3 | 444,5 | 465,8 | 484,5 | +21,2 ± 19,3 |
| Mercédes 2028 | 410,8 | 386,9 | 401,4 | 414,8 | +3,9 ± 33,3 |
| Mercédes 2029 | 378,7 | 326,8 | 369,2 | 387,8 | +9,2 ± 36,5 |
| Haass 2027 | 20,3 | 16,2 | 21,9 | 20,6 | +0,2 ± 3,2 |
| Haass 2028 | 36,7 | 18,0 | 36,6 | 38,5 | +1,8 ± 9,9 |
| Haass 2029 | 75,8 | 47,2 | 78,4 | 86,5 | +10,7 ± 20,1 |

| Moyenne des 3 saisons | Mercédes IA | Mercédes appliqué | Haass IA | Haass appliqué |
|---|---|---|---|---|
| Place constructeurs | 2,33 | 2,08 | 8,06 | 7,83 |
| Victoires par saison | 5,00 | 5,28 | 0,11 | 0,19 |
| Podiums par saison | 13,8 | 14,6 | 0,69 | 0,86 |
| Points du meilleur pilote | 254,2 | 252,1 | 31,9 | 33,1 |
| Points du second pilote | 163,4 | 176,9 | 12,4 | 15,5 |
| Place du meilleur pilote | 2,72 | 2,83 | 13,69 | 13,28 |
| Place du second pilote | 6,81 | 6,22 | 17,36 | 17,00 |
| Trésorerie de fin de saison (M€) | 238,1 | 253,9 | 49,0 | 48,3 |
| Points par course (2 voitures) | 20,85 | 21,42 | 2,21 | 2,42 |
| Place moyenne à l'arrivée | 5,57 | 5,47 | 13,82 | 13,49 |
| Abandons (%) | 6,2 | 6,0 | 9,8 | 9,4 |
| Ordres acceptés par course | — | 0,67 | — | 1,07 |

**Défavorables** : chez Mercédes, le meilleur pilote ne marque pas plus (−2,0 ± 12,6 points, place un peu moins bonne) : le gain va au
second. Chez Haass, la trésorerie et, en 2027, la place du championnat ne s'améliorent pas.

Indicateurs de grille (champions différents, écuries victorieuses, écarts 1er-2e, victoires du champion), détail par saison et par
graine : `tableaux.md`. À noter : l'écart 1er-2e constructeurs monte chez « Mercédes appliqué » (107 points contre 84 avec l'IA), ce qui
va dans le sens d'un champion plus détaché ; 12 parties, à confirmer.

## Causes probables (non vérifiées)

- « Tout délégué » si bas : une course non regardée suit un plan simple sans réaction (D-262) et ne reçoit pas les consignes d'équipe de
  l'IA ; le manager du joueur remplace aussi le team principal. La part de chacun n'est pas mesurée.
- « Assisté » à peine au niveau de l'IA : le stratège propose moins d'une décision par course chez Mercédes, un peu plus d'une chez Haass.
  Le joueur retrouve les réactions de l'IA, sans plus.

## Limites

- 12 graines et 3 saisons : un écart de moins d'environ 5 % (tête) ou 15 % (milieu) ne se distingue pas du hasard. Beaucoup
  d'indicateurs sont comparés : un « significatif » isolé peut être dû au hasard.
- La règle de pneus est suivie parfaitement, à chaque course, pour les deux pilotes. Un vrai joueur peut oublier de la retirer.
- Le joueur simulé ne développe pas lui-même la voiture : ce n'est pas une mesure du « joueur complet ».
- Écuries non mesurées : les neuf autres. Saisons au-delà de 2029 et changement de règlement de moyen terme non couverts.
- La copie du code utilisée est identique à `src/` à la fin de la mesure.

## Observation en marge (lue dans le code, non rencontrée ici)

Au renvoi du joueur (`src/engine/systems/economie/index.ts`, `licencierTeamPrincipal`), rien n'efface `consignesCourse` : une consigne de
pneus laissée par le joueur resterait appliquée par l'IA qui reprend l'écurie. À vérifier par un test.

## Pistes (à décider par l'orchestrateur et le porteur, rien n'est tranché)

1. Mesurer ce qui fait tomber « tout délégué » sous l'IA (plan simple, consignes d'équipe, manager), avec les paramètres de laboratoire
   `course.planSimpleJoueur` et `course.consignesJoueur`.
2. Si le porteur veut un écart plus net : plus de saisons et de graines avant tout réglage.
