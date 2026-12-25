# Audit final du 25/12/2026 — contrôle qualité (lecture seule)

Version contrôlée : 1.99.28. Aucun fichier de `src/` ni de `tests/` modifié.

## Ce qui a été fait

- Lecture des changements du moteur depuis la 1.99.20 (`git diff be3625c..HEAD`), et d'une partie de ceux de l'interface (accueil, course en direct, graphique météo).
- Recherche des sources non déterministes, des imports interdits, des branches propres au joueur, des fuites d'information ; lecture des principales validations de commandes.
- `npx tsc --noEmit -p .` : aucune erreur. `npm run purete` : OK. 12 fichiers de tests ciblés : 21 tests sur 21 réussis. Suite complète non lancée.
- Sondes dans `/tmp/claude-0/s/001481905409/scratchpad/audit-qa/` (dossier temporaire, susceptible de disparaître).

Aucun défaut bloquant trouvé.

## Important

### 1. Qualifications : envoyer une voiture en piste change des temps déjà affichés (vérifié, reproduit)

- Où : `src/engine/systems/saison/qualif-chrono.ts`, ligne `const ff = tirage(`${f.pilote}|q${s + 1}|s${i}`)`.
- Cause : le hasard d'un tour (erreur, gêne, aléa) est repéré par le rang `i` de la sortie dans la liste de **toutes** les sorties de la séance. Une sortie ajoutée par le joueur décale le rang des sorties suivantes, donc leur tirage.
- Scénario : pendant Q1, à 300 s, le joueur envoie une de ses voitures. Les temps déjà bouclés par d'autres pilotes changent (par exemple −5,23 devient −5,42 sur l'échelle interne, en % du tour). Le joueur peut ainsi « relancer les dés » de la grille.
- Mesure : `sonde2.ts`, 10 essais sur 24. Les heures de départ ne changent pas, seuls les temps.
- Piste de correction essayée sur une copie (`sonde2d.ts`) : repérer le tirage par le rang de la sortie **du pilote** : 0 essai sur 24. Elle change les tirages des parties existantes, et il faudrait un test.

### 2. Course : une consigne d'équipe donnée en direct change le passé (vérifié, reproduit)

- Où : `src/engine/systems/saison/course-piste.ts`, fonction `projeter` (vers la ligne 878). La correction 1.99.28 filtre les ordres futurs, pas `consignesEquipe`.
- Scénario : à la mi-course, le joueur donne la priorité à un pilote au tour suivant. Les stratèges des tours précédents « connaissent » cette consigne dans leurs projections ; en rejouant la course, les tours déjà vus changent.
- Mesure : `sonde1.ts`, 2 essais sur 32 (graine 8). Sur une copie, en ne gardant dans la projection que les consignes d'effet au plus au tour `e.tour + 1` (`sonde1b.ts`) : 0 sur 32.
- Test insuffisant : `tests/ordre-futur-cache.test.ts` ne couvre que la demande d'arrêt.

### 3. L'écran de préparation des qualifications révèle le défaut caché d'une pièce (vérifié à la lecture)

- Où : `src/ui/jeu/PreparationQualif.tsx:129`, `class={abimee || x.fragile ? 'alerte' : ''}`, avec `.prep-pieces td.alerte { color: #ff6b6b }` (`jeu.css:785`).
- Scénario : une pièce porte un défaut de fiabilité caché (censé être découvert aux essais libres ou en course). La case affiche « bon » écrit en rouge.

### 4. Les stratèges connaissent la vraie usure des pneus dans leurs projections (vérifié à la lecture, effet non mesuré)

- Où : `course-piste.ts`, `usureBase(p)` = `fBase` (vraie usure), utilisé par `tempsDuTour` et `nouveauTrain` pendant une projection. Seule la vie du train déjà monté est remplacée par l'estimation (`fEstime`) dans `projeter`.
- Effet : la perte par tour d'usure, et les trains neufs imaginés, reposent sur la valeur réelle pour toutes les voitures, rivales comprises. Vaut pour l'IA comme pour les propositions faites au joueur. Le commentaire de `projeter` annonce le contraire (« la vie réelle de chaque train est inconnue »).
- Défaut ancien. Le corriger changerait les résultats : à mesurer avant.

## Mineur

5. **Réserve pour les casses non effacée au départ du joueur** (vérifié à la lecture). La 1.99.26 efface consignes, style et essais, mais pas `finances.reserveCassesMEUR` (de 0 à 5 M€), qu'aucune décision de l'IA ne modifie. L'IA qui reprend l'écurie garde ce réglage pour toujours. `licencierTeamPrincipal`, `quitterPoste`, `systemeSuiviJoueur`. `souffleriePartRecherche` reste aussi, mais l'IA la réécrit.
6. **Projections : les réglages déjà fixés par le joueur sont oubliés** (vérifié à la lecture, ancien). `projeter` retire les ordres passés ; `consignesDuelIA` croit alors que le joueur n'a rien fixé et remplace attaque, défense ou batterie dans la projection. Les estimations affichées peuvent être faussées.
7. **Élément mécanique neuf sans contrôle de budget** (vérifié à la lecture, ancien). `mecanique.monter` avec `unite: 'neuf'` est toujours accepté (`mecanique.ts:127-147`) : le joueur peut dépenser au-delà de son budget de pièces, alors que la décision de l'IA vérifie le budget avant. À trancher : est-ce voulu ? Non couvert par D-352, qui parle de la casse.
8. **Rang d'une pièce calculé sur sa vraie valeur** (vérifié à la lecture). `positionPiece` (`qualites.ts:66`) et le Garage (`Garage.tsx`) utilisent `efficacite`, pas `estimee`. Le joueur connaît donc la vraie place d'une pièce dès qu'elle est montée, ce qui affaiblit l'incertitude voulue par l'estimation. À arbitrer.
9. **Pilote soutenu réservé à l'IA** (`pilote-soutenu.ts:37`, `if (e.pilotee) return false`). Commenté comme prototype ; à vérifier que le levier est bien désactivé ou assumé.

## Détails

- `depenses.ts`, commentaire de `noterBudgetUtile` : « et après une commande de budget » ; l'appel n'existe que dans le système hebdomadaire.
- `conseilBudgetFabrication` : si le budget a deux décimales, la hausse annoncée « d'au moins X M€ » pourrait être trop juste de 0,05 M€ (supposé, non reproduit).
- `commandeRenommer` (`systems/demo/index.ts`) ne vérifie pas l'auteur (commande de démonstration).

## Rien trouvé sur

- `Math.random`, `Date.now`, `new Date`, `window`, `document`, imports de l'interface dans le moteur.
- Migration 66 → 67 : présente, et passée par `tests/rendement-d359.test.ts`.
- Validations des commandes lues (course, conception, fabrication, budget, marché, prolongation, sponsors, stands, politique) : auteur, écurie et nombres contrôlés.
- Volumes : détail des résultats purgé après une saison, pièces élaguées. Taille d'une sauvegarde sur plusieurs décennies non remesurée.

## Limites

Pas de suite complète, pas de simulation longue, interface non essayée à l'écran. Les validations de toutes les commandes n'ont pas été testées avec des valeurs absurdes une par une.
