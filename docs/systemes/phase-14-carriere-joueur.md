# Phase 14 — carrière du manager joueur (D-217)

> Statut : **VALIDÉE par délégation** (porteur, 29/11 au soir : « carte blanche pour toi, on avance et finis le 14 cette nuit »), **à relire**.
> Valeurs PROVISOIRES (D-120), rangées dans `src/engine/balance/joueur.ts` (`CARRIERE_MANAGER`).

## Intention

Aujourd'hui, un renvoi par le conseil termine la partie. La phase 14 fait du manager une carrière : renvoyé, il reste sur le marché ; les
écuries qui cherchent un team principal lui font des offres selon sa **réputation** ; il peut aussi être débauché par une meilleure écurie
quand il réussit, et prendre sa retraite quand il le décide. Mêmes règles que l'IA pour juger un manager (D-012) : la réputation lit ce que
le conseil lit déjà (classement obtenu contre classement attendu).

## Règles

1. **Bilan de saison du manager** (`monde.joueur.saisons`, borné aux `saisonsGardees` dernières) : à la fin de chaque saison dirigée,
   année, écurie, rang constructeurs obtenu, rang attendu (`rangAttendu`, moyens non contrôlés, D-215), titre ou non.
2. **Réputation** (calculée, jamais stockée) : somme, sur les saisons gardées, de `(rang attendu − rang obtenu) × parPlace`, plus
   `parTitre` par titre constructeurs, moins `parRenvoi` par renvoi (carrière : `monde.joueur.carriere`). Elle part de 0.
3. **Exigence d'une écurie** : `seuilMin + (n − rangAttendu) / (n − 1) × (seuilMax − seuilMin)` : la dernière écurie accepte un manager
   renvoyé ; une grande écurie veut des preuves.
4. **Offres au manager sans poste** (toutes les `pasSemaines` semaines) : écuries de l'IA dont le conseil a averti son team principal,
   ou qui ont fini au moins `ecartInteret` places sous leur rang attendu, et dont l'exigence est atteinte. Sans aucune offre depuis
   `semainesFilet` semaines, la moins exigeante des écuries accessibles en fait une (filet : la partie ne se bloque pas). Au plus `offresMax`
   offres ouvertes, chacune valable `dureeOffreSemaines` semaines ; salaire : celui du team principal en place (sinon sa valeur de marché),
   durée `dureeContratAnnees`.
5. **Offres au manager en poste** (semaines `semaineOffresEnPoste` à 51, après la saison) : écuries mieux dotées que la sienne (rang attendu
   meilleur d'au moins `ecartMieuxDotee`), dont l'exigence est atteinte et dont le team principal est averti. Il peut refuser.
6. **Accepter** (`joueur.prendre_poste`) : le team principal en place est libéré (rupture à l'initiative de l'employeur, comme lors de la
   prise de fonction) ; un manager en poste quitte son écurie (démission, l'IA reprend l'écurie et nomme un successeur). Délégations par
   défaut, avertissement du conseil remis à zéro (il ne suit pas le nouveau team principal, D-215).
7. **Refuser** (`joueur.refuser_offre`) : l'écurie ne revient pas avant la saison suivante.
8. **Retraite** (`joueur.retraite`) : fin de la partie, avec le bilan de carrière.
9. Le manager libre n'est jamais recruté par l'IA (il choisit lui-même) ; il n'est pas à la retraite tant qu'il ne l'a pas décidé.

## Attributs et lecteurs

| Attribut | Lu par |
|---|---|
| `joueur.saisons` | réputation (règle 2), écran de carrière |
| `joueur.carriere` (écurie, début, fin, motif) | réputation (renvois), écran de carrière |
| `joueur.offres` | écran des offres, commandes `prendre_poste` / `refuser_offre` |
| `joueur.refus` | génération des offres (règle 7) |
| `joueur.sansPosteDepuis` | filet (règle 4) |

## Sauvegarde

Format 43 : `etat` gagne `sans_poste` et `retraite` (`licencie` disparaît). Migration : une partie terminée par un renvoi (`licencie`)
devient `sans_poste`, le manager redevient libre : l'ancienne partie peut continuer.

## Mesures

Tests : renvoi → sans poste, offres, prise d'un nouveau poste, refus, retraite, offre en poste, migration. Pas d'effet sur l'IA (aucune
règle de l'IA ne change) : pas de campagne d'équilibrage.
