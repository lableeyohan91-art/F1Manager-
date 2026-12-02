# Fiche — Tour de sortie vivant en qualifications (proposition, À DISCUTER)

Origine : porteur, 02/12/2026 : « rendre le pilote ou les consignes d'équipe un peu plus vivants : sur le tour de sortie, tu crées
le gap, tu chauffes les pneus, la voiture, et tu gardes un espace nécessaire avec la voiture devant pour ne pas être gêné. Est-ce que
c'est envisageable ? »

## 1. Aujourd'hui (v1.33)

- Le tour de sortie dure toujours 1,3 tour de référence (`QUALIF_CHRONO.facteurSortie`), pour tout le monde.
- La gêne d'un tour lancé vient d'une voiture à moins de 2 % de tour devant (lente : 75 % de risque, 0,2 à 1 % du tour perdu ;
  rapide : 25 %, jusqu'à 0,3 %). Le pilote ne fait rien pour l'éviter une fois parti.
- Les pneus partent toujours « à température » : aucune notion de chauffe en qualifications.

## 2. Proposition

**A. Une consigne de tour de sortie**, par pilote, pour le joueur comme pour l'IA (même commande, mêmes règles) :

| Consigne | Effet sur le trafic | Effet sur le tour lancé |
|---|---|---|
| **Normal** | comme aujourd'hui | comme aujourd'hui |
| **Créer l'écart** | le pilote ralentit ou accélère pendant le tour de sortie pour se placer dans un trou : la voiture devant est repoussée au-delà de la zone de gêne si c'est possible (le tour de sortie peut durer jusqu'à ≈ 0,3 tour de plus) | pneus un peu moins chauds si le tour de sortie est très lent : petite perte |
| **Chauffe forte** | tour de sortie plus rapide, pas de placement | pneus et freins à point : petit gain, surtout par temps froid ou avec des pneus durs |

**B. Le savoir-faire du pilote compte** : la réussite du placement dépend de sa compétence de qualification et de son expérience
(un débutant crée moins bien son écart) ; la chauffe dépend de la température de la piste et du composé (le dur chauffe mal).

**C. Les autres réagissent** : deux voitures qui « créent l'écart » l'une derrière l'autre peuvent se ralentir mutuellement (effet
« train » des fins de séance), ce qui peut faire rater le damier.

**D. IA** : le stratège choisit « Créer l'écart » quand sa gêne attendue est forte, « Chauffe forte » par temps froid, sinon
« Normal ».

**E. Écran** : trois boutons dans le menu du pilote, à côté de « Tours ».

## 3. Mesures prévues (D-076)

Avant / après sur 12 graines : part des tours gênés (8,6 % aujourd'hui), séances ruinées (0,5 %), part des poles du meilleur
ensemble voiture-pilote (≈ 26 %), sorties ratées au damier.

## 4. Questions au porteur

1. Les trois consignes (Normal, Créer l'écart, Chauffe forte) : suffisant ?
2. Ajouter une vraie **chauffe des pneus** en qualifications (aujourd'hui absente) : d'accord, sachant que cela rend la météo et le
   choix du composé plus importants ?
3. L'effet « train » de fin de séance (on peut rater le damier en se gênant) : d'accord ?
