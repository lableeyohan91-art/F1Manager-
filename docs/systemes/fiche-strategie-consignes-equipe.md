# Fiche de conception — stratégie d'avant-course et consigne « prioriser un pilote » (D-206, étape 2)

> Statut : **À VALIDER par le porteur.** Aucun code avant validation (CLAUDE.md). Valeurs chiffrées PROVISOIRES (D-120).

## 1. Intention

Donner au joueur deux décisions de manager qu'il n'a pas aujourd'hui :

1. **Choisir la stratégie de chaque pilote avant le départ** (pneus de départ, nombre d'arrêts, tours d'arrêt prévus), au lieu de la
   laisser fixer par l'équipe. Le stratège conseille, le joueur tranche.
2. **Donner une consigne d'équipe** entre ses deux pilotes : *même statut* (par défaut) ou *prioriser* l'un des deux. C'est une vraie
   décision avec un prix : on gagne parfois une place ou des points au championnat, mais le pilote sacrifié le vit mal.

Inspiration : les jeux de gestion du genre (mécaniques seulement : ni apparence, ni noms, ni textes repris).

## 2. Ce qui existe aujourd'hui

- La stratégie de départ est calculée par `meilleureStrategie` (1 à 3 arrêts, deux composés secs obligatoires sur le sec) avec
  l'estimation de l'usure **par l'équipe** (`fEstime`, imparfaite). Le joueur ne peut que la modifier pendant la course (ordres d'arrêt).
- Le briefing du stratège affiche déjà les stratégies à 1 et 2 arrêts et son avis.
- Il n'existe **aucune consigne d'équipe** : deux coéquipiers se battent comme deux adversaires.

## 3. Partie A — stratégie d'avant-course

### Règles

- Nouvelle commande commune **`course.strategie`** `{ ecurie, grandPrix, pilote, composes[], relais[] }`, ouverte jusqu'au départ.
  Sans choix : la stratégie de l'équipe (aujourd'hui), donc rien ne change pour qui ne joue pas.
- Validation (mêmes règles pour le joueur et l'IA) : 1 à 4 relais (0 à 3 arrêts) ; somme des relais = nombre de tours ; chaque relais
  d'au moins 4 tours ; sur le sec, au moins deux composés secs différents ; sous la pluie au départ, pneus de départ intermédiaires ou
  pluie autorisés (aujourd'hui imposés).
- L'écran d'avant-course propose 3 cartes préremplies par le stratège (1 arrêt, 2 arrêts, sa recommandation) avec **son** coût estimé et
  la fiabilité de son estimation (déjà calculés pour le briefing), plus un éditeur libre (composé et longueur de chaque relais).
- En course, rien ne change : le plan choisi est suivi ; les ordres du joueur, la réaction à la météo et (en mode automatique) le
  stratège peuvent le modifier comme aujourd'hui.
- L'IA utilise la même commande avec le choix de son stratège : aucun avantage, aucune différence de règle.

### Ce que ça change pour l'équilibrage

Rien pour l'IA. Pour le joueur : une stratégie choisie à la main peut être meilleure (il connaît le circuit, la météo du mois) ou bien
pire (relais trop long, falaise). Le coût réel est dans le moteur, pas dans un bonus. Mesure prévue : profils « suit le stratège », «
toujours 1 arrêt », « toujours 2 arrêts », « stratégie absurde », comparés au mode automatique sur les mêmes courses.

## 4. Partie B — consigne d'équipe « prioriser un pilote »

### Règles proposées

Nouvelle commande commune **`course.consigneEquipe`** `{ ecurie, grandPrix, priorite: pilote | null }`, avant et pendant la course
(appliquée au tour suivant, comme les autres ordres). `null` = même statut (par défaut).

Quand un pilote est prioritaire, son coéquipier :

1. **ne l'attaque pas** : s'il est juste derrière lui, il ne tente pas de dépassement (il reste à l'écart minimal) ;
2. **le laisse passer** s'il est juste devant lui (à moins de 1 s) et plus lent sur le tour : échange de places, qui coûte au pilote qui
   s'efface une petite perte de temps (`perteCederS`, proposé 0,4 s) ;
3. **lui laisse le premier arrêt** si les deux s'arrêtent au même tour : il attend au stand que l'arrêt du prioritaire soit fini
   (D-211 : pour toutes les écuries, le second pilote d'un double arrêt attend l'immobilisation du premier, + 1,5 s ; la consigne décide
   qui passe en premier ; avant D-211 : décalage d'un tour).

### Le prix humain (systèmes existants : mémoire, relations, traits)

- Chaque fois que le pilote sacrifié cède une place, il garde un **souvenir** « consigne d'équipe défavorable », qui pèse sur sa relation
  avec le directeur d'écurie (le joueur), plus fort si son **besoin de reconnaissance** et son **ambition** sont élevés, plus faible si
  sa **loyauté** et son **professionnalisme** le sont.
- **Désobéissance possible** : à chaque situation où il devrait céder, le pilote peut refuser, avec une probabilité qui monte avec
  l'ambition, le tempérament et l'enjeu (place sur le podium, victoire), et baisse avec la loyauté, le professionnalisme et une relation
  déjà bonne. Une désobéissance est un **événement** (avec ses causes) que la presse (phase 11) peut reprendre.
- Ces effets restent dans les bornes de la mémoire (`docs/systemes/memoire.md`).

### L'IA

Les autres écuries utilisent la même commande, décidée par leur directeur selon des règles lisibles : à partir de la mi-saison, priorité
au pilote le mieux placé au championnat si l'écart entre les coéquipiers dépasse un seuil (proposé 25 points) et s'il peut encore viser
un titre ou une place importante ; sinon même statut. La personnalité du directeur module (un directeur « équitable » attend plus tard).

### Attributs lus (règle : aucun attribut sans formule qui le lit)

ambition, tempérament, besoin de reconnaissance (désobéissance, souvenir) ; loyauté, professionnalisme (obéissance, souvenir) ;
relation pilote ↔ directeur (obéissance). Tous existent déjà.

### Coefficients nouveaux (dans `src/engine/balance/`)

`perteCederS` (s), `ecartCederS` (s), probabilité de base de désobéir et poids des traits, intensité du souvenir, seuil de points de
l'IA. Tous PROVISOIRES, mesurés avant/après.

## 5. Format de sauvegarde, tests, mesures

- Nouveaux champs : stratégie choisie par pilote et consigne d'équipe dans `GrandPrix.direct` (déjà sauvegardé) ; consigne de l'IA
  calculée, non stockée. Si un champ s'ajoute au format : numéro de version, migration et test.
- Tests : validation des stratégies ; plan respecté au départ ; coéquipier qui ne dépasse pas / cède / s'arrête un tour après ; souvenir
  créé ; désobéissance déterministe à graine égale ; l'IA passe par la même validation.
- Mesures (D-076, mêmes graines) : courses et saisons avant/après ; points des écuries qui priorisent ; désobéissances par saison ;
  effet sur les relations ; temps de calcul.

## 6. Questions au porteur

1. Consigne d'équipe : les trois effets (ne pas attaquer, céder, premier arrêt) te vont-ils, ou seulement « ne pas attaquer » et
   « céder » ?
2. **Désobéissance** : on la garde (plus vivant, mais le joueur perd parfois le contrôle) ? Je la recommande, rare et expliquée.
3. Stratégie d'avant-course : éditeur libre (composé et tours de chaque relais) **et** cartes du stratège, ou seulement les cartes ?
4. Faut-il une **allocation de trains de pneus** limitée par week-end (comme en vrai) ? Je recommande de **ne pas** le faire maintenant :
   le moteur n'a pas de trains comptés, ce serait un chantier à part.
