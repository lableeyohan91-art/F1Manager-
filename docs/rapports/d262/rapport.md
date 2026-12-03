# D-262, étape 1 : course jouée ou simulée (03/12/2026)

Rapport court (D-120, mesures **indicatives**). Outil : `tools/joueur-contre-ia.mts`, 10 graines × 3 saisons, variante DELEGUE (le joueur
délègue tout et simule ses courses). Comparaison dans les mêmes conditions (mêmes graines) :
- **IA** : l'écurie est menée par l'IA (pas de joueur) ;
- **Simulée, stratège automatique** : ancien comportement (paramètre `course.planSimpleJoueur=0`) ;
- **Simulée, plan simple** : nouveau comportement (D-262) : la stratégie prévue se déroule sans réaction en course.

| Écurie | IA | Simulée, stratège auto | **Simulée, plan simple** | Écart plan simple / IA | Place moyenne (IA → plan simple) |
|---|---|---|---|---|---|
| Mercedes | 379 pts/saison | 396 | **363** | −4 % | 6,21 → 6,40 |
| Alpine | 122 | 126 | **107** | −12 % | 11,23 → 11,84 |
| Haas | 46 | 50 | **37** | −20 % | 13,85 → 14,34 |
| Audy | 46 | 54 | **31** | −33 % | 14,32 → 15,08 |

Abandons identiques (le plan simple ne change pas la fiabilité).

## Lecture

- Le plan simple fait **moins bien que l'IA à chaque fois**, ce qui est voulu (« souvent un peu moins bien »), de 0,2 à 0,8 place par course.
- En points, la perte est forte pour les écuries du milieu et du bas de grille (Audy −33 %) : une demi-place de moins vers la 10e place, c'est
  souvent un point de moins. Pour une écurie de tête, l'écart est faible (−4 %).
- **À surveiller** : si la perte des petites écuries paraît trop punitive, l'adoucir sans tricher en laissant le plan simple réagir à la pluie
  avec un délai moyen (aujourd'hui : le plus tard possible).
- Non mesuré : le joueur qui **joue** (mode manuel) ; il faut un profil de « joueur attentif » en manuel pour le banc (étape suivante).

# D-262, étape 2 : muret de l'IA qui s'adapte au classement — premier essai (03/12/2026)

## Ce que rapporte chaque style (outil `tools/styles-muret.mts`, 10 graines × 3 saisons, style imposé à l'écurie suivie)

| Écurie | Prudent | Équilibré | Offensif | Dynamique | Écart type des points par course (prudent / offensif) |
|---|---|---|---|---|---|
| Mercedes | 374 pts/saison | 393 | 388 | 397 | 11,5 / 11,2 |
| Alpine | 116 | 134 | 134 | 123 | 8,2 / 8,7 |
| Haas | 36 | 35 | 42 | 46 | 3,8 / 4,3 |
| Audy | 45 | 50 | 61 | 46 | 4,9 / 6,6 |

Bruit : environ ± 10 à 20 points par saison sur la moyenne (30 saisons) ; les écarts de moins de 15 points ne sont pas significatifs.

**Constat : l'hypothèse de la fiche est fausse avec les styles actuels.** Le style offensif ne coûte rien en moyenne (il rapporte autant ou
plus, sauf peut-être chez Mercedes), et son écart (le « risque ») n'est presque pas plus grand. Le style prudent coûte un peu, sans protéger
de rien (même écart). Les styles actuels ne sont donc pas des niveaux de risque : ce sont des niveaux de réactivité (undercut, arrêt sous
neutralisation), où réagir plus paie.

Conséquence : avec le muret dynamique, une écurie qui mène devient prudente et perd un peu de points, sans rien y gagner. C'est un frein
caché pour les meneurs, à ne pas garder en l'état.

## Équilibre sur 10 saisons (10 graines ; référence = style de la personnalité ; tableaux complets `eq-ref.md`, `eq-dyn.md`)

| Indicateur | Référence | Dynamique |
|---|---|---|
| Champions pilotes différents | 6,3 | 7,4 |
| Champions constructeurs différents | 6,1 | 5,6 |
| Séries de 5 titres constructeurs | 10 % | 0 % |
| Championnat constructeurs serré (≤ 25 pts) | 14 % | 23 % |
| Domination constructeurs (≥ 150 pts) | 27 % | 25 % |
| Dominations pilotes | 14 % | 13 % |
| Titre ouvert avant la dernière manche | 29 % | 28 % |
| Victoires inattendues par saison | 3,7 | 3,9 |
| Vainqueurs différents par saison | 8,0 | 7,9 |
| Dernière écurie qui marque | 76 % | 80 % |
| Remontées | 16,5 | 17,3 |
| Écart 1re–dernière voiture (%) | 1,44 | 1,40 |
| Corrélation voiture ↔ points | 0,61 | 0,58 |

Effet faible, plutôt favorable, mais en partie dû au frein sur les meneurs (voir ci-dessus).

## Proposition (à valider)

Refaire les styles pour qu'ils soient de vrais choix de risque (4 niveaux, idée du porteur) :
- **Prudent** : moins de risque réel (conduite moins risquée, moins d'abandons, couverture des undercuts) contre un peu de rythme ;
- **Normal** ;
- **Opportuniste** : le style offensif actuel (saisit voitures de sécurité et undercuts) ;
- **Agressif** (nouveau) : de vrais paris (un arrêt de moins, pneus pluie très tôt, rester en piste sous voiture de sécurité, conduite
  agressive), qui coûtent en moyenne mais créent de gros écarts.
Puis remesurer : chaque style doit avoir un coût et un intérêt, sinon tout le monde prendrait le même.
