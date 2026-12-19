# Enquête : pourquoi le stratège perd-il des places à Yas Marinna ? (D-284 / D-285, point ouvert)

19/12/2026 — diagnostic seulement : **aucun réglage ni code du jeu n'est modifié**. Mesures **indicatives** (D-120).

## 1. La question

Rapport D-285, §7 : en course sèche et calme à Yas Marinna, les McLaren menées par leur stratège finissaient en moyenne 0,80 place derrière le meilleur arrêt unique imposé.

Ce qu'on savait déjà :
- ce n'est pas l'usure estimée, qui est juste ;
- ce n'est pas seulement le bonus des stratèges offensifs : sans lui, les plans à deux arrêts passent de 51 à 16 %, mais l'écart ne disparaît pas.

## 2. La méthode

Outil : `tools/yas-marina-diagnostic.mts`. Données brutes : `diagnostic-*.json`. Analyse : un court script de lecture.

Pour chaque graine, la dernière manche de la saison est courue sur le circuit étudié. Pour chacun des deux pilotes McLaren, on note :
- **ce que le stratège prévoit**, avec son propre calcul (temps des pneus et des arrêts + coût de la position en piste), pour quatre plans :
  - son choix ;
  - son meilleur 1 arrêt ;
  - son meilleur 2 arrêts ;
  - « moyen puis dur » arrêté à 45 % de la course ;
- **ce qui se passe vraiment** : la même course est rejouée avec chacun de ces plans imposé (même graine) ; on relève le temps total et la place.

On compare ensuite l'écart **prévu** et l'écart **réel** entre chaque plan et le meilleur 1 arrêt du stratège.

Volumes : Yas Marinna 60 graines ; Sakhir, Barcelone, Bakou et Silverstone 40 graines chacun. Les départs sous la pluie sont écartés.

Limite : avec 20 à 40 courses calmes par circuit, l'incertitude est de 1 à 4 s (indiquée « ± »).

## 3. Résultats à Yas Marinna

| Course | Plan | Écart prévu par le stratège | Écart réel | Erreur du stratège | Places (réel) |
| --- | --- | --- | --- | --- | --- |
| calme (38 pilotes) | son choix | +1,2 s | +2,4 ± 2,2 s | +1,2 s | +0,37 |
| calme | meilleur 2 arrêts | +1,5 s | +3,9 ± 2,2 s | **+2,3 s** | +0,37 |
| calme | moyen puis dur (45 %) | +0,2 s | −3,2 ± 1,3 s | −3,4 s | −0,08 |
| neutralisée (60) | son choix | +1,0 s | +6,9 ± 2,3 s | **+5,9 s** | +0,63 |
| neutralisée | meilleur 2 arrêts | +1,8 s | +7,0 ± 2,2 s | +5,3 s | +1,07 |

Les écarts sont mesurés par rapport au **meilleur 1 arrêt du stratège**.

Ce que l'on voit :
1. **L'usure estimée n'est pas en cause.** Recalculées avec l'usure vraie, les prévisions bougent de 0,1 à 0,4 s seulement. Le §7 de D-285 est confirmé.
2. **À Yas, le stratège voit les deux arrêts presque à égalité avec un seul** : +1,5 s de plus. En vrai, ils coûtent 2 à 5 s de plus.
   - En course calme, les voitures à deux arrêts doivent redépasser environ une voiture de plus : 3,2 dépassements contre 2,2.
   - Le coût de la place perdue à chaque arrêt, compté par le stratège (8 s × (1 − facilité 0,55) = 3,6 s par arrêt), est donc trop faible ici.
3. **Le plan d'écurie aggrave le cas.** Quand la seconde voiture reprend la base à deux arrêts de la première (11 cas en course calme), elle perd +10,2 s et 1,4 place. C'est le pire groupe, mais sur peu de cas.
4. **Avec une voiture de sécurité, l'erreur grossit (+5,9 s).** Le stratège ne peut pas prévoir une neutralisation. Le 1 arrêt en profite davantage : un arrêt « bon marché » sur un seul arrêt prévu.
5. **Des plans quasi identiques donnent des courses différentes** : « moyen puis dur à 45 % » fait −3,2 s face au meilleur 1 arrêt du stratège, qui s'arrête un tour plus tôt.
   - Ce n'est pas un calcul faux. Décaler l'arrêt d'un tour change le trafic à la sortie des stands et le déroulé de la course (les autres écuries s'arrêtent au même moment, avec le même calcul).
   - Une partie du « +0,80 place » de D-285 vient de là. Le meilleur plan imposé y avait été **choisi après coup**, parmi quatre, ce qui l'avantage un peu.

## 4. Le point le plus important : ce n'est pas propre à Yas Marinna

Le même diagnostic sur quatre autres circuits, en course calme :

| Circuit | 2 arrêts : écart prévu | 2 arrêts : écart réel | Erreur du stratège | Choix du stratège |
| --- | --- | --- | --- | --- |
| Yas Marinna | +1,5 s | +3,9 ± 2,2 s | +2,3 s | se trompe un peu (va trop souvent sur 2 arrêts) |
| Silverstone | +8,1 s | +33,4 ± 4,4 s | **+25,3 s** | bon (1 arrêt) |
| Bakou | +12,6 s | +13,4 ± 3,5 s | +0,7 s | bon (1 arrêt) |
| Sakhir | −7,6 s | −21,1 ± 3,2 s | **−13,5 s** | bon (2 arrêts) |
| Barcelone | −32,9 s | −67,4 ± 3,9 s | **−34,5 s** | bon (2 arrêts) |

**L'estimation de l'écart entre 1 et 2 arrêts se trompe partout**, parfois de plusieurs dizaines de secondes, et dans les deux sens :
- à Silverstone et à Yas, les deux arrêts coûtent **plus** que prévu ;
- à Sakhir et à Barcelone, ils rapportent **plus** que prévu, ce qui veut dire que les longs relais coûtent plus que prévu.

**Yas Marinna est simplement le circuit où le stratège voit les deux plans presque à égalité.** Une petite erreur suffit alors à le faire choisir à tort. Ailleurs, l'écart prévu est assez grand pour que l'erreur ne change pas le choix.

**Deux causes probables, à confirmer.** Ce sont des hypothèses : je ne les ai pas encore démontrées.

1. **La falaise des pneus est cachée et variable en course, mais fixe dans le calcul du stratège.**
   - Dans le calcul, chaque train « meurt » au même tour moyen. En course, sa vie réelle est tirée au hasard.
   - Un long relais qui frôle la falaise coûte donc en moyenne plus que son coût « au tour moyen ». Le stratège réagit aussi en course en s'arrêtant plus tôt, ce qui défait son plan.
   - Cela expliquerait Barcelone et Sakhir : forte usure, relais longs, et 1 arrêt plus cher que prévu.
2. **Le coût d'un arrêt de plus en piste est le même partout** (8 s × (1 − facilité)).
   - Il ne tient pas compte de la densité du peloton ni du moment où les autres s'arrêtent.
   - Cela expliquerait Yas et Silverstone : deux arrêts plus chers que prévu.

## 5. Ce que cela touche

- **Toutes les écuries de la même façon**, joueur qui délègue compris. Ce n'est donc ni un avantage ni un handicap caché pour l'IA.
- **Les cartes de stratégie affichées au joueur** (D-319) utilisent le même calcul. À Silverstone, la carte « 2 arrêts » affiche environ +8 s, alors qu'elle coûte en réalité environ +33 s. Un joueur qui fait confiance à l'écran peut être trompé : c'est **le défaut le plus gênant pour le joueur**.

## 6. Objectifs et indicateurs

- **Objectif non atteint** : le stratège devrait faire au moins aussi bien qu'un plan simple imposé. À Yas, il reste derrière en course calme (+0,37 place face à son propre meilleur 1 arrêt) et avec une neutralisation (+0,63).
- **Indicateur favorable** : sur les quatre autres circuits, le choix du stratège est bon (Bakou et Silverstone : 1 arrêt ; Sakhir et Barcelone : 2 arrêts). Seule la **taille** des écarts qu'il prévoit est fausse.
- **Non mesuré** : l'effet sur le championnat, sur les autres circuits du calendrier, et une démonstration directe des deux causes du §4.

## 7. Propositions (rien n'est changé sans ta décision)

- **A. Laisser en l'état** et documenter (méthode D-095). L'effet en points est faible, et le même pour tous.
- **B. Finir l'enquête (diagnostic seulement, recommandé).** Mesurer directement les deux causes :
  - la vie réelle des trains face à la vie moyenne utilisée par le stratège ;
  - le trafic à la sortie des stands selon le moment de l'arrêt ;
  - le tout sur les 30 circuits.
  On saurait alors laquelle des deux pèse, et où.
- **C. Ensuite, corriger le calcul du stratège** (changement d'équilibrage, à valider après B). Deux pistes possibles :
  - compter le risque de falaise d'un long relais ;
  - faire dépendre le coût d'un arrêt en piste du circuit, mesuré au banc plutôt que réglé à la main.
  Cela corrigerait à la fois le choix de l'IA et **les écarts affichés au joueur**. Mesure avant / après obligatoire.
