# Fiche de conception — juger le manager sur son travail, l'avarice qui coûte, bilan de saison, recul expliqué

> Statut : **VALIDÉE** par le porteur le 29/11 (D-215) : renvoi (1) oui avec avertissement obligatoire ; avarice A + D ; bilan (3) oui ; recul expliqué (4) oui. Valeurs PROVISOIRES (D-120).
> Origine : rapport de joueur externe du 29/11 (Fable, 5 saisons avec Alpyne, 6 mondes, 5 façons de jouer). Le point 1 de ce rapport
> (budget de développement) était un bug, corrigé (D-212). Les quatre points ci-dessous changent des règles : décisions du porteur.

## 1. Le renvoi doit dépendre du travail du manager

### Ce qui se passe aujourd'hui (D-089, conseil, `economie/index.ts`)

- Le conseil compare le classement constructeurs au **classement attendu = rang de l'écurie par ses recettes** de l'an dernier. Il
  renvoie si l'écart est grave (≥ 5 places, propriétaire peu patient) ou répété (≥ 3 places deux ans de suite), avec une probabilité.
- Défauts constatés par le joueur externe :
  - **renvoi sans avertissement** : dans un monde, les 5 façons de jouer sont renvoyées la même année, du meilleur (6e, 136 points) au
    pire (10e, 6 points) ;
  - **effet pervers** : refuser les sponsors baisse les recettes, donc le classement attendu : le mauvais manager est **moins** jugé.

### Proposition

1. **Classement attendu sur les moyens que le manager ne contrôle pas** : apport du propriétaire, droits commerciaux et budget de
   l'écurie à son arrivée, plutôt que les recettes de l'an dernier (un manager qui refuse les sponsors ne baisse plus l'exigence).
2. **Tendance** : le conseil tient compte de la progression sur deux saisons (une écurie qui remonte de 3 places n'est pas renvoyée
   pour un écart encore grand).
3. **Avertissement obligatoire** : avant tout renvoi, une saison d'« avertissement du conseil » (événement visible, objectif chiffré :
   « finir 7e ou mieux »). Renvoi seulement si l'objectif de l'avertissement n'est pas tenu.
4. **Mêmes règles pour l'IA et le joueur** (D-012, D-089) : les team principals de l'IA reçoivent aussi l'avertissement.

**Remise en cause signalée** : cela modifie la règle validée en D-089 (« mêmes règles que pour l'IA » reste vrai ; c'est la règle
commune qui change).

## 2. L'avarice doit coûter

### Ce qui se passe aujourd'hui

Budget de développement au minimum, aucun sponsor : l'écurie finit dernière, mais avec **443 M€** en caisse (le double du joueur qui
délègue tout). Le propriétaire baisse son objectif chaque année (« rang de l'an dernier − 1 », D-179).

### Proposition (au choix du porteur, cumulables)

- **A. Le propriétaire reprend l'argent dormant** : au-delà d'un seuil de trésorerie (par exemple une année de dépenses), il prélève une
  part en dividendes (le mécanisme des dividendes existe déjà) — l'argent qui ne sert pas à courir ne reste pas.
- **B. Le propriétaire exige d'investir** : si l'écurie est loin de son objectif avec une grosse trésorerie, il impose un budget de
  développement minimum (avertissement, puis consigne).
- **C. L'attrait baisse** : les sponsors (attrait, D-155) et les pilotes ou ingénieurs recrutés tiennent compte des résultats récents ;
  une écurie qui stagne en bas les attire moins (en partie déjà vrai, à mesurer).
- **D. Objectif du propriétaire plancher** : il ne descend plus sous le rang attendu par ses moyens (fin de « l'objectif qui suit les
  échecs »).

Recommandation : **A + D** (simples, lisibles), C à mesurer avant d'y toucher.

## 3. Un bilan de saison à l'écran

Écran affiché à la fin de chaque saison (et consultable dans les archives) : place au championnat et objectif du propriétaire ;
évolution de la voiture (rang de la voiture au début et à la fin, pièces conçues, gain par M€ dépensé) ; décisions du manager et leurs
effets connus (budget fixé et argent réellement dépensé, recrutements, sponsors signés, consignes d'équipe, décisions en course avec leur
bilan vrai) ; trésorerie ; avis du conseil (satisfait, réservé, avertissement). Tout vient d'événements et de chiffres que le moteur
garde déjà : c'est surtout de l'affichage. Volume borné (un bilan par saison, gardé N saisons).

## 4. Expliquer le recul de la voiture

Quand la voiture perd des rangs pendant la saison (ex. 6e → 9e), un message « Pourquoi notre voiture recule » avec les causes que le
moteur connaît : rivaux qui ont développé plus vite (pièces terminées par les rivaux), budget réellement dépensé plus bas que prévu,
programmes de recherche qui prennent de l'argent, départs d'ingénieurs, règlement à venir (réforme), pièces ratées. Événement avec ses
causes (règle du projet), une fois par période.

## 5. Mesures (D-076)

Avant / après sur les mêmes graines : refaire le banc de Fable (5 façons de jouer × 6 mondes × 5 saisons) ; renvois par façon de jouer
(le mauvais doit être renvoyé plus souvent que le bon, et jamais sans avertissement) ; trésorerie finale par façon de jouer ; saisons
complètes 20 × 30 (renvois de l'IA, stabilité des directeurs).

## 6. Questions au porteur

1. Renvoi : classement attendu sur les moyens non contrôlés, tendance, **avertissement d'une saison obligatoire** : d'accord ?
2. Avarice : A (le propriétaire reprend l'argent dormant) + D (objectif plancher) ? Ou aussi B (budget minimum imposé) ?
3. Bilan de saison : d'accord pour un écran en fin de saison ?
4. Recul de la voiture expliqué : d'accord ?

## 7. Réalisation (29/11)

- **Renvoi** (`economie/index.ts`, `evaluerTeamPrincipal`) : classement attendu = rang des moyens non contrôlés (apport de base du
  propriétaire + droits commerciaux de base ; `rangAttendu`, `crises.ts : rangAttenduMoyens`) ; une écurie qui a gagné au moins
  `progressionPlaces` (2) places entre les deux dernières saisons n'est pas avertie ; sinon, avec la même probabilité qu'avant, **avertissement**
  (objectif : attendu + `margeAvertissement` (2) places, et au moins une place de mieux) ; la saison suivante, objectif tenu → levé, manqué
  → renvoi. Un nouveau team principal ne reprend pas l'avertissement. Champ `Ecurie.avertissementConseil`.
- **Écarts à la fiche, signalés** : (a) le « budget à l'arrivée du manager » n'entre pas dans les moyens (apport et droits commerciaux
  suffisent à les décrire, sans donnée de plus) ; (b) **rachat** : le nouveau propriétaire ne renvoie plus le team principal sur-le-champ,
  il lui adresse un avertissement (règle « jamais de renvoi sans avertissement », joueur comme IA) ; (c) **fin de contrat** : le conseil ne
  refuse plus de prolonger pour les résultats sans avertissement en cours. (b) et (c) réduisent probablement la rotation des team
  principals de l'IA : à mesurer.
- Le même classement attendu sert aussi à la lassitude du propriétaire et à la prolongation (une seule notion des moyens).
- **Avarice A** : au-delà de `seuilDormantAnnees` (1 an de dépenses), la trésorerie est prélevée en dividendes à la part habituelle, même
  pour une écurie de la seconde moitié (la retenue du 27/11 ne vaut plus que jusqu'à ce seuil). **D** : objectif du propriétaire plafonné
  au rang attendu (`objectifProprietaire`).
- **Recul expliqué** : système `monoplaces.recul` (toutes les 4 semaines ; perte d'au moins 2 rangs → événement `voiture.recul` avec ses
  causes ; `RECUL_VOITURE`) ; champ `Ecurie.suiviVoiture`.
- **Bilan de saison** : `ui/jeu/Bilan.tsx`, en tête de l'accueil pendant les 8 premières semaines de la saison suivante, et onglet
  « Bilans de saison » des Archives.
- Format de sauvegarde 40 (migration sans transformation). Tests : `tests/carriere-manager.test.ts`.
- Constat à mesurer : une écurie nouvelle mais riche (propriétaire très généreux) est jugée sur ses moyens, donc sévèrement dès ses débuts
  (exemple : « finir 4e ou mieux » pour une écurie récente).

## D-222 (30/11) — classement attendu : ce que le team principal a hérité

Bilan joueur n°2 : avec l'argent sans plafond, Audy était « attendue » 1re et McLarren 8e. **Remise en cause signalée** du point (1) :
le classement attendu est désormais le rang de l'écurie à l'arrivée du team principal selon l'indice de la voiture, les installations et
l'argent compté jusqu'au plafond (`ATTENDU`, `src/engine/balance/finances.ts`), relevé à son arrivée (`Ecurie.heritage`) et renouvelé
après 4 saisons en poste. Lu par : avertissement et renvoi du conseil, objectif du propriétaire, non-prolongation, lassitude du
propriétaire, nouveau propriétaire, offres au manager (phase 14). Mesure : `docs/rapports/bilan-joueur-2/rapport.md`.
