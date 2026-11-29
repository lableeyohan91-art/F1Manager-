# Fiche de conception — qualifications jouables (D-206, étape 3)

> Statut : **À VALIDER par le porteur.** Aucun code avant validation (CLAUDE.md). Valeurs chiffrées PROVISOIRES (D-120).

## 1. Intention

Aujourd'hui les qualifications (Q1, Q2, Q3) sont **calculées d'un bloc** : chaque pilote fait 2 tours lancés par séance, la piste
s'améliore d'une séance à l'autre, une erreur est possible. Le joueur n'y fait rien.

Objectif : une séance où le joueur **choisit quand envoyer ses pilotes en piste**, avec de vrais dilemmes :

- sortir **tôt** : piste moins rapide, mais peu de trafic, et un temps « en banque » si la pluie ou un drapeau rouge arrive ;
- sortir **tard** : piste plus rapide (gomme, température), mais plus de trafic, et le risque de ne pas avoir de second essai ;
- faire **un ou deux** tours lancés ; **rappeler** un pilote dont le tour est gâché par le trafic.

Inspiration : les jeux de gestion du genre (mécaniques seulement).

## 2. Modèle proposé

### Le temps de la séance

Chaque séance est découpée en **créneaux** (proposé : 6 créneaux par séance, soit environ 3 min chacun pour Q1). À chaque créneau, chaque
pilote est soit au garage, soit en piste (un **essai** = un tour de sortie, un tour lancé, un tour de rentrée ≈ 2 créneaux).

### Temps d'un tour lancé

temps = rythme du pilote et de la voiture (comme aujourd'hui) − **évolution de la piste** (croît avec le créneau, pas seulement avec la
séance) + aléa de tour + erreur possible (régularité, comme aujourd'hui) + **trafic** (si le tour lancé tombe dans un créneau chargé,
probabilité de perdre 0,2 à 1 % selon le nombre de voitures en piste) + **humidité** (la météo de la séance, même modèle d'humidité que la
course : lot 10).

### Événements

- **Drapeau rouge** (rare, proposé 5 % par séance, plus sur les circuits à risque) : les tours en cours sont perdus, le chronomètre
  s'arrête, tout le monde ressort ensemble (trafic maximal).
- **Pluie** : si une averse arrive, les premiers temps deviennent impossibles à battre. C'est le pari du « sortir tôt ».

### Ce que décide le joueur (commande commune `qualif.plan`, modifiable pendant la séance)

Pour chaque pilote et chaque séance : les créneaux où il sort (1 ou 2 essais), et pendant la séance : **envoyer** maintenant, **rappeler**
(le tour en cours est abandonné). Pneus : tendres en qualification (pas d'allocation de trains, voir les questions).

### L'IA

Même commande. Plan de son stratège selon des règles lisibles : les écuries de tête ne font qu'un essai en fin de séance en Q1 si elles
sont nettement au-dessus de la limite d'élimination ; les autres font deux essais (milieu et fin) ; si le radar annonce de la pluie,
sortie anticipée. Compétence du stratège : il lit plus ou moins bien le radar (comme en course).

### Regarder ou simuler

- **Simuler** : l'IA du stratège décide pour le joueur (comme aujourd'hui, mais avec le nouveau modèle).
- **Regarder** : écran semblable à la course en direct : chronomètre de la séance, classement avec la limite d'élimination, piste 2D,
  boutons « Envoyer » / « Rappeler » par pilote, vitesses x1 à Max, retour en x1 aux moments importants (pluie, drapeau rouge, pilote menacé
  d'élimination).

## 3. Points à surveiller

- **Ne pas changer la hiérarchie** : le pilote le plus rapide doit rester le plus souvent devant. Mesure avant/après sur les mêmes
  graines : part des poles du plus rapide, écart moyen grille ↔ rythme, éliminés surprises en Q1, effets sur les saisons (D-076).
- **Coût de calcul** : faible (une vingtaine de tours lancés par séance), aucun souci.
- **Déterminisme** : tout passe par le générateur à graine, flux séparé « qualifications » ; l'aperçu (regarder) donne le même résultat
  que la simulation.

## 4. Format de sauvegarde, tests

- Plan de qualification du joueur dans `GrandPrix.direct` (déjà sauvegardé) ; sinon numéro de version, migration et test.
- Tests : même grille en regardant et en simulant ; un tour lancé en fin de séance est en moyenne plus rapide ; trafic plus fréquent dans
  les créneaux chargés ; drapeau rouge qui annule les tours en cours ; pluie qui fige les temps ; l'IA passe par la même commande.

## 5. Questions au porteur

1. **Nombre de créneaux** par séance : 6 (simple) te convient-il, ou veux-tu un vrai chronomètre seconde par seconde (plus long à faire,
   plus long à jouer) ?
2. **Allocation de pneus** (nombre de trains tendres limité, à garder pour la course) : je recommande de **ne pas** l'ajouter maintenant
   (chantier à part, il toucherait aussi la course).
3. **Drapeau rouge en qualification** : on le garde (proposé 5 % par séance) ?
4. Regarder les qualifications : faut-il le **proposer à chaque Grand Prix** (comme la course), ou seulement en option ?
