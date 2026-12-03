# Fiche — Course jouée ou simulée, muret de l'IA qui s'adapte au classement (D-262)

Statut : **VALIDÉE le 03/12/2026** (D-262), réponses du porteur en fin de fiche.

Origine : porteur, 03/12 : « ce n'est pas juste sur la batterie que je veux que le joueur soit meilleur ; on va changer d'approche ».
Constat (D-260) : à force de rendre le pilotage automatique bon, une décision du joueur ne pouvait au mieux que l'égaler. Nouvelle approche :
le joueur qui **joue** décide de tout ; celui qui **simule** obtient un résultat honnête, sans optimisation.

**Remise en cause signalée** : D-244 (un bouton « week-end de course », simuler ou jouer sur les pages de préparation), D-234 (assistance
aux duels active par défaut) et D-260 étape 1 (le muret automatique gère les champs non fixés par le joueur) changent pour l'écurie du joueur.

## 1. Ce qui est gardé (porteur : « ça va nous servir à équilibrer l'IA, il faut que tu les gardes en stock »)

Tout le pilotage automatique construit depuis la phase 13 (stratège, réaction du muret selon la compétence, assistance aux duels, plans
A–D adaptables, consignes) **reste dans le moteur** : c'est le cerveau des écuries de l'IA, et la base de futurs niveaux de difficulté
(facile, moyen, difficile : à voir plus tard). Rien n'est supprimé.

## 2. Deux boutons : « Simuler » ou « Jouer » (course, puis qualifications)

### Simuler
- L'écurie du joueur suit un **plan simple fixé au départ, sans réaction** : plan d'arrêts standard de l'ingénieur, allure et batterie
  normales, pas d'undercut, pas d'arrêt opportuniste sous voiture de sécurité, pas de pari météo.
- Résultat attendu : la plupart du temps dans la moyenne de ce que vaut la voiture ; souvent un peu moins bien (occasion ratée) ; rarement
  mieux (chance). **Aucun résultat écrit d'avance** (porteur : « pour le script, on n'est pas d'accord… comme ce que tu as fait »).

### Jouer
- La **stratégie préparée** sur la page de préparation de la course (ex. départ en durs, médiums au 35e tour) s'exécute d'elle-même : si le
  joueur ne touche à rien, ce plan se déroule (les arrêts prévus ont lieu). Le joueur le modifie quand il veut.
- Plus aucune décision automatique pour l'écurie du joueur : pas d'assistance aux duels, pas de réaction du muret. Le joueur règle lui-même
  allure, batterie, arrêts, pneus.
- **Batterie** : 3 modes lisibles, **dépense**, **normal**, **récupération légère** (au lieu de 4 aujourd'hui ; les 4 restent pour l'IA
  si utile). À confirmer : le mode « récupération » forte disparaît pour le joueur.
- **Vitesses** : ×1, ×2, ×4, ×8, ×16, ×32, ×64 (existent déjà, ainsi que ×128 et « Max » : à garder ou retirer, au choix du porteur).
- **Retour automatique en ×1** (pas de pause) dès qu'il se passe quelque chose : voiture de sécurité, **voiture de sécurité virtuelle**,
  drapeau rouge, début ou fin de pluie, pneus presque usés, duel (un pilote rattrape ou se fait rattraper), accident ou panne, pilote qui
  signale un problème. En ×1, la course va à vitesse réelle : le directeur sportif décide.
- **Ingénieur 1 / ingénieur 2** (un par pilote) : des **informations, pas des ordres**, par ex. « si on rentre maintenant, on ressort 12e,
  derrière X » ; « environ 8 tours de vie à ces pneus » ; « l'undercut ferait gagner ≈ 1,5 s si l'arrêt est propre ». Jamais « vous
  devriez ». Ces estimations viennent du personnel : leur précision dépend de sa compétence (jamais la vérité exacte).

## 3. Muret de l'IA : un style qui s'adapte au classement

Porteur : « pas une écurie agressive pendant 100 ans ; dynamique selon les enjeux » ; « je ne veux pas que ça creuse l'écart ».
La compétence du directeur sportif ne décide plus tout (exemple du porteur : de très grands dirigeants, des stratégies ratées des années).

**Goût du risque de chaque écurie, recalculé avant chaque course**, à partir de ce qu'elle peut gagner ou perdre :
- **À gagner** : la place au-dessus (championnat constructeurs : les primes ; et le titre pilotes pour les écuries de tête) est-elle
  rattrapable avec les points qui restent ? Plus elle est proche et plus la saison avance, plus l'écurie attaque.
- **À perdre** : la place en dessous menace-t-elle ? Si oui, l'écurie protège (prudente).
- Exemples :
  - 1re avec 20 points d'avance : **prudente** (rien à gagner à risquer) ;
  - 2e à 10 points du 1er avant la dernière course, le 3e à 100 points : **très agressive** (rien à perdre) ;
  - 10e sans point, le 9e à portée : **agressive** ; puis, une fois des points marqués et une 9e place à défendre : **plus prudente** ;
  - deux écuries qui se battent pour la 9e place : la 10e attaque, la 9e défend.
- **Un léger penchant personnel** du directeur sportif (trait de personnalité existant) décale un peu ce goût du risque, sans le fixer.
- **La pression fait rater les gros** : une écurie qui joue le titre, attendue par son propriétaire et la presse, commet un peu plus
  d'erreurs de muret (réaction tardive, mauvais choix de pneus), quelle que soit la compétence (s'appuie sur la pression et l'usure du
  succès existantes).
- **La compétence compte encore** (sinon embaucher un bon directeur sportif ne servirait à rien), mais moins qu'aujourd'hui.

**Ce que veut dire « agressif »** : pari de pneus (pluie tôt, un arrêt de moins que les autres, pas d'arrêt sous voiture de sécurité),
batterie dépensée tôt, undercut tenté plus souvent. **Le risque doit coûter en moyenne** : un muret agressif fait un peu moins bien en
moyenne, mais avec beaucoup plus d'écart (parfois un podium surprise). Sinon tout le monde serait agressif. C'est ce qui permet aux petites
écuries de faire des coups sans creuser l'écart (aucun bonus : même règle pour toutes les écuries).

## 4. Qualifications

Même logique (porteur : « on part sur la même logique, à développer plus tard ») : « Simuler » = Q1, Q2, Q3 entièrement simulées avec un
plan simple ; « Jouer » = le joueur décide de tout (sorties, pneus, tours), avec retour en ×1. Détail dans une fiche suivante.

## 5. Mesures de contrôle (rapport court, D-120)

- Simulation contre jeu : un « joueur attentif » automatique (banc existant) doit faire nettement mieux que la simulation ; un joueur qui
  laisse dérouler sa stratégie préparée fait environ comme la simulation.
- Joueur simulé contre IA, mêmes voitures : écart mesuré et publié.
- Muret dynamique : titres ouverts avant la dernière course, victoires inattendues, podiums des petites écuries, écart entre écuries, tous
  les indicateurs d'équilibre sur 10 graines × 10 saisons, avant/après.

## 6. Questions au porteur

1. Batterie à **3 modes** pour le joueur (dépense, normal, récupération légère) : d'accord ?
2. Vitesses **×128 et « Max »** (déjà présentes) : on les garde ou on s'arrête à ×64 ?
3. Muret de l'IA : d'accord avec le principe « **à gagner / à perdre** » ci-dessus, et avec le fait que **l'agressivité coûte un peu en
   moyenne** ?
4. Ordre : **course d'abord** (boutons, ×1, ingénieurs), **puis le muret de l'IA**, puis les qualifications ?

### Réponses du porteur (03/12)

1. Batterie à 3 modes pour le joueur : **oui**.
2. ×128 et « Max » : **on les garde**.
3. Muret « à gagner / à perdre » : **oui, mais à tester d'abord**. Si l'agressif n'est que punitif, passer à **4 niveaux** : prudent,
   normal, **opportuniste** (tente de saisir les occasions : voiture de sécurité, undercut, pluie), agressif.
4. Ordre : **oui** (course, puis muret de l'IA, puis qualifications).
