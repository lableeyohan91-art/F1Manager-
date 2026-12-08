# Rapport D-289 — Retrait de l'ancien modèle de course

Date : 08/12/2026. Statut : VALIDÉE (porteur : « ok vasy fais l'ancien modèle de course »).

## Ce qui est retiré

- La fonction `courirTours` : la course « au temps total » de la phase 13a. Elle tournait encore avant chaque course, sans rien décider.
- Les paramètres d'expérience `course.tours` et `course.piste`, qui permettaient de revenir à ce modèle. Aucun outil ni test ne s'en servait.
- Les six champs qu'il écrivait dans le résultat : pneus, carburant, batterie, consignes, arrêts, tours. Aucun écran ne les affichait. Le champ « stratégie » est toujours écrit, par la course sur la piste.
- Deux coefficients qu'il était seul à lire : `RESSOURCES.rechargeForcee` et `CARBURANT.panneSeuil`.
- Les tests de l'ancien modèle. L'outil `tools/banc-pilotes.mts` utilise maintenant le coût de la stratégie.

## Ce qui reste

Usure des pneus, coût des relais, choix de la stratégie, équipe des stands, consignes : tout cela sert à la course sur la piste.

## Contrôle

- `empreinte.mts` enregistre tous les résultats de course sur 2 graines × 2 saisons (82 Grands Prix), en enlevant les six champs retirés.
- Avant et après : **contenu identique**. Seul l'ordre des champs dans le fichier change, parce que « stratégie » n'est plus écrit deux fois.
- Format de sauvegarde inchangé : une ancienne sauvegarde garde ses vieux champs, qui sont simplement ignorés.
- Équilibrage : non relancé, puisque les résultats sont identiques.
