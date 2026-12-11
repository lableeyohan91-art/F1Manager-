# Fiche de conception D-325 : fiche de la personne et négociation du contrat (inspirées de FM)

Statut : **VALIDÉE** le 11/12/2026 (porteur : « Ok pour A, 2e pilote maintenant, primes plus tard, plancher ok »). Réalisée en version 1.94 : voir § 8.

Demande du porteur (11/12/2026, avec 6 captures de Football Manager) :
- cliquer une personne ouvre sa fiche ;
- ce qu'on voit des notes dépend de ce qu'on sait d'elle : on connaît un peu, on voit une estimation ; on ne connaît pas, on ne voit rien ;
- en haut à droite de la fiche, deux raccourcis : ouvrir le rapport, ou faire observer la personne ;
- un bouton « Faire une offre » directement sur la fiche ;
- si la personne est sous contrat, une première fenêtre pour l'offre à son écurie (indemnité, date d'arrivée) ;
- une étape où l'on parle du statut : 1er pilote, 2e pilote, ou pas de hiérarchie ;
- puis la fenêtre du contrat, avec la négociation ;
- le tout dans le thème visuel du jeu.

## 1. Ce qui existe déjà dans le moteur

| Besoin | Déjà là ? | Où |
|---|---|---|
| Connaissance d'une personne (0 à 100 %) | Oui | table `connaissances`, missions de repérage (D-249) |
| Potentiel en fourchette selon la connaissance | Oui | `potentielEstime` |
| Rapport du directeur sportif (pilotes) | Oui | `RapportsPilotes.tsx` (D-303) |
| Mission d'observation (26 semaines) | Oui | commande `recrutement.mission` |
| Offre à l'employeur (indemnité, refus avec prix annoncé) | Oui | D-216 B1, D-226 |
| Arrivée tout de suite ou saison suivante | Oui | champ `debut` |
| Salaire, durée, clause de sortie, n°1 | Oui | commande `marche.offre` |
| Contre-proposition (salaire demandé), 3 tours | Oui | statut `contre_offre`, `salaireDemande` |
| Agent et commission | Oui, mais invisibles à l'écran | phase 7c |
| Statut « 2e pilote » | **Non** : seulement n°1 oui/non | — |
| Primes (podium, victoire), augmentation annuelle | **Non** | — |
| Notes détaillées en fourchettes | **Non** : la fiche montre les vraies valeurs (et seulement pour ses propres employés) | — |

## 2. Un point qui pose problème : l'équité avec l'IA

Les écuries de l'IA lisent le **vrai niveau général** de chaque personne pour leurs décisions de marché. Si l'on cache ce niveau au joueur,
l'IA en saurait plus que lui. Cela contredit la règle « aucun bonus caché pour l'IA ».

Deux solutions :
- **A (recommandée)** : le niveau général reste public, comme des résultats de course que tout le monde voit. Seul le **détail** dépend de
  la connaissance : compétences, potentiel, personnalité. L'IA n'utilise pas ce détail pour recruter. Rien ne change dans la simulation.
- **B** : l'IA aussi ne voit que des estimations. C'est plus réaliste, mais cela change le moteur et l'équilibrage, et demande une campagne
  de mesures avant/après.

Remarque : en F1, un pilote titulaire court devant tout le monde chaque week-end. L'ignorance totale est plus crédible pour un junior ou un
ingénieur que pour lui. La proposition est donc un plancher de connaissance pour les pilotes de F1 (voir § 3).

## 3. La fiche (onglet « Profil »)

**En-tête**
- portrait, nom, poste, âge, nationalité ;
- situation : libre, ou sous contrat avec X jusqu'en N, et son salaire ;
- valeur sur le marché.

**En haut à droite**
- « Rapport » si le directeur sportif en a écrit un ;
- « Observer » : lance la mission de repérage, ou affiche « observation en cours (x %) » ;
- « Faire une offre » (bouton principal), sauf pour ses propres employés : on garde leurs actions actuelles (prolonger, libérer…).

**Corps** : les compétences du métier, affichées selon la connaissance.

| Connaissance | Affichage d'une note |
|---|---|
| Moins de 20 % | « ? », avec « Observation nécessaire » |
| 20 à 70 % | une fourchette, par exemple 12-16, qui se resserre avec la connaissance |
| Plus de 70 %, ou employé de l'écurie | la valeur exacte |

- La fourchette contient toujours la vraie valeur. Elle est tirée de façon déterministe, et ne change pas à chaque ouverture.
- **Plancher proposé** : un pilote titulaire de F1 est toujours connu au moins à 30 % (fourchettes larges, jamais « ? »).
- Le potentiel garde son affichage actuel (fourchette).
- La personnalité (traits) n'est montrée qu'au-delà de 50 %. En dessous : « Observation nécessaire ».

Les seuils ci-dessus iraient dans `src/engine/balance/`. Ce sont des réglages d'affichage, pas de la simulation.

## 4. Faire une offre : trois étapes, en fenêtres successives

**Étape 1, seulement si la personne est sous contrat : « Offre à son écurie »**
- indemnité proposée ;
- date d'arrivée (tout de suite si c'est possible, sinon la saison suivante) ;
- notes du directeur sportif : indemnité minimale, et prix annoncé après un refus.

Tout cela existe déjà, mais c'est aujourd'hui mêlé au formulaire unique.

**Étape 2, pilotes : « Statut dans l'équipe »**
- Choix proposé : 1er pilote / pas de hiérarchie / 2e pilote.
- Aujourd'hui, le moteur ne connaît que « n°1 promis » ou rien. « 2e pilote » serait une nouveauté (voir la question 2).

**Étape 3 : « Contrat », la négociation**
- **Colonne gauche** : résumé de la personne, budget restant (masse salariale, plafond), coût total de l'offre.
- **Centre** : une ligne par élément, avec − / + :
  - salaire ;
  - durée ;
  - clause de sortie ;
  - commission de l'agent (déjà dans le moteur, aujourd'hui calculée sans qu'on la voie).
- **Avertissements**, comme FM : « dépasse le budget », « en dessous de ce qu'il demande ».
- **Colonne droite** : l'agent (ou la personne si elle n'en a pas) parle.
  - Il dit ce que son client attend : une fourchette tirée de la valeur sur le marché.
  - Après une contre-proposition, il donne le chiffre demandé.
- **Boutons** : « Proposer les conditions » et « Annuler ».

Différence avec FM : la réponse ne vient pas tout de suite. Elle vient dans les semaines qui suivent, comme aujourd'hui, avec jusqu'à
3 tours. Une réponse immédiate changerait le rythme du marché pour le joueur et pas pour l'IA.

## 5. Téléphone et PC

- Le jeu se joue en paysage sur téléphone (915 × 412).
- Les trois colonnes de FM ne tiennent pas en largeur utile. Sur téléphone, le résumé de gauche devient un bandeau replié, et l'agent devient
  une bulle sous les lignes du contrat.
- Sur PC, la disposition reprend les trois colonnes.
- Le thème reste celui du jeu (sombre, accent vert-jaune, cartes arrondies).

## 6. Découpage proposé

- **Lot 1, interface seule, simulation inchangée** (empreinte identique) : la fiche (§ 3, solution A) et les trois étapes (§ 4) avec
  les éléments qui existent déjà. Statut : n°1 ou pas de hiérarchie.
- **Lot 2, moteur** (seulement si le porteur le veut) : statut « 2e pilote », primes (podium, victoire), augmentation annuelle.
  - Chaque élément doit avoir un effet lu par une formule : sur l'acceptation de la personne, sur les finances, et pour « 2e pilote »,
    sur les consignes d'équipe et le moral.
  - Il faut aussi : un format de sauvegarde avec sa migration, la même règle pour l'IA, et une mesure avant/après.

## 7. Questions au porteur

1. Équité : solution A (niveau général public, détail selon la connaissance) ou B (l'IA aussi estime) ?
2. « 2e pilote » : le faire maintenant (lot 2, moteur) ou garder pour l'instant « n°1 / pas de hiérarchie » ?
3. Primes et augmentation annuelle : à faire (lot 2), ou pas utile pour l'instant ?
4. Plancher de connaissance pour les pilotes titulaires de F1 : d'accord ?

## 8. Réponses du porteur et réalisation (1.94)

| Question | Réponse |
|---|---|
| 1. Équité | **A** : niveau général public ; le détail dépend de la connaissance |
| 2. Statut de n°2 | **Maintenant** |
| 3. Primes | Plus tard, puis demandées dans la foulée (« prime de victoire et podium ») : conception à part (D-326) |
| 4. Plancher des titulaires de F1 | **D'accord** (30 %) |

### Réalisation

**Moteur, statut de n°2**
- Commande `marche.offre` : paramètre `statutN2`. Il est refusé avec le n°1 et hors baquet de titulaire.
- L'offre et le contrat portent `statutN2`, un champ facultatif : les anciennes sauvegardes restent compatibles.
- Effets, avec leurs coefficients dans `STATUT_N2` (`src/engine/balance/contrats.ts`) :

| Effet | Coefficient |
|---|---|
| Utilité de l'offre | −0,4 × ambition / 20 |
| Probabilité de désobéir à une consigne d'équipe | × 0,25 |
| Souvenir de la place cédée | × 0,3 |
| Injustice si le coéquipier reçoit le n°1 | × 0,3 |

- Accorder le n°1 (commande ou prolongation) efface le n°2.

**Moteur, lecture seule**
- `connaissanceAffichee` et `noteVue` (`estimation.ts`).
- Seuils dans `CONNAISSANCE_AFFICHEE` (`balance/carriere.ts`).
- La position de la vraie note dans la fourchette est tirée une fois pour toutes. Le tirage local ne consomme aucun flux.

**Interface**
- Fiche à en-tête et raccourcis.
- Fenêtre d'offre par étapes.
- Fenêtre du rapport réutilisable : `FenetreRapport`.
- « Faire une offre » depuis un rapport ouvre directement la fenêtre d'offre.
- Le texte du tutoriel est mis à jour.

**Contrôles**
- Empreinte de la simulation (graine 4, 60 semaines) identique : `01b78e1d53a198`. L'IA ne propose pas le n°2.
- 4 tests dédiés.
- Parcours vérifié dans le navigateur au format téléphone (915 × 412), sans erreur de page.

**Limites connues**
- L'IA ne propose jamais le statut de n°2. Le lui apprendre est un réglage d'équilibrage, à mesurer avant et après.
- Le statut de n°2 ne se donne qu'à la signature. Imposer le n°2 à un pilote déjà sous contrat serait une rupture de contrat, non prévue.
- Le potentiel estimé garde son calcul actuel, y compris pour une personne inconnue.
