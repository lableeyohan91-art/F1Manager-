# Fiche de conception D-328 : que les moyens comptent à long terme

Statut : **ABANDONNÉE** (porteur, 14/12 : « Non, la priorité, c'est bien d'éviter les dynasties », puis « Abandonner D-328 »). Fiche conservée pour mémoire ; aucun code écrit. Suite de l'étude D-327 (`docs/rapports/grille-serree/rapport.md`).

Porteur (14/12) :
- « oui » au chantier, et fiche de conception maintenant ;
- objectif d'écart entre la 1re et la dernière voiture **gardé à 1,5 – 4 %** ;
- dépassement de la frontière **assumé** (glossaire corrigé, D-327).

## 1. Le problème, en une phrase

Aujourd'hui, au bout d'environ 4 saisons, toutes les écuries ont les mêmes moyens utiles. La vitesse des voitures ne dépend alors plus de la gestion : l'ordre est tiré au hasard à chaque réforme, et l'écart entre les voitures vient surtout du hasard. Dans un jeu de gestion, bien gérer son écurie doit se voir sur la piste, sans pour autant ramener les dominations sans fin que D-183 a voulu effacer.

## 2. Ce qui existe (ce qui fait converger)

Mesures de D-327, 12 graines × 10 saisons :

| Mécanisme | Où | Effet mesuré |
| --- | --- | --- |
| **Effectif utile plafonné** : l'IA vise 3 projets × 45 ingénieurs par pôle ; au-delà, un ingénieur ne sert à rien (pas de 4e projet) | `IA_EFFECTIFS`, `PROJETS.emplacementsMax`, `PROJETS_PAR_POLE` | Écart-type de l'effectif aéro + conception : 53 → 1,8 (2027 → 2036) |
| **Cadres qui convergent** : un cadre faible progresse 8 fois plus vite qu'un bon (+1,09 contre +0,13 par an) | carrières (lot 4, D-295) | Écart entre écuries 6,7 → 3,8 |
| **Rattrapage des motoristes** : 15 % de l'écart au meilleur par an | `MOTORISTE_RATTRAPAGE` (D-183) | Écart-type du niveau moteur 2,3 → 0,5 |
| **Frontière qui sature** : `5 + 18 × (1 − exp(−savoir / 18))`, presque plate au-delà de 50 points de savoir | `FRONTIERE` (D-292) | Écart-type de la frontière 2,0 → 0,9 |
| **Développement en part de l'écart restant**, avec rattrapage d'ère (× 3 au plus), copie des pièces et diffusion du savoir | `PROJETS`, `RATTRAPAGE_ERE` (D-248), `COPIE_PIECES`, `DIFFUSION` (D-183) | Les 3 dernières voitures gagnent 1,5 à 2 fois plus dans la saison que les 3 premières |
| **Pneus et fiabilité** : rattrapage de 2 % par mois vers la meilleure | `CARACS_ABSTRAITES` | à mesurer |

Résultat : la corrélation entre l'indice de la voiture et les moyens de l'écurie (effectif, cadres, savoir) passe de +0,6 / +0,8 en 2027 à **environ 0 dès 2032**. D'une saison à l'autre, l'ordre se garde à +0,52 sous le même règlement, mais à **+0,08 après une réforme** (presque du hasard).

## 3. Ce qu'on veut obtenir (objectifs du chantier, à valider)

| Indicateur | Aujourd'hui (1.99.3) | Objectif proposé |
| --- | --- | --- |
| Écart 1re–dernière voiture | 1,67 %, dans l'objectif 47 % des saisons | **1,5 – 4 %** (porteur), dans l'objectif **au moins 70 %** des saisons |
| Corrélation voiture ↔ moyens, toutes saisons | +0,6 puis ≈ 0 | **au moins +0,4** chaque saison (jamais +0,9 : le hasard et les bons choix doivent garder une place) |
| Ordre gardé d'une saison à l'autre, même règlement | +0,52 | +0,6 à +0,8 |
| Ordre après une réforme | +0,08 | **+0,3 à +0,5** : la réforme rebat les cartes, mais les écuries qui l'ont préparée et les mieux armées s'en sortent mieux |
| Écuries victorieuses par saison | 5,4 | 2 – 5 (objectif actuel) |
| Champions pilotes différents sur 10 saisons | 5,8 | 3 – 7 (objectif actuel) |
| Séries de 5 titres constructeurs consécutifs | 13 % | 0 – 25 % (objectif actuel) |
| Écuries 8e ou pire en 2027 qui atteignent le top 5 en 10 saisons | 75 % (D-294) | **au moins 50 %** : une petite écurie bien gérée doit pouvoir monter |

Les deux derniers objectifs ne sont jamais négociables (D-183) : pas de retour des dynasties, et une petite écurie doit pouvoir réussir. Sinon, on aurait juste remplacé « le hasard décide » par « l'argent décide ».

## 4. Proposition : quatre leviers, mesurés un par un

L'idée générale : garder les mécanismes de rattrapage (ils existent dans la vraie F1), mais faire que **la qualité de l'organisation** fixe ce qu'une écurie peut atteindre. La qualité de l'organisation, ce sont les cadres, les installations, la taille et la stabilité des équipes, et la préparation des règlements. Ces moyens doivent rester différents d'une écurie à l'autre.

### Levier 1 — Un effectif utile qui n'est plus plafonné pareil pour tous

- On garde 3 projets à pleine équipe par pôle. Les ingénieurs en plus **accélèrent les projets** en cours, avec un rendement décroissant (par exemple, le 2e tiers d'équipe en plus rapporte moitié moins que le premier). Aujourd'hui, ils ne servent à rien.
- L'effectif visé par l'IA dépend de ce qu'elle peut payer sous le plafond, pas d'une cible fixe identique pour tous.
- Effet attendu : les écuries riches et bien gérées gardent plus d'ingénieurs utiles. Une écurie pauvre doit choisir où les mettre.
- Mesure préliminaire (D-327, variante « 5 projets par pôle ») : le lien entre l'effectif et la voiture remonte à +0,3 / +0,4, mais l'écart ne grandit pas seul. Il faut donc ce levier **avec** le levier 2.
- Remet en cause : rien de validé directement. Touche `IA_EFFECTIFS` et `PROJETS` (réglages provisoires).

### Levier 2 — Une frontière qui dépend aussi de l'organisation

- La frontière garde sa formule en savoir. On ajoute un **bonus d'organisation**, en points d'efficacité, absolu et jamais relatif à la grille. Il est calculé à partir :
  - des cadres techniques (directeur technique, responsables aéro et conception) au-dessus ou au-dessous d'un niveau de référence ;
  - du niveau des installations du pôle (soufflerie et CFD pour l'aéro, bureau d'études et simulateur pour la conception).
- Ordre de grandeur à mesurer : de −1,5 à +1,5 point entre les extrêmes. Aujourd'hui, l'écart de frontière entre la 1re et la dernière voiture n'est plus que d'environ 1 point.
- Effet attendu : deux écuries au même savoir n'ont plus le même plafond. La mieux organisée garde une avance, même en fin d'ère.
- **Remet en cause D-292** (formule de la frontière) : c'est une remise en cause explicite, à valider.

### Levier 3 — Des cadres qui ne se rejoignent plus tous

- La progression en poste d'un cadre dépend de son **environnement** : installations, niveau du directeur technique (mentor), résultats de l'écurie. Elle ne dépend plus seulement de l'écart à son potentiel.
- Un cadre faible dans une petite écurie progresse moins vite qu'aujourd'hui. Le même cadre dans une grande écurie progresse plus. Et les bons cadres ont envie d'aller dans les écuries qui les font progresser : le marché l'a déjà pour les pilotes (D-216).
- Effet attendu : l'écart entre les cadres des écuries reste de 5 à 6 points, au lieu de 3,8 en 2037.
- Remet en cause : **D-295** (lot 4, « rien changé »). Touche les carrières (phase 6a, « environnement » déjà prévu dans la fiche, à relire).

### Levier 4 — Moins de hasard à chaque réforme, plus de préparation

- Aujourd'hui, l'ordre après une réforme est presque tiré au sort (+0,08). On veut que la **préparation** compte plus : le savoir préparé pour le règlement futur et la vision du directeur technique.
- Pistes, à choisir après mesure :
  - (a) le bruit de perception des familles d'architecture baisse avec la préparation (le mécanisme existe déjà, son poids est peut-être trop faible) ;
  - (b) la qualité de la reconception dépend du bonus d'organisation du levier 2 ;
  - (c) le déficit de compréhension de l'année de réforme dépend davantage de la préparation, moins du tirage.
- Remet en cause : D-170 et D-273 (paysage des architectures, déficit de compréhension), selon la piste retenue.

### Ce qu'on ne touche pas (sauf décision contraire)

- La copie des pièces et la diffusion du savoir (D-183). L'étude montre qu'elles ne sont pas la cause principale.
- Le rattrapage d'ère (D-248). On le remesure à la fin : si les leviers 1 à 3 creusent trop l'écart, c'est lui qui le tempère.
- Le rattrapage des motoristes. Le moteur pèse peu dans l'écart (D-327) ; il est à revoir seulement si les mesures le montrent.
- Le dépassement de la frontière, désormais assumé (D-327).

## 5. Critique (franche)

- **Risque principal : le retour des dynasties.** Si l'organisation fixe le plafond et que les riches ont la meilleure organisation, la boucle « gagner → attirer les meilleurs → gagner » peut repartir. Garde-fous existants : l'usure du succès (D-140), le plafond budgétaire et les restrictions de soufflerie selon le classement. Garde-fou à prévoir : un bonus d'organisation à rendement décroissant, et des cadres qui vieillissent et partent. L'indicateur « séries de 5 titres » doit rester sous 25 %.
- **Risque pour les petites écuries.** Le levier 3 peut piéger les petites écuries (piège de la pauvreté, chantier 2). Il faut que la petite écurie ait une voie pour monter : un cadre de talent recruté au bon moment, une réforme bien préparée. On mesure donc aussi le passage des 8e et pires vers le top 5.
- **Le levier 1 seul ne suffit pas** (mesuré). Le levier 2 est le cœur du chantier ; il remet en cause D-292.
- **Coût.** C'est un gros chantier : 4 leviers, une campagne de mesure par levier, puis une campagne complète en 30 graines × 10 saisons. Comptez plusieurs sessions.
- **Le joueur.** Chaque levier doit se voir et se lire à l'écran. Il faudra par exemple expliquer pourquoi notre plafond de développement est plus bas (organisation), sinon le joueur subit sans comprendre. Les écrans « Usine », « Personnel » et « Conception » seront à compléter, chacun avec sa fiche.
- **Le gain n'est pas garanti.** Les variantes de D-327 montrent que le modèle converge à plusieurs niveaux. Il est possible qu'aucune combinaison raisonnable n'atteigne tous les objectifs du §3. Si c'est le cas, je le dirai et je proposerai d'abaisser les objectifs.

## 6. Plan proposé

1. **Lot 0 — mesurer en continu** : ajouter au rapport d'équilibrage les indicateurs du §3 qui manquent : corrélation voiture ↔ moyens, ordre gardé d'une saison à l'autre et après une réforme, montée des petites écuries. Puis une référence 1.99.3 en 30 graines × 10 saisons.
2. **Lot 1** — levier 2 (frontière + organisation), seul puis avec le levier 1. Mesure 12 × 10, puis 30 × 10.
3. **Lot 2** — levier 3 (cadres), mesure.
4. **Lot 3** — levier 4 (réformes), mesure.
5. **Campagne complète** : tous les indicateurs, comparés à la référence du lot 0. Le rapport présente autant les défavorables que les favorables. Ensuite viennent ta décision, puis les écrans pour le joueur.

Chaque lot est fait sur une branche, mesuré, puis présenté. Rien ne part sur le jeu sans ton accord (D-076).

## 7. Questions au porteur

1. Les **objectifs du §3** te conviennent-ils ? En particulier : un lien voiture ↔ moyens d'au moins +0,4, un ordre après réforme entre +0,3 et +0,5, et au moins 50 % des petites écuries qui montent au top 5 en 10 saisons.
2. D'accord pour **rouvrir D-292** (formule de la frontière) avec le levier 2, et **D-295** (cadres) avec le levier 3 ?
3. Pour les réformes (levier 4), ta préférence : (a), (b), (c), ou je mesure les trois et tu choisis ?
4. D'accord pour commencer par le **lot 0** (nouveaux indicateurs et référence), qui ne change rien au jeu ?
