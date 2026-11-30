# Fiche — interface téléphone : écrans dédiés pour les écrans clés (D-232, option B)

> Statut : **VALIDÉE** le 30/11 (porteur : « 1 oui, 2 oui, 3 on la supprime ») : ordre accueil, marché, équipe, messages ; liste à gauche et détail à droite ; pas de photo sur téléphone. Demande du 30/11 : « sur PC ça a l'air vraiment top,
> beaucoup moins sur mobile » ; « pour l'instant on fait B, à terme peut-être deux écrans ». Le moteur ne change pas.

## Constat (captures sur un téléphone simulé en paysage, 860 × 360 points, version 1.11)

1. **La hauteur est la ressource rare** : l'en-tête (≈ 50 points) et le bandeau photo de chaque écran (≈ 45 points) prennent plus d'un
   quart de la hauteur ; il reste ≈ 250 points pour le contenu, soit une carte et demie. Tout se lit en faisant défiler.
2. **Des écrans en colonne de cartes** : pensés pour un grand écran (plusieurs cartes côte à côte), ils deviennent sur téléphone une longue
   pile qu'il faut parcourir pour trouver l'action.
3. **Beaucoup de texte d'explication** en tête de carte (marché, équipe, finances) : utile une fois, encombrant ensuite.
4. **Actions éloignées de l'information** : on lit en haut, on agit plus bas (marché : filtres en haut, cibles en dessous, offre encore
   en dessous).
5. **Ce qui va bien** : barre latérale à gauche (bonne place pour le pouce), boutons « Continuer » et « +1 semaine » toujours visibles,
   écrans de course et de qualifications déjà en plein écran.

## Principes proposés pour les écrans « téléphone »

- **Un écran = une hauteur d'écran** : pas de défilement de la page ; seules les listes défilent, dans leur cadre.
- **Liste à gauche, détail à droite** (comme les jeux de gestion sur tablette) : on touche une ligne, le détail et ses actions
  apparaissent à côté, sans changer d'écran.
- **En-tête fin** (≈ 32 points) ; pas de bandeau photo sur téléphone (la photo reste sur PC).
- **Explications repliées** derrière un « ? » ; le texte reste disponible, il ne prend plus de place.
- **Gros boutons d'action au pouce** (au moins 44 points de haut), toujours au même endroit (en bas à droite du détail).
- Mêmes commandes, mêmes règles que sur PC (D-012) : seule la disposition change.

## Écrans concernés, par ordre de priorité (à confirmer)

1. **Accueil** : prochain Grand Prix, décisions en attente, classement, trésorerie en un coup d'œil (une seule hauteur d'écran).
2. **Marché** : liste des candidats (filtrée par poste en onglets) à gauche, fiche et offre à droite.
3. **Équipe** : liste du personnel à gauche, fiche et contrat à droite ; fins de contrat en tête de liste.
4. **Boîte de messages / Actualités** : liste à gauche, message et réponses à droite.
5. **Avant-course, qualifications, course** : déjà en plein écran ; ajustements de taille seulement.
6. Les autres écrans (Technique, Finances, Championnat, Archives, Direction) gardent l'adaptation automatique, avec l'en-tête fin et sans
   bandeau photo.

## Comment le jeu choisit

- Écran « téléphone » si la hauteur disponible est petite (moins d'environ 500 points en paysage), version PC sinon. Pas de réglage à
  faire ; un interrupteur dans les Réglages peut forcer l'une ou l'autre (utile sur tablette).

## Mesures après réalisation

Captures avant / après des mêmes écrans sur trois téléphones simulés ; nombre de gestes pour : faire une offre à un pilote, prolonger un
contrat, lancer la course ; aucun débordement ; tests de parcours existants (`tools/parcours-android.mjs`) adaptés.

## Questions au porteur

1. L'ordre des écrans (accueil, marché, équipe, messages) vous convient-il ? Un écran vous gêne-t-il plus que les autres ?
2. « Liste à gauche, détail à droite » : d'accord avec ce principe ? (Motorsport Manager sur mobile fait proche.)
3. Bandeau photo : on le supprime sur téléphone, ou on le garde en tout petit ?
