# Ingénieurs de piste — propositions (D-302, 09/12/2026)

> Statut : **À DISCUTER**. Ce document propose ; rien n'est codé avant les choix du porteur (processus du projet).
> Demande du porteur (09/12) : « il nous faut des ingénieurs de piste, ça fait partie de la F1 (Lambiase–Verstappen, c'est légendaire).
> Étudie ce qu'on peut faire : synergie pilote/ingénieur, team principal/ingénieur, à quoi servent les compétences, quelles notes et à quoi
> elles servent. Regarde aussi F1 Manager. »

## 1. Ce qui existe aujourd'hui (franchement : presque rien)

- **Pendant la course**, le bouton « 🎧 Ingénieur » ouvre un panneau d'informations (pneus, carburant, risque de sortie, place après un arrêt,
  écarts) et quelques messages radio. Il n'y a **personne** derrière : pas de nom, pas de note, même qualité pour toutes les écuries.
- **Le poste `ingenieur`** existe (une cinquantaine de personnes libres) mais sert seulement de vivier pour les postes de responsable
  aéro et conception. Aucun ingénieur n'est attaché à un pilote.
- **Les pôles aéro et conception** ont un effectif (un nombre), pas des personnes.

Points d'accroche déjà présents dans le moteur, que l'ingénieur de piste pourrait utiliser sans tout réinventer :

| Mécanique existante | Où | Ce que l'ingénieur pourrait y changer |
| --- | --- | --- |
| Erreur de réglage du week-end (tirée au début du GP, réduite par les séances « Réglages » et par le retour technique du pilote) | essais libres (13b+) | un bon ingénieur réduit encore l'erreur |
| Erreur d'estimation de l'usure des pneus (réduite par les longs relais) | essais libres, stratégie | estimations plus justes |
| Informations en course « imparfaites » (D-262) | course en direct | qualité de l'information selon l'ingénieur |
| Désobéissance aux consignes d'équipe | consignes (D-208) | un ingénieur écouté fait passer la consigne |
| Erreurs sous pression en fin de course (sang-froid) | course | un ingénieur calme rassure son pilote |
| Relations et souvenirs entre personnes | mémoire (phase 4) | synergie pilote/ingénieur, lien avec le team principal |
| Contrats, demandes (augmentation, départ), débauchage | phases 4, 7 | carrière de l'ingénieur |
| Histoires publiquement connues (`histoires.csv`, D-143) | données | binômes célèbres saisis dans les données |

## 2. Ce que fait F1 Manager (Frontier, éditions 2022 à 2024)

Sources : guides officiels et guides de joueurs (détails non officiels, à prendre avec prudence).

- Chaque pilote a **son ingénieur de course**. L'ingénieur a **trois notes** : *Communication*, *Feedback*, *Composure* (sang-froid).
- **Feedback** : vitesse à laquelle l'ingénieur recueille le ressenti du pilote pendant les essais, donc vitesse pour trouver le bon
  réglage. C'est la note jugée la plus importante.
- **Communication** : vitesse à laquelle grandit l'**affinité** entre le pilote et l'ingénieur.
- **Composure** : moins d'erreurs, et le pilote a plus confiance en son ingénieur.
- **Affinité** pilote/ingénieur : elle grandit avec le temps passé ensemble ; un pilote garde une affinité plus haute avec un ingénieur
  qu'il a déjà connu. Elle améliore le moral et la confiance du pilote, et rend les prolongations de contrat plus faciles et moins chères.
- La **confiance du pilote** avant la course dépend surtout de la satisfaction du réglage, à laquelle l'ingénieur contribue.

Ce qu'on peut en retenir : le principe « une note de réglage + une note de communication + du sang-froid + une affinité qui grandit avec
le temps » est simple et lisible. **Ce qu'on fera autrement** (et pas une copie) : APEX n'a pas de mini-jeu de curseurs de réglage, mais
des programmes d'essais ; APEX a déjà la mémoire des relations, les consignes d'équipe, les informations imparfaites en course et la
carrière des personnes. L'ingénieur de piste d'APEX peut donc toucher à plus de choses, de façon plus « humaine ».

## 3. Proposition : qui sont-ils ?

- **Un ingénieur de piste par pilote titulaire**, sous l'autorité du directeur sportif. Nouveau poste `ingenieur_piste`.
- Un **vivier d'ingénieurs libres** (générés, fictifs), recrutés comme le reste du personnel (et repérés par le recruteur de personnel, D-249).
- **Carrière** : un ingénieur de piste peut devenir directeur sportif ou chef des ingénieurs plus tard (en vrai, beaucoup de dirigeants
  viennent de là).
- **Personnes réelles** : comme pour les pilotes, noms **altérés** et seulement dans les fichiers de données ; personnalités fictives ;
  seuls les binômes **publiquement connus** (par exemple le champion néerlandais et son ingénieur italien) sont saisis dans
  `histoires.csv`, jamais dans le code. Question au porteur en §8.

## 4. Proposition : les notes (sur 20, comme le reste du jeu)

Règle du projet : **une note n'existe que si une formule la lit**. Chaque note ci-dessous dit précisément ce qu'elle change.

| Note | Nouvelle ou existante | À quoi elle sert | Formule touchée |
| --- | --- | --- | --- |
| **Réglages** | nouvelle (`reglages`) | Trouver vite le bon réglage pendant les essais. Un 18 fait perdre moins de temps qu'un 10 quand les essais sont courts (pluie, programme chargé). | erreur de réglage du week-end |
| **Analyse** | nouvelle (`analyse`) | Justesse des estimations transmises en course et en stratégie : usure des pneus, marge de carburant, place après un arrêt, risque de sortie. Un ingénieur moyen se trompe plus (et l'écran le signale : « estimation peu sûre »). | estimations (D-262), choix de stratégie |
| **Communication** | existante (compétence transversale `communication`) | Vitesse à laquelle la synergie grandit ; capacité à faire passer une consigne d'équipe. | synergie, désobéissance aux consignes |
| **Sang-froid** | existant (trait `sangFroid`) | Garder le pilote calme dans les moments chauds (fin de course serrée, voiture de sécurité, pluie). | erreurs sous pression du pilote |
| **Formation** (facultative) | nouvelle (`formation`) | Aider un jeune pilote à progresser plus vite (environnement de progression). | progression des pilotes (phase 6a) |

Ma recommandation : **4 notes** (Réglages, Analyse, Communication, Sang-froid) ; Formation seulement si tu veux que l'ingénieur compte
dans la progression des jeunes.

## 5. Proposition : la synergie pilote / ingénieur

- Une **jauge de 0 à 100** par binôme (affichée « Nouveau binôme », « Bonne entente », « Binôme soudé », « Légendaire »).
- **Elle monte** à chaque Grand Prix disputé ensemble ; plus vite si l'ingénieur communique bien et si les caractères vont ensemble
  (exemple : un ingénieur calme avec un pilote au tempérament vif, c'est un bon mélange).
- **Elle descend** après un conflit : stratégie ratée qui coûte des places, consigne d'équipe imposée au pilote par sa radio, échange
  tendu à la radio repris par la presse.
- **Elle se souvient** (mémoire du jeu) : un pilote qui retrouve un ancien ingénieur repart avec une partie de la synergie passée.
- **Ce qu'elle change** :
  1. elle **multiplie** l'effet des notes de l'ingénieur (un excellent ingénieur avec un nouveau pilote ne donne pas tout de suite son plein
     rendement) ;
  2. **moral et fidélité** du pilote : un pilote attaché à son ingénieur est plus facile à prolonger, et moins tenté par un départ ;
  3. **événements** : un pilote peut demander que son ingénieur le suive s'il change d'écurie, ou refuser qu'on le lui retire.

## 6. Proposition : le team principal (le joueur) et l'ingénieur

- **Affecter** les ingénieurs aux pilotes (échanger deux ingénieurs fait repartir la synergie de plus bas : vraie décision).
- **Relation** avec le team principal (mémoire) : elle se dégrade si le joueur sacrifie souvent le pilote de cet ingénieur avec des
  consignes d'équipe, ou s'il le désavoue ; elle s'améliore avec les succès et la confiance.
- **Demandes** (mêmes règles que les autres demandes bloquantes) : augmentation, promotion (« je veux devenir chef des ingénieurs »),
  départ si une écurie rivale le débauche.
- **Débauchage** : les autres écuries peuvent viser un bon ingénieur, et le joueur aussi (y compris l'ingénieur d'un pilote qu'il veut
  recruter, pour l'attirer).

L'IA suit **les mêmes règles** : elle affecte, recrute et garde ses ingénieurs selon la même logique que le joueur (règle du projet).

## 7. Critiques franches et risques

1. **Ne pas écraser le pilote.** En vrai, un ingénieur vaut quelques centièmes au tour, pas une seconde. L'effet doit rester petit
   (ordre de grandeur : moins de 0,05 % du tour entre un ingénieur moyen et un excellent), sinon le jeu devient « achetez le meilleur
   ingénieur ». À mesurer (D-076) avant/après, mêmes graines.
2. **Informations moins justes = frustration possible.** Si un ingénieur moyen donne de mauvaises estimations au joueur, il faut le
   **montrer** (fourchette, « estimation peu sûre »), sinon le joueur croira à un bug.
3. **Plus de personnages à gérer** : 22 ingénieurs de piste + un vivier. Volumes bornés comme le reste (souvenirs, événements).
4. **Format de sauvegarde** : nouveau poste et synergie → migration et test, comme d'habitude.
5. **Taille du chantier** : 2 à 3 sessions. Je propose de le faire par lots :
   - **Lot 1** : ingénieurs (poste, vivier, affectation), notes Réglages et Analyse, synergie de base, affichage ;
   - **Lot 2** : radio, consignes d'équipe, pression, conflits, presse ;
   - **Lot 3** : carrière, débauchage, « l'ingénieur suit son pilote », binômes célèbres en données.

## 8. Questions au porteur

1. **Notes** : les 4 proposées (Réglages, Analyse, Communication, Sang-froid) te vont ? Ajoute-t-on **Formation** pour les jeunes ?
2. **Synergie** : jauge visible avec des paliers (« Binôme soudé »…), ou seulement des mots sans chiffre ?
3. **Le joueur affecte** lui-même les ingénieurs aux pilotes, ou c'est délégué au directeur sportif par défaut ?
4. **Ingénieurs réels** (noms altérés, comme les pilotes) dans les données pour les 11 écuries, ou tous fictifs au départ ?
   Si réels, il faudra une liste à saisir (je peux la préparer, tu la valides).
5. **Ordre** : on commence par le lot 1, ou tu veux d'abord la radio et les consignes (lot 2) qui se voient plus en course ?

## 9. Conception technique du lot 1 (choix du porteur du 10/12, D-302)

Choix du porteur : les **4 notes** (Réglages, Analyse, Communication, Sang-froid) ; l'**affectation toujours faite par le joueur** pour
son écurie ; la synergie affichée en **barre et en palier** ; des ingénieurs **fictifs d'abord** (les vrais, noms altérés, au lot 3).

### 9.1 Le poste

- Nouveau poste `ingenieur_piste`, deux par écurie (postes individualisés, invariant de cohérence `n = 2`).
- Notes métier : **réglages** et **analyse** (sur 20). **Communication** : compétence transversale déjà commune à tous. **Sang-froid** :
  trait déjà existant (lu aujourd'hui par l'état et la pression) ; il servira à la radio au lot 2, il est seulement affiché au lot 1.
- Âges 28–56 ans, courbe d'âge de l'ingénieur, salaire de référence 0,5 M€ (fourchette générée 0,3–0,9 M€).
- Monde de départ : 22 ingénieurs générés **en dernier** dans la construction (après le passé), pour ne pas décaler les identifiants,
  donc les tirages, du reste du monde ; plus un **vivier** de 12 ingénieurs libres. Réservoir minimal de 6 libres renouvelé chaque
  intersaison, comme les autres postes.
- Marché : le poste est ouvert au marché du personnel (le joueur recrute et remplace ; l'IA aussi, mêmes règles). Le recrutement
  d'urgence (filet de sécurité) pourvoit un poste vide, y compris chez le joueur ; un système hebdomadaire le déclenche dès qu'il manque
  un ingénieur de piste (départ en cours de saison, ancienne sauvegarde).

### 9.2 Le binôme

- `Ecurie.binomes` : pilote titulaire → ingénieur de piste. Lecture validée : un ingénieur parti, ou qui a changé de poste, ne compte plus.
- Commande commune **`equipe.binome`** {écurie, pilote, ingénieur}, réservée au team principal et au directeur sportif de l'écurie. Si
  l'ingénieur suivait l'autre titulaire, les deux pilotes échangent leurs ingénieurs. Événement `equipe.binome`.
- **IA** : chaque semaine, avant les Grands Prix, un titulaire sans ingénieur reçoit le meilleur ingénieur libre de son écurie
  (moyenne réglages/analyse + 0,05 point par point de synergie déjà acquise), par la même validation que le joueur.
- **Joueur** : jamais d'affectation automatique. Décision non bloquante « X n'a pas d'ingénieur de piste » (écran Équipe).

### 9.3 La synergie (table `binomes`, 0–100)

- Départ de la partie : tirée entre 20 et 70 (binômes déjà formés en 2026). Nouveau binôme : 10.
- Chaque Grand Prix couru ensemble : `+ 2 × (1 + 0,05 × (communication moyenne − 12)) × (1 − synergie/100)`. Ordres de grandeur :
  ≈ 40 après une saison, ≈ 60 après deux, ≈ 80 (Légendaire) après quatre.
- Séparés : −20 % à chaque fin de saison ; oubliés sous 5 ; au plus 4 binômes gardés par pilote ; retirés quand une des deux
  personnes est archivée (volume borné).
- Un binôme reformé reprend sa synergie (érodée pendant la séparation).
- Paliers : Nouveau binôme (0–24), Bonne entente (25–49), Binôme soudé (50–79), Légendaire (80–100).

### 9.4 Les effets (aux essais libres)

`facteur = 1 − 0,25 × (note − 12)/8 × (0,5 + 0,5 × synergie/100)`, borné à [0,6 ; 1,4] :

- note **réglages** → multiplie l'**erreur de réglage** (perte de rythme en qualification et en course) ;
- note **analyse** → multiplie l'**erreur d'estimation de l'usure** (choix de la stratégie).

Sans ingénieur : ×1,3 sur les deux. L'erreur de réglage moyenne est d'environ 0,07 % du tour : un ingénieur noté 20 en binôme
légendaire la réduit d'un quart (≈ −0,02 % du tour) ; un pilote sans ingénieur perd ≈ 0,02 % du tour. Effet volontairement petit
(critique n°1). Coefficients dans `src/engine/balance/ingenieurs.ts`, provisoires (D-120).

### 9.5 Sauvegarde, écran, tests

- Format **60** ; migration 59 → 60 sans conversion : la première semaine jouée recrute les ingénieurs manquants, l'IA les affecte, le
  joueur est prévenu pour ses pilotes. Test dédié.
- Écran Équipe : carte « Binômes pilote – ingénieur de piste » (barre de synergie et palier, notes, liste pour changer d'ingénieur).
- Tests : `tests/ingenieurs-piste.test.ts` (monde de départ, effets, commande et échange, joueur contre IA, croissance, ancienne
  sauvegarde).

### 9.6 Attributs et systèmes qui les lisent

| Attribut | Lu par |
| --- | --- |
| `reglages` (ingénieur de piste) | essais libres (erreur de réglage), choix de l'IA, écran Équipe |
| `analyse` (ingénieur de piste) | essais libres (erreur d'estimation de l'usure), choix de l'IA, écran Équipe |
| `communication` (pilote et ingénieur) | vitesse de la synergie (en plus de ses usages existants) |
| `sangFroid` (ingénieur) | affiché ; radio au lot 2 (le trait est déjà lu ailleurs pour les autres personnes) |
| `Ecurie.binomes` | effets, IA, décision du joueur, écran Équipe |
| `BinomeSynergie.synergie` | effets, choix de l'IA, écran Équipe |
