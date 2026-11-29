# Fiche de conception — qualifications jouables avec chronomètre (D-209)

> Statut : **À VALIDER par le porteur** (format « vrai chronomètre » choisi le 29/11, D-209). Aucun code avant validation.
> Valeurs chiffrées PROVISOIRES (D-120). Version 2 : chronomètre, et remarques de l'audit externe (météo, trafic, non-domination).

## 1. Intention

Le joueur choisit **quand** envoyer ses pilotes en piste pendant Q1, Q2 et Q3 et peut les **rappeler**, avec de vrais dilemmes :
sortir tôt (piste plus lente, mais peu de trafic et un temps assuré si la pluie ou un drapeau rouge arrive) ou tard (piste plus rapide,
plus de trafic, risque de ne pas avoir de second essai). Inspiration : les jeux de gestion du genre (mécaniques seulement).

## 2. Le chronomètre

- Durées réelles : Q1 18 min, Q2 15 min, Q3 12 min ; le temps avance par pas de **10 secondes** de séance (pas du moteur, déterministe).
- Un **essai** = tour de sortie (temps réel d'un tour × `facteurSortie`), tour lancé, tour de rentrée ; un pilote peut enchaîner deux
  tours lancés sur le même train si ses pneus le permettent (le second est plus lent : usure).
- Un tour lancé **commencé** avant le drapeau à damier compte (règle réelle).
- Vitesses comme en course (x1 = temps réel, … Max) ; retour en x1 aux moments importants (pluie, drapeau rouge, pilote sous la limite
  d'élimination dans les 3 dernières minutes).

## 3. Temps d'un tour lancé (formule)

temps = rythme de qualification (comme aujourd'hui : voiture, pilote, forme, réglage, essais libres)
  − **évolution de la piste** : `evolutionParMinute` × minutes écoulées depuis le début de Q1 (la gomme se dépose ; remplace l'évolution
    par séance d'aujourd'hui, même total sur les trois séances)
  + aléa de tour (comme aujourd'hui) + erreur possible (régularité, comme aujourd'hui)
  + **trafic** : probabilité `traficBase` × (voitures en tour lancé ou de sortie dans la même minute − 1), bornée à `traficMax` ; s'il y
    a trafic, perte tirée entre `perteTraficMin` et `perteTraficMax` % du tour
  + **humidité** : la pénalité des pneus selon l'humidité de la piste au moment du tour (même modèle que la course, lot 10).

## 4. Météo des qualifications

- Même journée que la course ? Non : les qualifications ont lieu la veille. Leur météo est tirée **à part**, avec le **climat du mois**
  (même probabilité de pluie que la course), dans un flux de hasard séparé `qualifs.meteo`. Une averse peut commencer ou finir pendant
  une séance (même modèle d'averses et d'humidité que la course, à l'échelle des minutes).
- Le radar de l'écurie (un seul par écurie, comme en course) annonce l'humidité des 10 prochaines minutes, avec son erreur.

## 5. Événements

- **Drapeau rouge** : probabilité `rougeParSeance` (≈ 5 %) × risque d'accident du circuit / référence. Les tours lancés en cours sont
  perdus, le chronomètre s'arrête, la séance reprend avec tout le monde en piste (trafic maximal).
- Pluie : voir § 4.

## 6. Ce que décide le joueur (commande commune `qualif.plan`, modifiable en direct)

Pour chaque pilote et chaque séance : l'heure de sortie de chaque essai (1 à 3 essais), le nombre de tours lancés par essai (1 ou 2),
pneus (tendres sur le sec, intermédiaires ou pluie selon l'humidité). En direct : **Envoyer** maintenant, **Rappeler** (le tour lancé en
cours est abandonné). Pas de nombre limité de trains de pneus (D-209).

## 7. L'IA

Même commande, plan du stratège selon des règles lisibles : deux essais (milieu et fin de séance) ; un seul en fin de Q1 pour une
voiture nettement au-dessus de la limite d'élimination ; sortie avancée si le radar annonce la pluie ; style (prudent, équilibré, offensif)
qui avance ou retarde les sorties.

## 8. Regarder ou simuler

« Simuler » : le stratège décide pour le joueur, avec le même modèle. « Regarder » : écran comme la course en direct (chronomètre de la
séance, classement avec la limite d'élimination, piste 2D, Envoyer / Rappeler par pilote, radar). Proposé **en option** à chaque Grand
Prix (comme la course), pas imposé.

## 9. Mesures et critères (D-076)

- **Non-domination** (audit externe) : aucun plan simple (« toujours sortir à la dernière minute », « toujours tôt », « un seul essai »)
  ne doit gagner presque toujours face au plan du stratège : on mesure chaque plan contre les autres sur les mêmes qualifications.
- **Hiérarchie respectée** : part des poles du plus rapide, écart moyen grille ↔ rythme, éliminés surprises en Q1, avant / après.
- Saisons complètes 20 × 30 avant / après ; temps de calcul (une séance chronométrée coûte plus que le calcul d'aujourd'hui).
- Déterminisme : même grille en regardant et en simulant.

## 10. Coefficients nouveaux (dans `src/engine/balance/`)

`facteurSortie`, `evolutionParMinute`, `traficBase`, `traficMax`, `perteTraficMin`, `perteTraficMax`, `rougeParSeance`, durées des
séances, pas du chronomètre, horizon du radar de qualification. Tous PROVISOIRES.

## 11. Questions au porteur

1. Durées réelles des séances (18 / 15 / 12 min) : d'accord ?
2. Jusqu'à **3 essais** par séance et 1 ou 2 tours lancés par essai : d'accord, ou plus simple (2 essais, 1 tour lancé) ?
3. Météo des qualifications **tirée à part** (veille de la course, même climat du mois) : d'accord ?

## 12. Réalisation (29/11)

- Moteur : `src/engine/systems/saison/qualif-chrono.ts` (fonction pure `qualifierChrono`, météo `humiditesQualif`, plan du stratège
  `planStratege`) ; coefficients `QUALIF_CHRONO` ; ancien calcul gardé derrière le paramètre de banc `qualifs.chrono` = 0 (comparaisons).
- Commandes communes `qualif.plan` (plan d'une séance) et `qualif.ordre` (envoyer, rappeler) ; aperçu `apercuQualifications` (même calcul
  que la grille de la course, testé).
- Écran `QualifDirect` : chronomètre, classement avec limite d'élimination, statut de chaque voiture, Envoyer (1 ou 2 tours lancés) /
  Rappeler, vitesses x1 à Max, retour en x1 aux moments importants (drapeau rouge, pluie, pilote éliminé à moins de 3 minutes de la fin).
- Réglages faits en mesurant : amélioration de la piste 0,002 → 0,015 % par minute (sinon sortir tard n'était jamais rentable) ; le
  stratège fait trois sorties (sinon « trois sorties » battait son plan à deux de 1,7 place : une sortie ne coûte rien sans trains comptés).
- D-213 (29/11) : trains de pneus comptés ; le stratège fait désormais une sortie sur train usé puis une dernière sur train neuf avec deux
  tours lancés (les trois sorties gaspillaient des pneus). Mesures : `fiche-trains-pneus-strategies.md` § 7.
