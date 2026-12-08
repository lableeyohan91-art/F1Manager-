# Campagne d'équilibrage (D-290) — lot 1 : hiérarchie des voitures — diagnostic

Date : 08/12/2026. Version mesurée : 1.62 (référence figée, étiquette `reference-campagne-p13`).
Mesures **indicatives** (D-120) : 6 graines × 10 saisons, mêmes graines pour toutes les variantes. Données brutes dans `donnees/`.
Rapport intermédiaire : il établit la cause. Les corrections seront décidées ensuite, puis mesurées sur 100 graines.

## 1. Ce qu'on cherchait

Le plan disait : « la grille est trop serrée » (écart 1re–dernière voiture de 1,17 %, objectif 1,5 à 4 %).
En creusant, j'ai trouvé un problème plus grave que l'écart lui-même : **l'ordre des voitures s'inverse avec le temps**.

## 2. Constat (référence 1.62)

Corrélation de rang entre l'ordre des voitures de 2027 et celui de chaque saison suivante :
1 = même ordre, 0 = aucun rapport, −1 = ordre inversé.

| Saison | Corrélation avec 2027 | Écart 1re–dernière (%) | Écart 1re–3e (%) |
|---|---|---|---|
| 2027 | 1,00 | 1,65 | 0,17 |
| 2028 | 0,91 | 1,39 | 0,25 |
| 2029 | 0,65 | 1,11 | 0,24 |
| 2030 | 0,49 | 0,95 | 0,16 |
| 2031 | 0,12 | 1,22 | 0,22 |
| 2032 | −0,14 | 1,38 | 0,37 |
| 2033 | −0,20 | 1,57 | 0,21 |
| 2034 | −0,31 | 1,11 | 0,17 |
| 2035 | −0,29 | 1,01 | 0,09 |
| 2036 | −0,35 | 0,92 | 0,10 |

Rang moyen des écuries :

| Écurie | 2027 | 2036 |
|---|---|---|
| Mercedes | 1,0 | 8,7 |
| McLaren | 2,2 | 7,3 |
| Ferrari | 2,8 | 7,7 |
| Aston Martin | 9,0 | 4,0 |
| Audi | 10,2 | 5,7 |
| Cadillac | 10,8 | 4,2 |

Ce n'est pas du hasard : le hasard donnerait une corrélation proche de 0, pas négative. Un mécanisme pénalise systématiquement les grosses écuries.

## 3. Mécanismes testés (désactivés un par un)

| Variante | Corrélation 2030 | Corrélation 2036 | Verdict |
|---|---|---|---|
| Référence | 0,49 | −0,35 | — |
| Sans rattrapage d'ère (D-248) | 0,79 | −0,45 | ralentit la dérive, ne l'empêche pas |
| Restrictions de soufflerie égales pour tous | 0,59 | −0,20 | effet faible |
| Sans anti-domination ni malus du dominant (D-190) | 0,49 | −0,22 | effet faible |
| Sans copie des pièces (diffusion) | 0,54 | −0,49 | pas la cause |
| Sans usure renforcée du succès | 0,51 | −0,18 | effet faible |
| **Sans réforme des moteurs (D-253 à D-259)** | **0,62** | **0,01** | **cause principale de l'inversion** |

## 4. Cause n° 1 : la préparation du moteur se paie sous le plafond (D-259)

Décomposition de la place sous le plafond de 200 M€ (2 graines, en M€ par saison) :

| Écurie | 2028 : développement utile | 2029 : préparation moteur | 2029 : développement utile | 2030 : développement utile |
|---|---|---|---|---|
| Mercedes | 60,6 | 47,5 | 23,0 | 27,1 |
| Red Bull | 66,4 | 47,5 | 26,4 | 31,6 |
| Ferrari | 62,7 | 35,0 | 34,1 | 40,5 |
| Audi | 79,8 | 35,0 | 51,9 | 51,0 |
| Cadillac (cliente) | 76,9 | 0 | 89,8 | 83,3 |
| Williams (cliente) | 79,9 | 0 | 81,7 | 82,0 |

Les motoristes perdent la moitié ou plus de leur développement pendant deux saisons, juste avant le moteur 2031. Les clientes, elles, gardent tout. En vraie F1, les motoristes ont **leur propre plafond**, séparé de celui du châssis.

Test : préparation payée **hors plafond** (sur la trésorerie), le reste inchangé.

| Saison | Référence | Hors plafond |
|---|---|---|
| 2030 | 0,49 | 0,67 |
| 2033 | −0,20 | −0,16 |
| 2036 | −0,35 | −0,24 |

C'est mieux jusqu'en 2030, puis l'inversion revient. Il y a donc une seconde cause.

## 5. Cause n° 2 : les gros départements coûtent plus qu'ils ne rapportent

Toutes les écuries visent le même plafond (200 M€). Mais les effectifs des départements, sous le plafond, coûtent :
- 75 à 84 M€ chez Mercedes, Ferrari, McLaren et Red Bull ;
- 36 à 57 M€ chez Haas, Racing Bulls, Alpine, Williams et Cadillac.

Une petite écurie a donc 25 à 40 M€ de plus par an pour développer la voiture.
Les ingénieurs supplémentaires des grosses écuries accélèrent leurs projets, mais avec un rendement décroissant (exposant 0,6). Ils ne compensent pas cet argent perdu.

Test de diagnostic, **pas une proposition** : coût des départements identique pour tous, en plus de la préparation hors plafond.

| Saison | Référence | Hors plafond | Hors plafond + départements égaux |
|---|---|---|---|
| 2030 | 0,49 | 0,67 | 0,72 |
| 2033 | −0,20 | −0,16 | 0,03 |
| 2036 | −0,35 | −0,24 | 0,04 |

L'inversion disparaît. Mais après 5 ans, l'ordre devient alors **aléatoire** (corrélation proche de 0). Il n'y a plus d'inversion, mais plus de continuité non plus.

## 6. Constat n° 3 : tout converge

Sur 3 graines, la compétence moyenne des cadres techniques (directeur technique et responsables aéro et conception) évolue ainsi :
- Cadillac : 11,6 en 2027 → 15,9 en 2036 ;
- Mercedes : 14,8 → 17,3 ;
- Ferrari : 16,8 → 16,4.

En 2036, toutes les écuries sont entre 14,6 et 17,3. Les installations restent meilleures chez les grandes (8 à 9 contre 4,5 à 6), mais leur effet est plafonné (D-181, rendement décroissant). Ce point relève en partie du lot 4 (marché du personnel).

## 7. Indicateurs défavorables ou non atteints

- Écart 1re–dernière : **sous l'objectif** de 1,5 % presque toutes les saisons, dans toutes les variantes (0,9 à 1,8 %).
- Aucune variante testée ne donne de continuité réaliste à 10 ans. En vraie F1, l'ordre bouge, mais une grosse écurie ne finit pas 9e de façon systématique.
- Écart-type de la corrélation sur 6 graines : environ 0,1 à 0,15. Les petites différences du tableau du §3 ne sont pas significatives. Les grandes le sont (référence contre sans réforme moteur, référence contre hors plafond + départements égaux).

## 8. Propositions

1. **Préparation moteur hors plafond (remise en cause de D-259, point 1)**
   - Elle est payée sur la trésorerie du motoriste, comme un plafond moteur séparé.
   - Le risque, déjà mesuré en D-258 : l'effort maximal redevient presque toujours le meilleur. Je le mesure à nouveau. S'il revient, le prix de l'effort maximal sera corrigé dans le lot 3 (économie).
2. **Donner aux gros départements une valeur à la hauteur de leur coût**
   - Il faut choisir entre deux façons de faire. Je mesure les deux et je retiens celle qui rend la continuité sans écraser les petites écuries :
     - (a) des ingénieurs plus utiles (rendement moins décroissant) ;
     - (b) des ingénieurs moins chers sous le plafond.
   - Les écuries IA pourraient aussi ajuster leurs effectifs selon ce qu'ils rapportent. C'est plus juste, mais c'est un nouveau comportement, avec fiche, donc plus tard.
3. **Puis seulement**, régler l'écart (copie des pièces, rattrapage) pour atteindre 1,5 %, et mesurer sur 100 graines.
