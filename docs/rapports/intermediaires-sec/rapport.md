# Intermédiaires sur piste sèche : le jeu face aux vraies courses (25/12/2026)

Question du porteur : « 3 secondes par tour en intermédiaires sur le sec, ça me paraît peu par rapport au réel. »
Mesure **indicative** (D-120). Aucun code du jeu modifié.

## Ce que fait le jeu

- Perte de rythme (`METEO_PISTE`, `src/engine/balance/course.ts`) : `interSec` = **3,5 % du tour** sur piste totalement sèche,
  décroissant en ligne droite jusqu'à 0 à 25 % d'humidité (`interSecSeuil`). Sur un tour de 90 s : environ 3,2 s.
- Usure : les intermédiaires s'usent 2 fois plus vite sous 12 % d'humidité (`usureMauvais`). Ordre de grandeur, à partir de
  l'usure de base du composé (0,06 % du tour par tour d'usure, doublée) : environ +1,2 % après 10 tours, soit **à peu près 4,7 % du
  tour au bout de 10 tours** (calcul à la main, non mesuré en simulation).

## Ce que disent les vraies courses

Source : données publiques de chronométrage (OpenF1 : temps au tour et relais de pneus de chaque pilote), 11 courses avec pluie de
2023 à 2025. Méthode : pour chaque tour, temps d'un pilote en intermédiaires comparé à la médiane des pilotes en pneus secs du même tour,
seulement quand au moins 3 pilotes étaient en pneus secs et que ceux-ci étaient plus rapides ; tours de sortie et d'entrée des stands
et tours neutralisés exclus. Détail : `donnees-reelles.txt`.

| Course | Situation | Tours relevés | Écart médian | Écart maximal |
|---|---|---|---|---|
| Zandvoort 2023, tours 8 à 11 | piste qui sèche, juste après le passage aux pneus secs | 31 | 2,9 s (3,5 %) | 6,4 s (8,0 %) |
| Silverstone 2025, tours 9 et 43 | piste presque sèche | 11 | 6,1 s (6,0 %) | 7,7 s (7,5 %) |
| Silverstone 2024, tours 21 à 25 | 4 pilotes passés trop tôt en intermédiaires, la pluie n'est pas venue (piste sèche) | 15 | 13,5 s (14,4 %) | 17,9 s (19,2 %) |
| **Ensemble** | | **57** | **4,6 s (5,1 %)** | **19,2 %** |

Les 8 autres courses n'ont aucun tour où des pilotes en intermédiaires croisent des pilotes plus rapides en pneus secs (passages
groupés, ou neutralisations).

Limites : peu de cas (3 courses) ; la médiane compare des voitures différentes (± 1 à 2 s) ; l'humidité réelle de la piste n'est pas
connue, seulement le fait que les pneus secs étaient plus rapides.

## Conclusion

- **Le porteur a raison.** Le jeu est juste **au tout début du séchage** (3,5 % réels à Zandvoort), mais **beaucoup trop clément sur une
  piste vraiment sèche** : 3,5 % (4,7 % avec l'usure) dans le jeu, contre **6 à 8 % sur piste presque sèche et 14 à 19 % sur piste
  sèche** dans les vraies courses. Soit 2 à 4 fois trop peu.
- Même remarque, non mesurée ici, pour les pneus pluie sur le sec (`pluieSec` = 6 %) : sûrement trop peu aussi.

## Proposition (non appliquée, à décider par le porteur)

1. Courbe plus forte quand la piste sèche : par exemple 3,5 % autour de 10 % d'humidité (comme aujourd'hui), mais **environ 12 % sur
   piste totalement sèche**, et une usure qui s'emballe (les intermédiaires surchauffent).
2. **À faire en même temps** : corriger le radar qui n'annonce jamais « sec » (audit M2) et l'arrêt prévu qui monte des intermédiaires
   sur le sec (audit M3). Sans cela, l'IA, qui garde des intermédiaires sur le sec dans 29 courses avec averse sur 71, serait
   lourdement punie : ce serait un avantage artificiel pour le joueur.
3. Mesure avant / après sur les mêmes graines (D-076), courses avec averse en tête.
