# Fiche — Risque de sortie de piste avec des pneus inadaptés à la pluie (04/12/2026)

Statut : **proposition, à valider par le porteur** (D-265, À DISCUTER). Aucun code avant validation.

Demande du porteur (D-263, point 4, 04/12, dictée) : « slicks sous la pluie, évidemment, en fait, on perd énormément de temps […] et puis
qui est évidemment au risque de sortir. »

## 1. Ce que fait le moteur aujourd'hui

| Effet de la pluie | Aujourd'hui | Dépend des pneus ? |
|---|---|---|
| Perte de temps des pneus secs sur piste mouillée | +20 % du tour × (humidité − 0,1), soit environ +7 % du tour (6 à 7 s) à l'humidité 0,45, et +14 % à 0,8 (`METEO_PISTE.slickPente`) | **Oui** |
| Petites erreurs (sortie large, blocage de roue, 1 à 3 s) | probabilité × (1 + humidité) | **Non** : même risque en slicks ou en pneus pluie |
| Accident qui fait abandonner | probabilité × 1,8 sous la pluie (`INCIDENT.multiplicateurPluie`) | **Non** |

Le défaut : rester en slicks sous la pluie coûte du temps, mais **pas plus de risque** qu'avec les bons pneus. Un pari « je reste dehors
en slicks en attendant que ça sèche » n'est jamais puni par une sortie, alors que c'est le risque principal en vrai. Ce défaut a déjà été
noté le 03/12 : des slicks gardés sous la pluie se retrouvaient récompensés après une voiture de sécurité.

## 2. Ce qui est proposé

Un **risque de sortie de piste par tour**, qui dépend de l'écart entre le pneu monté et l'état de la piste. Il vient **en plus** des
risques actuels, qui restent les mêmes pour tous.

### 2.1 Quand le risque existe

| Pneu monté | Piste | Risque supplémentaire |
|---|---|---|
| Slicks | humide ou mouillée (humidité au-dessus de 0,15) | **Oui**, fort, et il croît vite avec l'humidité |
| Intermédiaires | détrempée (humidité au-dessus de 0,65, le seuil actuel où ils deviennent lents) | Oui, plus faible (aquaplanage) |
| Pneus pluie | quelle que soit la piste | Non (sur le sec, ils s'usent déjà vite) |
| Tout pneu adapté | — | Non |

### 2.2 Formule proposée

Probabilité de sortie à chaque tour = `base` × (écart d'humidité / `echelle`)² × facteur pilote × facteur conduite.

- **Écart d'humidité** : humidité du tour moins le seuil du pneu (0,15 pour les slicks, 0,65 pour les intermédiaires), et 0 en dessous.
  Le carré fait que quelques gouttes ne coûtent presque rien, mais qu'une piste vraiment mouillée devient très dangereuse.
- **Valeurs de départ** : `base` 3 % pour les slicks et 1,5 % pour les intermédiaires ; `echelle` 0,3. Cela donne environ :

| Humidité | Slicks, risque par tour | Sur 5 tours |
|---|---|---|
| 0,25 (piste humide) | 0,3 % | 2 % |
| 0,45 (mouillée) | 3 % | 14 % |
| 0,6 | 7 % | 30 % |
| 0,8 (forte pluie) | 14 % | 53 % |

- **Facteur pilote** : la compétence « pluie » du pilote (sur 20) compte. Le facteur vaut 1 − 0,05 × (pluie − 10), borné entre 0,5 et
  1,5 : un excellent pilote sous la pluie divise son risque par deux environ, un mauvais l'augmente de moitié.
- **Facteur conduite** : la consigne de conduite actuelle (`CONSIGNES.conduite.*.incident` : agressive × 1,5, conservatrice × 0,7).
  Ménager sa voiture réduit donc aussi ce risque.

### 2.3 Ce qui arrive lors d'une sortie

| Issue | Part | Effet |
|---|---|---|
| Tête-à-queue ou sortie récupérée | 75 % | Perte de 6 à 15 s, la voiture repart |
| Accident | 25 % | Abandon ; peut déclencher une voiture de sécurité (mécanisme actuel des accidents) |

Chaque sortie produit un **événement avec sa cause** (« sortie de piste : slicks sur piste mouillée, humidité 0,6 »), visible dans le
direct et dans la chronique.

## 3. Les mêmes règles pour le joueur et l'IA

- Le risque s'applique à **toutes les voitures** de la même façon.
- **Le muret de l'IA en tient compte** : quand il compare « rester dehors » et « s'arrêter pour changer de pneus », il ajoute au calcul la
  perte moyenne due au risque de sortie. Sinon, l'IA garderait des slicks sans voir le danger. Ce calcul garde l'erreur liée à la
  compétence du directeur sportif (D-260) : un muret moyen se trompe parfois.
- **Le joueur** : l'ingénieur l'informe sans donner d'ordre (D-262), par exemple « piste glissante, risque de sortie élevé en slicks ».
  La décision reste celle du joueur. Le jeu repasse en vitesse ×1 quand le risque devient élevé, comme pour les pneus usés.
- Les **conseils restent incomplets** (D-264) : l'ingénieur donne le niveau de risque (faible, élevé, très élevé), pas un chiffre exact.

## 4. Coefficients et attributs lus

- Nouveaux coefficients dans `src/engine/balance/course.ts`, bloc `SORTIE_PNEUS` : `base` (slicks, intermédiaires), `echelle`, seuils,
  `parPointPluie` et ses bornes, part d'accident, pertes min et max (s). Tous nommés, commentés, avec leur unité.
- Attributs lus : humidité du tour, pneu monté, compétence « pluie » du pilote (déjà lue par le rythme sous la pluie), consigne de
  conduite. Systèmes lecteurs : course sur la piste (tirage), muret (décision d'arrêt), interface (message de l'ingénieur).
- Le hasard passe par le flux de la course, avec une clé propre (`sortie`), pour ne pas décaler les autres tirages.
- **Pas de changement de format de sauvegarde** : rien de nouveau n'est conservé entre deux courses.
- Nouveaux termes du glossaire : « sortie de piste » et « pneu inadapté ».

## 5. Mesures de contrôle

Comparaison sur les mêmes graines, avant et après, sur toutes les courses où il pleut (banc complet, 4 écuries, 10 saisons), avec tous
les indicateurs (D-076).

| Indicateur | Objectif |
|---|---|
| « Rester en slicks » sur piste mouillée (humidité ≥ 0,45) pendant 3 tours ou plus | Moins bon que changer de pneus dans 80 % des cas au moins |
| Abandons par course pluvieuse | Hausse de 0,5 abandon au plus (l'IA doit surtout changer de pneus à temps, pas sortir) |
| Voitures de sécurité par course pluvieuse | À mesurer (hausse modérée attendue) |
| Points du joueur qui délègue sous la pluie | À mesurer : lié à l'étude de la pluie en course simulée (D-263, point 5) |
| Courses sèches | **Aucun changement** (contrôle : résultats identiques) |

**Risque à surveiller** : si le muret de l'IA réagit trop tard, l'IA perdra beaucoup de voitures sous les averses. C'est pour cela que le
muret intègre le risque dans son calcul (§3). Les abandons seront mesurés avant tout réglage.

## 6. Questions au porteur

1. **Valeurs de départ** : environ 14 % de risque de sortie sur 5 tours en slicks sur piste mouillée, et environ 50 % sous forte pluie.
   Ça te paraît bien, trop sévère ou pas assez ?
2. **Issue d'une sortie** : 1 sortie sur 4 finit en abandon. D'accord ?
3. **Intermédiaires sur piste détrempée** : on ajoute aussi un risque, plus faible ? Ma recommandation : oui, sinon les intermédiaires
   deviennent le pneu « sans danger » partout.
