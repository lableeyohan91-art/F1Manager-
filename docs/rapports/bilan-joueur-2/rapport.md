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

## 4. Transferts payants refusés (4 sur 5) — diagnostic, pas encore de changement

La règle d'une écurie de l'IA pour vendre un pilote sous contrat (`iaCede`) **ne regarde jamais l'indemnité proposée** : elle vend
seulement si le pilote est nettement moins bon que son coéquipier, ou si elle est en crise. Payer plus ne change donc rien : ce n'est
pas réaliste. Proposition soumise au porteur (fiche à suivre).

## 5. Non reproduit

« Les mêmes décisions techniques reviennent plusieurs fois par saison » : sans exemple, pas reproduit (sur 2 saisons avec Audy pilotée
sans projets lancés, aucune décision technique). Exemple demandé au porteur.
