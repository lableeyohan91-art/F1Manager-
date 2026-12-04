# Batterie, carburant, mode dépassement (D-268) et muret sous la pluie (D-269) — nuit du 04/12/2026

Mesures **indicatives** (D-120). Les comparaisons se font sur les mêmes graines, avant (version 1.45, commit `95777da`) et après. Les données brutes sont dans `donnees/`.

## 1. Ce qui a changé

**Batterie et carburant** : application de la fiche `docs/systemes/fiche-batterie-carburant.md`, validée (D-267).

| Réglage | Avant | Après |
|---|---|---|
| Dépense | −0,15 % du tour, 2 à 3 tours | −0,5 % du tour (≈ 0,45 s), 3 tours d'une réserve pleine |
| Récupération légère | +0,03 %, recharge × 1,5 | +0,25 %, recharge × 2 |
| Récupération forte (IA seulement) | +0,14 %, recharge × 3 | +0,4 %, recharge × 3 (elle était moins chère que la légère) |
| Carburant « Pousser » | −0,12 %, consommation × 1,04 | −0,4 %, × 1,10 |
| Carburant « Économiser » | +0,1 %, × 0,97 | +0,3 %, × 0,92 |
| Aspiration (à moins d'1 s) | +10 points de chance de dépasser | remplacée par le **mode dépassement** |
| Mode dépassement | — | automatique à moins d'1 s au passage de la ligne, +15 points, 1 unité de batterie par tentative, moitié moins avec une batterie trop basse |
| Train | — | la voiture attaquée qui a aussi le mode l'utilise en défense : il annule celui de l'attaquant |
| Panne sèche | seuil 6 % de carburant manquant | seuil 15 %, au-dessus du pire cas possible : **plus de panne** (porteur) |

**Deux ajouts de Claude Code**, nécessaires pour tenir les principes de la fiche. Ils sont à confirmer par le porteur.

1. **Dette d'énergie.** Avec les valeurs de la fiche, la recharge en mode Normal était gratuite. « Dépense, puis Normal, et on recommence » rapportait alors environ 1 à 4 s par course, sans rien décider. Cela contredisait le principe d'un cycle « vider puis remplir » à peu près neutre.
   - Désormais, chaque unité d'énergie vidée par la Dépense doit être reprise, au prix de 0,35 % du tour par unité.
   - Un cycle complet donne alors −1,5 % pour la Dépense et +1,4 % pour la reprise : il est neutre. L'intérêt est de choisir *où* placer les tours rapides.
2. **Le muret de l'IA dépense la batterie en fin de course**, dans les derniers tours que la réserve couvre, quand il n'est pas en lutte. L'énergie restante ne sert à rien après l'arrivée. C'est l'application de « mêmes leviers pour l'IA » (fiche §2), et le joueur peut faire de même.

**Interface :**
- témoin « ⚡ mode dépass. » et « · train » sur la carte du pilote ;
- jauge de batterie avec le nombre de tours de Dépense restants ;
- textes d'aide revus ;
- explication du mode dépassement dans l'onglet Batterie.

**Muret sous la pluie (D-269)** : correction du défaut relevé la veille, demandée par le porteur.
- Avant de changer de pneus pour la météo, le muret additionne le gain attendu (pénalité et risque de sortie) sur les 6 tours lus au radar, puis sur 6 tours de plus en supposant que la dernière prévision dure.
- Il ne s'arrête que si ce total dépasse la perte d'un arrêt.

## 2. Chaque réglage gardé toute la course (banc complet, 4 écuries × 8 saisons, écurie simulée)

Points par saison par rapport à « neutre ». Les tableaux complets (tous les indicateurs) sont dans `donnees/banc-simule-avant.md` et `donnees/banc-simule-apres.md`.

| Réglage toute la course | Alpine avant → après | Audi avant → après | Haas avant → après | Mercedes avant → après |
|---|---|---|---|---|
| Récupération légère | +4 % → −8 % | **+25 %** → −39 % | −15 % → −35 % | −7 % → −6 % |
| Récupération forte | **+14 %** → −4 % | −4 % → −44 % | −18 % → −24 % | −10 % → −10 % |
| Dépense | −15 % → **+3 %** | −15 % → −12 % | −39 % → −27 % | −11 % → −4 % |
| Carburant poussé | −3 % → −17 % | −8 % → −48 % | −23 % → −26 % | −9 % → −5 % |
| Carburant économisé | −17 % → −8 % | −26 % → −48 % | −31 % → −47 % | −13 % → −11 % |
| Sans assistance aux duels | −13 % → −4 % | −25 % → 0 % | −30 % → −18 % | −13 % → −3 % |

- **Objectif atteint** : plus aucun réglage gardé toute la course ne gagne en moyenne.
  - Avant, deux réglages gagnaient : la récupération chez Alpine, la récupération légère chez Audi.
  - Après, le seul écart positif est la Dépense chez Alpine, +3 %, avec 2 saisons sur 8 meilleures que le neutre : c'est du bruit.
- **Défavorable** : les pertes sont fortes pour Audi (−39 à −48 %), mais sur très peu de points (6 à 13 par saison). L'échantillon est trop petit pour conclure.

## 3. Écuries menées par l'IA (8 saisons, mêmes graines) et pannes sèches

| Écurie | Points/saison avant → après | Rang au classement constructeurs |
|---|---|---|
| Mercedes | 447,4 → 447,9 | 2,0 → 2,4 |
| Alpine | 55,6 → 51,1 (−8 %) | 6,4 → 6,5 |
| Haas | 33,2 → 30,2 (−9 %) | 7,8 → 7,9 |
| Audi | 9,6 → 12,8 (+32 %) | 10,3 → 9,3 |

- Hiérarchie dans les bornes : un rang au plus, et seulement pour les petites écuries, aux points rares.
- Pannes sèches : **0 sur 5 120 courses suivies**, avant comme après (objectif : moins d'une sur 50).

## 4. Le joueur qui gère bien batterie et carburant (programme de test, 2 écuries × 6 saisons, courses en mode assisté)

Places gagnées par course et par pilote, par rapport au même joueur sans aucun ordre. Les mêmes courses sont comparées ; « ± » donne l'erreur type.

| Stratégie de test | Alpine | Haas | Ordres/saison |
|---|---|---|---|
| Batterie : Dépense pour revenir sur la voiture devant (1 à 2,5 s), à la sortie des stands, en fin de course | +0,07 (±0,13) | **−0,32** (±0,13) | ≈ 150 |
| BATT2 : Dépense seulement à la sortie des stands et en fin de course (batterie gardée pleine pour le mode dépassement) | −0,10 (±0,14) | +0,09 (±0,12) | ≈ 95 |
| Carburant : pousser la fin de course que la marge permet | −0,06 (±0,09) | **+0,19** (±0,05) | ≈ 35 |
| Les deux (batterie première version + carburant) | +0,04 (±0,13) | −0,16 (±0,13) | ≈ 190 |

- **Objectif non atteint pour la batterie** : la fiche visait +0,2 à +0,4 place.
  - Dépenser pour se rapprocher **coûte** : on arrive derrière la voiture avec une batterie vide, donc avec un mode dépassement réduit de moitié et sans assistance aux duels.
  - C'est exactement le piège que voulait la fiche (« dépenser trop tôt prive du mode dépassement »). Mais il en ressort qu'un usage simple de la Dépense ne rapporte rien de mesurable. La bonne utilisation reste à trouver, et à vérifier en jeu par le testeur.
- La seconde stratégie (BATT2) ne fait pas mieux : aucun gain mesurable. Une raison probable : dès que le joueur donne un ordre de
  batterie, le muret ne gère plus la batterie pour lui (plus de recharge automatique quand elle est basse), alors que le muret seul
  fait déjà la Dépense de fin de course. À regarder avec le testeur.
- **Carburant** : +0,19 place chez Haas, dans la cible de la fiche (+0,1 à +0,2), mais rien chez Alpine. **Résultat partiel.**

## 5. Muret sous la pluie (campagne pluie, 4 graines × 20 Grands Prix, toutes les voitures)

| Scénario | Arrêts/course avant → après | Sorties/course avant → après | Avance de « l'anticipation » du joueur sur l'automatique (places) |
|---|---|---|---|
| Intensité normale, averse courte | 51,1 → 49,5 | 0,09 → 0,10 | −2,6 → −2,0 (anticiper une petite averse fait perdre) |
| Intensité normale, averse prolongée | 86,6 → **72,5** | 0,11 → 0,25 | 4,8 → 3,9 |
| Intensité normale, pluie jusqu'à la fin | 63,4 → 62,3 | 0,17 → 0,24 | 6,2 → 5,3 |
| Forte pluie, averse courte | 83,4 → **64,3** | 0,35 → 0,39 | 4,4 → **1,4** |
| Forte pluie, averse prolongée | 83,6 → **70,2** | 0,38 → 0,35 | 5,0 → 4,0 |
| Forte pluie, pluie jusqu'à la fin | 60,8 → 60,4 | 0,36 → 0,44 | 6,1 → 6,2 |
| Sec (contrôle) | 30,3 → 30,1 | 0 → 0 | — |

- **Objectif atteint** : 14 à 19 arrêts de moins par course sous les averses. Le joueur qui anticipe garde un avantage, mais il est moins écrasant, surtout sur les averses courtes. Les courses sèches ne changent pas.
- **Défavorable** :
  - les sorties de piste augmentent un peu (+0,04 à +0,14 par course, pour les 20 voitures), parce que le muret reste plus longtemps sur des pneus limites quand l'arrêt ne vaut pas le coup ;
  - sous une pluie qui dure jusqu'à l'arrivée, l'avance du joueur qui anticipe ne bouge pas (≈ 6 places).

## 6. À trancher par le porteur

1. **Dette d'énergie** (§1) : la garder ? Sans elle, enchaîner Dépense et recharge rapporte du temps sans rien décider.
2. **Dépense de fin de course par le muret de l'IA** : la garder ?
3. **Batterie : objectif « bien placer rapporte » non atteint.** Faut-il des retours du testeur avant de recaler, ou un recalage tout de suite (par exemple un mode dépassement qui ne baisse pas avec la batterie vide) ?
