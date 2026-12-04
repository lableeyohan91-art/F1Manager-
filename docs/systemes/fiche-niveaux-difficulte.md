# Fiche — Niveaux de difficulté (04/12/2026)

Statut : **proposition, à valider par le porteur** (D-264, À DISCUTER). Aucun code avant validation.

Demande du porteur (04/12, dictée) : « est-ce qu'on n'a pas fait une IA trop forte finalement, et est-ce qu'on devrait du coup faire
plusieurs niveaux de jeu ? » ; « tu peux faire la fiche […] et on n'améliore pas pour l'instant les ordres de l'IA. Le but, c'est pas que
ça donne toutes les réponses. »

## 1. Constat

| Mesure (nuit du 03/12, 3 saisons × 10 graines, points par saison) | Mercedes | Alpine | Haas | Audy |
|---|---|---|---|---|
| Écurie menée par l'IA | 391 | 128 | 46 | 51 |
| Joueur qui suit les conseils affichés (programme de test) | 360 (−8 %) | 139 (+8 %) | 53 (+16 %) | 36 (−30 %) |
| Joueur qui délègue tout (courses simulées) | 377 (−4 %) | 100 (−22 %) | 38 (−17 %) | 45 (−12 %) |

L'IA n'a aucun bonus : elle a les mêmes commandes et les mêmes informations que le joueur. Elle se trompe déjà selon la compétence de son
personnel (muret : D-260 A2 ; développement : D-260 B). Mais elle prend ses décisions à chaque tour, sans fatigue ni distraction : pour
un joueur qui découvre le jeu, elle est exigeante. Les conseils affichés au joueur **restent volontairement incomplets** (porteur, 04/12) :
ils ne doivent pas donner toutes les réponses.

## 2. Principe

Le niveau de difficulté règle **la qualité des décisions du personnel des écuries de l'IA**, rien d'autre :

- il ne touche **jamais** aux voitures, aux pilotes, à l'argent, au hasard des courses ni aux règles ;
- il est **choisi et affiché** : c'est un réglage de la partie, connu du joueur, pas un bonus caché. C'est une exception à la règle
  « mêmes règles pour le joueur et l'IA », du même ordre que l'usure du succès (D-140), et elle doit être validée comme telle ;
- il s'appuie sur des erreurs qui **existent déjà** dans le moteur. On ne crée pas de nouveau comportement, on règle leur fréquence.

## 3. Les trois niveaux proposés

| Niveau | Pour qui | Effet sur l'IA |
|---|---|---|
| **Facile** | Découvrir le jeu | Le personnel de l'IA se trompe environ **deux fois plus** qu'aujourd'hui |
| **Normal** | La plupart des parties | Il se trompe environ **une fois et demie plus** qu'aujourd'hui |
| **Difficile** | Le défi | **Comme aujourd'hui** (aucun changement) |

Les multiplicateurs (2 ; 1,5 ; 1) sont des valeurs de départ, à recaler par la mesure (§6).

## 4. Ce que le niveau règle (leviers existants)

| Domaine | Décision de l'IA concernée | Réglage existant | Effet en Facile |
|---|---|---|---|
| Course | Le muret met à jour les consignes de lutte (batterie, attaque, défense) | `MURET.reaction*` (course.ts) | Plus souvent un tour de retard |
| Course | Le muret voit l'occasion d'un arrêt sous voiture de sécurité | `MURET.neutralisation*` | Occasion manquée plus souvent |
| Course | Le stratège choisit le nombre d'arrêts et le moment | `STRATEGE.bruitParCompetence` | Erreur de choix plus grande |
| Course | Passage aux pneus pluie | délai météo du muret (`STYLES_STRATEGIE.*.meteoDelai`) | Réaction plus tardive (le délai propre au pilote ne change pas) |
| Développement | Choix du concept et des évolutions | `IA_ERREURS.intensite` (monoplaces.ts, D-260 B) | Mauvais paris plus fréquents |

Une seule formule pour tous : **erreur de l'IA = erreur actuelle × multiplicateur du niveau**. Les coefficients vont dans un nouveau
fichier `src/engine/balance/difficulte.ts`, nommés et commentés.

Ne sont **pas** touchés dans cette première version : le marché des pilotes, les contrats, les finances, les qualifications. On pourra
les ajouter plus tard si la mesure montre que la course et le développement ne suffisent pas.

## 5. Interface et sauvegarde

- Choix du niveau à l'écran « Nouvelle partie », Normal par défaut.
- Le niveau est rappelé dans les options et sur l'écran de fin de saison (« partie en Difficile »).
- Une **partie déjà commencée** reste au niveau Difficile, c'est-à-dire exactement le jeu d'aujourd'hui.
- Le niveau est enregistré dans la sauvegarde : nouveau format, migration et test (règle du projet).
- Le moteur reste pur : le niveau fait partie de l'état de la partie, il n'est lu que par les formules ci-dessus.

## 6. Mesures de contrôle et objectifs

Pour chaque niveau : joueur contre IA (4 écuries, 3 saisons × 10 graines) et hiérarchie sur 10 saisons × 10 graines. Comparaison avec
la référence actuelle (= Difficile), mêmes graines, tous les indicateurs (D-076).

| Indicateur | Facile | Normal | Difficile |
|---|---|---|---|
| Joueur qui suit les conseils face à l'IA | +25 % ou plus | +10 % ou plus (objectif D-260) | environ 0 (actuel) |
| Joueur qui délègue face à l'IA | environ 0 | environ −5 % | actuel (−4 à −22 %) |
| Champions différents en 10 saisons | 3 à 7 | 3 à 7 | 3 à 7 |

**Limite à connaître** : le « joueur qui suit les conseils » est un programme de test, pas un vrai joueur. Les conseils restant
volontairement incomplets, il sous-estime ce qu'un joueur qui réfléchit peut faire. Les vraies parties du porteur serviront à recaler.

**Risque** : si l'IA se trompe davantage, c'est tout le monde de l'IA qui change, y compris la lutte entre les écuries de l'IA. Par exemple,
les grosses écuries pourraient perdre plus souvent leurs titres. La mesure de la hiérarchie sur 10 saisons le vérifiera.

## 7. Questions au porteur

1. **Domaines délégués** : quand le joueur délègue un domaine à son personnel, ce personnel suit-il le niveau de difficulté ?
   - Oui : il se trompe autant que celui de l'IA. Déléguer reste neutre, quel que soit le niveau.
   - Non : il se trompe comme aujourd'hui, donc plus que l'IA en Facile et en Normal. Ce serait une incitation à décider soi-même.
   - **Ma recommandation : oui.** C'est plus juste, et D-260 a posé la règle que le personnel du joueur et celui de l'IA suivent la même
     règle.
2. **Changer de niveau en cours de partie** : autorisé entre deux courses, ou bloqué pour la partie entière ? Ma recommandation :
   autorisé, et l'historique de la partie garde la trace des niveaux joués.
3. **Niveau par défaut d'une nouvelle partie** : Normal, comme proposé, ou Difficile ?
4. **Noms des niveaux** : Facile, Normal et Difficile te conviennent ?

### Réponses du porteur (04/12, dictées)

1. **Oui** : le personnel à qui le joueur délègue suit le niveau (« on peut faire ça »).
2. **Changement autorisé entre chaque week-end de course** (« on peut le changer quand on veut entre chaque week-end de course »).
3. **Niveau par défaut = le niveau actuel.** Question en retour : le niveau actuel est-il le Normal ou le Difficile ? (« c'est ça la vraie
   question »). En attente.
4. **Oui** : 3 niveaux.
