# Lot 3 — Annonces corrigées par l'expérience (conception, 22/12/2026, À RELIRE)

Mode autonome (D-353). Rattaché à D-348 (EN VEILLE) et à D-321.

## 1. Problème

L'écran « Nouvelle pièce » annonce un gain de rang ou d'indice pour un projet. Mesure D-348 : en aérodynamique, l'annonce vaut en moyenne
environ ×0,81 du gain réel une fois la pièce montée, avec un outil qui compare à la pièce installée. Avec la référence de l'écran (D-321,
version déjà en route), on obtient ×1,08. La vraie perte vient des « versions en route » : leur estimation est trop optimiste, parce
qu'on garde les meilleures estimations bruitées, et elles ne sont jamais montées.

Une correction directe de l'estimation (correction A) a été mesurée. Sur 32 graines, les dynasties passaient de 1 à 5. Sur 64 graines,
on obtenait 5 contre 5, donc du hasard. Le porteur a choisi de ne pas la publier.

## 2. Deux étapes

### Étape A — variante « durée attendue seule »

- Seule la durée attendue du projet entre dans `ressourcesPrevues` ; le pôle aéro plein et la soufflerie conseillée n'y entrent pas.
- Elle change le choix de pièce de l'IA dans environ 2 % des décisions (correction A : 5 %).
- Mesure obligatoire avant toute décision : 64 graines × 10 saisons, avant/après, dynasties en tête, tous les indicateurs (D-076).
- Publication seulement si les dynasties ne montent pas au-delà du hasard. Le seuil reste à fixer avec la mesure.
- Sinon, on reste EN VEILLE et on passe à l'étape B seule.

### Étape B — « Rendement constaté de vos projets » (affichage)

- Au lancement d'un projet, on garde l'annonce faite à l'écran : efficacité attendue, sur le projet puis sur la pièce produite. C'est un
  champ facultatif, `annonceLancement`.
- À la fin de la conception, on la compare à l'estimation du responsable (`estimee`). Le joueur connaît déjà ces deux chiffres : on ne
  révèle aucune vérité cachée (`efficacite` reste invisible).
- L'écran « Nouvelle pièce » affiche par pôle, sur les 10 dernières pièces au plus : « vos projets ont donné en moyenne N % de
  l'annonce ». Cette ligne apparaît après 3 pièces au moins.
- Effet attendu : le joueur apprend à corriger les annonces trop optimistes. L'IA ne lit pas ce chiffre, ses règles restent les mêmes.
- Format de sauvegarde : le champ est facultatif. Une ancienne pièce n'en a pas et n'entre pas dans la moyenne. Le numéro de version
  monte quand même, avec une migration sans effet et son test (règle de CLAUDE.md).

## 3. Ce que ce lot ne fait pas

- Il ne change pas l'estimation de l'IA sans mesure.
- Il ne montre aucune efficacité réelle.
- Il ne rouvre pas D-321.
