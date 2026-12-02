# Les qualifications sont-elles « au hasard » ? (02/12/2026, indicatif)

Question du porteur : « s'il y a 4 vainqueurs, est-ce parce que la meilleure voiture dans un domaine ne l'est pas dans l'autre, ou parce
que nos qualifs sont mal faites et que les résultats sont au hasard ? » Consigne : **la forme du jour est gardée**, avec son impact.

Mesure : 6 réglages × 800 Grands Prix (mêmes graines ; `tools/mesure-hasard.mts`, `tools/analyse-qualifs.py`, tableau complet
`qualifs-tableau.md`). A = jeu actuel ; B, C = hasard du tour réduit ; D = sans hasard du tour ; E = qualifications d'un bloc (sans
trafic ni évolution de la piste) ; F = D + course sans aléa (ce qui retire aussi la forme du week-end) — **contrôle seulement**.

| Indicateur | A actuel | B | C | D | E | F (contrôle) |
|---|---|---|---|---|---|---|
| Pole au meilleur ensemble voiture + pilote attendu | 25 % | 26 % | 29 % | 30 % | 35 % | 43 % |
| Pole à un ensemble classé 5e ou pire | 36 % | 34 % | 30 % | 29 % | 25 % | 19 % |
| Vainqueur parti au-delà de la 5e | 5 % | 5 % | 4 % | 6 % | 5 % | 7 % |
| Écuries victorieuses par saison | 5,7 | 5,4 | 5,7 | 5,5 | 5,4 | 4,8 |
| Poles du pilote le plus en pole (moyenne / maximum sur 20) | 5,5 / 9 | 5,5 / 9 | 6,2 / 13 | 6,1 / 10 | 6,7 / 11 | 8,4 / 14 |

## Ce que ça veut dire

- **Le hasard du tour pèse peu** (A → D : +5 points de poles au meilleur ensemble). Le réduire ne changerait presque rien : je ne
  propose pas d'y toucher.
- **Le déroulé de la séance** (trafic, erreurs, évolution de la piste) pèse un peu plus (A → E : +10 points). C'est voulu (D-209,
  D-225 : choisir son moment) ; les erreurs (≈ 4 % par tour, 1,5 % perdu) et la gêne (0,2 à 1 %) sont toutefois grandes face aux
  écarts de tête (0,2 à 0,3 %).
- **La forme du jour est le plus gros facteur** (D → F : +13 points) : gardée, comme demandé.
- Même sans aucun hasard (F), le meilleur ensemble attendu ne fait la pole que 43 % du temps : **les voitures sont si proches que de
  petites différences propres aux qualifications** (réglage trouvé aux essais, pneus, moment de la sortie, qualités de tour lancé)
  **décident**. Ce n'est pas du hasard, c'est de la proximité.
- **La variété des vainqueurs est surtout méritée** : tout retirer (F) ne fait passer les écuries victorieuses que de 5,7 à 4,8 par
  saison. Elle vient d'abord des voitures proches et spécialisées (3,25 écuries différentes ont la meilleure voiture sur au moins un
  circuit chaque saison).
- Les vainqueurs partis au-delà de la 5e place (4 à 7 %) ne dépendent pas des qualifications : c'est la course (abandons,
  neutralisations, stratégie) qui les fait.

## Proposition

Garder le réglage actuel. Si l'on veut des poles un peu plus « méritées » sans toucher à la forme du jour, le seul levier utile serait
de réduire la **taille** des erreurs et de la gêne en qualification (par exemple 1,5 % → 0,8 % pour une erreur) ; à mesurer si le
porteur le souhaite.
