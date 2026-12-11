# D-322 — Programme de compréhension : un choix « maintenant ou l'an prochain » (audit v1.74, point 8)

Rapport court (D-120 : mesures indicatives). Date : 11/12/2026. Version mesurée : 1.90.

## Constat du testeur

« JC » (son jeu avec le programme) finit à −39 points sur 10 saisons contre « J » (son jeu sans le programme) : le programme ferait perdre
des points. Le testeur précise lui-même qu'un écart de moins d'environ 80 points sur 10 saisons n'est pas significatif avec 12 graines.

## Mesure

Le banc est `donnees/banc2.mts` (lancé par `donnees/lancer2.sh`). Dans le monde de base, aucune écurie ne lance le programme, car le seuil
de l'IA est relevé. Pour chaque écurie, la saison est jouée deux fois à partir de la semaine 2, après le tirage du déficit : une fois sans
programme, une fois avec le programme lancé tout de suite, comme le ferait un joueur. On relève les points constructeurs de cette saison
et de la suivante. 16 graines pour 2027 (règlement en cours), 12 graines pour 2031 (année de réforme). Au total, 281 comparaisons ;
27 cas ont été refusés parce que la voiture était déjà comprise. Résultats bruts : `donnees/resultats.json`.

| Points (avec − sans), moyenne ± erreur type | Saison du programme | Saison suivante | Deux saisons |
|---|---|---|---|
| 2027, toutes écuries (160) | +12,2 ± 2,4 | −13,4 ± 3,7 | −1,2 ± 4,3 |
| 2027, déficit réel < 1 point (16) | −1,4 | +0,1 | −1,3 |
| 2027, estimation ≥ 1,5 (règle de l'IA) (89) | +15,6 | −12,4 | +3,2 ± 6,2 |
| 2031 (réforme), toutes écuries (121) | +15,2 ± 4,2 | −4,6 ± 7,0 | +10,6 ± 8,9 |
| 2031, déficit réel < 1 point (23) | −0,3 | −8,1 | −8,4 |
| 2031, déficit réel ≥ 3 points (23) | +28,9 | −13,3 | +15,7 ± 24,8 |

Places au championnat constructeurs : +0,3 (2027) et +0,45 (2031) dans la saison du programme ; −0,2 et 0,0 la saison suivante.

## Lecture

- Le programme est efficace dans la saison : le retard fond deux fois plus vite.
- La saison suivante, il rend à peu près ce qu'il a donné. Les 40 % de soufflerie et de simulations, et environ 4 M€, manquent aux
  évolutions, ce qui laisse la voiture de l'année suivante un peu moins bonne.
- Sur deux saisons, le bilan est nul en règlement établi. Il est peut-être légèrement favorable l'année d'une réforme, mais ce n'est pas
  significatif.
- Avec un retard faible (moins d'un point), il ne rapporte rien, même dans la saison.
- Le −39 du testeur tombe dans cette zone : un résultat nul ou légèrement défavorable, dans le bruit de sa mesure.

## Décision (porteur, 11/12 : « Fais ce que tu recommandes », option A)

Le mécanisme est gardé tel quel : c'est un vrai choix entre la saison en cours et la suivante. Le joueur en est désormais informé :

- l'écran Voiture explique le compromis et dit quand le programme vaut le coup (titre en jeu, objectif du propriétaire, place menacée) ;
- l'ingénieur en chef le déconseille quand son estimation du retard est sous `PROGRAMME_COMPREHENSION.seuilConseil` (1 point) ;
- le message de début de saison mentionne le coût sur la saison suivante.

La simulation est inchangée : l'empreinte après 60 semaines (graine 4) est identique à celle de la 1.90. L'équilibrage n'est donc pas
touché, et aucune campagne avant/après n'est nécessaire.

Non retenu : (B) baisser le coût pour le rendre rentable, ce qui en ferait un choix automatique et demanderait une campagne d'équilibrage ;
(C) le retirer.
