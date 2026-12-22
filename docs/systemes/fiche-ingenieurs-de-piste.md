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

## 10. Lot 2 : radio, consignes, pression, conflits, presse (proposition du 18/12/2026, à valider)

### 10.1 Ce qui existe déjà (rien n'est refait)

- **Pendant la course**, le joueur lit un fil de faits tiré tour par tour des aperçus de la course (`faitsDuTour`, `src/ui/jeu/CourseDirect.tsx`).
  Deux phrases « Ingénieur de X : … » existent (piste glissante, essence), mais sans ingénieur réel derrière : l'ingénieur n'est lu que
  par les essais libres (lot 1).
- **Consignes d'équipe** (D-208) : le joueur (bouton en direct) ou le directeur de l'IA donne la priorité à un pilote ; l'autre peut
  désobéir (`probaDesobeir` : ambition, tempérament, loyauté, professionnalisme, confiance envers le directeur ; n°2 sous contrat × 0,25).
  Après la course : souvenir « consigne défavorable » (pilote sacrifié) ou « manque de respect » (directeur désobéi), événements publics.
- **Pression** : dans les 15 derniers % de la course, un pilote sur le podium avec une voiture à moins d'une seconde derrière commet plus
  d'erreurs, selon son sang-froid (`HUMAIN_COURSE`).
- **Presse** : aucun article sur les consignes ni les désobéissances (événements sans texte, importance trop basse, aucune ligne
  éditoriale ne couvre la course).

### 10.2 Proposition

Quatre effets, tous **petits** (critique n° 1) et **identiques pour l'IA et le joueur** : ils s'appliquent à toutes les écuries dans le
calcul de la course, sans décision supplémentaire.

1. **La radio** (affichage, aucun effet de jeu en soi).
   - Les messages de l'ingénieur portent son **nom** (« Marco, ingénieur de Pourchère : … »).
   - Nouveaux messages tirés des faits qui existent déjà : consigne transmise (« Laisse passer ton coéquipier ») et **réponse du pilote**
     (il obéit, il râle, il refuse), voiture juste derrière en fin de course (« Il est à 0,8 s, reste calme »), erreur commise
     (« Ce n'est rien, on repart »).
   - Le ton dépend des personnes : un ingénieur calme (sang-froid élevé) apaise, un pilote vif (tempérament élevé) répond sèchement.
     Ce sont des textes choisis selon les notes, pas un hasard ajouté.
2. **L'ingénieur calme son pilote sous pression** (note **Sang-froid** de l'ingénieur, déjà affichée au lot 1).
   - Le surcroît d'erreurs de fin de course est multiplié par
     `1 − 0,03 × (sang-froid de l'ingénieur − 12) × (0,5 + 0,5 × synergie / 100)`, borné entre 0,8 et 1,2 ; sans ingénieur : × 1,1.
   - Ordre de grandeur : un ingénieur noté 20 en binôme légendaire retire environ 20 % des erreurs **sous pression** (pas des autres
     erreurs). À mesurer.
3. **La consigne passe par l'ingénieur** (note **Communication** et synergie).
   - Probabilité de désobéir : `− 0,004 × (communication de l'ingénieur − 12) − 0,03 × synergie / 100`, jamais sous 0.
   - Un pilote obéit donc un peu mieux à un ingénieur en qui il a confiance. La relation avec le directeur (D-208) reste la cause principale.
4. **Les conflits** (la synergie peut baisser, ce qui n'existe pas aujourd'hui).
   - Places cédées sur consigne : synergie **− 3** (c'est l'ingénieur qui a transmis l'ordre).
   - Désobéissance : synergie **− 6**, et souvenir « conflit » de l'ingénieur envers le pilote (mémoire existante, volumes bornés).
   - Événement `equipe.binome.conflit` avec ses causes (Grand Prix, consigne). La baisse diminue les effets du lot 1 et ceux ci-dessus :
     sacrifier souvent le même pilote abîme son binôme.
5. **La presse** reprend les désobéissances.
   - L'événement de désobéissance reçoit un texte (« Pourchère ignore la consigne de son équipe à Monza ») et une importance relevée
     (2 → 4 quand c'est pour la victoire ou le podium) ; ajout à la ligne éditoriale des médias populaires (`tabloid`) et nationaux.
   - Un échange tendu (désobéissance d'un pilote au tempérament vif) peut être cité comme « message radio » dans l'article.
   - Pas d'article pour une simple place cédée : c'est courant et ça noierait la presse.

### 10.3 Critiques franches

- **Effets petits = peu visibles.** C'est voulu (un ingénieur ne doit pas valoir un pilote), mais le joueur verra surtout la radio et la
  synergie qui baisse, moins l'effet chiffré. La radio est là pour rendre visible ce qui se passe.
- **Le monde simulé change** (erreurs, désobéissances, presse) : mesure avant/après sur les mêmes graines (D-076), avec tous les
  indicateurs suivis, dont les points du joueur face à l'IA.
- **Plus de texte dans le fil de course** : déjà 80 faits au plus ; les messages radio passent par le même fil, avec la même limite.
- **Non inclus** (gardés pour le lot 3 ou plus tard) : conflit après une **stratégie ratée** (difficile à juger sans erreur de mesure),
  demande du pilote de **changer d'ingénieur**, **choix du ton** à la radio par le joueur (nouvelle décision en course).

### 10.4 Format, tests, mesure

- Aucun champ nouveau à sauvegarder (la synergie et les souvenirs existent déjà) : pas de changement de format prévu.
- Coefficients dans `src/engine/balance/ingenieurs.ts` (nouvel objet `RADIO_INGENIEUR`), provisoires (D-120).
- Tests : sang-froid de l'ingénieur et erreurs sous pression, communication et désobéissance, baisse de synergie après consigne et
  désobéissance, article de presse, même règle pour l'IA.
- Mesure : 16 graines × 10 saisons avant/après (erreurs sous pression, désobéissances, synergies moyennes, articles, écuries
  victorieuses, points joueur face à l'IA).

### 10.5 Questions au porteur

1. Les **quatre effets** (calme sous pression, consigne mieux suivie, conflits qui font baisser la synergie, presse) te vont ?
2. **Presse** : seulement les désobéissances (proposé), ou aussi les places cédées pour une victoire ?
3. **Stratégie ratée** comme cause de conflit : on la laisse pour plus tard (proposé) ?
4. **Choix du ton à la radio** (calmer ou pousser son pilote) : plus tard (proposé), ou dans ce lot ?

### 10.6 Réalisation (19/12/2026, version 1.99.15)

- Moteur : `radioIngenieur` et `conflitBinome` (`systems/humain/ingenieurs-piste.ts`) ; calme lu par la course (`Partant.calmeIngenieur`,
  phase de pression de `course-piste.ts`) ; baisse de la désobéissance dans `probaDesobeir` ; conflits et texte de presse après la course
  (`systems/saison/index.ts`) ; ligne éditoriale des médias (`balance/medias.ts`). Coefficients `RADIO_INGENIEUR`, paramètre de
  laboratoire `ingenieurs.radio`.
- Radio : fil de la course du joueur (`ui/jeu/CourseDirect.tsx`), textes selon le sang-froid de l'ingénieur (≥ 14 : calme) et le
  tempérament du pilote (≥ 14 : vif).
- **Écart à la fiche** : avec les coefficients du § 10.2, l'ingénieur retirait 42 % des désobéissances, bien plus que « un peu mieux ».
  Réglage retenu : communication 0,0015 par point (au lieu de 0,004), synergie 0,01 (au lieu de 0,03) : −17 %. Mesure :
  `docs/rapports/d338-radio/rapport.md`.
- Tests : `tests/ingenieurs-radio-d338.test.ts`.

### 10.7 Attributs et systèmes qui les lisent (ajouts du lot 2)

| Attribut | Lu par |
| --- | --- |
| `sangFroid` (ingénieur de piste) | course (erreurs sous pression), radio (ton) |
| `communication` (ingénieur de piste) | désobéissance aux consignes (en plus de la synergie, lot 1) |
| `temperament` (pilote) | radio (ton de la réponse), en plus de ses usages existants |
| `BinomeSynergie.synergie` | calme sous pression, désobéissance ; baisse après un conflit de binôme |

## 11. Lot 3 : carrière, débauchage, « l'ingénieur suit son pilote », vrais ingénieurs (proposition du 19/12/2026, à valider)

Aucun code n'est écrit avant validation.

### 11.1 Ce qui existe déjà (rien n'est refait)

- **Débauchage** : le poste d'ingénieur de piste est déjà ouvert au marché du personnel (lot 1).
  - L'IA peut recruter l'ingénieur d'une autre écurie, sous contrat, si son score dépasse nettement celui du meilleur ingénieur libre.
  - Elle paie alors une indemnité et l'ingénieur est mis en retrait (non-concurrence : 26 semaines à mi-efficacité).
  - Les ingénieurs ambitieux et lassés peuvent aussi se porter candidats ailleurs.
  - **Le débauchage n'est donc pas à créer.** Ce qui manque, c'est qu'il tienne compte du binôme (§11.2 B).
- **Suivre quelqu'un** : un mécanisme existe déjà, mais pour les **meneurs de groupe** seulement (D-117).
  - Quand le meneur d'un groupe change d'écurie, ses proches peuvent postuler chez lui, selon leur affection, leur respect et leur loyauté.
  - Le lien pilote–ingénieur n'y joue aucun rôle. Quand un pilote part, son binôme est simplement défait.
- **Carrière** : aujourd'hui, un ingénieur de piste ne peut viser **aucun autre poste** que le sien. C'est une impasse.
  - En F1, des ingénieurs de course deviennent directeurs sportifs, voire directeurs d'écurie.
  - Ses notes progressent déjà avec le temps, comme pour tout le personnel.

### 11.2 Proposition

**A. Carrière : une porte de sortie vers le haut.**
- Un ingénieur de piste peut être candidat au poste de **directeur sportif**, dans la même règle que les autres promotions.
- Conditions : leadership ≥ 14 et au moins 40 ans (D-346 ; 12 et 35 ans avant). Sa note de métier est recalculée pour le nouveau poste, comme à toute promotion.
- Une promotion dans la même écurie se fait sans indemnité, comme aujourd'hui.
- Pas de nouveau poste (« ingénieur en chef ») : il n'aurait aucun effet à lire. Un attribut qu'aucune formule ne lit n'existe pas.

**B. Le binôme compte au marché.**
- Quand une écurie évalue un ingénieur, elle ajoute à son score un petit bonus pour la synergie déjà acquise avec **un de ses propres pilotes**.
- Le même calcul que l'affectation du lot 1 est utilisé : 0,05 point par point de synergie, ramené à l'échelle du score.
- Le joueur voit cette synergie dans la fiche de l'ingénieur (« a déjà travaillé avec X : Binôme soudé »).

**C. L'ingénieur suit son pilote.**
- Quand un pilote titulaire **signe** dans une autre écurie, son ingénieur réfléchit à le suivre, si leur binôme est au moins « Binôme soudé » (synergie ≥ 50).
- Envie de suivre = synergie + affection pour le pilote + ambition, moins la loyauté envers son écurie actuelle et la confiance en son directeur. La forme est la même que pour « suivre le meneur ».
- Si l'envie dépasse le seuil, il **pose sa candidature** au poste d'ingénieur de piste de la nouvelle écurie : **aucune règle nouvelle de transfert**. Ensuite :
  - **Écurie IA** : elle accepte si l'ingénieur, bonus de binôme compris, vaut mieux que son ingénieur le plus faible. Sinon, elle refuse.
  - **Écurie du joueur** : une décision non bloquante dans la boîte de réception, « X souhaite suivre Y chez vous : l'engager / refuser », avec le salaire demandé et l'indemnité.
  - **L'ancienne écurie** reçoit l'indemnité du contrat ; l'ingénieur fait sa non-concurrence (mi-efficacité pendant 26 semaines, comme les vrais « congés de jardinage »). Elle recrute ensuite un remplaçant par le marché, et le joueur le voit arriver dans sa boîte.
  - **Événement** et article de presse possible (« Y emmène son ingénieur chez Z »).
- Le joueur qui recrute un pilote peut aussi **proposer** lui-même d'engager son ingénieur, par le marché normal ; rien de nouveau à créer.

**D. Vrais ingénieurs dans les données (noms altérés, D-042).**
- Ajouter le poste `ingenieur_piste` aux postes que l'on peut lire dans `personnes.csv`.
- Nouveau fichier `binomes.csv` (pilote ; ingénieur ; années ensemble ; vérification). La synergie de départ vient des années ensemble : 10 + 15 par saison, au plus 85.
- Les écuries sans ingénieur connu gardent des ingénieurs générés, comme aujourd'hui.
- Les histoires publiques entrent dans `histoires.csv`, comme pour les pilotes (D-143). Exemple : la longue collaboration de Bonington avec Hammilton chez Mercédes.
- **Liste proposée, à vérifier par le porteur.** Mes connaissances s'arrêtent à mi-2026, et les binômes changent souvent à l'intersaison.

| Pilote (données) | Ingénieur réel → nom altéré proposé | Sûreté de l'info |
| --- | --- | --- |
| Verstapen (Red Bull) | Gianpiero Lambiase → **Gianpiero Lambiasi** | sûr jusqu'en 2025 ; à vérifier pour 2026 (il a pris d'autres fonctions à l'usine) |
| Antoneli (Mercédes) | Peter Bonnington → **Peter Bonington** | sûr (2025) |
| Russel (Mercédes) | Marcus Dudley → **Marcus Dudly** | sûr (2025) |
| Leclerq (Ferrari) | Bryan Bozzi → **Bryan Bozzy** | sûr (2025) |
| Hammilton (Ferrari) | Riccardo Adami (2025) → **Riccardo Adamy** ; un changement d'ingénieur a été annoncé pour 2026 | **incertain** |
| Noris (McLaren) | Will Joseph → **Will Josef** | sûr (2025) |
| Piastry (McLaren) | Tom Stallard → **Tom Stalard** | sûr (2025) |
| les 15 autres titulaires | inconnus de moi avec certitude → ingénieurs générés | — |

### 11.3 Critiques franches

1. **L'effet en course reste petit** (moins de 0,05 % du tour, lot 1). Le lot 3 apporte surtout de l'histoire (départs, fidélités, presse) et des décisions de marché, pas de la performance. C'est voulu, mais il ne faut pas en attendre un changement de hiérarchie.
2. **Risque pour les dynasties : faible, mais réel.** Une grande écurie qui recrute un bon pilote récupère parfois aussi son ingénieur. L'effet est petit, et l'ancienne écurie touche une indemnité. On le mesurera quand même : écuries victorieuses, écart entre voitures.
3. **Données réelles** : je ne suis pas certain des binômes de 2026. Je n'écris dans les données que ce que tu valides ; le reste reste généré.
4. **Joueur** : on ajoute une décision de plus dans la boîte de réception. Elle n'est pas bloquante, et seulement quand un pilote recruté a un binôme soudé : quelques fois par partie.

### 11.4 Format, tests, mesure

- **Sauvegarde** : aucune donnée nouvelle dans l'état (la candidature, l'indemnité et la synergie existent déjà). Pas de changement de format prévu. Les ingénieurs réels n'apparaissent que dans les **nouvelles** parties.
- **Tests** :
  - la promotion vers directeur sportif (conditions) ;
  - le bonus de binôme au score ;
  - un pilote qui part avec un binôme soudé entraîne une candidature de son ingénieur ;
  - l'IA accepte ou refuse selon la règle ;
  - le joueur reçoit la décision ;
  - le chargement de `binomes.csv` et le refus d'un nom réel exact.
- **Mesure** (mêmes graines, 16 × 10) :
  - ingénieurs qui suivent leur pilote par saison ;
  - ingénieurs promus ;
  - ingénieurs débauchés ;
  - écuries victorieuses ;
  - écart entre voitures ;
  - tous les indicateurs suivis.

### 11.5 Questions au porteur

1. **Promotion** : un ingénieur de piste peut devenir directeur sportif (leadership ≥ 12, 35 ans ou plus ; relevé à 14 et 40 ans par D-346). D'accord ?
2. **Suivre son pilote** : seulement à partir de « Binôme soudé » (synergie ≥ 50). D'accord ? Et chez toi, une décision « l'engager / refuser » dans la boîte ?
3. **Vrais ingénieurs** : valides-tu la liste du tableau (et corriges-tu ce qui a changé en 2026, surtout Hammilton et Verstapen) ?
4. **Histoires publiques** : ajouter la longue collaboration Hammilton–Bonington (2013-2024) comme souvenir fort entre eux ?

## 12. Réalisation du lot 3 (20/12/2026, version 1.99.16, D-341)

Réponses du porteur (20/12) : promotion vers directeur sportif : oui ; suivre le pilote à partir de « Binôme soudé » : oui, avec la décision dans la boîte de réception ; liste des vrais ingénieurs : validée ; histoire commune Hammilton–Bonington : oui.

**Code**
- Promotion : `candidatPour` (`humain/contrats.ts`) accepte un ingénieur de piste au poste de directeur sportif (leadership ≥ 14, 40 ans ou plus depuis D-346). Le marché le juge sur son niveau **attendu à ce poste** (`niveauReconverti`, `carriere/profil.ts`), pas sur ses notes de réglage et d'analyse.
- Bonus de binôme au recrutement : raison « binôme déjà formé » dans `scoreCandidat` (titulaires en place et titulaires déjà signés pour la saison suivante).
- L'ingénieur suit son pilote : `suivreSonPilote` (`marche/personnel.ts`), à chaque tour du marché. Candidature par la commande commune ; réponse de l'IA (offre avec remplacement de son ingénieur le plus faible, ou refus inscrit) ; pour le joueur, une proposition « L'engager / Refuser » dans le marché et les décisions en attente (`propositionsPersonnel`, champ `suitPilote`).
- Vrais binômes : `data/grille-2026/binomes.csv` (validé au chargement : titulaire et ingénieur actifs dans la même écurie, chacun une seule fois), 7 ingénieurs ajoutés à `personnes.csv`. Synergie de départ = min(85, 10 + 15 × saisons ensemble).
- Fiche d'un ingénieur : « A déjà travaillé avec X (palier) ».
- Coefficients : `src/engine/balance/ingenieurs.ts` (`CARRIERE_INGENIEUR_PISTE`, `SUIVRE_PILOTE`, `BINOMES_REELS`).

**Attributs lus** : `competences.leadership` (déjà lu ailleurs), âge, synergie (déjà), `traits.ambition`, `traits.loyaute`, affinité et confiance (déjà). Aucun attribut nouveau.

**Constat de la mesure** (16 graines × 10 saisons) : seul un ingénieur **en poste** est promu, jugé sur son niveau attendu au poste ; malgré cela, 196 promotions en 160 saisons (≈ 1 par saison sur la grille), souvent dès la 1re saison pour les vrais ingénieurs, qui quittent leur binôme. 20 ingénieurs ont voulu suivre leur pilote, 2 refus d'IA. Options soumises au porteur (rapport § 4.1).

Tests : `tests/ingenieurs-lot3-d341.test.ts`. Mesure : `docs/rapports/d340-342/rapport.md`.
