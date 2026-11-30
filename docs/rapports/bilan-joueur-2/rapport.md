# Bilan joueur n°2 (10 saisons, départ Audy) — corrections et mesures (30/11/2026)

Mesures INDICATIVES (D-120). Tous les indicateurs suivis sont dans les fichiers joints.

## 1. Classement attendu par le conseil (D-222)

**Défaut confirmé** : le conseil classait les écuries selon l'apport du propriétaire et les revenus commerciaux, sans plafond de
dépenses. Au départ : Audy « attendue » 1re, Cadilac 2e, Ferrary 6e, McLarren 8e.

**Correction** (porteur : « ok vas-y » ; remise en cause signalée de D-215) : classement de ce que le team principal a **hérité** à
son arrivée : indice de la voiture (l'essentiel), installations, argent compté seulement jusqu'au plafond. Relevé à l'arrivée, renouvelé
après 4 saisons en poste. Au départ : Mercédes 1re, McLarren 2e, Ferrary 3e, Red Bul 4e … Audy 10e, Cadilac 11e.

Mesure, 6 graines × 10 saisons, IA seule, mêmes graines (`conseil-avant-d222.md`, `conseil-apres-d222.md`) :

| Indicateur (par saison, 11 écuries) | Avant | Après |
|---|---|---|
| Avertissements du conseil | 0,82 | 0,30 |
| Avertissements levés (objectif tenu) | 0,15 | 0,12 |
| Part des avertissements levés | 18 % | 40 % |
| Renvois de team principal | 0,42 | 0,12 |
| Renvois sans avertissement | 0 | 0 |
| Dividendes pris sur l'argent dormant | 6,27 | 6,42 |
| Reculs de voiture expliqués | 1,48 | 1,72 |
| Renvois d'écuries classées 9e ou plus loin | 18 | 6 |

Avertissements suivis sur l'état des écuries (4 graines × 8 saisons, `tools/diagnostic-avertissements.mts`) : avant 7 tenus sur 25
(écart moyen au rang attendu : 6,1 places) ; après 5 tenus sur 9 (écart moyen : 3,0 places).

- **Effet voulu** : les renvois injustes disparaissent (une écurie lente n'est plus « attendue » en tête).
- **Défavorable, à surveiller** : le conseil devient peu sévère : 0,12 renvoi par saison pour 11 écuries, soit environ un tous les
  8 ans. En F1 réelle, plusieurs team principals changent certaines années (pour toutes causes : ce chiffre ne compte que les renvois du
  conseil). Pas de recalibrage sans le porteur (D-095) ; leviers possibles : `CONSEIL.ecartGrave` / `ecartRepete` (écart toléré),
  `ATTENDU.renouvellementAnnees`.
- Le nombre de dividendes pris est très élevé avant comme après (≈ 6 par saison) : déjà présent, hors de ce changement ; à regarder.

## 2. Corrections sans changement de règle

- Sauvegarde automatique après chaque Grand Prix et au moins toutes les 4 semaines (avant : une fois par an).
- Choix « moments importants » (x1, pause, rien) retenu d'une séance à l'autre et valable aussi en qualifications.

## 3. Nouveautés validées par le porteur

- **File d'attente des projets de pièces** (« ok pour la file d'attente ») : jusqu'à 6 projets choisis par le joueur, lancés dans
  l'ordre dès que la validation ordinaire l'accepte. Test `tests/file-projets.test.ts`.
- **Offre pour un poste de réserviste** (« on veut recruter le réserviste aussi ») : choix « titulaire / réserve » dans l'offre ; un
  titulaire en place juge moins bien une offre de réserviste (`OFFRE_RESERVE.malusTitulaire`). L'IA ne change pas sa façon de recruter
  (elle pourvoit toujours sa réserve comme avant). Test `tests/offre-reserve.test.ts`.

## 4. Vente d'une personne sous contrat (D-226)

**Diagnostic** : la règle d'une écurie de l'IA pour vendre (`iaCede`) **ne regardait jamais l'indemnité proposée** : elle vendait
seulement un pilote nettement moins bon que son coéquipier, ou en crise. Payer plus ne changeait rien.

**Nouvelle règle** (porteur : « oui ok ») : l'écurie vend si l'indemnité offerte atteint son prix = indemnité de base × un facteur :
meilleur pilote × 2,5, autre pilote × 1, pilote nettement moins bon × 0,6 ; personnel pilier × 2,5 ; remplaçant libre disponible × 0,85,
sinon × 1,3 ; besoin d'argent (trésorerie < 20 M€) × 0,7 ; crise : elle vend toujours. L'acheteur peut offrir jusqu'à 5 fois
l'indemnité de base. Après un refus, l'employeur annonce son prix (arrondi à 5 M€ au-dessus) ou dit « pas à vendre » ; on peut revenir
deux fois dans la saison, avec plus. Tests : `tests/rachat-employeur.test.ts`.

Mesure, marché de l'IA, 6 graines × 8 saisons, mêmes graines (`marche-avant-d226.md`, `marche-apres-d226.md`) :

| Indicateur (par saison) | Avant | Après |
|---|---|---|
| Signatures de pilotes titulaires | 6,23 | 6,50 |
| Signatures de personnel | 15,98 | 15,25 |
| Pilotes rachetés sous contrat | 0,08 | 0,04 |
| Personnel racheté sous contrat | 0,23 | 0,08 |
| Indemnités versées (M€) | 0,65 | 0,30 |
| Rachats refusés / acceptés par l'employeur | 1,38 / 0,88 | 1,90 / 0,58 |
| Contre-attaques | 0,94 | 1,44 |
| Signatures d'une star | 1,48 | 1,50 |
| … avec une écurie 7e ou plus loin | 0,04 | 0,02 |
| Signatures avec clause imposée | 0,56 | 0,63 |
| Salaire moyen signé, pilotes (M€) | 15,7 | 15,5 |

- **Défavorable** : l'IA rachète **moins** qu'avant (personnel 0,23 → 0,08, pilotes 0,08 → 0,04). Cause : l'IA acheteuse offre
  toujours l'indemnité de base ; sans remplaçant libre, le prix est au-dessus (× 1,3), et le personnel non pilier, cédé d'office avant,
  ne l'est plus. Le joueur, lui, peut maintenant payer plus. Piste (non appliquée, D-095) : l'IA acheteuse surenchérit jusqu'au prix
  annoncé quand la cible vaut l'effort.
- **À signaler** : l'indemnité de base d'un pilier sous long contrat est très élevée (exemple mesuré : 303 M€ pour le meilleur pilote
  de McLarren après sa prolongation), multipliée ensuite par 2,5 : en pratique, un pilier n'est pas à vendre. C'est réaliste pour une
  star, peut-être trop pour un bon pilote ; formule `RACHAT.multipleIndemnite` (salaire × années restantes × 2) à revoir avec le porteur.

## 5. Non reproduit

« Les mêmes décisions techniques reviennent plusieurs fois par saison » : sans exemple, pas reproduit (sur 2 saisons avec Audy pilotée
sans projets lancés, aucune décision technique). Exemple demandé au porteur.

## 6. Fins de contrat et courbes de carrière (questions du porteur, 30/11)

Mesure, 6 graines × 12 saisons, IA seule (`renouvellements-et-courbes.md`, outil `tools/diagnostic-renouvellements.mts`).
Première version de l'outil fausse (relevé en semaine 40, après les prolongations : « 0 % gardés ») ; corrigée (relevé en début
d'année).

| Titulaire en fin de contrat | Gardé par son écurie |
|---|---|
| Tous | 34 % (586 cas) |
| Moins de points que son coéquipier | 31 % |
| … au moins 30 points de moins | 32 % |
| Plus de points que son coéquipier | 38 % |
| 33 ans ou plus | 29 % |

Remplaçant : 26,3 ans en moyenne ; 129 sur 379 ont 23 ans ou moins.

- **Défavorable** : l'IA ne renouvelle pas toujours (34 %), mais **la performance pèse très peu** : un pilote battu nettement par son
  coéquipier est gardé presque aussi souvent (32 %) qu'un pilote qui le bat (38 %). L'exemple du porteur (un pilote qui déçoit n'est
  pas renouvelé, l'écurie prend un jeune) se produit, mais pas pour la bonne raison. Piste : règle de prolongation qui lit la
  performance (points face au coéquipier et à la voiture), l'âge et le potentiel des jeunes disponibles — fiche à soumettre.

Courbes (niveau de métier en fin de saison, moyenne des graines où le pilote est en activité) : Verstapen ≈ 19,3 jusqu'en 2030
(33 ans), recul ensuite (18,8 en 2031) ; il prend souvent sa retraite entre 2030 et 2033 (6 parties sur 6 en 2029, 1 en 2032).
Hadjard progresse d'environ 0,3 à 0,5 point par an : 15,7 (2027) → 17,4 (2033, 29 ans), puis palier. Les deux courbes se croisent
vers 2033, quand Verstapen a 36 ans : en pratique, il est presque toujours retraité avant. Règles en jeu : progression jusqu'à
28 ans, déclin après 34 (`COURBES_AGE.pilote`), modulées par le profil de carrière tiré pour chacun (précoce, tardif, longévité…).

## 7. Prolongations selon les performances et agents qui démarchent (D-228)

Porteur (30/11) : « 1 oui ; 2 oui, ça dépend des saisons et de qui cherche un baquet ; 3 on nous le dit, ou alors il ne veut pas
renouveler ». Fiche : `docs/systemes/fiche-prolongations-agents.md`.

- **Prolongation** (IA, et avis donné au joueur) : part des points face au coéquipier (± 1,5 point de niveau) ; un jeune (≤ 23 ans,
  libre ou réserviste/junior de l'écurie) dont le potentiel estimé dépasse le niveau du pilote rend le remplacement plus tentant
  (jusqu'à 0,5 ; première version à 1, trop forte : voir ci-dessous). `FORME_PROLONGATION`.
- **Démarchage anticipé** : un an avant la fin du contrat d'un titulaire qui a une raison de partir (lassitude, sous-payé, pilote de haut
  niveau dans une écurie classée 6e ou plus loin), son agent le propose à deux écuries au plus qui auront un baquet libre (pré-accord).
  Message dans la boîte de réception de l'écurie visée et de celle qui l'emploie. `DEMARCHAGE_ANTICIPE`.

Fins de contrat des titulaires, 6 graines × 12 saisons (`renouvellements-avant-d228.md`, `renouvellements-apres-d228.md`) :

| Titulaire en fin de contrat | Avant | Version 1 (jeunes × 1) | Retenue (jeunes × 0,5) |
|---|---|---|---|
| Tous gardés | 36 % | 23 % | 31 % |
| Moins de points que son coéquipier | 29 % | 13 % | 18 % |
| … au moins 30 points de moins | 30 % | 12 % | 18 % |
| Plus de points que son coéquipier | 43 % | 31 % | 43 % |
| 33 ans ou plus | 33 % | 23 % | 28 % |
| Remplaçants de 23 ans ou moins | 137 sur 372 | 150 sur 436 | 144 sur 393 |

Marché (6 graines × 8 saisons, version 1, `marche-avant-d228.md`, `marche-apres-d228.md`) : signatures de titulaires 6,19 → 7,23 par
saison, indemnités 0,60 → 1,31 M€, contre-attaques 1,33 → 1,63, stars dans une écurie 7e ou plus loin 0,02 → 0,04.

- **Effet voulu** : la performance compte ; l'écart de maintien entre un pilote qui domine et un pilote dominé passe de 14 à 25 points.
- **Défavorable / objectif non atteint** : un pilote qui domine son coéquipier n'est gardé que 43 % du temps (cible de la fiche : vers
  55 %) ; la part totale de pilotes gardés baisse (36 → 31 %) : plus de mouvements. Une partie vient des agents (de bons pilotes partent
  pour mieux), ce qui est voulu.

### 7 bis. Correction « espoir » (porteur, 30/11 : « ne pas garder Hadjar parce qu'il est un peu moins bon que Verstapen alors qu'il est un gros espoir, c'est illogique »)

- La part des points est jugée face à la part **attendue** selon l'écart de niveau avec le coéquipier (perdre nettement contre
  Verstapen est normal) ; un jeune en place (≤ 23 ans) dont le potentiel estimé dépasse son niveau est gardé plus volontiers
  (`FORME_PROLONGATION.echelleNiveau`, `poidsEspoir`).
- Mesure détaillée par motif de départ (6 graines × 12 saisons, fichiers `renouvellements-avant-d228.md` / `-apres-d228.md`) :

| Titulaire en fin de contrat | Avant D-228 | Après (retenue) |
|---|---|---|
| Tous gardés | 36 % | 31 % |
| … dont l'écurie ne prolonge pas | 267 sur 589 (45 %) | 289 sur 577 (50 %) |
| Plus de points que son coéquipier | 43 % | 37 % |
| Moins de points que son coéquipier | 29 % | 25 % |
| 24 ans ou moins, battu par un coéquipier ≥ 2 points meilleur | 11 % | 19 % |
| 33 ans ou plus et battu | 23 % | 19 % |
| Hadjard en fin de contrat | 45 % | 50 % |

- **Constat principal, défavorable et antérieur à D-228** : l'écurie elle-même ne prolonge pas **la moitié** de ses titulaires, même
  ceux qui battent leur coéquipier (38 %). La règle de base compare le pilote au meilleur pilote libre abordable : il en existe presque
  toujours un « aussi bon », et la prime de continuité ne suffit pas. Trop de mouvements ; un espoir battu par une star reste remplacé
  4 fois sur 5. Proposition au porteur : renforcer la stabilité (prime de continuité, potentiel du pilote en place compté comme celui d'un
  remplaçant) — c'est un réglage d'équilibrage à mesurer (D-095).

### 7 ter. Stabilité de la grille (porteur, 30/11 : « 1 à 3 changements par saison, 4 voire 5 exceptionnellement »)

Prime de maintien d'un titulaire (`FORME_PROLONGATION.stabilite`, points de niveau) et progression attendue du pilote en place comptée
(`partProgression`, `progressionMax`). Outil `tools/diagnostic-grille.mts` (baquets de titulaire occupés par un autre pilote qu'un an
plus tôt), 6 graines × 12 saisons :

| Version | Changements par saison (moyenne) | Minimum | Maximum |
|---|---|---|---|
| Avant (D-228 seul) | 6,3 | 1 | 12 |
| Prime 1 | 5,0 | 0 | 10 |
| Prime 2 | 4,4 | 0 | 9 |
| **Prime 3 (retenue)** | **4,0** | 0 | 7 |

- **Objectif non atteint** : 4 en moyenne et jusqu'à 7 (cible 1 à 3, 5 au plus). La prime agit de moins en moins : le reste vient des
  retraites, des pilotes qui partent d'eux-mêmes (agents, pré-accords) et des écuries rachetées ; à analyser par motif avant d'aller plus
  loin.
- Potentiels (porteur : « 19, c'est un crack générationnel ; un très bon pilote, c'est 17 ») : échelle à revoir, proposition à valider.
