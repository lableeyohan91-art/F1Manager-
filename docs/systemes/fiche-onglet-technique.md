# Fiche — refonte de l'onglet Technique (interface seulement)

> Statut : **VALIDÉE** le 30/11 (porteur : « oui » aux 4 questions ; « on a déjà tout, maintenant il faut le mettre en œuvre sur ce modèle ») et mise en œuvre (v1.17). Demande du 30/11 : « honnêtement, je ne comprends rien
> à notre onglet Technique » ; captures de F1 Manager envoyées comme référence de **clarté** (on s'inspire de l'organisation, pas de
> l'apparence ni des termes) ; « j'aime bien notre dessin de la voiture, mais si tu penses que c'est mieux autrement, je veux bien ».
> **Les règles du jeu ne changent pas** : mêmes commandes, mêmes calculs ; seule la présentation change (et quelques lectures du moteur
> pour afficher ce qu'il calcule déjà).

## Constat : pourquoi on ne comprend rien

1. **Tout est sur une seule page** : dessin de la voiture, équipes techniques, soufflerie, circuits, architecture du futur règlement,
   projets de conception, file d'attente, livrée, installations, savoir technique, programmes de recherche, équipe des stands. Une
   dizaine de cartes empilées, sans ordre de lecture.
2. **Des notes abstraites** : « Niveau 76, version 1 » par pièce ; on ne sait pas ce que la pièce fait (vitesse de pointe ? virages
   lents ?) ni si 76 est bon.
3. **On ne voit pas l'effet d'un choix avant de le faire** : « concept −0,5 », « essais renforcés », « part des moyens 20 % » sont des
   réglages sans conséquence visible (sauf une phrase de l'avis du responsable).
4. **Mots de spécialiste** : concept ±1, horizon, emplacement, domaine, barème, remise en route.

## Ce qu'on retient de la référence

- Un parcours en étapes courtes : choisir la pièce → régler → **voir l'effet** → confirmer (avec le coût).
- Trois zones fixes : **ce que je règle** (gauche), **l'explication** de ce que je touche (centre), **l'effet sur la voiture** (droite).
- Les qualités de la voiture en **rang sur la grille** (« vitesse de pointe : 15e ») plutôt qu'en valeurs brutes.
- **Ce qui compte au prochain circuit** mis en avant (recommandé / crucial).
- **Une seule liste des projets en cours** avec barre d'avancement, délai, ingénieurs, bouton pour annuler.

## Nouvelle organisation : 4 sous-onglets

### 1. Voiture (entrée)
- **Le dessin de la voiture est gardé** (porteur) et devient **cliquable** : toucher une pièce ouvre sa page (sous-onglet 3).
- À côté du dessin : les **qualités de la voiture en rang sur la grille**, avec une barre : vitesse de pointe, virages lents, moyens,
  rapides, pneus, fiabilité (liste exacte selon ce que le moteur calcule déjà, voir § Lectures). Les qualités qui comptent au **prochain
  Grand Prix** sont marquées (★ important, ★★ crucial).
- Sur chaque pièce du dessin, un mot plutôt qu'un chiffre : « en avance / dans la moyenne / en retard sur la grille », et un point si un
  projet est en cours.
- En bas : « Votre voiture, circuit par circuit » (points forts / faibles), déjà calculé.

### 2. Projets en cours
- **Une seule liste** : conception, fabrication, recherche, file d'attente. Pour chaque ligne : pièce ou domaine, type, barre
  d'avancement, jours restants, rythme, bouton « prioritaire », croix pour abandonner (avec confirmation : « coût non remboursé »).
- En tête : ingénieurs aéro et conception (occupés / total, fatigue en mot : fraîche, fatiguée, épuisée), heures de soufflerie et
  simulations restantes, budget de pièces restant cette année.
- Un bouton **« + Nouveau projet »**.

### 3. Nouveau projet (en étapes, comme un assistant)
1. **Choisir la pièce** : la liste des 6 pièces (châssis, aileron avant, aileron arrière, pontons, fond plat, suspensions), chacune avec
   une phrase d'explication et ce qu'elle influence ; un signal « conseillé » sur la pièce où il y a le plus à gagner (l'avis du
   responsable, déjà calculé).
2. **Choisir l'orientation** (aujourd'hui « concept −1 à +1 ») : un curseur entre les deux choix en mots (« faible traînée ←→ fort
   appui »), avec la position conseillée marquée.
3. **Choisir les essais et le rythme** : essais normaux ou renforcés (coût et sûreté expliqués), rythme.
4. **Récapitulatif avant de confirmer** : délai de conception et de fabrication, coût total, argent et budget de pièces restants après,
   et **l'effet prévu** sur les qualités en rang (« virages lents 9e → 7e », « vitesse de pointe 15e → 16e ») et en temps au tour sur
   les prochains circuits. Boutons « Lancer » ou « Mettre en file d'attente ».

### 4. Recherche et avenir
- Programmes de recherche présentés en **cartes** (3 emplacements) : domaine en mots, pour quand (voiture actuelle / saison suivante /
  futur règlement), part des moyens avec ce qu'elle enlève au développement de la voiture actuelle.
- Part de la soufflerie réservée à l'avenir.
- Architecture du prochain règlement (déjà présente).
- Savoir technique : rang par domaine.

### Ce qui sort de l'onglet Technique
- **Livrée de la voiture** → Réglages (ou Direction) : rien à voir avec la performance.
- **Équipe des stands** → Équipe.
- **Installations et effectifs** → Finances (c'est un investissement) ou restent ici dans « Projets » : **à trancher par le porteur**.

## Sur téléphone (D-232)
Même principe que les autres écrans : liste à gauche (pièces, projets), détail à droite ; l'assistant « Nouveau projet » en pages
successives, bouton « Suivant » toujours au même endroit.

## Lectures du moteur (sans changer les règles)
- Déjà disponibles : pièces montées et efficacité, projets, file, avis du responsable (concept conseillé, gain par tour), rang de la
  voiture par circuit, savoir technique par domaine, soufflerie, fatigue des pôles.
- À ajouter **en lecture seule** : (a) rang de la voiture sur la grille **par qualité** (à partir des profils de voiture de la phase 12) ;
  (b) qualités importantes au prochain circuit (à partir des exigences des circuits) ; (c) **effet prévu** d'un projet sur ces rangs
  (même estimation que l'avis du responsable, sans hasard nouveau, l'écurie voyant son estimation et non la vérité). Aucune règle ne
  change, aucun attribut nouveau.

## Questions au porteur
1. D'accord avec les 4 sous-onglets (Voiture, Projets en cours, Nouveau projet, Recherche et avenir) ?
2. Le dessin cliquable à l'entrée, avec les rangs à côté : ça vous va ?
3. Installations et effectifs : dans Finances, ou ici dans « Projets en cours » ?
4. Livrée dans Réglages, équipe des stands dans Équipe : d'accord ?
