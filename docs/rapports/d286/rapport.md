# Rapport D-286 — « Normal » rend la batterie au muret

Date : 07/12/2026. Statut de la décision : **À RELIRE**. Mesure **indicative** (D-120).

## 1. Ce qui a changé

Avant, le moindre ordre de batterie du joueur coupait la gestion automatique du muret jusqu'à l'arrivée. Cette gestion comprend la recharge quand la batterie est basse et la Dépense des derniers tours.

Désormais, quand le dernier ordre de batterie est « Normal », le muret reprend la main.

C'était l'hypothèse avancée pour expliquer le point ouvert D-268 : un joueur qui place bien la Dépense ne gagne rien.

## 2. Méthode

- Outil : `tools/banc-batterie-joueur.mts`, avec les écuries Alpine et Haas.
- Graines 1 à 6, 6 saisons simulées par graine (paramètre de l'outil). Environ 210 à 220 résultats de pilote par écurie.
- « Avant » : copie du dépôt au commit 87d6474. « Après » : code avec D-286. Mêmes graines.
- Variantes :
  - BASE : aucun ordre ;
  - BATT : Dépense pour revenir sur la voiture devant, en sortie des stands et en fin de course ;
  - BATT2 : Dépense seulement en sortie des stands et en fin de course.
- BASE ne donne aucun ordre : D-286 ne la touche pas, elle sert de référence aux deux versions.
- Écart = place moyenne de BASE − place de la variante. **Positif = la variante gagne des places.** Entre parenthèses : l'erreur type.

## 3. Résultats

| Écurie | Variante | Avant | Après | Effet de la correction (avant→après, mêmes courses) |
|---|---|---|---|---|
| Alpine | BATT | −0,15 (±0,17) | −0,14 (±0,16) | +0,01 (±0,10) |
| Alpine | BATT2 | +0,13 (±0,12) | +0,06 (±0,12) | −0,06 (±0,08) |
| Haas | BATT | −0,27 (±0,16) | −0,34 (±0,14) | −0,07 (±0,14) |
| Haas | BATT2 | −0,23 (±0,12) | −0,34 (±0,11) | −0,11 (±0,09) |

Points marqués sur la même série :

| Écurie | BASE | BATT avant | BATT après | BATT2 avant | BATT2 après |
|---|---|---|---|---|---|
| Alpine | 231 | 230 | 216 | 257 | 254 |
| Haas | 171 | 149 | 161 | 153 | 129 |

Données brutes : `donnees/`. Comparaison : `donnees/comparaison.txt`.

## 4. Lecture (défavorable)

- **La correction n'a aucun effet mesurable.** Les quatre écarts avant→après restent dans le bruit, et trois sur quatre penchent légèrement du mauvais côté.
- **L'hypothèse de D-268 n'est donc pas la bonne cause.** La perte de la gestion automatique ne pesait presque rien.
- Le joueur qui gère sa batterie reste au mieux à égalité avec le muret, et un peu derrière chez Haas.
- La correction est **gardée** pour une raison de clarté, pas de résultat : l'aide de « Normal » dit que le muret gère la batterie, et c'est maintenant vrai.

## 5. Suite

Le point ouvert D-268 reste ouvert. Nouvelle piste à mesurer plus tard : la Dépense placée par le joueur (sortie des stands, rapprochement) vide la batterie au moment où les duels en auraient besoin. Le bon geste serait plutôt de garder la batterie pour les duels, ce que le muret fait déjà seul. Si c'est confirmé, la batterie serait surtout un outil de défense ou d'attaque en duel, pas un levier de rythme. C'est un choix de conception pour le porteur, pas une simple correction.
