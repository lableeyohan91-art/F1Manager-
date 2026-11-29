# Fiche de conception — suites du bilan de joueur « 10 saisons avec Audy » (D-216)

> Statut : **VALIDÉE** le 29/11 (D-216), sauf E1 (relance automatique de la meilleure pièce : refusée, « trop facile »). B1 précisé par le porteur : un contrat en cours ne se rompt jamais seul ; l'écurie intéressée fait une offre financière à l'écurie employeuse, qui accepte ou refuse. Valeurs PROVISOIRES (D-120).
> Source : bilan de joueur du 29/11 (doc « APEX Manager : 10 saisons avec Audy »). Le porteur a écarté une proposition : des décisions
> demandées pendant les courses **simulées** (ligne 6 des priorités du bilan) — elle n'est pas reprise ici.
> Les bugs et textes du bilan sont déjà corrigés (CHANGELOG, « Corrigé (bilan de joueur) »).

## Ce que le bilan dit, en une phrase

La remontée et les changements de règlement sont le meilleur du jeu ; ce qui gâche l'expérience, c'est le **marché et les contrats** (on
perd des gens sans être prévenu ni consulté, les stars viennent trop facilement) et un **milieu de partie administratif**.

## A. Une boîte de réception du marché (recommandé, priorité 1)

- Un message, et un **arrêt du bouton « Continuer »**, quand : une offre est acceptée, refusée ou expire ; un de vos pilotes ou
  responsables est approché par une autre écurie ; un contrat signé tombe (retraite, départ) ; un contrat de votre écurie est racheté.
- Rien de nouveau dans le moteur : ces faits existent (événements) ; c'est l'arrêt et l'affichage qui manquent.

## B. Respecter les décisions du joueur (recommandé, priorité 1)

1. **Rachat d'un de vos pilotes** (cas Sørensen, parti chez un rival en fin 2029 alors que vous gériez les pilotes) : quand vous gérez
   le domaine, une écurie qui veut racheter un de vos contrats vous fait une **offre de rachat** (demande à décider : accepter
   l'indemnité ou refuser). Refuser garde le pilote ; il peut en être déçu (souvenir), selon son envie de partir.
   **Question : la clause de rachat signée dans un contrat s'impose-t-elle quand même (comme en vrai), ou toujours votre accord ?**
2. **Personnel délégué** (cas du directeur technique de niveau 18 remplacé par un 16) : la délégation ne remplace plus quelqu'un que
   vous avez recruté vous-même ; pour les autres, elle **propose** le remplacement (décision à valider) au lieu de le faire.

## C. Recruter une star doit coûter cher à une petite écurie (priorité 2)

Aujourd'hui, Lando Noris accepte en une semaine de rejoindre la dernière écurie, moins payé. Proposition :
- le **prestige et les résultats récents** de l'écurie pèsent davantage dans la décision d'un pilote de haut niveau ;
- un pilote nettement au-dessus de l'écurie **exige plus** : salaire au-dessus de sa valeur, statut de numéro 1, durée courte ;
- négociation en plusieurs tours (contre-proposition) plutôt qu'un oui immédiat.
Mesure avant / après obligatoire (D-076) : part des stars qui rejoignent le fond de grille, effet sur la remontée (le meilleur moment du
bilan ne doit pas disparaître).

## D. Marché plus lisible (fait en partie)

- Fait : chaque pilote affiche « a signé avec X pour 2028 », « sous contrat avec X », et l'indemnité estimée.
- Proposé : une case **« masquer ceux qui ont déjà signé »** dans la liste des cibles.

## E. Moins de clics répétitifs (priorité 2)

1. Option **« relancer automatiquement la pièce la plus rentable »** quand une équipe de conception se libère, tout en gardant la main
   sur la recherche (aujourd'hui : tout déléguer ou tout faire soi-même).
2. En janvier, un écran **« prolonger le personnel clé »** : une seule page avec toutes les prolongations, l'avis de l'équipe, et un bouton
   « suivre tous les avis ».

## F. Rattrapage en cours de saison (priorité 2)

Aujourd'hui, tout contrat signé prend effet la saison suivante : un départ subi se paie une saison entière. Proposition : un pilote ou un
responsable **sans contrat** peut rejoindre l'écurie **tout de suite** (remplaçant d'urgence), au salaire négocié ; les autres continuent
de prendre effet la saison suivante.

## G. Course en direct : aucune proposition reçue en mode « Assisté » (à vérifier comme un bug)

Le joueur n'a reçu aucune des 4 propositions annoncées sur 2 courses regardées. Je mesure d'abord (nombre de propositions par course en
mode assisté, sur 50 courses) : si c'est presque toujours zéro, c'est un défaut à corriger, pas une règle à changer.

## H. À mesurer seulement, sans changement pour l'instant (D-095)

- **Début plat** : en 2027, les 4 grandes écuries font 437 à 516 points, les 7 autres moins de 70.
- **Sponsors qui ne suivent pas le succès** : meilleure offre 18,8 M€ quand l'écurie est dernière, 11,7 M€ quand elle est vice-championne.
Ces deux points relèvent de l'équilibrage : je les mesure et les documente pour la grande campagne d'équilibrage.

## Questions au porteur

1. **A** (boîte de réception + arrêt de « Continuer ») : d'accord ?
2. **B1** : la clause de rachat d'un contrat s'impose-t-elle (réaliste), ou faut-il toujours votre accord ?
3. **B2** : la délégation du personnel ne touche plus à vos recrues, et propose au lieu de décider pour les autres : d'accord ?
4. **C** (stars plus exigeantes avec les petites écuries) : d'accord, avec mesure avant / après ?
5. **D, E, F** : d'accord pour les trois ?
6. **G** : d'accord pour vérifier d'abord, et corriger si c'est un défaut ?

## 7. Réalisation (29/11)

- **A, B1, D faits** : voir `docs/rapports/d-216/rapport-b1-a.md` (règles, mesures avant / après, points défavorables).
- Règle de l'IA face à une offre de rachat (`RACHAT_EMPLOYEUR`, provisoire) : elle garde ses piliers (meilleur pilote ; personnel de
  niveau ≥ 15), sauf crise financière. Attributs lus : niveau de métier, état de crise des finances.
- **B2, C, E2, F, G faits** : voir `docs/rapports/d-216/rapport-b2-c-e2-f-g.md` (G : pas un défaut, 2,2 propositions par course). D-216 terminé, sauf E1 (refusé).
