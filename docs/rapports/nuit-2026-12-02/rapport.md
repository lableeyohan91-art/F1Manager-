# Nuit du 02 au 03/12/2026 — tests, D-259, joueur contre IA

Demande du porteur : « refais des tests de long en large et apporte des solutions ou propositions aux éventuels problèmes ; teste la
différence pour Audy et Alpine entre un joueur humain et l'IA ; je veux vraiment que le joueur sente que ses actions ont une
importance ». Mesures **indicatives** (D-120).

## 1. Livré : version 1.36 (commit cf2dc4d, publiée)

- Messagerie : thème + titre seuls dans la liste ; pastille rouge du nombre de messages non lus sur l'onglet ; un fait couvert par
  plusieurs médias n'arrive qu'une fois (« Également repris par ») ; sablier et date qui défile pendant « Continuer ».
- D-257 (tuyaux des recruteurs), D-258 (découvertes, changement d'architecture), D-259 (corrections).
- Suite complète : **709 tests sur 709**.

## 2. Bug trouvé et corrigé

**Dépassement du plafond l'année où la préparation du moteur commence** (D-259). Le développement était déjà engagé quand la
préparation démarrait : Ferrari 215,8 M€, Red Bull 218,8 M€, Mercedes 206,2 M€ pour un plafond de 200,2. Correction : la part qui ne
tient plus sous le plafond cette année-là se paie hors plafond (précision ajoutée à D-259). Les mesures D-259 ont été faites avant.

Deux autres échecs de la première passe étaient dus à la charge de la machine (un test de temps de calcul, un test de 10 saisons
au-delà de 90 s) : ils passent machine libre.

## 3. D-259 évalué

Voir `docs/rapports/d257-d258/rapport.md`, section 5 (tous les indicateurs). En bref :
- effort moteur maximal : n'est plus le meilleur choix (il est devenu le pire, peut-être trop pénalisé, 8 parties ne suffisent pas) ;
- dominations : reculent (champions différents 6,08 → 7,33 ; plus longue série 4,42 → 3,75) ;
- changement d'architecture de l'IA : aussi fréquent, mais plus utile (+0,14 → +0,47 place) ;
- **objectif dépassé** : 4,96 découvertes par saison au lieu de 1 à 2.

## 4. Joueur contre IA (Audy, Alpine)

Outil `tools/joueur-contre-ia.mts`, analyse `tools/analyse-joueur-ia.py`. Mêmes mondes, mêmes graines (4 graines × 6 saisons, 2 pour
PASSIF). L'écurie est menée par :
- **IA** : pas de joueur ;
- **DELEGUE** : un joueur qui délègue tout ;
- **MOTEUR** : délègue tout sauf le moteur (Audy : effort prudent, le meilleur mesuré ; Alpine : meilleur fournisseur visible) ;
- **AVERTI** : MOTEUR + courses en mode assisté (conseils recommandés, au plus 4 au choix ; batterie dépensée au contact) ;
- **PASSIF** : ne délègue rien et ne fait rien ;
- **(erreurs IA)** : prototype `ia.erreurs=1` (les IA font des erreurs de développement selon leur compétence), l'écurie suivie
  en étant exemptée.

**Alpine**

| Indicateur | IA | DELEGUE | MOTEUR | AVERTI | PASSIF | IA (erreurs IA) | AVERTI (erreurs IA) |
|---|---|---|---|---|---|---|---|
| rang moyen | 5.54 | 5.50 | 5.46 | 5.96 | 10.33 | 4.96 | 5.50 |
| rang dernière saison | 5.25 | 3.50 | 3.75 | 4.75 | 11.00 | 6.00 | 6.75 |
| points / saison | 173.50 | 183.46 | 183.38 | 169.04 | 8.42 | 207.04 | 172.88 |
| podiums (total) | 25.50 | 30.25 | 31.25 | 29.75 | 0.00 | 32.50 | 26.50 |
| victoires (total) | 7.50 | 9.50 | 9.75 | 9.50 | 0.00 | 8.50 | 9.00 |
| trésorerie finale | 175.00 | 176.50 | 162.00 | 178.50 | 177.50 | 234.50 | 187.25 |
| ordres / course | 0.00 | 0.00 | 0.00 | 19.04 | 0.00 | 0.00 | 19.27 |

**Audy**

| Indicateur | IA | DELEGUE | MOTEUR | AVERTI | PASSIF | IA (erreurs IA) | AVERTI (erreurs IA) |
|---|---|---|---|---|---|---|---|
| rang moyen | 7.17 | 7.67 | 7.38 | 7.50 | 11.00 | 6.54 | 6.04 |
| rang dernière saison | 3.75 | 3.75 | 4.25 | 5.75 | 11.00 | 4.25 | 3.75 |
| points / saison | 127.79 | 112.21 | 118.83 | 110.17 | 2.50 | 146.54 | 148.58 |
| podiums (total) | 22.25 | 20.25 | 21.75 | 20.50 | 0.50 | 24.75 | 26.25 |
| victoires (total) | 8.75 | 6.75 | 7.75 | 5.25 | 0.00 | 9.75 | 9.25 |
| trésorerie finale | 278.75 | 259.00 | 310.75 | 243.75 | 304.00 | 290.50 | 299.00 |
| ordres / course | 0.00 | 0.00 | 0.00 | 18.44 | 0.00 | 0.00 | 18.61 |

Écarts appariés (même graine) en points par saison, par rapport à l'IA : Alpine DELEGUE +10, MOTEUR +10, AVERTI −4,5, PASSIF −130 ;
Audy DELEGUE −16, MOTEUR −9, AVERTI −18, PASSIF −85. Avec les erreurs de l'IA : l'écurie exemptée gagne +34 (Alpine) et +19 (Audy).

**Lecture (franche).**
1. **Le bruit est grand** : DELEGUE devrait égaler l'IA, et il s'en écarte de −16 à +10 points par saison (de −39 à +50 selon la
   graine). Tout écart plus petit que ≈ 15 points par saison n'est pas significatif avec 4 graines.
2. **Ne rien faire est catastrophique** (dernier, −85 à −130 points par saison) : les décisions comptent dans ce sens-là.
3. **Mais un joueur attentif ne fait pas mieux que l'IA** : ni le choix du moteur (MOTEUR ≈ DELEGUE), ni les courses en mode
   assisté (AVERTI ≈ ou un peu en dessous de MOTEUR). **Objectif non atteint** : aujourd'hui, bien jouer ne se voit pas dans les
   résultats.
4. **Le seul levier net mesuré** : que l'IA se trompe en développement alors que l'écurie suivie ne se trompe pas (+19 à +34 points
   par saison, +0,6 place).

## 5. Campagne G rejouée (valeur des décisions en course, 8 graines, Haas)

| Profil | Résultats | Points | Place moyenne | Mieux / pire que A |
|---|---|---|---|---|
| A — automatique | 320 | 166 | 15.09 | — |
| C — joueur attentif (batterie au contact) | 320 | 128 | 15.63 | 26 % / 38 % |
| D — prise de risque | 320 | 52 | 17.22 | 17 % / 62 % |
| E — volontairement mauvais | 320 | 45 | 17.01 | 16 % / 62 % |

**Régression** : en novembre, le profil C battait l'automatique (+19 % de points, mieux 24 % / pire 7 %). Aujourd'hui il fait **moins
bien** (−23 % de points, pire 38 % du temps). Le levier « batterie au contact » ne marche plus, très probablement depuis les consignes
de course de type F1M (allure, ERS) et l'usure de l'électrique (D-245). Cause exacte à établir (à faire avant toute correction).

## 6. Propositions (à décider par le porteur)

Pour que le joueur **sente** que ses actions comptent, il faut deux choses : qu'elles **rapportent** vraiment, et qu'il **le voie**.

1. **Activer les erreurs de développement de l'IA en jeu, pour toutes les décisions prises par l'IA, y compris les domaines que le
   joueur délègue à son équipe.** C'est le levier le plus fort mesuré (+19 à +34 points par saison). Ce n'est pas un bonus caché : la
   même règle s'applique à tous (un domaine délégué par le joueur se trompe autant que l'IA) ; ce qui est récompensé, c'est de décider
   soi-même. Réserve : il faut vérifier que la hiérarchie reste crédible (mesure de novembre : des erreurs liées seulement à la
   compétence creusent les écarts ; un réglage mixte existe, `ia.erreursCompetence`). → Fiche de conception à rédiger.
2. **Réparer le levier de course** : établir pourquoi gérer sa batterie au contact fait maintenant perdre, puis recaler pour qu'une
   bonne décision au bon moment batte l'automatique (sans rendre l'IA bête : lui donner un temps de réaction réaliste, par exemple).
   → Diagnostic d'abord, puis fiche.
3. **Montrer l'effet des décisions** : après chaque course, une ligne « Vos décisions : +2 places par rapport au plan automatique »
   (calculée en rejouant la course sans les ordres du joueur, comme la campagne G). Pareil en fin de saison pour le développement et
   le moteur. Le joueur voit enfin ce que ses choix ont rapporté (ou coûté). → Fiche à rédiger.
4. **Découvertes** : base 0,02 → 0,008 (visée ≈ 2 par saison), puis remesurer.
5. **Effort moteur** : remesurer avec 30 parties par case avant de conclure que l'effort maximal est trop pénalisé.
6. **Grande campagne d'équilibrage** (déjà prévue) : y inclure le joueur contre IA avec 10 graines au moins, pour réduire le bruit.

Ordre conseillé : 2 (diagnostic) et 3 d'abord (ils touchent directement la sensation du joueur), puis 1.
