# D-260, étape 1 : muret selon la compétence, assistance en duel coûteuse (03/12/2026)

Rapport court (D-120 : mesures **indicatives**, valeurs provisoires).

## Changements

1. **A2** : le muret automatique (consignes de lutte : batterie, attaque, défense) ne réagit pas à chaque tour ; sa réactivité suit la
   compétence stratégie du directeur sportif (60 % à 12, ±4 % par point, bornée 30–95 %). L'arrêt sous neutralisation peut ne pas être
   vu (70 % à 12, ±4 % par point, bornée 35–95 %). Même règle pour toutes les écuries ; les ordres du joueur ne sont pas concernés.
2. **A3** : l'assistance batterie en duel consomme 0,3 unité de réserve par tour tant qu'une voiture est au contact.
3. **Correction d'un défaut découvert pendant la mesure** : dès que le joueur donnait un seul ordre (ou passait en mode assisté), le muret
   cessait de gérer toute la lutte de la voiture (plus d'attaque forte en duel ni de défense en fin de course). Il gère maintenant tout ce
   que le joueur n'a pas fixé lui-même.

4. **Correction annexe** (révélée par la suite de tests) : l'héritage d'un nouveau team principal est relevé dès son arrivée, et
   l'objectif du propriétaire est relevé si les moyens de la saison le permettent (D-215).

Coefficients : `MURET` dans `src/engine/balance/course.ts`.

## Mesure : campagne G (Haas, 8 graines × 20 GP, mêmes graines et mêmes tirages)

Profils : A automatique ; C joueur attentif (arrêt sous neutralisation, undercut, batterie au contact) ; D prise de risque ; E mauvaise
stratégie. « Mieux / pire » : part des courses où le pilote finit devant / derrière le même pilote du profil A.

| Version | A points | C points | C / A | C mieux | C pire | D points | E points |
|---|---|---|---|---|---|---|---|
| Avant (v1.36) | 166 | 128 | **−23 %** | 26 % | 38 % | 52 | 45 |
| A2 + A3 seuls | 196 | 135 | **−31 %** | 23 % | 38 % | 41 | 43 |
| A2 + A3 + correction | 175 | 210 | **+20 %** | 29 % | 27 % | 71 | 60 |

## Lecture

- **Objectif atteint** : joueur attentif ≥ +10 % de points face à l'automatique (+20 %).
- **Objectif non atteint** : « pire dans 15 % des courses au plus » : 27 %. Le joueur attentif gagne souvent, mais perd encore souvent
  (le jeu reste risqué ; ses décisions sont des règles simples, un vrai joueur peut choisir mieux).
- La prise de risque (D) et la mauvaise stratégie (E) restent nettement perdantes (−59 % et −66 % face à A) : jouer mal coûte toujours.
- **La cause principale était le défaut corrigé (point 3)**, pas l'absence de levier : A2 + A3 seuls ne suffisaient pas (−31 %).
- Le profil A varie d'une version à l'autre (166, 196, 175) : l'automatique est lui-même touché par A2 et A3 ; avec 8 graines, le bruit
  reste de l'ordre de ±10 %.

## Suite

- Joueur contre IA sur saisons complètes (Audy, Alpine) avec ces changements, puis étape B (erreurs de développement selon la compétence).

---

# Étape B : erreurs de développement du personnel (03/12/2026)

## Changement

Les erreurs de développement selon la compétence (prototype `IA_ERREURS`, mesuré le 27/11) sont **actives par défaut** : intensité 1,
part de la compétence 0,5 (moitié selon la compétence du pôle, moitié uniforme, pour ne pas creuser la hiérarchie). Elles touchent toutes
les décisions prises par le personnel, écuries de l'IA **et domaines délégués du joueur** (porteur, 03/12 : « oui »). Une décision prise
par le joueur lui-même n'en a pas. Quand le directeur technique de l'écurie du joueur mise sur un mauvais concept, un message interne le
signale (événement `conception.erreur_concept`, avec sa cause).

## Mesure 1 : joueur qui développe lui-même contre IA (4 graines × 4 saisons, mêmes graines)

« Sans erreur » = l'écurie suivie est exemptée des erreurs (approximation d'un joueur qui décide bien son développement) ; « IA » = la même
écurie menée par l'IA, avec les erreurs. Points constructeurs par saison.

| Écurie, intensité | IA (erreurs) | Sans erreur | Écart | Saisons mieux / pire |
|---|---|---|---|---|
| Audy, 0,5 | 60,7 pts (8,8e) | 90,8 pts (7,7e) | **+50 %** | 14 / 2 sur 16 |
| Alpine, 0,5 | 180,1 pts (5,2e) | 197,7 pts (4,9e) | **+10 %** | 11 / 5 sur 16 |
| Audy, 1 | 77,8 pts (8,1e) | 94,4 pts (7,2e) | **+21 %** | 10 / 6 sur 16 |

L'objectif (+10 à +20 % pour un joueur attentif) est atteint ou dépassé. Avec 4 graines, le bruit est fort : l'écart entre les intensités
0,5 et 1 pour Audy n'est pas significatif (l'intensité 1 ne fait pas « moins » d'écart en réalité). Alpine n'a pas été mesurée à 1.

## Mesure 2 : équilibre entre écuries (10 graines × 10 saisons, tous les indicateurs)

Fichiers complets : `donnees/equilibrage-*.md`. Principaux indicateurs :

| Indicateur | Sans erreurs | Erreurs 0,5 | Erreurs 1 (retenu) |
|---|---|---|---|
| Champions constructeurs différents sur 10 saisons | 5,5 | 4,8 | 5,4 |
| Champions pilotes différents sur 10 saisons | 6,1 | 5,3 | 5,9 |
| Plus longue série de titres constructeurs | 2,9 | 3,0 | 2,5 |
| Séries avec 5 titres consécutifs ou plus | 10 % | 0 % | 0 % |
| Remontées (+3 places d'une saison à l'autre) | 15,1 | 12,9 | 14,4 |
| Transitions de saison sans changement d'étage | 2 % | 4 % | 7 % |
| Écart de performance 1re–dernière voiture (%) | 0,96 | 1,09 | 1,07 |
| Titre encore ouvert avant la dernière manche | 31 % | 45 % | 30 % |
| Dominations pilotes (≥ 120 points) | 8 % | 10 % | 11 % |
| Domination constructeurs (≥ 150 points) | 18 % | 19 % | 17 % |
| Saisons où la dernière écurie marque | 98 % | 92 % | 95 % |
| Vainqueurs de GP différents par saison | 8,4 | 8,4 | 8,3 |

Lecture : l'intensité 1 garde l'équilibre proche de la référence (champions, remontées, séries). Défavorable : un peu plus de saisons
sans changement d'étage (2 → 7 %) et de dominations pilotes (8 → 11 %), un écart de performance un peu plus grand. L'intensité 0,5 donne
un titre plus souvent ouvert (45 %) mais moins de champions différents et de remontées. **Choix provisoire : intensité 1**, à revoir lors
de la grande campagne d'équilibrage (10 graines restent peu).

---

# Point D : progression des voitures pendant la saison (03/12/2026) — mesure, rien n'est changé

Outil : `tools/progression-saison.mts` (10 graines × 3 saisons, 11 écuries : 330 écurie-saisons). Pour chaque écurie et chaque saison,
rang moyen de la voiture (meilleur des deux pilotes, rang de la voiture sur le circuit) sur les 5 premiers et les 5 derniers Grands Prix.
Une partie de l'écart vient des circuits (différents en début et en fin de saison) : c'est un plafond haut de la vraie progression.

| Réglage (paramètre d'expérience) | Écart moyen (places) | Gagne ≥ 2 places | Perd ≥ 2 places | Bouge ≥ 3 places | 1re saison, écart moyen |
|---|---|---|---|---|---|
| Version 1.38 (référence) | 1,10 | 8 % | 9 % | 3 % | 0,72 |
| Gain des projets × 1,5 (`conception.progression`) | 1,18 | 9 % | 11 % | 7 % | 0,73 |
| Gain des projets × 2 | 1,14 | 9 % | 11 % | 5 % | 0,77 |
| Paquets d'évolutions × 2 (`conception.paquets`) | 1,28 | 11 % | 12 % | 8 % | 0,91 |
| Paquets d'évolutions × 3 | 1,28 | 12 % | 12 % | 7 % | 0,86 |

Équilibre (10 graines × 10 saisons ; fichiers non conservés, extrait) :

| Indicateur | Référence | Gain × 1,5 | Gain × 2 | Paquets × 2 | Paquets × 3 |
|---|---|---|---|---|---|
| Champions constructeurs différents / 10 saisons | 5,4 | 4,9 | 5,5 | 5,1 | 5,2 |
| Plus longue série de titres | 2,5 | 2,3 | 3,1 | 3,2 | 2,8 |
| Séries avec 5 titres consécutifs ou plus | 0 % | 0 % | 10 % | 20 % | 10 % |
| Remontées (+3 places d'une saison à l'autre) | 14,4 | 15,6 | 13,6 | 15,2 | 13,8 |
| Titre ouvert avant la dernière manche | 30 % | 36 % | 36 % | 37 % | 37 % |
| Dominations pilotes (≥ 120 points) | 11 % | 12 % | 4 % | 6 % | 5 % |
| Saisons où la dernière écurie marque | 95 % | 90 % | 89 % | 92 % | 88 % |
| Écart 1re–dernière voiture (%) | 1,07 | 1,08 | 1,12 | 1,09 | 1,27 |

## Lecture

- **Constat confirmé** : une voiture ne change presque pas de rang pendant une saison (8 % des écuries gagnent 2 places ou plus ; la
  1re saison est quasi figée). En F1 réelle, 2 à 3 écuries sur 11 bougent nettement chaque année.
- **Augmenter le gain des évolutions ne règle rien** : toutes les écuries progressent au même rythme, l'ordre ne bouge pas.
- **Des paquets plus gros aident un peu** (11–12 % au lieu de 8 %, 1re saison moins figée) mais **l'objectif n'est pas atteint**, et
  l'équilibre se dégrade sur un point (séries de 5 titres : 0 → 20 % à × 2).
- Cause probable : la progression d'un projet est une part de l'écart à la frontière, la même pour tous à compétence égale ; rien ne
  crée de différence nette entre écuries pendant la saison. Il faut une mécanique qui différencie (proposition au porteur), pas un
  coefficient. **Aucun réglage n'est changé.**
