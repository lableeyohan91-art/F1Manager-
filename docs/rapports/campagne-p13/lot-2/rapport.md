# Campagne D-290 — lot 2 : la course (rapport court)

09/12/2026, version mesurée : 1.66 (moteur identique à la 1.65). Mesures **indicatives** (D-120). Données : `donnees/`.
Questions du plan : stratège à Yas Marinna, défense en duel, variété des stratégies, part du hasard.

**Conclusion : aucun réglage changé.** Le seul levier essayé corrige Yas Marinna mais dégrade d'autres circuits.

## 1. Le hasard en course (800 Grands Prix, 8 parties × 5 saisons)

| Indicateur | 1.32 (02/12) | 1.66 | Vraie F1 (repère) |
| --- | --- | --- | --- |
| La pole gagne | 46 % | 51 % | ≈ 43 % toutes époques ; 38 à 70 % selon la saison |
| Vainqueur parti du top 3 | 84 % | 86 % | ≈ 78 % |
| Vainqueur parti au-delà de la 5e place | 5 % | 5 % | ≈ 10 % |
| La meilleure voiture du circuit gagne | 27 % | **38 %** | nettement plus |
| Abandons par départ | 8,2 % | 8,2 % | 8 à 10 % |
| Neutralisations par course (voiture de sécurité + VSC) | 1,06 | 1,06 | calées sur l'historique |

Lecture : la nouvelle ère (D-292) et le lot 1 rendent la hiérarchie plus lisible (la meilleure voiture gagne plus souvent) sans
toucher au hasard de course, qui reste réaliste. Toujours un peu moins de vainqueurs surprises que dans la vraie F1.

## 2. Variété des stratégies (48 courses sèches, toute la grille)

| Indicateur | 1.59 (D-285) | 1.66 |
| --- | --- | --- |
| Stratégies différentes par course | 4,13 | 4,08 |
| Pneus de départ différents par course | 2,67 | 2,56 |
| Courses où toute la grille part sur le même pneu | 0 | 0 |
| Départs tendre / moyen / dur | 28 / 52 / 20 % | 27 / 52 / 21 % |

Stable. La baisse signalée en D-285 (4,48 → 4,13) ne s'est pas aggravée.

## 3. Stratège à Yas Marinna (100 courses, McLaren)

Course sèche et calme, place moyenne : stratège **5,22** contre **4,42** pour le meilleur arrêt unique imposé (moyen puis dur),
soit **+0,80 place** (inchangé depuis D-285). Avec neutralisation, le stratège perd 0,53 place ; sous la pluie, il gagne nettement.

**Essai** : compter plus cher la place perdue à chaque arrêt (`coutPlaceParArretS` 8 → 12 ou 16 s).

| Réglage | Stratège (sec, calme) | Meilleur arrêt unique | Écart | Plans à 2 arrêts |
| --- | --- | --- | --- | --- |
| 8 s (actuel) | 5,22 | 4,42 | +0,80 | 51 % |
| 12 s | 5,15 | 4,78 | +0,37 | 16 % |
| 16 s | 5,09 | 4,72 | +0,37 | 14 % |

Mais ce réglage vaut pour tous les circuits. Vérification sur les 21 circuits mesurés en D-285 (30 courses chacun, mêmes graines) :

| | 8 s (actuel) | 12 s |
| --- | --- | --- |
| Place moyenne du stratège (sec, calme) | 4,86 | 4,91 |
| Écart moyen avec le meilleur arrêt unique imposé | −0,28 | −0,23 |
| Circuits où le stratège perd plus de 0,5 place | Yas (+1,30), Madrid (+0,60) | Interlagos (+0,60) |

Détail par circuit : `donnees/calendrier-cout8.md` et `donnees/calendrier-cout12.md`. Yas Marinna s'améliore (+1,30 → +0,25) et
Madrid aussi (+0,60 → 0), mais Interlagos, Monaco, Spa, Lusail et Singapour reculent. En moyenne, le stratège fait un peu moins bien.
Sur 30 courses par circuit (dont 10 à 15 sèches et calmes), ces écarts circuit par circuit restent proches du bruit.

**Décision proposée : ne rien changer** (D-095). Le stratège bat déjà l'arrêt unique imposé sur la plupart des circuits ; Yas
Marinna n'est pas au calendrier de départ (rotation). Une correction propre à un circuit serait un réglage « sur mesure » que je
déconseille.

## 4. Duels et défense (12 parties × 1 saison, Alpine)

- Dépassements par course : 52,1 avec l'ancien tirage, 54,1 avec le duel en face-à-face.
- Imposer un plan d'attaque ou une réponse en défense toute la saison fait **toujours moins bien** que de laisser le pilote choisir
  (« auto ») : de −1,3 point (défendre en sortie) à −7,7 points (toujours couvrir l'intérieur). Aucun plan ne domine, ce qui était
  l'objectif de D-278.
- La défense seule ne rapporte toujours rien. C'est le choix du porteur (D-282 : la défense reste passive) : **non rouvert**.

## 5. Ce qui reste ouvert

- Écuries victorieuses par saison : 5,7 (objectif 2 à 5). L'audit du 02/12 montre que cela vient surtout des voitures proches et
  des qualifications, pas du hasard de course. Seul levier identifié côté course : réduire la taille des erreurs et de la gêne en
  qualification. **Essayé le 09/12 (section 6) : aucun effet, écarté.**
- Stratège à Yas Marinna : +0,80 place en course calme, documenté, non corrigé.
- Vainqueurs partis au-delà de la 5e place : 5 %, contre environ 10 % dans la vraie F1.

## 6. Essai : erreurs et gêne plus petites en qualification (09/12, demandé par le porteur)

Deux variantes, mesurées sur les mêmes graines que la référence 1.65 (30 graines × 10 saisons), plus 800 GP isolés :

- **A** : une erreur en qualification coûte 0,8 % du tour au lieu de 1,5 % (`QUALIFS.perteErreur` 1,5 → 0,8) ;
- **B** : la gêne par le trafic est divisée par deux (`QUALIF_CHRONO.perteTraficMin` 0,2 → 0,1, `perteTraficMax` 1 → 0,5,
  `perteRapideMax` 0,3 → 0,15).

| Indicateur | Référence 1.65 | A (erreur 0,8 %) | B (gêne ÷ 2) |
|---|---|---|---|
| Pole pour la meilleure voiture + pilote (800 GP) | 33 % | 33 % | 30 % |
| Écuries victorieuses par course isolée (800 GP) | 5,3 | 5,3 | 5,1 |
| Écuries victorieuses par saison (30 × 10) | 5,7 | 5,7 | 5,7 |
| Part des victoires de l'écurie dominante | 40 % | 41 % | 40 % |
| Changements de leader du championnat | 3,3 | 3,4 | 3,6 |
| Victoires inattendues par saison | 2,8 | 2,8 | 2,9 |
| Champions pilotes différents sur 10 saisons | 5,6 | 5,7 | 6,0 |
| Champions constructeurs différents sur 10 saisons | 5,2 | 5,0 | 5,3 |
| Titre encore ouvert avant la dernière manche | 37 % | 32 % | 36 % |
| Dominations (≥ 120 points d'avance) | 13 % | 13 % | 11 % |
| Domination constructeurs (≥ 150 points) | 22 % | 24 % | 19 % |

Tableaux complets : `donnees/qualif-erreur-0-8.md` et `donnees/qualif-gene-moitie.md`.

**Conclusion** : aucune des deux variantes ne réduit le nombre d'écuries victorieuses (5,7 dans les trois cas) ; les petites
différences restantes sont du bruit de mesure. Les erreurs et la gêne en qualification ne sont **pas** la cause : c'est la
proximité des voitures (lot 1) qui fait gagner beaucoup d'écuries. **Réglages actuels conservés.** L'objectif « 2 à 5 écuries
victorieuses par saison » reste **non atteint** (5,7).
