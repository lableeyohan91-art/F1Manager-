# Fiche — Développement pendant la saison : paquets qui réussissent ou déçoivent, compréhension de la voiture (D-261)

Statut : **VALIDÉE le 03/12/2026** (D-261), réglage choisi après essais : gain de réussite × 1,8 (au lieu de 2,5) et déficit de compréhension
× 3 (moyenne 1,8 point, écart 1,5). Rapport : `docs/rapports/d261/rapport.md`.

Origine : D-260 point D. Mesure du 03/12 (`docs/rapports/d260/rapport.md`) : pendant une saison, une voiture gagne ou perd en moyenne
1 place de rythme ; seules 8 % des écuries gagnent 2 places ou plus ; la 1re saison est figée. Augmenter le gain des évolutions ne change
rien (toutes les écuries progressent au même rythme). Porteur, 03/12 : « ok piste 1 et 2 ».

## 1. Objectif mesurable

Sur 10 graines × 3 saisons (outil `tools/progression-saison.mts`) :
- **20 à 30 % des écuries** gagnent ou perdent 2 places ou plus entre le début et la fin de saison (aujourd'hui 17 % en tout) ;
- la 1re saison n'est plus figée (écart moyen ≥ 1 place, aujourd'hui 0,72) ;
- l'équilibre sur 10 saisons reste dans les bornes actuelles (champions différents ≥ 5, séries de 5 titres ≤ 10 %, remontées ≥ 13).

## 2. Piste 1 — l'évolution ambitieuse : un pari qui réussit ou déçoit

Aujourd'hui, chaque pièce a un petit aléa d'exécution ; sur 20 à 30 pièces par an, les aléas s'annulent et toutes les écuries avancent
pareil. On ajoute un **choix de risque** au lancement d'un projet de conception :

| Type de projet | Durée et coût | Gain |
|---|---|---|
| **Normal** (inchangé) | ×1 | gain habituel, petit aléa |
| **Ambitieux** (nouveau) | ×2 (comme un « paquet ») | **réussite** : gain ×2,5 (environ 1,25 pièce normale par unité de temps) ; **déception** : gain ×0,3 |

- **Chance de réussite** = 50 % + 2,5 % par point de « corrélation » du responsable du pôle au-dessus de 12 (bornée 25–80 %), + 10 % si
  l'écurie a beaucoup de savoir sur cette pièce. Un bon responsable aéro réussit plus souvent ses paris.
- **En moyenne, le pari rapporte un peu plus qu'un projet normal** (+10 à +15 % pour un pôle moyen), mais avec un gros écart : c'est ce
  qui crée des différences entre écuries pendant la saison.
- **Le résultat se voit** : à la fin de la conception, l'estimation du responsable dit « le paquet fonctionne » ou « le paquet déçoit » ;
  un message interne l'annonce (et la presse en parle pour les écuries de l'IA, comme en F1).
- **IA (mêmes règles)** : une écurie distancée ou en retard sur son objectif tente plus souvent l'ambitieux ; une écurie qui domine
  joue la sécurité ; le goût du risque du directeur technique compte. Un domaine délégué par le joueur suit la même règle.
- **Joueur** : il choisit « normal » ou « ambitieux » au lancement d'un projet (une case de plus à l'écran de conception).

## 3. Piste 2 — la compréhension de la voiture

En F1, une voiture neuve n'est pas toujours comprise : certaines écuries démarrent loin de leur potentiel puis remontent fort (rattrapage
en cours d'année) ; d'autres démarrent bien et stagnent.

- **À chaque voiture neuve** (semaine 1), chaque écurie tire un **déficit de compréhension** caché, en points d'indice de voiture :
  - moyenne 0,6 point (≈ 1 place de rythme au milieu de la grille), écart de tirage 0,5, jamais négatif ;
  - × 2 l'année d'un grand changement de règlement ou d'architecture (voiture très nouvelle) ;
  - réduit de 3 % par point de corrélation du directeur technique au-dessus de 12 (une équipe compétente comprend vite).
- **Pendant la saison**, le déficit fond à chaque Grand Prix couru : − 8 % du déficit restant par course, + 1 % par point de compétence
  au-dessus de 12 (équipe compétente : moitié du déficit rattrapée en ≈ 6 courses ; équipe faible : en ≈ 12).
- **Effet** : l'indice de la voiture est diminué du déficit restant (sur tous les circuits). Une écurie qui comprend mal sa voiture part
  plus bas puis remonte : c'est le mouvement en cours de saison qu'on cherche, et il ne dépend pas que de l'argent.
- **Ce que voit le joueur** : son ingénieur en chef annonce dès les premiers essais « nous ne comprenons pas encore la voiture : environ
  X dixièmes à récupérer » (estimation imparfaite selon sa corrélation), puis signale les progrès. Pour les autres écuries, seule la
  presse en parle (rumeur).
- **Levier du joueur** : des essais renforcés et du temps de soufflerie sur la voiture actuelle accélèrent la compréhension (+ 2 % par
  course), au détriment de la voiture suivante. Même règle pour l'IA.

## 4. Règles techniques

- Coefficients dans `src/engine/balance/monoplaces.ts` (`PARI_EVOLUTION`, `COMPREHENSION`), nommés, commentés, avec unité, PROVISOIRES.
- Hasard : flux séparés (`monoplaces.pari`, `monoplaces.comprehension`), jamais `Math.random`.
- Événements avec causes : `conception.pari_resultat` (réussite / déception, compétence du pôle), `voiture.comprehension` (déficit initial
  estimé, progrès notables).
- Nouveaux attributs : `ProjetConception.ambitieux`, `Voiture.deficitComprehension` (lu par l'indice de la voiture, l'IA et l'écran de
  l'ingénieur). Format de sauvegarde + 1, migration (valeurs neutres) et test.
- Commande `conception.lancer` : paramètre `ambitieux` (oui/non), validé de la même façon pour le joueur et l'IA.

## 5. Mesures de contrôle (rapport court, D-120)

Avant / après dans les mêmes conditions : progression en saison (outil ci-dessus), équilibre 10 graines × 10 saisons (tous les indicateurs),
joueur contre IA (Audy). Variantes : piste 1 seule, piste 2 seule, les deux.

## 6. Questions au porteur

1. Le pari « ambitieux » : d'accord pour un gain moyen **légèrement supérieur** au normal (sinon personne ne le choisirait), avec le risque
   d'une déception visible ?
2. Compréhension : d'accord pour un déficit **caché**, que le joueur ne connaît que par l'estimation de son ingénieur (parfois fausse) ?
3. Levier « essais renforcés sur la voiture actuelle » : on l'inclut tout de suite, ou plus tard ?

### Réponses du porteur (03/12)

Porteur : « oui on est d'accord, pour le mieux, go ».
0. Réglage : paris × 1,8 + compréhension × 3 (recommandé après essais) : **oui**.
1. Gain moyen légèrement supérieur, avec risque de déception visible : **oui**.
2. Déficit caché, connu par l'estimation de l'ingénieur : **oui**.
3. Levier « essais renforcés sur la voiture actuelle » : laissé au choix de Claude Code → **plus tard** (mesurer d'abord la mécanique
   de base en jeu, et ne pas ajouter un arbitrage de plus à l'écran avant d'avoir vu si le joueur comprend le déficit).

### Écarts avec la fiche (version 1.39)

- Le bonus « + 10 % si l'écurie a beaucoup de savoir sur la pièce » (§2) n'est pas codé : la chance dépend seulement de la corrélation.
- La presse ne parle pas encore des paris et de la compréhension des écuries de l'IA (§2, §3) : événements enregistrés (contexte), sans
  article. Le goût du risque du directeur technique n'entre pas encore dans le choix de l'IA.
- Messages au joueur : estimation de l'ingénieur en début de saison (en dixièmes au tour, bruit selon la corrélation), puis un message
  quand le déficit restant passe sous 0,15 point.
