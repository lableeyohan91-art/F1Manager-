# D-304 : batterie pleine et enquête sur la délégation

Date : 10/12/2026. Suite du lot 5 de la campagne D-290 (`docs/rapports/campagne-p13/lot-5/rapport.md`).
Mesures **indicatives** (D-120). Référence « avant » : version 1.77/1.78, données du lot 5, conservées.
« Après » : même code plus la correction de la batterie. Mêmes graines, mêmes outils, mêmes réglages.

## 1. Ce qui a été changé

**Correction de la batterie (point 1 de D-304).**
- Avant : les modes de récupération coûtaient leur pénalité de rythme même batterie pleine.
  - « Récupération légère » coûtait +0,25 % du tour.
  - « Récupération » coûtait +0,4 %.
- Maintenant : on ne paie la pénalité que pour la part de recharge supplémentaire qui rentre vraiment dans la batterie (`partUtileRecuperation`, `course-piste.ts`).
  - Batterie pleine : aucun coût.
  - Batterie vide : coût entier.
  - Entre les deux : coût proportionnel.
- La règle vaut pour tout le monde, joueur et IA.
- Aucun coefficient n'a été modifié.
- L'écran de course affiche « Batterie pleine » (onglet Batterie) et « ⚡ pleine » (fiche du pilote).

**Enquête sur la délégation (point 2).**
- Aucun code du jeu n'a été modifié.
- L'outil `tools/joueur-contre-ia.mts` reçoit une variante `DELEGUE_OUI` : elle accepte toutes les propositions de remplacement du personnel.
- Nouvel outil `tools/apparie-delegation.py` : il calcule les écarts entre deux variantes sur les mêmes graines, avec leur erreur type.

## 2. Course par course (campagne G : Haas, graines 1 à 6, 20 Grands Prix)

- « Places » : places gagnées par course face au profil A (muret automatique), moyenne ± écart type entre graines.
- « Points » : points de Haas par saison.

| Profil | Points avant | Points après | Places avant | Places après |
|---|---|---|---|---|
| A (référence : muret automatique) | 21,7 | **17,0** | 0 | 0 |
| C, réglages complets avec batterie (nsb) | 18,3 | 18,0 | −0,24 ± 0,28 | **+0,04 ± 0,38** |
| C, sans batterie (ns) | 20,2 | 18,2 | −0,11 ± 0,38 | −0,01 ± 0,35 |
| C, batterie seule (b) | 19,5 | 14,3 | −0,19 ± 0,20 | −0,16 ± 0,15 |
| C, réglages + défense (nsd) | 21,3 | 21,2 | −0,01 ± 0,53 | −0,00 ± 0,44 |
| D (mauvais risque) | 9,0 | 8,2 | −1,49 ± 0,60 | −1,59 ± 0,49 |
| E (mauvaise stratégie) | 2,0 | 1,7 | −4,08 ± 1,10 | −3,95 ± 0,99 |
| P (suit les conseils) | 28,0 | 20,0 | +0,31 ± 0,21 | +0,29 ± 0,31 |
| P0 (n'écoute pas) | 19,0 | 14,2 | −0,16 ± 0,16 | −0,19 ± 0,15 |
| PB (conseils + batterie au feeling) | 23,2 | 20,0 | +0,02 ± 0,43 | +0,15 ± 0,34 |

**Lecture.**
- **Le piège de la batterie est réduit d'environ moitié, pas supprimé.**
  - Gérer la batterie au feeling en plus des conseils (PB − P) coûtait −0,29 place par course ; ce coût passe à −0,14.
  - Le profil « tout réglé avec batterie » passe de −0,24 à +0,04.
  - Le profil « batterie seule » ne s'améliore presque pas (−0,19 → −0,16) : ses consignes retirent toujours la gestion au muret.
- **Défavorable 1 : Haas marque moins de points dans tous les profils.**
  - La référence A passe de 21,7 à 17,0 points.
  - Explication probable : la correction profite aussi aux 10 autres écuries, et les écarts de places entre profils restent stables.
  - Ce n'est pas vérifié écurie par écurie.
- **Défavorable 2 : les écarts restent du même ordre que le hasard des graines.**
  - Les écarts types valent 0,3 à 0,4 place, sur 6 graines.
  - La tendance est cohérente sur tous les profils qui touchent la batterie, mais elle n'est pas prouvée.
- **Objectif non atteint :** la gestion de la batterie par le joueur ne rapporte toujours rien de plus que le muret. Le muret gère déjà bien la batterie, et aucune stratégie « intuitive » ne fait mieux.

## 3. Sur 4 saisons (Alpine, Audi, Haas, graines 1 à 6)

Écart de points par saison face à l'IA, sur la même graine. Données complètes : `donnees/joueur-contre-ia-apres.md` ; avant : `../lot-5/donnees/joueur-contre-ia-v178.md`.

| Variante | Alpine avant | Alpine après | Audi avant | Audi après | Haas avant | Haas après | Moyenne avant | Moyenne après |
|---|---|---|---|---|---|---|---|---|
| DELEGUE (délègue tout) | −9,5 | −1,2 | −9,6 | −8,1 | −15,6 | +2,9 | −11,6 | −2,1 |
| AVERTI (ordres + batterie au feeling) | −0,1 | −8,2 | −5,7 | +0,3 | −10,2 | +14,4 | −5,3 | +2,2 |
| CONSEILS (suit les conseils) | +12,8 | −1,0 | −0,2 | −8,0 | −2,0 | +18,1 | +3,5 | +3,0 |
| PASSIF (ne fait rien) | −140,4 | −152,0 | −49,1 | −52,1 | −71,0 | −53,4 | −86,8 | −85,8 |
| MOTEUR (Audi : choix du moteur) | — | — | −10,6 | −7,5 | — | — | — | — |

Points de l'IA par saison, avant puis après :
- Alpine : 145,0 → 157,0 ;
- Audi : 49,6 → 52,7 ;
- Haas : 72,5 → 55,1.

**Lecture.**
- Sur 4 saisons, les écarts entre graines vont jusqu'à ± 50 à 75 points.
  - Une petite différence en course change les contrats, l'argent et le développement, et les parties divergent.
  - Ces moyennes sur 6 graines ne permettent **aucune conclusion ferme** sur une écurie prise seule.
- Moyennes sur les trois écuries :
  - le joueur qui gère la batterie au feeling (AVERTI) passe de −5,3 à +2,2 points par saison, dans le sens attendu ;
  - le joueur qui suit les conseils (CONSEILS) reste à environ +3 points.
- **Objectif non atteint :** le joueur qui suit les conseils fait environ +3 points par saison face à l'IA. Rapporté aux 50 à 160 points de l'IA, c'est **moins de +5 %, loin de l'objectif de +10 %**. La correction de la batterie ne règle pas ce point, qui reste à discuter (point 3 de D-304).
- **Défavorable :** chez Haas, l'IA marque nettement moins de points qu'avant (72,5 → 55,1). C'est une conséquence du hasard des parties, ou de la correction qui profite aux autres écuries ; ce n'est pas tranché.

## 4. Enquête : pourquoi le joueur qui délègue tout reste sous l'IA

**Correction d'une affirmation antérieure.**
- Le lot 5 disait l'écart « inexpliqué » chez Audi et Haas.
- Après le lot 5, j'avais d'abord pensé, sur 6 graines, qu'il était dans le bruit.
- C'est **faux pour Audi** : sur 18 graines, l'écart est net.

Écarts sur les mêmes graines, 18 graines, après correction de la batterie (± erreur type) :

| Comparaison | Alpine | Audi | Haas |
|---|---|---|---|
| DELEGUE − IA, points/saison | −6,0 ± 6,9 | **−24,7 ± 9,4** | +1,4 ± 5,7 |
| DELEGUE − IA, places au classement | −0,49 ± 0,22 | −0,78 ± 0,28 | +0,14 ± 0,25 |
| DELEGUE_OUI − DELEGUE (accepte le personnel), points | +0,2 ± 3,1 | −0,7 ± 3,2 | −3,9 ± 2,7 |
| Délégué **sans plan simple** − IA, points | −1,0 ± 4,9 | −7,4 ± 7,2 | +4,9 ± 5,7 |
| Délégué sans plan simple − DELEGUE, points | +4,9 ± 5,2 | **+17,2 ± 8,3** | +3,5 ± 5,4 |
| Propositions de remplacement du personnel vues (moyenne sur 4 saisons) | 3,6 | 6,2 | 6,9 |

**Conclusions.**
1. **Le personnel n'est pas la cause.**
   - Une écurie déléguée ne remplace pas son personnel d'elle-même : elle le propose au joueur (D-216 B2).
   - Accepter toutes ses propositions ne change rien de mesurable.
2. **La cause principale est le « plan simple » des courses simulées** (D-262).
   - Sans lui (paramètre de laboratoire `course.planSimpleJoueur=0`), l'écurie déléguée fait jeu égal avec l'IA dans les trois écuries, aux erreurs de mesure près.
   - Ce handicap est voulu et a été confirmé par le porteur en D-272 (« on laisse »). **Il n'y a donc pas de défaut caché.**
   - Cela répond aussi à la moitié « inexpliquée » de D-272 point 1, sur la version actuelle.
3. **Petit reste possible : les consignes d'équipe.**
   - L'IA donne des consignes d'équipe entre ses deux pilotes ; l'écurie du joueur n'en reçoit jamais d'automatiques, même déléguée (`saison/index.ts`).
   - Le reste mesuré (Audi −7 ± 7) est dans le bruit.
   - Je ne propose rien tant que ce n'est pas mesuré à part.
4. **Pourquoi surtout Audi :** probablement parce que ses deux pilotes se battent souvent dans le même groupe, là où réagir en course compte le plus. C'est une hypothèse, non vérifiée.

## 5. Indicateurs suivis, sans sélection

- Toutes les variantes, toutes les écuries et tous les indicateurs (rang moyen, rang de la dernière saison, points, podiums, victoires, trésorerie finale, ordres par course) sont dans :
  - `donnees/joueur-contre-ia-apres.md` (après) ;
  - `../lot-5/donnees/joueur-contre-ia-v178.md` (avant).
- Les données brutes sont archivées :
  - `donnees/campagne-g-apres.json.gz` et `donnees/compare-g.txt` (course par course) ;
  - `donnees/joueur-contre-ia-apres.tar.gz` (4 saisons : 6 graines par variante, plus graines 7 à 18 pour IA, DELEGUE, DELEGUE_OUI et la variante sans plan simple) ;
  - `donnees/delegation-18-graines.txt`.
- Trésorerie : aucun écart systématique entre variantes. PASSIF garde le plus d'argent parce qu'il ne dépense rien.

## 6. Tests et taille des sauvegardes

- Suite complète : 784 tests passent.
  - 2 tests ont dépassé leur limite de temps parce que la machine faisait tourner la mesure en même temps. Relancés seuls, ils passent.
  - 1 vrai écart : la sauvegarde de 10 saisons (graine 3) pèse 6,36 Mo, contre 6,22 Mo avant la correction, sur le même monde, et une limite de 6,3 Mo.
- La correction n'enregistre aucune donnée nouvelle. La différence vient du déroulé de la partie : relations +0,07 Mo, articles +0,01 Mo, contrats et souvenirs.
- Limite relevée à 6,45 Mo, comme lors des relèvements précédents.
- **Défavorable** : la marge de taille se réduit encore. L'optimisation des sauvegardes notée en phase 6b reste à faire.

## 7. Ce qui reste à décider (porteur)

- **Point 3 de D-304 : l'objectif de +10 % pour le joueur qui suit les conseils.**
  - Situation : environ +3 % mesuré.
  - Pistes, à mesurer d'abord :
    - un stratège plus fin pour le joueur ;
    - des conseils de batterie ;
    - l'abandon de l'objectif.
- **Consignes d'équipe automatiques pour l'écurie déléguée** : à mesurer à part, si le porteur le souhaite.
