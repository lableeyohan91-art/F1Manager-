# Note casse, ingénieurs de piste lot 3 et mentor — rapport de livraison (20/12/2026, version 1.99.16)

Décisions : D-340 (note casse, ex-D-239), D-341 (ingénieurs lot 3, ex-D-302), D-342 (mentor et conseil technique, ex-D-310).
Mesures **indicatives** (D-120) : elles ne valent pas campagne d'équilibrage.

## 1. Ce qui a été fait

### Note casse (D-340)

- **Un seul risque d'accident**, partagé par trois usages : la course, la note affichée et le choix de l'IA (`systems/saison/casse.ts`).
  - Il dépend de la régularité, du sang-froid et du **goût du risque**.
  - S'y ajoute l'**inexpérience** : jusqu'à ×1,5 la première saison, qui s'efface avec les Grands Prix disputés.
  - Un pilote très régulier en est dispensé : c'est votre réponse « sauf certains très réguliers ».
- **Affichage** : une lettre de A à E, avec les accidents attendus par saison et leur coût en M€.
  - Elle apparaît dans la fiche du pilote et dans les rapports de recrutement.
  - Elle est distincte du niveau.
- **IA** : le score d'un pilote candidat retire le coût attendu des casses, **argent et points perdus** (votre réponse « tout »).
  - Ce coût pèse plus lourd pour une écurie pauvre.
  - Le joueur voit la même note et décide lui-même.

### Ingénieurs de piste lot 3 (D-341)

- **Promotion** : un ingénieur de piste en poste peut devenir directeur sportif.
  - Conditions : leadership ≥ 12 et 35 ans ou plus.
  - Il est jugé sur son niveau **attendu à ce poste**.
- **L'ingénieur suit son pilote** :
  - Quand un pilote signe ailleurs, son ingénieur de piste peut le suivre. Il faut une synergie d'au moins 50 (« Binôme soudé »). Son envie dépend de l'affinité, de l'ambition et de la loyauté.
  - Il dépose alors une candidature.
  - Chez le joueur, la décision arrive dans la boîte de réception : « X souhaite suivre Y chez vous », avec les boutons L'engager / Refuser.
  - Une écurie IA l'accepte s'il vaut mieux que son ingénieur le plus faible.
- **Vrais ingénieurs**, aux noms altérés :
  - 7 ingénieurs et 7 binômes célèbres en données (`personnes.csv`, `binomes.csv`). La synergie de départ va jusqu'à 85 selon l'ancienneté du binôme.
  - L'histoire commune Hammilton–Bonington est ajoutée dans `histoires.csv`.
- **Marché** : un ingénieur qui a déjà travaillé avec un pilote de l'écurie apporte un petit bonus (« binôme déjà formé »).
  - La fiche affiche « A déjà travaillé avec … ».

### Mentor et pilote de référence (D-342)

- **Mentorat gradué et visible**. Son intensité dépend de :
  - l'écart de niveau ;
  - l'expérience du mentor (4 à 10 saisons) ;
  - l'affinité ;
  - une rivalité, qui le divise par deux.
- Le palier (fort, moyen ou faible) s'affiche dans la fiche.
- Événements de début et de fin, avec le motif : départ, élève qui dépasse son mentor, rivalité ou relation dégradée.
- **Pilote de référence, version « informé »** :
  - le pilote le plus expérimenté et le plus à l'écoute technique **réduit l'erreur d'estimation** des pièces conçues ;
  - il ne donne aucun gain de vitesse ;
  - à l'écran : « Avis de X pris en compte ».
- Sauvegarde : format **66** (migration 65 → 66 sans changement de données).

## 2. Conditions de mesure

- 16 graines × 10 saisons, mêmes graines et mêmes mécaniques des deux côtés.
- **Avant** = version 1.99.15 (commit 3ead0a5), référence conservée.
- **Après** = code livré (commit b00c066).
- Outils :
  - `src/cli/equilibrage.ts` pour les indicateurs généraux ;
  - `tools/mesure-d340-342.mts` pour les indicateurs propres à ces trois systèmes.
- Fichiers bruts dans ce dossier :
  - `avant.json`, `final.json` ;
  - `specifique-avant.json`, `specifique-final.json` ;
  - `specifique-seuil0.json` : variante du mentor, voir § 4.3.

## 3. Indicateurs propres aux trois systèmes

| Indicateur | Avant | Après | Lecture |
|---|---|---|---|
| Accidents par GP, débutant (< 20 GP) | 0,035 | 0,042 | +20 % : effet voulu, mais plus faible que le ×1,5 visé |
| Accidents par GP, apprenti | 0,033 | 0,034 | stable |
| Accidents par GP, confirmé | 0,031 | 0,030 | stable |
| Accidents par saison (toute la grille) | 14,2 | 14,05 | stable |
| Régularité des recrues, 3 écuries riches | 16,22 | 16,28 | stable |
| Régularité des recrues, 3 écuries pauvres | 15,89 | 16,11 | **en hausse : effet voulu** (les pauvres évitent les casseurs) |
| Âge des recrues, riches / pauvres | 26,8 / 27,1 | 26,9 / 27,2 | stable |
| Débutants recrutés, riches / pauvres | 112 / 62 | 119 / 66 | stable : les jeunes ne sont pas boudés |
| Ingénieurs qui veulent suivre leur pilote | 0 | 20 | nouveau (≈ 1 toutes les 8 saisons de grille) |
| … refusés par une écurie IA | 0 | 2 | |
| … proposés au joueur | 0 | 0 | normal : aucune écurie jouée dans la mesure |
| Binômes réunis dans une nouvelle écurie (saisons × binômes) | 5 | 68 | nouveau |
| Signatures externes de directeurs sportifs | 43 | 64 | **+49 %, défavorable** (voir § 4.1) |
| Promotions ingénieur → directeur sportif | 0 | 196 | **très fréquentes** (voir § 4.1) |
| Mentorats commencés | 0 | 1 | **le mentor ne se déclenche presque jamais** (voir § 4.2) |
| Erreur moyenne d'estimation des pièces | 0,847 | 0,740 | −13 % : effet voulu |

## 4. Points défavorables et objectifs non atteints

### 4.1 Promotions vers directeur sportif : beaucoup trop fréquentes à mon avis

- **196 promotions en 160 saisons** de grille, soit environ une par saison sur la grille.
- **Quand** :
  - une écurie IA perd son directeur sportif ;
  - ou elle le remplace lors de sa révision annuelle de l'effectif, qui est la même règle que pour tout le personnel.
- **Pourquoi l'ingénieur gagne** : il est déjà dans la maison, sans indemnité, avec un salaire modeste, et son niveau attendu au poste est correct face à un vivier de directeurs sportifs assez maigre.
- **Exemple réel, graine 1**, dès la fin de 2027 :
  - Red Bull promeut Lambiasi : son directeur sportif a été remplacé et libéré ;
  - Mercedes promeut Dudly : son directeur sportif est parti chez Cadillac ;
  - McLaren promeut Josef : son directeur sportif est parti chez Aston.
- **Conséquences** :
  - les binômes célèbres que vous venez de valider sont **cassés dès la 1re ou la 2e saison** ;
  - le poste de directeur sportif tourne beaucoup plus qu'avant, avec 64 signatures externes au lieu de 43.
- Une première correction a été faite et mesurée : le marché juge maintenant l'ingénieur sur son niveau au nouveau poste, et seul un ingénieur en poste est promu. **Elle n'a rien changé au nombre de promotions.**
- La règle appliquée est celle que vous avez validée : « dans la même règle que les autres promotions ». Je ne l'ai donc pas modifiée sans vous.

**Options :**

- **A. Laisser tel quel.** C'est vivant, mais les vrais binômes durent peu.
- **B. Promotion seulement pour combler un poste vacant**, pas lors de la révision annuelle. C'est ma recommandation : c'est l'idée « l'ingénieur expérimenté prend la place qui se libère », et ça évite que la mécanique chasse les directeurs en place.
- **C. Conditions plus dures.** Par exemple leadership ≥ 14 ou 40 ans, à mesurer.
- B et C peuvent se combiner.

### 4.2 Le mentor ne se déclenche presque jamais

- **Constat** : 1 seul mentorat en 160 saisons.
- **Cause** : il faut une affinité d'au moins 0,2 entre les deux coéquipiers. Or, dans le jeu, l'affinité entre coéquipiers reste presque toujours proche de 0.
  - L'**ancienne** règle (mentor fixe, invisible) utilisait le même seuil d'affinité : **elle ne se déclenchait donc pas non plus**.
  - Ce n'est donc pas une régression, mais un défaut ancien que la nouvelle mesure révèle.
- **Variante mesurée avec un seuil à 0**, sur les mêmes graines (`specifique-seuil0.json`) :
  - 666 mentorats commencés, environ 7 en cours par saison sur la grille ;
  - progression des jeunes avec mentor : +0,47 point par saison, contre +0,40 sans mentor, soit environ +17 % ;
  - le reste est inchangé.

**Options :**

- **A. Seuil à 0** : il suffit de ne pas être en mauvais termes. Le mentor existe vraiment. C'est ma recommandation.
- **B. Seuil intermédiaire**, par exemple 0,05, à mesurer.
- **C. Laisser à 0,2** : le mentor reste quasi absent.
- **Remarque** : la variante seuil 0 n'a été mesurée que sur les indicateurs propres à ce lot, pas sur l'équilibre général. L'effet sur les jeunes reste modeste, je ne m'attends pas à un risque de dynastie, mais il faudra le vérifier.

### 4.3 Note casse : l'effet sur les débutants est plus faible que prévu

- La fiche visait jusqu'à ×1,5 d'accidents en première saison. On mesure **+20 %** chez les moins de 20 GP.
- Raisons :
  - l'effet décroît vite ;
  - les très réguliers en sont dispensés ;
  - la classe « débutant » mélange des pilotes de première et de deuxième saison.
- Ce n'est pas un bug. Je propose de ne rien changer avant la campagne d'équilibrage (D-095).

## 5. Indicateurs généraux (tous, sans sélection)

Les valeurs sont des moyennes par saison ou par graine, telles que l'outil les produit.

| Indicateur | Avant | Après |
|---|---|---|
| vainqueurs | 8,09 | 8,18 |
| ecuriesVictorieuses | 5,99 | 6,10 |
| partDominante | 0,381 | 0,383 |
| abandons | 0,0741 | 0,0731 |
| ecartPerf | 1,139 | 1,139 |
| ecartP1P2 | 56,5 | 54,9 |
| leaders | 3,74 | 3,63 |
| doubles | 1,89 | 2,01 |
| correlation | 0,637 | 0,651 |
| progression | 2,30 | 2,22 |
| inattendus | 2,72 | 2,68 |
| pluie | 1,5 | 1,5 |
| champions | 5,81 | 5,44 |
| championsC | 5,44 | 5,13 |
| serieTitres | 2,56 | 2,31 |
| sansVictoire | 0,50 | 0,19 |
| remontees | 14,6 | 13,0 |
| changementsEtage | 4,37 | 4,18 |
| sansChangementEtage | 0,021 | 0,035 |
| derniereMarque | 0,888 | 0,869 |
| **dynasties** | **0** | **0** |
| derniereManche | 0,331 | 0,356 |
| retournement | 0,056 | 0,063 |
| duo | 0,081 | 0,050 |
| lutteCoequipiers | 0,031 | 0,013 |
| lutteInter | 0,300 | 0,344 |
| serrees | 0,113 | 0,125 |
| dominations | 0,106 | 0,131 |
| ecartInter | 58,5 | 57,3 |
| serreesC | 0,181 | 0,206 |
| dominationsC | 0,175 | 0,150 |
| serreesCoeq | 0,119 | 0,131 |
| dominationsCoeq | 0,100 | 0,113 |
| coeqTotal | 0,431 | 0,428 |
| coeqComp | 0,235 | 0,231 |
| coeqForme | 0,0204 | 0,0203 |
| coeqAlea | 0,356 | 0,355 |
| coeqPartComp | 0,300 | 0,294 |
| coeqPartForme | 0,0025 | 0,0024 |
| coeqPartAlea | 0,702 | 0,708 |

Les 44 indicateurs de mobilité des positions (`posP_*` et `posC_*`) sont détaillés dans `avant.json` / `final.json`. Ils bougent peu. Les plus grands écarts :

- posC_ecM : 35,4 → 33,4 ;
- posC_ecB : 21,0 → 22,7 ;
- posP_depl : 1,72 → 1,78 ;
- posP_dispRH : 0,505 → 0,537.

Les parts de mobilité (mob25/50/75) bougent de moins de 0,01.

**Lecture franche** :

- **Pas de dynastie** : c'est votre priorité, elle est respectée.
- **Défavorables** :
  - champions différents : 5,81 → 5,44 ;
  - séries de titres : 2,56 → 2,31, ce qui est plutôt favorable à l'incertitude ;
  - remontées : 14,6 → 13,0 ;
  - saisons de pilotes dominées : 0,106 → 0,131 ;
  - corrélation voiture/résultat : 0,637 → 0,651.
- **Favorables** :
  - écuries sans victoire : 0,50 → 0,19 ;
  - vainqueurs différents : 8,09 → 8,18 ;
  - dominations chez les constructeurs : 0,175 → 0,150.
- Tous ces écarts sont petits par rapport au bruit habituel à 16 graines. Je ne les attribue à aucun mécanisme précis.
- **Mesures provisoires** (D-120).

## 6. Décisions demandées au porteur

1. **Promotions vers directeur sportif** : A, B (recommandé), C, ou B + C ?
2. **Seuil d'affinité du mentor** : A (0, recommandé), B (0,05) ou C (laisser 0,2) ?
3. (Rappel, toujours en attente) **Yas Marinna** : A (laisser), B (finir l'enquête, recommandé) ou C (corriger le calcul) ?
