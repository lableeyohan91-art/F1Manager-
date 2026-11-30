# Fiche — consignes de course et stratégie adaptable (D-234)

> Statut : **VALIDÉE par délégation** (porteur, nuit du 30/11 : « carte blanche », « chaque consigne doit avoir un vrai effet », « la
> stratégie qui s'adapte en course… ça doit apparaître d'ici demain »). Référence : captures de F1 Manager envoyées par le porteur (on
> reprend l'organisation et les choix, pas l'apparence ni les termes). Valeurs PROVISOIRES (D-120) ; mesures dans
> `docs/rapports/consignes-course/`.

## Ce qui existait
Quatre consignes à trois niveaux (conduite, pneus, carburant, batterie), charge de carburant, arrêts et pneus en direct, stratégie de
départ choisie (D-208), consigne d'équipe. La batterie (réserve de 4 unités) ne servait qu'aux duels en mode « agressive ».

## Ce qui est ajouté (moteur)
1. **Allure** (interface) : 5 niveaux = combinaisons existantes conduite × pneus (Attaque = agressive/agressive … Conservation =
   conservatrice/conservatrice). Aucune règle nouvelle.
2. **Batterie** : deux modes de plus. *Déploiement* : −0,15 % du tour tant que la réserve couvre 1,5 unité par tour, pas de recharge ;
   *Récupération* : +0,14 % du tour, recharge × 3. « Conservatrice » devient la recharge douce. **Assistance aux duels** (`duel`) : la
   batterie sert aux attaques et défenses ; active par défaut pour toutes les voitures (après mesure : seule, elle gagnait sans
   contrepartie).
3. **Tactiques** (`TACTIQUES`) : agressivité en dépassement (forte : +6 points de probabilité, +4 % d'accrochage si raté ; basse : −4
   points, n'attaque que plus rapide) ; approche défensive (toujours : +10 points de défense, −0,12 s et un peu d'usure par attaque
   repoussée ; rythme : −8 points, rien à perdre).
4. **Plan restant** (ordre `planRestant`) : en course, nouvelle fin de course (pneus actuels encore N tours, puis relais), validée sur les
   tours restants ; bloque la décision automatique du stratège pour ce tour.
5. **Plans A à D** (commande `course.plans`) : jusqu'à 4 plans par pilote, chacun validé comme une stratégie de départ ; lectures
   `evaluerPlans` (temps estimé, écart), `vieEstimee` (frise d'usure), `adapterPlan` (modèle appliqué aux tours restants).
6. **Bug corrigé** : sous neutralisation, le relais ne vieillissait pas (le « sinon » était resté dans un commentaire).

Mêmes commandes et mêmes règles pour l'IA ; l'IA n'utilise pas encore les nouvelles options en course (piste : la grande campagne).
Format : champs optionnels seulement (absents = comportement d'avant) ; pas de migration nécessaire.

## Interface
Fenêtre « Commandes » à 4 onglets (effets réels affichés : secondes par tour, usure, consommation, recharge) ; cartes pilotes à 5 tuiles ;
fenêtre « Stratégie » (frise, fenêtres d'arrêt, plans A à D, passer au plan, fin de course éditée) ; fiche du circuit.

## Reste à étudier
Voir `docs/rapports/consignes-course/a-etudier.docx` (vibreurs, air propre, problèmes annoncés, confiance du pilote, températures…).
