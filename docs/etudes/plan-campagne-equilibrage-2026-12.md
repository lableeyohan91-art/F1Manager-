# Plan de la grande campagne d'équilibrage (après les phases 12 et 13)

Date : 08/12/2026. Statut : **proposition, à valider par le porteur avant tout réglage**. Référence de départ : version 1.62.

## 1. Pourquoi maintenant

La méthode D-095 prévoit de grandes campagnes d'équilibrage après les phases 8, 12 et 13. Les phases 12 (voitures) et 13 (courses) sont terminées. Jusqu'ici, on a seulement mesuré, sans recaler (D-120). Les valeurs « provisoires » se sont accumulées, et certains objectifs ne sont pas atteints. Une campagne d'ensemble évite de corriger un défaut à un endroit et d'en créer un autre ailleurs.

## 2. Ce que disent les mesures aujourd'hui (10 graines × 10 saisons, version 1.60)

Indicateurs qui ont un objectif :

| Indicateur | Valeur | Objectif | Saisons dans l'objectif |
|---|---|---|---|
| Vainqueurs de Grand Prix différents par saison | 8,0 | 3 – 8 | 60 % |
| Écuries victorieuses par saison | 5,9 | 2 – 5 | **40 %** |
| Part des victoires de l'écurie dominante | 40 % | 35 – 80 % | 63 % |
| Taux d'abandon par départ | 7 % | 5 – 15 % | 97 % |
| Écart de performance 1re–dernière voiture (% du tour) | 1,17 | 1,5 – 4 | **26 %** |
| Champions pilotes différents sur 10 saisons | 6,2 | 3 – 7 | 80 % des séries |
| Saisons où la dernière écurie marque au moins 1 point | 85 % | 40 – 90 % | — |
| Séries de 10 saisons avec 5 titres constructeurs consécutifs | 10 % | 0 – 25 % | — |

**Constat principal : la grille est trop serrée.** L'écart entre la meilleure et la moins bonne voiture (1,17 %) est sous l'objectif trois saisons sur quatre. Résultat : trop d'écuries gagnent des courses (5,9 par saison, alors qu'en vraie F1 on en compte 3 ou 4), et trop de pilotes différents sont champions. Beaucoup d'autres symptômes en découlent probablement. C'est donc le premier chantier.

Autres points en attente, relevés dans les décisions :

- **Course** :
  - le stratège perd encore à Yas Marinna (+0,8 place) ;
  - la défense seule ne rapporte rien en duel (objectif « défense > 0,2 place » non atteint) ;
  - un peu moins de stratégies différentes par course depuis D-285 (4,48 → 4,13).
- **Développement des voitures** : valeurs provisoires de D-273 (évolution ambitieuse, plafond et programme de compréhension).
- **Économie** : « piège de la pauvreté » (chantier 2, leviers A, B, C). Une écurie pauvre peut-elle remonter ? Pas mesuré récemment.
- **Marché** : indemnités de rachat multipliées par 6 avec les coups précoces (D-287) ; prix des moteurs clients (D-254) jamais mesuré.
- **Joueur face à l'IA** : l'objectif de D-260 est qu'un joueur attentif marque au moins 10 % de points de plus que l'automatique. À remesurer avec toutes les nouveautés.

## 3. Méthode (règles D-076, D-095)

1. **Référence figée** : version 1.62, conservée telle quelle (copie du dépôt et résultats bruts), pour comparer à mécanique égale.
2. **Un lot à la fois**, dans l'ordre du §4. Chaque lot :
   - cherche la cause avant de toucher à un réglage ;
   - modifie peu de coefficients, tous rangés dans `src/engine/balance/`, avec leur unité ;
   - mesure avant/après sur les mêmes graines : équilibrage 10 × 10 pendant la recherche, 100 graines × 10 saisons pour valider le lot ;
   - présente **tous** les indicateurs suivis, défavorables compris, et pas seulement ceux du lot ;
   - passe la suite complète des tests, puis donne une version publiée.
3. **Aucun bonus caché pour l'IA**, aucun résultat forcé. Seule exception, déjà décidée : l'usure du succès (D-140).
4. Je te soumets un lot quand il touche à l'identité du jeu, par exemple si les petites écuries deviennent nettement plus faibles. Les simples réglages de valeurs provisoires sont faits et rapportés.
5. Les objectifs non atteints sont signalés tels quels. Le provisoire est distingué du définitif.

## 4. Les lots, dans l'ordre

| Lot | Sujet | Question posée | Outils de mesure |
|---|---|---|---|
| **1** | Hiérarchie des voitures | Pourquoi l'écart 1re–dernière reste à 1,2 % ? Rattrapage trop fort, convergence des règlements, développement (D-273) ? | équilibrage, `tendances-voitures`, `diagnostic-hierarchies`, `analyse-rattrapage` |
| **2** | Course | Stratège à Yas Marinna, défense en duel, variété des stratégies, part du hasard | `yas-marina-strategies`, `banc-duels`, `banc-course-complet`, `mesure-hasard` |
| **3** | Économie | Une écurie pauvre peut-elle remonter en 5 à 10 saisons ? Finances des clientes moteur | `diagnostic-finances`, `trajectoire-ecurie`, `diagnostic-cadillac` |
| **4** | Marché et carrières | Indemnités, coups précoces, stars, retraites, durée des contrats | `diagnostic-marche`, `mesure-stars`, `retraites-pilotes` |
| **5** | Joueur face à l'IA | Un joueur attentif gagne-t-il au moins 10 % de points ? Le jeu est-il trop facile ou trop dur ? | `joueur-contre-ia`, `robustesse-joueur`, `analyse-joueur-ia` |

Le lot 1 vient en premier, parce qu'il change presque tous les autres chiffres.

## 5. Questions pour toi avant de commencer

1. **L'objectif « écart 1re–dernière voiture de 1,5 à 4 % » est-il toujours le bon ?** En vraie F1, l'écart était d'environ 1 à 1,5 % en 2024–2025, et il devrait grandir avec le règlement 2026. Je propose de **garder 1,5 – 4 %**, parce qu'un jeu a besoin d'une hiérarchie lisible, mais c'est ton choix.
2. **Écuries victorieuses par saison : 2 à 5.** Je propose de garder cet objectif. Il correspond à la vraie F1 récente.
3. **Ordre des lots** : d'accord pour commencer par la hiérarchie des voitures ?
4. **Ton rythme de relecture** : un rapport court à la fin de chaque lot (recommandé), ou un seul rapport complet à la fin ?

## 6. Durée et livrables

- Environ une à deux sessions par lot. Chaque lot donne une version publiée et un rapport dans `docs/rapports/campagne-p13/lot-N/`.
- À la fin : rapport de synthèse, avec le tableau complet de tous les indicateurs (1.62 contre version finale) et la liste des objectifs non atteints.
