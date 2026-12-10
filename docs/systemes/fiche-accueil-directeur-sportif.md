# Fiche de conception — accueil par le directeur sportif (D-300, validée le 09/12, § 6 compris)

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
- **« Déjà vue » :** rien à retenir : la visite s'ouvre seulement au clic sur « Commencer la partie » (jamais au chargement d'une
  partie), et à la demande depuis les Réglages. Aucun changement du format de sauvegarde.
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

## 6. Suite demandée le 09/12 (validée, codée en 1.75) : l'ancien team principal et le baquet libre

Porteur (09/12) : « l'ancien team principal nous a quittés (sur un coup de tête, ou ses résultats n'ont pas été bons, comme tu veux) ; et
le contrat de [pilote de l'écurie] était lié à sa présence : ta première tâche va donc être de décider, dès ton premier jour, qui sera
notre pilote aux côtés de [coéquipier] cette année ».

**Fait (interface seulement) :** à l'étape 1, le directeur sportif dit que le conseil vient de remercier ton prédécesseur. Le moteur
fait déjà partir l'ancien team principal (fin de contrat voulue par l'employeur, indemnité versée). Le prédécesseur n'est pas nommé :
le personnage peut être inspiré d'une personne réelle, et l'on ne prête pas à une personne réelle un renvoi inventé.

**À valider : le baquet libéré (change le jeu, pas seulement l'affichage).**

1. Données : `departs.csv` gagne une colonne « pilote lié » (identifiant du pilote dont le contrat tombe avec l'ancien team principal).
   Aucun nom dans le code. Vide pour un départ sans cette histoire.
2. Moteur, à la prise de fonction : le contrat de ce pilote prend fin (clause liée à l'ancien team principal : sans indemnité). Il devient
   libre : il peut être réengagé par le joueur, ou signer ailleurs plus tard.
3. Une **décision bloquante** apparaît dans l'accueil : « Choisir notre second pilote ». Le temps n'avance pas tant qu'un pilote n'a pas
   signé (comme les autres décisions bloquantes, D-168).
4. Le directeur sportif l'annonce à la fin de la visite (étape 8) : « Ta première tâche : décider dès aujourd'hui qui sera notre pilote
   aux côtés de [coéquipier] cette année. » Le bouton « C'est parti » ouvre alors le marché.
5. Choix proposés : le marché normal (pilotes libres, pilote de réserve, juniors), avec le pilote libéré en tête de liste. Les
   négociations suivent les règles habituelles (le joueur et l'IA utilisent les mêmes commandes).
6. Mesure : les outils de mesure joueur contre IA partent de cette prise de fonction ; leurs résultats changeront (le profil automatique
   devra choisir un pilote). Mesure avant / après à faire (D-076).

**Critique :** début de partie plus dur (un pilote expérimenté en moins tant qu'on n'a pas signé), mais c'est une vraie première
décision, avec un enjeu. Risque : un joueur qui ne connaît pas encore le marché bloque ; d'où le pilote libéré en tête de liste et la
possibilité de le réengager.

**Questions au porteur :**
1. Le pilote libéré peut-il être **réengagé** (il accepterait, mais plus cher), ou il part pour de bon ?
2. Qui proposer : **tout le marché**, ou une **courte liste de 3 ou 4 pilotes** préparée par le directeur sportif ?
3. Le temps est-il bien **bloqué** tant que le choix n'est pas fait ?

**Réponses du porteur (09/12) :**
1. « Il part pour de bon » : le pilote libéré ne peut pas être réengagé par l'écurie.
2. « Nous avons déjà étudié certains profils qu'on te propose (Pourchaire, Ocon, Schumacher en priorité, mets-en 5, connaissance d'eux à
   fond) et ajoute : tu peux aussi contacter quelqu'un si tu as d'autres idées. »
3. « Oui, on fait ça via le tuto du directeur sportif si on fait le choix de la présentation, soit par décision importante sinon. »
4. Ajout : « des fiches rapport à la FM26, avec les notes et une colonne conseils avec les + et les − » (capture d'un rapport de
   recrutement à l'appui).

### 6.1 Ce qui est codé (1.75)

- **Données.** `departs.csv` gagne deux colonnes facultatives : `pilotePart` (pilote dont le contrat tombe avec l'ancien team principal)
  et `listeCourte` (profils prioritaires, séparés par des virgules). Identifiants vérifiés au chargement. Ajout dans `personnes.csv` d'un
  pilote inspiré d'un pilote réel, nom altéré (D-042), libre au départ.
- **Moteur, à la prise de fonction** (`joueur.prendre_ecurie`, paramètres facultatifs `pilotePart` et `listeCourte`) : le contrat du
  pilote lié prend fin, motif nouveau `clause_liee` (contrat rompu, sans indemnité), **puis il prend sa retraite** (porteur, 09/12 :
  « c'est toujours un contrat lié, mais après ce départ on le met à la retraite »). Un retour dans cette écurie reste interdit pour
  toujours (`disponibilite` du marché et ligne rouge), au cas où il sortirait de sa retraite. Les profils de la liste, complétés par les meilleurs pilotes libres
  (niveau ≥ 12) jusqu'à 5, sont **connus à fond** (connaissance 1, qui décroît ensuite comme toute connaissance hors mission).
  Coefficients : `BAQUET_LIBERE` (`src/engine/balance/joueur.ts`).
- **Décision bloquante** `baquet_libre` (« Choisir notre pilote 2027 ») tant que le baquet est vide et qu'aucune offre n'attend de
  réponse : une offre en cours laisse le temps avancer (la réponse vient au passage suivant du marché) ; un refus rebloque.
- **Filet de sécurité** (recrutement d'urgence, qui sinon titularise le réserviste ou génère un pilote) : il ne pourvoit pas ce baquet
  à la place du joueur pendant l'intersaison et la présaison ; il reprend la main une fois la saison lancée.
- **Visite** : l'étape 3 (équipe) raconte le départ du pilote ; une étape « Marché » s'ajoute (seulement si un baquet est à pourvoir) ;
  la dernière étape donne la première tâche. Sans visite, la décision bloquante de l'accueil mène au marché.
- **Rapports de recrutement** (écran Marché, en tête) : un onglet par profil avec sa note globale (lettre A à D), puis l'entête (âge,
  situation, expérience, salaire estimé), la recommandation du directeur sportif, la connaissance, le niveau et le potentiel en étoiles
  avec une phrase, le transfert (disponible ou non, indemnité), les colonnes **Pour** et **Contre** (phrases tirées des compétences, de
  l'âge, de l'expérience, du contrat) et la comparaison avec notre effectif. Organisation d'un rapport de recruteur, style d'APEX.
  Affichage seulement : seuils de texte rangés dans `src/ui/jeu/RapportsPilotes.tsx`, lus par aucune formule.
- **Sauvegarde** : format 59 (champ facultatif `EtatJoueur.baquet`, motif `clause_liee`), migration et test.

### 6.2 Critique

- **Grille de départ 2027** (porteur, 09/12, liste fournie) : le pilote inspiré d'Ocon est libre au départ (il pouvait ne pas arriver
  cette saison, étant sous contrat), remplacé chez Haass par un nouveau pilote inspiré d'un pilote réel (nom altéré, contrat 2027–2028).
  Les autres écuries étaient déjà conformes à cette liste.
- Les deux profils ajoutés automatiquement sont des pilotes libres générés : ils changent d'une partie à l'autre et peuvent être mieux
  notés que les trois prioritaires. C'est honnête (le directeur sportif dit ce qu'il voit), mais à savoir.
- L'ajout d'un pilote dans `personnes.csv` change le monde de toutes les graines : les mesures d'équilibrage ne sont plus comparables
  graine à graine avec celles d'avant la 1.75 (D-076). Effet attendu faible (un pilote libre de niveau moyen).
- Les outils de mesure joueur contre IA ne passent pas les nouveaux paramètres : ils gardent l'ancien départ (pilote lié en place).

## 7. Le choix du pilote devient un vrai tutoriel guidé (D-303, validé le 10/12, codé en 1.78)

Porteur (10/12) : « l'idée du dialogue en bas est géniale pour le tuto, il faut l'étendre ; la première chose, c'est de choisir ton
pilote : l'équipe de recrutement t'a préparé des rapports sur plusieurs pilotes, tu peux les consulter et négocier des contrats avec eux ;
bien sûr tu peux négocier avec d'autres pilotes si tu as quelqu'un en tête. Guide la personne dans l'observation des rapports, la fiche
des pilotes, la proposition de contrat, en mettant des cases en surbrillance. »

Ce qui change par rapport au § 4 (« ce n'est pas un vrai tutoriel interactif ») : pour le choix du pilote, la tuile **attend les actions
du joueur** et **met en surbrillance** la case à regarder ou le bouton à toucher (cadre vert lumineux, le reste de l'écran légèrement
assombri, rien n'est bloqué).

### 7.1 Déroulé proposé (quand un baquet est à pourvoir)

| Étape | Écran | Case en surbrillance | Ce que dit le directeur sportif | Pour passer à la suite |
|---|---|---|---|---|
| 1 | Accueil | — | Bienvenue (inchangé). | Suivant |
| 2 | Équipe | la liste des pilotes | Le pilote parti, le baquet vide : « la première chose à faire, c'est choisir ton pilote ». | Suivant |
| 3 | Marché | la carte des rapports | « L'équipe de recrutement t'a préparé des rapports sur {n} pilotes. » | Suivant |
| 4 | Marché | les onglets des rapports | « Clique sur un autre nom pour comparer. » | **le joueur change d'onglet** (ou Suivant) |
| 5 | Marché | la lettre de recommandation, les colonnes Pour / Contre, le tableau de comparaison | Comment lire un rapport : la lettre (A à E), le niveau, le potentiel (avec sa marge d'erreur), les + et les −. | Suivant |
| 6 | Marché | le bouton « Faire une offre » | « Celui-là te plaît ? Ouvre sa fiche. » | **le joueur ouvre une fiche** (ou Suivant) |
| 7 | Fiche du pilote | les notes et le contrat actuel | Comment lire la fiche : notes, âge, contrat, salaire estimé. | Suivant |
| 8 | Fiche du pilote | le formulaire d'offre (salaire, durée, statut de n°1) | « Un pilote compare ton offre à ce qu'il vaut : trop bas, il refuse ou fait une contre-proposition. » | Suivant |
| 9 | Fiche du pilote | le bouton « Envoyer l'offre » | « Quand tu es prêt, envoie-la. » | **l'offre est envoyée** (ou Suivant) |
| 10 | Marché | la liste des autres pilotes | « Tu as quelqu'un d'autre en tête ? Tu peux négocier avec n'importe quel pilote de cette liste, même plusieurs à la fois. » | Suivant |
| 11 à 15 | Technique, Calendrier, Finances, Messages, Accueil | — | La visite actuelle (inchangée). | Suivant |
| 16 | Accueil | le bouton Continuer | Fin : « la réponse du pilote arrivera dans les prochains jours ». | C'est parti |

Sans baquet à pourvoir (partie future où personne n'est parti), les étapes 3 à 10 disparaissent : visite actuelle.

### 7.2 Comment c'est fait

- **Interface seulement**, sans changement de format de sauvegarde. Les cases à mettre en surbrillance portent une marque
  (`data-visite="…"`) ; la tuile cherche cette case, la fait défiler à l'écran et l'encadre.
- Les étapes « attendre une action » regardent l'état de la partie ou de l'écran (onglet de rapport changé, fiche ouverte, offre
  présente dans la table des offres). Elles ne font **rien à la place du joueur**.
- Si la case n'existe pas (par exemple le pilote choisi n'est pas disponible tout de suite), la tuile s'affiche sans surbrillance.
- Téléphone : la tuile reste en bas ; la case encadrée défile au-dessus de la tuile.

### 7.3 Critique

- 16 étapes, c'est le double de la limite fixée au § 4. Mais les étapes 3 à 10 se font en **faisant**, pas en lisant ; « Passer »
  reste toujours visible.
- Le temps reste bloqué tant qu'aucune offre n'est partie (règle déjà validée au § 6) ; le tutoriel ne change rien à cette règle.
- Si l'offre est refusée plus tard, le joueur doit savoir quoi faire seul : voir la question 3.

**Réponses du porteur (10/12)** : (1) le tuto attend l'action, « Suivant » reste possible ; (2) choix du pilote d'abord, puis la visite
des autres écrans ; (3) oui, une bulle du directeur sportif à la première réponse du pilote (acceptée : bravo ; refusée ou
contre-proposition : comment répondre, ou essayer un autre pilote).

### 7.4 Ce qui est codé (1.78)

Comme au § 7.1, avec deux précisions : l'étape « change d'onglet » n'apparaît que s'il y a au moins deux rapports ; les étapes de la fiche
ouvrent la fiche du premier profil étudié si le joueur a cliqué « Suivant » sans en ouvrir une. Le cadre lumineux est dessiné par-dessus la
page (un contour posé sur la case elle-même était coupé par les colonnes qui défilent, sur téléphone). La bulle de réponse est retenue par
l'appareil (pas dans la sauvegarde). Tests : `tests/visite-tutoriel.test.ts` ; contrôle dans le navigateur (PC 1366 × 768, téléphone
844 × 390) : parcours complet, avance automatique aux trois actions, bulle « refus » et bulle « accord » vues, aucune erreur.

### 7.5 Pause avant le bureau (D-305, 1.79)

Porteur (10/12) : « ça va trop vite, laisse-nous choisir le pilote et après on passe au bureau ». Après l'étape « tous les pilotes sont
dans cette liste », la visite se met en pause : un bandeau compact (visage du directeur sportif, une phrase, trois boutons : « ‹ »,
« Passer la visite », « Montre-moi le bureau › ») remplace la tuile, en bas à droite, sans assombrir l'écran. Le joueur lit les
rapports, ouvre les fiches et envoie ses offres librement. La suite n'est possible qu'une fois une offre partie (sinon le bouton
indique « Offre à envoyer… »). Contrôle dans le navigateur (téléphone 844 × 390 sans offre : bouton inactif ; PC 1366 × 768 avec offre :
reprise sur « Ici, c'est ton bureau »), aucune erreur.

### 7.6 Rapports en liste, rapport dans une fenêtre (D-306, 1.81)

Porteur (10/12) : « seulement les pilotes et notes, et quand on clique ça ouvre la fenêtre rapport ». La carte des rapports montre une
ligne par profil ; un clic ouvre le rapport complet dans une fenêtre (‹ ›, « Faire une offre », « Fermer », Échap). Étape « Chaque ligne
est un pilote… clique sur un nom » (attend l'ouverture d'un rapport) ; les étapes « Comment lire un rapport » et « Faire une offre »
ouvrent le premier rapport si aucun n'est ouvert. La fenêtre est rattachée directement à la page (le flou des cartes l'aurait enfermée
dans la carte, bas du rapport coupé). Contrôle dans le navigateur (téléphone 915 × 412, écran tactile simulé) : tutoriel complet jusqu'à
la pause, fenêtre entière et défilable, fermeture par Échap, plus aucune zone à défilement propre sur le Marché, aucune erreur.

### 7.7 Arrivée sur une image (D-308, 1.82)

Porteur (10/12) : « trop tôt pour avoir toute l'interface du jeu ». Les deux premières étapes (bienvenue ; « la première chose à faire,
c'est choisir ton pilote ») s'affichent sur une image plein écran aux couleurs du jeu (salle du conseil, puis poignée de main devant la
voiture), sans l'interface derrière ; « Suivant » mène au Marché. Sans baquet à pourvoir, seule la bienvenue est sur l'image.

D-310 (porteur, 10/12, 1.83) : les deux étapes gardent l'image de bienvenue (salle du conseil) ; pas d'image de signature pour
l'instant.

### 7.8 Tutoriel raccourci (D-312, 1.83)

Porteur (10/12) : « trop d'étapes, 3 maximum avant de pouvoir cliquer ». Avec un baquet à pourvoir : (1) bienvenue et (2) pilote parti,
rapports préparés, sur l'image ; (3) le Marché, le joueur a la main, le directeur sportif parle dans le bandeau discret de la pause ;
(4) à l'ouverture du formulaire d'offre seulement, une bulle unique explique l'offre ; (5) après l'envoi, la pause jusqu'au bureau ; puis
la visite des écrans (inchangée). Les étapes en bandeau (`discret`) avancent seules quand l'action attendue est faite.

