# Fiche de conception D-326 : primes de victoire et de podium dans les contrats des pilotes

Statut : **VALIDÉE** (porteur, 11/12/2026 : « ok pour les 3 questions des primes, vas-y »).

Demande du porteur (11/12/2026), après D-325 : « J'aimerais bien prime de victoire et podium ».

## 1. Ce qui existe

- Le contrat a déjà un champ « prime par victoire » (`primeVictoireMEUR`). Il est prévu depuis la phase 4, mais aucune formule ne le lit.
- Les salaires des pilotes titulaires sont payés **hors plafond budgétaire**, par période de 4 semaines.
- Les primes de l'écurie (prize money) sont réparties selon le classement de l'an dernier. C'est une autre chose : l'argent que la F1 verse aux écuries.

## 2. Proposition

### Dans l'offre

Deux lignes de plus à l'étape « Contrat », pour un pilote titulaire :

| Ligne | Plage | Pas |
|---|---|---|
| Prime par victoire | 0 à 2 M€ | 0,1 M€ |
| Prime par podium | 0 à 1 M€ | 0,1 M€ |

- Une victoire paie les deux : elle est aussi un podium.
- Les primes passent dans le contrat signé.
- À la prolongation, les primes du contrat en cours sont conservées.

### Paiement

À l'arrivée de chaque Grand Prix, l'écurie verse les primes dues à ses pilotes :
- l'argent est payé hors plafond, comme le salaire d'un pilote ;
- une nouvelle ligne de dépenses apparaît dans les finances : « Primes des pilotes » ;
- un événement « prime versée » est créé, avec le Grand Prix comme cause.

### Comment le pilote juge les primes

Le pilote estime ce que les primes lui rapporteraient par an :
- il part des podiums et victoires de l'écurie la saison passée, divisés par deux (deux pilotes) ;
- il pondère cette somme par sa confiance en lui : **0,5 + 0,5 × ambition / 20**. Un pilote ambitieux croit davantage qu'il gagnera ;
- il ajoute le résultat à son salaire pour comparer l'offre à sa valeur.

Ce que ça donne :

| Écurie | Effet des primes |
|---|---|
| De pointe | Les primes comptent vraiment, et coûtent vraiment |
| Petite | Elles coûtent peu, car elles sont rarement payées, mais le pilote y croit peu |

Un pilote ambitieux surestime ses chances. C'est le levier : payer moins de salaire fixe et plus aux résultats.

### Équité

- Les règles sont les mêmes pour l'IA.
- L'IA ne propose pas de primes pour l'instant, donc le monde simulé ne change pas. On vérifiera que l'empreinte reste identique.
- Apprendre à l'IA à proposer des primes serait une campagne d'équilibrage à part, avec une mesure avant/après.

### Format de sauvegarde

- Nouveaux champs facultatifs : `primePodiumMEUR` sur le contrat, et la dépense de l'année.
- Un champ absent vaut 0 : les anciennes sauvegardes restent compatibles.

## 3. Critique

- **Risque d'abus.** Si le pilote surestime ses chances et que l'écurie ne gagne jamais, le joueur « paie » en promesses qui ne coûtent rien. C'est volontaire et réaliste, mais c'est limité :
  - la confiance ne dépasse jamais 1 ;
  - la base de calcul est l'historique réel de l'écurie : une écurie sans podium l'an dernier tire 0 des primes, même chez un pilote ambitieux.
- **Écurie qui progresse vite.** Elle paiera plus que prévu. C'est le prix du succès, comme en vrai.
- **Juniors et réservistes.** Ils ne sont pas concernés : seuls les titulaires courent les Grands Prix.

## 4. Questions au porteur

1. Plages proposées (victoire 0 à 2 M€, podium 0 à 1 M€) : d'accord ?
2. Le pilote juge les primes selon les résultats passés de l'écurie et sa propre ambition : d'accord ?
3. L'IA ne propose pas de primes pour l'instant (monde inchangé) : d'accord ?

Réponses du porteur : oui aux trois questions.

## 5. Réalisation

- Coefficients : `PRIMES_PILOTES` (`src/engine/balance/contrats.ts`).
- Contrat : `primeVictoireMEUR` (champ déjà prévu, enfin lu) et `primePodiumMEUR` ; offre : mêmes champs ; commande `marche.offre` : paramètres `primeVictoire` et `primePodium` (bornés, titulaires seulement).
- Paiement : `verserPrimesPilotes` (`systems/saison/index.ts`), juste après le classement d'un Grand Prix ; dépense `primesPilotes` des comptes de l'année (hors plafond, comptée dans le total des dépenses) ; événement `contrat.prime_versee`.
- Jugement du pilote : `primesResultatsAttendues` (`systems/humain/decision.ts`), ajouté aux revenus dans `evaluerOffre` ; utilisé aussi pour l'utilité de rester sous contrat et pour la prolongation (primes conservées).
- Écran : deux lignes à l'étape « Contrat » de la fenêtre d'offre, repère des résultats de l'écurie la saison passée et coût « au rythme » de cette saison dans le résumé ; ligne « Primes des pilotes » dans le diagnostic des finances.
- Contrôle : test `tests/d326-primes-pilotes.test.ts` (3 tests) ; empreinte du monde simulé (graine 4, 60 semaines) identique : `01b78e1d53a198`.
- Limite constatée à l'écran : la partie commence sans saison passée enregistrée ; la première année, le pilote compte les primes pour 0 (la fenêtre le dit). Point ouvert pour le porteur.
- Limite : l'IA ne propose pas de primes. Lui apprendre serait une campagne d'équilibrage à part (D-076).
