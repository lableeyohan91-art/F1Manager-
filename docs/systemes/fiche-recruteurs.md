# Fiche — Recruteurs (scouts) (D-249, mise en œuvre la nuit du 01/12 avec le feu vert du porteur)

Origine : porteur, 01/12 : « il me semble qu'il nous manque des scouts : pour rechercher les jeunes pilotes, ou même le staff ; deux
semblent importants, ajoute-les ».

## Avant

Le jeu avait des **missions de repérage** (phase 6b-2, 26 semaines, 0,05 M€) qui font connaître le vrai potentiel d'une personne,
avec une capacité fixée par le département recrutement ; **personne ne les menait** et **aucun écran ne permettait au joueur d'en
lancer** (seule l'IA s'en servait).

## Ce qui est fait

- Deux postes : **recruteur pilotes** et **recruteur staff** (un de chaque par écurie), compétences **détection** et **réseau**,
  salaires 0,2 à 0,6 M€, courbe d'âge du personnel, présents sur le marché comme le reste du staff.
- **Effet** (`RECRUTEURS`, balance/juniors.ts) : pendant une mission, la connaissance progresse de gain × (0,6 + 0,045 × détection)
  si le recruteur concerné existe (≈ × 1,05 à 10, × 1,5 à 20), × 0,7 sans recruteur ; chaque recruteur ajoute une mission simultanée.
  Le recruteur pilotes compte pour les cibles pilotes, le recruteur staff pour les autres.
- **Écran** : sur la fiche d'une personne d'une autre écurie ou libre, carte « Repérage » (connaissance actuelle, recruteur concerné,
  bouton « Lancer un repérage », motif si impossible).
- Rôle de chaque poste affiché sous l'emploi.

## Limites, à mesurer

- La compétence **réseau** n'est encore lue par aucune formule (CLAUDE.md : un attribut non lu ne devrait pas exister). Proposé :
  elle élargirait le vivier de jeunes proposés (découverte de talents inconnus) ; à valider, sinon à retirer.
- L'IA lance des missions seulement sur des pilotes (comme avant) ; pas encore sur le personnel.
- Les parties déjà commencées n'ont pas de recruteurs : le poste est vacant et se pourvoit au marché (réservoir de candidats).
