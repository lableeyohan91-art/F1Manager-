# Fiche de conception — Note « casse » et coût des accidents au recrutement (D-239)

Proposition du 19/12/2026, **à valider par le porteur**. Aucun code n'est écrit avant validation.

## 1. La demande

Porteur (01/12 et 09/12) :
- « c'est ok si les petites écuries prennent parfois des pilotes moins bons mais très réguliers, ça économise » ;
- une **note « casse » visible**, distincte du niveau : « un génie qui casse des voitures et coûte cher », « un pilote un peu moins fort qui ne casse jamais », « un jeune à gros potentiel qui fait plus d'accidents au début » ;
- cette note doit apparaître dans les fiches et dans les rapports de recrutement, **avec le coût des casses**.

## 2. Ce qui existe aujourd'hui

**Le risque d'accident.** Avant la course, le jeu tire si un pilote sort sur accident :

> probabilité = facteur de la consigne de conduite × (0,018 + 0,003 × (20 − régularité)) × 1,8 sous la pluie × risque du circuit ÷ 3

- La consigne de conduite pèse ainsi : agressive × 1,5, neutre × 1, conservatrice × 0,7.
- **Seule la compétence « régularité » du pilote compte.** Ni le sang-froid, ni le goût du risque, ni l'âge, ni l'expérience n'interviennent.
- Exemples sur un circuit moyen, au sec, en conduite neutre, sur 22 courses :

| Régularité | Accidents par course | Accidents par saison |
| --- | --- | --- |
| 18 | 2,4 % | 0,5 |
| 15 | 3,3 % | 0,7 |
| 12 | 4,2 % | 0,9 |
| 9 | 5,1 % | 1,1 |

**Les autres causes d'accident**, qui viennent en plus :
- un accrochage en dépassant (2 %, davantage en attaque) ;
- une sortie de piste avec un pneu inadapté.

**Les petites erreurs** ne coûtent que du temps. Elles dépendent de la régularité, du sang-froid, de la fatigue et de la pression.

**Ce que coûte une casse (D-238).** Après un accident, chaque pièce casse selon son type (l'aileron avant presque toujours, le châssis rarement). En moyenne, 2,35 pièces cassent, ce qui fait environ :
- 0,7 M€ de refabrication normale ;
- 0,9 M€ en accélérée, l'approche choisie par l'IA ;
- 1,45 M€ en urgence.

Sans pièce de réserve, la voiture roule aussi avec une pièce réparée en urgence, qui lui fait perdre 2,5 points d'efficacité jusqu'à l'arrivée d'une neuve.

**Les statistiques gardées.** Il n'existe **aucune statistique de casses par pilote**. Seule la cause de chaque abandon est gardée dans les résultats : on peut donc recompter les accidents de chaque pilote après coup.

**Comment l'IA recrute.** Elle classe les pilotes par niveau général, potentiel, âge, salaire, indemnité et relation. La régularité n'y compte que comme une petite part du niveau (12 %). **Le coût des casses n'entre nulle part.**

**Un défaut trouvé en passant.** Le rapport de recrutement écrit « fera des erreurs de débutant », alors que **l'expérience ne change aujourd'hui aucun risque d'erreur ni d'accident**. Le texte promet quelque chose que le moteur ne fait pas.

## 3. Critiques franches avant de proposer

1. **En argent, une casse pèse peu.** L'écart entre un pilote très régulier (18) et un pilote peu régulier (9) vaut environ 0,6 accident par saison, soit à peu près 0,5 M€. C'est peu face à un salaire de pilote ou au budget d'une écurie.
   - Le vrai coût d'un accident, ce sont **les points perdus** (un abandon) et la performance perdue tant que la pièce n'est pas refaite.
   - Si la note ne montre que des euros, elle paraîtra anecdotique. Je propose de montrer **les deux** : les euros et les accidents par saison.
2. **Une note qui recopie la régularité ne sert à rien.** Aujourd'hui, le risque dépend de la seule régularité, qui s'affiche déjà sur la fiche. Pour que la note dise autre chose, il faut qu'elle réunisse plusieurs causes : régularité, inexpérience, et goût du risque ou sang-froid en duel. C'est ce qui permet le « génie qui casse » : un pilote rapide mais agressif.
3. **« Le jeune qui casse au début » demande une règle nouvelle**, celle de l'inexpérience. C'est un changement d'équilibrage :
   - il touche toutes les courses ;
   - il pénalise les jeunes, donc les académies et les petites écuries qui les font monter ;
   - il faut le mesurer avant et après (D-095).
4. **Faire compter les casses à l'IA ne doit pas aider les riches.** La règle proposée pèse surtout sur les écuries pauvres, comme le porteur le veut. Il faut vérifier qu'elle ne pousse pas toutes les petites écuries à refuser les jeunes, ce qui casserait la filière des académies.

## 4. Proposition

### 4.1 Le risque d'accident d'un pilote : une seule formule, partagée

Le moteur calcule un **risque d'accident par course** pour chaque pilote. La course, la note affichée et l'IA utilisent ce même calcul, si bien qu'il n'y a qu'une vérité.

> risque = (0,018 + 0,003 × (20 − régularité)) × inexpérience × tempérament de conduite

**Inexpérience (nouveau).**
- × (1 + `debutant` × max(0, 1 − saisons en F1 ÷ `saisonsApprentissage`)).
- Proposé : `debutant` 0,5 et `saisonsApprentissage` 3. Un débutant a donc 50 % de risque en plus, puis +33 % sa 2e saison, +17 % sa 3e, et rien ensuite.
- Valeurs **provisoires**, à mesurer.

**Tempérament de conduite (nouveau).**
- × (1 + `parPointRisque` × (goût du risque − 12)), borné.
- Proposé : 0,02 par point, soit +16 % pour un pilote à 20 et −14 % pour un pilote à 5.
- **Option** : ne pas l'ajouter, et ne garder que régularité + inexpérience. C'est plus simple, mais le « génie qui casse » ne viendrait alors que d'une régularité basse.

**Ce qui ne change pas** : la consigne de conduite, la pluie et le circuit restent appliqués à la course, comme aujourd'hui. La note les ramène à une course « type » (sec, circuit moyen, conduite neutre).

### 4.2 La note « Casse » affichée

- Sur la **fiche du pilote** et dans le **rapport de recrutement**, une ligne « Risque de casse », en lettres de A (ne casse presque jamais) à E (casse souvent). Les lettres sont calculées depuis le risque type.
- À côté : « environ 0,7 accident par saison, ≈ 0,6 M€ de pièces », le montant étant calculé avec le **coût moyen réel des pièces de la voiture de l'écurie qui regarde**.
- **Brouillard de connaissance.** La note suit la connaissance du pilote, comme les autres notes (D-325) : une fourchette ou « ? » si le pilote est mal connu, et la note exacte pour ses propres pilotes. Elle ne doit pas devenir un moyen de deviner la régularité cachée.
- Le **jeune** porte la mention « s'améliorera avec l'expérience » tant que l'inexpérience joue. Le texte « fera des erreurs de débutant » devient alors vrai.
- **Historique.** La fiche montre aussi les accidents réels de la saison et de la carrière, recomptés depuis les résultats déjà gardés : aucune donnée nouvelle à stocker.

### 4.3 L'IA compte le coût des casses

Dans le score d'un candidat, on ajoute un terme de coût :

> − `poidsCasses` × (accidents attendus par saison × coût moyen d'une casse) ÷ (5 % du budget de l'écurie)

- C'est la même forme que le terme du salaire qui existe déjà. Une écurie pauvre (petit budget) le sent donc beaucoup plus qu'une riche, **sans règle spéciale « petite écurie »**.
- Les points perdus sur abandon ne sont pas comptés en euros : ils sont déjà en partie dans le niveau. **Option** : ajouter un petit terme de points, mais je ne le recommande pas tout de suite, car il est plus difficile à mesurer.
- Le joueur n'est pas touché : il voit la note et décide lui-même.

### 4.4 Ce qu'on mesure (avant / après, mêmes graines)

- Accidents par saison et par pilote, selon l'âge.
- Coût des casses par écurie et par saison.
- Régularité moyenne des pilotes recrutés par les écuries pauvres et par les riches.
- **Jeunes pilotes recrutés en F1 par saison**, pour vérifier que la filière des académies ne s'effondre pas.
- Écuries victorieuses et écart entre voitures, pour vérifier que les dynasties ne reviennent pas.
- Tous les indicateurs suivis, comme d'habitude (D-076).

## 5. Sauvegarde, tests

- Aucune donnée nouvelle n'est enregistrée : les saisons en F1 et les causes d'abandon existent déjà. **Pas de changement de format.**
- Tests prévus :
  - la formule du risque (débutant, vétéran, goût du risque) ;
  - les lettres de la note ;
  - la fourchette selon la connaissance ;
  - une écurie pauvre préfère, à niveau proche, le pilote régulier ;
  - une écurie riche n'est presque pas touchée.

## 6. Questions au porteur

1. **Inexpérience** : d'accord pour qu'un débutant fasse environ 50 % d'accidents en plus sa première saison, puis de moins en moins jusqu'à la 3e ?
2. **Goût du risque** dans le risque d'accident : oui (le « génie qui casse » devient possible), ou non (régularité + inexpérience seulement) ?
3. **Affichage** : une lettre (A à E) + « ≈ x accidents et ≈ y M€ par saison » ; cela te convient-il ?
4. **IA** : seulement le coût en argent (recommandé), ou aussi les points perdus ?

## Réalisation (20/12/2026, version 1.99.16, D-340)

Réponses du porteur (20/12) : inexpérience « oui sauf certains très réguliers » ; goût du risque : oui ; affichage (lettre, accidents, M€) : oui ; ce que l'IA compte : « tout » (l'argent des pièces et les points perdus).

**Code**
- `src/engine/systems/saison/casse.ts` : facteur d'accident du pilote, lettre, coût moyen d'une casse, bilan d'un pilote, terme de recrutement, accidents réels de la saison.
- `src/engine/systems/saison/index.ts` : la probabilité d'incident de course est multipliée par le facteur du pilote.
- `src/engine/systems/humain/decision.ts` : raison « risque de casse » dans le score de recrutement.
- Interface : `src/ui/jeu/NoteCasse.tsx`, fiche d'une personne (`Equipe.tsx`) et rapports de recrutement (`RapportsPilotes.tsx`). La lettre suit ce que l'écurie connaît de la régularité (fourchette, « ? ») ; le goût du risque n'est compté que si la personnalité est connue.
- Coefficients : `src/engine/balance/course.ts` (`RISQUE_PILOTE`, `NOTE_CASSE`, `CASSE_RECRUTEMENT`). Laboratoire : `casse.pilote` et `casse.recrutement` (0 = désactivé).

**Attributs lus**

| Attribut | Lu par |
| --- | --- |
| `competences.regularite` | incident de course (déjà), exemption d'inexpérience, note casse |
| `traits.risque` | facteur d'accident (déjà lu par les duels et la décision) |
| `carriere.experience.gp` | part d'inexpérience (déjà lu par la course) |

Aucun attribut nouveau. Mesure (16 × 10) : accidents par GP des débutants 0,035 → 0,042 (+20 %, moins que le ×1,5 visé, car l'effet décroît vite et les très réguliers en sont dispensés) ; régularité des recrues des 3 écuries pauvres 15,9 → 16,1. Tests : `tests/casse-d340.test.ts`. Mesure : `docs/rapports/d340-342/rapport.md`.
