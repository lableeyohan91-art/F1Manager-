# Chantier gameplay des courses — ce qui a été construit (D-203, 29/11/2026)

> Plan validé : `docs/rapports/gameplay-course/diagnostic-et-propositions.md` (D-203). Valeurs PROVISOIRES (D-120). Les mesures sont dans
> `docs/rapports/gameplay-course/rapport.md`.

## Lot 1 — contrôle et banc de décision

- **Trois modes** pour la course regardée (commande `course.regarder`) : **automatique** (le stratège gère, comme pour l'IA), **assisté**
  (par défaut : l'équipe réagit seule à la météo, le stratège **propose** ses décisions — au plus 4 par course — au lieu de les prendre),
  **manuel** (rien d'automatique).
- Onglets **Pilote 1 / Pilote 2** toujours accessibles, avec consignes en cours, état des pneus, ordres d'arrêt et consignes.
- Après un arrêt avancé ou un arrêt imposé (ordre, neutralisation, undercut), la fin de course est **recalculée** comme le ferait une
  équipe (meilleure suite de relais, 1 à 3 relais, pneus du moment, règle des deux composés) ; avant, les tours restants étaient
  répartis à l'identique et l'on tombait dans la falaise.
- Un ordre du joueur prime, pendant son tour, sur toute règle automatique.
- Outil `tools/banc-decisions.mts` : chaque situation réelle (undercut, couverture, arrêt sous neutralisation, météo, overcut) est jouée
  avec et sans la décision, mêmes tirages.

## Lot 2 — vie des pneus en fourchette (demande du porteur)

Chaque train a une **vie réelle cachée** (nominale ± 10 %) ; l'usure s'accumule tour par tour : +35 % dans l'air perturbé d'une autre
voiture (surchauffe), 40 % d'un tour pendant une neutralisation, × consignes d'attaque ; mise en température plus longue par temps froid.
L'équipe ne connaît que la vie nominale : elle peut se tromper.

## Lot 3 — valeur de la position en piste

Air perturbé 0,25 → 0,4 s par tour ; une petite avance de rythme ne suffit plus à doubler (probabilité de base 0,05 → 0,02) ; facilités
de dépassement resserrées selon la difficulté du circuit (Monza reste facile, Monaco très difficile).

## Lots 5 et 6 — neutralisations et leviers

- Drapeau rouge : changement de pneus **libre** pour tous ; le stratège conseille un composé, le joueur peut en choisir un autre.
- Sous voiture de sécurité ou VSC, l'IA **évalue** l'arrêt (projection) au lieu d'appliquer un seuil.
- Conduite : les petites erreurs et la fatigue suivent la consigne **du tour** (agressive : erreurs × 1,5, fatigue × 1,3).
- Carburant agressif : l'économie forcée se paie dans le **dernier tiers** de la course.

## Lots 7 et 8 — le stratège qui projette, ses erreurs, ses objectifs

- Avant de décider (IA) ou de proposer (joueur), le stratège **projette** la course avec et sans la décision, sur 15 tours, **sans
  connaître l'avenir** : pas de panne ni de neutralisation future, météo selon son radar seulement, vie nominale des pneus.
- Son estimation reçoit une **erreur** qui dépend de sa compétence stratégie (écart type de 0,3 à 1,6 place) : les bons coups comme les
  erreurs « à la Ferrari » émergent de là, pour l'IA comme pour le stratège du joueur. Même le meilleur se trompe.
- Il agit si l'estimation dépasse le seuil de son style (prudent 0,8, équilibré 0,5, offensif 0,2 place), abaissé hors des points (il
  tente davantage) et relevé sur le podium (il protège).
- **Briefing** avant le départ : stratégies à 1 et 2 arrêts avec son estimation de l'usure, fiabilité de cette estimation (stratège,
  longs relais des essais libres), difficulté de dépasser, risque de pluie (climat du mois), adversaires à surveiller.

## Lot 9 — explications vraies

Pour chaque ordre du joueur, la **même course est rejouée sans lui** (mêmes tirages), 5 tours après puis à l'arrivée : « arrêt au tour 26 :
−0,9 s et 4 places perdues par rapport à la même course sans cette décision ». Jamais un conseil : seulement un bilan après coup.

## Lot 10 — météo à paris

Humidité de la piste de 0 à 1 qui monte pendant une averse (selon son intensité) et baisse ensuite ; averses d'intensité variable, parfois
deux ; trois familles de pneus : **secs**, **intermédiaires**, **pluie**, chacune meilleure dans une plage d'humidité ; pneus de pluie qui
surchauffent sur le sec ; **radar** à 6 tours avec une erreur qui grandit avec l'horizon et dépend du stratège. Les propositions météo
lisent l'humidité du tour écoulé et le radar, jamais la vraie météo à venir.

## Coût de calcul

Une course complète : ≈ 63 ms (contre 22 ms avant le chantier), à cause des projections du stratège ; une saison simulée : ≈ 5,1 s (contre 4,7 s avant, +9 %), mesurée sur
20 graines × 30 saisons. La recherche de stratégie a été accélérée (coûts pré-calculés).

## Limites connues

- Le joueur ne peut pas encore lancer lui-même une projection « et si » (seul le stratège propose).
- Pas de drapeau jaune ; pas d'intensité de pluie visible autrement que par le radar ; pas de choix de pneus au départ sous la pluie.
- Les estimations du stratège fondées sur le radar peuvent être très confiantes (« +8 places ») alors que le radar se trompe au-delà de
  quelques tours.

## Vitesses de la course regardée (D-205)

- Vitesses en multiples du temps réel d'un tour : x1 (un tour dure autant qu'en vrai, environ 1 min 30), x2, x4, **x8 (par défaut,
  ≈ 10 min pour une course de 60 tours)**, x16, x32, x64, x128, puis Max (8 tours par seconde). Pause à tout moment.
- Moments importants (neutralisation, changement de météo, abandon, arrêt d'une voiture juste devant ou derrière, proposition du
  stratège) : retour automatique en **x1** par défaut ; le joueur peut choisir la pause ou ne rien changer.
- Une proposition du stratège restée sans réponse pendant un tour entier n'est plus d'actualité.
- Changer de vitesse ou mettre en pause ne fait pas recommencer le tour ; sur la piste 2D, les voitures glissent pendant tout le tour.
- Coût : 20 à 110 ms de calcul par tour affiché sur PC (propositions comprises), largement sous la durée d'un tour même en x128.

## Affichage de la course regardée (D-206, étape 1)

- **Jauges du pilote** (`tableauPilote`, moteur) : usure estimée des pneus et tours avant la falaise (vie nominale avec l'estimation
  de l'usure par l'équipe ; la vie réelle du train reste cachée), batterie (réserve / 4), marge de carburant à l'arrivée avec la consigne
  en cours (négative : économie forcée dans le dernier tiers).
- **Historique des pneus** de chaque voiture dans le classement (relais faits, relais en cours).
- **Graphique météo** (`MeteoDirect`) : humidité mesurée jusqu'au tour en cours, radar de l'équipe sur 5 tours (imparfait), plages où
  chaque famille de pneus est la meilleure (`plagesPneus`, tirées des pénalités du moteur : aucun seuil recopié dans l'interface).

## Infos de décision du joueur (D-207)

Le stratège conseille, le joueur décide. Dans l'onglet de chaque pilote :

- **Si on rentre maintenant** (`siArretMaintenant`, moteur) : perte au stand sur ce circuit (voie des stands × facteur de
  neutralisation + immobilisation de l'équipe), place de sortie et écarts avec les voitures qui l'encadreraient, avec les écarts du
  moment (les autres supposées ne pas s'arrêter ; approximatif sous voiture de sécurité, le peloton se resserrant).
- **Voisins** (devant, derrière) : écart, tendance sur 3 tours, dernier temps au tour, pneus (composé, tours, arrêts).
- **Derniers temps au tour** du pilote ; perte d'un arrêt ici, normale et sous voiture de sécurité.
- **Avis du stratège en fourchette** (`estimerDecisionDetail`) : plus bas et plus haut des scénarios imaginés, ± l'erreur habituelle du
  stratège (écart type de sa compétence), et la valeur la plus probable. L'avis lui-même ne change pas (même calcul qu'avant).
