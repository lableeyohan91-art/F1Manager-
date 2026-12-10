# Fiche — Joueur attentif : atteindre +10 % face à l'IA (10/12/2026)

Statut : **proposition, à valider par le porteur** (suite de D-304 et D-307, point ouvert « Joueur attentif +10 % »). **Aucun code du
jeu avant validation.** Les mesures proposées au § 6 n'utilisent que les outils de laboratoire (`tools/`) et ne changent pas le jeu.

Demande du porteur (10/12) : « Garder +10 %, améliorer » : trouver ce qui récompense mieux le joueur attentif.

## 1. Ce qu'on sait déjà (mesuré)

| Mesure | Résultat | Source |
|---|---|---|
| Joueur qui suit les conseils du stratège en course (CONSEILS), 3 écuries × 18 graines × 4 saisons, après la batterie corrigée (1.80) | **≈ +3 %** de points face à l'IA | rapport `campagne-p13/d304` |
| Même chose, course par course (Haas, 6 graines × 20 GP) | +0,25 place par course (± 0,12) | campagne G, 10/12 |
| Retirer la limite de 4 décisions par course | **aucun effet** : le joueur n'atteint jamais 4 décisions (240 courses identiques sur 240) | campagne G, 10/12 |
| Accepter toutes les propositions du staff | aucun effet (≈ 0 point, 3 écuries) | rapport `d304` |
| Consignes d'équipe automatiques pour l'écurie déléguée | **aucun effet** (Alpine −2,8 ± 2,4 ; Audi −0,2 ; Haas +0,5 point par saison) | mesure du 10/12 (ci-dessous § 7) |
| Écurie dispensée des erreurs de développement (prototype, 03/12) | **+19 à +34 points par saison** | fiche `fiche-plus-value-joueur.md` |

**Conclusion des mesures en course :** les décisions de course rapportent peu, parce que le muret automatique fait déjà ce qu'un bon
joueur ferait (D-260, cause 1). Chercher encore en course ne donnera pas, seul, les +10 %.

## 2. Ce que la mesure actuelle oublie

Le profil CONSEILS **délègue tout le reste** à son personnel (vérifié dans `tools/joueur-contre-ia.mts`) : développement de la voiture,
qualifications, stratégie d'avant-course, marché, ingénieurs. Or, depuis D-260 (B), **un domaine délégué se trompe comme l'IA**, selon la
compétence du personnel. Le joueur mesuré est donc un joueur qui laisse son personnel décider, **sauf en course**.

Autrement dit : le « +3 % » mesure le seul levier de la course. Le levier mesuré comme le plus fort (le développement, +19 à +34 points
par saison) **n'a jamais été mesuré avec un joueur qui décide lui-même**. Le prototype du 03/12 supprimait les erreurs ; un vrai joueur
peut aussi se tromper.

## 3. Les règles qui encadrent cette fiche

- **Aucun bonus caché pour l'IA, aucun équilibrage artificiel** (CLAUDE.md, D-076). La plus-value doit venir de l'information, de la
  compétence du personnel et des décisions du joueur (D-260 § 3).
- **D-264 (porteur, 04/12)** : « on n'améliore pas pour l'instant les ordres de l'IA. Le but, c'est pas que ça donne toutes les
  réponses. » Les conseils affichés **restent volontairement incomplets**. → Améliorer les conseils du stratège serait une **remise en
  cause de D-264**. Je le signale ici, et je ne le recommande pas (option C).
- **D-262 / D-272** : le « plan simple » des courses simulées est voulu. Il touche le joueur qui **délègue**, pas le joueur attentif :
  hors sujet ici.
- **D-264, niveaux de difficulté** : en veille jusqu'à la clôture du jeu (porteur : « je vais le tester avant »).

## 4. Options

### Option A — Mesurer le joueur complet (aucun changement du jeu) — **recommandée en premier**

Ajouter aux outils de mesure un profil **ATTENTIF** = CONSEILS + il décide lui-même :
1. **le développement** : il ne délègue pas ce domaine et choisit, à chaque décision, ce que l'écran présente comme le meilleur (gain
   prévu affiché le plus élevé, à budget tenable). Il peut se tromper, comme un joueur qui lit l'écran ;
2. **la stratégie d'avant-course** : il prend la carte du stratège la mieux estimée (D-208) ;
3. les qualifications et le marché restent délégués (trop difficiles à jouer « comme un humain » par un programme ; à voir plus tard).

Ce qu'on apprend : si ATTENTIF atteint +10 %, **l'objectif est déjà tenu** et c'était la mesure qui était incomplète. Sinon, on sait
quel domaine manque.

- Coût : outils seulement, ≈ 1 journée de calcul (3 écuries × 18 graines × 4 saisons).
- Risque : le programme joue « parfaitement selon l'écran », ce qu'un humain ne fait pas toujours. Le résultat est donc un **plafond**
  du joueur attentif, à lire comme tel.

### Option B — Consignes qui dépendent du circuit, avec le conseil d'avant-course (D-260 A1, déjà validée, jamais faite)

Chaque circuit a déjà ses sensibilités (usure, chaleur, dépassement). Avant la course, l'ingénieur affiche un conseil lisible (« ici,
économiser les pneus paie ; la batterie compte peu »). L'automatique applique la consigne neutre, sauf si son directeur sportif est
compétent (chance selon la compétence stratégie). Le joueur qui lit le conseil gagne sur les circuits marqués.

- Déjà validée par le porteur le 03/12 (D-260, étape 4 de l'ordre conseillé) : **ce n'est pas une nouvelle décision**, seulement la
  suite du plan.
- Respecte D-264 : c'est une information générale, pas une réponse toute faite tour par tour.
- Coût : moteur de course (sensibilités par circuit) + un écran + mesure avant/après complète (D-076).
- Gain attendu : inconnu. À mesurer **après** A, pour savoir combien il manque.

### Option C — Conseils plus fins du stratège en course (batterie, allure) — **déconseillée**

Ajouter des propositions du stratège sur la batterie et le rythme de course, avec le même calcul que les propositions d'arrêt.

- **Remet en cause D-264** (conseils volontairement incomplets).
- Gain probablement faible : le muret automatique gère déjà la batterie et le rythme. Un conseil ne fait gagner que là où
  l'automatique se trompe, et on a vu (§ 1) que c'est rare.
- Risque de jeu « qui donne toutes les réponses », ce que le porteur ne veut pas.

### Option D — Niveaux de difficulté (D-264, en veille)

En niveau « Normal », le personnel de l'IA se tromperait 1,5 fois plus : le joueur gagnerait mécaniquement. Ce serait honnête (réglage
choisi et affiché), mais le porteur l'a mis en veille. **Je ne le propose pas maintenant** ; je le rappelle seulement comme solution de
secours si A et B ne suffisent pas.

## 5. Ordre conseillé

1. **Option A** (mesure seule). Rapport court avec tous les indicateurs (D-076).
2. Selon le résultat :
   - ATTENTIF ≥ +10 % → objectif tenu ; on corrige la façon de mesurer (le joueur attentif décide aussi hors course) et on ferme le point.
   - ATTENTIF < +10 % → **Option B** (déjà validée), avec mesure avant/après complète.
3. Options C et D seulement sur décision explicite du porteur.

## 6. Mesures de contrôle

- Outil `tools/joueur-contre-ia.mts`, nouveau profil ATTENTIF, Alpine / Audi / Haas, 18 graines × 4 saisons, mêmes graines que la
  mesure D-304 (référence conservée : `docs/rapports/campagne-p13/d304/donnees/`).
- Indicateurs : écart de points apparié avec l'IA (et erreur type), places au classement des constructeurs, rang de la dernière
  saison, podiums, victoires, trésorerie finale, et le détail par domaine décidé (développement seul, avant-course seule, les deux).
- Objectif : **+10 % de points** face à l'IA en moyenne sur les trois écuries ; signalé explicitement s'il n'est pas atteint.

## 7. Annexe : mesure des consignes d'équipe (10/12)

Paramètre de laboratoire `course.consignesJoueur=1` (l'écurie déléguée reçoit les consignes d'équipe automatiques de l'IA en course
simulée), 18 graines × 4 saisons, écart apparié en points par saison :

| Écurie | Consignes − délégué | Consignes − IA | Délégué − IA (rappel) |
|---|---|---|---|
| Alpine | −2,8 ± 2,4 | −8,7 ± 8,0 | −6,0 ± 6,9 |
| Audi | −0,2 ± 1,2 | −24,9 ± 9,9 | −24,7 ± 9,4 |
| Haas | +0,5 ± 1,2 | +1,9 ± 5,6 | +1,4 ± 5,7 |

Aucun effet : les consignes d'équipe n'expliquent pas l'écart du joueur qui délègue. Le paramètre reste un outil de laboratoire
(0 par défaut, jeu inchangé) ; il n'est pas proposé pour le jeu.

## 8. Questions au porteur

1. D'accord pour commencer par **l'option A** (mesurer un joueur qui décide aussi le développement et la stratégie d'avant-course),
   sans rien changer au jeu ?
2. Si le résultat atteint +10 %, considères-tu l'objectif tenu (le joueur attentif est celui qui décide hors course aussi) ?
3. D'accord pour écarter l'option C (elle irait contre ta décision D-264 : conseils volontairement incomplets) ?
