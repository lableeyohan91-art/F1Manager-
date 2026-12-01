# Fiche — des options de course qui comptent vraiment (proposition, À DISCUTER)

Origine : bilan « Les consignes de course servent-elles à quelque chose ? » (saison complète avec Audy, v1.19, 01/12/2026).
Demande du porteur : « vrai problème : si ça rapporte 0, la stratégie en course, nos options, je veux vraiment qu'elles servent ».

## 1. Le constat (je le partage)

- Sur 120 courses, un joueur attentif gagne ≈ 0,7 place par course, dont **≈ 0 grâce aux commandes** (allure, carburant, batterie,
  tactiques, consigne d'équipe). Les gains viennent du plan de départ (≈ 0,35) et des arrêts sous neutralisation (≈ 0,3).
- Mon propre banc de la nuit (D-234) mesurait « une option appliquée toute la course » et concluait « aucune ne domine » : c'était
  le bon critère contre une option trop forte, **pas** le bon critère pour savoir si une option sert au bon moment. Ce bilan comble ce
  manque, et montre qu'elles ne servent presque jamais.

Trois causes :
1. **Pas de moment décisif.** Une place ne se gagne que par un dépassement ; les bonus des tactiques (+6 points de probabilité) et de
   la batterie sont trop faibles pour décider un dépassement. Un pilote bloqué derrière une voiture est ramené à l'écart minimal :
   son allure ne sert à rien.
2. **Un affichage trompeur.** « Attaque −0,41 s/tour » n'est vrai qu'au premier tour ; l'usure (+63 %) reprend tout ensuite. Le
   joueur qui attaque en fin de course perd des places sans pouvoir le comprendre.
3. **Le stratège promet trop** (undercut annoncé +1,6 place, obtenu ≈ 0 ; sécurité +3,4 annoncé, +1,2 obtenu) et le mode Assisté,
   marqué « conseillé », fait perdre 0,7 place si l'on ne répond pas.

## 2. Propositions

| # | Proposition | Nature | Effet attendu |
|---|---|---|---|
| A | **Effet sur les tours restants** : chaque option affiche « jusqu'à l'arrivée (12 tours) : ≈ −1,5 s, pneus à la falaise au tour 55, bilan estimé +0,8 s » (même projection que les propositions) | Affichage | Fin des commandes trompeuses |
| B | **Le duel** : quand une voiture est à moins de 1 s pendant 2 tours, un « duel » s'ouvre ; attaque forte + déploiement + allure Attaque font passer la chance de dépasser d'environ 10 % à environ 35 %, avec un vrai risque (accrochage, pneus) ; même règle en défense. Le joueur est prévenu (« duel possible avec X ») | Mécanique (équilibrage) | Un moment clair où les commandes décident d'une place |
| C | **Prévenir quand une commande ne peut rien** : « bloqué derrière X : l'allure ne servira à rien tant que vous ne le dépassez pas » ; « pneus à 3 tours de la falaise : Attaque = perte » | Affichage | Moins de clics inutiles |
| D | **Stratège honnête** : estimations recalées sur les résultats réels ; ne plus montrer les propositions qu'il déconseille lui-même (sauf météo urgente) | Affichage + estimations | Confiance dans les conseils |
| E | **Mode Assisté** : sans réponse du joueur dans le tour, le stratège applique lui-même les réactions qui rapportent (voiture de sécurité, drapeau rouge) | Comportement | Plus de perte cachée de 0,7 place |
| F | **Batterie** : le cycle « récupérer puis déployer » n'est plus neutre par construction : déployer au bon moment (duel, fin de course) rapporte plus que ce que la recharge a coûté | Mécanique (équilibrage) | La batterie devient une vraie ressource |
| G | **Allure de fin de course** : l'usure ne compte presque plus quand il reste moins de tours que la vie des pneus (ce qui est réaliste) : « Attaque les 8 derniers tours » devient un vrai choix | Mécanique (équilibrage) | Récompenser la bonne fin de course |

B, F et G changent l'équilibrage : rapport avant/après complet (D-076), mêmes graines, joueur passif et joueur actif, et vérification
que l'IA les utilise avec les mêmes règles (sinon le joueur aurait un avantage que l'IA n'a pas).

Objectif chiffré proposé (à valider) : un joueur actif gagne **0,5 à 1 place par course grâce aux commandes**, sans qu'une option
appliquée toute la course ne domine (le contrôle de la nuit reste valable).

## 3. Questions au porteur

1. Le « duel » (B) : d'accord sur le principe ? Et l'IA doit-elle l'utiliser aussi (proposé : oui, mêmes règles) ?
2. Le mode Assisté (E) : le stratège agit seul sur les neutralisations si vous ne répondez pas, ou on enlève « conseillé » ?
3. Ordre proposé : A + C + D + E d'abord (affichage et comportement, rapide), puis B + F + G avec mesure complète.
