# Fiche — Développer son moteur (motoriste maison) (proposition, À DISCUTER)

Origine : porteur, 01/12/2026 : « la question, c'est comment notre écurie Audy, quand on la joue, arrive à venir jouer avec les gros
de manière régulière ». Mesure : même très bien gérée, Audy finit 5e – 6e sur 10 saisons ; moteur noté 13 contre 19 (Mercedes),
17 (Ferrari) ; l'argent du propriétaire (≈ 140 M€ par an) dort en trésorerie (≈ 300 M€) faute de place sous le plafond.

## 1. Aujourd'hui (code v1.31)

- Le niveau d'un motoriste (1 à 20) donne la puissance : 0,6 % par point au-dessus ou en dessous de 15.
- Chaque intersaison : progression naturelle, ADUO (évolutions en plus pour un motoriste en retard de 2 % ou 4 %, règle 2026),
  rattrapage de 15 % de l'écart au meilleur, un peu de hasard. **Aucune décision du joueur.**
- Cinq motoristes : Mercedes (19), Ferrari (17), Red Bull-Ford (16), Audy (13), Honda (12). Écuries d'usine : Mercedes, Ferrari,
  Red Bull, Audy ; Honda fournit Aston (partenaire). Les autres sont clientes.

## 2. Proposition

**A. Programme moteur, réservé à l'écurie d'usine d'un motoriste.** Dans l'onglet Technique, une carte « Moteur » : on choisit un
**niveau d'effort** pour la saison (prudent / soutenu / maximal). L'effort donne des **évolutions** de niveau à l'intersaison
suivante (en plus de la progression naturelle, de l'ADUO et du rattrapage), avec un rendement décroissant près du plafond (20).

| Effort | Coût par saison (hors plafond châssis) | Évolutions visées | Risque |
|---|---|---|---|
| Prudent | 15 M€ | +0,3 point | faible |
| Soutenu | 35 M€ | +0,7 point | moyen : fiabilité en baisse la 1re moitié de saison |
| Maximal | 60 M€ | +1,2 point | fort : fiabilité en baisse, une évolution peut échouer (rien gagné) |

Valeurs **provisoires**, à mesurer.

**B. Payé hors du plafond du châssis.** Comme dans la vraie F1 (les motoristes ont leur propre plafond) : le programme moteur sort de
la trésorerie de l'écurie, sans réduire le budget des pièces. C'est là que l'argent d'un propriétaire riche sert enfin.
Un **plafond moteur** (par exemple 60 M€ par an) borne la dépense, pour toutes les usines.

**C. Les clients en profitent aussi** : le niveau du motoriste est commun à toutes ses écuries (égalité de fourniture, D-114). Une
usine qui investit fait donc progresser ses clients (Haas et Cadillac avec Ferrari, par exemple) : c'est réaliste et cela aide aussi
les petites.

**D. IA** : mêmes règles ; une usine choisit son effort selon sa trésorerie et son retard (Audy, Honda : soutenu ou maximal ;
Mercedes en tête : prudent).

**E. Écrans** : carte Moteur (niveau du moteur sur la grille, effort, coût, évolutions attendues, risques) ; dans la préparation des
qualifications, la puissance relative au meilleur moteur.

## 3. Ce qu'il faudra mesurer (D-076)

- Trajectoire du niveau du moteur Audy sur 10 saisons (joueur et IA), place d'Audy, trésorerie.
- Effet sur les clients (Haas, Cadillac, Aston), écart des moteurs, dominations (une usine riche peut-elle s'envoler ?).

## 4. Questions au porteur

1. Programme moteur réservé aux **écuries d'usine** (Audy, Mercedes, Ferrari, Red Bull) : d'accord ?
2. **Hors plafond du châssis**, avec un plafond moteur à part : d'accord ?
3. Trois niveaux d'effort (prudent / soutenu / maximal) : suffisant, ou un curseur libre ?
4. Une écurie cliente peut-elle un jour **devenir usine** (racheter ou créer un motoriste) ? Proposé : plus tard.

## 5. Après l'essai du 02/12/2026 (`docs/rapports/moteurs/rapport.md`) : proposition revue

L'essai montre que les moteurs se rejoignent déjà seuls en 8 à 10 saisons (ADUO, rattrapage) et qu'aucune réforme ne les touche. Le
programme annuel (A) ne ferait qu'accélérer cette convergence. Proposition revue :

**A'. Réforme moteur qui rebat les cartes.** Quand un règlement « motorisation » ou « refonte » entre en vigueur, l'écart entre les
motoristes est remis en jeu : chaque niveau repart d'une base commune (par exemple la moyenne des motoristes), plus l'avance gagnée par
sa **préparation**, plus un aléa (le pari technique, comme le pari d'architecture des châssis). Un motoriste peut donc dominer une ère
(Mercédès 2014) ou la rater (Honda 2015).

**B'. Préparation de la prochaine réforme moteur (le vrai choix).** Dès qu'une réforme moteur est annoncée (vote), une usine choisit
son effort de préparation (prudent / soutenu / maximal), payé hors du plafond du châssis, sur les saisons qui restent avant la réforme.
Plus elle prépare tôt et fort, plus sa base au début de l'ère est haute ; mais l'argent dépensé ne sert pas à la saison en cours, et
l'effort maximal peut mal tourner. Entre deux réformes, rien ne change (ADUO et rattrapage comme aujourd'hui).

**C'. Clientes** : elles reçoivent le moteur de leur fournisseur (comme aujourd'hui) ; elles subissent ou profitent de ses choix.

Questions au porteur : (1) une réforme moteur rebat-elle les cartes (A') ? (2) la préparation avant la réforme remplace-t-elle le
programme annuel (B') ? (3) part de hasard dans le résultat d'une réforme : faible, moyenne ou forte ?

## 6. Version retenue (D-254, D-255, D-256, 02/12/2026)

- **Calendrier moteur à part** : nouvelle génération en 2031, puis tous les 5 à 8 ans ; rumeur 4 ans avant, annonce 3 ans avant.
- **Préparation** par l'usine (effort et point fort visé), payée hors plafond ; l'IA décide aux mêmes règles.
- **Entrée en vigueur** : niveau = base commune abaissée + préparation **relative aux autres** + aléa moyen ; nouveau profil (point fort).
- **Écart qui se referme** : 20 %, 35 %, 50 %, 70 %, 85 % de l'écart au meilleur comblés aux intersaisons successives de la génération.
- **Clientes** : choix du motoriste à chaque génération (3 écuries au plus par motoriste, usine comprise), sur rumeurs ; prix 3 à
  11 M€ par saison selon le niveau, × 0,9 à 1,3 selon l'effort du motoriste ; on ne change que pour un gain net.
- **Profil** : 4 axes (puissance, reprise, énergie, sobriété), somme nulle, pesés par chaque circuit.
