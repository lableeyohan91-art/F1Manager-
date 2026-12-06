# D-279 et D-280 : allers-retours mesurés, panneau de duel en direct — rapport

06/12/2026, Claude Code. Mesures **indicatives** (D-120).

## 1. Les dépassements sont-ils de vrais gains de place ? (D-279)

Le porteur accepte environ 46 dépassements par course, « tant que ce n'est pas juste de l'échange de place ».

- **Mesure.** Un aller-retour est un dépassement repris par la voiture dépassée dans les 2 tours qui suivent. On ne compte que les
  dépassements en piste, sans les arrêts au stand ni les consignes d'équipe.
- **Outil.** `tools/mesure-reprises.mts`, 6 graines × 8 premières courses de la saison, mêmes courses avec les deux règles.
- **Données.** `donnees/reprises-1.54.md`.

| Règle | Dépassements en piste par course | Allers-retours par course | Part reprise dans les 2 tours |
| --- | --- | --- | --- |
| Ancien tirage | 28,0 | 0,9 | 3 % |
| Duel en face-à-face (1.54) | 27,0 | 1,5 | **6 %** |

**Lecture**

- **94 % des dépassements tiennent au moins 2 tours.** Ce ne sont pas des échanges de place.
- **Défavorable.** Le duel en face-à-face fait un peu plus d'allers-retours que l'ancien tirage (1,5 contre 0,9 par course). Un
  défenseur qui vient d'être passé repart en duel juste derrière, et peut contrer. C'est faible, mais à surveiller au calage.
- Les 8 premières courses donnent 27 dépassements par course, contre 45,7 sur la saison entière du banc. Ce sont surtout des
  circuits où l'on dépasse moins.
- **Défaut de mesure trouvé et corrigé.** Les courses imaginées par le stratège (prévisions) écrivaient dans les relevés de la vraie
  course. La table des plans du rapport D-278 était gonflée d'environ dix fois ; elle est refaite. **Le jeu n'était pas touché** : ces
  relevés ne servent qu'à la mesure.

## 2. Le panneau de duel en direct (D-280, lot 2 des duels)

Choix du porteur : quatre plans et quatre réponses ; **pas de pause**.

- Quand un de nos pilotes est en duel, un encadré apparaît dans sa carte, à droite de la course en direct. Il y en a deux si le pilote
  attaque et défend en même temps. L'encadré montre :
  - l'adversaire et la **pression** (3 ronds) ;
  - **ce que l'adversaire a joué au dernier tour**, l'information à lire ;
  - quatre boutons : Frein, Croise, Presse, Tout en attaque ; Couvre, Sortie, Rythme, Batt. en défense.
- **Le choix vaut pour le tour suivant seulement.** Sans nouveau choix, le pilote décide. S'il en existe une, c'est la consigne
  permanente de l'onglet Tactiques qui s'applique. La course ne s'arrête jamais.
- **Même commande que les autres ordres** (`course.ordre`, nouveau champ `duelTour`), avec les mêmes contrôles. L'IA passe par la même
  résolution. Elle ne se sert pas du panneau : elle décide avec la règle du pilote et du muret, comme avant.
- Les alertes de duel du journal disent maintenant « choisissez son plan d'attaque dans sa carte » au lieu de l'ancien texte
  (« attaque forte et batterie décident »).
- Capture : `panneau-duel-pc.jpg` (1280 × 720). Sur téléphone (860 × 390, vérifié), la colonne des pilotes
  défile.

**Tests.** `tests/duels-d280.test.ts` vérifie :
- le refus d'un choix invalide (« auto », mauvais plan, choix vide) ;
- qu'un choix donné à chaque tour est bien celui joué.

## 3. Ce qui n'est pas fait ni mesuré

- **Le gain d'un joueur qui lit bien l'adversaire n'est toujours pas mesuré** (objectif : +0,5 à +1 place). Il faudra un « joueur
  simulé » qui utilise le panneau tour par tour. C'est la première tâche du lot 3 (calage).
- **L'équilibre 10 × 10 n'est pas refait.** Le panneau ne change rien aux courses de l'IA, et le défaut de mesure ne touchait pas le
  jeu. La référence reste celle de la 1.54 (`docs/rapports/d278/donnees/equilibrage-apres.md`).
- Le nombre de duels (paires) par course et la valeur de la défense ne sont pas encore comptés.
