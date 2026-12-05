# Audit complet du code — nuit du 04/12/2026

Demande du porteur (04/12, au coucher) : « refais un audit de tout, vois si notre code est bon, les points forts et faibles qu'on a ».

## Méthode

L'audit a été fait par deux relectures indépendantes, en lecture seule. La première porte sur le moteur, la seconde sur l'interface, l'outillage et la documentation. Chaque constat important a ensuite été **revérifié dans le code** par Claude Code avant d'être repris ici. Les chiffres viennent de comptages faits sur le dépôt (grep, wc), pas d'impressions.

**Verdict court :** les fondations sont saines. Le moteur est pur, déterministe et bien typé, et les sauvegardes sont solides. Le joueur et l'IA passent par les mêmes commandes. Les faiblesses tiennent surtout à l'accumulation : le projet a grandi vite (269 décisions, 86 fichiers de test, des fichiers de plus de 1 000 lignes), et l'ordre n'a pas suivi partout. Aucune faiblesse ne met la partie du joueur en danger. Deux d'entre elles faussent ou cachent de l'information, et sont à traiter en priorité : la mémoire des décisions mal rangée, et la règle « pas de nombre magique » qui n'est contrôlée que sur 2 fichiers.

## Points forts (vérifiés)

| Domaine | Constat | Preuve |
|---|---|---|
| Moteur pur | Aucun `Math.random`, `Date.now`, `new Date(`, `window` ni `document` dans `src/engine`, et aucun import de l'interface. Un script le vérifie à chaque contrôle. | `tools/verifier-purete.mjs` |
| Typage | Le projet compile en mode strict, avec l'accès aux index vérifié, sans erreur, sans `any` et sans `@ts-ignore` dans le moteur. | `npx tsc --noEmit` |
| Hasard | Générateur à graine, un flux par usage. Les tirages « locaux » sans état (119 clés) font qu'un tirage ajouté ne décale jamais les autres. | `core/hasard.ts`, `core/moteur.ts` |
| Joueur = IA | 62 commandes validées par les mêmes règles ; l'IA passe par `commanderIA` (36 appels). | `core/commandes.ts` |
| Déterminisme testé | Rejouer une partie, deux mondes de même graine, sauvegarde puis reprise : tout est couvert par des tests. | `noyau`, `determinisme-course`, `saison` |
| Sauvegardes (navigateur) | Compression ; copie de secours écrite dans la même opération, seulement si l'ancienne est lisible ; repli automatique ; espace plein détecté ; 3 emplacements. | `src/platform/navigateur/stockage.ts` |
| Erreurs affichées | Les échecs de sauvegarde et de chargement sont attrapés et expliqués au joueur. | `Jeu.tsx`, `Gestion.tsx` |
| Dépendances | Une seule livrée au joueur (Preact), toutes justifiées dans `decisions.md`. | `package.json` |
| Versions | Numéro affiché = tableau des versions = CHANGELOG. | `version.ts`, `docs/versions.md` |
| Volumes | Souvenirs bornés, taille de sauvegarde surveillée par un test (moins de 5,8 Mo après 10 saisons). | `saison.test.ts` |

## Points faibles, par gravité

### Graves (à traiter en premier)

1. **La mémoire des décisions est mal rangée** (`docs/decisions.md`).
   - Les 137 décisions D-133 à D-267 sont placées **après** la section « Dépendances logicielles », hors du tableau : sur GitHub, elles s'affichent comme du texte brut.
   - Il n'y a pas de colonne « statut », alors que CLAUDE.md l'exige.
   - Environ 21 décisions classées « validées » contiennent des sous-points « À DISCUTER » (par ex. D-264, D-266), alors que la section « à discuter » n'en liste que 3. **Les vraies questions ouvertes sont donc cachées.**
   - Conséquence : le risque de rouvrir une décision sans le savoir, ou d'en oublier une.
   - *Remède :* remettre les décisions dans un tableau avec la colonne statut, et sortir les points ouverts dans une liste à part. Coût : 2 à 3 h, sans toucher au jeu.

2. **La règle « pas de nombre magique » n'est contrôlée que sur 2 fichiers** (`tests/sans-nombres-magiques.test.ts`).
   - Le même comptage sur tout le moteur trouve environ 1 460 nombres en dur. Beaucoup sont légitimes : numéros de migration, 52 semaines, 12 mois.
   - Mais il reste de vrais coefficients hors de la balance : `humain/decision.ts`, `humain/interactions.ts`, `carriere/index.ts`, `saison/index.ts`.
   - Une copie en dur de deux coefficients du marché a été trouvée. **Elle est corrigée cette nuit**, avec des valeurs identiques, donc aucun effet sur le jeu.
   - *Remède :* étendre le test à tout le moteur avec une liste d'exceptions par fichier, puis ranger les fichiers un par un. Coût : 2 à 4 jours, étalés.

### Importants

3. **Deux modèles de course coexistent.** L'ancien modèle « au total » tourne encore avant chaque course et décide seul de la panne sèche, avant le départ. La course tour par tour suit pourtant le carburant.
   - Depuis cette nuit, la panne sèche ne peut plus arriver (D-267 : « pas de panne », seuil relevé). Le défaut ne se voit donc plus.
   - Mais le code reste en double et l'explication du résultat mélange les deux modèles.
   - *Remède (décision du porteur) :* retirer l'ancien modèle du chemin normal. Coût : 1 à 2 jours, plus un court rapport d'équilibrage.
4. **Le recalcul de la course en direct grandit avec le carré du nombre de tours.**
   - À chaque affichage, l'écran de course rejoue toute la course depuis le départ, sans mémorisation (`CourseDirect.tsx`). Cela fait des milliers de tours simulés pour une course de 57 tours.
   - Sur un téléphone d'entrée de gamme, en vitesse maximale et en fin de course, c'est **le premier risque de saccades**.
   - *Remède :* mémoriser l'aperçu par tour (1 h). À terme, faire avancer la course d'un tour à partir de l'état précédent (½ à 1 jour).
   - **Fait le 05/12 (version 1.47), et mesuré** : le risque était **surestimé**. Avec un processeur ralenti 6 fois, la lecture à
     vitesse maximale ne change pas (23 tours en 6,5 s contre 6,6 s) : elle était déjà limitée par la durée minimale d'un tour à
     l'écran. Le gain réel porte sur les gestes du joueur : ouvrir un panneau au tour 23 prend 34 à 66 ms au lieu de 95 à 175 ms, et
     ce temps ne grandit plus au fil de la course. Faire avancer la course d'un tour à partir de l'état précédent n'est donc pas utile
     pour l'instant.
5. **Le typage des tables du monde est fictif.**
   - Le monde range ses entités dans des tables génériques : environ 710 conversions forcées (`as unknown as`) dans le moteur, et 85 dans l'interface.
   - Le compilateur ne protège donc pas les accès aux entités.
   - *Remède :* des accesseurs typés par table. Coût : 2 à 3 jours, travail mécanique.
6. **Fonctions et fichiers géants.**
   - `deroulerGrandPrix` fait 284 lignes : météo, essais, qualifications, course, événements.
   - `course-piste.ts` fait près de 1 170 lignes, et `marche/index.ts` ainsi que `conception.ts` plus de 1 000 chacun.
   - Côté interface : `Equipe.tsx`, `CourseDirect.tsx` et `Jeu.tsx` font chacun 650 à 750 lignes très longues.
   - Il y a aussi 65 interrupteurs de laboratoire dans le code de production.
   - *Remède :* découper progressivement, à l'occasion des chantiers. Pas de grand nettoyage d'un coup.
7. **La suite de tests est lente (environ 20 min).** 73 fichiers sur 86 reconstruisent la grille et simulent des saisons entières (environ 160 saisons en tout).
   - *Remède :* une suite rapide (quelques minutes) pour chaque modification, et la suite longue la nuit. Coût : 1 jour.
8. **Tests de migration de sauvegarde.** Le format est en version 54, avec 53 étapes de migration. Une seule vraie ancienne sauvegarde sert de test (version 1) ; les autres étapes sont testées sur des sauvegardes actuelles « vieillies ». Environ 7 étapes ne sont pas testées.
   - *Remède :* garder une vraie sauvegarde par grande version. Coût : ½ journée.
9. **Interface quasi sans tests et sans filet.**
   - Seuls 2 fichiers de test sur 86 touchent l'interface.
   - Il n'y a pas d'écran de secours en cas d'erreur d'affichage : une erreur donne un écran blanc.
   - La mise en ligne n'attend pas les tests.
   - *Remède :* un écran « une erreur est survenue, recharger la dernière sauvegarde » (1 h). **Écran de secours fait le 05/12 (version 1.48).** La question « bloquer la mise en ligne si les contrôles rapides échouent » est **à décider par le porteur**.
10. **L'outil de diagnostic est livré aux joueurs.**
    - On l'ouvre par l'adresse `#diagnostic`. Il montre les caractéristiques cachées et modifie l'état sans passer par une commande.
    - *Remède :* le retirer de la version publiée, ou le charger seulement en développement (1 h). **Fait le 05/12 (version 1.49, D-271).**

### Mineurs

- **Bugs d'interface corrigés cette nuit :**
  - une liste des courses « déjà décidées » passait d'une partie à l'autre dans la même session : une course pouvait ne plus être proposée en direct après un chargement ;
  - l'ordre des calculs mémorisés dans le panneau des consignes de course n'était pas toujours le même (règle de Preact).
- **Libellés différents pour la même consigne selon l'écran.** Exemple : « Dépense », « Déploiement » et « Recharge douce » pour des réglages équivalents. L'écran de préparation montre encore 5 modes de batterie alors que D-262 en garde 3. *Remède :* un seul fichier de libellés (2 h).
- **Mobile :**
  - 25 tailles de texte très petites (jusqu'à environ 9 px) dans la mise en page paysage ;
  - 42 zones cliquables qui ne sont pas des boutons ;
  - des aides placées seulement dans une infobulle au survol, qui n'existe pas au toucher.
- **Service worker :** l'ancien cache n'est jamais vidé (il prend sur l'espace des sauvegardes), et rien n'annonce une nouvelle version.
- **Outillage :**
  - 101 fichiers dans `tools/`, dont des rapports datés et des campagnes closes ;
  - la bibliothèque Word (`docx`) est utilisée par 4 scripts sans être déclarée ;
  - `tools/` n'est pas vérifié par le compilateur.
- **Divers :**
  - l'aperçu d'un Grand Prix écrit la météo dans le monde (valeurs identiques à chaque fois, donc sans effet aujourd'hui) ;
  - deux clés de hasard identiques dans le marché ;
  - environ 16 fonctions exportées jamais utilisées ;
  - commentaires périmés (« futur moteur de course », « somme = 1 » pour des poids dont la somme vaut 0,82, renormalisés ensuite).
- **Aide au joueur :** pas d'écran « premiers pas ». Pour un jeu aussi dense, la prise en main repose entièrement sur les messages.

## Équilibrage (état)

- 68 lignes de la balance sont marquées PROVISOIRE (25 dans la course). C'est conforme à D-120 : grandes campagnes après les phases 12 et 13.
- **Défaut connu, non corrigé (en attente de ta réponse) :** sous forte pluie, le muret de l'IA change de pneus à courte vue. Il ne compare pas le coût de l'arrêt à la durée des conditions, d'où des arrêts en trop (intermédiaires → pluie → intermédiaires). Un joueur qui anticipe y gagne beaucoup. La question posée hier soir reste ouverte : **faut-il le corriger ?**

## Priorités proposées (à valider)

| Ordre | Chantier | Coût | Risque pour le jeu |
|---|---|---|---|
| 1 | Ranger `decisions.md` (tableau, statuts, liste des points ouverts) | 2–3 h | aucun |
| 2 | Mémoriser l'aperçu de course (saccades sur téléphone) | 1 h | faible |
| 3 | Écran de secours en cas d'erreur + retirer le diagnostic de la version publiée | 2 h | faible |
| 4 | Suite de tests rapide / suite longue la nuit | 1 jour | aucun |
| 5 | Étendre le contrôle des nombres magiques, fichier par fichier | 2–4 jours étalés | faible |
| 6 | Retirer l'ancien modèle de course (décision du porteur) | 1–2 jours | moyen (rapport d'équilibrage) |
| 7 | Libellés uniques, glossaire de la course, mobile | ½ à 1 jour | aucun |
| 8 | Accesseurs typés, découpage des gros fichiers | au fil des chantiers | faible |

Rien de tout cela n'est lancé sans ton accord, sauf les petits bugs déjà corrigés cette nuit (listés ci-dessus).
