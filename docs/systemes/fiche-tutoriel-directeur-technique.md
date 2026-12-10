# Fiche de conception — tutoriel du directeur technique (D-313)

Statut : **VALIDÉE** (10/12/2026, réponses du porteur et option A au § 7). Suite du tutoriel du directeur sportif (D-303, D-310, D-312).

## 1. Intention du porteur (10/12/2026)

> « Une fois qu'on a choisi le pilote, je voudrais que notre directeur sportif passe la main au directeur technique. […] Il nous amène à
> l'usine […] une présentation des stocks actuels de la voiture et nous invite à fabriquer un stock supplémentaire […] une pièce
> supplémentaire pour chaque voiture. Une fois que c'est fait, il nous invite à faire notre premier développement. Il nous explique le
> concept, nous guide sur le premier : on a du retard sur l'aileron avant […] investir des heures de soufflerie. […] Synthétiser et
> laisser le joueur jouer au sein de chaque étape. »
>
> « Le but, c'est pas d'intégrer des nouvelles mécaniques, c'est de présenter au mieux les mécaniques existantes. »

**Règle de cette fiche : aucune règle du moteur ne change.** Seuls des textes, des cases encadrées et l'ordre du tutoriel changent.

## 2. Ce qui existe aujourd'hui (vérifié dans une partie neuve, Audy)

| Point | État actuel |
|---|---|
| Directeur technique | James Kay (Audy). Pas de portrait dédié : portrait généré, comme les autres personnages. |
| Stock au départ | Chaque pièce (6 types) : **1 montée sur chaque voiture + 1 en réserve** pour les deux (règle D-238, « 3 pièces de chaque », décidée par le porteur). |
| Casse en cas d'accident | Aileron avant 85 %, suspensions 50 %, aileron arrière et fond plat 35 %, pontons 20 %, châssis 10 %. Sans réserve : réparation d'urgence, pièce moins efficace. |
| Fabrication | Écran Technique → Fabrication. Normale : 15 jours par pièce. Aileron avant : 0,23 M€ pièce. Une commande à la fois par pièce. |
| Développement | Écran Technique → Nouveau projet, en 4 étapes : pièce, **essais (soufflerie : peu / normale / beaucoup)**, priorités, équipe et lancement. |
| Point faible | Aileron avant, 10ᵉ sur 11 : l'exemple du porteur correspond à la réalité du jeu (le texte le calcule, il changera si les données changent). |
| Calendrier | Partie au 1ᵉʳ janvier 2027 ; premier Grand Prix le 21 mars : environ 10 semaines. |

**Contrainte découverte** : à la première semaine (moment où le tutoriel s'affiche), **le budget de l'année n'est pas encore ouvert**
(il l'est au premier « Continuer »). Toute fabrication ou tout projet est donc refusé en semaine 1. Le moteur ne doit pas changer
(consigne du porteur) : c'est **l'ordre du tutoriel** qui en tient compte (§ 3).

## 3. Déroulé proposé

Principe repris de D-312 : une seule bulle plein écran par personnage, ensuite le joueur a la main et un bandeau discret le guide ;
l'étape suivante vient seule quand il a fait l'action.

**Directeur sportif (inchangé jusqu'à l'offre).** Accueil, puis choix du pilote et offre (D-312).

1. *Bandeau du directeur sportif, après l'offre* : « Offre envoyée à X. Il répondra dans les semaines qui viennent. Clique sur
   « Continuer » : le temps avance. James Kay, notre directeur technique, t'attend à l'usine. » Case encadrée : « Continuer ».
   La visite des écrans du bureau (6 bulles sans action) est **retirée** (voir question 2).

**Directeur technique (après le premier « Continuer », semaine 2, budget ouvert).**

2. *Bulle (la seule à cliquer « Suivant »)*, écran Technique : « Moi, c'est James Kay, directeur technique. Bienvenue à l'usine. Le
   premier Grand Prix est le 21 mars. D'ici là, deux choses : des pièces de rechange, et rattraper notre retard sur l'aileron avant. »
3. *Bandeau*, écran Fabrication, aileron avant sélectionné, case encadrée : la commande. « Notre stock : chaque pièce est montée sur
   les deux voitures, avec une seule de rechange pour les deux. Au premier accident, l'aileron avant casse presque à coup sûr (85 %).
   Fabriques-en un de plus : approche normale, 15 jours, il sera prêt bien avant Melbourne. » → attend une fabrication lancée.
4. *Bandeau* : « Commandé. Tu peux faire pareil pour les autres pièces quand tu veux : les suspensions cassent aussi souvent. Passons
   au développement. » Bouton « Développer l'aileron avant ›».
5. *Bandeau*, écran Nouveau projet ouvert sur l'aileron avant, étape « Essais », case encadrée : la soufflerie. « Développer une pièce :
   nos ingénieurs la redessinent, la soufflerie la teste. On est 10ᵉ sur 11 sur l'aileron avant : mets « Beaucoup » de soufflerie,
   elle aura plus d'heures que les autres projets. Suis les étapes et lance le projet. » → attend un projet lancé.
6. *Bulle de fin* : « Projet lancé : il sortira dans N semaines. Une fois conçu, il faudra le fabriquer, comme tout à l'heure. Le reste
   (calendrier, finances, messages), tu le découvriras en jouant ; le bouton « Continuer » s'arrête dès qu'une décision t'attend.
   Bonne saison ! » Bouton « C'est parti ».

Bilan : **2 bulles à cliquer** (2 et 6), **4 bandeaux** où le joueur agit. La recherche (pour les saisons suivantes) n'est pas
guidée : une phrase dans la bulle 6 peut la citer (question 3).

Sans baquet à pourvoir (autre départ, sans pilote à choisir) : le directeur sportif dit la même phrase (étape 1) dès l'accueil.

## 4. Ce qui change dans le code (interface seulement)

- `src/ui/jeu/Visite.tsx` : étapes du directeur technique, nouvelles attentes « fabrication lancée » et « projet lancé » (lues dans
  le monde : fabrications et projets de l'écurie), attente « semaine passée ». La tuile et le bandeau montrent la personne qui parle
  (aujourd'hui : toujours le directeur sportif).
- `Fabrication.tsx`, `Voiture.tsx`, `Gestion.tsx` : marques `data-visite` sur les cases à encadrer ; ouverture de l'écran Fabrication
  sur une pièce donnée (l'écran Nouveau projet sait déjà s'ouvrir sur une pièce).
- Le bouton « Continuer », aujourd'hui grisé pendant la visite, est utilisable à l'étape 1.
- Test `tests/visite-tutoriel.test.ts` mis à jour ; vérification au navigateur (téléphone) avec captures.
- Aucune règle du moteur, aucun coefficient, aucune sauvegarde ne change : pas de mesure d'équilibrage nécessaire.

## 5. Critique

- **Ta proposition de départ « pile 2 pièces »** contredit la règle actuelle (3 de chaque, ta décision D-238) et serait une nouvelle
  règle pour toutes les écuries : je ne la retiens pas, conformément à ta consigne. Le tutoriel dit la vérité : une seule réserve pour
  deux voitures, et propose d'en ajouter une.
- **Fabriquer « une pièce pour chaque voiture » sur les 6 pièces** = 6 commandes, soit 6 fois le même geste : trop long pour un
  tutoriel. On guide la plus utile (aileron avant), on dit que les autres se font pareil.
- Retirer la visite des écrans du bureau supprime aussi les explications du calendrier, des finances et des messages. Elles restent
  disponibles dans chaque écran, mais un joueur ne les lira plus au départ (question 2).

## 6. Questions au porteur

1. **Moment** : le directeur technique arrive après le premier « Continuer » (semaine 2), parce que le budget n'est pas ouvert avant.
   D'accord ?
2. **Visite du bureau** (6 bulles : bureau, équipe, voiture, calendrier, finances, messages) : (a) supprimée, une phrase dans la bulle
   de fin ; (b) gardée, après le directeur technique ; (c) réduite à 1 ou 2 bulles.
3. **Recherche** (préparer les saisons suivantes) : une phrase dans la bulle de fin, ou rien pour l'instant ?
4. **Image** : bulle d'arrivée du directeur technique sur l'écran Technique (comme maintenant), ou une image d'usine plein écran
   (à générer : je peux écrire le prompt) et un portrait dédié du directeur technique ?

## 7. Réponses du porteur et déroulé retenu (10/12/2026)

Réponses : 1 oui (après le premier « Continuer ») ; 2 (a) visite du bureau supprimée ; 3 une phrase sur la recherche ; 4 écran
Technique pour l'instant.

**Découverte en codant** : le développement est **délégué par défaut** au directeur technique (`DELEGATION_RECHERCHE_DEFAUT`, phase 8b) :
au premier « Continuer », il lance seul 5 projets, dont l'aileron avant, et tant que la délégation est active le joueur ne peut ni lancer
un projet ni régler la soufflerie. Trois options ont été proposées ; le porteur a choisi **l'option A** :

1. (directeur sportif, bandeau) offre envoyée → « je te présente James Kay » ;
2. (directeur technique, bulle, semaine 1) présentation et **question : « le développement, tu le pilotes ou tu me le laisses ? »**
   (boutons « Je le pilote » / « Je te le laisse » = commande existante `joueur.deleguer`) ;
3. (bandeau, « Continuer » encadré et seul utilisable) le budget est fixé après la première semaine : « Continuer » avance d'une semaine ;
4. (bandeau, Fabrication, aileron avant) stock et commande de 2 exemplaires, attend la fabrication lancée ;
5. si le joueur pilote : (bandeau, Nouveau projet ouvert sur la pièce la plus en retard) soufflerie « Beaucoup », attend le projet lancé ;
   si délégué : (bandeau, Projets en cours) présentation de ses projets, bouton « Suite » ;
6. (bulle de fin) durée du projet, la recherche en une phrase, « Continuer », retour du directeur sportif à la réponse du pilote.

La visite garde son étape pendant le « Continuer » (état tenu par l'écran de jeu). Une dépêche de presse peut s'afficher après la
semaine : le joueur la ferme, le bandeau est dessous. Vérifié au navigateur (téléphone, deux chemins, 0 erreur).
