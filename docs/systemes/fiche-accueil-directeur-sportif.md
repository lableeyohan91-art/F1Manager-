# Fiche de conception — accueil par le directeur sportif (D-300, à valider)

Demande du porteur (09/12) : « quand on commence une partie, dès qu'on la lance, il vient nous voir (fenêtre / tuile qui s'ouvre avec sa
tête et il nous parle) ; je te laisse faire le storytelling ; en gros : salut, bienvenue à toi, je te fais le tour du propriétaire ? une
option passer la présentation et une autre suivant ; dans suivant il va nous amener visiter les grands principes, les tuiles nous guident
dans le début de jeu via un tuto ».

## 1. Ce que voit le joueur

1. Il clique « Commencer la partie ». L'accueil du jeu s'affiche, puis une **tuile** s'ouvre en bas de l'écran : à gauche, le **portrait du
   directeur sportif** de son écurie (le vrai personnage du jeu, avec son nom) ; à droite, sa bulle de texte ; en bas, deux boutons :
   **« Passer la présentation »** et **« Suivant »**.
2. « Suivant » : le directeur sportif **emmène le joueur d'écran en écran** (le jeu change d'écran tout seul), et l'onglet concerné du menu
   s'allume. Une étape = un écran = une bulle courte (3 phrases au plus, pour tenir sur un téléphone).
3. À chaque étape : « Passer » (fin de la visite), « Précédent », « Suivant ». Le compteur « 3 / 8 » montre où on en est.
4. Dernière étape : bouton **« C'est parti »**, la tuile se ferme et le joueur reprend la main sur l'accueil.
5. La visite n'apparaît **qu'au début d'une nouvelle partie**. Elle peut être revue dans **Réglages → « Revoir la présentation »**.

Pendant la visite, le temps ne bouge pas (les boutons « Continuer » et « +1 sem. » sont grisés), pour ne rien rater.

## 2. Le texte (storytelling)

Les mots entre accolades sont remplis avec les vraies données de la partie : `{prénom}` du manager, `{DS}` nom du directeur sportif,
`{écurie}`, pilotes, objectif du propriétaire, budget, pièce la plus en retard, premier Grand Prix. Ton : tutoiement, chaleureux,
un peu d'humour, jamais de cours magistral.

| Étape | Écran | Ce que dit le directeur sportif |
|---|---|---|
| 1 | Accueil | « Salut {prénom}, bienvenue chez {écurie} ! Moi, c'est {DS}, ton directeur sportif : le dimanche, je serai à côté de toi au muret. Le propriétaire t'a confié les clés, et il attend {objectif} cette saison. Je te fais le tour du propriétaire ? » |
| 2 | Accueil | « Ici, c'est ton bureau. Tu y vois le prochain Grand Prix, notre classement et surtout les décisions qui t'attendent. Le gros bouton **Continuer** fait avancer le temps jusqu'au prochain rendez-vous : rien ne bouge tant que tu ne cliques pas. » |
| 3 | Équipe | « Nos pilotes : {pilote 1} et {pilote 2}. Ici, tu suis leur moral, leurs contrats et tout le personnel. Un pilote heureux va plus vite : pense à lui parler de temps en temps. » |
| 4 | Technique | « La voiture. Sur la grille, notre point faible, c'est {pièce la plus en retard} ({rang}e sur {n}). Tu lances ici les nouvelles pièces ; chaque projet coûte de l'argent et du temps à la soufflerie, alors choisis bien. » |
| 5 | Calendrier | « Premier rendez-vous : le Grand Prix de {circuit}, {date de la course}. Avant chaque course, tu choisis la stratégie. Pendant la course, tu peux tout piloter en direct, ou me laisser faire. » |
| 6 | Finances | « Le nerf de la guerre : {budget} M€ cette année, sous un plafond de {plafond} M€. Les sponsors paient selon nos résultats. Si on dépense tout en janvier, on finira la saison avec une voiture de l'an dernier. » |
| 7 | Messages | « La presse, les agents et les sponsors t'écrivent ici. Certains messages attendent une réponse : si tu ne réponds pas, quelqu'un décide à ta place. » |
| 8 | Accueil | « Voilà, tu sais l'essentiel. Le reste, tu l'apprendras en roulant. Je suis au muret si tu as besoin de moi. Allez, on va leur montrer qui est {écurie} ! » → **C'est parti** |

Si une donnée manque (par exemple pas encore de classement des pièces), la phrase qui la contient est remplacée par une version sans
chiffre, préparée d'avance.

## 3. Comment c'est fait (technique)

- **Interface seulement.** Le moteur n'est pas touché : la visite lit les données (personne au poste `directeur_sportif`, objectif du
  propriétaire, finances, position des pièces, premier Grand Prix) et change d'écran comme le ferait un clic.
- **Portrait :** celui que le jeu donne déjà au directeur sportif (visages du personnel, `public/images/portraits/`). Un portrait dédié
  plus grand pourra venir plus tard si le porteur génère des images.
- **« Déjà vue » :** retenu dans l'emplacement de sauvegarde (côté interface), pour ne pas changer le format de sauvegarde du moteur. Une
  partie importée d'avant la 1.75 ne montre pas la visite (le joueur la connaît déjà).
- **Téléphone :** la tuile prend le bas de l'écran (au plus un tiers de la hauteur en paysage, 844 × 390), l'écran visité reste visible
  au-dessus. Vérifié par captures PC et téléphone.
- **Tests :** textes remplis sans accolade restante, cas sans données, « déjà vue » respecté, passer / précédent / suivant.

## 4. Critique (ce qui peut gêner)

- **Trop long, on zappe** : 8 étapes, c'est la limite. Les bulles font 3 phrases au plus, et « Passer » est toujours visible.
- **Le directeur sportif peut partir** (licenciement, démission) : la visite se fait avec celui en poste au moment où elle s'affiche ; s'il
  n'y en a pas (cas rare), le directeur technique prend sa place, sinon une silhouette sans nom « Votre équipe ».
- **Ce n'est pas un vrai tutoriel interactif** (pas de « clique ici pour lancer ton premier projet »). C'est une visite guidée. Un tutoriel
  qui attend les actions du joueur est faisable plus tard, mais beaucoup plus lourd à écrire et à tenir à jour.

## 5. Questions au porteur

1. Les **8 étapes** et l'ordre te vont-ils (Accueil, Équipe, Technique, Calendrier, Finances, Messages) ? Une étape à ajouter, par exemple
   le Marché des pilotes ?
2. Le **texte** te va-t-il, ou tu veux un ton différent (plus sérieux, plus drôle) ?
3. Veux-tu un **portrait dédié** au directeur sportif, plus grand et plus travaillé que les visages actuels ? Je rédige alors le prompt.
