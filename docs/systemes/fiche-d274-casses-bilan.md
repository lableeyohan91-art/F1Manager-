# D-274 : réserve pour les casses et bilan du développement (points 6 et 7 du testeur) — fiche à valider

Rédigée le 05/12/2026 par Claude Code. **Validée le 05/12/2026** : « applique tes reco ne m'avise pas à la conception » (D-274) :
réserve protégée et réglable (6-a), valeur conseillée d'environ 1 M€ (6-b), bilan tel que proposé (7-a), **pas** d'alerte au lancement
d'une conception (7-b).

### Ce qui a été codé (1.52)

- **Réserve** : `RESERVE_CASSES` (`src/engine/balance/monoplaces.ts`), `reserveCasses`, `reserveCassesRestante`, `enveloppeRestante`
  (budget libre = total − réserve restante) dans `depenses.ts` ; commande `budget.reserve_casses` ; la fabrication n'utilise la réserve
  que pour un exemplaire par voiture dont la pièce est abîmée (`budgetFabrication`, `coutRemplacementCasse`).
- **Dépenses automatiques** : le moteur au-delà du quota et le surcoût de fatigue d'un projet restent payés quand même (ce sont les
  suites de décisions déjà prises) ; s'ils dépassent le budget libre, ils entament la réserve. Les options payantes des dilemmes, sans
  budget libre, sont remplacées par l'option gratuite (vérifier → ralentir, étudier → ignorer, explorer → refuser, vérifier la CFD →
  prudence, essais → conserver), avec la mention « faute de budget de pièces ». Le programme de compréhension s'arrête faute de budget
  libre (règle de D-273).
- **Alerte** : une fois par saison, pour l'écurie du joueur, quand le budget libre passe sous deux exemplaires de la pièce la plus chère.
- **Bilan** : événement `developpement.bilan` (semaine 1, pour chaque écurie), affiché dans le bilan de saison du joueur.
- **Attributs** (tous lus) : `Finances.reserveCassesMEUR` et `depensesTechniques.reserveUtiliseeMEUR` (budget libre, fabrication, écran),
  `depensesTechniques.alerteBudget` (alerte), `Voiture.devAnnee` / `devPrecedent` et `PieceVoiture.coutConceptionMEUR` (bilan).
- Format de sauvegarde 56. Source : bilan du testeur v1.41
(`docs/echanges/2026-12-04-bilan-testeur-developpement-v141.txt`, points f et g, pistes 6 et 7). Les chiffres du testeur datent de la
v1.41 : ils seront remesurés sur la version actuelle avant et après le code.

---

## Point 6 — Budget vide en fin de saison : impossible de réparer une casse

### Ce que dit le testeur

- Même en gardant 1,5 M€ « pour les casses » à partir de l'été, la réparation a été refusée dans **27 carrières sur 30** (461 refus).
- Le message était : « le budget de développement de l'année ne couvre pas cette fabrication ».
- Le jeu n'a aucune réserve protégée, et l'écran ne prévient pas.

### Ce que j'ai vérifié dans le code

**1. Que se passe-t-il quand une pièce casse ?** (`fabrication.ts`, D-238)

- S'il reste un exemplaire de réserve, il est monté, et cela ne coûte rien de plus.
- Sinon, la pièce est **réparée en urgence** : elle perd 2,5 points d'efficacité sur cette voiture, jusqu'à ce qu'un nouvel exemplaire
  soit fabriqué.
- Ce nouvel exemplaire se paie sur le budget de développement de l'année, comme toute fabrication. Un exemplaire coûte de 0,2 à
  0,55 M€ selon la pièce, plus cher en approche accélérée ou urgente.
- **Sans argent, la voiture roule abîmée jusqu'à la fin de la saison.** La voiture neuve de l'année suivante repart avec des pièces
  neuves.

**2. Pourquoi « garder 1,5 M€ » ne suffit pas.** L'argent que le joueur croit garder n'est pas à l'abri. D'autres dépenses le
consomment sans qu'il les lance lui-même :

- un moteur, une batterie ou une boîte au-delà du quota de la saison (`mecanique.ts`) ;
- le surcoût des projets quand le pôle est fatigué (`conception.ts`) ;
- les vérifications et événements de conception (`dilemmes.ts`, `evenements.ts`) ;
- depuis la 1.51, le programme de compréhension.

**3. Le budget affiché peut aussi baisser seul.** Le « budget pièces restant » est borné par la place qui reste sous le plafond de
dépenses. Si les frais fixes augmentent (une embauche, par exemple), cette place diminue, et le budget affiché aussi, sans que le
joueur ait rien dépensé.

**4. L'IA a le même problème.** Elle ne fabrique le remplacement que si le budget le permet. Elle n'a pas de réserve non plus. Ce n'est
donc pas un handicap propre au joueur, mais un manque du jeu.

### Proposition (à valider)

**A. Une réserve pour les casses, protégée et affichée** (recommandée)

- **Ce qu'elle est.** Un montant mis de côté dans le budget de développement de l'année.
- **Ce qu'elle protège.** Les projets, la fabrication de nouvelles versions et la recherche ne peuvent pas y toucher. Seule la
  fabrication d'un exemplaire qui **remplace une pièce cassée** peut l'utiliser.
- **Comment on la règle.** Par une nouvelle commande (`budget.reserve_casses`), la même pour le joueur et l'IA. Le joueur la règle
  dans l'écran Finances, ou laisse la valeur conseillée.
- **Valeur conseillée** (provisoire). Elle correspond au remplacement d'un aileron avant, de suspensions et d'un aileron arrière, en
  approche accélérée, pour une voiture, soit **environ 1 M€**. La part non utilisée en fin d'année est perdue, comme le reste du
  budget de l'année : elle n'est pas reportée.
- **Les dépenses automatiques.** Elles ne peuvent pas non plus prendre la réserve (moteur hors quota, surcoût de fatigue, vérifications,
  programme de compréhension). Si elles ne passent pas, deux possibilités :
  - le **moteur hors quota** est payé quand même : on ne peut pas laisser une voiture sans moteur ;
  - **le reste est refusé**, avec un message : le programme de compréhension s'arrête faute d'argent, une vérification n'est pas
    faite.
- **L'IA règle la sienne** avec la même valeur conseillée.

**B. Le dire à l'écran**

- L'écran Fabrication et l'écran Finances affichent « Réserve pour les casses : X M€ » à côté du budget pièces restant.
- Quand le budget restant hors réserve passe sous le coût d'une fabrication de deux exemplaires, une alerte apparaît dans la boîte de
  réception : « Il ne reste presque plus de budget de pièces cette année. »
- Si le budget affiché baisse parce que les frais fixes ont augmenté, l'écran le dit, avec la cause.

**Autres voies, non recommandées**

- **(a) Réparations hors budget de développement** (payées comme des frais fixes). C'est simple, mais une écurie au plafond le
  dépasserait. Il faudrait aussi décider si une casse compte dans le plafond de dépenses. C'est une règle de championnat, pas un
  simple réglage.
- **(b) Avance sur le budget de l'année suivante.** La réparation est toujours possible, et l'argent est retiré du budget de l'an
  prochain. C'est réaliste, mais plus compliqué à expliquer. Le joueur qui dépense tout serait moins puni qu'avec la réserve.

**Questions au porteur**

- **(6-a)** Une réserve pour les casses protégée et réglable (A + B), ou une autre voie ((a) hors budget, (b) avance sur l'an
  prochain) ?
- **(6-b)** La valeur conseillée (environ 1 M€, réglable) vous convient-elle ? Ou préférez-vous une réserve à 0 par défaut, que le
  joueur choisit lui-même ?

---

## Point 7 — Les versions jamais fabriquées et le bilan du développement

### Ce que dit le testeur

- **61 %** des versions qu'il a conçues n'ont jamais été fabriquées (74 % pour l'assistant).
- Une nouvelle version sort souvent pendant que la précédente est encore à l'atelier. Quand l'atelier se libère, une 3e est déjà
  conçue. L'argent de conception des versions sautées est perdu.
- Une partie vient de sa propre règle de jeu : il ne fabriquait que la dernière version, une seule à la fois.
- Il demande aussi un **bilan de fin de saison du développement** : ce que chaque pièce a rapporté, ce qu'a coûté le déficit de
  compréhension, les versions jamais fabriquées. Selon lui, « c'est ce qui permettrait au joueur de voir que ses choix comptent ».

### Ce que j'ai vérifié dans le code

- **Une version conçue reste « conçue seulement »** tant qu'elle n'est pas fabriquée. Quand une version plus récente la dépasse, elle
  est retirée (`pieces.ts`, `elaguer`). Rien ne le signale au joueur.
- **Le bilan de saison existe** (`Bilan.tsx`). Il donne le nombre de pièces et de pièces ratées, et depuis la 1.51 la compréhension de
  la voiture. Il ne dit pas ce que chaque pièce a rapporté, ni combien de versions ont été perdues.

### Proposition (à valider)

C'est de l'**affichage**. Aucune règle de jeu ne change.

**A. Un bilan du développement en fin de saison** (dans le bilan existant), pièce par pièce :

| Pièce | Versions conçues | Fabriquées | Jamais fabriquées (argent de conception perdu) | Gain apporté sur la saison |
| --- | --- | --- | --- | --- |
| Aileron avant | 3 | 1 | 2 (3,6 M€) | +0,05 s au tour |

Plus trois lignes de synthèse :

- ce qu'a coûté le déficit de compréhension, en début de saison et en moyenne ;
- les casses : combien de pièces cassées, combien de Grands Prix courus avec une pièce abîmée, combien de réparations refusées faute
  d'argent ;
- la comparaison de la voiture au début et à la fin de la saison, et le rang de la voiture parmi les autres.

Le gain apporté est mesuré en temps au tour sur un circuit moyen, avec le même calcul que l'écran de fabrication. Les comptes viennent
des événements de l'année, déjà enregistrés.

**B. Une alerte au moment de lancer une conception**

- **Quand elle apparaît.** Si une version de la même pièce est déjà en conception ou à l'atelier.
- **Ce qu'elle dit.** « La version 3 sort de l'atelier dans 9 jours. Celle-ci sera prête dans 44 jours. Si vous fabriquez chaque
  version, l'atelier sera occupé jusqu'au … »
- **Le joueur reste libre** de lancer la conception.

**C. Le même bilan pour l'IA**

Il est calculé pour toutes les écuries, mais seulement pour la mesure. Il n'est pas affiché pour les autres. On saura ainsi si l'IA
gâche autant que le joueur.

**Questions au porteur**

- **(7-a)** Le contenu du bilan (tableau par pièce, plus les trois lignes de synthèse) vous convient-il ? Faut-il ajouter ou retirer
  quelque chose ?
- **(7-b)** L'alerte au lancement d'une conception : oui ou non ?

---

## Ce que je mesurerai (D-076)

Je mesurerai avant et après, avec les mêmes graines :

- les réparations refusées faute d'argent, pour l'IA et pour un joueur délégué ;
- les Grands Prix courus avec une pièce abîmée ;
- la part des versions jamais fabriquées ;
- l'équilibre sur 10 graines × 10 saisons, avec tous les indicateurs.

Une réserve protégée change ce que l'IA dépense : l'effet sur l'équilibre est à vérifier. Le bilan (point 7) ne change aucune règle.
