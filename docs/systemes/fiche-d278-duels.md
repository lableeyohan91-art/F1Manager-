# D-278 : les duels, de vraies tactiques de dépassement — fiche de conception

Rédigée le 05/12/2026 par Claude Code, **par délégation** (D-276 : « je dors, applique tes choix en continu »). Source : D-266, point 3
(porteur, 04/12 : « il faut les garder, ils ont l'air fun, […] en faire un gros axe du jeu avec de vraies tactiques de dépassement »).
**Statut : validée par délégation, à relire.** Les choix faits à la place du porteur sont signalés « (à relire) ».

---

## 1. Ce qui existe aujourd'hui (relevé du code)

- **Un duel n'est qu'un seuil.** Une voiture est « en duel » après 2 tours de suite à moins d'une seconde de celle de devant
  (`enDuelDe`, `course-piste.ts`). Le duel ne fait que grossir les bonus d'attaque et de défense ; il n'a pas de règle à lui.
- **Un dépassement = un tirage par tour.** La probabilité additionne : l'avance prise ce tour-ci (0,5 par seconde), l'écart entre la
  compétence « dépassement » de l'attaquant et « défense » du défenseur (0,02 par point), la batterie, le mode dépassement, la conduite
  agressive et la tactique ; le tout multiplié par la facilité du circuit (0,9 à Monza… 0,07 à Monaco), plafonné à 0,85.
- **Ce que le joueur peut faire** : allure, batterie (avec « assistance en duel »), tactique d'attaque (forte, moyenne, basse) et de
  défense (toujours, neutre, rythme), consigne d'équipe. Ce sont des réglages **permanents**, pas des décisions de duel.
- **Ce qui ne va pas** (mesures déjà faites) :
  - environ **46 dépassements par course** (63 avec l'IA active), contre 30 à 40 en vraie F1 : dépasser reste facile ;
  - un joueur attentif gagne **+0,3 place par course**, pour un objectif de 0,5 à 1 (D-252, non atteint) ;
  - la **défense ne rapporte presque rien** (≈ 0, rapport D-236) ;
  - bien placer la batterie ne rapporte rien de mesurable (D-268) ;
  - un duel ne demande **aucune décision** : tout se joue sur des réglages posés avant.

## 2. L'idée

Un duel devient **une petite partie à deux**, sur quelques tours : à chaque tour, l'attaquant choisit **un plan**, le défenseur choisit
**une réponse**, sans voir le choix de l'autre. Chaque plan bat certaines réponses et perd contre d'autres (pierre-feuille-ciseaux, mais
pondéré par les pilotes, les pneus, la batterie et le circuit). Le joueur décide pour ses pilotes, s'il le veut ; sinon le pilote et le
muret décident (même règle que l'IA).

**Pourquoi ce choix (plutôt qu'un simple recalage des nombres).** Un recalage rendrait les dépassements plus rares, mais toujours sans
décision. Le porteur demande de « vraies tactiques » : il faut un choix, un risque et une lecture de l'adversaire.

## 3. Règles proposées

### 3.1 Quand un duel commence et finit

- **Début** : comme aujourd'hui (moins d'une seconde pendant 2 tours), **et** l'attaquant n'est pas nettement plus rapide.
- **Dépassement net, sans duel** : si l'attaquant gagne plus de `DUEL2.avanceNetteS` (0,6 s, à relire) par tour sur l'autre, il passe
  comme aujourd'hui, par le tirage simple. Une voiture bien plus rapide n'a pas besoin de tactique ; cela évite des dizaines de duels sans
  intérêt.
- **Fin** : dépassement réussi, écart remonté au-dessus de 1,5 s, arrêt au stand de l'un des deux, voiture de sécurité, ou
  **5 tours** sans résultat (`DUEL2.toursMax`, à relire) : l'attaquant décroche, ses pneus ont trop souffert.

### 3.2 Les plans de l'attaquant (chaque tour de duel)

| Plan | Ce que fait le pilote | Fort contre | Faible contre | Coût |
| --- | --- | --- | --- | --- |
| **Attaque au freinage** | plonge à l'intérieur dans la zone de dépassement principale | « Garder son rythme » | « Couvrir l'intérieur » | risque d'accrochage plus élevé |
| **Croisement** | laisse le défenseur plonger, ressort mieux et attaque à la sortie / dans la zone suivante | « Couvrir l'intérieur » | « Défendre en sortie » | rien en plus |
| **Pression** | ne tente rien, colle et pousse le défenseur à la faute | — (prépare) | — | usure des pneus de l'attaquant (air perturbé) ; **+1 cran de pression** |
| **Tout donner** | dépense 2 unités de batterie d'un coup dans une ligne droite | toutes, un peu | « Batterie en défense » | 2 unités de batterie |

- **La pression** s'accumule (3 crans au plus) : chaque cran augmente le risque d'erreur du défenseur (selon son sang-froid) et le bonus
  de la prochaine vraie attaque. Elle retombe à zéro après une attaque.
- **Circuits à une seule zone de dépassement** (Monaco, Hongrie, Singapour…) : « Croisement » est moins efficace (la facilité du circuit
  le pondère), « Pression » y devient le plan principal. Le nombre de zones vient des données de circuit (lignes droites, difficulté de
  dépassement), déjà présentes.

### 3.3 Les réponses du défenseur

| Réponse | Ce que fait le pilote | Fort contre | Faible contre | Coût |
| --- | --- | --- | --- | --- |
| **Couvrir l'intérieur** | ferme la porte avant le freinage | « Attaque au freinage » | « Croisement » | 0,15 s perdu par tour |
| **Défendre en sortie** | freine tôt, soigne la sortie | « Croisement » | « Attaque au freinage » | 0,1 s |
| **Garder son rythme** | ignore l'attaquant | — | « Attaque au freinage » | aucun ; protège ses pneus |
| **Batterie en défense** | dépense 1 unité en sortie de virage | « Tout donner » | « Attaque au freinage » (un peu) | 1 unité de batterie |

Le défenseur ne voit pas le plan de l'attaquant. Il voit la même information que le joueur : l'écart, les pneus, la batterie restante,
la pression accumulée.

### 3.4 Résolution d'un tour de duel

`chance = facilité du circuit × (base du duel + bonus du face-à-face + 0,02 × (dépassement − défense) + 0,5 × avance du tour + pression
+ batterie)`, plafonnée.

- **Face-à-face** : plan gagnant contre la réponse : `+DUEL2.bonusGagnant` (0,25, à relire) ; plan perdant : `−DUEL2.malusPerdant`
  (0,15) ; neutre : 0.
- **Une attaque ratée** : comme aujourd'hui (l'attaquant reste derrière ; accrochage possible, plus fréquent pour « Attaque au freinage »
  contre « Couvrir l'intérieur »).
- **Erreur du défenseur** sous pression : tirage séparé (`sangFroid` lu), qui offre la place (une sortie large).
- **Hasard** : un flux à part par duel et par tour (`duel|<paire>|<tour>`), comme les autres tirages de course.

### 3.5 Qui décide

- **Le joueur**, pour ses deux pilotes, dans un **panneau de duel** qui s'ouvre avec l'alerte de duel (la course est déjà remise à
  ×1) : 4 boutons d'attaque ou 4 boutons de défense, plus « Laisser le pilote faire ». Sans réponse avant le tour suivant, le pilote
  décide (pas de pause forcée, à relire).
- **L'IA et le joueur qui délègue** : même commande (`course.duel`), choisie par une règle lisible. *Écart au lot 1 : pas de commande
  séparée, le plan et la réponse sont deux consignes de plus (`planDuel`, `reponseDuel`) de la commande de consignes existante.*
  - le pilote penche vers son style (traits **propension au risque** et **tempérament**, déjà dans les données : un pilote risqué
    préfère « Attaque au freinage » et « Tout donner », un pilote calme « Pression » et « Garder son rythme ») ;
  - le muret corrige selon la compétence « stratégie » du stratège (lire l'adversaire : un bon stratège repère la réponse habituelle de
    l'autre et la contre plus souvent) ;
  - une part de hasard (flux séparé), pour ne pas être prévisible.
  Aucun bonus caché pour l'IA.

### 3.6 Ce qui disparaît ou change

- Les tactiques permanentes « attaque forte / moyenne / basse » et « défense toujours / neutre / rythme » restent comme **réglage par
  défaut du pilote** quand personne ne choisit (elles orientent son plan), au lieu de bonus fixes.
- Le bonus de duel actuel (`DUEL.bonusAttaque`, `bonusDefense`) est remplacé par le face-à-face.
- La batterie « assistance en duel » devient le plan « Tout donner » / la réponse « Batterie en défense ».

## 4. Objectifs mesurés (D-076, provisoires D-120)

| Indicateur | Aujourd'hui | Objectif |
| --- | --- | --- |
| Dépassements par course (toutes voitures) | ≈ 46 | 30 à 40 |
| Duels par course (paires) | non mesuré | 8 à 15 |
| Places gagnées par un joueur qui choisit bien, contre « laisser faire » | +0,3 | +0,5 à +1 |
| Effet de la défense (places sauvées par course) | ≈ 0 | mesurable, > 0,2 |
| Plan dominant | — | aucun plan ne gagne plus de 40 % des duels, chacun est le meilleur dans au moins 15 % des cas |
| Équilibre 10 × 10 | référence | tous les indicateurs, comparés |

Banc prévu : un outil `tools/banc-duels.mts` qui rejoue les mêmes courses avec (a) le pilote qui décide seul, (b) un « joueur » qui
choisit toujours le même plan, pour chaque plan, (c) un joueur qui lit l'adversaire. Il donnera la table des plans gagnants.

## 5. Découpage

1. **Lot 1 — moteur** : état du duel (paire, tours, pression), commande `course.duel`, résolution, choix du pilote et du muret,
   coefficients dans `balance/course.ts` (`DUEL2`), tests, banc, mesures. Format de sauvegarde inchangé si l'état du duel ne vit que
   pendant la course (à vérifier : une course en direct peut-elle être sauvegardée en plein milieu ?).
2. **Lot 2 — écran** : panneau de duel dans la course en direct, texte du résultat (« Hamilton couvre l'intérieur, Leclerc croise et
   passe en sortie »), compteur de pression.
3. **Lot 3 — calage** : recalage des coefficients sur le banc, puis campagne d'équilibre complète.

## 6. Risques

- **Trop de décisions** : 2 pilotes × plusieurs duels × plusieurs tours. Garde-fous : « Laisser le pilote faire » toujours disponible ;
  le panneau ne s'ouvre que pour les duels qui comptent (mêmes délais que les alertes de D-266) ; les autres duels du joueur sont
  décidés par le pilote.
- **Un plan trop fort** : c'est l'objet du banc (lot 1) avant tout écran.
- **Courses plus lentes à simuler** : un duel coûte un tirage de plus par tour ; à mesurer (objectif : moins de 5 % de temps en plus).

## 7. Questions pour la relecture (choix faits par délégation)

1. Quatre plans et quatre réponses, à l'aveugle : est-ce le bon niveau de complexité, ou faut-il 3 et 3 ?
2. Le panneau ne met pas la course en pause : si le joueur ne répond pas, le pilote décide. D'accord ?
3. Les dépassements « nets » (voiture bien plus rapide) passent sans duel : d'accord ?
4. Durée maximale d'un duel : 5 tours.

## 8. D-323 — choix gardé pendant le duel (audit v1.74, point 7 ; porteur, 11/12 : « Oui vas-y fais ce que tu recommandes »)

**Constat.** Un choix du panneau ne vaut que pour un tour. Le testeur donnait 37 choix par course, dont 94 % ne changeaient rien. Mesure
(`docs/rapports/audit-v174-point7/donnees`, Alpine, 6 graines × 10 courses) : en lisant l'adversaire à chaque tour, on donne 40 choix par
course pour +0,15 place (± 0,09). Le même jeu demande 12 clics si le choix reste valable jusqu'à ce qu'on le change. Un seul choix gardé
pour tout le duel, sans jamais le mettre à jour, ne rapporte rien (+0,05 place). Ce qui rapporte, c'est de réagir quand l'adversaire change
de coup.

**Règle.**
- Un choix du panneau est **gardé** : il vaut pour le tour demandé et pour tous les tours suivants du **même duel**, c'est-à-dire contre
  le même adversaire, tant que l'attaquant reste en duel sans interruption. Il cesse quand le duel se termine (écart rouvert, place
  prise, décrochage) ou quand le joueur donne un autre choix.
- L'ordre porte `duelTour.garder` et `duelTour.adversaire`, et un seul rôle (plan ou réponse). « Laisser le pilote » (`auto` avec
  `garder`) met fin au choix gardé.
- Un choix donné pour un seul tour, sans `garder` (commande `course.ordre`), passe avant le choix gardé pour ce tour.
- Le duel est ininterrompu quand le compteur de tours de duel de l'attaquant est au moins égal au nombre de tours écoulés depuis l'ordre
  plus un. Un compteur remis à zéro entre-temps reste en dessous.
- **Signal** : le panneau montre le choix gardé. Il prévient quand ce choix ne contre plus le dernier coup joué par l'adversaire
  (« il a joué Couvrir : votre choix ne le contre pas »).
- Rien ne change pour l'IA ni pour une écurie qui ne touche pas au panneau : la simulation est identique (même empreinte). Les sauvegardes
  restent compatibles, car les deux champs sont facultatifs.
