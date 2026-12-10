# D-309 : le joueur attentif atteint-il +10 % face à l'IA ?

Date : 10/12/2026. Mesures **indicatives** (D-120). Fiche : `docs/systemes/fiche-joueur-attentif-10.md`.

Conditions de la mesure :
- Code de la version 1.78 avec la correction de la batterie (D-304), le même que la référence D-304 et identique pour toutes les variantes.
- Mêmes graines, 4 saisons par partie.
- Écuries : Alpine, Audy et Haas.

Référence conservée : `docs/rapports/campagne-p13/d304/donnees/`.

Aucun code du jeu n'a été modifié pour cette mesure. Seuls deux outils changent :
- `tools/joueur-contre-ia.mts` gagne deux variantes, ATTENTIF et ATT_DEV.
- `tools/indicateurs-variantes.py` est nouveau.

## 1. Ce qui a été mesuré

Cinq façons de mener l'écurie sont comparées à l'IA qui la mène seule, sur les mêmes graines :

| Variante | Ce que fait le joueur |
|---|---|
| DELEGUE | Délègue tout. |
| CONSEILS | Suit, en course, les conseils recommandés du stratège (au plus 4 décisions au choix). Gère le moteur. Le reste est délégué. |
| ATT_DEV | Comme CONSEILS. En plus, il décide lui-même le développement en suivant la pièce « conseillée » de l'écran Voiture. |
| ATTENTIF | Comme ATT_DEV. En plus, il choisit la carte de stratégie d'avant-course la mieux estimée par le stratège. |

**Hypothèse de mesure, à connaître.** Le joueur qui décide lui-même son développement ne subit pas les erreurs de compétence de son personnel (D-260 B). Seul le personnel en commet ; un joueur qui suit l'écran n'en fait pas. Les écuries rivales, menées par l'IA, gardent leurs erreurs.

Une partie de l'écart mesuré vient donc directement de ces erreurs. C'est logique : c'est le prix de la délégation. Mais l'écart dépend fortement de leur fréquence (voir § 4).

Volumes :
- ATTENTIF : 18 graines par écurie.
- ATT_DEV : 6 graines par écurie (graines 1 à 6).
- IA, DELEGUE et CONSEILS : 18 graines par écurie, déjà mesurées pour D-304.

## 2. Résultat principal : points face à l'IA

Le tableau donne les points sur les 4 saisons, en écart par rapport à l'IA. Les écarts sont calculés sur les mêmes graines.

| Écurie | DELEGUE | CONSEILS | ATT_DEV (n = 6) | **ATTENTIF** |
|---|---|---|---|---|
| Alpine | −6 % | +4 % | +30 % | **+47 %** |
| Audy | **−38 %** | −8 % | +24 % | **+22 %** |
| Haas | +3 % | +27 % | +80 % | **+86 %** |
| **Moyenne** | **−14 %** | +7 % | +45 % | **+52 %** |

**Objectif +10 % : ATTENTIF le dépasse largement, sur chacune des trois écuries.**

Le développement fait l'essentiel de la différence :
- ATT_DEV obtient déjà +45 % ;
- la stratégie d'avant-course n'ajoute qu'environ 7 points.

Écarts appariés en points par saison, avec leur erreur type :

| Écurie | ATTENTIF − IA | ATTENTIF − CONSEILS |
|---|---|---|
| Alpine | +46,0 ± 9,3 | +42,6 ± 11,9 |
| Audy | +14,2 ± 7,1 | +19,7 ± 5,8 |
| Haas | +48,3 ± 8,7 | +33,2 ± 7,9 |

Le résultat est solide pour Alpine et Haas. Pour Audy, l'écart reste positif mais il est plus incertain : il vaut 2 erreurs types.

## 3. Tous les indicateurs : ATTENTIF face à l'IA, mêmes graines

| Indicateur | Alpine | Audy | Haas |
|---|---|---|---|
| Points sur 4 saisons | 572 contre 388 | 320 contre 263 | 419 contre 226 |
| Rang moyen au classement des constructeurs | 5,9 contre 6,9 | 7,7 contre 8,2 | 6,8 contre 8,3 |
| Rang à la dernière saison | 5,3 contre 6,0 | **7,1 contre 6,6 (moins bien)** | 5,6 contre 7,9 |
| Podiums | 13,9 contre 8,1 | 7,0 contre 4,9 | 10,0 contre 4,1 |
| Victoires | 3,9 contre 1,9 | 1,7 contre 1,1 | 2,4 contre 0,8 |
| Trésorerie en fin de partie (M€) | 154 contre 133 | **118 contre 144 (moins bien)** | 94 contre 65 |
| Parties où le joueur fait moins bien que l'IA | 2 sur 18 | **7 sur 18** | 2 sur 18 |
| Pire partie (points) | −109 | −141 | −37 |

Les autres variantes, avec tous leurs indicateurs, sont dans `donnees/indicateurs.txt`.

## 4. Indicateurs défavorables et limites

1. **Audy reste fragile.**
   - Le joueur attentif fait moins bien que l'IA dans 7 parties sur 18.
   - Il termine la dernière saison un demi-rang plus bas en moyenne.
   - Il finit avec 26 M€ de moins en caisse : développer davantage coûte de l'argent.
2. **La délégation reste très défavorable pour Audy** : −38 % de points face à l'IA, et moins bien dans 14 parties sur 18. Ce point est déjà ouvert (« écart du délégué ») et n'est pas réglé par cette mesure.
3. **L'écart est peut-être maintenant trop grand.**
   - Haas fait +86 %, avec 10 podiums contre 4 pour l'IA.
   - Il suffit de suivre ce que l'écran Voiture conseille pour dominer l'IA qui mène la même écurie.
   - Le jeu risque d'être facile pour un joueur appliqué.
   - Cet écart mesure surtout la fréquence des erreurs du personnel (D-260 B). Si on les réduisait, l'avantage du joueur fondrait d'autant.
4. **Le joueur mesuré est un joueur parfait.** Il suit l'écran à chaque fois, sans se tromper ni oublier. Un vrai joueur fera moins bien, ou mieux s'il comprend les compromis. Les +52 % sont un plafond « simple », pas une moyenne réaliste.
5. **Volumes limités** : 4 saisons seulement, et 6 graines pour ATT_DEV.

## 5. Conclusion et proposition

- **Selon le critère validé (D-309, option A), l'objectif +10 % est tenu.** La mesure précédente (+3 %) était incomplète : elle ne comptait que la course.
- L'option B (consignes selon le circuit) n'est donc pas nécessaire pour cet objectif.
- Je propose de fermer le point « joueur attentif +10 % ».
- J'ouvre à la place deux questions, sans rien changer pour l'instant (méthode D-095) :
  - **(a)** L'avantage du joueur attentif est-il trop grand (+52 % en moyenne, +86 % pour Haas) ? Les leviers possibles relèvent de la grande campagne d'équilibrage :
    - fréquence des erreurs du personnel ;
    - qualité du conseil de l'écran Voiture ;
    - niveaux de difficulté (option D, en veille).
  - **(b)** L'écart du joueur qui délègue tout chez Audy (−38 %) reste à expliquer.

## 6. Fichiers

- `donnees/joueur-attentif.tar.gz` : sorties brutes des variantes ATTENTIF, ATT_DEV et CONSEILS (108 parties).
- `donnees/indicateurs.txt` : tous les indicateurs, toutes variantes, face à l'IA.
- `donnees/apparie.txt` : écarts appariés avec erreur type.
- Outil : `python3 -I tools/indicateurs-variantes.py <dossiers>`.
