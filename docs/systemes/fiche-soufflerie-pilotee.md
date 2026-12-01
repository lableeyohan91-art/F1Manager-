# Fiche — Soufflerie et CFD pilotées pièce par pièce, levier de rattrapage (D-246)

Origine : porteur, 01/12/2026 : « les heures de soufflerie et de CFD ont l'air de servir à rien » ; « j'aimerais qu'on ait une
mainmise dessus : une pièce où on est vraiment en retard, on met beaucoup de soufflerie dessus ; un conseiller qui recommande tant
d'heures » ; « soufflerie, CFD et l'équilibrage, c'est ce qui doit compenser le retard des petites écuries sur les grosses ; les
heures qu'on a en plus par rapport aux écuries de tête doivent être un levier très puissant, pour éviter de cumuler du retard,
voire en rattraper ». Cadre : D-169 (équilibrage **déclaré** des moyens : barème inversé, éventuellement amplifié).

## 1. Constat (code v1.28)

- Les heures sont partagées **à parts égales** entre les projets aéro en conception ; le joueur ne choisit que la part « avenir »
  (30 % par défaut). Châssis et suspensions n'en reçoivent jamais (normal : pièces mécaniques).
- **Défaut** : la part « avenir » n'est utilisée que s'il existe un projet de recherche aéro ; sinon elle est **perdue** (cas le plus
  fréquent depuis D-242). L'IA perd ainsi 30 % de ses heures.
- Effets réels mais **invisibles** : CFD = plus de variantes essayées (meilleure pièce), heures de vent = estimation plus juste et
  défauts détectés, les deux = savoir pour les pièces suivantes. Les heures de vent n'améliorent pas directement la pièce en cours.
- Le barème (70 % au champion → 115 % au dernier) donne 1,6 fois plus d'heures au dernier, mais l'effet sur la pièce est faible :
  « barème encore peu décisif » (rapport 12b bis, D-173).

## 2. Proposition (validée dans son principe par le porteur)

**A. Mainmise par projet.** Chaque projet aéro (conception **ou** recherche) reçoit un niveau de soufflerie : **aucune / peu / normale /
beaucoup** (poids 0 / 0,5 / 1 / 2). Les heures et la CFD de la semaine sont partagées selon ces poids. Plus de part « avenir » globale :
un projet de recherche aéro reçoit ses heures comme les autres. Sans aucun projet aéro, les heures sont perdues (règle réelle : pas de
report) et une alerte le dit.

**B. Conseiller.** Le responsable aéro recommande un niveau par projet : « beaucoup » sur la pièce la plus en retard sur la grille
(et sur la recherche quand une réforme approche), « peu » sur une pièce déjà en avance. Badge « conseillé » ; l'IA suit le même
conseil (mêmes commandes).

**C. Visibilité.** Sur chaque projet : heures et simulations reçues, variantes essayées (n / 8), précision de l'estimation, chance de
détecter un défaut, bonus de la soufflerie sur la pièce.

**D. Un levier puissant (équilibrage déclaré, D-169).** Les heures de vent améliorent **directement** la pièce :
gain × (1 + `bonusMax` × (1 − exp(−H / `reference`))). Avec le barème inversé, l'écurie de queue reçoit plus d'heures, donc de
meilleures pièces ; en les concentrant sur sa pièce la plus en retard, elle rattrape là où c'est utile. Variantes mesurées sur les
mêmes graines (rapport) : sans effet direct (actuel), effet direct, effet direct + amplification du barème α = 2, α = 3. **Le
porteur choisit la variante** au vu de tous les indicateurs (D-076) : rang moyen des petites écuries, écart de la grille, nombre de
champions différents, remontées.

## 3. Conséquences

- Champ facultatif `soufflerie` sur un projet (absent = normale) : compatible avec les anciennes sauvegardes ; la part « avenir »
  des anciennes parties n'est plus lue.
- Commande commune `conception.soufflerie_projet` (joueur et IA). L'ancienne commande `conception.soufflerie` reste acceptée.
