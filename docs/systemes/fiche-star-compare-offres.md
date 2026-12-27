# Fiche — Une star compare les offres avant de signer (D-368, point 3)

**Statut : À RELIRE** (conception, aucun code écrit). Demande du porteur (27/12/2026) : « Oui, une star compare ».

## Le problème

Bilan du testeur sur la v1.99.28 : les pilotes sont trop faciles à signer. 123 offres sur 159 ont été acceptées tout de suite (77 %), et
seulement 4 refusées.

Aujourd'hui, dans le code (`src/engine/systems/marche/index.ts`) :

- Si **aucune autre écurie** n'a d'offre en cours auprès du pilote, son agent répond **tout de suite** (négociation en direct, D-331) :
  accord, demande chiffrée ou rupture.
- S'il y a des offres concurrentes, le pilote répond **la semaine suivante** et choisit la meilleure parmi celles reçues (D-216).
- Les 5 meilleurs pilotes (« stars », D-219) refusent déjà de parler à une écurie trop mal classée, et peuvent exiger une clause de
  résultats.

Conséquence : le joueur qui fait la première offre à une star obtient presque toujours une réponse immédiate, avant que l'IA ait pu
enchérir. Il n'y a pas de vraie concurrence pour les meilleurs pilotes.

## La règle proposée

1. **Qui** : les stars du marché, c'est-à-dire les 5 meilleurs pilotes en activité (`rangStar`, la même liste que D-219).
2. **Quoi** : quand une star reçoit sa **première offre** d'une écurie autre que la sienne, son agent ne répond pas tout de suite. Il
   annonce : « Nous étudions plusieurs propositions : réponse au plus tard la semaine N ». N = semaine de la première offre +
   `STAR_COMPARAISON.semaines` (2 proposé).
3. **Pendant ce délai**, toutes les écuries, le joueur comme l'IA, peuvent faire ou améliorer une offre. L'IA ne reçoit aucune aide :
   elle enchérit avec ses règles habituelles (plan du marché, budget, intérêt pour le pilote).
4. **À l'échéance**, le pilote compare toutes les offres valides avec son calcul habituel (`evaluerOffre` : argent, écurie, rôle,
   promesses, son contrat actuel s'il en a un) et signe la meilleure, ou les refuse toutes. Les offres insuffisantes reçoivent une
   contre-proposition chiffrée, comme aujourd'hui.
5. **Exceptions** :
   - séance de clôture du marché : réponse immédiate (pas de délai qui déborderait de la fenêtre) ;
   - prolongation par sa propre écurie : inchangée (pas de délai) ;
   - une star sans aucune autre écurie intéressée signe quand même à l'échéance : le délai coûte du temps, pas le contrat.
6. **Même règle pour tous** : le joueur et l'IA passent par les mêmes commandes et les mêmes délais. Aucun bonus caché.

## Ce que voit le joueur

- Dans l'écran du marché, sur l'offre : « En réflexion : X compare les offres, réponse au plus tard semaine N ».
- Dans la fiche du pilote : nombre d'écuries qui lui ont fait une offre (connu par la presse et le paddock), sans leur montant.
- À la signature : un fait daté, « X a choisi Y parmi K offres ».

## Réglages (src/engine/balance/marche.ts)

`STAR_COMPARAISON = { semaines: 2 }`, provisoire (D-120).

## Systèmes touchés

- Marché (`reponseDirectePossible`, `repondreAuxOffres`) : la star attend l'échéance avant de répondre.
- Décisions en attente du joueur : l'offre en réflexion y figure, avec son échéance, et n'est pas bloquante.
- Sauvegarde : un champ facultatif sur l'offre (`reflexionJusqua`), donc une migration et un test du nouveau format.

## Mesure prévue avant publication (D-076)

Parties sans joueur et avec un joueur qui recrute, mêmes graines, avant / après :
- part des offres acceptées tout de suite (77 % mesurés par le testeur) ;
- nombre d'offres reçues par une star avant de signer ;
- salaire des stars (il devrait monter un peu : vraie enchère) ;
- qui signe les stars (grandes ou petites écuries) : à surveiller, car cela touche la hiérarchie (D-368, point 1) ;
- dynasties : séries de 5 titres.

## Questions pour le porteur

1. Seulement les **5 stars**, ou plus large, par exemple les 10 meilleurs pilotes ?
2. **2 semaines** de réflexion, cela vous va ?
3. Le pilote qui hésite : voulez-vous qu'il puisse aussi **faire monter les enchères**, en disant à l'écurie la mieux placée « une autre
   écurie offre plus » ? C'est plus vivant, mais plus long à faire. Je propose de commencer sans.
