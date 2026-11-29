# Fiche de conception — trains de pneus comptés, choix des pneus en qualifications, stratégies variées (D-213)

> Statut : **VALIDÉE** par le porteur le 29/11 (D-213, réponses au § 6). Valeurs PROVISOIRES (D-120).
> **Remise en cause signalée** : D-208 et D-209 avaient écarté « pour l'instant » un nombre limité de trains de pneus. Le porteur le
> demande maintenant (29/11 : « en F1 les écuries ont un nombre limité de gommes pour le week-end, on pourrait avoir pareil »).

## 1. Intention

1. **Des trains de pneus comptés pour le week-end**, comme en F1 : chaque sortie en essais libres et en qualifications use un train ;
   la course se construit avec ce qui reste. Le dilemme réel revient : une sortie de plus en qualifications, c'est un train de tendres
   neufs en moins pour la course.
2. **Le choix des pneus en qualifications** (secs, intermédiaires, pluie ; neufs ou déjà utilisés), surtout sur piste qui sèche ou qui
   se mouille.
3. **Des stratégies variées en course** : aujourd'hui 2,4 stratégies différentes par course en moyenne pour 22 voitures, et dans 13 courses
   sèches sur 19 toutes les voitures partent avec le même pneu (mesure du 29/11). En F1, même deux grosses écuries côte à côte font
   souvent des choix différents.

## 2. Trains de pneus

### Dotation

- Par pilote et par week-end : **13 trains secs** (répartition par défaut 2 durs, 3 moyens, 8 tendres), **4 intermédiaires**, **3 pluie**.
  Ordre de grandeur réel (de mémoire, à vérifier) ; la répartition des secs peut dépendre du circuit (circuit très dur pour les pneus :
  un dur de plus, un tendre de moins).
- Un train a un **état** : neuf, ou usé (son usure en tours-équivalents, même unité que la course : `usureEq`). Un train usé repart avec
  son usure : moins rapide, falaise plus proche.

### Qui use quoi

- **Essais libres** (programmes existants) : réglages et apprentissage usent des trains de durs et de moyens (quelques tours) ; longs
  relais usent un train de moyens ou de durs (beaucoup de tours) ; simulation de qualification use un train de tendres. Ce qui est usé
  reste usé.
- **Qualifications** : chaque sortie monte un train (le joueur choisit : neuf ou usé, quel composé) ; un train usé est plus lent
  (`penaliteTrainUse` × son usure). Plan du stratège : il garde au moins un train de chaque composé utile pour la course.
- **Course** : la stratégie (de l'équipe, ou choisie par le joueur avant le départ) ne peut utiliser que les trains restants ; un arrêt
  monte le meilleur train disponible de ce composé (neuf de préférence). Plus de train neuf d'un composé : on part sur un usé, ou on change
  de composé. Pneus de pluie : toujours disponibles en nombre suffisant pour la course (règle simple, les trains de pluie se comptent
  surtout en qualifications).

### Règles et sauvegarde

- Mêmes règles pour l'IA et le joueur ; un train ne se « crée » jamais en cours de week-end.
- Nouveau champ par pilote dans le Grand Prix (trains : composé, usure), effacé à la fin du week-end (volume borné) ; format de
  sauvegarde, migration et test.

## 3. Choix des pneus en qualifications

- Au bouton « Envoyer » : composé (tendres, moyens, intermédiaires, pluie) et train (neuf, ou un usé de la liste) ; par défaut, le choix du
  stratège (tendre neuf sur le sec, le meilleur pneu pour l'humidité sinon).
- Sur piste qui sèche, repasser en pneus secs un tour trop tôt (glisse, perte) ou trop tard (piste plus rapide que les intermédiaires) :
  le vrai pari, calculé par les pénalités d'humidité qui existent déjà.

## 4. Stratégies variées pour l'IA

Le stratège de chaque écurie calcule, comme aujourd'hui, le coût de chaque stratégie possible avec **son** estimation de l'usure et **les
trains qui lui restent**. Au lieu de prendre toujours la meilleure, il choisit **parmi celles proches de la meilleure** (à moins de
`ecartToleréS` secondes estimées), avec des préférences lisibles :

- **philosophie de l'écurie / style du stratège** : offensif → plus souvent un arrêt de plus ou des tendres au départ ; prudent →
  la stratégie classique ; chaque écurie garde une préférence stable d'une course à l'autre (sa « philosophie »), pour que deux grosses
  écuries côte à côte puissent faire des choix différents ;
- **place sur la grille** : au fond de grille, la stratégie décalée (durs au départ, long premier relais, en comptant sur une voiture de
  sécurité) devient plus tentante ;
- **circuit** : dépassement très difficile → moins d'arrêts (la position en piste vaut cher) ;
- **compétence** : un stratège moins bon se trompe plus souvent (il choisit parfois une stratégie hors de la tolérance) ;
- **trains restants** : plus de moyens neufs → départ en durs.

Aucun bonus caché : la course dit qui avait raison.

## 5. Mesures (D-076)

- Nombre de stratégies différentes par course et part des courses avec des pneus de départ différents (objectif : nettement plus qu'aujourd'hui,
  sans être aléatoire) ; gain ou perte des stratégies décalées ; hiérarchie (le plus rapide gagne-t-il moins souvent ?).
- Qualifications : non-domination refaite avec les trains comptés (« trois sorties » ne doit plus être gratuit).
- Saisons complètes 20 × 30 avant / après.

## 6. Questions au porteur

1. Dotation **13 secs (2 durs, 3 moyens, 8 tendres) + 4 intermédiaires + 3 pluie** par pilote : d'accord ? Répartition des secs fixe, ou
   **selon le circuit** (recommandé, mais un peu plus de données) ?
2. Les **essais libres** usent des trains : d'accord (ça donne un coût aux longs relais et à la simulation de qualification) ?
3. En course, pneus de pluie **toujours en nombre suffisant** (règle simple) : d'accord ?
4. Philosophie stable par écurie (préférence d'une course à l'autre) : d'accord ?

## 7. Réalisation (29/11)

- Moteur : `src/engine/systems/saison/trains.ts` (dotation selon le circuit, usure des essais libres, choix de la stratégie, philosophie,
  objectif au championnat) ; `course-tours.ts` (`strategiesPossibles`, `coutStrategie` : coûts avec l'usure de départ des trains) ;
  qualifications (`qualifierChrono` : un train par sortie, choisi par le joueur ou par le stratège, qui garde un train neuf pour la
  dernière sortie de chaque séance ; un train usé coûte `usure du composé × usure du train` sur le tour lancé) ; course (`course-piste.ts` :
  chaque arrêt monte le train le moins usé du composé, le train démonté garde son usure ; la replanification estime chaque composé sur le
  train le moins usé qui reste).
- Stratégie de départ de chaque voiture choisie **après** les qualifications, avec les trains qui restent (avant : avant les
  qualifications, toujours la meilleure estimée).
- Aucune donnée nouvelle dans la sauvegarde : les trains se déduisent des programmes d'essais, des sorties et des arrêts ; seuls les choix
  du joueur (composé, train) s'ajoutent, en champs facultatifs des plans et ordres de qualification (pas de changement de format).
- Paramètre de banc `course.trains` (1 par défaut ; 0 = ancien calcul, trains neufs à volonté et meilleure stratégie) pour les comparaisons.
- Coefficients `TRAINS` et `STRATEGIES_VARIEES` (`balance/course.ts`), dont `philosophieStyle` (style du stratège) ajouté pendant la réalisation.
- Approximation assumée : dans la replanification en course, deux relais futurs du même composé sont estimés sur le même train (le moins usé).

### Premières mesures (indicatives, D-120)

- Une saison (graine 1, 19 courses sèches) : **8,4 stratégies différentes par course** (avant : 2,4) et des pneus de départ différents dans
  **19 courses sur 19** (avant : 6 sur 19). Pneus de départ : 172 tendres, 147 durs, 99 moyens.
- **Point d'attention** : 8,4 stratégies pour 22 voitures, c'est sans doute plus dispersé qu'en F1 réelle (souvent 3 à 5). Les réglages
  qui le règlent sont `toleranceS` (8 s) et `bruitParCompetence` (3 s). Pas de recalibrage avant la mesure complète (D-095).

### Qualifications : non-domination refaite avec les trains (3 graines, 240 cas par plan)

Un plan simple remplace celui du stratège pour une voiture ; gain en places sur la grille (> 0 : le plan simple fait mieux).

| Plan simple | 1) stratège à 3 sorties, bug | 2) bug corrigé | 3) nouveau plan du stratège |
|---|---|---|---|
| Tôt (une sortie) | +3,4 (mieux 67 %, pire 23 %) | +0,0 (43 % / 41 %) | −0,7 (34 % / 50 %) |
| Tard (une sortie) | +1,5 (56 % / 31 %) | +0,6 (52 % / 35 %) | −1,7 (28 % / 60 %) |
| Deux tours lancés | **+6,7 (86 % / 9 %)** | **+1,9 (65 % / 23 %)** | +0,7 (42 % / 33 %) |
| Trois sorties fixes | −1,3 (12 % / 44 %) | −0,3 (25 % / 31 %) | −3,0 (22 % / 69 %) |

- 1) Bug : le stratège gardait un train neuf pour sa « dernière » sortie, mais sa troisième sortie prévue ne pouvait pas partir avant le
  damier ; il ne montait donc jamais de train neuf en Q2 et Q3. Corrigé : le train neuf va à la dernière sortie qui peut vraiment partir.
- 2) Même corrigé, trois sorties à un tour lancé gaspillent des pneus : « deux tours lancés » restait nettement meilleur.
- 3) Nouveau plan du stratège : une sortie sur un train usé (temps assuré), puis la dernière sur un train neuf avec deux tours lancés
  (`planSorties` [0,3 ; 0,75], `toursDerniereSortie` 2). **Plus aucun plan simple ne domine** ; « deux tours lancés » garde un petit
  avantage (+0,7 place), à surveiller.

## 8. Complément : plan par écurie et réglages resserrés (D-213 bis, VALIDÉE le 29/11)

Le porteur vise **3 à 5 stratégies différentes par course** (29/11). Les réglages seuls plafonnent vers 5,5 : la variété vient surtout des
trains eux-mêmes (essais libres, éliminés en Q1 qui gardent leurs tendres neufs) et de stratégies presque aussi rapides les unes que les
autres. Mesures (graine 1, 19 courses sèches) :

| Essai | Stratégies par course |
|---|---|
| Réglages du § 7 (marge 8 s, erreur 3 s) | 8,4 |
| Marge 2–4 s, erreur 1–1,5 s | 6,6 – 7,4 |
| Aucune préférence (marge 0, erreur 0) | 5,5 |
| Idem, sans erreur d'estimation de l'usure | 5,4 |
| Idem, essais libres sans effet sur les pneus | 4,6 |
| Usure des essais ÷ 2, marge 1–2 s, erreur 0,5 s | 5,7 – 5,8 |
| **Proposition : plan par écurie + réglages resserrés** | **4,7** (graine 2 : 4,9 ; graine 3 : 4,8) |

Proposition (choix du porteur : « les deux ») :

1. **Plan par écurie** : la voiture la mieux placée sur la grille choisit la stratégie de base de l'écurie (règles du § 4) ; la seconde
   reprend la même suite de pneus, relais recalculés avec ses propres trains, **sauf** si cette base lui coûte plus de `separationS` (6 s)
   de plus que sa meilleure stratégie : elle choisit alors la sienne (« on sépare les stratégies »).
2. **Réglages resserrés** : `toleranceS` 8 → 1 s, `bruitParCompetence` 3 → 0,5 s, usure des trains par les essais libres divisée par deux
   (réglages 4 tours, longs relais 8, simulation de qualification 2, apprentissage 4, essai de pièce 3, jeune pilote 4).
3. Paramètre de banc `strategie.planEcurie` (1 par défaut ; 0 = chaque voiture choisit seule).

Points d'attention (mesure indicative) : les départs en durs sont fréquents (40 à 49 % des voitures selon la graine), ce qui est plus
qu'en F1 réelle ; à surveiller dans la grande mesure 20 × 30.
