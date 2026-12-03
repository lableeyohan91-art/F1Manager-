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
