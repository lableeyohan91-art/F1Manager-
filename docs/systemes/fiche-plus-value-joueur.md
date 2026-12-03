# Fiche — Plus-value du joueur face à l'IA (03/12/2026)

Statut : **proposition, à valider par le porteur** (D-260, À DISCUTER). Aucun code avant validation.

Demande du porteur (03/12) : « la priorité numéro 1, c'est que le joueur ait une plus-value par rapport à l'IA ; s'il simule tout et
qu'il a les mêmes résultats que s'il joue, ce n'est pas fou. Il me faut des solutions, sur les autres points aussi. »

## 1. Constat mesuré

| Mesure | Résultat |
|---|---|
| Joueur contre IA, Audy et Alpine (4 graines × 6 saisons) | Un joueur attentif ne fait **pas mieux** que l'IA ; un joueur qui ne fait rien finit dernier |
| Campagne G rejouée (Haas, 8 graines × 20 GP, une décision à la fois) | **Toutes** les décisions de course font perdre des points face à l'automatique |
| — batterie dépensée au contact, rechargée sinon | −22 % de points (mieux 17 % des courses, pire 36 %) |
| — arrêt pendant une neutralisation | −9 % (mieux 8 %, pire 16 %) |
| — undercut quand on est bloqué | −20 % (mieux 16 %, pire 25 %) |
| — déploiement de la batterie au contact, neutre sinon | −38 % (mieux 14 %, pire 39 %) |
| Erreurs de développement de l'IA (prototype), l'écurie suivie en étant exemptée | **+19 à +34 points par saison** (seul levier net) |
| Audy course par course (3 graines × 4 saisons) | La voiture ne progresse presque pas **pendant** une saison ; le gain arrive l'hiver |

## 2. Causes

1. **On a rendu automatiques les bons réflexes.** À chaque banc, quand une consigne gagnait, on l'a soit neutralisée, soit donnée à
   tout le monde (ex. l'assistance batterie en duel, active par défaut pour toutes les voitures depuis le 30/11). Résultat : le pilotage
   automatique fait déjà ce qu'un bon joueur ferait, et une décision manuelle ne peut que faire pareil ou pire.
2. **Les consignes ont été calées « neutres en moyenne ».** Chacune gagne sur certains circuits et perd sur d'autres, mais le joueur n'a
   pas l'information pour savoir où : il joue à l'aveugle.
3. **Le stratège automatique réagit vite et bien** (arrêts sous neutralisation, undercuts) : une décision du joueur arrive en double ou
   à contretemps.
4. **L'IA ne se trompe jamais en développement** : avec les mêmes outils, le joueur ne peut au mieux qu'égaler.
5. **Le joueur ne voit pas ce que ses choix rapportent** : même quand il gagne une place, rien ne le lui dit.

## 3. Règle de conduite (inchangée)

Mêmes règles pour le joueur et l'IA, aucun bonus caché (CLAUDE.md). La plus-value doit venir de trois sources honnêtes :
- **l'information** : le joueur lit ce que l'écran lui montre et adapte au contexte, l'IA applique une règle générale ;
- **la compétence du personnel** : toute décision prise par un membre du personnel (IA ou domaine délégué par le joueur) dépend de sa
  compétence et peut être fausse ; une décision prise par le joueur est la sienne ;
- **la visibilité** : le joueur voit l'effet de ses choix.

## 4. Solutions proposées

### A. En course : redonner de la marge au joueur

- **A1. Consignes qui dépendent du circuit, et l'information pour le savoir.** Chaque circuit a déjà ses sensibilités (usure, chaleur,
  dépassement). L'ingénieur affiche avant la course un conseil lisible (« ici, économiser les pneus paie ; la batterie compte peu »).
  L'automatique applique la consigne neutre, sauf si son directeur sportif est compétent (probabilité selon la compétence stratégie).
  Effet attendu : le joueur qui lit le conseil gagne sur les circuits marqués.
- **A2. Un stratège IA réaliste, selon sa compétence.** Sous neutralisation et pour l'undercut, l'automatique décide avec un délai et une
  erreur liés à la compétence du directeur sportif (ces paramètres existent déjà : lecture, bruit, délai météo). Un bon directeur sportif
  reste bon ; un moyen réagit parfois un tour trop tard. Le joueur attentif peut alors faire mieux qu'un stratège moyen.
- **A3. Batterie : l'assistance en duel n'est plus gratuite.** Elle reste active par défaut, mais elle vide la réserve à chaque duel,
  même inutile. Garder sa batterie pour les 5 derniers tours ou pour une vraie attaque devient un vrai choix du joueur.
- **Objectif chiffré** (campagne G, 8 graines) : joueur attentif **+10 % de points au moins** face à l'automatique, mieux dans 25 à 35 %
  des courses, pire dans 15 % au plus ; les profils « prise de risque » et « mauvais » restent nettement perdants.
- **Ordre** : A3 et A2 d'abord (petits changements, mesurables vite), puis A1 (demande un écran).

### B. En saison : l'IA se trompe comme un humain

- **B1. Activer les erreurs de développement pour toute décision prise par le personnel**, IA comme domaines délégués du joueur, selon
  la compétence du pôle (réglage mixte, pour ne pas creuser la hiérarchie). Le joueur qui décide lui-même échappe à ces erreurs ; s'il
  délègue, son équipe se trompe autant que les autres.
- Mesuré : +19 à +34 points par saison pour l'écurie qui ne se trompe pas. Objectif : **+10 à +20 %** de points pour le joueur
  attentif face à l'IA, avec la hiérarchie des 10 saisons (champions différents, séries) qui reste dans les bornes actuelles.
- Réserve : il faut que l'erreur se **voie** (message « votre directeur technique a misé sur le mauvais concept »), sinon le joueur ne
  comprend pas pourquoi les autres stagnent.

### C. Montrer ce que les décisions rapportent

- **C1. Après chaque course** : une ligne « Vos décisions : +2 places par rapport au plan automatique » (ou −1). Calcul : la course est
  rejouée sans les ordres du joueur, avec les mêmes tirages (comme la campagne G). Rien n'est modifié dans le monde.
- **C2. En fin de saison** : bilan « ce que vous avez décidé vous-même » (pièces, moteur, pilotes) et ce que cela a donné.
- Sans C, même une vraie plus-value reste invisible : à faire avec A.

### D. Développement en cours de saison

Les graphiques Audy montrent qu'une voiture ne progresse presque pas pendant la saison. En F1, une écurie qui développe bien gagne
des places en cours d'année : c'est un levier naturel pour le joueur (choisir les bonnes évolutions). Proposition : **mesurer d'abord**
le rang de la voiture entre les 5 premières et les 5 dernières courses de chaque saison (toutes écuries, 10 graines), puis, si l'écart est
quasi nul, relever l'effet des évolutions apportées en cours de saison.

### E. Points en suspens de la nuit

- **E1. Découvertes** : base 0,02 → 0,008 (visée ≈ 2 par saison au lieu de 5), puis remesurer.
- **E2. Effort moteur** : remesurer avec 30 parties par case (après la correction du plafond) ; si l'effort maximal reste le pire de
  plus de 0,5 place, baisser son coût ou relever l'avance qu'il donne.
- **E3. Grande campagne** : joueur contre IA avec 10 graines au moins (le bruit est de ± 15 points par saison avec 4 graines).

## 5. Ordre conseillé et mesures de contrôle

1. A3 + A2, puis campagne G (objectif : joueur attentif ≥ +10 %).
2. C1 (le joueur voit l'effet de chaque course).
3. B1, puis joueur contre IA 10 graines (objectif +10 à +20 %, hiérarchie stable).
4. A1, D, E1, E2.

Chaque étape : rapport avant/après dans les mêmes conditions, tous les indicateurs, défavorables compris (D-076).

## 6. Questions au porteur

1. D'accord pour que les **domaines délégués** se trompent aussi (le joueur qui délègue a des résultats « moyens », celui qui décide a
   une chance de faire mieux, ou pire) ?
2. Quelle plus-value vise-t-on pour un joueur attentif : **+10 %** de points (sensible mais modeste), ou plus ?
3. D'accord pour la ligne « Vos décisions : +2 places » après chaque course (elle peut aussi afficher un chiffre négatif) ?

### Réponses du porteur (03/12)

1. **Oui** : les domaines délégués se trompent aussi, selon la compétence du personnel (même règle que l'IA).
2. **Oui** : objectif **+10 %** de points pour un joueur attentif face à l'automatique et face à l'IA.
3. **Non** : pas de ligne « Vos décisions : ±N places » après chaque course. C1 est abandonné ; C2 (bilan de fin de saison) reste à discuter.
