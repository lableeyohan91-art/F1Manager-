# Campagnes de test du moteur de course (A à G, parties XII à XIV, 10 scénarios) — 28/11/2026

> Demande du porteur : « continue tes tests, on fera les miens seulement après, dans l'ordre ». Cadre : prompt maître, points 28 à 40 et
> « objectif final ». Mesures INDICATIVES (D-120). Toutes les comparaisons de stratégies se font **sur les mêmes courses** (mêmes mondes,
> mêmes tirages) : une écurie du milieu (Haas) essaie chaque façon de faire, les autres gardent leur IA réactive (stratège 13d). Rien
> n'est écrit dans le monde pendant ces essais : chaque variante est jouée par l'aperçu de la course, qui est le même calcul que la vraie
> course (testé). Les tableaux complets sont dans ce dossier, un fichier par campagne.

## 0. En bref

| Question | Réponse | Verdict |
| --- | --- | --- |
| Un joueur qui décide mieux gagne-t-il plus ? (G) | Oui, s'il gère bien sa batterie : +19 % de points, mieux que l'automatique dans 24 % des courses, moins bien dans 7 % | **favorable** |
| Les bonnes décisions peuvent-elles échouer ? (G) | Oui : 7 % des courses pour la gestion de batterie, 30 % pour les arrêts tentés | **favorable** |
| La prise de risque paie-t-elle ? (G) | En moyenne non (−35 % de points), mais elle gagne 19 % des courses | **favorable** |
| La mauvaise stratégie est-elle punie ? (G) | Oui (−80 % de points) | **favorable** |
| L'undercut et les arrêts anticipés rapportent-ils ? (D, G) | Non en moyenne : tout écart au moment optimal coûte (−1 à −2,6 places) | **défavorable** |
| Le neutre reste-t-il raisonnable ? (C) | Oui ; meilleure combinaison fixe : +0,4 place (batterie agressive, conduite pas agressive) | correct, batterie un peu dominante |
| Anticiper la pluie peut-il gagner ou perdre ? (E) | Oui, à peu près une fois sur trois dans chaque sens ; garder les pneus secs pendant une averse courte rapporte gros, et devient catastrophique si la pluie dure | **favorable** (scénario 6) |
| Chaque compétence a-t-elle un effet ? (B) | Oui, chacune dans son domaine ; la pluie ne compte que sous la pluie | **favorable** ; régularité et intelligence de course comptées deux fois |
| Les temps et les positions sont-ils cohérents ? (F) | 0 anomalie sur 60 courses vérifiées tour par tour | **favorable** |
| Les pièces servent-elles en course ? (XIV) | Oui : fond plat +5 = +1,45 place par course ; pontons : effet presque nul | favorable, pontons à revoir |
| Une seule philosophie technique domine-t-elle ? (A) | Oui : l'adhérence mécanique gagne les 30 circuits | **défavorable** (connu) |
| Une petite équipe peut-elle remonter ? (XII) | Oui : Haas top 3 en 10 saisons dans 30 % des cas ; mais en 50 saisons, titre dans 70 % des cas (presque garanti) | à discuter |
| Les 10 scénarios émergent-ils ? | 8 sur 10 apparaissent seuls ou par les décisions du joueur ; **la remontée mémorable (scénario 10) n'apparaît jamais** | partiel |

Corrections faites pendant les campagnes (bugs trouvés par les tests) :
1. un arrêt demandé en direct supprimait tous les arrêts prévus ensuite (fin de course sur un seul train de pneus) : il avance maintenant le
   prochain arrêt et garde les suivants ;
2. un arrêt choisi par le joueur pour anticiper la pluie était annulé par la réaction automatique : le choix du joueur l'emporte jusqu'à
   ce que la piste corresponde à ses pneus ;
3. une conduite rendue agressive en course n'augmentait pas le risque d'accident : elle l'augmente maintenant, tour par tour ;
4. deux ordres manquaient pour les scénarios du cahier des charges : **rester dehors** (retarder son arrêt, overcut) et **garder ces
   pneus** malgré la météo ;
5. les bancs peuvent désormais couper séparément erreurs, pannes, accidents et météo (point 37, test ajouté).

## 1. Campagne A — physique et voitures (`A-philosophies.md`, `A-grille.md`)

- Sept philosophies techniques sur les 30 circuits : **l'adhérence mécanique gagne les 30**, la faible traînée n'en gagne aucun. Une
  philosophie dominante est un défaut (déjà signalé) : à traiter dans la campagne d'équilibrage (compromis plus coûteux, ou circuits où
  la traînée compte davantage).
- Grille réelle : Mercedes gagne 14 circuits, McLaren 7, Ferrari 6, Red Bull 3 ; personne ne gagne partout (pire rang de Mercedes : 3e).
- Gain au tour pour 1 % de mieux (moyenne des 30) : masse 0,26, adhérence mécanique 0,23, puissance 0,14, appui 0,14, traînée 0,05,
  motricité 0,04, freinage 0,03.

## 2. Campagne B — les 22 pilotes (`B-sec.md`, `B-pluie.md`)

Voiture identique, 120 courses (sec puis pluie). Le même pilote avec +5 points dans une compétence (mêmes tirages) :

| Compétence | Gain au sec (places) | Gain sous la pluie | En partant dernier (sec) |
| --- | --- | --- | --- |
| freinage | 2,12 | 0,55 | 0,67 |
| virages lents | 1,44 | 0,40 | 0,49 |
| virages rapides | 1,93 | 0,45 | 0,56 |
| motricité | 1,71 | 0,47 | 0,47 |
| pluie | 0,00 | **3,49** | 0,00 |
| gestion des pneus | 1,45 | 2,26 | 0,38 |
| régularité (erreurs) | 2,38 | 1,53 | 0,75 |
| condition (fatigue) | 1,22 | 0,93 | 0,50 |
| intelligence de course | 2,33 | 1,47 | 0,74 |
| retour technique | 0,81 | 0,84 | 0,42 |
| dépassement | 0,49 | 0,46 | 0,68 |
| défense | 0,38 | 0,30 | 0,25 |
| départs | 0,24 | 0,60 | 0,15 |

**Chaque compétence produit un effet observable dans son domaine.** Défauts :
- **régularité et intelligence de course comptent deux fois** (dans le rythme moyen ET dans leurs situations : erreurs, météo,
  stratégie). La décision D-194 prévoyait de retirer leur poids du rythme moyen une fois leur situation créée : c'est le cas depuis la
  13c-13d. À faire dans la campagne d'équilibrage (cela change la valeur des pilotes) ;
- **défense** et **départs** restent faibles ;
- voiture identique : Verstapen gagne 44 % des courses au sec (53 sur 120), 23 % sous la pluie.

## 3. Campagne C — consignes (`CD.md`)

81 combinaisons fixes et 5 consignes variables, 120 résultats chacune.
- Le **neutre** reste raisonnable (38e sur 94). Les meilleures combinaisons gagnent **+0,4 place** : batterie agressive, conduite
  conservatrice ou neutre. La batterie agressive est un peu dominante.
- Par levier : conduite agressive −0,4 place, pneus agressifs −0,4 place ; carburant presque sans effet.
- Variables : **batterie gardée puis attaque finale** légèrement favorable (+0,1 place, jamais pire que le neutre) ; **attaque finale avec
  pneus agressifs** défavorable (−0,9 place : les pneus usés s'effondrent, c'est le scénario 4) ; attaque ponctuelle au départ +0,2.
- Limite : les petites erreurs ne suivent pas une consigne changée en course (elles suivent la consigne de départ).

## 4. Campagne D — stratégies d'arrêts (`CD.md`, `G.md`)

| Variante | Place moyenne | Écart au neutre |
| --- | --- | --- |
| style prudent | 14,63 | +0,3 |
| sans ordre (stratège équilibré ou personnalité) | 14,91 | — |
| style offensif | 15,03 | −0,1 |
| arrêt retardé de 5 tours (overcut forcé) | 16,00 | −1,1 |
| arrêt retardé de 10 tours | 16,96 | −2,0 |
| arrêt anticipé de 5 tours | 17,07 | −2,2 |
| arrêt anticipé de 10 tours | 17,53 | −2,6 |

> **Correction du 29/11** : ces chiffres sont en partie des artefacts (ordres figés au départ, en conflit avec le stratège automatique de
> l'écurie et avec la météo) : voir `docs/rapports/gameplay-course/diagnostic-et-propositions.md` § 2.1.

**Défavorable** : le moment d'arrêt choisi par la stratégie est un optimum trop pointu ; tout écart coûte cher, l'undercut ne rapporte
pas en moyenne. Causes probables : falaise des pneus brutale, dépassements assez faciles (la place gagnée au stand vaut peu). C'est le
premier chantier de la campagne d'équilibrage si l'on veut que les paris d'arrêt existent (scénarios 1 et 2).

## 5. Campagne E — météo (`E2.md`)

Mêmes Grands Prix, scénarios imposés ; la réaction automatique sert de référence.

| Scénario | Anticiper (2 tours avant) | Garder les pneus |
| --- | --- | --- |
| averse courte | mieux 37 % / pire 35 % | mieux 38 % / pire 32 %, **150 points contre 52** |
| averse prolongée | mieux 32 % / pire 33 % | mieux 10 % / pire 66 % |
| pluie jusqu'à la fin | mieux 28 % / pire 43 % | mieux 3 % / pire 77 % |
| séchage | mieux 3 % / pire 71 % | mieux 10 % / pire 62 % |

L'anticipation peut gagner ou perdre ; le pari « garder les pneus secs » est gagnant si l'averse est courte et catastrophique sinon
(**scénario 6**). Absents du moteur : intensité de la pluie (légère ou forte), **prévisions météo** (exactes ou fausses) — sans prévision,
le joueur parie à l'aveugle. À prévoir (ingénieur, radar).

## 6. Campagne F — incidents et cohérence (`F.md`)

60 courses vérifiées tour par tour : voiture de sécurité 0,58 par course, VSC 0,57, drapeau rouge 0,02 ; 4,5 petites erreurs par
course ; 9,7 % d'abandons par départ (saison 1) ; 5,7 arrêts pendant une neutralisation par course ; la voiture de sécurité ramène
l'écart 1er–10e de 45 s à 8 s. **0 anomalie** (temps qui reculent, ordre non trié, positions en double). Absents : drapeaux jaunes.

## 7. Campagne G — la valeur des décisions du joueur (`G.md`)

1 000 courses comparables (50 saisons × 20 Grands Prix), 2 pilotes Haas, 2 000 résultats par profil.

| Profil | Points | Place moy. | Mieux / pire que A |
| --- | --- | --- | --- |
| A — automatique | 1 128 | 14,35 | — |
| B — suit les conseils de l'ingénieur | = A | = A | — |
| C — joueur attentif (gère sa batterie au contact) | **1 344** | **14,03** | **24 % / 7 %** |
| C' — joueur attentif qui tente aussi les arrêts (neutralisation, undercut) | 1 113 | 14,79 | 25 % / 30 % |
| D — prise de risque | 732 | 15,74 | 19 % / 52 % |
| E — volontairement mauvais | 222 | 17,34 | 9 % / 70 % |

Réponses aux deux questions du porteur :
- **Oui**, un joueur qui prend de meilleures décisions obtient de meilleurs résultats en moyenne, s'il utilise le levier qui marche
  aujourd'hui : la batterie.
- **Oui**, de bonnes décisions échouent parfois (7 % des courses), et les paris d'arrêt réussissent une fois sur quatre mais échouent plus
  souvent. Le profil C n'utilise que l'information de l'écran.
Défavorables : **B = A**, il n'existe pas encore de conseil de l'ingénieur distinct de la décision automatique ; la marge de progression
du joueur reste modeste (environ 0,3 place par course), parce que l'IA automatique est déjà presque optimale et que les arrêts ne
rapportent pas.

## 7 bis. Partie XII — plusieurs décennies (`decennies.md`, `campagne-10x50.md`)

10 graines × 50 saisons, l'IA seule (aucune décision du joueur) :

10 graines, jusqu'à 50 saisons (diagnostic des hiérarchies).

| Mesure | 10 saisons | 30 saisons | 50 saisons |
| --- | --- | --- | --- |
| Champions constructeurs différents | 4.2 | 8.9 | 10.1 |
| Plus longue série de titres consécutifs | 4.0 | 4.3 | 4.7 |
| Séries avec 5 titres consécutifs ou plus | 30 % | 40 % | 40 % |
| Grandes équipes (top 3 au début) tombées au 8e rang ou plus bas | 2.3 | 4.0 | 4.0 |
| Petites équipes (8e ou plus bas au début) montées dans le top 3 | 1.3 | 2.6 | 2.8 |
| Haas : meilleur classement constructeurs (moyenne) | 5.6 | 2.2 | 1.4 |
| Haas : au moins une fois dans le top 3 | 30 % | 80 % | 100 % |
| Haas : au moins un titre | 0 % | 40 % | 70 % |

Sur 50 saisons : 20,9 champions pilotes différents, 8,1 vainqueurs de Grand Prix par saison, la dernière écurie marque dans 86 % des
saisons, titre ouvert avant la dernière manche dans 29 % des saisons.

Lecture :
- **dynasties** : la plus longue série dure 4 à 5 titres, et 40 % des séries ont 5 titres consécutifs ou plus. Une dynastie existe, mais
  aucune domination n'est éternelle ;
- **Haas** remonte : top 3 en 10 saisons dans 30 % des cas, titre dans 0 % ; en 50 saisons, top 3 dans 100 % des cas et titre dans 70 %.
  **À discuter** : sur 50 ans, la remontée devient presque garantie, et 10 écuries sur 11 finissent par être championnes (en F1 réelle,
  environ 6 écuries actuelles sur 10 ont un titre en 50 ans). Le monde est peut-être un peu trop égalitaire à long terme. Ce n'est pas une
  priorité (personne ne joue 50 saisons), mais le cahier des charges dit « progression possible, pas garantie ».

## 8. Partie XIII — finesse, déterminisme, performances (`perf.md`)

- **Deux finesses** : la course regardée et la course simulée sont **le même calcul** (aperçu = résultat, testé) ; écart nul par construction.
- **Déterminisme** : même graine → même partie (sauvegardes identiques, test) ; erreurs, pannes, accidents, météo et aléa se coupent
  séparément (test).
- **Performances** (ordinateur, machine chargée par les campagnes) : une course entière ≈ 22 ms dont 21 ms de préparation du week-end
  (essais, qualifications, stratégies) et 0,03 ms par tour ; une saison ≈ 4 à 5 s ; 10 saisons ≈ 42 s ; mémoire ≈ 70 Mo ; sauvegarde
  4,8 Mo après 10 saisons (limite 5 Mo : **à surveiller**).

## 9. Partie XIV — les pièces en course (`pieces.md`)

Haas, mêmes courses, pièce montée améliorée : fond plat +5 → **+1,45 place**, aileron avant +5 → +1,08, châssis +5 → +0,97, suspensions +5
→ +0,91, aileron arrière +5 → +0,80, **pontons +5 → +0,15 seulement (et +2 : −0,19)** ; pièce fragile → −0,28 place et un peu plus de
pannes. Les pièces ont un effet physique identifiable, sauf les pontons (effet trop faible : à revoir).

## 10. Les 10 scénarios de l'objectif final (`scenarios.md`)

1 004 courses (5 graines × 10 saisons), jouées par l'IA seule, sans rien imposer :

| Scénario | Émerge ? |
| --- | --- |
| 1. Le pari gagnant (undercut) | oui, 12 fois pour 100 courses (stratège) ; mais l'undercut ne rapporte pas en moyenne (campagne D) |
| 2. Le pari raté | oui, souvent |
| 3. Le coup de chance (neutralisation) | oui, 15 fois pour 100 courses (de 12e ou plus loin dans les points) |
| 4. La mauvaise décision (pneus détruits) | oui, par le joueur (attaque finale pneus agressifs : −0,9 place) |
| 5. La bonne gestion de la batterie | oui, par le joueur (+19 % de points) |
| 6. La surprise météo | oui (3,5 pour 100 courses en IA ; pari « garder les pneus » gagnant ou catastrophique pour le joueur) |
| 7. Le pilote spécialiste | oui, souvent |
| 8. La révolution technique | oui : une écurie partie dans la seconde moitié finit dans les 3 premiers constructeurs dans 28 saisons sur 50 |
| 9. Le favori reste favori | oui, 6 saisons sur 50 avec la majorité des victoires pour la meilleure voiture |
| 10. La course mémorable (de 15e ou plus loin au podium) | **jamais en 1 004 courses** |

## 11. Ce que je propose pour la campagne d'équilibrage d'après la phase 13 (rien n'est changé sans votre accord)

1. Rendre les **paris d'arrêt** réellement jouables : falaise des pneus moins brutale, avantage des pneus neufs, dépassements un peu plus
   difficiles hors relances (undercut parfois gagnant, parfois perdant). C'est aussi ce qui permettra le scénario 10.
2. Retirer **régularité et intelligence de course** du rythme moyen (D-194, ils ont maintenant leur situation).
3. **Conseils de l'ingénieur** distincts (profil B) et **prévisions météo** imparfaites.
4. Philosophie **adhérence mécanique** trop dominante ; **pontons** sans effet.
5. Points déjà connus : avance de McLaren, dépassements à Miami, Mexico et Monaco, VSC un peu fréquente, effet des essais libres.
