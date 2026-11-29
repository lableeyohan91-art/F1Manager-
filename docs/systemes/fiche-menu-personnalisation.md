# Fiche de conception — écran titre, nouvelle partie, nom de l'écurie, livrée de la voiture, 3 sauvegardes (D-214)

> Statut : **VALIDÉE** par le porteur le 29/11 (oui aux 3 questions du § 8). Choix déjà faits par le porteur le 29/11 : renommer l'écurie du
> départ choisi (pas d'écurie nouvelle) ; 3 emplacements de sauvegarde ; personnalisation « un peu plus » que le minimum.
> Complète D-185 (« renommer son écurie (nom, couleurs) : à faire, affichage seulement »).

## 1. Intention

Arriver dans le jeu comme dans un jeu de gestion sportive du commerce : un écran titre simple (Nouvelle partie, Charger une partie), une
création de partie courte (qui je suis, quelle écurie, son nom, sa voiture), puis le jeu. La voiture personnalisée se retrouve ensuite
partout (piste 2D, classements, écrans de course) : c'est « mon » écurie.

## 2. Écran titre

- **Continuer** (si une partie existe) : reprend la dernière partie jouée.
- **Nouvelle partie**.
- **Charger une partie** : les 3 emplacements (voir § 6).
- En petit : Réglages, Diagnostic (outil de développement), mesure des performances. La **graine du monde** passe dans « Options
  avancées » (repliées) : le joueur n'a pas à la voir.
- Illustration de fond : sobre au départ (dégradé aux couleurs du jeu). Une illustration fixe pourra être ajoutée plus tard (générée par
  le porteur avec un outil d'images, droits d'usage vérifiés) ; elle n'est pas nécessaire.

## 3. Nouvelle partie : 4 étapes

1. **Votre manager** : prénom, nom (existant).
2. **Votre départ** : fond de grille ou milieu de grille (D-185, données `departs.csv`, inchangé).
3. **Votre écurie** : nom complet (prérempli avec le nom actuel, 3 à 30 caractères) et nom court (2 à 12 caractères, proposé
   automatiquement, modifiable). Refusé : un nom déjà porté par une autre écurie du monde. Le nom saisi par le joueur reste dans sa
   sauvegarde (jamais publié) : aucun filtre de noms réels.
4. **Votre voiture** : livrée (§ 4), aperçu en direct.

Puis récapitulatif → « Commencer » → choix de l'emplacement de sauvegarde (un libre par défaut ; un occupé seulement après confirmation).

## 4. Livrée (dessin vectoriel, pas d'image générée)

La monoplace est **dessinée en code** (vectoriel, SVG), découpée en zones coloriables : l'aperçu change instantanément, c'est léger et
net sur téléphone. Un générateur d'images ne convient pas : chaque image est figée, il en faudrait une par combinaison de couleurs.

Choix proposés :

| Élément | Choix |
|---|---|
| Couleur principale | palette de 16 couleurs + sélecteur libre |
| Couleur secondaire | idem |
| Couleur des ailerons | idem (par défaut : secondaire) |
| Motif | aucun, bande centrale, bandes latérales, chevron, deux tons (avant/arrière) |
| Numéros des deux voitures | 2 à 99, différents |
| Casque des pilotes | couleur principale du casque (les deux pilotes) |
| Vue | côté ou dessus (simple bascule d'affichage) |

- Avertissement doux si principale et secondaire sont trop proches (motif invisible).
- Aucune reproduction d'une livrée réelle n'est proposée ; les couleurs sont libres.
- **Écuries de l'IA** : chacune reçoit une couleur principale et une secondaire inventées, rangées dans un fichier de données
  (`data/grille-2026/couleurs.csv`), jamais dans le code ; sans ce fichier, palette neutre actuelle.
- Modifiable plus tard dans le jeu (écran Voiture), par la même commande.

## 5. Moteur et règles

- Nouvelle commande commune `ecurie.personnaliser` (nom, nom court, livrée) : réservée au team principal de l'écurie ; même validation
  partout ; produit un événement (`ecurie.renommee` si le nom change, avec l'ancien nom en cause) pour la chronique (« X, ex-Y »).
- Nouveau champ facultatif `Ecurie.livree`.
- **Exception assumée à la règle « un attribut non lu par une formule n'existe pas »** : la livrée, comme le nom, est une donnée
  d'**affichage** ; aucune formule du moteur ne la lit, et aucune ne doit la lire (pas d'effet sur les performances ni sur les sponsors).
  À confirmer par le porteur.
- Rien de non déterministe dans le moteur (la date réelle des sauvegardes est gérée par l'interface, pas par le moteur).

## 6. Sauvegardes : 3 emplacements

- Chaque emplacement affiche : manager, écurie (nom et pastille de couleur), saison et semaine, date réelle de la sauvegarde.
- Actions : charger, supprimer (avec confirmation). Sauvegarde automatique dans l'emplacement de la partie en cours (comme aujourd'hui).
- **Reprise de l'existant** : la partie actuelle devient l'emplacement 1, l'« ancienne partie » l'emplacement 2 ; rien n'est perdu.
- Sauvegarde de secours conservée par emplacement (comme aujourd'hui).
- Format de sauvegarde : version 38 → **39** (champ `livree`) ; migration (écuries sans livrée : couleurs par défaut) et test.

## 7. Tests et contrôle

- Commande : nom vide, trop long, déjà pris, numéros égaux ou hors bornes → refus ; cas valide → nom, livrée et événement enregistrés.
- Migration 38 → 39 ; ancienne sauvegarde chargée sans perte.
- Emplacements : reprise de la partie et de l'ancienne partie existantes ; suppression ; sauvegarde automatique au bon endroit.
- Contrôle visuel (captures téléphone et PC, paysage) : écran titre, 4 étapes, aperçu de la livrée, piste 2D aux couleurs choisies.

## 8. Questions au porteur

1. La livrée est une donnée d'affichage, lue par aucune formule (exception à la règle des attributs) : d'accord ?
2. Couleurs inventées pour les écuries de l'IA, dans un fichier de données : d'accord ?
3. Bouton « Continuer » (dernière partie jouée) en plus de « Charger une partie » : d'accord ?

## 9. Réalisation (29/11)

- Moteur : `Ecurie.livree` (types), commande `ecurie.personnaliser` et règles de validation (`systems/joueur/livree.ts`), bornes dans
  `balance/joueur.ts` (`PERSONNALISATION`), événement `ecurie.renommee`, couleurs de l'IA lues dans `data/grille-2026/couleurs.csv`
  (inventées) ; format de sauvegarde 39 (migration sans transformation, testée).
- Interface : écran titre (Continuer, Nouvelle partie, Charger une partie, options avancées), création en 4 étapes + récapitulatif et choix
  de l'emplacement (`Jeu.tsx`), monoplace vectorielle et éditeur (`Livree.tsx`), carte « Nom et livrée » dans l'écran Technique, couleurs
  des écuries sur la piste 2D ; 3 emplacements (`emplacements.ts`, `stockage.ts`) avec reprise des anciennes sauvegardes (partie →
  emplacement 1, ancienne partie → emplacement 2).
- Tests : `tests/personnalisation.test.ts` (commande, refus, sauvegarde, migration, aucun effet sur la simulation) ; parcours navigateur
  `tools/parcours-joueur.mjs` mis à jour (34 étapes réussies, téléphone et ordinateur).
