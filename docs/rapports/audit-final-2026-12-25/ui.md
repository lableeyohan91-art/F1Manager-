# Audit final de l'interface (version 1.99.28)

Lecture seule : aucun code modifié. L'application a été construite et pilotée avec Chromium (Playwright) : Pixel 7 (paysage 915 px et portrait 412 px), iPhone 13 (paysage et portrait, en partie), iPhone SE (paysage 568 px), ordinateur 1440 × 900. Parcours : nouvelle partie, les onglets, une offre à un pilote, qualifications et course jusqu'à l'arrivée, une partie de 2031 importée (bilan de saison).

**Aucun plantage, aucun écran vide, aucune erreur JavaScript** sur ces parcours.

Non testé : vrai téléphone, course sous la pluie ou sous voiture de sécurité, renvoi et fin de carrière, éditeur de livrée, les étapes 2 à 16 de la visite guidée.

Pendant l'audit, `git status` montrait des modifications en cours dans `src/engine/systems/saison/` (pas de moi) ; la construction auditée peut ne pas les contenir.

## Gravité 1 : bloquant

### 1. Fenêtre « Faire une offre » illisible sur Pixel 7 tenu droit
La bulle de l'agent recouvre « Pilote titulaire » et « Pilote de réserve » : **ces deux boutons ne peuvent pas être touchés** (vérifié : l'élément au centre du bouton est la bulle). Impossible donc de recruter un réserviste dans cette position. iPhone 13 droit (390 × 664) : pas touché.
Capture : `ui-offre-pixel7-portrait.png`.
Cause : les deux fenêtres « offre » et « rapport » sont posées sur `document.body` (`src/ui/jeu/Equipe.tsx:644-744`, `src/ui/jeu/RapportsPilotes.tsx:193-244`). Elles ne tournent pas avec le jeu, mais `src/ui/paysage.ts` leur applique quand même les règles d'écran « tourné » (ici `theme.css:274-278`, trois colonnes dans 412 px).
Proposition : poser ces fenêtres dans `#app` (elles tourneraient avec le reste, comme le prévoit le commentaire de `jeu.css`). À vérifier sur l'appareil.

## Gravité 2 : important

### 2. Deux chiffres différents pour l'arrêt au stand
Albert Parc : la fiche du circuit annonce **14,3 s** perdues (`Circuits.tsx:135` et `:164`, donnée `circuits-fiches.json`), la préparation **≈ 18 s** (voie seule, `CourseDirect.tsx:683`) et la fenêtre Stand en course **≈ 20,6 s** (voie + arrêt). Le moteur fait payer environ 20,6 s (`engine/systems/saison/index.ts:304`, `course-piste.ts:350`). La fiche circuit induit la stratégie en erreur.
Proposition : afficher partout la valeur du moteur, ou dire clairement « relevé réel, différent du jeu ».

### 3. Boutons du duel en course très petits
« Frein / Croise / Presse / Tout » : **36 × 21 points**, pendant la course, à toucher vite (`jeu.css:910-911`). Même défaut en qualifications (« usé » 36 × 21, « 1 tour lancé » 71 × 20).
Capture : `ui-course-duel-pixel7-paysage.png`.
Proposition : au moins 32 px de haut, sur 2 colonnes.

### 4. En-tête des cartes pilotes en course illisible
Nom, états (attaque, défense, mode dépassement), essence et batterie s'empilent sur 4 lignes dans la colonne étroite : « +0,6 / t. / ⚡ / 15 / % » (même capture ; vu aussi sur iPhone 13).
Proposition : états sur une ligne séparée, essence et batterie avec `white-space: nowrap`, ou retirés de l'en-tête (déjà dans les jauges).

### 5. Point décimal au lieu de la virgule, très visible
- Course : écarts « +1.0 », « +141.2 » (`CourseDirect.tsx:561`).
- Qualifications : « +0.147 » (`QualifDirect.tsx:143`).
- Circuits : « 13.6 s », « 25.1 °C » (`Circuits.tsx:95, 135, 163-164`).
- « Rang moyen … 9.1e » (`Garage.tsx:104`).
- Argent, dans les textes du moteur et les messages : « 27.6 M€ », « 8.1 M€ », « 0.5 M€ par an », « de 10.4 à 18.5 M€ ». Principaux endroits : `engine/systems/joueur/index.ts:378-484`, `marche/index.ts:671, 698, 743, 915`, `economie/sponsors.ts:251`, `ui/jeu/Visite.tsx:423`, `Equipe.tsx:25, 415, 502, 548, 811, 951, 1065`.

Proposition : une seule fonction de format des nombres, utilisée partout. Les événements déjà enregistrés garderont leur ancien texte.

### 6. « de Audy », « de Apex »
« Le président de Audy », « sponsor titre de Apex », « prend la tête de Audy ». Le nom proposé par défaut est **Apex** : la faute apparaît très souvent. 22 occurrences du motif `de ${…nom}` dans `src/engine` (ex. `economie/president.ts:46`, `economie/sponsors.ts:251`, `joueur/index.ts:136`).
Proposition : une fonction « de / d’ ».

### 7. « pilote reserve », « resp aero » sans accents
Les codes internes sont affichés tels quels : « Une place à pourvoir en 2028 : pilote reserve » (`engine/systems/joueur/index.ts:404, 419, 442` ; même chose dans `marche/index.ts`, `marche/personnel.ts`, `effectifs.ts`, `contrats.ts:578`, `carriere/index.ts:338`).
Proposition : utiliser les libellés français des postes (`ui/jeu/libelles.ts` les a déjà).

### 8. Ordinaux faux : « 1e », « 22E »
- « 1e / 11 » pour l'image (`Medias.tsx:295`, vu à l'écran).
- D'après le code : « 1e » pour le meneur du championnat sur l'accueil (`Jeu.tsx:642`), la pole (`PreparationCourse.tsx:84, 116`), l'ingénieur et le stand (`CourseDirect.tsx:451, 455`), « Championnat : 1e » (`Depeches.tsx:108-110`), `Carriere.tsx:58`.
- « 21E », « 15E » en majuscule à la préparation (capture `ui-prepa-course-iphone13.png`) : `jeu.css:728` met en majuscules tout `strong` de `.prep-pilote`, rang compris. Ajouter `.prep-place strong { text-transform: none; }`.

Règle : 1er (pilote), 1re (écurie, place), puis 2e.

### 9. Des rangs de pilotes avant la première course
En janvier 2031, l'accueil affiche « 11e » et « 14e », « Pas encore couru cette saison » (capture `ui-accueil-avant-saison-2031.png`). La tuile Constructeurs, elle, attend la première course. `Jeu.tsx:592` ne tient pas compte de `courue`. De même, l'onglet Championnat numérote les écuries 1, 2, 3 par ordre alphabétique avant le départ.

### 10. Le bilan de saison cache les décisions
Pendant les 8 premières semaines, sur téléphone, le bilan complet (plusieurs hauteurs d'écran, avec un tableau) passe avant « Décisions en attente » (`Jeu.tsx`, bloc `tel-accueil`).
Proposition : décisions d'abord, ou bilan replié en une ligne.

## Gravité 3 : mineur

11. **« Marché ouvert » en janvier** alors que le calendrier annonce « Ouverture du marché des transferts » au 28 juin (`Calendrier.tsx:55`, `Equipe.tsx:820`). Parler de « période forte du marché ».
12. La fenêtre d'offre dit « pour tout de suite (2027) », l'onglet Marché « effet la saison suivante » : préciser « sauf pilotes libres ».
13. « directeur sportif » pour une femme dans le débrief (`Attentes.tsx:91` ; la visite guidée, elle, accorde).
14. « 0 points » dans le résultat de course (`Depeches.tsx:108-109`).
15. Texte commençant par une minuscule : « élimination en Q1 probable » (`PreparationQualif.tsx:48`).
16. Titres de tuiles coupés sur téléphone : « Écart avec l'écurie dev… », « Contrats à renouve… » (`jeu.css:1082` ; capture `ui-championnat-iphone13.png`). Raccourcir les titres.
17. Tour des temps : noms réduits à « Ru… », « Verst… » quand la colonne des écarts apparaît (qualifications, Pixel 7).
18. iPhone SE (568 px) : les trois tuiles « Emplacement » se chevauchent à la dernière étape de la création.
19. Onglets et filtres de 26 px de haut (Messages, Marché, Archives, Direction) : un peu petits.
20. Deux vocabulaires pour le même réglage : « neutre / agressive / conservatrice » (Équipe, briefing) et « Standard / Équilibré » (cartes en course).
21. Bilan : « Voiture : 8e au début, 7e à la fin (progrès) » suivi de « notre voiture recule (9e → 11e) » (recul en cours de saison, sans date). Ajouter la date (`Bilan.tsx:111`).

## Point pour le porteur (avant publication, lié à D-036)

« Formule 1 » et « F1 » sont écrits dans l'interface (`Jeu.tsx:221, 372`, `RapportsPilotes.tsx:48-74, 207`). Ce sont des marques, et la règle interdit les marques exactes. À trancher avec la vérification juridique déjà prévue.

Les noms d'écuries, de pilotes et de circuits vus à l'écran sont tous les noms altérés.
