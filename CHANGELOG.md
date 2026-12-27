# Historique des modifications

## [Phase 0] — 21/11/2026

### Ajouté
- Structure documentaire du dépôt : README, CLAUDE.md, GAME_DESIGN.md, ROADMAP.md, docs/.
- Glossaire, journal des décisions (D-001 à D-039), architecture générale.
- Fiches : entités du monde, personnages en 5 couches, mémoire et relations, phases 1 à 3.
- Rapport de phase 0 pour relecture : `docs/echanges/2026-11-21-claude-rapport-phase-0.md`.

Aucun code à ce stade.

## [Phase 0] — 22/11/2026

### Modifié
- Décisions validées par le porteur : D-024, D-027 à D-035, D-037, D-038. Les 4 décisions bloquantes pour la phase 1 sont tranchées.
- Restent à discuter : D-025 et D-026 (traits et valeurs, à finaliser avec ChatGPT), D-036 (noms), D-039 (option Carrera), D-040 (fourchettes cibles de la phase 3).

## [Phase 0] — 22/11/2026 (2)

### Modifié
- Départ inspiré de la grille F1 2026 (D-041, D-042, D-047, D-048) ; D-008 remplacée.
- Nouvelle fiche `docs/systemes/donnees-initiales.md` : altération des noms, base CSV modifiable, histoire ancrée, mise en garde juridique.
- Mise à jour de CLAUDE.md, README, GAME_DESIGN, ROADMAP, glossaire, fiche phase 2.
- Nouvelles questions : D-043 à D-046.

## [Phase 0] — 22/11/2026 (3)

### Modifié
- Validées : D-043 (grille 2026 en fichier non publié), D-044 (postes non pilotes réels altérés), D-045 (circuits réels altérés), D-046 (histoire ancrée depuis 2010).

## [Phase 0] — 22/11/2026 (4)

### Ajouté
- Jeu de données `data/grille-2026/` : 11 écuries, 5 motoristes, 22 pilotes, team principals, quelques directeurs, contrats, carrières depuis 2010, palmarès 2010–2026, 24 circuits. Estimations signalées ligne par ligne.

### Modifié
- D-043 révisée (données dans le dépôt public). Nouvelles décisions à confirmer : D-049, D-030b, D-050.

## [Phase 1] — 22/11/2026

### Ajouté
- Noyau du moteur : hasard à graine par flux, calendrier, boucle hebdomadaire, événements avec causes et conservation bornée, Chronique, commandes, agenda, sauvegarde versionnée avec migration, empreinte.
- Lanceur sans écran (`npm run simuler`, `npm run rejouer`), vérification de pureté du moteur, 20 tests automatiques.
- Page web minimale (Preact) et intégration continue GitHub Actions avec publication GitHub Pages.
- Rapport `docs/rapports/2026-11-22-p1-noyau.md`.

## [Phase 2, en cours] — 22/11/2026

### Ajouté
- Chargement et validation des fichiers CSV (messages par fichier, ligne et colonne).
- Construction du monde 2027 : données de la grille 2026 + génération des couches cachées, des postes vacants, des départements, des installations et d'un réservoir de 110 personnes libres.
- Contrôles de cohérence automatiques.
- Liste de noms fictifs par nationalité (`data/commun/`).
- Interface de diagnostic v0 (écuries, personnes et leurs 5 couches, contrats, palmarès, circuits, cohérence, export JSON).
- 11 tests de plus (31 au total). Rapport `docs/rapports/2026-11-22-p2-monde.md`.

### Corrigé
- Données de la grille 2026 : points-virgules dans les colonnes de vérification, nationalités MON et THA ajoutées, potentiel d'Alonzo.

## [Phase 3] — 22/11/2026

### Corrigé
- La protection d'un événement se propage à ses causes (défaut signalé par ChatGPT).

### Ajouté
- Courbes d'âge par métier (D-051), élagage des causes (D-058), tirages locaux (D-057).
- Voitures à 7 caractéristiques (`data/grille-2026/voitures.csv`), profils de circuits.
- Saison complète : calendrier de 24 Grands Prix, résultats, classements, primes, titres, palmarès, évolution provisoire des voitures et des motoristes, chronique v1.
- Indicateurs de crédibilité et d'intérêt, rapport d'équilibrage sur 100 graines (`npm run equilibrage`).
- Diagnostic : onglets Saisons (classements, calendrier, résultats, « Pourquoi ? »), Bilan, Voitures ; boutons « Simuler 1 / 10 saisons ».
- 15 tests de plus (40 au total). Rapports `docs/rapports/2026-11-22-p3-*.md`.

## [Vérifications phase 3] — 22/11/2026

### Ajouté
- Décomposition de l'écart entre coéquipiers (compétences, forme, aléa), indicateurs de luttes pour le titre (coéquipiers / écuries différentes, retournements).
- Définition exacte du titre ouvert à la dernière manche (D-061), testée.
- Réglages d'expérience par monde (format de sauvegarde 3, migration testée) ; options `--alea`, `--param`, `--balayage-alea`, `--json`, `--reference` pour `npm run equilibrage`.
- Référence figée des résultats de la phase 3 (D-060). Rapports `2026-11-22-p3-verifications.md` et `2026-11-22-p3-balayage-alea.md`.

### Modifié
- D-054 validée (11 traits, mise en œuvre en phase 4). Proposition D-059 (poids du pilote et aléa) en attente.

## [Feuille de route] — 22/11/2026

### Modifié
- Phase 6 enrichie : écosystème de formation des pilotes (D-062), découpage proposé en 6a / 6b (D-063), questions sur les noms et les grilles juniors (D-064).
- Fiche d'orientations `docs/systemes/phase-6-cycle-de-vie-filieres.md` ; la conception de la phase 4 prévoit des contrats génériques compatibles (§12).

## [Décisions] — 22/11/2026

### Modifié
- Conception de la phase 4 validée par le porteur (D-065), sous réserve des points ouverts soumis à ChatGPT ; orientations de la phase 6 et découpage 6a / 6b validés (D-063).
- Message de synthèse pour ChatGPT : `docs/echanges/2026-11-22-claude-message-chatgpt-phases-4-6.md`.

## [Avant phase 4] — 22/11/2026

### Modifié
- Réglage B appliqué (D-059) : pilote 0,20 % par point, aléa 0,22. Réglages A, B, C archivés dans `docs/rapports/archives/`.
- Réponse de ChatGPT retranscrite (`docs/echanges/2026-11-22-chatgpt-reponse-phases-4-6.md`) ; décisions D-066 à D-073.

## [Phase 4] — 22/11/2026

### Ajouté
- Contrats génériques, 11 traits, format de sauvegarde 4 (migration testée).
- Mémoire v1 : souvenirs, relations, oubli selon les traits, résidu, saturation, réconciliation ; promesses ; réputation publique.
- Décisions par utilité (valeurs, convictions, lignes rouges situationnelles, relations, aspirations), négociations, IA des team principals, remplacement multi-écuries, réservoir.
- Interactions publiques et privées ; état émotionnel ; motivation du personnel technique → développement.
- Bac à sable mobile ; souvenirs et relations sur la fiche de chaque personne.
- Outil des dilemmes contrefactuels (`npm run dilemmes`), rapports P4 (équilibrage comparé à la référence, dilemmes).

### Constat
- Le réglage B (D-059) fait tomber « la dernière écurie marque un point » à 17 % : proposition de revenir au réglage A (D-074).

## [Feuille de route] — 22/11/2026 (2)

### Ajouté
- Phase 15 « Direction artistique et immersion » (D-080) et fiche d'orientations : clés de ressources, graine visuelle persistante, images de remplacement, optimisation mobile, packs remplaçables. Question D-079 sur les portraits des personnages inspirés du réel.

## [Campagne D-074] — 22/11/2026

### Ajouté
- Campagne de 21 réglages (100 graines × 10 saisons, mécaniques P4) et revalidation sur les graines 101–200 ; trois compromis présentés (rapport `docs/rapports/2026-11-22-p4-campagne-equilibrage.md`, tableaux et mesures archivés).
- Constats : hiérarchie et dynasties insensibles au modèle de course ; forme sans effet ; réglage B parmi les moins bons compromis.

## [Orientation compétitivité] — 22/11/2026

### Modifié
- Réglage C2 appliqué à titre provisoire (D-074 : pilote 0,15 / aléa 0,30), réglage B conservé comme référence ; nouvelle référence `docs/rapports/reference/p4-c2-reference.*`.
- Orientation fondamentale « compétitivité » (D-081) ajoutée au GAME_DESIGN (§7, principe 11) ; laboratoire d'équilibrage documenté (`docs/systemes/laboratoire-equilibrage.md`) avec les cibles du jeu final et l'état actuel ; cibles intégrées à l'outil de campagne et à la fiche de la phase 5.
- Propositions D-082 (indicateurs de tiers, mobilité, valeur des décisions) et question D-083 (départ 2027).

## [Phase 5a] — 22/11/2026

### Ajouté
- Économie de base : données financières de départ (`finances.csv`), propriétaires, comptabilité par période de 4 semaines, bilan annuel, contrôle du plafond et sanctions, budget décidé par l'IA, coupes, dividendes.
- Développement lié à l'effort technique sous plafond ; restrictions aéro selon le classement.
- Conseil d'administration : prolongation et licenciement du team principal (remplace la règle provisoire de la phase 4).
- Apparence persistante des personnes (D-080) ; format de sauvegarde 5 avec migration testée.
- Onglet « Finances » du diagnostic ; outils `npm run finances` et `npm run statistiques-finances`.
- Indicateurs de mobilité entre étages (D-082, D-088) dans le rapport d'équilibrage.
- 6 tests (62 au total).
- Rapport `docs/rapports/2026-11-22-p5a-economie.md` ; références conservées (`p4-c2-reference-v2`, `p4-c2-reference-20saisons`, `p5a-reference`, `p5a-reference-20saisons`).

### Constat
- Bas et milieu de grille resserrés (dernière écurie qui marque : 32 % → 44 % sur 10 saisons ; 47 % → 59 % sur 20), mobilité accrue ; sommet inchangé (dynasties 64 % → 66 %, dominations 8 % → 10 % sur 10 saisons). Économie encore très calme (aucune crise) : attendu avant la 5b.
- Écarts à la conception à valider : D-084 à D-088.


## [Phase 5b] — 22/11/2026

### Ajouté
- Sponsors fictifs (secteurs et racines de noms dans `data/commun`), marché annuel, objectifs, primes, départs, rancunes, conjoncture mondiale.
- Dette, intérêts, remboursements ; tension, crise, sauvetage, administration, rachat ; vente par lassitude ; retrait du propriétaire ; emprunt offensif.
- Projets d'infrastructure avec retards et surcoûts, enveloppe annuelle hors plafond, vieillissement des installations.
- Le conseil juge aussi le joueur (D-089). Orientations des grands changements de règlement pour la phase 8 (D-090).
- Onglet Finances enrichi ; format de sauvegarde 6 ; 4 tests (66 au total) ; références `p5b-reference*`.
- Rapport `docs/rapports/2026-11-22-p5b-economie.md`.

### Corrigé
- `npm run statistiques-finances` comptait les événements après élagage : fréquences très sous-estimées sur 20 saisons.

### Constat
- 5b quasi neutre pour le sport (différences dans le bruit). Aucune crise financière en 600 saisons : objectif « quelques crises par décennie » non atteint.
- Décisions à valider : D-092 à D-094.

## [Orientations après la phase 5] — 22/11/2026

### Modifié
- D-092 à D-094 validées (valeurs provisoires).
- Nouvelle méthode d'équilibrage D-095 : mesurer et documenter après chaque phase, grandes campagnes après les phases 8, 12 et 13 (CLAUDE.md, laboratoire, feuille de route) ; tableau des déséquilibres connus et de leurs remèdes attendus.

### Ajouté
- Orientations valeur commerciale, sponsors personnels et pilotes payants (D-096 à D-099) : `docs/systemes/orientations-valeur-commerciale.md`, réparties entre les phases 6b, 7, 8 et 11.
- Fiche de conception de la phase 6a (cycle de vie) soumise à validation : `docs/systemes/phase-6a-cycle-de-vie.md` (D-100).

## [Phase 6a] — 22/11/2026

### Ajouté
- Cycle de vie des personnages : profils de carrière (6 archétypes), progression et déclin par compétence, environnement (temps de jeu, encadrement, mentor, motivation, travail), déclics et stagnations.
- Potentiel estimé par chaque écurie : l'IA ne lit plus le vrai potentiel.
- Retraites, départs du milieu, abandon des jeunes qui n'ont pas percé (D-101), retours, reconversions, promotions entre métiers.
- Jeunes pilotes de 14 à 22 ans dès 2027 ; cohortes annuelles ; accès à la F1 dès 18 ans.
- Format de sauvegarde 7 ; 8 tests (74 au total) ; outils `npm run demographie` et `npm run persistance` ; références `p6a-reference*`.
- Rapport `docs/rapports/2026-11-22-p6a-cycle-de-vie.md`.

### Constat
- Hiérarchie beaucoup plus vivante (dernière écurie qui marque 43 % → 64 %, top 3 qui chute 27 % → 52 %), mais dominations doublées sur 10 saisons (9 % → 20 %).

## [Orientations performance pilote] — 22/11/2026

### Ajouté
- D-102 : pilotes d'exception rares (≈ 2 par décennie), distribution des potentiels des cohortes resserrée.
- D-103 : affinités avec les circuits, forme du jour, forme à moyen terme (orientations, intégration en phase 13) : `docs/systemes/orientations-performance-pilote.md`.

## [Phase 6a complémentaire] — 22/11/2026

### Ajouté
- Compétences des pilotes refondues (vitesse supprimée ; freinage, virages lents, virages rapides, motricité, intelligence de course), trait résilience, erreurs sous pression, expérience réelle, exigences propres aux 24 circuits, affinités légères (D-104 à D-108).
- Mode développeur : commande `dev.modifier_personne` et éditeur dans l'interface de diagnostic.
- Nouvelles notes des pilotes réels ; format de sauvegarde 8 ; 10 tests de laboratoire (84 au total) ; références `p6a-complement-reference*`.
- Rapport `docs/rapports/2026-11-22-p6a-complement-competences.md`.

### Constat
- Dominations en recul sur 10 saisons (23 % → 19 %), mais hiérarchie plus figée (hypothèse : l'expérience favorise les pilotes établis) ; documenté, non recalibré (D-095).

## [Laboratoire — toutes les positions] — 22/11/2026

### Ajouté
- Indicateurs de compétitivité à toutes les positions (D-113) pour les pilotes et les constructeurs : mobilité à 25, 50 et 75 % de la saison, écarts entre voisins par étage, changements de position, positions disputées et acquises à 3 manches de la fin, gains et pertes en seconde moitié, positions stables mais disputées et positions isolées.
- Premières mesures et limite connue (égalités à 0 point en bas de classement) dans `docs/systemes/laboratoire-equilibrage.md` §7 ; référence `p6a-complement-reference-v2`.
- Documentation de la phase 12 (D-109), du multiplateforme (D-110), de la règle sur l'âge des champions (D-111) ; fiche de la phase 6b proposée (D-112).

## [Phase 6b-1] — 22/11/2026

### Ajouté
- Filières juniors : écuries juniors (Apex 3 et Apex 2), courses sur les circuits du calendrier, marché annuel des baquets, budget familial, réputation des jeunes (karting et Apex 4 abstraits), rivalités, passé simulé de 3 saisons.
- Expérience et connaissance des circuits acquises chez les juniors ; recrutement F1 sensible à la réputation junior.
- Format de sauvegarde 9 ; onglet Juniors ; 4 tests (89 au total) ; indicateurs de parcours dans `npm run demographie` ; références `p6b1-reference*`.
- Rapport `docs/rapports/2026-11-22-p6b1-filieres-juniors.md`.

### Constat
- La filière fonctionne (61 % des débutants viennent du top 5 de l'Apex 2) ; effet sportif légèrement favorable sur 20 saisons.
- Débutants trop âgés (24,9 ans) et champions encore trop âgés (30,5 ans) : cause identifiée (recrutement F1 provisoire), remèdes en 6b-2 et en phase 7.

## [Orientations techniques des monoplaces] — 22/11/2026

### Ajouté
- Fondations techniques des monoplaces pour les phases 12 et 13 (D-114) : `docs/systemes/fondations-techniques-monoplaces.md`. Principe proposé : frontière de compromis et circuits en segments types.

## [Phase 6b-2] — 22/11/2026

### Ajouté
- Académies (une par écurie de F1), contrats d'affiliation (financement, option prioritaire, promesses tenables), placement et promotion préférentiels, mécènes, missions de repérage (commande commune au joueur et à l'IA), ligne « académie » dans les comptes.
- Suites de l'audit indépendant de ChatGPT (D-115) : connaissance progressive et oubli, vérification financière des missions, prix réel des baquets juniors conservé.
- Formats de sauvegarde 10 et 11 ; 9 tests (98 au total) ; indicateurs d'académies dans `npm run demographie` ; références `p6b2-reference*`.
- Rapport `docs/rapports/2026-11-22-p6b2-academies.md`.

### Corrigé
- Promesses d'académie intenables (7 tenues pour 56 rompues → 50 pour 2).

### Constat
- Filière complète fonctionnelle (90 % des débutants passent par une académie) ; âges en baisse mais encore trop tardifs (champions 30,1 ans, débutants 24,0 ans) ; effet sportif globalement neutre.


## [Phase 7a] — 22/11/2026

### Ajouté
- Conception de la phase 7 validée (D-116, D-117) : découpage 7a (pilotes), 7b (personnel), 7c (agents et valeur commerciale) ; lassitude ; candidatures spontanées ; non-concurrence de 6 mois ; commission des agents négociée.
- **Marché des transferts des pilotes** (`src/engine/systems/marche/`, coefficients dans `balance/marche.ts`) :
  - fenêtre (semaines 26 à 48) ;
  - plan de personnel de l'IA avec pari sur la progression ;
  - offres concurrentes et contre-offres (3 tours) ;
  - pré-accords à deux saisons (rares) ;
  - débauchage contre indemnité, versée à l'ancienne écurie ;
  - contre-attaque de l'employeur ;
  - lassitude des pilotes ;
  - réputation de prédatrice.
  - Commandes `marche.offre` et `marche.retirer_offre`, communes au joueur et à l'IA.
- Format de sauvegarde 12 (offres, contrats « signés », réputation de prédatrice), avec migration et test.
- Indicateurs du marché, causes des talents bloqués et inflation salariale dans `npm run demographie`.
- Rapport : `docs/rapports/2026-11-22-p7a-marche-pilotes.md` ; références `docs/rapports/reference/p7a-*`.

### Corrigé (audit n°2, D-118)
- Capacité des académies évolutive (moyens, politique, choix du team principal ; commande `academie.capacite`), sans rupture de contrat.
- Talents jamais arrivés en F1 : causes classées dans l'outil ; erratum dans le rapport 6b-2.

### Corrigé (audit n°3, D-119)
- Règles d'effectif centralisées (`systems/humain/effectifs.ts`) pour toutes les commandes et décisions de l'IA.
- Validation numérique des contrats. Arbitrage du conseil pour les salaires de pilotes élevés. Revalidation complète à la signature.
- Promesses :
  - statut de n°1 exclusif ;
  - paramètres obligatoires ;
  - promesse rompue (départ provoqué par l'employeur) distinguée de la promesse caduque (départ volontaire).
- Chantiers : date prévue, date réelle, temps de travail et semaines de suspension ; retard calendaire.
- Tests d'invariants entre systèmes et décisions extrêmes d'un joueur (`tests/invariants.test.ts`). 112 tests.

## [Audit n°4] — 22/11/2026

### Corrigé (D-121)
- Sauvegardes validées avant chargement (structure, version, date, identifiants, références), messages en français, sauvegarde de secours.
- CSV : colonnes en double ou sans nom et guillemets non refermés signalés.
- Indemnités de licenciement réellement débitées, une seule fois, quel que soit le déclencheur.
- Contrôles de cohérence étendus ; finances orphelines d'une écurie retirée des données corrigées.
- Spearman à rangs moyens (série constante indéfinie) ; classements successifs départagés comme le championnat.
- Indicateurs historiques calculés sur les niveaux contemporains (format de sauvegarde 13, migration et test).
- Clôture du marché en semaine 49 avec expiration notifiée.

### Performances
- Outil `npm run performance`. 50 saisons : 97 s → 57 s, résultats identiques (empreintes vérifiées).
- Délais des simulations longues adaptés aux machines d'intégration, avec durées de référence documentées.

## [Audit n°5] — 22/11/2026

### Corrigé (D-122)
- Mémoire résiduelle formée progressivement pendant l'oubli ; effacement continu ; réconciliation sans aggravation (format de sauvegarde 14, migration et test).
- Idempotence : Grand Prix et manches juniors jamais rejoués ; prise d'effet des contrats limitée à la semaine 50 ; tests d'idempotence de la fin de saison et de la clôture du marché (`tests/audit-5.test.ts`). 128 tests.

## [Archivage des retraités] — 22/11/2026

### Ajouté (D-121)
- Les personnes retirées depuis 5 saisons deviennent des fiches légères (table `archives` : nom, dates, poste, saisons en F1, titres). Leurs relations, souvenirs, contrats terminés, repérages et promesses closes sont effacés. Format de sauvegarde 15 (migration et test).
- Interface de diagnostic : les noms des personnes archivées restent affichés dans l'historique.
- Performances : coût par saison stable (≈ 0,75 s) ; 50 saisons en 36 s (57 s avant, 97 s avant l'audit n°4) ; population stable (≈ 490 personnes).

## [Phase 7b] — 22/11/2026

### Ajouté (D-123)
- Marché du personnel technique et dirigeant (`systems/marche/personnel.ts`) : offres, contre-offres, indemnités, contre-attaques ; remplacement d'un responsable en place (libéré avec indemnité) ; non-concurrence de 6 mois ; départs en groupe ; lassitude du personnel ; attrait d'un poste plus important ; candidatures spontanées (`marche.candidature`).
- Règle commune des effectifs : une personne remplacée libère sa place à la prise d'effet du contrat qui la remplace.
- Format de sauvegarde 16 (candidatures), migration et test. Tests `tests/personnel.test.ts`. 136 tests.

## [Phase 7c] — 23/11/2026

### Ajouté (D-124)
- `systems/marche/commercial.ts`, coefficients `balance/commercial.ts` : popularité, valeur commerciale, sponsors personnels (accompagnant, personnel, familial, national), pilotes payants, motivations des sponsors, agents (commission négociée, surenchère, poussée au transfert, démarchage).
- Format de sauvegarde 17 (agents), migration et test. Tests `tests/commercial.test.ts`. 141 tests.

## [Remplacements par calcul] — 23/11/2026

### Modifié (D-126)
- Le remplacement d'une personne en place n'obéit plus à des seuils fixes : décision coût/bénéfice de l'IA (gain comparé aux indemnités, à la non-concurrence, à la continuité et à l'instabilité ; goût du risque du team principal). Tous les postes du personnel sont concernés.
- Le sponsor accompagnant suit son pilote dès la prise d'effet du transfert (semaine 50).

## [Non-concurrence revue] — 23/11/2026

### Modifié (D-127)
- Une personne débauchée travaille dès son arrivée, à 50 % de son efficacité pendant 6 mois (au lieu de ne pas contribuer du tout). Les secrets de l'ancienne écurie viendront en phase 12.

## [Audit de la phase 7] — 23/11/2026

### Corrigé (D-130)
- Engagements uniques des sponsors (`sponsorsEngages`), apport commercial réel par écurie (`apportCommercialPour`), entreprises liées plafonnées (format de sauvegarde 18).
- Outils de démographie et d'équilibrage fiables malgré l'archivage des retraités.
- Délais explicites pour les tests de simulation ; performances du marché améliorées sans changer les résultats.
- Rapport : `docs/rapports/2026-11-23-audit-p7.md` ; références `p7-complete-*`. 146 tests.

## [Pilotes payants réels] — 23/11/2026

### Ajouté (D-131)
- Remplacement rentable d'un sponsor par celui qui suit un pilote (indemnité de rupture payée, exclusivités respectées).
- Engagements conditionnels de partenaires réels dès les juniors, déclenchés à l'arrivée en F1 (format de sauvegarde 19).
- Le marché examine aussi les pilotes au soutien commercial réel (niveau minimal). Mesures dans `docs/rapports/2026-11-23-d131-pilotes-payants.md`. 147 tests.

## [Phases 8a et 8b] — 23/11/2026

### Ajouté (D-128, D-132, D-133)
- Règlements (`systems/technique/`, coefficients `balance/technique.ts`) : règlement en vigueur, propositions de réformes (aéro, motorisation et énergie, châssis et mécanique, refonte), pneumatiques, prolongation, vote en deux tours, annonce, entrée en vigueur avec obsolescence partielle du savoir, évolutions mineures annuelles.
- Recherche : savoir fondamental et propre à chaque règlement, 12 domaines techniques et leurs voisins, deux programmes par écurie (domaine, horizon, part des moyens), remise en route, suspension sans perte, découvertes rares et expliquées, historique borné, délégation au directeur technique.
- Commandes `recherche.programme`, `recherche.suspendre`, `recherche.deleguer`, `reglement.vote` (mêmes règles pour le joueur et l'IA) ; décisions de l'IA.
- Conversion PROVISOIRE du savoir en performance, isolée dans `systems/technique/conception.ts` : coût de la recherche sur le développement, bonus du savoir, préparation de la saison suivante, reconception relative au plateau.
- Format de sauvegarde 20, migration et test. Tests `tests/technique.test.ts`. Outil `tools/diagnostic-reglements.mts`. 157 tests.
- Rapport : `docs/rapports/2026-11-23-p8ab-reglements-recherche.md` ; références `p8ab-*`.

## [Phase 8c] — 23/11/2026

### Ajouté (D-134)
- Qui sait quoi (`systems/information/`, coefficients `balance/information.ts`) : faits privés suivis, fuites le long des relations freinées par la discrétion, rumeurs (récits déformés) crues selon la confiance envers la source, révélations par la presse, volumes bornés.
- Réputation perçue : la réputation d'un dirigeant aux yeux d'une personne tient compte des faits privés qu'elle connaît (utilisée dans l'évaluation des offres).
- Avant-projets de règlement : préparés dès la semaine 2, connus approximativement des écuries qui en ont vent, recherche exploratoire possible avant la publication.
- Format de sauvegarde 21, migration et test. Tests `tests/information.test.ts`. 163 tests. Diagnostic `tools/diagnostic-reglements.mts` étendu.
- Rapport : `docs/rapports/2026-11-23-p8c-qui-sait-quoi.md` ; références `p8c-*`.

## [Phase 8d-1 : équipe des stands] — 23/11/2026

### Ajouté (D-129, D-135)
- Équipe des stands par écurie (`systems/stands/`, coefficients `balance/stands.ts`) : rapidité et précision avec plafond, cohésion, fatigue, expérience collective, part de mécaniciens expérimentés, plan d'entraînement, recrutement par vagues, départs naturels chaque hiver, historique borné.
- Nouveau poste de chef d'équipe des stands (génération, recrutement, marché du personnel).
- Commandes `stands.plan`, `stands.recrutement`, `stands.deleguer` ; décisions de l'IA.
- Format de sauvegarde 22, migration et test. Tests `tests/stands.test.ts`. 170 tests.

### Corrigé
- Un sponsor accompagnant ne reste plus lié à un pilote qui a quitté l'écurie hors marché : il le suit ou prend fin.
- Limite de taille de sauvegarde (10 saisons) relevée de 4 à 4,5 Mo, mesures à l'appui (données de la phase 8).

## [Phase 8d-2 : démissions et ruptures négociées] — 23/11/2026

### Ajouté (D-077, D-136)
- Envie de partir, demandes de départ à l'amiable, démissions (non-concurrence, trahison ressentie), ruptures négociées proposées par l'employeur (`systems/humain/departs.ts`, `balance/departs.ts`).
- Commandes `contrat.rupture_negociee` et `contrat.repondre_depart` ; décisions de l'IA ; postes libérés pourvus par le recrutement habituel.
- Demandes de départ et refus suivis par la diffusion de l'information (8c). Tests `tests/departs.test.ts`. 174 tests.

## [Phase 8d-3 : groupes sociaux] — 23/11/2026

### Ajouté (D-137)
- Groupes sociaux émergents (`systems/humain/groupes.ts`, `balance/groupes.ts`) : lien social, détection annuelle, leader, types déduits (clan, opposants, mentor, anciens collaborateurs, collègues).
- Effets : membres qui suivent leur leader (candidatures), climat dégradé par un groupe d'opposants.
- Format de sauvegarde 23, migration et test. Tests `tests/groupes.test.ts`. 179 tests.

## [Phase 8d-4 : politique] — 23/11/2026

### Ajouté (D-138)
- Fédération et président élu tous les 4 ans (intérim si le président est recruté), profil politique déduit de la personne (`systems/politique/`, `balance/politique.ts`).
- Lobbying sur les propositions de réforme, autres votes (plafond budgétaire, restrictions aérodynamiques), alliances d'écuries pesant dans les votes.
- Commandes `politique.lobbying` et `federation.vote`. Format de sauvegarde 24, migration et test. Tests `tests/politique.test.ts`. 184 tests.

### Performances
- Démissions et ruptures : index des souvenirs, contrats et anciennetés pendant le passage mensuel (29 s → 5,8 s sur 50 saisons), résultats identiques (empreintes vérifiées).

## [Fin de la phase 8] — 23/11/2026

### Mesures
- Rapport court de fin de phase : `docs/rapports/2026-11-23-p8d-fin-de-phase-8.md` ; références `p8d-*` ; outil `tools/diagnostic-8d.mts`.

## [Point de fin de phase 8] — 23/11/2026

### Modifié (D-139, D-140)
- Lien social étendu à toutes les relations (affinité naturelle et respect professionnel, selon la familiarité).
- Plafond budgétaire jamais voté au-dessus de sa valeur de départ.
- Usure du succès : seuil personnel de 3 à 5 titres, très loyaux épargnés, signal précurseur (« besoin d'un nouveau défi »), motivation en baisse, développement freiné, départs. Tests `tests/usure.test.ts`. 186 tests.
- Nombre de Grands Prix soumis au vote des écuries (20 à 24), règles votées appliquées après la fin de saison (D-141). 187 tests.

## [Phase 9 : histoire ancrée] — 23/11/2026

### Ajouté (D-143)
- Couche humaine du passé 2010–2026 construite au départ (`generation/histoire.ts`, coefficients `balance/histoire.ts`) : familiarité des anciens collègues, histoires et rivalités réelles connues (`data/grille-2026/histoires.csv`), souvenirs plausibles inventés autour des faits (coéquipier du champion, mentorat, départs, titres), oubli des années écoulées.
- Dates d'arrivée des dirigeants réels dans `carrieres.csv` : ancienneté et usure du succès dès le départ.
- Chronique du passé : titres 2010–2026 et grandes ères.
- La grille, les contrats et les voitures de 2027 restent ceux des données (test). Tests `tests/histoire.test.ts`. 193 tests.
- Rapport court : `docs/rapports/2026-11-23-p9-histoire-ancree.md` ; références `p9-*`.

## [Jalon A — corrections] — 23/11/2026

### Corrigé
- Recrutement de dernier recours : durée bornée par un successeur déjà signé (deux directeurs au même poste).
- Rupture négociée : jamais proposée à une personne qui part déjà.
- Titularisation d'un réserviste : contrat borné par les places réellement libres (trois titulaires prévus).
- Retraite d'un dirigeant en fin de saison : poste pourvu aussitôt (écurie sans team principal pendant une semaine).
- Chronique : phrases pour les demandes de départ, groupes, alliances et lobbying ; révélations de presse qui citent le fait ; transferts avec le poste.
- Test de cohérence semaine par semaine (`tests/jalon-a.test.ts`). 194 tests.
- Rapport du jalon A : `docs/rapports/2026-11-23-jalon-a.md` (critères, dilemmes, chronique de la graine 42 à lire).

## [Jalon A — chaînes de causes] — 23/11/2026

### Ajouté (D-144)
- Liens directs entre faits : départs, décisions de l'employeur, marché (candidature, offre, signature, arrivée), recrutements de secours, groupes, stands, règlement et votes (`systems/humain/causes.ts`). 27 % des faits importants ont au moins 3 maillons (0 % avant). Résultats de simulation inchangés.
- Corrigé : les saisons de F1 courues avant 2027 (données) comptent dans la carrière des pilotes (ancienneté, popularité, statistiques). Carrière moyenne mesurée : 10,6 saisons (cible 6 à 10).

## [Jalon A bis] — 23/11/2026

### Modifié (D-146)
- Groupes sociaux plus fréquents : 0,59 → 0,95 groupe par écurie (seuils de détection abaissés, 5 membres au plus). Comparaison sur les mêmes graines : `docs/rapports/jalon-a/groupes-avant-apres.md`. Leurs effets restent rares (suivre son leader, opposants).
- Trois dilemmes de plus (accepter un départ, licencier un directeur technique décevant, prolonger un vétéran). Campagne de 20 graines : `docs/rapports/jalon-a/dilemmes-6-dilemmes-20-graines.md` ; rapport du jalon A mis à jour (§2 quater).

## [Phase 10 : le joueur] — 23/11/2026 (nuit, délégation D-147)

### Ajouté
- Fiche `docs/systemes/phase-10-joueur.md` (validée par délégation du porteur).
- Moteur (`systems/joueur/`, `balance/joueur.ts`) : prise de fonction (`joueur.prendre_ecurie`), délégations par domaine (`joueur.deleguer`), budget de développement (`budget.developpement`), décisions en attente (consultation), fin de partie si le conseil remplace le joueur, commandes du joueur exécutées tout de suite et journalisées (`executerCommandeJoueur`).
- Le manager du joueur n'est jamais sur le marché ni mis à la retraite par l'IA ; son contrat reste jugé par le conseil (D-089).
- Filet de sécurité commun : un poste vacant de l'écurie du joueur est pourvu par le recrutement d'urgence, comme pour l'IA.
- Format de sauvegarde 25 (champ `joueur`, délégations) et migration 24 → 25.
- Interface du joueur (`src/ui/jeu/`), mobile d'abord : accueil (nouvelle partie, reprise), tableau de bord, messages, équipe et fiches, marché, technique, finances, championnat, direction (délégations, votes, lobbying), réglages (sauvegarde, téléchargement, mesure des performances). Avance par tranches (« Continuer » s'arrête sur une nouvelle décision, une échéance proche, l'ouverture du marché, la fin de saison). Le diagnostic reste à l'adresse `#diagnostic`.
- Tests : `tests/joueur.test.ts` (11 tests), parcours complet dans un navigateur sur téléphone et ordinateur (`tools/parcours-joueur.mjs`), mesure joueur passif contre IA (`tools/diagnostic-joueur.mts`).

### Corrigé
- Des prolongations successives pouvaient porter un contrat très au-delà de 5 saisons (jusqu'en 2045 dans un test) : borne commune au joueur et à l'IA.

## [Phase 11 : médias et archives] — 24/11/2026

### Ajouté (D-149)
- 9 médias fictifs (`data/commun/medias.csv`) ; articles tirés des seuls faits du moteur, selon la ligne éditoriale ; rumeurs étiquetées (vraies ou fausses, le joueur ne le sait pas).
- Image publique des personnes et des écuries (lue par la valeur commerciale, les sponsors, le conseil, les candidats) ; exposition médiatique (lue par la popularité).
- Scandales professionnels issus de la simulation ; conférences de presse (commande `media.declaration`, commune au joueur et à l'IA ; délégation « communication ») ; objectif annoncé lu par le conseil.
- Archives : records (titres depuis 2010, victoires et podiums depuis 2027), palmarès, classement d'image ; record battu = fait et article.
- Écrans Actualités et Archives ; image sur le tableau de bord et les fiches. Format de sauvegarde 26 et migration.
- Tests `tests/medias.test.ts` (11). 216 tests. Mesures : `docs/rapports/2026-11-24-p11-medias.md`.

### Corrigé
- Accord des phrases des infrastructures (« son nouveau simulateur »).

## [Audit de la phase 9] — 24/11/2026

### Corrigé (D-151)
- Saisons juniors du passé simulées à leur vraie date, dans la chronologie du passé humain : titres juniors datés de 2024–2026 (et non 2027), rivalités juniors conservées au départ (0 → environ 6 par monde).
- Horloge du passé : chaque souvenir ne vieillit que du temps écoulé depuis son fait, jusqu'au départ.
- Transferts en cours de saison : colonnes `moisDe` et `moisA` de `carrieres.csv` (5 cas renseignés) ; familiarité au mois près ; expérience initiale sans double compte.
- Validation de `carrieres.csv` et `histoires.csv` : messages explicites (fichier, ligne, raison).

### Ajouté
- `tests/audit-p9.test.ts` (22 tests, dont 13 échouent avec l'ancien code), `tools/diagnostic-histoire.mts`.
- Mesures de D-150 (lassitude du public) ajoutées au rapport de la phase 11.

## [D-152, audit de la phase 10] — 24/11/2026

### Modifié (D-152)
- Proximité : le lien social s'estompe (moitié en 5 ans) sans contact ; la familiarité reste. Format de sauvegarde 27.

### Corrigé (D-153)
- Échéance des demandes de départ en fin d'année ; échéance des questions de la presse en fin d'année.
- Reprise par la sauvegarde de secours (avec message) ; une sauvegarde illisible ne remplace plus le secours.
- Places à pourvoir signalées seulement tant que le marché est ouvert ; contre-propositions orphelines effacées.
- Import d'une sauvegarde téléchargée (Réglages). Outil `diagnostic-joueur` : toutes les délégations.
- Tests `tests/audit-p10.test.ts` (13) ; parcours navigateur : 26 étapes (import, secours, double corruption).

## [Phase 11c — refonte du sponsoring] — 24/11/2026

### Ajouté (D-155, D-156)
- Contrats titre et principaux en trois variantes (prudente, équilibrée, audacieuse), de même valeur attendue pour le sponsor, à sa marge de risque près. Chaque variante est chiffrée d'après le rang attendu public de l'écurie et des fréquences mesurées sur la simulation.
- Clauses annuelles variées selon l'image recherchée par le sponsor : rang, places gagnées, podium, victoire, arrivées dans les points. Engagement ferme dans la limite des moyens du sponsor, avec une prime plafonnée à 3 fois la valeur du contrat.
- Sponsor titre : un objectif par Grand Prix (prudent, intermédiaire, audacieux, ou aucun), payé sur une enveloppe de 20 % du contrat. L'estimation affichée vient du directeur sportif, plus précise selon sa compétence stratégie.
- Opérations exceptionnelles après un podium ou une victoire inattendus, réservées aux petites écuries. 4 formats ; le pilote demandé est affiché avant d'accepter ; effets sur l'exposition, l'image, les souvenirs du pilote et la satisfaction des sponsors ; un fait « sollicitation » daté, pour la phase 13.
- Domaine délégable `commercial`, non délégué au départ. Offres et opérations s'affichent dans les décisions en attente ; à l'échéance, l'équipe tranche.
- Commandes communes au joueur et à l'IA : `sponsor.signer`, `sponsor.objectif_gp`, `sponsor.operation`.
- Écran Finances → Sponsors.
- Format de sauvegarde 28 : les contrats existants deviennent prudents.
- Tests `tests/sponsoring.test.ts` (15). Outil `tools/diagnostic-sponsors.mts`. Étape « offre de sponsor » dans le parcours navigateur.

## [Phase 11c — arbitrages du porteur] — 24/11/2026

### Modifié (D-157, D-158)
- Opérations exceptionnelles : déclenchées par le premier top 5, podium ou victoire de l'écurie depuis 3 saisons. Une seule par saison. Montants relevés pour le fond de grille (environ 14 M€ par opération acceptée).
- Rumeurs de presse : fiabilité inchangée (décision du porteur).

## [Phase 11b — audit APEX Lab] — 24/11/2026

### Corrigé
- GitHub Actions : délai justifié (60 s) pour le test D-157, assertions inchangées ; chaîne verte et site publié.
- Profil de vitesse : électrique compté en sortie de virage (motricité jamais négative), recherche de la coupure plus fine (16 étapes).
- Virages rapides : courbure lissée sur 0,25 s de trajet à la vitesse calculée. Validation (21 circuits jamais calés) : 4,8 % → 3,4 % d'écart de temps au tour.

### Ajouté
- Registre des caractéristiques (`src/engine/circuits/specialisation.ts`) : modélisées ou futures (non testées), compromis, canal météo unique.
- Banc de spécialisation (`tools/banc-specialisation.mts`), étude de la normalisation (`tools/circuits/etude-normalisation.mts`), export APEX Lab (`tools/export-apex-lab.mts`, `export/apex-lab/`).
- Outil de calage : écart de temps au tour dans le critère, contrainte « moins d'appui à Monza qu'à Monaco », recalage partiel (`pistes`).
- Rapport `docs/rapports/phase-11b/audit-apex-lab.md` ; décisions D-162 et D-163 (validées par le porteur le 24/11/2026) ; 8 tests.

## [Phase 11b — les 30 circuits] — 24/11/2026

### Ajouté
- Vivier de 30 circuits : Imola, Sepang, Portimão, Istanbul, Paul-Ricard et Kyalami rejoignent les 24 (noms altérés).
- Calendrier de 20 Grands Prix : 10 permanents, 10 places en rotation (contrats, puis circuits absents depuis le plus longtemps) ; archives conservées.
- Climat réel sur 12 mois pour les 30 circuits : la pluie dépend du mois où le Grand Prix a lieu.
- Écran « Circuits » : 30 fiches (tracé et virages, exigences provisoires, conditions, historique, stratégie et incidents, préparation du week-end).
- Données préparées pour les phases 12 et 13 (contraintes techniques, stands, dépassements, zones à risque), sans effet sur les courses.
- Export APEX Lab des 30 circuits ; 186 tests de données, 7 tests du calendrier.

### Modifié
- Format de sauvegarde 29 (une ancienne partie garde son calendrier de 24 Grands Prix).
- D-164 inscrite. Rapport : `docs/rapports/phase-11b/rapport-final-30-circuits.md`.

## [Audit des phases 1 à 11] — 25/11/2026

### Corrigé
- 92 constats relevés par six relectures indépendantes : 67 corrigés, 8 en partie, 16 documentés, 1 écarté (D-158). Détail : `docs/rapports/audit-phases-1-11/constats.md`.
- Les plus importants :
  - deux parties partageaient des objets (déterminisme) ;
  - l'anti-répétition des gestes réduisait tous les soutiens ;
  - un plafond voté sanctionnait l'année écoulée ;
  - le plafond était contournable par le joueur ;
  - double contrat après une prolongation ;
  - pilotes titulaires à 51 ans ;
  - égalités départagées par l'identifiant ;
  - communication déléguée qui critiquait le pilote ;
  - décisions sautées par « Continuer » ;
  - pertes de sauvegarde silencieuses.

### Modifié
- Part pluvieuse 0,35 → 0,43, vérifiée sur 258 éditions réelles.
- Grands Prix à la semaine de leur date habituelle.
- Budget de développement modifiable une fois par trimestre.
- D-165 ; rapport `docs/rapports/audit-phases-1-11/rapport.md` ; 16 tests (`tests/audit-nuit.test.ts`).

## [D-166 à D-168 — réponses du porteur sur l'audit] — 25/11/2026

### Modifié
- Budget (D-166) :
  - la voiture progresse selon l'argent réellement payé (dernière écriture comptable) ;
  - le budget de développement se modifie à tout moment (fin de la limite trimestrielle).
- Retraites des pilotes (D-167) :
  - annoncées en semaine 24, avant le marché ;
  - plus aucune protection par le contrat ;
  - retraite surprise rare en fin de saison ;
  - carrières plus courtes : âge moyen de retraite volontaire des titulaires 37,4 → 34,5 ans, plus aucun titulaire de 40 ans ou plus.
- Demandes bloquantes (D-168) :
  - augmentation, départ et contre-proposition (domaine non délégué) arrêtent le temps, marquées « ❗ » ;
  - nouveau choix « Ne pas répondre » (commande `demande.ignorer`).
- Format de sauvegarde 30 (migration testée).
- Rapport `docs/rapports/d166-d168/rapport.md` ; outil `tools/retraites-pilotes.mts` ; laboratoire de démographie enrichi.

## [Phase 12 — conception détaillée soumise] — 25/11/2026

### Ajouté (documentation seulement, aucun code)
- `docs/systemes/phase-12-conception-detaillee.md` :
  - audit de l'existant ;
  - articulation avec la recherche de la phase 8 ;
  - pièces et valeurs de F1 Manager 2024 ;
  - soufflerie et CFD ;
  - fabrication ;
  - renouvellement des hiérarchies ;
  - découpage 12a–12d ;
  - laboratoire ;
  - 13 questions.
- `docs/systemes/phase-12-fatigue-evenements.md` : fatigue, stress, alertes, événements de conception et de recherche, découvertes, exploitations et parades.
- D-169 (projet de reformulation de D-081) et D-170, toutes deux à discuter.

## [Phase 12 — conception validée] — 25/11/2026

### Modifié
- D-169 validée : D-081 est nuancée (équilibrage déclaré des opportunités et des moyens, jamais des résultats).
- D-170 validée avec les réponses du porteur :
  - ADUO conservé comme futur levier d'équilibrage ;
  - surcoût de l'intensif variable ;
  - dilemmes techniques bloquants, à confirmer.

## [Phase 12a — architecture et physique des monoplaces] — 25/11/2026

### Ajouté
- Voitures en six pièces : efficacité et concept, valeurs de F1 Manager 2024.
- Temps au tour physique sur les 30 circuits, branché sur les courses.
- Refroidissement selon la chaleur du mois et l'altitude.
- Frontière de compromis, projets de conception, paris d'architecture.
- Écran Technique (voiture circuit par circuit, pièces, projets, architecture).
- Format 31.

### Modifié
- Aérodynamique du profil de vitesse refondue (D-163, partielle).
- Reconception aux réformes désormais absolue.
- Développement abstrait limité à la fiabilité et aux pneus.

### À signaler
- La hiérarchie se fige sur 30 saisons : voir `docs/rapports/phase-12a/rapport.md`, variantes mesurées, décision D-171 à prendre.

## [Phase 12b — soufflerie, rythmes, fatigue, alertes, événements] — 25/11/2026

### Ajouté
- Barème réel 2026 de soufflerie et de CFD, avec ses trois usages.
- Recherche aéro dopée par les heures.
- Rythmes de travail et fatigue des pôles.
- Incidents, défauts cachés, pièces fragiles.
- Alertes des responsables et événements de conception.
- Dilemmes bloquants pour le joueur non délégué.
- Écran Technique enrichi.
- Laboratoire `tools/labo-conception.mts`.
- Format 32.

### À signaler
- Les heures de soufflerie pèsent encore trop peu : voir `docs/rapports/phase-12b/rapport.md`, D-172.


## [Phase 12b bis] — 25/11/2026

### Modifié (réglage provisoire, mesuré : `docs/rapports/phase-12b-bis/rapport.md`, D-173)
- Variante V5 adoptée (frontière : échelle de savoir 12, part fondamentale aux réformes 0,3 ; pénalités d'architecture 0,2 à 0,5).
- Soufflerie renforcée : 4 jours de projet par heure, recherche aéro multipliée de 0,3 à 1,8 selon les heures.
- ADUO (rattrapage des motoristes) : +1 évolution au-delà de 2 % de retard de puissance, +2 (et +2 la saison suivante) au-delà de 4 %.
- IA : rythme intensif ponctuel sur les 14 derniers jours d'un projet, si l'équipe n'est pas fatiguée.
- Correction : l'IA gardait trop peu d'argent pour ses programmes de recherche en début d'année et pouvait dépasser le plafond ; une
  vérification demandée sans argent devient un ralentissement ; l'enveloppe des projets est aussi bornée par la place réelle sous le plafond.
- Outils : stratégie « ponctuel » du laboratoire de conception ; `tools/tendances-voitures.mts` (indice moyen par saison, effet des réformes).

### Ajouté (25/11/2026, suite)
- Conversion de départ : chacune des six pièces reçoit un concept tiré du profil des notes de la voiture.
- `tools/banc-grille.mts` : les 11 voitures classées sur les 30 circuits (sans hasard), pièces et caractéristiques physiques ;
  rapport `docs/rapports/phase-12-profils/` (proposition de notes du porteur, non appliquée).
- Mesures de la 12b bis : 30 saisons (α=1, α=2, sans ADUO), laboratoire Williams et Haas, tendances de vitesse et réformes.
- Fiabilité retirée de l'efficacité du châssis (D-174) ; refroidissement lu selon le mois du Grand Prix ; paramètres de banc d'essai
  (`course.meteoForcee`, `course.abandons`, `course.pression`) et leur test.
- Analyse approfondie : `docs/systemes/phase-12c-analyse-approfondie.md`.

## [Phase 12c] — 26/11/2026

### Modifié
- Voiture de référence recalée sur les 30 circuits (réglage d'ailerons optimal à l'intérieur de la plage partout, ordre public d'appui),
  sensibilités robustes (Silverstone), concepts neutres, note facultative de motricité, coupe aux grandes réformes (D-175).
- Corrections de bugs de la relecture (D-176) : réforme et pièces en fabrication, effort budgétaire lissé, départage du « titre ouvert »,
  rang du barème de soufflerie, défauts cachés.
- Outil de tendance corrigé (mesure après la semaine 1) ; rapport de la 12b bis rectifié sur les réformes.

### Ajouté
- Rapport `docs/rapports/phase-12c/` ; étude de nuit `docs/etudes/2026-11-26-etude-de-nuit.md` ; outils `calage-30-circuits`,
  `saison-victoires`, `trajectoire-ecurie`.

### Modifié (interface, D-177)
- Jeu exclusivement en paysage : barre latérale permanente, cartes en colonnes, invitation à tourner l'appareil en portrait,
  manifeste `public/manifest.webmanifest` (orientation paysage) ; outils de parcours passés en paysage.
- Bilan préparatoire de la phase 13 : `docs/systemes/phase-13-bilan-preparatoire.md` ; trajectoires Haas et Audi, laboratoire Cadillac.

## [Phase 12d] — 26/11/2026

### Ajouté
- Diagnostic des hiérarchies (`tools/diagnostic-hierarchies.mts`, `tools/analyse-diagnostic-hierarchies.py`), rapport `docs/rapports/phase-12d/`.

### Modifié
- Une vraie nouvelle ère à chaque grande réforme (D-178) : usure du savoir de fond touché (50 % × intensité), transfert de l'ancienne ère
  réduit ((1 − I)²). Dynasties divisées par deux, championnats plus ouverts ; la dernière écurie marque un peu moins souvent (chantier 2 à venir).

## [Phase 12e] — 26/11/2026

### Ajouté
- Diagnostic financier (`tools/diagnostic-finances.mts`, `tools/analyse-diagnostic-finances.py`).
- Piège de la pauvreté (D-179) : investisseur d'opportunité, objectifs du propriétaire (affichés dans Finances) ; format 33.

## [Économie, audit] — 26/11/2026

### Ajouté
- Audit de l'économie, sans modification (`docs/etudes/2026-11-26-audit-economie.md`).
- Fiche de conception des leviers A (capacités achetables) et B (tableau de bord prévisionnel) : `docs/systemes/economie-capacites-et-previsions.md` (D-180, à discuter).
- Sauvegarde de la version d'avant ce chantier : branche `sauvegarde-2026-11-26-avant-economie`.

## [Économie, levier B] — 26/11/2026

### Ajouté
- Tableau de bord prévisionnel (D-181) : `previsionFinances` (moteur, fonction pure), carte « Prévisions » dans l'écran Finances, seuils dans `balance/previsions.ts`.
- Mesure de précision (`tools/precision-previsions.mts`), tests (`tests/previsions.test.ts`), rapport court `docs/rapports/economie-b/rapport.md`.
- Fiche économie : version 2 du levier A selon les réponses du porteur (§E) ; glossaire : « prévisions », « dépense non dépensable ».

## [Économie, levier A] — 26/11/2026

### Ajouté
- Capacités achetables (D-182) : ingénieurs par projet et projet prioritaire, essais renforcés, recrutement et réduction des départements (aéro, conception, production, fiabilité), cohésion d'intégration, chantiers lancés par le joueur ; carte « Effectifs et installations » (écran Technique) ; format 34.
- Tests `tests/capacites.test.ts` ; rapport `docs/rapports/economie-a/rapport.md` (campagne 20 × 30 et rotation 10 × 30).

### Modifié
- Fatigue des pôles selon le rythme des projets ; entretien des installations en niveau² ; rendement décroissant au-dessus du niveau 8 ; production et fiabilité agissent sur la fabrication et les pannes.
- Test D-166 rendu contrefactuel (même monde, deux budgets).

## [Équilibre, diffusion et ères] — 27/11/2026

### Ajouté
- Diffusion du savoir et copie des pièces en cours d'ère ; décision « piste chez un concurrent » ; rattrapage annuel des motoristes (D-183).
- Outils `tools/analyse-eres.py`, `tools/banc-caracteristiques.mts` ; rapports `docs/rapports/equilibre-circuits/` et `docs/rapports/diffusion-eres/`.

### Modifié
- Circuits rééquilibrés, notes b3, compromis de concept × 3, nouvelle ère plus dure, fiabilité et pneus plafonnés à 20 avec rattrapage.

## [Trois pistes activées] — 27/11/2026

### Ajouté
- Lecture du nouveau règlement aux réformes, copie facilitée pour les retardataires, usure du succès renforcée (D-184), avec leurs tests.

### Corrigé
- Enveloppe de développement : décompte des écritures restantes aligné sur les prévisions (une écriture oubliée en fin d'année).
- L'IA ne passe un projet en intensif que si l'enveloppe couvre le surcoût.

## [Mode de départ, réduction des installations] — 27/11/2026

### Ajouté
- Départs proposés au joueur (D-185) : fond de grille ou milieu de grille, écurie imposée, lus dans `data/grille-2026/departs.csv`.
- Réduction d'une installation (commande commune, bouton « Réduire » dans Gestion) et réductions de l'IA étranglée (D-186).
- Diagnostic des hiérarchies (`docs/rapports/diagnostic-hierarchies/`).

## [Audit économique, solutions A B C] — 27/11/2026

### Ajouté
- Audit du modèle économique (Word, données, variantes mesurées) : `docs/rapports/audit-economie-2026-11-27/`.
- Primes du championnat à moitié versées à chaque Grand Prix selon le classement en cours (D-188, B).
- Rénovation de toutes les installations ; l'IA étranglée rénove avec sa trésorerie dormante (D-188, C).

### Modifié
- Pas de dividendes pour une écurie de la seconde moitié du classement (D-188, A).
- Prévisions : primes estimées avec la part variable au rang actuel.

## [Économie v2, anti-domination] — 27/11/2026

### Modifié
- Entretien des installations payé hors plafond ; plafond de départ 185 M€ ; recettes des grandes écuries resserrées (D-191). Format 35.
- Dividendes retenus seulement quand le développement a été limité par l'argent (D-188).

### Ajouté
- Anti-domination aux réformes (D-190) : règlement écrit contre les points forts du dominant, excès de confiance, malus de savoir.
- Fiche `docs/systemes/economie-v2-argent-utile.md`.

## [Phase 13a, mercato toute l'année] — 27/11/2026 (nuit, carte blanche)

### Ajouté
- Course tour par tour (D-192) : composés, usure, falaise, carburant, batterie, quatre consignes par pilote (commande `course.consignes`, fiche pilote), stratégie choisie par l'ingénieur sur une estimation, arrêts selon l'équipe des stands. Format 36. Outil `tools/banc-consignes.mts`.
- Marché des pilotes ouvert toute l'année (D-193), offres qui expirent après 8 semaines.

## [Phase 13a bis] — 28/11/2026

### Ajouté
- Sensibilités de course (voiture chargée, pneus usés, recharge électrique) lues par les Grands Prix ; celles de qualification gardées pour la 13b (`data/grille-2026/sensibilites-course.csv`, `COURSE=1 npx tsx tools/circuits/sensibilites-voiture.mts`).
- Pneus : mise en température, écarts et usures plus contrastés, chaleur du mois, vie qui dépend de l'usure ; stratégies à 1 ou 2 arrêts selon le circuit.
- Carburant : charge de départ (réduite, neutre, réserve) avec gain de masse, économie forcée et panne sèche ; cause d'abandon « carburant ».
- Outils : `tools/banc-philosophies.mts`, `tools/banc-pilotes.mts`, `tools/sensibilites-course.mts`, `tools/md-vers-docx.cjs` ; audit du moteur de course.

## [Phase 13b — positions sur la piste] — 28/11/2026

### Ajouté
- Qualifications au vrai format Q1, Q2, Q3 (deux tours lancés par séance, erreurs selon la régularité, piste qui s'améliore, forme du week-end).
- Départ (compétence départs), course tour par tour avec de vraies positions : air perturbé, aspiration, trafic, dépassements (compétences dépassement et défense, batterie pour attaquer ou défendre, conduite agressive et accrochages), arrêts qui font ressortir la voiture à sa vraie place, abandons au tour où ils arrivent.
- Données des fiches de circuits branchées : difficulté de dépassement et perte réelle de la voie des stands (`data/grille-2026/course-circuits.csv`, outil `tools/circuits/course-circuits.mts`).
- Fiche du Grand Prix : place de départ et dépassements de chaque pilote.
- Outil `tools/banc-pilotes-piste.mts` (22 pilotes sur la piste, compétences en situation) ; tests `tests/course-piste.test.ts`.

### Modifié
- Dépassement, défense et départs ne comptent plus dans le rythme moyen du pilote : ils jouent en situation (D-194).
- McLaren : virages lents 18 → 17 au départ (avance trop forte avec les sensibilités de course).

## [Phase 13b+ — essais libres] — 28/11/2026

### Ajouté
- Trois séances d'essais libres par Grand Prix, six programmes (réglages, longs relais, simulation de qualification, apprentissage du circuit, essai d'une pièce, jeune pilote), commande commune `essais.programmes`, plan par défaut pour l'IA.
- Carte « Essais libres » dans la fiche d'un pilote titulaire ; perte de réglage dans le détail des résultats.
- Événements `essais.programmes`, `essais.piece`, `essais.jeune`. Format de sauvegarde 37 (migration et test). Tests `tests/essais-libres.test.ts`.

### Modifié
- Détail des résultats arrondi au millième de % du tour (sauvegarde bornée).

## [Phase 13c — aléas de course] — 28/11/2026

### Ajouté
- Voiture de sécurité, VSC et drapeau rouge (causes : accidents, pannes, débris), arrêts sous neutralisation, relance groupée.
- Petites erreurs à chaque tour (régularité, consigne de conduite, pluie, circuit, fatigue, pression).
- Pluie qui arrive ou s'arrête pendant la course, changement de pneus selon l'intelligence de course.
- Pannes plus fréquentes par forte chaleur ; fatigue physique en fin de course (condition) ; sang-froid sous pression en fin de course.
- Fiche du Grand Prix : neutralisations, météo, petites erreurs, pneus réellement utilisés.

### Modifié
- Qualification : part propre au tour lancé et forme du week-end comptée à 60 % (la pole gagnait trop souvent).

## [Phase 13d — décisions en course] — 28/11/2026

### Ajouté
- Stratège de chaque écurie (directeur sportif) : undercut, couverture, arrêts sous neutralisation et réaction à la météo selon son style et sa compétence stratégie.
- Commande commune `course.style` (prudent, équilibré, offensif) et son choix dans la fiche d'un pilote titulaire ; arrêts décidés en course dans le détail des résultats.

## [Phase 13e — course en direct] — 28/11/2026

### Ajouté
- Écran « course en direct » : classement tour par tour, écarts, pneus, arrêts ; lecture, pause, avance rapide ; pause aux moments clés ; journal des gains et pertes.
- Ordres en direct (commande commune `course.ordre`) : arrêt avec choix des pneus, conduite, pneus, batterie ; rejoués par la vraie course.
- La partie s'arrête la semaine d'un Grand Prix pour proposer de le regarder ou de le simuler.

## [Phase 13f — vue 2D] — 28/11/2026

### Ajouté
- Vue 2D de la course en direct : vrai tracé du circuit, un point par voiture (couleur par écurie, vos pilotes nommés), glissement d'un tour au suivant, piste mouillée et neutralisations visibles.

## [Campagnes de test du moteur de course] — 28/11/2026

### Ajouté
- Outils `tools/campagne-g.mts` (valeur des décisions du joueur), `tools/campagne-cd.mts` (consignes et arrêts), `tools/campagne-e.mts` (météo), `tools/campagne-f.mts` (incidents et cohérence), `tools/campagne-pieces.mts` (pièces en course), `tools/scenarios-emergents.mts` (10 scénarios) ; banc des pilotes complété (toutes les compétences, sec et pluie).
- Ordres en direct « rester dehors » (overcut) et « garder ces pneus » (pari météo).
- Interrupteurs de banc `course.erreurs`, `course.pannes`, `course.incidents`, scénarios météo imposés ; test de déterminisme.

### Corrigé
- Un arrêt demandé en direct avance le prochain arrêt prévu au lieu de supprimer les suivants.
- L'anticipation de la pluie par le joueur n'est plus annulée par la réaction automatique.
- Une conduite rendue agressive en course augmente le risque d'accident.

## [Chantier gameplay des courses] — 29/11/2026 (nuit)

### Ajouté
- Modes de course automatique, assisté (par défaut) et manuel ; propositions chiffrées du stratège (au plus 4 par course) ; onglets Pilote 1 / Pilote 2.
- Stratège qui projette la course avant de décider, sans connaître l'avenir ; erreurs selon sa compétence ; prise de risque selon la position ; briefing d'avant-course.
- Bilans vrais des décisions (course rejouée sans la décision).
- Vie des pneus en fourchette (vie réelle cachée, usure cumulée, air perturbé, chaleur) ; position en piste plus précieuse.
- Météo complète : humidité progressive, averses d'intensité variable, intermédiaires, radar imparfait.
- Drapeau rouge : changement de pneus libre et choix du composé.
- Outils `tools/banc-decisions.mts`, `tools/campagne-gameplay.mts`.

### Corrigé
- Un arrêt avancé recalcule la fin de course au lieu de faire tomber la voiture dans la falaise.
- Un ordre du joueur n'est plus écrasé, pendant son tour, par une règle automatique ; la stratégie recalculée ne lit plus la météo du tour suivant.
- Une voiture ne reste plus bloquée derrière une deuxième voiture qui s'arrête au même tour (elle perdait un arrêt entier sans s'arrêter).
- La projection du stratège compte les arrêts restant à faire après son horizon.
- Sous la pluie, les arrêts sont prévus selon la vie des pneus pluie et intermédiaires (avant : un seul relais jusqu'à l'arrivée).

### Modifié
- Course regardée : vitesses x1 (temps réel d'un tour) à x128 et Max, x8 par défaut ; retour automatique en x1 aux moments importants (ou pause, au choix) ; voitures qui glissent pendant tout le tour (D-205).

- Course regardée : jauges par pilote (pneus, batterie, carburant), historique des pneus de chaque voiture, graphique météo avec le radar et les plages de chaque pneu (D-206).
- Course regardée : « si on rentre maintenant » (place de sortie estimée), écarts et tendance avec les voisins, derniers temps au tour, pneus des voisins, perte d'un arrêt sur le circuit, avis du stratège en fourchette (D-207).

### Corrigé (audit externe)
- Un pari météo raté n'immobilise plus la voiture sur de mauvais pneus jusqu'à l'arrivée ; un pneu imposé ne vaut que pour le relais suivant.
- La batterie « conservatrice » a un effet réel (recharge plus rapide, léger ralentissement).
- Un seul radar par écurie : l'affichage et le stratège ne se contredisent plus.

- Double arrêt : la seconde voiture d'une écurie attend la fin de l'arrêt de la première (D-211).
- Usure des pneus et consommation de carburant suivies tour par tour selon la consigne du tour ; risque d'erreur et d'accident selon l'humidité du tour ; règle des deux composés levée seulement après des pneus de pluie ; alertes hors du budget de propositions ; style de l'écurie pris en compte par les propositions ; avis du stratège stable d'un tour à l'autre (audit externe).

- Budget de développement : un budget plus haut ne donne plus moins de pièces ; l'écran Finances dit quelle part du budget peut vraiment être dépensée sous le plafond (D-212).
- Vie des pneus et calcul des stratégies alignés sur la même règle d'usure (la conduite agressive ne fait plus tomber l'équipe dans la falaise par surprise).

- Qualifications jouables avec chronomètre (D-209) : Q1 18 min, Q2 15 min, Q3 12 min ; jusqu'à 3 sorties par séance (1 ou 2 tours lancés) ; piste qui s'améliore, trafic, drapeau rouge, météo propre aux qualifications ; écran en direct (Envoyer / Rappeler, limite d'élimination, vitesses x1 à Max) avant la course, ou course seule.
- L'équipe avance l'arrêt prévu quand une consigne plus dure use le train plus vite (hors mode manuel).

### Mesures
- Rapport `docs/rapports/gameplay-course/rapport.md` : banc des décisions, cinq profils de joueur, circuits, 20 situations reproductibles, saisons complètes.

- Trains de pneus comptés (D-213) : par pilote et par week-end, 13 trains secs (répartition selon le circuit), 4 intermédiaires et 3 pluie ; les essais libres et chaque sortie de qualification usent un train ; la course se construit avec les trains restants (un train usé repart avec son usure). Pneus de pluie toujours disponibles en course.
- Qualifications : choix du composé et du train (neuf ou déjà utilisé) au bouton « Envoyer » ; trains restants affichés ; un train usé est plus lent.
- Stratégies variées pour l'IA (D-213) : choix parmi les stratégies proches de la meilleure selon la philosophie de l'écurie (stable, qui dérive d'une saison à l'autre et suit l'objectif au championnat), la place sur la grille, la difficulté de dépasser et la compétence du stratège ; stratégie de départ choisie après les qualifications. Écran de stratégie d'avant-course : trains restants et propositions avec ces trains.
- Stratégies de l'IA resserrées (D-213 bis) : plan par écurie (le coéquipier suit la base de l'écurie, sauf écart de plus de 6 s), marge 1 s, erreur 0,5 s, usure des essais libres divisée par deux : 4,7 à 4,9 stratégies par course (cible du porteur : 3 à 5).
- Écran titre (Continuer, Nouvelle partie, Charger une partie) ; nouvelle partie en 4 étapes : manager, départ, nom de l'écurie, livrée de la voiture (dessin vectoriel, aperçu de côté et de dessus : couleurs, ailerons, motif, numéros, casque) ; 3 emplacements de sauvegarde, anciennes sauvegardes reprises (D-214). Couleurs inventées pour les écuries de l'IA, visibles sur la piste 2D. Format de sauvegarde 39.
- Carrière du manager (D-215) : le conseil juge sur les moyens que le manager ne contrôle pas ; jamais de renvoi sans une saison d'avertissement avec objectif chiffré (joueur comme IA, rachat compris) ; l'argent qui dort en caisse est repris en dividendes ; l'objectif du propriétaire ne descend plus sous ce que permettent les moyens ; message « Pourquoi notre voiture recule » avec ses causes ; bilan de saison sur l'accueil et dans les Archives. Format de sauvegarde 40.
- Illustration de l'écran titre (générée par le porteur avec ChatGPT, `public/images/titre.webp`, 51 Ko) ; document des prompts des 12 images prévues : `docs/echanges/prompts-images-chatgpt.docx`.

### Corrigé (bilan de joueur, 10 saisons avec Audy, 29/11)
- Accueil : plus de classement « 3e · 0 pts » avant la première course de la saison.
- Finances : l'objectif du propriétaire n'est plus affiché « atteint » en cours de saison (« actuellement Xe, en bonne voie / en retard ») ; le premier bilan annuel est expliqué (clôture en janvier).
- Actualités : les faits révélés par la presse et les scandales ont une phrase lisible (avant : « (marche : offre) », scandale sans détail).
- Dilemmes techniques : « l'aileron arrière », « les suspensions » (avant : « le aileron », « le suspensions »).
- Chronique : pas de « victoire surprise » pour l'écurie la plus victorieuse de la saison ni pour le champion en titre.
- Marché : situation à jour de chaque pilote (a signé ailleurs, sous contrat avec, indemnité estimée avant l'offre).
- Un contrat signé annulé par une retraite est annoncé (avant : la recrue disparaissait sans message).
- Licenciement : coût affiché avant de confirmer.
- Un pilote qui refuse de prolonger dit pourquoi, et ne réclame plus d'augmentation dans les 26 semaines qui suivent.
- Conception : l'avis du responsable donne le réglage de concept conseillé (bouton pour le prendre) et explique le recul d'efficacité d'un changement de concept.
- Création du manager refaite (carte du manager, nom, nationalité avec drapeau, âge de 28 à 70 ans) ; éditeur de livrée en « studio » : 8 styles à faire défiler, 4 couleurs (primaire, secondaire, tertiaire, garniture), casque, numéros, préréglages, peinture aléatoire ; format de sauvegarde 41 (couleur tertiaire facultative). 
- Livrée : la voiture est désormais un rendu 3D (images de profil et de dessus fournies par le porteur, sans logo) colorié en direct : carrosserie en multiplication (reflets conservés), ailerons teintés par la garniture, styles calés sur la forme de la voiture (`public/images/voiture/`, environ 350 Ko).
- Garage (écran Technique) : la voiture vue de dessus à vos couleurs, ses 6 pièces en cartes reliées à leur place (niveau, version, projet en cours), résumé à gauche (niveau moyen, fiabilité, rang moyen sur les circuits à venir, fatigue des pôles, budget pièces). Seul ce que l'écurie sait est affiché (D-170).

## D-216 — marché : rachat par offre à l'employeur, boîte de réception (29/11/2026)

### Modifié
- **Un contrat en cours ne se rompt plus jamais seul** : une écurie qui veut une personne sous contrat propose l'indemnité à son employeur, qui accepte ou refuse. La personne ne répond qu'après l'accord. Plus de clause de rachat automatique dans les contrats d'emploi.
- Joueur : une offre de rachat d'un de vos pilotes (ou de votre personnel, si vous le gérez) est une **décision bloquante** ; réponse dans l'écran Marché (accepter / refuser). Refuser garde la personne ; si elle voulait partir, elle vous en veut.
- IA (et domaines délégués) : elle garde ses **piliers** (meilleur pilote, personnel de niveau 15 ou plus), sauf crise financière ; elle cède les autres. Quand elle garde un pilier courtisé, elle tente de le prolonger en l'augmentant.
- Format de sauvegarde 42 (migration sans transformation).

### Ajouté
- **Boîte de réception du marché** (accueil et écran Marché) : offres acceptées, refusées (avec la raison), expirées, approches de vos gens, réponses des employeurs, rachats, contrats signés qui tombent. Un nouveau message **arrête « Continuer »**.
- Case « Masquer ceux qui ont déjà signé ailleurs » dans les cibles du marché (cochée par défaut).
- Habillage du jeu avec les 27 images d'ambiance du porteur : fond assombri derrière chaque écran (l'image change chaque semaine de jeu), bandeau d'en-tête avec le titre de l'écran, écran de chargement animé pendant la simulation (images en fondu, conseils), vignette de victoire ou de podium à l'accueil.
- Outil de mesure `tools/diagnostic-marche.mts`.

## Écran de course en plein écran (29/11/2026)

### Modifié
- La course en direct occupe tout l'écran : classement à gauche (couleur d'écurie, gomme, écart, usure de nos pneus), circuit au centre, cartes de nos deux pilotes à droite (place, anneau d'usure des pneus, style, carburant, batterie, boutons Stand et Écarts), barre du bas (météo actuelle, eau sur la piste, radar, consigne d'équipe).
- Tout s'ouvre en fenêtres par-dessus la course : choix des gommes en cartes (trains restants), style (Attaquer / Neutre / Conserver pour la conduite, les pneus et la batterie), consigne d'équipe (Prioriser A / Même statut / Prioriser B), météo, briefing, journal, écarts avec les voisins, stratégie de départ, avance rapide et réglages.
- Le stratège propose dans une bulle au-dessus du circuit ; le dernier fait de la course s'affiche en bas du circuit.
- Choix du mode (Assisté / Automatique / Manuel) en grandes cartes sur une image d'ambiance.
- Circuit : voitures numérotées à leur place, étiquettes de nos pilotes, herbe et asphalte ; décor peint vu de dessus quand il existe (Spa pour l'instant), cadré exactement sur le tracé.

## Phase 14 — carrière du manager (D-217, 29/11/2026)

### Ajouté
- Un renvoi (ou un contrat non prolongé) ne termine plus la partie : le manager est **sans poste**. La saison continue sans lui ; bouton « Attendre des offres ».
- **Offres de poste** des écuries qui cherchent un team principal (conseil qui a averti le sien, résultats loin de ses moyens), selon la **réputation** du manager (places gagnées sur le classement attendu, titres, moins les renvois) et l'exigence de l'écurie. Au plus tard après 16 semaines sans offre, une écurie fait un pari sur lui.
- En poste, après la saison, une écurie mieux dotée dont le patron est sur la sellette peut vous approcher (carte « Offres de poste » sur l'accueil).
- Accepter (vous quittez votre écurie tout de suite), refuser (elle ne revient pas dans la saison), prendre sa retraite (fin de partie avec le bilan de carrière : postes, saisons, classement obtenu contre attendu, réputation).
- Format de sauvegarde 43 : une partie terminée par un renvoi reprend, manager sans poste.

## D-216 terminé et style (nuit du 29 au 30/11/2026)

### Ajouté
- Délégation du personnel : l'équipe **propose** les remplacements (vous acceptez ou gardez la personne) et ne touche jamais à vos propres recrues.
- **Fins de contrat** (écran Équipe) : toutes les prolongations de la saison sur une page, avec l'avis de l'équipe et « Suivre tous les avis ».
- **Remplaçant immédiat** : une personne sans contrat peut rejoindre l'écurie tout de suite (case dans le formulaire d'offre).
- **Qualifications en plein écran** : classement avec la limite d'élimination et l'état (PISTE / STAND), circuit et chrono au centre, cartes de vos pilotes avec le choix des gommes (T, M, D, I, P, train usé) et « Envoyer / ×2 / Rappeler au stand », grille de départ à la fin.
- **Dépêches des médias** : après chaque simulation, les articles marquants de la période s'affichent un à un.
- **Actualités en boîte de messages** : la liste à gauche, l'article choisi à droite (média, fiabilité, genre).
- **Style** : titres en capitales condensées, bandeau de titre sur chaque carte, boutons en pastille, trésorerie et classement dans la barre du haut.

### Modifié
- Une star exige plus d'une petite écurie : à son prix normal, elle n'accepte plus qu'environ une fois sur cinq (au lieu de deux sur trois) ; il faut payer plus et promettre le statut de n°1.
- Mode « Assisté » vérifié : 2,2 propositions par course en moyenne, ce n'était pas une panne.
- Format de sauvegarde 44 (champs facultatifs, migration sans transformation).

## D-219 — stars et clause de sortie (30/11/2026)

### Ajouté
- Les 5 meilleurs pilotes **refusent de négocier** avec une écurie trop mal classée (« ne souhaite pas négocier avec votre écurie ») : la star n°1 ne parle qu'aux 3 premières écuries, les n°2 et 3 aux 5 premières, les n°4 et 5 aux 7 premières. Une écurie qui remonte devient fréquentable ; un grand qui chute perd les meilleurs. Signalé dans la liste des cibles du marché.
- **Clause de sortie** dans une offre de pilote : « un podium la 1re saison » ou « deux podiums en deux saisons ». Elle rassure une star ; si la condition n'est pas remplie, le pilote peut partir sans indemnité ni accord, entre la fin de la saison et le premier Grand Prix suivant (message dans la boîte de réception).
- Une signature faite à l'intersaison (après la semaine des fins de contrat) pour la saison suivante prend effet tout de suite.
- Format de sauvegarde 45.
- D-219 bis : à la limite de son seuil, **c'est la star qui impose la clause de sortie** (au seuil même : un podium la 1re saison ; un rang au-dessus : deux podiums en deux saisons). L'IA ajoute d'elle-même la clause exigée à ses offres.

## Décors et réactions (30/11/2026)

### Ajouté
- **Les 30 circuits ont leur décor vu de dessus** (images du porteur), chacun vérifié en superposant notre vrai tracé : course, qualifications et accueil.
- **Réactions des supporters** après chaque Grand Prix simulé (dépêche « réseaux sociaux ») : un message par pilote de l'écurie selon son résultat (victoire, podium, points, course ratée, abandon). Pseudos et textes fictifs.
- Téléphone en paysage : bandeaux d'écran et titres de cartes plus compacts.
- Avant la course, l'**objectif du sponsor titre** pour ce Grand Prix (prudent, intermédiaire, audacieux ou aucun, avec la prime et les chances estimées) se choisit directement sur l'écran du choix du mode.
- Rapport des mesures D-213 (trains de pneus), D-208 (consignes d'équipe de l'IA) et D-215 (conseil) : `docs/rapports/d-213-215/rapport.md`. Constat défavorable : un avertissement du conseil n'est presque jamais levé (objectif souvent hors d'atteinte).
- Portraits génériques prêts (visages à fournir), y compris pour les pilotes et le personnel créés au fil des saisons.

## Portraits et conseil (30/11/2026)

### Ajouté
- **Portraits des pilotes** (visages inventés fournis par le porteur) sur l'écran de course, les qualifications et la fiche d'une personne ; chaque pilote, y compris ceux créés au fil des saisons, garde toujours le même visage. 24 visages de pilotes. Le visage suit le prénom : un prénom féminin reçoit un visage de femme. **Portraits du personnel** (ingénieurs, directeurs) : 17 visages d'hommes et 10 de femmes, même principe.
- Outil `tools/diagnostic-avertissements.mts`.
- **Pas de pilote femme pour l'instant** (porteur) : les prénoms féminins sont marqués `prenom_f` dans `data/commun/noms.csv` ; un pilote généré n'en reçoit plus, le personnel oui. Format de sauvegarde 46 : une partie déjà commencée garde l'ancien tirage (elle ne sait pas quels prénoms sont féminins). Test `tests/prenoms-pilotes.test.ts`.

### Modifié
- D-220 : l'objectif fixé par le conseil lors d'un avertissement demande au plus **2 places** de mieux que le rang actuel (porteur). Mesure : 9 avertissements tenus sur 25 (36 %) ; avec 3 places, aucun effet (5 sur 23, comme sans plafond).

### Corrigé
- Mesure du conseil : les avertissements levés étaient sous-comptés (fait archivé avant la fin de la simulation) ; vrai taux 22 %, et non 4 %.
- Mesure de la remontée des petites écuries avec la règle des stars (D-219) : aucun frein mesuré (14 des 18 dernières écuries passent par le top 5 en 12 saisons, avec ou sans la règle) ; 28 % de saisons avec une star en moins chez elles. Fiche `fiche-stars-negociation.md`, outil `tools/diagnostic-remontee.mts`.

## Bilan joueur n°2 — premières corrections (30/11/2026)

### Corrigé
- **Sauvegarde automatique** après chaque Grand Prix couru et au moins toutes les 4 semaines de jeu, en plus de la fin de saison (avant : une fois par an ; 41 semaines perdues à la fermeture du navigateur).
- **Vitesse de lecture** : le choix « moments importants » (repasser en x1, pause, ne rien changer) est retenu d'une séance à l'autre et vaut aussi pour les qualifications (avant : toujours x1 en qualifications, sans choix ; en course, le choix revenait à x1 à chaque Grand Prix).

### Modifié (bilan joueur n°2, suite)
- **D-222 : le conseil juge le team principal sur ce qu'il a hérité** (voiture, installations, argent compté jusqu'au plafond), et non plus sur l'argent du propriétaire sans plafond. Audy n'est plus « attendue » 1re. Format de sauvegarde 47.

### Ajouté
- **File d'attente des projets de pièces** (D-223) dans l'écran Voiture : jusqu'à 6 projets, lancés seuls dans l'ordre dès que possible.
- **Recruter un pilote de réserve** (D-224) : choix « titulaire / réserve » dans une offre.
- Rapport `docs/rapports/bilan-joueur-2/rapport.md`.
- **D-226 : acheter un pilote sous contrat dépend du prix** : vous fixez l'indemnité (jusqu'à 5 fois la base) ; après un refus, l'écurie annonce son prix et vous pouvez revenir avec plus.
- **Résultat du Grand Prix** en tête des dépêches après chaque course : places, places gagnées depuis la grille, points, duel des coéquipiers, championnat et objectif du propriétaire (audit externe, idée 2).
- Le message d'avertissement du conseil explique d'où vient l'objectif et ce qui évite un nouvel avertissement (audit externe, idée 3a).
- Pilote libre au départ (sans contrat) : Théo Pourchère (D-227).
- Outil `tools/diagnostic-renouvellements.mts` : fins de contrat des titulaires et courbes de carrière ; mesure dans `docs/rapports/bilan-joueur-2/`.

### Corrigé
- Renommer son écurie changeait la simulation (D-214 : la livrée est un affichage) : la diffusion des fuites et les révélations de presse tiraient leur hasard d'après le numéro de l'événement, décalé par l'événement « écurie renommée » ; clé stable (contenu du fait). Le renommage ne fait plus d'article. Les tirages de ces deux mécaniques changent pour toutes les parties (même loi, autres valeurs).

### Modifié (D-225)
- **Qualifications moins « loterie »** : un tour gêné par le trafic ou une erreur est refait s'il reste le temps de le boucler ; chaque stratège décale ses sorties vers les moments les moins encombrés. Mesure : Verstapen devant Hadjard 78 → 71 %, défaites dues au seul trafic 46 → 20 (rapport `docs/rapports/qualifs-trafic/rapport.md`).
- Fiche à valider : `docs/systemes/fiche-prolongations-agents.md` (prolongations selon les performances, agents qui démarchent un an avant).
- **Qualifications, version 2** : la gêne dépend de la proximité réelle en piste (voiture lente juste devant) ; choisir son moment de sortie compte, comme en vrai. Tours gênés 42,8 → 8,6 %.

### Ajouté (D-228)
- **Prolongations selon les résultats** : un pilote battu par son coéquipier est moins souvent gardé ; un jeune prometteur disponible peut prendre sa place. L'avis de votre équipe sur une fin de contrat le dit.
- **Agents qui démarchent un an avant la fin du contrat** : vous recevez des propositions de pilotes pour la saison d'après, et vous êtes prévenu quand votre pilote est proposé ailleurs.
- Qualifications sur téléphone : les boutons « Envoyer » et « ×2 » étaient coupés sous le choix des pneus ; ils sont sur la même ligne, et la colonne des pilotes défile.
- Outil `tools/diagnostic-grille.mts` : changements de pilotes par saison, plus gros potentiels, déclin des anciens.
- **Qualifications : les voitures en piste sont dessinées sur le tracé** (tour de sortie et de rentrée en transparence, vos pilotes plus gros avec leur nom).
- **Application installable** depuis Chrome (« Installer l'application » / « Ajouter à l'écran d'accueil ») : icône APEX, plein écran en paysage, service hors ligne qui charge toujours la dernière version publiée.
- Dépêches : un même fait repris par plusieurs journaux ne s'affiche qu'une fois. Scandale : le texte dit ce que la presse révèle et ce que cela coûte à l'écurie.
- **Grille plus stable** : une écurie garde plus volontiers un titulaire qui fait le travail (prime de maintien, progression attendue comptée). Changements de pilote par saison : 6,3 → 4,0 en moyenne (cible 1 à 3 non atteinte).
- **Téléphone tenu droit** : le jeu s'affiche directement tourné en paysage (plus d'écran « Tournez votre appareil ») ; au premier toucher, il demande le plein écran verrouillé en paysage quand le navigateur l'accepte.
- Application installée : mode d'affichage « application » standard (plus compatible ; plein écran quand le téléphone l'accepte), icônes séparées « normale » et « masquable ».
- Application installée : fiche d'application alignée sur celle de Paddock, qui s'installe bien sur le même site (orientation libre, mode standard, sans identifiant ni plein écran imposés) ; le paysage est géré par le jeu (affichage tourné, plein écran au premier toucher).
- **Mise en ligne en environ 1 minute** (D-229) : le site est publié dès sa construction ; les tests et la mesure d'équilibrage (environ 24 minutes) tournent à côté sans bloquer ; la mesure d'équilibrage n'est lancée qu'à la demande.
- **Téléphone tenu droit : affichage coupé corrigé** (application et site ; jeu tourné posé sans « position fixe », que Chrome sur Android découpait avant de le tourner). Le jeu tourné en paysage applique désormais les règles de mise en page du paysage (largeur et hauteur échangées), au lieu de celles d'un écran étroit.
- **Qualifications : menu dépliant par pilote** (toucher le pilote) : pneus (avec les trains neufs restants), quand l'envoyer (maintenant ou dans 1 à 8 minutes), 1 ou 2 tours lancés, quand le rappeler (maintenant ou après le tour en cours), sorties programmées affichées.
- **Numéro de version affiché** en haut de l'écran (titre et en-tête de la partie) : **v1.1** pour cette mise en ligne ; +0,01 à chaque mise en ligne (1.99 puis 1.99.1…), étiquette git par version pour revenir en arrière.
- **v1.2** : la page est toujours redemandée au site (le navigateur gardait une copie jusqu'à 10 minutes : la nouvelle version tardait à apparaître) ; numéro de version plus visible.
- **v1.3** : l'application installée s'ouvre en paysage (fiche d'application) ; au premier toucher, si le téléphone refuse de passer en paysage, le jeu quitte le plein écran (Chrome sur Android n'affichait que la moitié du jeu tourné).
- **v1.4** : le jeu mesure lui-même la taille de l'écran au lancement puis à chaque changement : sur Android, l'écran tourné n'était plus coupé qu'à l'ouverture (un rafraîchissement le corrigeait).
- **v1.5** : écran titre en pleine page et centré (plus de marge réservée à gauche) ; application installée en plein écran, ouverte en paysage (la modification annoncée en 1.3 n'avait pas été appliquée).
- **v1.6** : en paysage, le plein écran est gardé même si le téléphone refuse le verrouillage (la 1.3 le quittait : barre d'état et bande noire restaient visibles), et redemandé au toucher s'il a été perdu.
- **v1.7** : écran titre plus élégant (titre en lettres fines espacées avec un trait rouge, boutons rectangulaires plus bas à bordure fine, texte plus léger, en-tête plus discret, image sur toute la hauteur).
- **v1.8** : plus de bandeau en haut de l'accueil ; le numéro de version est à côté du grand titre « APEX MANAGER ».
- **v1.9** : nouveau fond de l'accueil (voiture fictive au garage, coucher de soleil, plus lumineux et plus net) ; voile sombre à gauche allégé.
- **v1.10** : image d'accueil choisie par le porteur (sponsors inventés) ; plein écran demandé au toucher et gardé dans toutes les positions du téléphone (plus de barre d'état), le jeu remesurant l'écran à l'entrée en plein écran.
- **v1.11** : fiche d'application remise comme celle de Paddock (l'icône installée ne s'ouvrait plus avec « plein écran + paysage », comme lors du premier essai) ; le plein écran est obtenu au premier toucher.
- **v1.12** : l'image d'accueil occupe tout l'écran, bord à bord ; seul le texte garde une marge pour l'encoche de la caméra.
- **v1.13** : le plein écran se déclenche au relâchement du doigt ou au clic (sur écran tactile, le simple appui n'autorise pas le plein écran : il ne s'activait qu'au hasard).
- **v1.14** : échelle des potentiels (D-231) : Verstapen 19, meilleurs jeunes à 18, très bons à 17 ; pilotes générés au départ beaucoup moins souvent à 19–20. Nouvelles parties seulement.
- **v1.15** : affichage téléphone (D-232), étape 1 : détecté automatiquement selon la hauteur de l'écran ; en-tête plus fin, plus de photo en haut des écrans ; accueil en deux colonnes (décisions et messages à gauche, prochain Grand Prix, championnat et finances à droite) qui tient dans l'écran.
- **v1.16** : affichage téléphone (D-232), étape 2 : marché (postes en onglets, candidats à gauche, fiche et offre à droite), équipe (effectif à gauche, pilotes en tête ; fiche ou fins de contrat à droite), actualités à la hauteur de l'écran.
- **v1.17** : onglet Technique refait (D-233) : sous-onglets Voiture (dessin cliquable, pièces et qualités classées sur la grille, ★ pour le prochain circuit), Projets en cours (une seule liste, barres d'avancement, prioritaire, abandon confirmé), Nouveau projet (pièce → orientation → récapitulatif, effet prévu sur les classements), Recherche et avenir. Livrée dans Réglages, équipe des stands dans Équipe, installations dans Finances. « Reprendre la main » directement dans l'onglet.
- **v1.18** (D-234) : en course, fenêtre « Commandes » : allure sur 5 niveaux, carburant, batterie en 4 modes avec jauge et assistance aux duels, tactiques d'attaque et de défense, chaque option avec ses effets réels ; cartes pilotes à 5 tuiles. Stratégie : plans A à D par pilote (frise d'usure, fenêtres d'arrêt, temps estimé), choix du plan de départ, et en course « passer au plan B » ou régler la fin de course. Bouton « Circuit » : chiffres utiles, météo attendue, éditions précédentes. Bug corrigé : sous voiture de sécurité, les pneus ne vieillissaient pas. Document « ce qui reste à étudier » : `docs/rapports/consignes-course/a-etudier.docx`.
- **v1.19** : assistant de conception refait sur le modèle de référence du porteur : 1. pièce (position sur la grille, gain estimé, conseil), 2. essais (soufflerie, simulations, essais normaux ou renforcés), 3. priorités (curseur d'orientation, tableau « ce que la pièce change », actuel → nouveau), 4. équipe et lancement (rythme, priorité, résumé, budget), fenêtre « Commencer le projet » ; effet prévu toujours visible (sur la grille ou en valeurs, « + » = mieux) ; pôle complet signalé avant de confirmer.

## [Bilan Cadilac, version 1.20] — 01/12/2026

### Corrigé (bilan de partie Cadilac sur 10 saisons)
- Écran de course : avant le premier tour, « Grille de départ » montre la grille des qualifications (avant : l'ordre après l'envol).
- Fins de contrat : une personne qui a annoncé sa retraite n'est plus à prolonger (ni avis « prolonger », ni décision en attente).
- Propositions de remplacement : un même candidat n'est plus proposé (ni visé par une offre) pour deux postes de la même écurie.
- Sponsors : une offre impossible (même secteur, plus de place) le dit et ne propose plus « Signer » ; signer un contrat décline aussitôt les offres devenues impossibles.
- Demande d'augmentation : hausse minimale de 0,1 M€ (`DEMANDE_AUGMENTATION.hausseMinimaleMEUR`), plus de « 0,2 à 0,2 M€ ».
- Avis de prolongation : « un remplaçant ferait mieux » quand il est meilleur.
- Qualifications en direct : un pilote éliminé à la fin de la séance est annoncé « éliminé », plus « à 0:00 de la fin ».
- Rumeurs : un fait privé n'est repris que s'il a moins de 12 semaines (`RUMEURS_MEDIAS.ageMaxFaitSemaines`) et si la personne est toujours chez le même employeur.
- Dépêches : un pilote qui avait re-signé « entame son nouveau contrat » au lieu de « rejoindre » son écurie ; le bilan de saison ne le compte plus comme recrutement.
- Données : « Mékies » devient « Mekkies » (nom réel insuffisamment altéré ; nouvelles parties).
- Textes périmés (sauvegarde automatique, « phase 10 », arrêts aux stands « à partir de la phase 13 ») mis à jour.
- Assistant de conception : « Confirmer » grisé quand le budget de pièces ne couvre pas le projet.
- Non fait, volontairement : Cadilac comme départ proposé (D-185 ne prévoit qu'Audy et Alpyne ; question posée au porteur).

## [Préparation course, version 1.21] — 01/12/2026

### Ajouté
- Page « Préparation course » (D-235) entre le choix du mode et le départ : cartes des deux pilotes (place, stratégie en frise, confiance, pneus, carburant, allure, batterie, tactiques), trains restants et règle des deux composés, objectif du sponsor, consigne d'équipe ; éditeur de stratégie en pleine page ; onglet circuit et week-end (fiche, météo, briefing). Bouton « Commencer la course ».

### Corrigé
- Une consigne donnée avant le départ (ou pour le tour suivant) s'affiche tout de suite (avant : l'ancienne restait affichée jusqu'à sa prise d'effet).
- Carte de la grille : les numéros suivent la grille des qualifications.

## [Options de course, 1re étape, version 1.22] — 01/12/2026

### Ajouté (D-236)
- Commandes de course : chaque option affiche son effet estimé **jusqu'à l'arrivée** (secondes gagnées ou perdues, places), calculé par le moteur avec l'estimation d'usure de l'équipe (`effetConsigne`).
- Alerte quand le pilote est à moins d'1 s de la voiture devant : une allure plus rapide ne fait presque rien gagner tant qu'il ne dépasse pas.
- Mode Assisté : sans réponse à une proposition « voiture de sécurité », le stratège décide seul (comme en Automatique) ; « Refuser » envoie un vrai ordre « rester en piste » (`rester`), respecté par le stratège.

### Modifié
- Les anticipations du radar que le stratège déconseille ne sont plus proposées (les alertes du moment restent).
- Fil d'actualité : rien d'antérieur au début de la partie (porteur).

### Corrigé
- Un ordre sans rapport avec l'usure (carburant, tactique, batterie) pouvait avancer l'arrêt prévu par l'équipe : un arrêt en plus, sans raison. L'arrêt n'est plus avancé que si la nouvelle consigne use davantage les pneus.

## [Technique : concevoir puis fabriquer, version 1.23] — 01/12/2026

### Ajouté (D-237, étape A + B)
- La conception produit une **version** de la pièce, rangée à l'atelier avec l'estimation du responsable ; l'équipe du pôle est libérée à la fin de la conception.
- Onglet **Technique → Fabrication** : choix de la pièce et de la version, quantité (1 à 4 : voiture 1, voiture 2, rechanges), approche normale, accélérée ou urgente (délai, coût, risque de rebut, fatigue de l'atelier), résumé (1re et dernière pièce, prochain Grand Prix, coût, budget, risque) ; commande `fabrication.lancer`.
- Exemplaires fabriqués l'un après l'autre : montés par le responsable sur la première voiture qui y gagne (voiture 1 d'abord), sinon en réserve ; commande `fabrication.monter` pour monter un exemplaire de réserve.
- La **voiture 2** peut porter d'autres versions que la voiture 1 : qualifications et course utilisent la voiture de chaque pilote (`numeroVoiture`).
- Décision « prête à fabriquer » à l'accueil.
- IA et directeur technique délégué : fabrication de deux exemplaires en approche normale quand la version apporte un gain estimé.
- Format de sauvegarde 48 (table des fabrications), migration et tests (`tests/fabrication-d237.test.ts`).
- Banc `tools/banc-technique.mts` et rapport `docs/rapports/technique-v2/rapport.md` (développement plus rapide pour toutes les écuries : à reprendre dans la campagne d'équilibrage).

## [Casses et pièces de réserve, version 1.24] — 01/12/2026

### Ajouté (D-238)
- Après un accident en course, chaque pièce de la voiture peut casser (aileron avant presque toujours, châssis rarement) : remplacée par un exemplaire de réserve de la même version, sinon réparée en urgence (efficacité réduite sur cette voiture) jusqu'à la sortie d'un exemplaire neuf, monté en priorité sur la voiture touchée.
- Fabrication : badge « ⚠ cassée », état « réparée en urgence » ; décision « réparée en urgence » à l'accueil.
- IA et directeur technique délégué : refabrication des pièces cassées (approche accélérée) et un exemplaire de réserve quand l'enveloppe le permet.
- La voiture neuve de l'année efface les dégâts. Format de sauvegarde 49 (pas de casse rétroactive), tests.
- Piste notée (D-239, à discuter) : l'IA des petites écuries pourrait préférer des pilotes réguliers pour limiter le coût des casses.

## [Aileron avant changé à l'arrêt, version 1.25] — 01/12/2026

### Ajouté (D-240)
- Contacts en course : à chaque tentative de dépassement ratée, risque de contact (2 %, plus en conduite agressive ou en attaque forte) ; un contact abîme l'aileron avant de l'attaquant une fois sur trois (−0,5 % du tour).
- Fenêtre Stand : case « changer l'aileron avant pendant cet arrêt » (+9 s, une réserve consommée ; impossible sans réserve) ; alerte au tour de l'accrochage ; « ⚠ aileron » sur la carte du pilote. Hors mode manuel, le stratège change le nez au prochain arrêt. L'aileron arrière ne se change pas en course (réaliste).
- Après la course : réserves consommées ; un aileron encore abîmé à l'arrivée est remplacé par la réserve, sinon réparé en urgence (D-238).

### Modifié
- Le tirage d'un contact a lieu à chaque dépassement raté pour toutes les voitures : les courses changent légèrement (mêmes graines, autres résultats).

## [Fabrication calée sur le calendrier, version 1.26] — 01/12/2026

### Modifié (D-241)
- Délais fixes par exemplaire : normale 15 jours (coût × 1), accélérée 10 jours (× 1,25), urgente 7 jours (× 2, « punition » du manque d'anticipation) ; la qualité du département production réduit le risque de rebut.
- Chaque saison (et une nouvelle partie) commence avec les deux voitures identiques et 3 exemplaires de chaque pièce (deux montés, un en réserve).
- IA : une pièce cassée est refabriquée en urgente si le Grand Prix suivant est à moins de 10 jours, en accélérée à moins de 15, sinon en normale.

## [Recherche dans les emplacements, version 1.27] — 01/12/2026

### Modifié (D-242)
- La recherche passe par des **projets de recherche** (une pièce, un horizon : saison suivante ou règlement annoncé / proposé) qui prennent un emplacement du pôle, le même que la conception : il faut choisir entre concevoir et rechercher. Les anciens programmes sont arrêtés (format 50, savoir gardé).
- Technique → Recherche et avenir : carte « Recherche » (occupation des emplacements, horizon, bouton « Rechercher » par pièce avec coût et durée) ; les projets de recherche apparaissent dans « Projets en cours ».
- IA : recherche selon la saison (conception d'abord, voiture suivante ensuite) et sa situation (écurie distancée, réforme à venir).
- Rapport `docs/rapports/technique-v2/recherche-rapport.md` et banc `tools/banc-recherche.mts`.

## [Préparation des qualifications, version 1.28] — 01/12/2026

### Ajouté (D-243)
- Page « Préparation qualifications » avant la Q1, à trois onglets : Attentes (rang estimé de nos voitures sur ce circuit, Q2/Q3 attendue, hiérarchie estimée, objectif du sponsor), Voitures et pièces (pièces montées par voiture, version, niveau estimé, rechanges, pièces abîmées, fiabilité), Circuit et météo.

### Modifié (D-244)
- Tableau de bord : un seul bouton « Week-end de course ▸ ». Sur les pages de préparation : « Simuler » (calcul d'un coup) ou « Jouer », pour les qualifications puis pour la course.

### Corrigé
- Qualifications : les voitures avancent en continu sur le tracé au lieu de sauter de 10 s en 10 s.

## [Usure mécanique, soufflerie pilotée, version 1.29] — 01/12/2026

### Ajouté
- **Usure du moteur, de la partie électrique et de la boîte** (D-245) : jauge de vie par voiture, quotas 4 / 3 / 4 par saison, perte de temps sous 40 %, risque de panne sous 20 %, choc en cas d'accident, durée de vie selon le motoriste ou le département fiabilité (± 8 %) ; au-delà du quota, 10 places de pénalité sur la grille (puis 5) et un coût ; un ancien élément se remonte sans pénalité. Forfait de 15,2 M€ par saison, plafond budgétaire relevé d'autant. Le joueur décide (préparation des qualifications → Voitures et pièces), sauf délégation de la technique. Format de sauvegarde 51.
- **Soufflerie et CFD pilotées projet par projet** (D-246) : niveau aucune / peu / normale / beaucoup sur chaque projet aéro, conseil du responsable aéro (★), effets affichés (heures, simulations, versions essayées, précision, défauts repérés). L'effet direct sur la pièce reste à 0 en attendant le choix du porteur (mesure : `docs/rapports/soufflerie-d246/`).

### Corrigé
- L'IA gardait ≈ 45 % de son budget pièces en réserve pour des programmes de recherche qui n'existent plus et arrêtait de développer en cours de saison (audit v1.26, 3-a).
- 30 % des heures de soufflerie étaient perdues sans projet de recherche aéro.
- Rapport de la campagne d'équilibrage du 01/12 : `docs/rapports/campagne-2026-12-01/rapport.md`.

## [Soufflerie décisive, version 1.30] — 01/12/2026

### Modifié (D-247, provisoire)
- Les heures de soufflerie améliorent directement la pièce (effet fort) et accélèrent la conception des pièces aéro (jusqu'à +50 %).
- Barème de soufflerie amplifié ×2 : 40 % des heures de référence au champion, 130 % au dernier.
- Mesure (12 graines × 10 saisons) : écart 1re – dernière voiture −21 %, remontées +24 %, sans écrasement des grandes écuries ; la place moyenne des petites écuries ne bouge pas encore (`docs/rapports/soufflerie-d246/rapport.md`).

## [Rattrapage dans une ère, version 1.31] — 01/12/2026

### Modifié (D-248, provisoire)
- Une pièce en retard sur la meilleure de la grille progresse plus vite à chaque projet (force 2) : grille plus serrée, plus de remontées, plus de champions différents (mesure : `docs/rapports/rattrapage-d248/rapport.md`).

## [Ergonomie et recruteurs, version 1.32] — 02/12/2026

### Ajouté (D-249)
- Onglet Calendrier ; Messages en boîte mail (bande de couleur par type, noms cliquables) ; Équipe en tuiles avec carte de présentation, fiche complète et comparaison côte à côte ; rôle de chaque poste ; Marché en trois onglets ; menu de gauche avec 7 raccourcis.
- Recruteurs pilotes et staff ; repérage lançable depuis la fiche d'une personne.
- Livrée par défaut de la voiture créée : celle de l'écran d'accueil.

### Corrigé
- Audit v1.26 : conseil de pièce, boutons de montage, gains comparables, risque réel par approche, réserve d'une autre version après une casse, versions écartées, IA qui dépassait le plafond pour un moteur cassé.
- Jauges coupées dans la fiche personnage ; pénalités de grille affichées après les qualifications.

## [Trafic en qualifications, version 1.33] — 02/12/2026

### Ajouté (D-250, affichage seulement)
- Qualifications : affluence prévue de la séance, voitures qui vont sortir (3 min), gêne estimée sur chaque bouton « Quand », repère des stands sur la carte.
- Messages : titre seul dans la liste, message lu en gris, « Tout marquer comme lu ».

### Technique
- Calcul de la gêne en piste sorti en fonctions partagées (`geneAttendue`, `voitureDevant`) : résultats des qualifications identiques (empreinte vérifiée).
- Fiche à discuter : tour de sortie vivant (D-251).

## [Duels en course, version 1.34] — 02/12/2026

### Modifié (D-252, provisoire)
- Duel : après 2 tours à moins de 1 s de la voiture devant, l'attaque forte (+25 points), la batterie (+35 points pour 50 %) et la défense « toujours » (+22) décident vraiment ; l'IA joue les duels aux mêmes règles.
- Mesure : un joueur qui joue les duels gagne ≈ 0,3 place par course sur un joueur passif (avant : rien) ; dépassements +26 % ; autres indicateurs de course stables (`docs/rapports/options-course-d236/rapport.md`).

### Ajouté
- Course en direct : annonce des duels (attaque et défense), repères ⚔ / 🛡 sur la carte du pilote, effet des tactiques en duel affiché.

## [Générations de moteurs, version 1.35] — 02/12/2026

### Ajouté (D-253 à D-256, provisoire)
- Générations de moteurs : la première en 2031 (rumeur dès 2027, annonce en 2028), puis tous les 5 à 8 ans ; les moteurs repartent d'une base commune abaissée.
- Préparation du nouveau moteur par l'usine (effort et point fort visé), payée hors plafond ; avance au début de la génération, qui se referme au fil des saisons.
- Clientes : choix du motoriste à chaque génération (3 écuries au plus par motoriste), sur la foi de rumeurs ; prix du moteur (3 à 11 M€ par saison, selon le niveau et l'effort du motoriste).
- Profil de chaque moteur : puissance, reprise, énergie, sobriété, pesés par chaque circuit.
- Carte « Moteurs » dans Technique → Recherche et avenir ; rappels dans les décisions. Format de sauvegarde 52.

### Mesures
- `docs/rapports/moteurs/rapport.md` (avant / après, tous les indicateurs, points défavorables compris).

## [Recruteurs, découvertes, architecture, version 1.36] — 02/12/2026

### Ajouté (D-257, D-258, provisoire)
- Recruteurs : chaque début de saison, 1 à 4 tuyaux selon le réseau, sur des personnes meilleures que leur réputation (connaissance gratuite, message, mention sur la fiche). Même règle pour l'IA.
- Découvertes possibles pendant toute recherche (≈ 1,9 par saison sur la grille), annoncées publiquement ; report à 50 % d'une découverte faite pour un règlement rejeté.
- Changement d'architecture en cours d'ère (26 semaines, 25 M€, une fois par règlement) : carte « Architecture actuelle » dans Voiture → Recherche et avenir. Format de sauvegarde 53.

### Corrigé
- D-259 : l'année où la préparation du moteur commence, les usines dépassaient le plafond (jusqu'à 218,8 M€ pour 200) car leur
  développement était déjà engagé. La part qui ne tient plus sous le plafond se paie désormais hors plafond (test « aucun dépassement
  involontaire du plafond »). Les mesures D-259 du rapport ont été faites avant cette correction.

### Modifié (interface, demandes du porteur du 02/12)
- Messages : la liste de gauche ne montre que le thème (badge) et le titre ; l'expéditeur et la date restent dans la partie droite.
- Pastille rouge sur l'onglet Messages : nombre de nouveaux messages (non lus, plus les demandes à traiter).
- Un fait couvert par plusieurs médias (résultat d'un Grand Prix…) n'arrive qu'une fois dans la boîte, envoyé par le média le plus fiable ; les autres sont cités en « Également repris par ». Le moteur ne change pas (la couverture compte toujours pour l'exposition).
- « Continuer » : sablier animé et date qui défile ; chaque semaine simulée reste affichée au moins 0,12 s, et une avance au moins 0,45 s.

### Mesures
- `docs/rapports/d257-d258/rapport.md` : effort moteur (l'effort maximal est presque toujours le meilleur choix), découvertes (objectif atteint), changement d'architecture (trop fréquent chez l'IA, gain quasi nul), moins de champions différents (7,25 → 6,08). Défavorables signalés, propositions à décider.

## [Plus-value du joueur en course, version 1.37] — 03/12/2026

### Modifié (D-260, étape 1, valeurs provisoires)
- Le muret automatique (consignes de lutte, arrêt sous neutralisation) dépend de la compétence stratégie du directeur sportif : il peut
  réagir un tour trop tard ou manquer une occasion. Même règle pour toutes les écuries ; les ordres du joueur ne sont pas concernés.
- L'assistance batterie en duel consomme de la réserve à chaque tour passé au contact d'une autre voiture.

### Corrigé
- Un seul ordre du joueur (ou le mode assisté) coupait toute la gestion automatique de la lutte (attaque forte, défense en fin de course) :
  le muret gère maintenant tout ce que le joueur n'a pas fixé lui-même. Mesure (campagne G, 8 graines) : joueur attentif −23 % → +20 %
  de points face à l'automatique (`docs/rapports/d260/rapport.md`).
- L'héritage d'un nouveau team principal est relevé dès son arrivée, et l'objectif du propriétaire n'est plus moins exigeant que les moyens
  de la saison (D-215).

## [Erreurs de développement du personnel, version 1.38] — 03/12/2026

### Modifié (D-260, étape B, valeurs provisoires)
- Le personnel peut se tromper dans le développement selon sa compétence (choix de la pièce, concept visé) : écuries de l'IA et domaines
  délégués du joueur ; une décision du joueur lui-même n'en a pas. Mesure : une écurie qui développe sans erreur marque +10 à +50 % de
  points de plus que la même écurie menée par l'IA ; l'équilibre entre écuries reste proche de la référence (rapport
  `docs/rapports/d260/rapport.md`).

### Ajouté
- Message interne quand le directeur technique de l'écurie du joueur mise sur un mauvais concept.

## [Développement pendant la saison, version 1.39] — 03/12/2026

### Ajouté (D-261, valeurs provisoires)
- **Évolution ambitieuse** : à l'étape « Essais » d'un nouveau projet, le joueur peut choisir une évolution deux fois plus longue et chère,
  qui réussit (gain × 1,8) ou déçoit (gain × 0,3) ; la chance (25 à 80 %) dépend de la corrélation du responsable du pôle. L'IA et les
  domaines délégués en lancent aussi, plus souvent quand l'écurie est distancée, moins quand elle mène. Un message annonce le résultat.
- **Compréhension de la voiture** : chaque voiture neuve part avec un retard caché (plus grand l'année d'un nouveau règlement), rattrapé
  course après course, plus vite avec une équipe compétente. L'ingénieur en chef en donne une estimation (parfois fausse) en début de
  saison, puis annonce quand la voiture est comprise.
- Mesure : 32 % des écuries gagnent ou perdent 2 places ou plus pendant une saison (16 % avant) ; plus de champions différents ; mais
  plus de dominations (rapport `docs/rapports/d261/rapport.md`).

### Technique
- Format de sauvegarde 54 (champs facultatifs, migration sans conversion, test).

## [Course jouée ou simulée, version 1.40] — 03/12/2026

### Modifié (D-262)
- Avant la course, deux choix seulement : **Jouer la course** (vous dirigez tout : votre stratégie prévue se déroule, vous l'adaptez quand
  vous voulez) ou **Simuler la course** (votre stratégie prévue se déroule sans réaction en course : pas d'arrêt opportuniste sous voiture
  de sécurité, pas d'undercut, pneus pluie montés tard). Les modes « assisté » et « automatique » ne sont plus proposés ; le pilotage
  automatique reste dans le moteur pour l'IA.
- Batterie : trois modes pour le joueur, **Dépense**, **Normal**, **Récupération légère**.
- Le jeu repasse en ×1 (réglage par défaut) aussi quand des pneus sont presque usés, quand la batterie est presque vide et quand un duel
  commence.
- Bouton **🎧 Ingénieur** par pilote : pneus, carburant, batterie, position à la sortie d'un arrêt maintenant, écarts et pneus des voisins.
  Des informations, pas des ordres.
- Mesure : une course simulée fait moins bien que l'IA avec la même voiture (−4 % de points pour Mercedes, −33 % pour Audy ; 0,2 à 0,8
  place par course) ; rapport `docs/rapports/d262/rapport.md`.

## [Voiture de sécurité et muret dynamique, version 1.41] — 04/12/2026

### Corrigé
- Voiture de sécurité : le regroupement effaçait les tours de retard (une voiture à 3 tours revenait dans le tour du leader). Une voiture
  doublée ne regagne plus qu'un tour, une seule fois ; aucun sous drapeau rouge (D-263, test ajouté).

### Modifié (D-262, D-263)
- Muret de l'IA : retour aux 3 styles (prudent, normal, offensif) ; le goût du risque change pendant la saison selon ce que l'écurie peut
  gagner ou perdre au classement (muret dynamique).
- Mesure (rapport `docs/rapports/nuit-2026-12-03/rapport.md`) : 7,5 champions différents en 10 saisons (objectif 3–7, **hors objectif**) ;
  écart de performance 1,41 (objectif 1,5–4, **hors objectif**) ; dominations constructeurs 31 → 25 %.

### Outils
- Banc complet des consignes de course (`tools/banc-course-complet.mts`) : 24 options, modes IA, course simulée et course jouée.

## [Recalage des consignes de conduite et de pneus, version 1.42] — 04/12/2026

### Modifié (D-263)
- Consignes conservatrices : usure moins réduite (conduite × 0,95, pneus × 0,91) et rythme un peu plus lent (+0,22 et +0,32 % du tour).
  Consignes agressives : usure × 1,12 (conduite) et × 1,15 (pneus). Objectif du porteur : la consigne conservatrice ne gagne plus quand on
  la garde toute la course ; elle sert à un moment précis (allonger un relais).
- Mesure (rapport `docs/rapports/d263-recalage/rapport.md`) : conduite conservatrice toute la course +40 % → −3 % (Alpine), +28 % → −4 %
  (Haas) ; utile sur 4 à 6 circuits sur 20. **Défavorable** : la conduite agressive gardée toute la course gagne encore parfois (+12 %
  Alpine, +43 % Audy en mode IA) ; essai en cours.

## [Consignes agressives plus usantes, version 1.43] — 04/12/2026

### Modifié (D-263)
- Consignes agressives : usure × 1,17 (conduite) et × 1,20 (pneus), au lieu de × 1,12 et × 1,15. Gardée toute la course, l'agressive ne
  gagne plus en moyenne (Alpine +12 % → −10 %) ; elle sert à attaquer quelques tours (réglage k7, rapport
  `docs/rapports/d263-recalage/rapport.md` §8).
- **Défavorable** : Audy (11 points par saison) gagne encore en conduite agressive toute la course (+30 %), à surveiller.

## [Projections corrigées et duels moins nombreux, version 1.44] — 04/12/2026

### Corrigé (bilan du testeur v1.41, D-266)
- Les projections (« → arrivée », calculs du stratège) copient désormais les trains de pneus : un arrêt imaginé n'use plus les vrais
  pneus de la course. L'affichage « → arrivée » et les courses réelles n'étaient plus fiables à cause de ce défaut. Test ajouté.

### Modifié
- Alertes de duel : seulement quand l'écart se resserre de plus de 0,05 s sur 2 tours, au plus une fois tous les 10 tours pour une même
  paire et tous les 5 tours pour un même pilote. Mesure : de 9 à 15 alertes par course à 3 à 6.
- Test des 10 saisons : limite de temps portée à 180 s (le test prenait près de 80 s pour une limite de 90 s).

### À noter
- Les réglages k6 et k7 ont été mesurés avant la correction des projections : une mesure de contrôle est proposée.
- Fiche « batterie et carburant » ajoutée (à discuter, aucun code).

## [Sorties de piste sous la pluie, radar stable, version 1.45] — 04/12/2026

### Ajouté
- **Sortie de piste avec des pneus inadaptés** (D-265) : des slicks sur piste mouillée, ou des intermédiaires sur piste détrempée,
  font courir un risque de sortie à chaque tour (environ 14 % sur 5 tours en slicks sur piste mouillée). 3 sorties sur 4 se rattrapent
  (6 à 15 s perdues), 1 sur 4 finit en abandon. Le pilote doué sous la pluie et la conduite prudente réduisent le risque. Le muret de
  l'IA en tient compte. Dans le direct : message de sortie avec sa cause, niveau de risque annoncé par l'ingénieur, retour en ×1.
- Sous « Jouer la course » : « Rien ne se fait sans vous : ni pneus pluie, ni arrêt sous voiture de sécurité. » (D-267)
- Aileron abîmé : la perte par tour est affichée (environ), avec le temps du changement ; le joueur décide (D-267).
- L'ingénieur prévient « On devrait faire attention à l'essence » dès que le carburant ne suffit plus pour finir à cette allure (D-267).

### Modifié (D-267)
- Radar : il ne change plus d'avis à chaque tour (changement de la prévision d'un même tour : 0,16 → 0,02 ; volte-face par course
  pluvieuse : 4,4 → 1,4). **Défavorable** : il est un peu moins précis en moyenne (erreur à 3 tours 0,10 → 0,11) et peut se tromper
  plusieurs tours de suite.
- Seconde averse : après 8 à 20 tours d'éclaircie (avant : 3 à 10), et longue de 8 à 20 tours (avant : 4 à 12). Éclaircies de moins de
  8 tours : 71 % → 0 %. La part des courses pluvieuses ne change pas (11,5 %).

### Mesures (rapports `docs/rapports/d267-pluie/rapport.md`, `docs/rapports/d263-recalage/rapport.md` §9)
- Contrôle des consignes après la correction des projections : le réglage k7 tient, pas de recalage. **Défavorable** : Audy gagne encore
  un peu en conduite agressive en mode IA (+14 %, 1 à 2 points par saison).
- Pluie : abandons +0,01 à +0,08 par course pluvieuse, courses sèches inchangées. **Défavorable** : sous une forte pluie (intensité
  0,8), l'IA fait des arrêts en plus. La cause est un défaut ancien du muret (il change de pneus sans compter le coût de l'arrêt face à
  la durée de la pluie), que la nouvelle règle rend plus visible ; à traiter plus tard.

## [Batterie, carburant, mode dépassement, muret sous la pluie, version 1.46] — 04/12/2026

### Ajouté
- **Mode dépassement automatique, comme le DRS** (D-268) : à moins d'une seconde de la voiture devant au passage de la ligne, +15
  points de chance de doubler au tour suivant, pour une unité de batterie par tentative (moitié moins avec une batterie trop basse).
  Il remplace l'ancienne aspiration (+10). **Train** : si la voiture attaquée l'a aussi, il annule celui de l'attaquant. Témoin
  « ⚡ mode dépass. · train » sur la carte du pilote.
- Jauge de batterie avec le nombre de tours de Dépense restants ; textes d'aide revus.
- Le muret de l'IA dépense la batterie dans les derniers tours (l'énergie restante ne sert plus après l'arrivée).

### Modifié
- Batterie et carburant marqués (fiche validée, D-267) : Dépense −0,5 % du tour pendant ≈ 3 tours ; récupération légère +0,25 %,
  recharge × 2 ; Pousser −0,4 % (consommation × 1,10) ; Économiser +0,3 % (× 0,92). **Dette d'énergie** : reprendre l'énergie vidée
  par la Dépense coûte 0,35 % du tour par unité (un cycle vider/remplir reste à peu près neutre ; à confirmer par le porteur).
- Plus de panne sèche (porteur) : la voiture qui a trop poussé lève le pied.
- **Muret sous la pluie** (D-269) : il ne change de pneus que si le gain attendu sur la durée prévue de la pluie dépasse le prix de
  l'arrêt : 14 à 19 arrêts de moins par course sous les averses.

### Corrigé (audit du 04/12)
- Une course « déjà décidée » dans une partie n'était plus proposée en direct après le chargement d'une autre partie.
- Ordre des calculs mémorisés du panneau des consignes de course (règle de Preact).
- Le bruit des décisions du marché est lu dans la balance (copie en dur supprimée, mêmes valeurs).

### Mesures (rapport `docs/rapports/d268-batterie/rapport.md`, audit `docs/rapports/audit-2026-12-04/rapport.md`)
- Plus aucun réglage de batterie ou de carburant gardé toute la course ne gagne (avant : récupération +14 % chez Alpine, récupération
  légère +25 % chez Audi). 0 panne sèche sur 5 120 courses ; hiérarchie stable.
- **Objectif non atteint** : un joueur qui place la Dépense ne gagne rien de mesurable (deux stratégies de test). Carburant poussé en
  fin de course : +0,19 place chez Haas, rien chez Alpine.
- **Défavorable** (pluie) : sorties de piste +0,04 à +0,14 par course ; sous une pluie jusqu'à l'arrivée, le joueur qui anticipe garde
  ≈ 6 places d'avance sur l'automatique.

## [Rangement des décisions, écran de course plus réactif, version 1.47] — 05/12/2026

### Modifié
- Journal des décisions rangé (D-270) : un seul tableau avec une colonne « Statut », et la liste des **points ouverts** en tête de
  `docs/decisions.md`. Texte des décisions inchangé ; les statuts revus sont listés à part, à confirmer par le porteur.
- D-268 : dette d'énergie et Dépense de fin de course de l'IA validées par le porteur ; recalage de la batterie reporté.
- Écran de course (audit du 04/12, point 4) : les états de la course déjà calculés sont gardés en mémoire tant qu'aucun ordre ne
  change. Mesuré sur un processeur ralenti 6 fois (téléphone d'entrée de gamme), au tour 23 : ouvrir un panneau prend 34 à 66 ms au
  lieu de 95 à 175 ms. La vitesse de lecture de la course ne change pas (6,5 s contre 6,6 s pour 23 tours) : elle était déjà limitée
  par la durée minimale d'un tour à l'écran, et non par le calcul.

### Ajouté
- Test `tests/apercu-sans-effet.test.ts` : les lectures faites par l'écran de course ne modifient ni l'état mémorisé ni le monde.
- Outil `tools/mesure-apercu.mts` : coût d'un calcul de course selon le tour.

## [Écran de secours, version 1.48] — 05/12/2026

### Ajouté
- Écran de secours (audit du 04/12, point 9) : une erreur d'affichage ne laisse plus un écran blanc. Le joueur voit le message, peut
  réessayer l'écran ou recharger le jeu (retour à l'écran titre, « Continuer » reprend la dernière sauvegarde). Vérifié dans le
  navigateur, sur ordinateur et téléphone, avec une erreur provoquée dans une copie de test (non publiée).

## [Diagnostic retiré, relectures validées, version 1.49] — 05/12/2026

### Modifié
- L'outil de diagnostic (`#diagnostic`) n'est plus dans la version publiée (D-271) : il montrait les caractéristiques cachées et
  modifiait l'état sans commande. Il reste disponible en développement.
- Les 12 décisions prises par délégation ou carte blanche sont validées par le porteur (D-271) ; elles sortent des points ouverts.

## [Effet prévu juste pour l'aéro, version 1.50] — 05/12/2026

### Modifié
- Effet prévu d'un projet (D-272, point 5, porteur : « prise en compte de la soufflerie ») : il compte désormais le bonus des heures
  de soufflerie et le gain des variantes CFD que la pièce devrait recevoir. Pour les pièces aéro normales, l'écart entre le prévu et
  le conçu passe de +0,49 à +0,11 point d'efficacité ; les pièces mécaniques ne changent pas. L'IA choisit ses projets avec le même
  calcul. Rapport : `docs/rapports/d272/rapport.md` (équilibre sur 10 graines × 10 saisons : pas d'effet net au-delà du bruit).
- L'effet prévu d'une évolution ambitieuse reste celui d'une normale : traité avec le point 2 (fiche à valider).

### Ajouté
- Fiche à valider `docs/systemes/fiche-d272-developpement.md` (points 2, 3 et 4 du bilan du testeur) avec le banc de l'évolution
  ambitieuse (`tools/banc-ambitieuse.mts`) et la mesure précise prévu / conçu (`tools/diagnostic-prevu-precis.mts`).

## [Évolution ambitieuse, compréhension de la voiture, attendu du conseil, version 1.51] — 05/12/2026

Réponses du porteur à la fiche D-272 : « 2a oui 3a tout 3b les deux 4a oui 4b non » (D-273). Valeurs **provisoires**.

### Modifié
- Évolution ambitieuse : le gain d'une réussite dépend de l'âge du règlement (× 2,3 les deux premières saisons, × 1,8 à la 3e,
  × 1,3 ensuite). La soufflerie n'est plus comptée deux fois sur un projet ambitieux. L'écran donne la chance, les deux
  multiplicateurs et l'espérance ; l'effet prévu tient compte du pari. L'IA choisit avec la même espérance.
- Compréhension de la voiture : le déficit tiré à l'arrivée d'une voiture neuve est plafonné à 3 points d'indice (5 l'année d'un
  nouveau règlement). L'ingénieur le chiffre en dixièmes au tour ; le chiffre apparaît sur l'écran Voiture et dans le bilan de saison.
- Attendu du conseil : au renouvellement (après 4 saisons), il devient la moyenne des rangs notés depuis l'arrivée du team principal ;
  pas de renouvellement l'année d'un nouveau règlement ni la saison qui la précède ; une saison de réforme seule ne déclenche pas
  d'avertissement grave ; le message au joueur dit « la voiture que vous avez construite » après un renouvellement.

### Ajouté
- Programme de compréhension (commande `comprehension.programme`, même règle pour le joueur et l'IA) : le déficit fond deux fois plus
  vite, contre 40 % des heures de soufflerie et 0,15 M€ par semaine. Il s'arrête seul une fois la voiture comprise ou faute d'argent.
- Format de sauvegarde 55 (champs facultatifs ; les anciennes sauvegardes se chargent sans conversion).
- Rapport : `docs/rapports/d273/rapport.md`.

## [Réserve pour les casses, bilan du développement, version 1.52] — 05/12/2026

Points 6 et 7 du bilan du testeur. Réponse du porteur : « applique tes reco ne m'avise pas à la conception » (D-274). Valeurs **provisoires**.

### Ajouté
- Réserve pour les casses : environ 1 M€ par saison par défaut, réglable dans Finances (0 à 5 M€), même règle pour l'IA. Seul le
  remplacement d'une pièce cassée peut y puiser ; projets, nouvelles versions, recherche, programme de compréhension et options payantes
  des dilemmes n'y touchent pas (sans budget libre, un dilemme prend l'option gratuite). Écran Fabrication : budget libre et réserve.
  Alerte une fois par saison quand le budget de pièces est presque vide. Format de sauvegarde 56.
- Bilan de saison : développement pièce par pièce (versions conçues, fabriquées, jamais fabriquées avec le coût perdu, gain apporté)
  et casses de la saison.

### Corrigé
- Le bilan de saison affichait toujours « Pièces montées : 0 » : remplacé par les versions fabriquées sur les versions conçues.

### Mesuré
- IA, 10 graines × 5 saisons : départs avec une pièce réparée en urgence 26,7 % → 21,8 %. Reste élevé : les dépenses imposées
  (moteurs hors quota, fatigue) entament la réserve. Rapport : `docs/rapports/d274/rapport.md`.

## [Mercato sans changement en saison, budget de pièces corrigé, version 1.53] — 05/12/2026

Nuit du 05 au 06/12, **par délégation** du porteur (D-276 : « je dors, applique tes choix en continu ») : les choix faits à sa place
sont marqués « à relire » dans `docs/decisions.md`.

### Modifié
- Mercato (D-275, porteur : « je veux un mercato, pas de changement dans l'année ») : un pilote titulaire ne peut plus être licencié
  ni partir à l'amiable pendant la présaison et la saison (semaines 9 à 48), pour le joueur comme pour l'IA. L'écran Équipe l'explique
  à la place du bouton « Licencier… ».

### Corrigé
- Budget de pièces qui devenait négatif sans décision (D-277) :
  - la coupe de trésorerie retirait 20 % du budget de **toute l'année**, déjà dépensé compris, et touchait aussi le joueur sans
    message : elle porte désormais sur le budget libre restant, épargne la réserve pour les casses et prévient le joueur ;
  - des frais fixes apparus en cours d'année (préparation d'un moteur de nouvelle génération) réduisaient après coup un budget déjà
    dépensé : le budget utile de l'année est retenu au premier calcul ; le plafond reste respecté.
- Format de sauvegarde 57 (champ facultatif ; les anciennes sauvegardes se chargent sans conversion).

### Ajouté
- Fiche de conception des duels, avec de vraies tactiques de dépassement (D-278, à relire) : `docs/systemes/fiche-d278-duels.md`.

### Mesuré
- IA, 10 graines × 5 saisons : départs avec une pièce abîmée 21,8 % → 19,3 % ; budget de pièces en fin de saison −1,60 → −0,35 M€.
  Équilibre 10 × 10 : écarts de l'ordre du bruit. Rapport : `docs/rapports/d277/rapport.md`.

## [Duels en face-à-face, lot 1, version 1.54] — 05/12/2026

Toujours par délégation (D-276) : choix à relire dans `docs/decisions.md` (D-278).

### Ajouté
- Duels en face-à-face (D-278, lot 1) : à chaque tour de duel, l'attaquant choisit un plan (attaque au freinage, croisement,
  pression, tout donner) et le défenseur une réponse (couvrir l'intérieur, défendre en sortie, garder son rythme, batterie en défense),
  à l'aveugle. Chaque plan bat certaines réponses et perd contre d'autres ; la pression pousse le défenseur à la faute ; une voiture
  nettement plus rapide passe sans duel ; l'attaquant décroche après 5 tours.
- Course, onglet Tactiques : « En duel : plan d'attaque » et « En duel : réponse en défense » pour chaque pilote (« le pilote décide »
  par défaut). L'IA choisit par la même règle (style du pilote, tactique, lecture du muret).

### Modifié
- Le bonus fixe de duel est remplacé par le face-à-face (réglage `DUEL2.actif`).

### Mesuré
- Banc 6 graines : 52,2 → 45,7 dépassements par course (objectif 30–40 **non atteint**) ; aucun plan dominant ; gain d'un joueur qui
  choisit bien **non démontré** (il faudra le panneau de duel du lot 2). Équilibre 10 × 10 : écarts proches du bruit, mais
  penchant vers un peu plus de dominations (7 % → 12 %). Suite complète 754 sur 754. Rapport : `docs/rapports/d278/rapport.md`.

## [Panneau de duel en direct, version 1.55] — 06/12/2026

### Ajouté
- Panneau de duel (D-280, porteur : « 4 et 4, sans pause ») : dans la course en direct, la carte d'un pilote en duel montre
  l'adversaire, la pression, ce que l'adversaire a joué au dernier tour, et quatre boutons pour choisir le plan (ou la réponse) du tour
  suivant. Sans choix, le pilote décide ; la course ne s'arrête pas. Même commande que les autres ordres de course.
- Mesure des allers-retours (D-279) : `tools/mesure-reprises.mts`.

### Modifié
- Objectif de dépassements assoupli par le porteur (D-279) : environ 46 par course, à condition que ce soient de vrais gains de place.
- Alertes de duel du journal : elles renvoient au panneau de duel.

### Corrigé
- Les courses imaginées par le stratège écrivaient dans les relevés de duel de la vraie course (mesure seulement, le jeu n'était pas
  touché) : la table des plans du rapport D-278 est refaite.

### Mesuré
- 94 % des dépassements tiennent au moins 2 tours ; 6 % sont repris aussitôt (3 % avec l'ancien tirage). Rapport :
  `docs/rapports/d279/rapport.md`.

## [Duels : bien choisir fait gagner des places, version 1.56] — 06/12/2026

### Modifié
- Calage des duels (D-281, lot 3) : un pilote qui décide seul a ses **habitudes** (il rejoue son dernier choix 6 fois sur 10), et un
  bon contre pèse beaucoup plus (le mauvais choix aussi). Mêmes règles pour le joueur et l'IA.
- Panneau de duel : « Il a joué … (il le refait souvent) ».

### Mesuré
- Joueur simulé qui lit l'adversaire avec le panneau : +0,42 place par course (avant : rien) ; joueur qui clique au hasard : −0,39.
  Dépassements +19 %, 95 % tiennent. Équilibre 10 × 10 plutôt favorable (titres ouverts 35 % → 43 %). Rapport :
  `docs/rapports/d281/rapport.md`.

## [Stratège : moins de deux arrêts là où l'on double mal, version 1.57] — 07/12/2026

### Modifié
- Le stratège compte la **place perdue en piste** à chaque arrêt, d'autant plus qu'on double mal sur le circuit (D-283). Il choisit
  moins souvent deux arrêts à Albert Park, Yas Marinna, Mexico, Spa ou Montréal. Même règle pour toutes les écuries.

### Mesuré
- Sur les 21 circuits, le stratège ne perd plus de places, en moyenne, face à un arrêt unique imposé (+0,18 → 0,00). Singapour et
  Spielberg restent mal joués. Équilibre 10 × 10 : la dernière écurie revient dans l'objectif ; moins de fins de saison disputées
  entre écuries différentes (40 % → 27 %). Rapport : `docs/rapports/d283/rapport.md`.
- Duels : en défense, lire l'adversaire ne rapporte rien. La piste « une défense bien lue repousse l'attaquant » a été mesurée sans
  effet net, puis abandonnée (D-282) : le jeu n'a pas changé.


## [Stratège : moins d'arrêts trop tôt là où l'on double mal, version 1.58] — 07/12/2026

### Modifié
- Le stratège évite les **premiers relais trop courts** sur les circuits où l'on double mal (D-284). En s'arrêtant tôt, on ressort
  dans le trafic des voitures qui ne se sont pas encore arrêtées. Même règle pour toutes les écuries ; la stratégie choisie par le
  joueur n'est pas touchée.

### Mesuré
- Sur 4 circuits difficiles (100 courses chacun), le stratège gagne 0,3 place en moyenne. À Singapour, il passe de 5,5 à 4,6.
  Sur tout le calendrier, l'effet reste dans le bruit de la mesure.
- La variété des stratégies est conservée (une pénalité plus forte faisait partir toute la grille sur le même pneu). Les départs en
  durs augmentent (50 → 59 %) : point ouvert. Équilibre 10 × 10 : plus de fins de saison disputées entre écuries (27 → 33 %), un
  peu moins de séries dans l'objectif pour le nombre de champions (100 → 80 %). Rapport : `docs/rapports/d284/rapport.md`.

## [Le pneu de départ compte à l'envol, version 1.59] — 07/12/2026

### Modifié
- Au départ, les pneus tendres accrochent un peu mieux (−0,1 s) et les durs moins bien (+0,35 s, environ une place et demie)
  (D-285). Le stratège le sait et compte les places ainsi perdues. La plupart des voitures partent maintenant en moyens, comme en
  F1 ; les durs restent un choix de fond de grille. Même règle pour le joueur, dont les cartes de stratégie en tiennent compte.

### Mesuré
- Départs : tendre 28 %, moyen 52 %, dur 20 % (avant : 19 / 22 / 59 %). Sur les 21 circuits, le stratège bat maintenant le meilleur
  arrêt unique imposé (−0,28 place). Un peu moins de stratégies différentes par course (4,48 → 4,13). Équilibre 10 × 10 : plus de
  titres ouverts avant la dernière manche (35 → 42 %), mais une série sur dix avec 5 titres constructeurs consécutifs.
  Rapport : `docs/rapports/d285/rapport.md`.

## [Coups précoces au mercato, « Normal » rend la batterie au muret, version 1.60] — 07/12/2026

### Ajouté
- Mercato : hors de l'été, une écurie de l'IA peut maintenant tenter, rarement, de signer un pilote d'exception pour la saison
  suivante (D-287, à relire). Le joueur n'est plus seul à agir au printemps. Environ 0,8 tentative par saison, 12 réussies sur 19.

### Modifié
- Course : un ordre de batterie « Normal » rend la gestion de la batterie au muret (recharge, Dépense des derniers tours) ; avant,
  le moindre ordre la coupait jusqu'à l'arrivée (D-286, à relire).

### Mesuré
- D-286 : aucun gain ni perte de places mesurable ; ce n'était pas la cause du point ouvert D-268. Rapport `docs/rapports/d286/rapport.md`.
- D-287 : indemnités de rachat plus élevées (0,7 → 4,7 M€ par saison) ; une star rejoint toujours très rarement une écurie du
  fond. Équilibre 10 × 10 : plus de saisons serrées (10 → 17 %), mais 2 séries sur 10 dépassent 7 champions différents.
  Rapport : `docs/rapports/d287/rapport.md`.

## [La batterie reste au muret, version 1.61] — 08/12/2026

### Modifié
- L'aide de la consigne de batterie « Normal » précise que c'est en général le meilleur choix : le muret gère déjà la batterie presque
  au mieux, les autres consignes servent aux cas particuliers (D-288). Rien ne change dans la course elle-même.

## [Un seul modèle de course, version 1.62] — 08/12/2026

### Retiré
- L'ancien modèle de course « au temps total » (phase 13a), qui tournait encore en coulisses avant chaque course sans rien décider
  (D-289). Il ne remplissait que des détails jamais affichés, et un mode de secours que plus aucun outil n'utilisait. Les deux
  coefficients qu'il était seul à lire sont retirés avec lui.

### Mesuré
- Résultats des courses identiques avant et après sur 2 graines × 2 saisons (82 Grands Prix). Les sauvegardes ne changent pas de format.

## [Lot 1 : la hiérarchie des voitures ne s'inverse plus, version 1.63] — 08/12/2026

### Modifié
- La préparation du moteur de la génération suivante se paie **hors plafond budgétaire**, sur la trésorerie du motoriste, comme le
  plafond moteur séparé de la vraie F1 (D-291, remise en cause du point 1 de D-259). Sous le plafond, elle privait Mercedes, Red Bull,
  Ferrari et Audi de la moitié de leur développement pendant deux saisons. L'aide de l'écran Moteur le dit.
- Un grand département d'ingénieurs accélère davantage les projets (D-291) : il coûtait 25 à 40 M€ de plus par an sous le plafond sans
  rapporter autant.

### Corrigé
- Une même demande de départ à l'amiable pouvait revenir deux mois après un refus, la même saison. Le refus reste désormais en
  mémoire jusqu'à la saison suivante.

### Mesuré
- Corrélation entre l'ordre des voitures de 2027 et celui de 2036 (12 graines) : −0,31 → −0,04. Avant, l'ordre s'inversait (Mercedes
  1re → 9e en moyenne en 10 saisons).
- Non atteint : écart 1re–dernière voiture toujours autour de 1,2 % (objectif 1,5 %). Rapport : `docs/rapports/campagne-p13/lot-1/`.

## [Nouvelles couleurs, version 1.64] — 09/12/2026

### Modifié
- Palette de l'interface (porteur, 09/12) : fond **noir minuit** (#0B0B0C), texte **blanc pur** (#FFFFFF), accent **vert citron**
  (#C6F432) pour les boutons principaux, les sélections et la ligne de son écurie. Le texte posé sur le vert citron est noir, pour rester
  lisible. Les gris bleutés deviennent des gris neutres. Le rouge est gardé pour ce qui signale un danger : alertes, messages
  bloquants, pneus tendres, falaise d'usure.

## [Nouvelle ère plus marquée, version 1.65] — 09/12/2026

### Modifié
- La meilleure voiture possible monte plus haut (plafond du savoir 14 → 18 points), mais s'atteint plus lentement (D-292).
- À chaque grande réforme, les voitures perdent deux fois plus (coupe 3 → 6 points × intensité) : une nouvelle ère rebat
  vraiment les cartes (D-292, remise en cause de D-171 et de D-175).

### Mesuré
- 30 graines × 10 saisons, comparé à la 1.64 : écart 1re–dernière voiture 1,24 → 1,49 % (objectif 1,5 %, atteint une saison
  sur deux), écuries victorieuses 6,0 → 5,7 par saison. Défavorable : dominations 9 → 13 %, dernière écurie qui marque
  83 → 76 %. Rapport : `docs/rapports/campagne-p13/lot-1/nouvelle-ere.md`.

## [Style « start-up » dans le jeu, version 1.66] — 09/12/2026

### Modifié
- Dans le jeu seulement (l'écran d'accueil reste tel quel, porteur 09/12) : lueur vert citron discrète au pied des panneaux,
  étiquettes en bulles arrondies, états des offres en bulles (acceptée en vert citron plein, en attente, contre-proposition,
  refusée), boutons qui s'éclairent en vert au survol. La police « sport auto » est gardée (choix du porteur).
- Les derniers fonds bleutés deviennent gris neutres (cartes, fiche du manager, pièces de la voiture, barres).

### Corrigé
- Depuis la 1.64, les demandes bloquantes, les messages d'erreur et les pièces en alerte s'affichaient en vert citron (l'ancien
  rouge de l'accent) : ils repassent en rouge. Le numéro de version en jeu passe en vert citron.

## [Accueil en vert, version 1.67] — 09/12/2026

### Modifié
- Nouvelle image de l'écran d'accueil, fournie par le porteur : monoplace noire et vert citron dans la voie des stands, sous la pluie.
- Le style vert citron (lueur au pied des panneaux, boutons, numéro de version) s'applique aussi à l'écran d'accueil (porteur, 09/12).

## [Lot 2 de la campagne : la course, mesures seulement] — 09/12/2026

### Mesuré (aucun réglage changé, D-293)
- Hasard en course réaliste et stable ; la meilleure voiture du circuit gagne plus souvent (27 → 38 %) depuis la nouvelle ère.
- Variété des stratégies stable (4,08 par course). Duels : aucun plan imposé ne bat le choix du pilote.
- Stratège à Yas Marinna toujours perdant (+0,80 place en course calme) ; la correction essayée dégradait d'autres circuits : écartée.
  Rapport : `docs/rapports/campagne-p13/lot-2/rapport.md`.

## [Retour à l'accueil précédent, version 1.68] — 09/12/2026

### Modifié
- L'écran d'accueil redevient celui de la 1.66 (porteur, 09/12 : « remets le menu d'avant ») : image de la monoplace rouge et blanche
  au garage, numéro de version en jaune. Le style vert du jeu (1.66) est gardé. L'image proposée en 1.67 reste dans l'historique.

## [Accueil en rouge, version 1.69] — 09/12/2026

### Modifié
- L'écran d'accueil et la nouvelle partie reprennent le rouge d'avant la 1.64 (bouton principal, trait sous le titre), avec la monoplace
  rouge et blanche (porteur, 09/12). Le reste du jeu garde le vert citron.

### Tests
- La vérification en ligne échouait depuis la 1.64 sur 5 tests, par lenteur de la machine de GitHub (ils passent ici) : temps limite
  doublé pour 4 tests longs, et seuil du test de vitesse des ailerons porté de 200 à 400 ms (220 ms mesurés en ligne). Aucun test retiré.

## [Campagne D-290, lot 2 : essai des qualifications] — 09/12/2026

### Mesuré (rien changé)
- Erreurs plus petites ou gêne du trafic divisée par deux en qualification : aucun effet sur le nombre d'écuries victorieuses
  (5,7 par saison dans tous les cas). Réglages actuels conservés ; la cause est la proximité des voitures.
  Rapport : `docs/rapports/campagne-p13/lot-2/rapport.md`, section 6.

## [Campagne D-290, lot 3 : économie, version 1.70] — 09/12/2026

### Modifié
- Haas : l'apport annuel de son propriétaire passe de 60 à 90 M€ (D-294). Elle était la seule écurie prisonnière du fond de grille
  (22 saisons sur 120 au développement minimum) ; elle n'y descend plus et monte parfois dans le top 3. Elle reste la plus pauvre
  des petites écuries.
- Prix des moteurs clients conservé (5 à 8 M€ par an) : aucune écurie n'est incapable de payer (point D-254 fermé).

### Mesuré
- Indicateur défavorable : l'écart entre la première et la dernière voiture baisse (1,49 → 1,33 % du tour, objectif 1,5 – 4 %).
  Problème de fond (voitures trop proches) inscrit en point ouvert. Cadillac : montée crédible, rien à corriger.
  Rapport : `docs/rapports/campagne-p13/lot-3/rapport.md`.

### Tests
- Le test du recrutement part d'un département sans mouvement en cours (l'IA de Haas, plus riche, recrute plus tôt).

## [Accueil vert avec la monoplace APEX, version 1.71] — 09/12/2026

### Modifié
- Écran d'accueil (à l'essai, porteur, 09/12) : nouvelle image (monoplace blanche et vert citron au garage, piste mouillée) et menus
  dans le même vert citron que le reste du jeu. Le rouge de la 1.69 est retiré ; l'image précédente reste dans l'historique.

## [Campagne D-290, lot 4 : marché et carrières] — 09/12/2026

### Mesuré (rien changé)
- Marché des pilotes, stars et retraites conformes. Clauses de sortie sans effet.
- Les compétences utiles des cadres techniques convergent entre écuries (écart 6,7 → 3,8 en 10 saisons) : une cause de la grille trop
  serrée. Deux leviers essayés sans effet, écartés ; étude à part proposée. Rapport : `docs/rapports/campagne-p13/lot-4/rapport.md`.

## [Création de partie refaite, départ Audi d'office, version 1.72] — 09/12/2026

### Modifié
- Écran de création de partie (porteur, 09/12, D-296) : image du garage en fond, en-tête APEX / Manager, étapes reliées par un fil
  conducteur (trait allumé jusqu'à l'étape en cours, pointillé ensuite), titre en deux tons, carte du team principal à gauche (avec
  l'écurie), panneau vitré à droite avec les réglages et les boutons. Même cadre pour les quatre étapes.
- L'étape « Votre départ » est retirée : un seul départ proposé pour l'instant (Audi, fond de grille), choisi d'office. La ligne
  Alpine est retirée de `departs.csv` ; la remettre rétablit le choix (remise en cause partielle de D-185, signalée).

## [Création de partie : retouches, version 1.73] — 09/12/2026

### Modifié
- Carte du team principal : l'écurie n'apparaît plus à l'étape du manager (son nom n'est pas encore choisi).
- Sur téléphone, le fil des étapes affiche le nom de chaque étape au lieu des icônes.

## [Visage du team principal, livrée APEX par défaut, version 1.74] — 09/12/2026

### Ajouté
- Choix du visage du team principal (six portraits) à l'étape du manager, gardé dans la sauvegarde et affiché dans le jeu (D-297).
- Nouvelle image de fond : le stand avant le départ (courses, qualifications, chargement).
- Images des moments forts dans les dépêches de notre écurie : victoire, abandon, pluie, arrêt au stand, signature, nouveau sponsor,
  crise, titre (D-298).

### Modifié
- Étape « Votre voiture » : la voiture porte d'office la livrée de l'accueil (blanc, vert citron, noir) ; bouton « Modifier la livrée »
  pour ouvrir l'éditeur, qui n'affiche plus qu'une palette à la fois (choix de la partie à colorer).
- Étape « C'est parti » : récapitulatif compact et emplacements de sauvegarde en tuiles.
- Sur téléphone, ces deux étapes tiennent à l'écran sans faire défiler.

- Dates affichées en jours (« lun. 16 mars 2026 », dimanche pour une course) au lieu des numéros de semaine ; le temps avance
  toujours d'une semaine (D-299).
- Couleurs des niveaux : vert quand on est bien, orange entre les deux, rouge quand on est en retard (le retard s'affichait en vert
  citron depuis la 1.71).

### Format
- Sauvegarde au format 58 (migration depuis 57, sans changement des parties en cours).

## [Choix du second pilote : offre et bandeau, version 1.76] — 09/12/2026

### Corrigé (contrôle de nuit du 09/12)
- Pendant le choix du second pilote, le formulaire d'offre vise la saison en cours par défaut (avant : l'année suivante, qui ne
  pourvoyait pas le baquet).
- Le bandeau d'arrêt dit ce qui bloque (« Choisir notre pilote 2027 : … ») au lieu de proposer « ne pas répondre », impossible ici.

### Documentation
- Portraits de journalistes fournis par le porteur, rangés pour plus tard (`docs/echanges/journalistes/`).

## [Accueil par le directeur sportif, choix du second pilote, version 1.75] — 09/12/2026

### Ajouté
- En début de partie, le directeur sportif présente l'écurie : une tuile avec son visage, « Suivant » ou « Passer la présentation »,
  visite des écrans principaux ; à revoir depuis les Réglages (D-300).
- Le contrat de Nico Hülkenbergh était lié à l'ancien team principal : il part avec lui, puis prend sa retraite. Première tâche du joueur :
  choisir notre second pilote. Décision bloquante tant qu'aucune offre n'est partie, annoncée par la visite.
- Rapports de recrutement sur l'écran Marché : cinq profils déjà étudiés (trois prioritaires, connus à fond), note globale,
  recommandation, niveau et potentiel en étoiles, colonnes Pour et Contre, transfert, comparaison avec notre effectif. On peut aussi
  contacter n'importe quel autre pilote.
- Grille de départ 2027 : Esteban Okon est libre au départ, remplacé chez Haass par un nouveau pilote (nom altéré) ; un autre pilote
  libre s'ajoute aux données (nom altéré).

### Modifié
- Le recrutement d'urgence ne pourvoit plus ce baquet à la place du joueur avant le début de la saison.
- Textes du marché en dates au lieu des numéros de semaine (ouverture, fermeture, places à pourvoir).
- « Continuer » avance de 7 jours (le bouton « +1 sem. » disparaît) ; réglage pour avancer jusqu'au prochain événement important ou
  jusqu'au prochain Grand Prix ; le jeu s'arrête aussi quand une pièce ou une recherche est terminée, une découverte, une pièce montée,
  un incident ou une casse (D-301).

### Corrigé
- Si le pilote visé fait une contre-proposition, « Choisir notre pilote » le dit (nom, somme demandée) au lieu de redemander une offre
  (trouvé par le contrôle de nuit du 09/12).

### Format
- Sauvegarde au format 59 (migration depuis 58, sans changement des parties en cours).

## [Ingénieurs de piste, lot 1, version 1.77] — 10/12/2026

### Ajouté
- **Ingénieurs de piste** (D-302, lot 1) : deux par écurie, un par pilote titulaire, avec deux notes métier, **Réglages** et
  **Analyse des données**, plus la communication et le sang-froid (affichés). 22 ingénieurs fictifs au départ et un vivier de libres,
  recrutables sur le Marché (personnel).
- **Binômes** : le joueur affecte lui-même l'ingénieur de chacun de ses pilotes (écran Équipe, carte « Binômes ») ; s'il prend
  l'ingénieur de l'autre pilote, les deux échangent. Un pilote sans ingénieur fait apparaître une décision (non bloquante). L'IA
  affecte les siens, avec la même règle.
- **Synergie** du binôme, de 0 à 100, en barre et en palier (Nouveau binôme, Bonne entente, Binôme soudé, Légendaire) : elle monte à
  chaque Grand Prix couru ensemble, plus vite si les deux communiquent bien, et s'érode quand ils sont séparés.
- Effets aux essais libres : un bon ingénieur trouve un meilleur réglage (note Réglages) et estime mieux l'usure des pneus pour la
  stratégie (note Analyse), d'autant plus que la synergie est forte ; sans ingénieur, le réglage et l'estimation sont moins bons.
  Effet volontairement petit (quelques centièmes de seconde au tour), mesuré : `docs/rapports/2026-12-10-ingenieurs-piste-lot1.md`.
- Synthèse « où on en est, ce qui reste » : `docs/rapports/synthese-2026-12-10.md`.

### Format
- Sauvegarde au format 60 (migration depuis 59) : dans une partie en cours, les ingénieurs de piste sont recrutés la première semaine
  jouée ; vos pilotes attendent que vous leur en affectiez un.

## [Tutoriel du choix du pilote, version 1.78] — 10/12/2026

### Ajouté
- **Tutoriel guidé du choix du pilote** (D-303, extension de la visite D-300) : quand un baquet est à pourvoir, la visite du directeur
  sportif commence par le choix du pilote, case par case : rapports de recrutement, comparaison des profils, lecture d'un rapport,
  fiche du pilote, formulaire d'offre, envoi, puis la liste de tous les pilotes (« tu peux faire une offre à n'importe lequel »). La
  case à regarder est encadrée d'un cadre lumineux, le reste de l'écran est assombri. Les étapes « change de rapport », « ouvre une
  fiche » et « envoie l'offre » avancent toutes seules quand c'est fait ; « Suivant » reste possible. La visite des autres écrans
  vient ensuite (16 étapes en tout ; 8 sans baquet à pourvoir, comme avant).
- **Bulle de réponse** : à la première réponse d'un pilote (oui, non, contre-proposition, offre expirée), le directeur sportif revient
  avec une bulle qui dit quoi faire ensuite (bouton « Aller au Marché »). Une seule fois par offre.

### Outils
- `tools/campagne-g.mts` : profils du mode assisté (P0, P, PB) et choix des profils et de la première graine, pour le lot 5 de la
  campagne d'équilibrage (joueur face à l'IA).

Interface seulement : moteur et format de sauvegarde inchangés.

## [Pause de la visite pendant le choix du pilote, version 1.79] — 10/12/2026

### Modifié
- **Visite du directeur sportif** (porteur : « ça va trop vite, laisse-nous choisir le pilote et après on passe au bureau ») : après
  la liste de tous les pilotes, la visite se met en pause. La grande tuile devient un petit bandeau en bas à droite (« Prends ton
  temps… ») et l'écran reste entièrement utilisable : rapports, fiches, offres. Le bouton « Montre-moi le bureau › » reprend la visite
  (bureau, technique, calendrier, finances, messages) ; il s'active dès qu'une offre est partie (avant, le temps ne peut de toute façon
  pas avancer). « Passer la visite » reste possible. 17 étapes avec un baquet à pourvoir (8 sans, inchangé).

Interface seulement : moteur et format de sauvegarde inchangés.

## [Batterie pleine sans pénalité, version 1.80] — 10/12/2026

### Modifié
- **Batterie (D-304)** : « Récupération légère » et « Récupération » ne coûtent plus de temps quand la batterie est pleine. Le coût
  de rythme est proportionnel à la part de recharge supplémentaire qui rentre vraiment dans la batterie (pleine : rien ; vide : coût
  entier). Même règle pour le joueur et l'IA, aucun coefficient changé. L'écran de course affiche « Batterie pleine » (onglet Batterie)
  et « ⚡ pleine » sur la fiche du pilote.
- Mesure avant/après (Haas, 6 graines × 20 GP) : gérer la batterie au feeling en plus des conseils coûtait −0,29 place par course,
  il coûte −0,14 ; le piège est réduit, pas supprimé. Haas marque un peu moins de points dans tous les profils (la correction profite
  aussi aux autres écuries). Rapport : `docs/rapports/campagne-p13/d304/rapport.md`.
- **Enquête délégation** : l'écart du joueur qui délègue tout face à l'IA vient du plan simple des courses simulées (D-262, voulu) ;
  accepter les propositions de remplacement du personnel ne change rien. Outil `tools/apparie-delegation.py`, variante `DELEGUE_OUI`
  dans `tools/joueur-contre-ia.mts`.
- Test : limite de taille de la sauvegarde de 10 saisons relevée de 6,3 à 6,45 Mo (6,36 Mo mesurés, 6,22 avant ; aucune donnée
  ajoutée, le déroulé de la partie change).

Format de sauvegarde inchangé.

## [Rapports de recrutement en fenêtre et défilement du Marché, version 1.81] — 10/12/2026

### Modifié
- **Rapports de recrutement (D-306)** (porteur : « seulement les pilotes et notes, et quand on clique ça ouvre la fenêtre rapport ») :
  la carte montre une ligne par profil (lettre, nom, âge, situation, salaire estimé). Un clic ouvre le rapport complet dans une
  fenêtre : flèches ‹ › pour passer d'un pilote à l'autre, « Faire une offre », « Fermer » (ou Échap). La visite guidée suit.

### Corrigé
- **Marché sur téléphone** (porteur : « une fois en bas je ne peux pas remonter ») : la liste en pleine largeur avait son propre
  défilement, qui ne passait pas la main à la page ; une fois en bas, plus moyen de remonter. Elle ne défile plus à part qu'en mise en
  page à deux colonnes (liste + fiche).

Interface seulement : moteur et format de sauvegarde inchangés.

## [Arrivée sur une image, version 1.82] — 10/12/2026

### Modifié
- **Visite d'arrivée (D-308)** (porteur : « trop tôt pour avoir toute l'interface du jeu ») : la bienvenue et « la première chose à
  faire, c'est choisir ton pilote » s'affichent sur une image plein écran aux couleurs du jeu (salle du conseil, puis poignée de main
  devant la voiture), sans l'interface derrière. « Suivant » mène ensuite au Marché.

Interface seulement : moteur et format de sauvegarde inchangés.

## [Tutoriel raccourci, deux pilotes B+ pour Audy, salaire selon l'expérience, version 1.83] — 10/12/2026

- **Tutoriel du directeur technique (D-313)** : après l'offre au pilote, le directeur sportif présente James Kay, le directeur
  technique. Il demande si tu pilotes le développement ou s'il s'en charge, te fait cliquer « Continuer » (le budget de l'année est
  fixé après la première semaine), te fait commander deux ailerons avant de rechange, puis te guide sur ton premier projet (la pièce la
  plus en retard, soufflerie « Beaucoup ») ou te présente ses projets. La visite des six écrans du bureau est retirée. Aucune règle du
  jeu ne change.

### Modifié
- **Visite d'arrivée (D-310)** : l'étape « choisir ton pilote » garde l'image de bienvenue (salle du conseil) ; l'image de signature
  est retirée pour l'instant.
- **Notes de deux pilotes libres (D-310, données seulement)** : Okon et Pourchère sont tous deux B+ dans les rapports, pour des
  raisons différentes. Okon : niveau actuel au-dessus de Bortoletto, retours techniques précis, régulier, expérimenté. Pourchère :
  niveau actuel un peu sous Bortoletto, très régulier, gros potentiel (un peu sous Hadjard et Antoneli). Sur 20 parties : Okon B+
  18 fois, Pourchère B+ 13 fois (l'estimation du potentiel d'un jeune reste incertaine).

- **Tutoriel raccourci (D-312)** : deux bulles sur l'image, puis le joueur a la main sur le Marché ; le directeur sportif parle dans un
  bandeau discret. L'offre n'est expliquée (en une bulle) qu'à l'ouverture du formulaire. La lettre de A à D n'est plus expliquée.
- **Salaire selon l'expérience en F1 (D-311, règle pour tous)** : un débutant en F1 vaut 40 % de moins sur le marché, un pilote
  expérimenté +3 % par saison (jusqu'à +25 %). Okon ≈ 14,2 M€/an, Pourchère ≈ 6,1 M€/an. Le rapport souligne la grande expérience et
  ne dit plus que les retours techniques « aident à développer la voiture ». Saisons 2021-2022 de Schumaker ajoutées aux données.

Format de sauvegarde inchangé. Mesure du marché avant/après : `docs/rapports/d311/`.

## [Plan du président, espoirs en académie, version 1.84] — 11/12/2026

### Ajouté
- **Plan du président (D-314)** : à ton arrivée, le président du groupe fixe trois paliers au classement des constructeurs, à 3, 6 et
  9 saisons, d'après les moyens de l'écurie (Audy, attendue 10e ou 11e : 8e ou 9e, puis 4e, puis 3e). Chaque palier atteint augmente
  l'apport du propriétaire de 15 % la saison suivante (pas pour les écuries attendues dans le top 4). Un palier manqué n'est pas
  sanctionné. Après le dernier palier, ou à l'arrivée d'un nouveau team principal, un nouveau plan est fixé. Même règle pour les
  écuries de l'IA. Carte « Objectifs du président » en tête de l'écran Direction ; le président clôt la visite d'arrivée.

### Modifié
- **Pas de grand espoir libre au début de la partie (D-316)** : les académies ont déjà recruté leurs espoirs avant le début de la
  partie (avant : en semaine 2, après ton choix de pilote). La liste des pilotes proposés n'inclut plus les affiliés d'une autre
  écurie. Un junior à qui l'on offre un baquet de titulaire demande le salaire d'un titulaire débutant, joueur comme IA.
- **Objectif du nouveau propriétaire (D-315, audit v1.74 point 3)** : borné au nombre d'écuries (plus de « 13e » sur 11).
- **Bandeau du tutoriel** : sur toute la largeur de l'écran, plus compact sur téléphone ; il remonte en haut quand une fenêtre de
  confirmation est ouverte, pour ne pas cacher ses boutons.

Format de sauvegarde 61 (migration depuis 60 : les plans sont fixés dès la première semaine jouée).

## [Budget de pièces, version 1.85] — 11/12/2026

### Corrigé
- **Budget de pièces négatif en fin d'année (D-315, audit v1.74 point 2)** : le budget de pièces suit désormais le budget de
  l'année une fois fixé (il gardait la valeur de la semaine 1) ; il vaut 0 tant que le budget n'est pas fixé ; un changement
  d'architecture (22 M€) est refusé si le budget de pièces ne le couvre pas, joueur comme IA. Pire cas mesuré : −25,8 → −2,6 M€.
  Restent de petits dépassements en fin de saison dus aux remplacements obligatoires de moteur (point ouvert).

Format de sauvegarde inchangé. Équilibrage inchangé (dans le bruit). Rapport : `docs/rapports/audit-v174-3a/rapport.md`.

## [Évolution ambitieuse, version 1.86] — 11/12/2026

### Corrigé
- **Évolution ambitieuse annoncée juste (D-317, audit v1.74 point 1)** : elle rapportait 33 à 48 % de plus que ce que l'écran
  annonçait. Le gain d'une pièce se calcule désormais sur l'écart relevé au lancement du projet (comme l'effet prévu), et une
  ambitieuse n'essaie plus deux fois plus de variantes en CFD. Même règle pour le joueur et l'IA.

### Modifié
- **Une ambitieuse réussie rapporte plus** : ×3,5 dans un règlement neuf (avant ×2,3), ×2 dans un règlement mûr (avant ×1,3). En
  moyenne, elle vaut mieux que deux évolutions normales dans un règlement neuf, moins bien dans un règlement mûr. L'écran le dit
  (« plus rentable » ou « moins rentable » par semaine de conception) et l'IA fait le même calcul. Valeurs provisoires.

Format de sauvegarde 62 (les anciennes parties se rechargent). Rapport : `docs/rapports/d317/rapport.md`.

## [Conseil de recherche, version 1.87] — 11/12/2026

### Ajouté
- **L'assistant de conception parle de la recherche (D-318, audit v1.74 point 4)** : en tête de « Nouveau projet » et de l'écran
  Recherche, votre directeur technique dit combien de projets de recherche il consacrerait en ce moment (par pôle), combien vous en
  avez, et, quand un nouveau règlement est annoncé, que la voiture actuelle ne servira plus et quelles pièces sont les plus touchées
  (badge « conseillé »). C'est la règle que suivent les écuries de l'IA. Bouton « Aller à la recherche ».

Rien ne change dans la simulation (même monde qu'en 1.86). Format de sauvegarde inchangé.

## [Écarts des plans de course, version 1.88] — 11/12/2026

### Corrigé
- **Les temps et écarts des plans comptent les places perdues en piste (D-319, audit v1.74 point 5)** : sur les cartes de la
  stratégie de départ et les plans A à D, le stratège compte maintenant, en plus du temps pur, les places perdues dans le trafic à
  chaque arrêt (plus chères là où l'on double mal), un premier relais court et l'envol. C'est le calcul qu'il utilise lui-même pour
  choisir. Avant, l'écran faisait paraître les plans à 2 arrêts meilleurs qu'ils ne sont : les suivre coûtait 1,7 place en moyenne.
  Les cartes « 1 arrêt » et « 2 arrêts » montrent les meilleures selon ce calcul.

Rien ne change dans la simulation (même monde qu'en 1.87). Format de sauvegarde inchangé.

## [Raison du stratège et budget moteurs, version 1.89] — 11/12/2026

### Ajouté
- **Le stratège dit pourquoi il recommande son plan (D-320, audit v1.74 point 5)** : quand sa recommandation n'est pas la plus
  rapide affichée, la carte explique ce qui l'a décidé. Ce peut être le plan de l'autre voiture de l'écurie, un choix offensif ou
  prudent de l'écurie, un départ en pneus durs depuis le fond de grille, ou son appréciation de la course (un stratège plus compétent
  se trompe moins). Son choix ne change pas : c'est la même règle pour toutes les écuries.
- **Alerte sur le budget des moteurs (D-320, audit v1.74 point 2)** : les moteurs, parties électriques et boîtes au-delà du quota
  sont payés même quand le budget de pièces est vide. Une alerte prévient désormais quand le budget de pièces restant ne couvre plus
  les remplacements estimés d'ici la fin de la saison. L'estimation suppose une usure moyenne, sans accident.

Rien ne change dans la simulation (même monde qu'en 1.88). Format de sauvegarde inchangé.

## [Effet prévu à partir de la version en route, version 1.90] — 11/12/2026

### Corrigé
- Conception (D-321, audit v1.74 point 9) : l'effet prévu d'un projet part de la version de la même pièce déjà conçue ou en réserve,
  si elle est meilleure que la pièce montée. Avant, l'annonce partait de la pièce montée. Un projet lancé alors qu'une autre version
  était en route ne rapportait que la moitié de l'annonce. L'écran du projet le signale. L'assistant et l'IA suivent la même règle.
- Effet sur l'équilibrage mesuré (10 graines × 10 saisons) : rapport `docs/rapports/d321/rapport.md`.

## [Programme de compréhension expliqué, version 1.91] — 11/12/2026

### Modifié
- Voiture (D-322, audit v1.74 point 8) : l'écran du programme de compréhension explique ce qu'il coûte. Il fait gagner des points dans la
  saison, mais la voiture de la saison suivante, moins développée, en fait perdre autant (mesure : +12 puis −13 points en moyenne).
  L'ingénieur en chef le déconseille quand le retard est faible. La simulation ne change pas.

## [Choix de duel gardé, version 1.92] — 11/12/2026

### Modifié
- Course en direct (D-323, audit v1.74 point 7) : un choix du panneau de duel vaut désormais pour la suite du même duel, contre le même
  adversaire, jusqu'à un autre choix ou au bouton « Pilote ». Avant, il fallait le redonner à chaque tour (environ 40 choix par course).
  Le panneau prévient quand le choix gardé ne contre plus le dernier coup de l'adversaire. Rien ne change pour l'IA.

### Corrigé
- Visite guidée : quand une fenêtre est ouverte (rapport de recrutement, confirmation), elle se place sous la bulle du directeur sportif.
  Avant, la bulle couvrait son bouton « Fermer » et on ne pouvait plus la quitter (retour du porteur, 11/12).

## [Onglets du marché, version 1.93] — 11/12/2026

### Modifié
- Marché, affichage téléphone (D-324, demande du porteur) : quatre onglets en haut, « Mes rapports », « Offres en cours »,
  « Historique » et « Base de données ». Les rapports du directeur sportif ont leur propre onglet ; la base complète (pilotes et
  personnel, filtres, liste) est dans « Base de données » au lieu d'être sous les rapports. Le marché s'ouvre sur « Mes rapports »
  quand un baquet est à pourvoir, sinon sur « Base de données ». L'affichage PC ne change pas. La simulation ne change pas.

## [Fiche de la personne et offre par étapes, version 1.94] — 11/12/2026

### Ajouté
- Fiche d'une personne inspirée de FM (D-325) :
  - en haut, l'identité, la situation et la valeur sur le marché ;
  - à droite, les raccourcis « Rapport », « Observer » et « Faire une offre ».
- Les notes détaillées dépendent de ce que l'écurie sait de la personne :
  - « ? » quand elle est inconnue ;
  - une fourchette (par exemple 12-16) quand elle est un peu connue ;
  - la note exacte quand elle est bien connue.
  
  Le niveau général reste visible pour tous. Un pilote titulaire de F1 est toujours un peu connu. La personnalité s'affiche quand on la connaît assez.
- Offre en fenêtre, par étapes :
  - l'offre à son écurie, s'il est sous contrat ;
  - pour un pilote, son rôle et son statut : n°1, pas de hiérarchie ou n°2 ;
  - puis le contrat (salaire, durée, clause, arrivée) avec ce que dit son agent.
- Statut de **pilote n°2** :
  - un pilote qui l'accepte s'efface devant son coéquipier quand une consigne d'équipe le demande : il désobéit 4 fois moins et en garde peu de rancune ;
  - un pilote ambitieux le refuse plus souvent ;
  - l'IA ne s'en sert pas encore, donc le monde simulé ne change pas.

### Modifié
- Marché sur téléphone : la fiche prend toute la largeur ; « Retour » ramène à la liste.
- « Faire une offre » depuis un rapport ouvre directement la fenêtre d'offre.

## [Primes de victoire et de podium, version 1.95] — 11/12/2026

### Ajouté
- Primes de résultats dans le contrat d'un pilote titulaire (D-326) :
  - deux lignes de plus à l'étape « Contrat » de l'offre : prime par victoire (0 à 2 M€) et prime par podium (0 à 1 M€) ;
  - une victoire paie les deux primes ;
  - la fenêtre rappelle les victoires et podiums de l'écurie la saison passée, et ce que les primes auraient coûté à ce rythme.
- Après chaque Grand Prix, l'écurie verse les primes prévues :
  - hors plafond budgétaire ;
  - dans une nouvelle ligne de dépenses, « Primes des pilotes ».
- Le pilote compte les primes comme un complément de salaire :
  - d'après les résultats de l'écurie la saison passée (la première saison, d'après le rang de sa voiture) ;
  - et selon sa confiance en lui (un pilote ambitieux y croit davantage).

  Dans une écurie qui ne monte jamais sur le podium, les primes ne le convainquent pas.
- À la prolongation, le pilote garde ses primes.

### Modifié
- Messages : retour à la présentation d'avant, en plus grand. Chaque message montre son thème, son expéditeur et sa date, puis son titre en gros (sur deux lignes) et le début du texte. Un point vert signale les messages non lus.
- Pendant la visite guidée, la bulle du tutoriel reste en bas de l'écran quand la fenêtre Rapport ou Offre est ouverte (elle couvrait le haut de la fenêtre) ; la fenêtre s'arrête au-dessus d'elle.
- Marché, base de données : les personnes s'affichent en cartes compactes sur deux colonnes, comme les rapports. Chaque carte montre le portrait, l'âge, le niveau (chiffre coloré) et le potentiel, la situation (libre, sous contrat jusqu'à…, déjà signé), la valeur estimée, l'indemnité, quatre notes et le rang de star.
- Marché, « Mes rapports » : les rapports restent disponibles pour toujours, y compris les cinq premiers et ceux des personnes que vous avez signées (« Chez nous »). Un onglet par métier, comme dans la base de données. Les personnes observées par vos recruteurs y apparaissent dès qu'elles sont assez connues.
- Accueil : une rangée de chiffres clés en tête (classement constructeurs, objectif du propriétaire, trésorerie, image), chacun coloré selon qu'il va bien ou mal, et cliquable. Vos deux pilotes apparaissent en cartes avec leur place au championnat et leur dernier résultat. Le prochain Grand Prix affiche « dans X sem. ».
- Finances : les chiffres clés d'abord (trésorerie, solde depuis janvier, marge sous le plafond, état). Recettes et dépenses depuis janvier en barres, de la plus grosse à la plus petite, avec une jauge du plafond (dépensé, à venir, marge). Les prévisions de trésorerie sont en tuiles. Effectifs et installations passent en bas de la page.

### Limites
- L'IA ne propose pas encore de primes : le monde simulé ne change pas (empreinte identique).
- La première saison de la partie, il n'y a pas encore de résultats passés : le pilote se fie au rang de la voiture de l'écurie.
- Les rapports sur le personnel (hors pilotes) utilisent des phrases génériques (« Point fort : … »).

## [Onglet Équipe en cartes, version 1.96] — 12/12/2026

### Modifié
- Équipe : chaque personne est une carte, comme au Marché : portrait, poste, âge, salaire, fin de contrat, et niveau en chiffre coloré (vert à partir de 16, orange de 12 à 15, rouge en dessous). Ce qui attend une décision est écrit en clair sur la carte (« demande une augmentation », « demande à partir », « contrat qui se termine en 2027 ») et la carte est bordée d'orange.
- Équipe : chiffres clés en tête (masse salariale, contrats à renouveler, demandes en attente, niveau moyen des pilotes titulaires et du staff).
- Équipe, sur téléphone : les deux grandes tuiles « Pilotes » et « Staff » deviennent deux onglets compacts, ce qui laisse plus de place à la liste (le principe d'une tuile pilotes et d'une tuile staff, D-249, est gardé).
- Équipe, carte de présentation : niveau, potentiel et contrat en tuiles, toutes les notes en pastilles colorées.
- Binômes pilote – ingénieur : la liste des ingénieurs est plus courte à lire (« rég. 12 · ana. 15 · syn. 49 ») et ne déborde plus de l'écran.
- Sur ordinateur : pilotes et staff en cartes sur deux colonnes.

## [Onglet Technique : chiffres clés et couleurs, version 1.97] — 12/12/2026

### Modifié
- Technique, sous-onglet Voiture : quatre chiffres clés au-dessus du garage. Ce sont le rang moyen de la voiture sur les prochains circuits, le nombre de pièces en retard sur la grille, les projets en cours (ou les pièces conçues à fabriquer) et le budget de pièces restant. Ils sont colorés en vert, orange ou rouge et cliquables vers le sous-onglet concerné.
- Technique, Projets en cours : les chiffres des pôles sont en tuiles colorées selon la fatigue (vert : équipe fraîche, orange : fatiguée, rouge : épuisée).
- Technique, Fabrication : chaque pièce de la liste indique la version montée et sa place sur la grille, en couleur.
- Technique, Recherche et avenir : le savoir technique est présenté en barres colorées (plus la barre est longue, mieux l'écurie est placée). Le règlement en vigueur affichait « — » en début de partie ; il affiche maintenant « règlement de départ ».
- En première semaine de janvier, le budget de pièces n'est pas encore fixé : il s'affiche « — » avec cette explication, au lieu de « 0 M€ » en rouge.

## [Calendrier façon agenda, version 1.98] — 12/12/2026

### Modifié
- Calendrier : la prochaine course est mise en avant, avec son tracé, la manche (« manche 3 sur 20 »), la date et le compte à rebours (« dans 2 sem. » ou « cette semaine »).
- Calendrier : une frise de la saison montre toutes les manches. La prochaine est encadrée ; sous chaque manche courue, la meilleure place de nos pilotes est colorée (vert : podium, orange : dans les points, rouge : hors des points ou abandon).
- Calendrier, programme : chaque ligne a une pastille de date façon agenda (jour, numéro, mois) et une icône par type (course, échéance, technique, marché). Les résultats de nos pilotes sur les courses passées sont en pastilles colorées.
- Sur téléphone : le programme à gauche, la prochaine course et la frise à droite.

### Limites
- La frise et les résultats en couleur n'ont été vérifiés à l'écran qu'avant la première course de la saison (la vérification automatique ne joue pas de course).

## [Onglet Championnat en classements à barres, version 1.99] — 12/12/2026

### Modifié
- Championnat : chiffres clés en tuiles (notre place chez les constructeurs, écart avec l'écurie qui nous précède ou avance sur la suivante, notre meilleur pilote, manches courues et leader).
- Championnat, classements constructeurs et pilotes : chaque ligne porte la couleur de l'écurie, une barre proportionnelle aux points et l'écart au leader ; notre écurie est surlignée. Les pilotes ont leur portrait et s'ouvrent d'un clic.
- Championnat : la vue « Calendrier », qui répétait l'onglet Calendrier, devient « Courses » : vainqueur de chaque manche, places de nos pilotes en couleur et points marqués.
- Championnat : nouvelle carte « Nos points, course par course » (une barre par manche courue).
- Sur téléphone : le classement à gauche, les chiffres et nos points à droite.
- Équipe : la tuile « Contrats à renouveler » ne compte plus que les contrats à décider, comme la carte « Fins de contrat » (les contrats délégués, déjà en négociation ou de personnes qui partent à la retraite n'y sont plus).

## [Onglet Direction en tuiles et trois vues, version 1.99.1] — 12/12/2026

### Modifié
- Direction : chiffres clés en tuiles (prochain objectif du président et place actuelle, avertissement du conseil, image, domaines délégués, votes à rendre à la fédération).
- Direction : trois vues, « Président », « Délégations » et « Fédération » ; l'onglet Fédération affiche le nombre de votes en attente.
- Objectifs du président : un palier par ligne, état en couleur (vert en bonne voie ou atteint, orange en retard sur une échéance lointaine, rouge en retard sur l'échéance de la saison ou manqué).
- Fédération : règlement en vigueur et prochain règlement annoncé, chaque vote dans sa carte avec « voté » ou « à voter », derniers résultats des votes de la fédération.
- Délégations sur deux colonnes sur PC. Sur téléphone : la vue choisie à gauche, les tuiles à droite.

## [Onglet Archives en tuiles et lignes de couleur, version 1.99.2] — 12/12/2026

### Modifié
- Archives : chiffres clés en tuiles (champion en titre, titres de notre écurie, saisons à sa tête et meilleur classement, rang de notre image ; les écuries à égalité d'image partagent le même rang).
- Palmarès : une ligne par saison, à la couleur de l'écurie championne, nos titres surlignés ; nouvelle carte « Titres constructeurs par écurie » avec barres.
- Records : une carte par record, valeur en grand (âge en années pour le plus jeune champion), nos records surlignés.
- Image publique : classement des écuries avec une barre centrée sur zéro (verte si positive, rouge si négative), notre écurie surlignée.
- « Bilans de saison » devient « Nos saisons » ; le palmarès est la vue d'ouverture. Sur téléphone : la vue choisie à gauche, les tuiles et les titres par écurie à droite.

## [Onglet Circuits en liste et aperçu, version 1.99.3] — 13/12/2026

### Modifié
- Circuits : deux vues, « Calendrier » et « Hors calendrier ». La liste est à gauche, l'aperçu du circuit choisi à droite (d'abord la prochaine course).
- Calendrier : une ligne par manche avec la date de la course, le vainqueur à la couleur de son écurie (et la pluie), les places de nos pilotes ; la prochaine course est signalée.
- Aperçu d'un circuit : chiffres clés en tuiles (longueur et virages, difficulté de dépassement, risque de pluie le mois du Grand Prix, temps perdu à l'arrêt au stand), tracé, ce qui compte sur ce circuit et barres des exigences, bouton « Fiche complète ».
- Fiche complète : les mêmes tuiles en tête, le reste de la fiche (A à E) inchangé.

## [Étude de la grille trop serrée] — 13/12/2026

### Ajouté
- Rapport `docs/rapports/grille-serree/rapport.md` (D-327, à discuter) : référence 1.99.3 en 30 graines × 10 saisons, décomposition de l'écart entre voitures saison par saison, onze variantes mesurées. Aucun réglage du jeu changé.
- Outils de l'étude (`docs/rapports/grille-serree/outils/`) : décomposition de l'indice des voitures, lecture des résultats, comparaison de deux rapports d'équilibrage.

## [Grille trop serrée : décisions et fiche du chantier] — 14/12/2026

### Modifié
- D-327 tranchée par le porteur : objectif d'écart gardé à 1,5 – 4 % ; le glossaire assume qu'un projet très réussi dépasse la frontière (définitions « Efficacité » et « Frontière »).

### Ajouté
- Fiche de conception `docs/systemes/fiche-d328-moyens-long-terme.md` (D-328, à valider) : quatre leviers pour que la gestion de l'écurie compte à long terme, objectifs, critique, plan en lots. Aucun code.

## [Chantier « que les moyens comptent » abandonné] — 14/12/2026

### Modifié
- D-328 abandonnée par le porteur : la priorité est d'éviter les dynasties. Le modèle actuel est gardé, avec son prix (écart entre voitures sous 1,5 % une saison sur deux). La fiche reste pour mémoire.

## [Avantage du joueur sur l'IA : mesure et causes] — 14/12/2026

### Ajouté
- Rapport `docs/rapports/campagne-p13/d309-suite/rapport.md` (D-329) : le joueur attentif fait +36 % face à l'IA en 1.99.3 ; le conseil exact de l'écran Voiture (sans les erreurs du personnel) en explique l'essentiel (+33 %). Cinq leviers proposés, aucun appliqué. Aucun code du jeu modifié.

### Modifié
- D-329 tranchée par le porteur : on ne change rien. L'avantage du joueur attentif (environ +36 %) est assumé ; le point ouvert D-309 est clos.

## [Deux bugs de l'audit v1.99.3, version 1.99.4] — 14/12/2026

### Corrigé
- Un pilote qui a signé pour la saison suivante n'annonce plus sa retraite en juin : son contrat n'est plus annulé (D-330, audit 5a). Test ajouté.
- Bilan du propriétaire : « la première place est gardée » ne s'affiche plus pour une écurie 2e ou 3e qui atteint son objectif (D-330, audit 5d).

### Ajouté
- Audit du testeur v1.99.3 rangé dans `docs/echanges/` ; outil `tools/banc-ambitieuse-projets.mts` (banc de l'évolution ambitieuse projet par projet).

## [Étude de l'évolution ambitieuse (D-330)] — 14/12/2026

### Ajouté
- Rapport `docs/rapports/d330-ambitieuse/rapport.md` : « toujours ambitieux » rapporte 39 % de points de plus que le choix de l'IA ; causes (réussite qui dépasse la frontière, échec sans perte) ; trois leviers essayés en laboratoire, aucun suffisant ; pistes A à E soumises au porteur. Données et outils dans le même dossier. Aucun réglage changé.

## [Nom de l'écurie par défaut, version 1.99.5] — 15/12/2026

### Modifié
- Création d'une partie, étape « Votre écurie » : le nom proposé par défaut est « Apex » (nom court « APX ») au lieu du nom de l'écurie reprise (porteur, 15/12). Le joueur peut toujours le changer.

## [Visite d'accueil : passage au directeur technique, version 1.99.6] — 15/12/2026

### Modifié
- Visite d'accueil : avant que le directeur technique prenne la parole, le directeur sportif envoie le joueur le voir (« Va voir …, notre directeur technique : lui aussi doit te briefer sur notre fonctionnement. »), avec ou sans baquet à pourvoir (porteur, 15/12). L'étape d'après l'offre invite désormais à cliquer sur « Suite ».

## [Visite d'accueil : « Continuer » imposé, version 1.99.7] — 15/12/2026

### Modifié
- Visite d'accueil, étape « Clique sur Continuer » : le bouton « Continuer » est encadré en rouge et le reste de l'écran est bloqué (seul « Passer la visite » reste possible), pour que le joueur ne parte pas ailleurs à ce moment (porteur, 15/12).

## [Visite d'accueil : le directeur technique commence à l'usine, version 1.99.8] — 15/12/2026

### Modifié
- Visite d'accueil, directeur technique (porteur, 15/12) : il accueille le joueur à l'atelier et présente d'abord le stock réel (chaque pièce montée sur les deux voitures, un seul exemplaire de rechange de chaque pièce pour les deux voitures ; sans rechange, une pièce cassée est rafistolée et la voiture perd en performance). Puis la question de la délégation, la semaine à passer (« Continuer » imposé), et la commande guidée case par case : quantité, approche, puis « Confirmer » (seul bouton cliquable).
- Les étapes discrètes de la visite encadrent aussi la case dont elles parlent.

## [Nouveau projet en deux portes, compteur de projets, portrait du président, version 1.99.9] — 15/12/2026

### Modifié
- Technique, « Nouveau projet » (porteur, 15/12, D-332) : deux portes au lieu de tout afficher d'un coup. « 🔧 Concevoir une pièce » (pour cette saison) mène à la conception ; « 🔬 Rechercher » (pour l'avenir) mène à la recherche. L'onglet « Avenir » renvoie à cette porte.
- La recherche pour la saison suivante s'appelle « Relever notre plafond (dès l'année suivante, règlement actuel) », avec une explication : elle ne change rien à la voiture actuelle, elle compte dès la saison suivante.
- Projets en cours (porteur, 15/12) : nombre de projets rapporté au nombre possible, par pôle (« aéro 1/3 · conception 2/3 »), dans le titre et dans les tuiles des pôles.
- Bulle du directeur sportif après le refus d'un pilote : elle ne conseille plus de lui refaire une offre (impossible dans la même saison) ; elle propose un autre profil et renvoie à la raison du refus (en attendant la négociation en direct, D-331).
- Visite d'accueil : le président a son portrait (image fictive).

### Corrigé
- Fenêtre de confirmation (« Commencer le projet ») cachée en partie par le bandeau de la visite : elle s'affiche maintenant sous le bandeau.

## [Qualifications jouées : le stratège ne sort personne, version 1.99.10] — 15/12/2026

### Modifié
- Qualifications regardées en direct (porteur, 15/12, D-333) : quand vous choisissez de jouer la séance, vos pilotes restent au garage et ne sortent que sur vos ordres (« envoyer », avec ou sans délai). Un pilote sans temps part du fond de la grille. « Simuler » laisse toujours le stratège gérer. Un plan de sorties choisi avant la séance est gardé.
- Moteur : un plan de qualification peut maintenant être vide (« aucune sortie prévue ») ; même commande pour l'IA, qui ne s'en sert pas. Aucun résultat de l'IA ne change.

## [Évolution ambitieuse : verdict en piste, version 1.99.11] — 15/12/2026

### Modifié
- Évolution ambitieuse (porteur, 15/12, D-334) : à la fin de la conception, on ne sait plus si le paquet a réussi. Le gain affiché est une moyenne. Le verdict tombe aux essais libres du premier Grand Prix où le paquet roule. Il faut donc le fabriquer pour savoir.
- Un paquet raté est désormais **moins bon que la pièce d'avant** (gain × −0,3 au lieu de × +0,3, valeur provisoire, à mesurer). La pièce d'avant est gardée en réserve quand le paquet est monté.
- Après un échec, le directeur technique propose de remonter l'ancienne version (Technique → Fabrication) ou de la refabriquer si elle n'est plus en réserve. L'IA, et le directeur technique quand la technique lui est déléguée, le fait aussitôt. Mêmes règles et mêmes informations pour tous.
- Écran de lancement : l'option ambitieuse affiche la déception négative (« la pièce recule ») et le verdict en piste. Écran Fabrication : un paquet en attente de verdict est signalé.
- Le temps s'arrête sur le message du verdict.

### À savoir
- Avec un échec à −0,3, l'ambitieuse ne rapporte plus en moyenne autant que deux évolutions normales dans un règlement neuf, pour un responsable de pôle moyen (multiplicateur moyen 1,79 au lieu de plus de 2). C'est une remise en cause partielle de D-317 ; le banc dira s'il faut corriger.
- Format de sauvegarde 63 (les pièces des anciennes parties sont considérées comme déjà jugées).

## [Retrait de l'évolution ambitieuse, version 1.99.12] — 17/12/2026

### Retiré
- Évolution ambitieuse (porteur, 17/12, D-335) : l'option disparaît de l'écran de lancement d'un projet, et l'IA n'en lance plus. Le verdict en piste de la version 1.99.11 disparaît avec elle. Raison : un joueur qui la choisissait à chaque fois gardait un avantage trop grand sur l'IA (+46 %, objectif +10 %), même après correction. Un choix qui n'est pas équilibré n'en est pas un.

### À savoir
- Sans l'ambitieuse, il n'y a pas plus de dominations (banc des dynasties : 30 parties de 15 saisons). L'écart entre la meilleure et la moins bonne voiture est deux fois plus petit et il y a plus de champions différents. En revanche, il y a trop d'égalité : dans 44 % des saisons, plus de 6 écuries gagnent un Grand Prix. C'est noté, et ce sera traité lors d'une campagne d'équilibrage.
- Format de sauvegarde 64. Un projet ambitieux en cours devient un projet normal, deux fois plus court ; le coût déjà payé n'est pas rendu. Un paquet qui attendait son verdict le reçoit aussitôt.

## [2 projets à la fois par pôle, version 1.99.13] — 18/12/2026

### Modifié
- Projets menés en même temps (porteur, 18/12, D-336) : 2 par pôle (aérodynamique, conception) au lieu de 3, soit 4 au lieu de 6. Même règle pour toutes les écuries. Les ingénieurs restent aussi nombreux : chaque projet avance plus vite.
- Le conseil de recherche du directeur technique ne propose plus plus de projets qu'il n'y a de places.

### À savoir
- Mesure (30 parties de 15 saisons) : l'équilibre du championnat change peu, plutôt dans le bon sens (moins de longues séries de titres, un peu moins d'excès d'égalité). Les voitures progressent autant.
- Anciennes parties : les projets déjà en cours vont jusqu'au bout. On ne peut simplement pas en lancer un nouveau tant qu'un pôle en a 2 ou plus.

## [Négociation en direct avec l'agent, version 1.99.14] — 18/12/2026

### Ajouté
- Négociation en direct (porteur, 15/12, D-331) : l'agent répond tout de suite à une offre. « D'accord » : le contrat est signé. « Pas assez » : il dit combien il veut. « Ce n'est pas une question d'argent » : il donne ses raisons. Rupture : plus d'offre à cette personne de la saison.
- Jauge de patience de l'agent (2 à 5 offres ratées, selon le caractère, l'agent, le statut de star et le classement de l'écurie). Une offre insultante en coûte deux. Payer la somme demandée suffit toujours ; la même offre reçoit toujours la même réponse.
- Fenêtre d'offre : réponse immédiate, jauge, bouton « Mettre X M€ », « Nouvelle offre ».

### Modifié
- Une personne qui a déjà une offre d'une autre écurie, ou dont l'employeur doit encore accepter l'indemnité, répond toujours la semaine suivante.
- L'IA suit les mêmes règles : elle paie la demande la même semaine si elle tient dans son budget, sinon elle passe au candidat suivant. L'ordre de passage des écuries de l'IA est tiré chaque semaine.
- Tutoriel du choix du pilote : textes adaptés à la réponse immédiate.

### Corrigé
- Une contre-offre faite au personnel d'une écurie de l'IA restait sans suite et bloquait le poste jusqu'à la fin du marché.

### À savoir
- Mesure (8 parties de 8 saisons) : 61 % de refus en moins, salaires inchangés. Le personnel change beaucoup plus d'écurie (+38 % de signatures) ; les stars vont un peu moins dans les trois meilleures écuries. Rapport : docs/rapports/d331-negociation/rapport.md.
- Format de sauvegarde 65 (les anciennes parties se chargent).

## [Radio et ingénieurs de piste en course, version 1.99.15] — 19/12/2026

### Ajouté
- Radio (porteur, 18/12, D-338) : dans le fil de vos courses, les messages viennent de l'ingénieur de piste, nommé. Consigne transmise et réponse du pilote (« Compris », « Compris… mais je n'aime pas ça », « Non ! Je ne lève pas le pied ! »), fin de course serrée, petite erreur. Le ton dépend du calme de l'ingénieur et du caractère du pilote.
- En fin de course sous pression, un ingénieur calme et bien soudé à son pilote lui fait commettre moins d'erreurs.
- Une consigne d'équipe passe un peu mieux avec un ingénieur qui communique bien et un binôme soudé.
- Conflits de binôme : une place cédée sur consigne fait baisser la synergie du binôme (−3), une désobéissance davantage (−6, et l'ingénieur s'en souvient).
- La presse parle des refus de consigne, surtout quand la victoire ou le podium était en jeu.

### À savoir
- Mêmes règles pour toutes les écuries de l'IA.
- Mesure (16 parties de 10 saisons) : 17 % de désobéissances en moins, environ 10 articles par saison sur des refus de consigne, synergie moyenne un peu plus basse (−1,8). Équilibre du championnat inchangé. Le premier réglage retirait 42 % des désobéissances, trop par rapport à la fiche : il a été réduit. Rapport : docs/rapports/d338-radio/rapport.md.
- Pas de changement de format de sauvegarde.

## [Note casse, ingénieurs lot 3 et mentor, version 1.99.16] — 20/12/2026

### Ajouté
- Note casse (D-340) : chaque pilote a une lettre de A à E, distincte de son niveau, avec les accidents attendus par saison et leur coût en M€. Elle apparaît dans sa fiche et dans les rapports de recrutement. Un jeune casse plus au début (jusqu'à ×1,5 la première saison), sauf s'il est très régulier.
- L'IA compte le coût des casses (argent et points perdus) quand elle choisit un pilote, surtout les écuries pauvres.
- Ingénieurs de piste (D-341) : un ingénieur expérimenté (leadership 12 ou plus, 35 ans ou plus) peut devenir directeur sportif.
- Un ingénieur au binôme soudé peut suivre son pilote dans sa nouvelle écurie. Chez vous, la demande arrive dans les décisions : « X souhaite suivre Y chez vous » (L'engager / Refuser).
- Sept vrais ingénieurs de piste (noms altérés) et leurs binômes célèbres, avec une synergie de départ selon leur ancienneté. Une histoire commune de plus.
- Fiche d'un ingénieur : « A déjà travaillé avec … ».
- Mentor (D-342) : le mentorat d'un jeune par un coéquipier expérimenté est maintenant gradué (fort, moyen, faible) et visible dans la fiche, avec un événement au début et à la fin.
- Pilote de référence : l'avis du pilote le plus expérimenté et le plus à l'écoute technique rend l'estimation des pièces plus juste (« Avis de X pris en compte »), sans gain de vitesse.

### Modifié
- Le marché du personnel juge un ingénieur candidat directeur sportif sur son niveau attendu à ce poste. Un ingénieur qui a déjà travaillé avec un pilote de l'écurie a un petit avantage.

### À savoir
- Mesure (16 parties de 10 saisons) : pas de dynastie ; les écuries pauvres recrutent des pilotes plus réguliers ; erreur d'estimation des pièces −13 %.
- Défauts signalés, à trancher par le porteur : les ingénieurs deviennent directeurs sportifs beaucoup trop souvent (environ un par saison sur la grille, binômes célèbres cassés tôt) ; le mentor ne se déclenche presque jamais (l'affinité entre coéquipiers reste sous le seuil). Rapport : docs/rapports/d340-342/rapport.md.
- Format de sauvegarde 66 (les anciennes parties se chargent).

## [Conseils du directeur technique au joueur, version 1.99.17] — 20/12/2026

### Ajouté
- Recherche (D-344) : quand un pôle n'a pas lancé la recherche que conseillerait votre directeur technique, l'écran « Nouveau projet » le dit (pièce, horizon) avec un bouton « Lancer cette recherche ». La pièce « conseillée » pour la conception n'est proposée que dans les pôles sans recherche à lancer.
- Futur moteur : l'effort de préparation (usine) et le motoriste (cliente) que conseille votre directeur technique sont marqués « conseillé ».
- Architecture : quand votre directeur technique changerait d'architecture (même règle que l'IA), la proposition apparaît dans les décisions en attente. Rien ne change sans votre accord.

### Modifié
- Futur moteur : sans décision de votre part 8 semaines après l'annonce (usine) ou après l'ouverture des signatures, mi-mai (cliente), c'est le choix de votre directeur technique qui s'applique, avec un message. Avant, sans décision, rien n'était préparé.
- Fin de contrat : « personne de libre et abordable à ce poste » au lieu de « niveau X contre 0 ».

### À savoir
- L'IA et l'écurie entièrement déléguée ne changent pas (mêmes résultats aux mêmes graines).
- Mesure (Audy, 12 parties de 10 saisons) : un joueur qui suit l’assistant passe de 551 points (version 1.99.16) à 1 057 points et n'est plus renvoyé (0 sur 12, contre 4 sur 12). Il reste derrière l'écurie déléguée (1 441 points) : objectif non atteint, la suite du diagnostic est en cours. Rapport : docs/rapports/d344-conseils-dt/rapport.md.
- Pas de changement de format de sauvegarde.

## [Conseil de recherche corrigé, version 1.99.18] — 21/12/2026

### Corrigé
- Conseil de recherche (D-344) : il désignait toujours la pièce où l'écurie est le plus en retard, ce qui concentrait les recherches sur les mêmes pièces. Il reprend maintenant exactement la règle de votre directeur technique, qui répartit ses recherches entre les pièces et privilégie celles que touche une réforme annoncée. La pièce conseillée peut donc changer d'une semaine à l'autre.

### À savoir
- L'IA et l'écurie déléguée ne changent pas (une seule règle, partagée).
- Mesure (12 parties de 10 saisons) : un joueur qui suit les conseils fait maintenant jeu égal avec l'écurie déléguée : Audy 1 479 points contre 1 441, Alpyne 1 392 contre 1 455 ; il fait mieux sur 7 parties sur 12. Avant cette correction : 1 057 points pour Audy. Rapport : docs/rapports/d344-conseils-dt/rapport.md.

## [Mentors et promotions, version 1.99.19] — 21/12/2026

### Modifié
- Mentorat (D-345) : un pilote expérimenté peut maintenant parrainer un jeune coéquipier dès qu'ils ne se détestent pas (avant, il fallait déjà une bonne entente, ce qui n'arrivait presque jamais). Les jeunes suivis progressent environ 14 % plus vite.
- Ingénieurs de piste (D-345) : une écurie de l'IA ne promeut plus un ingénieur de piste directeur sportif pour remplacer un directeur sportif en place, seulement pour un poste vacant. Vous pouvez toujours promouvoir le vôtre.

### À savoir
- Mesure (16 parties de 10 saisons) : 622 mentorats au lieu de 1 ; promotions d'ingénieurs 182 au lieu de 196 (baisse plus faible qu'espéré, une option plus stricte est proposée). Rapport : docs/rapports/d345/rapport.md.
- Enquête Yas Marinna terminée (D-284) : le stratège ignore que les pneus s'usent plus vite derrière une autre voiture et compte un coût d'arrêt identique partout. Aucune correction appliquée, décision en attente. Rapport : docs/rapports/yas-enquete/rapport-suite.md.
- Pas de changement de format de sauvegarde.

## [Promotions plus exigeantes, version 1.99.20] — 22/12/2026

### Modifié
- Ingénieurs de piste (D-346) : pour devenir directeur sportif, un ingénieur de piste doit maintenant avoir un leadership d'au moins 14 (12 avant) et au moins 40 ans (35 avant). Même règle pour vous et pour l'IA. Mesure : environ 147 promotions en 160 saisons au lieu de 182.
- Cartes de stratégie (D-347) : le texte dit maintenant honnêtement que le trafic n'est compté qu'à peu près (un forfait par arrêt) et que l'usure plus forte derrière une autre voiture n'est pas comptée : les vrais écarts sont souvent plus grands qu'affiché.

### À savoir
- Stratège corrigé (D-347) : codé et mesuré, mais pas publié. Il devenait plus juste sans gagner de places, et toute la grille finissait par choisir la même stratégie.
- Aéro surestimée à l'écran (D-348, environ ×0,81) : cause trouvée et correction mesurée (×0,90), mais pas publiée, car elle augmentait les dynasties (3 % → 16 % des séries de 10 saisons). Rapport : docs/rapports/d348/rapport.md.
- Pas de changement de format de sauvegarde.

## [Casses réparables et cartes de saison, version 1.99.21] — 22/12/2026

### Corrigé
- Pièce cassée (D-350) : elle se remplace maintenant dès que l'argent restant suffit, même quand il est inférieur à la réserve pour casses. Avant, le remplacement pouvait être refusé à tort (903 semaines bloquées sur 8 parties de 10 saisons, 0 maintenant). Concerne aussi l'IA.
- Refus de fabrication (D-351) : le message dit quoi faire (relever le budget de développement d'environ X M€, ou attendre la saison prochaine si le plafond est atteint).
- Moteur, électrique ou boîte cassé sans budget (D-352) : on remonte un ancien élément seulement s'il tient au moins une course ; sinon un neuf est acheté, même sans budget. Même règle pour vous et pour l'IA.
- Contrats : « il demande ? M€ par an » quand la contre-proposition ne porte pas sur le salaire ; le message dit maintenant ce qui coince.
- Direction : la tuile « Conseil » annonçait l'avertissement pour l'année suivante au lieu de la saison en cours.

### Ajouté
- « Ce qu’on attend de vous » (D-354), à l’accueil et dans Direction : le conseil, le propriétaire, le président et le sponsor titre, avec leur cible, ce qui se passe si elle est atteinte ou manquée, et pourquoi elles diffèrent. Seul le conseil peut vous renvoyer.
- « Rival au championnat » (D-355), à l'accueil : l'écurie juste devant vous (ou juste derrière si vous êtes en tête), l'écart de points et son évolution sur les dernières courses.
- « Débrief » du directeur sportif (D-356), deux semaines après chaque Grand Prix : rang de la voiture, places gagnées ou perdues, course meilleure ou moins bonne que ce que permettait la voiture, erreurs, panne, réglage, usure.
- « Bulletin de mi-saison » (D-358) : classement, progrès de la voiture comparé à la grille, résultats des pilotes.
- « Ce que ferait votre directeur technique » (D-357), en tête de Technique → Projets : les points où vos réglages diffèrent des siens (rythme, soufflerie, recherche, programme de compréhension, moteur). Le rythme conseillé est aussi marqué dans la liste des projets.

### À savoir
- Les nouvelles cartes ne changent rien à la simulation : même monde, au bit près, aux mêmes graines.
- Mesure des casses (16 parties de 10 saisons) : pas de changement net des dynasties ni des indicateurs généraux. Contrepartie de D-352 (8 parties de 10 saisons) : faute de budget après une casse, on achète maintenant un neuf plus d'une fois sur deux. Les écuries qui finissent la saison avec un budget pièces négatif passent de 13 % à 48 % (dépassement moyen d'environ 0,5 M€ par écurie et par saison). Le plafond de dépenses n'est presque pas touché (4 puis 5 dépassements sur 800 saisons-écuries). Rapport : docs/rapports/d350-352/rapport.md.
- Pas de changement de format de sauvegarde.

## [Pneus selon le circuit, rendement constaté et corrections des cartes, version 1.99.22] — 22/12/2026

### Ajouté
- Consigne de pneus selon le circuit (D-360) : « Pneus : conservatrice » protège davantage les pneus sur un circuit qui les use beaucoup (chaleur comprise), « Pneus : agressive » coûte moins d'usure sur un circuit qui les use peu. Sur un circuit moyen, rien ne change. Le briefing du stratège dit maintenant comment les pneus vont souffrir et quelle consigne convient, et rappelle qu'elle reste en place pour les courses suivantes ; il prévient si la consigne d'un pilote est à contre-emploi sur ce circuit (elle coûte alors plus cher qu'avant). Mesure (une saison, indicative) : un joueur qui suit le briefing marque environ 13 % de points de plus qu'en laissant les pneus en neutre, sans gain net en places ; il fait moins bien que l'automatique dans environ une course sur quatre. L'IA, qui roule en neutre, n'est pas touchée.
- « Rendement constaté » (D-359), dans Technique, à côté de l'effet prévu d'un projet : sur vos dernières pièces d'un même pôle, le gain estimé par vos ingénieurs à la fin de la conception, comparé au gain annoncé au lancement. Il dit si vos annonces sont fiables, sans révéler l'efficacité réelle. Ne comptent que les projets annoncés à au moins 0,3 point, conçus dans la saison et sous le règlement de leur lancement.

### Corrigé
- Budget de pièces : ouvrir l'écran Technique à certains moments pouvait relever votre budget de pièces pour le reste de l'année. La lecture n'a plus d'effet ; le moteur note ce budget une fois par semaine. Seul le joueur était touché : l'IA joue à l'identique, au bit près.
- Refus de fabrication (D-351) : la hausse conseillée est maintenant calculée pour débloquer vraiment la pièce ; si même le budget maximal ne suffit pas, le message dit que c'est le plafond de dépenses qui bloque.
- « Ce qu’on attend de vous » : l'objectif du propriétaire était décrit à l'envers (c'est au moins une place de mieux, et davantage si vos moyens le permettent) ; l'avertissement du conseil donné après un rachat, pour la saison suivante, est maintenant affiché ; les seuils du conseil tiennent compte d'une annonce « viser le titre » et ne dépassent jamais le nombre d'écuries ; la patience du conseil et le cas des saisons de nouveau règlement sont mentionnés.
- « Ce que ferait votre directeur technique » : toutes les recherches qu'il lancerait sont listées, même dans un pôle où une recherche est déjà en cours.
- Bilan de saison : le palier du plan du président s'affiche toujours, y compris le dernier.
- Débrief : le conseil sur les réglages cite aussi les séances « réglages » des essais libres.
- Textes : « 1er », « 1re » au lieu de « 1e ».

### À savoir
- Format de sauvegarde 66 → 67 (migration automatique) : les pièces des anciennes parties n'entrent pas dans le rendement constaté, qui apparaît après quelques projets.
- Simulation de l'IA identique au bit près à la version 1.99.21 (deux graines, 110 semaines).

## [Écran aéro juste, version 1.99.23] — 22/12/2026

### Corrigé
- Effet prévu d'un projet aéro (D-361, lot 3 étape A) : l'écran comptait les heures de soufflerie et de CFD sur la durée nominale de la conception, plus longue que la durée réelle ; il annonçait trop. Il compte maintenant la durée attendue. Mesure (64 parties de 10 saisons) : gain obtenu / annoncé ×0,81 → ×0,91.

### À savoir
- L'IA utilise la même estimation : ses choix de pièces changent un peu (environ 2 % des décisions). Même règle pour tous.
- Dynasties : 4 puis 5 parties sur 64 avec cinq titres constructeurs de suite (hasard) ; champions, écarts et vainqueurs inchangés. Défavorable : rapport obtenu / annoncé des pièces mécaniques ×0,72 → ×0,70 (non visé par cette correction).
- Pas de changement de format de sauvegarde.

## [Course sur téléphone et alertes météo, version 1.99.24] — 22/12/2026

### Corrigé
- Course en direct sur téléphone couché : les cartes pilote étaient coupées et les boutons « Stratégie », « Stand » et « Ingénieur » invisibles. Les boutons passent en tête de carte et la colonne des pilotes défile.
- Alerte « La météo change » : elle était souvent recouverte par d'autres messages ; elle passe en tête. « La piste sèche » laissait croire que les pneus secs convenaient : le message dit maintenant qu'elle reste trop humide pour eux pendant quelques tours.
- Fenêtre Stand : « pour piste humide », « pour piste détrempée » (et non l'état actuel de la piste).
- Consigne de batterie d'avant-course : « conservatrice » n'agit qu'en mode manuel (le muret gère la batterie sinon) ; l'écran le dit.

### Ajouté
- Alertes météo (information, aucun ordre) : quand les pneus montés ne conviennent plus à la piste (même seuil que le stratège pour changer), et un ou deux tours avant un arrêt prévu en pneus inadaptés (mode manuel).

### À savoir
- Rien ne change dans la simulation.

## [Radar en mots, version 1.99.25] — 22/12/2026

### Ajouté
- Radar en mots (lot 4) : la barre météo de la course dit « mouillée dans ≈ 3 t. » (ou « piste sèche, stable »), et la fenêtre Météo « mouillée dès le tour 14 (dans ≈ 3 tours) », avec le tour en cours. Un changement n'est annoncé que s'il tient deux tours prévus de suite ; depuis une piste sèche, « humide » n'est pas annoncé (aucun effet sur les pneus, et l'erreur du radar le faisait annoncer à tort). La prévision reste imparfaite, selon la fiabilité de votre radar.

### À savoir
- Rien ne change dans la simulation.

## [Départ du joueur, version 1.99.26] — 23/12/2026

### Corrigé
- Quand vous quittez une écurie (renvoi, départ, retraite), l'IA qui la reprend ne garde plus vos réglages : consignes de course (pneus, batterie…), style de stratégie et programmes d'essais. Avant, elle courait par exemple avec votre consigne de pneus (D-363).

### Mesuré
- Joueur appliqué (mode assisté et consigne de pneus du briefing) contre l'IA, 12 graines × 3 saisons : +2,7 % de points pour une écurie de tête, +9,6 % pour le milieu de grille, non significatifs ; tout déléguer sans regarder les courses fait nettement moins bien que l'IA (`docs/rapports/joueur-saisons/rapport.md`).

### Décisions du porteur (D-362)
- Trésorerie : seulement des primes et salaires ; difficulté : après le test du porteur ; noms et portraits : avant publication.

## [Retouches météo, version 1.99.27] — 23/12/2026

### Modifié
- Fenêtre Météo de la course : le numéro du tour en cours est écrit au-dessus du trait pointillé du graphique.
- Téléphone : le bouton météo de la barre du bas et la croix de fermeture des fenêtres ont une zone tactile de 44 px (plus faciles à toucher, même apparence).

### À savoir
- Rien ne change dans la simulation.

## [Le passé ne change plus, version 1.99.28] — 23/12/2026

### Corrigé
- Course regardée : un ordre donné au tour N ne change plus les tours déjà affichés. Avant, quand il y avait eu une voiture de sécurité, les stratèges de l'IA des tours passés « connaissaient » votre ordre à l'avance (10 courses sur 48 touchées dans la vérification, 0 après). Une partie sans joueur reste identique (D-364).

### Mesuré
- Mesure longue joueur contre IA, 24 graines × 10 saisons, Haass, Mercédes et Aston Martyn (`docs/rapports/joueur-saisons-long/rapport.md`) : joueur appliqué +22,5 % ± 10,3 de points face à l'IA, mieux sur 20 graines sur 24 ; objectif +10 % atteint pour Haass, en moyenne pour Aston Martyn, non atteint pour Mercédes (+9,3 %). Aucune hausse des dynasties. Réserves : les graines neuves seules donnent +10,9 % ± 13,1 ; Mercédes en déclin renvoie le joueur dans 12 parties sur 24.

## [Audit final, version 1.99.29] — 25/12/2026

### Corrigé
- Course regardée : l'arrivée vue en direct est de nouveau exactement le résultat enregistré, y compris quand deux Grands Prix se suivent (entente pilote-ingénieur et ingénieurs réaffectés par l'IA) et quand une pièce fragile est trouvée aux essais libres.
- Qualifications : envoyer une voiture en piste ne change plus les temps déjà affichés des autres pilotes.
- Course : une consigne d'équipe donnée en direct ne change plus les tours déjà vus.
- Départ du joueur : la réserve pour les casses qu'il avait fixée n'est plus laissée à l'IA.
- Préparation des qualifications : une pièce au défaut caché « fragile » n'est plus signalée en rouge.
- Téléphone tenu droit : les fenêtres « Faire une offre » et rapports de pilotes s'affichent dans le jeu (boutons « Pilote titulaire » et « Pilote de réserve » de nouveau accessibles).
- Textes : « d'Audy », « d'Apex » ; postes en français (« pilote de réserve ») ; 1er / 1re au lieu de « 1e » ; « 21e » au lieu de « 21E » ; virgule décimale dans les écarts de course et de qualifications, la fiche des circuits et le garage ; « 1 point » ; pas de rang des pilotes avant la première course.

### À savoir
- Les tirages des qualifications sont repérés autrement : une partie rejouée avec la même graine n'a plus les mêmes grilles qu'avant. Aucune règle de jeu ne change.
- Constats de l'audit laissés au porteur ou à une mesure : `docs/decisions.md`, Points ouverts.

## [Décisions sur l'audit, version 1.99.30] — 25/12/2026

### Modifié (décisions du porteur, D-366)
- Règle des deux composés : une voiture qui finit sur le sec sans avoir utilisé deux types de pneus secs différents est disqualifiée à l'arrivée (aucun point), en direct comme dans le résultat. Même règle pour tous ; l'IA ne l'enfreint jamais.
- Un pilote ne peut revenir de la retraite qu'une seule fois par carrière.
- Les pilotes de réserve sont payés au salaire d'un réserviste, même s'ils ont été titulaires (le mieux payé passe d'environ 18 M€ à 1,5 M€).

### Vérifié
- Intermédiaires sur piste sèche : la perte de temps est bien appliquée à chaque tour (environ 3 s par tour).

### À savoir
- Format de sauvegarde 68 : les anciennes sauvegardes se chargent (migration).

## [Pneus de pluie sur le sec, version 1.99.31] — 25/12/2026

### Modifié (D-367, porteur : « go pour la pénalité et l'IA corrigée »)
- Intermédiaires sur piste sèche : environ 12 % du tour perdu (11 s sur un tour de 90 s) au lieu de 3,5 %, d'après les vraies courses ; pneus pluie 18 %.
- Radar : il ne prévoit plus de pluie sur une piste sèche ; il se trompe sur le moment et la force de l'averse.
- IA : à un arrêt prévu, elle monte le pneu adapté à la piste (plus d'intermédiaires neufs sur une piste sèche). Les pneus imposés par vos ordres sont respectés.
- Mesure : voitures de l'IA coincées 8 tours ou plus en pneus de pluie sur le sec : 200 → 3 sur 77 courses avec averse.
- Radar des qualifications : plus de fausse alerte de pluie sur une séance sèche (avant, environ une fois sur 9 par pilote, le stratège avançait sa première sortie pour rien).

## [Aides du bilan du testeur, version 1.99.33] — 27/12/2026

### Ajouté (D-368, porteur : aides d'écran retenues)
- Course, fenêtre du stand : avec un aileron abîmé et aucun arrêt prévu, le jeu compare rester en piste jusqu'à l'arrivée et un arrêt exprès.
- Course, voiture de sécurité : la proposition du stratège dit combien de places l'arrêt fait perdre tout de suite, et sur combien de tours son avis compte les places.
- Course : « batterie presque vide » reste dans les faits mais ne ralentit plus la course (agir dessus ne rapporte presque rien).
- Décision en attente « Vous pouvez ajouter X M€ à la voiture cette année » quand le budget de pièces est presque vide alors que le plafond et la trésorerie prévue laissent de la place.
- Conseil de recherche : avant une réforme, vos projets de recherche en cours comparés à ceux des rivaux.

### Corrigé
- Fenêtre du stand : « ressort 1er » au lieu de « ressort 1e ».

## [Recherche des écuries de tête, version 1.99.34] — 27/12/2026

### Modifié (D-368, porteur : « mesurer puis publier » ; remise en cause signalée de D-242)
- Une écurie de tête ne perd plus un emplacement de recherche jusqu'à la fin de saison : elle prépare aussi la voiture suivante et la réforme. Le conseil du directeur technique au joueur suit la même règle.
- Mesure (64 parties × 10 saisons, sans joueur) : séries de 5 titres d'affilée 1 → 4 parties sur 64 (objectif : au plus 16) ; grandes écuries en fin de période 6,9e → 6,5e en moyenne ; la chute des grandes est retardée d'un à deux ans, pas supprimée. Défavorable : un peu moins de champions différents (5,5 → 5,1), petites écuries un peu moins hautes (5,1e → 5,5e).
