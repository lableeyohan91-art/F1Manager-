# Fiche — qualifications : moins de loterie due au trafic (D-225)

> Statut : **principe VALIDÉ** par le porteur le 30/11 (« A oui, B oui aussi, C non »). Cette fiche précise le comment ; les valeurs
> seront PROVISOIRES (D-120), rangées dans `QUALIF_CHRONO` (`src/engine/balance/course.ts`).

## Constat (mesure du 30/11, 8 graines × 1 saison)

- 43 % des tours lancés de qualification sont gênés par le trafic ; une gêne coûte 0,2 à 1 % du tour, plus que l'avance d'un très bon
  pilote sur son coéquipier (Verstapen sur Hadjard : 0,55 % en moyenne avant le tour).
- Verstapen devant Hadjard 78 % du temps ; sur ses 35 défaites, 22 viennent de tours tous gênés par le trafic, 3 d'une erreur, 10 du
  hasard ordinaire.
- Cause : tous les stratèges font sortir leurs pilotes aux mêmes instants (`planSorties` = 30 % et 75 % de la séance) ; les 20 voitures
  sont en piste ensemble, le risque de gêne atteint son maximum (45 % par tour). Un tour gêné n'est jamais refait.

## Cible (porteur)

« Hadjar a déjà battu 6 fois Max en 20 GP » : le meilleur des deux coéquipiers devant **environ 70 à 80 %** du temps, mais pour de
bonnes raisons (forme du jour, feeling avec la voiture, erreur), pas à cause du trafic. Indicateurs suivis avant / après, mêmes graines :
part des tours gênés, duels de coéquipiers (Red Bul et toute la grille), causes des défaites, victoires depuis la pole (52 % réglé en
D-198), nombre de sorties et d'abandons de tour.

## A. Chaque stratège choisit ses moments de sortie

- Le plan d'une séance n'est plus fixe : le stratège choisit, pour chaque sortie, un instant parmi des **créneaux** (début, milieu, fin
  de séance), en pesant :
  - la **piste qui s'améliore** (sortir tard = piste plus rapide, + `evolutionParMinute` par minute) ;
  - le **trafic attendu** : il estime l'affluence de chaque créneau d'après les sorties des séances précédentes (information publique),
    avec une erreur qui diminue avec sa compétence stratégie ;
  - les **risques** de fin de séance : drapeau rouge, pluie annoncée par son radar (déjà pris en compte).
- Résultat attendu : les sorties s'étalent ; certains prennent le risque de sortir tard, d'autres sortent tôt sur une piste plus libre.
- Le joueur garde la main sur ses plans (déjà possible en qualifications regardées) ; sans plan, son stratège décide avec la même règle.
  Mêmes règles pour l'IA et le joueur (D-012).

## B. Un tour gêné peut être abandonné et refait

- Quand un tour lancé est gêné (ou gâché par une erreur), le pilote peut **l'abandonner** : tour lent pour refaire un écart, puis
  nouveau tour lancé, **si le temps de la séance le permet** (passer la ligne avant le drapeau à damier).
- Coût : usure du train (D-213 : un tour de plus), et le temps perdu peut faire rater la fin de séance. Décision du pilote selon son
  intelligence de course ; le joueur peut aussi la donner (ordre « refaire un tour »).
- Le trafic reste réel : refaire un tour ne protège pas d'une nouvelle gêne.

## Non retenu

- (C) Baisser le risque ou le coût du trafic par simple réglage : refusé par le porteur.

## Attributs et lecteurs

| Attribut | Lu par |
|---|---|
| Compétence stratégie du directeur sportif (existe) | estimation de l'affluence par créneau (A) |
| Intelligence de course du pilote (existe) | décision d'abandonner un tour gêné (B) |

Aucun nouvel attribut de personne. Sauvegarde : plans et ordres de qualification déjà enregistrés (D-209) ; un ordre de plus.

## Après la mesure

Si, une fois le trafic corrigé, le meilleur pilote passe nettement au-dessus de la cible (vers 90 %), la part de la forme du week-end en
qualification (`QUALIFS.partFormeWeekend`, aujourd'hui 0,6) est le levier naturel : **proposé au porteur, pas appliqué sans lui** (D-095).
