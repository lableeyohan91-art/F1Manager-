# Glossaire

Un mot = un sens, pour le porteur du projet, ChatGPT et Claude Code. Tout terme nouveau est ajouté ici avant d'être utilisé dans le code. Entre parenthèses : le nom utilisé dans le code (anglais) quand il diffère.

## Monde et organisation

| Terme | Définition |
| --- | --- |
| **Monde** (`World`) | L'état complet d'une partie à un instant donné : date, graine, toutes les entités. |
| **Entité** | Tout objet du monde qui possède un identifiant unique : personne, écurie, contrat, événement… |
| **Identifiant** (`id`) | Code unique et permanent d'une entité, préfixé par son type (`per_000412`, `org_0007`). Jamais réutilisé. |
| **Organisation** (`Org`) | Entité collective : écurie, motoriste, fournisseur, instance dirigeante, média, propriétaire, agence d'agents. |
| **Écurie** (`Team`) | Organisation qui engage des voitures dans le championnat. |
| **Instance dirigeante** (`Governing body`) | Organisation fictive qui fixe le règlement et organise les votes. |
| **Propriétaire** (`Owner`) | Personne ou organisation qui possède une écurie. Fixe les grandes orientations et le budget. |
| **Conseil** (`Board`) | Représente le propriétaire auprès du team principal. Juge ses résultats et peut le licencier. |
| **Département** (`Department`) | Groupe d'employés non individualisés (ex. : mécaniciens, production), décrit par son effectif, son niveau moyen et sa cohésion. |
| **Poste** (`Role`) | Fonction occupée dans une organisation (directeur technique, pilote titulaire…). Une personne n'est pas un poste. |
| **Poste individualisé** | Poste occupé par un personnage complet. 9 par écurie au départ (D-009). |
| **Installation** (`Facility`) | Équipement d'une écurie (soufflerie, simulateur…), décrit par son niveau, son âge, son état et sa capacité. |
| **Règlement** (`Rules`) | Ensemble des règles sportives, techniques et financières d'une saison. |
| **Plafond budgétaire** (`Cost cap`) | Limite des dépenses autorisées par saison, fixée par le règlement. |

## Personnages

| Terme | Définition |
| --- | --- |
| **Personne / personnage** (`Person`) | Individu du monde : pilote, ingénieur, dirigeant, agent… Le joueur est aussi une personne. |
| **Personnalité** (`Personality`) | Traits stables qui décrivent la manière d'être. Cachés. Évoluent très peu. |
| **Trait** | Une dimension de la personnalité (ex. : rancune), notée de 1 à 20. |
| **Valeurs** (`Values`) | Ce qui compte pour la personne (argent, fidélité, victoire…). Pondèrent ses décisions. |
| **Conviction** | Une valeur assez forte pour faire agir la personne contre son intérêt immédiat (ligne rouge). |
| **Compétences** (`Skills`) | Savoir-faire propres à un métier, notés de 1 à 20. |
| **Potentiel** | Niveau maximal qu'une compétence peut atteindre. Caché. |
| **Aspiration** | Objectif personnel à moyen ou long terme (devenir champion, diriger une écurie…). |
| **État émotionnel** (`Mood`) | Moral, stress, motivation, confiance en soi. Recalculé en permanence, jamais saisi directement. |
| **Agent** | Personne qui représente des pilotes dans leurs négociations, avec sa propre personnalité et sa propre mémoire. |
| **Connaissance incertaine** | Ce que le joueur (ou une IA) sait d'une personne : une fourchette qui se précise avec le recrutement et le temps passé ensemble. |
| **Note vue** | Note d'une compétence telle qu'une écurie la connaît, sur la fiche d'une personne : « ? » (connaissance trop faible), fourchette qui contient la vraie note, ou valeur exacte (D-325). Le niveau général, lui, est public. |
| **Prime de résultats** | Somme prévue au contrat d'un pilote titulaire, versée par son écurie (hors plafond) à chaque podium, avec une prime de victoire en plus quand il gagne. Le pilote la compte d'après les résultats de l'écurie la saison passée (avant toute saison courue : le rang de sa voiture) et sa confiance en lui (D-326). Différent des « primes » de l'écurie (argent versé par le championnat). |
| **Statut de n°2** | Clause d'un contrat de pilote titulaire : il a accepté de s'effacer devant son coéquipier quand une consigne d'équipe le demande (il désobéit moins et en garde peu de rancune). Contraire du statut de n°1 ; « pas de hiérarchie » quand aucun des deux (D-325). |

## Mémoire et relations

| Terme | Définition |
| --- | --- |
| **Événement** (`Event`) | Fait daté et objectif, inscrit au journal : type, acteurs, contexte, visibilité, importance, causes. |
| **Journal des événements** (`Event log`) | Registre de tous les événements, dans l'ordre. Les faits mineurs anciens sont résumés puis supprimés. |
| **Cause** | Lien d'un événement vers les événements ou décisions qui l'ont provoqué. Base du « Pourquoi ? ». |
| **Chaîne de causes** | Suite d'événements reliés par leurs causes. Sa longueur mesure la profondeur des conséquences. |
| **Visibilité** | Public (tout le monde le sait), privé (participants et proches), confidentiel (participants seulement). |
| **Souvenir** (`Memory`) | Ce qu'UNE personne retient d'un événement : cible, ressenti (de −1 à +1), intensité, étiquette. |
| **Étiquette de souvenir** (`Memory tag`) | Catégorie du vécu : promesse rompue, soutien, humiliation, reconnaissance, trahison… |
| **Grille de lecture** (`Appraisal`) | Fonction qui transforme un événement en souvenir selon la personnalité, les valeurs, la relation et ce que la personne sait. |
| **Oubli** (`Decay`) | Baisse progressive de l'intensité d'un souvenir. Sa vitesse dépend du trait « rancune ». |
| **Renforcement** | Hausse de l'intensité d'un souvenir quand un événement similaire se produit avec la même cible. |
| **Mémoire résiduelle / résidu** | Part d'un souvenir effacé qui est versée durablement dans la relation. |
| **Relation** (`Relationship`) | Lien orienté de A vers B, sur 4 axes : confiance, respect, affinité, familiarité. Pas forcément réciproque. |
| **Base de relation** | Partie durable d'une relation, nourrie par les résidus. Bouge lentement. |
| **Promesse** (`Promise`) | Engagement vérifiable par le moteur, avec une échéance. Produit un événement « tenue » ou « rompue ». |
| **Réputation** | Image publique d'un acteur, par facette (formateur, fidèle, impitoyable…), calculée à partir des faits publics. Voir aussi **réputation perçue**. |
| **Groupe social** | Ensemble de personnes liées par des relations fortes et une expérience commune, détecté automatiquement. Jamais prédéfini. |
| **Influence** | Capacité d'une personne à entraîner les autres. Dépend du respect qu'on lui porte et de sa place dans les groupes. |
| **Chronique** | Archive permanente des faits majeurs (titres, transferts marquants, crises). Ne s'efface jamais. |

## Simulation

| Terme | Définition |
| --- | --- |
| **Moteur** (`Engine`) | Code qui fait évoluer le monde. Ne connaît pas l'interface. |
| **Pas de temps** (`Tick`) | Une itération de la boucle de simulation. Proposition : 1 semaine (D-028). |
| **Système** (`System`) | Module du moteur responsable d'un domaine (finances, mémoire, marché…), exécuté dans un ordre fixe à chaque pas. |
| **Commande** (`Command`) | Action demandée par le joueur ou par l'IA (proposer un contrat, licencier…). Validée par les mêmes règles pour tous. |
| **Graine** (`Seed`) | Nombre qui initialise le hasard. Même graine + mêmes commandes = même histoire. |
| **Flux de hasard** (`RNG stream`) | Suite de tirages propre à un système. Évite qu'une décision bouleverse le hasard des autres systèmes. |
| **Utilité** | Score qu'une personne ou une IA donne à chaque option pour choisir. Garde ses raisons principales. |
| **Mode observateur** | Simulation sans joueur. |
| **Simulation historique** | Simulation préalable, de durée configurable, qui crée le passé du monde avant le début de la partie. |
| **Modèle de résultat abstrait** | Calcul du classement d'un Grand Prix sans course visible : performance + pilote + fiabilité + aléa. |
| **Indice de performance** | Note globale de la voiture d'une écurie pour un type de circuit, en attendant le développement détaillé des monoplaces. |
| **Équilibrage** (`Balance`) | Réglage des coefficients. Tous sont rangés dans un seul dossier. |
| **Résultat cible** | Fourchette chiffrée qu'un indicateur doit respecter pour que le monde soit crédible (ex. : 4 à 8 champions sur 20 saisons). |
| **Test contrefactuel** | Deux copies d'une partie qui ne diffèrent que par une décision, simulées puis comparées. |
| **Choix cosmétique** | Décision dont l'effet mesuré ne dépasse pas le bruit naturel. À retravailler. |
| **Option dominante** | Option d'un dilemme qui gagne dans plus de 80 % des contextes. À rééquilibrer. |
| **Audit des attributs** | Vérification que chaque attribut est lu par au moins une formule et a un effet mesurable. |
| **Diagnostic** | Interface de consultation du monde (entités, relations, souvenirs, raisons des décisions), destinée à l'équipe de conception. |
| **Bac à sable** | Outil pour déclencher à la main une interaction (négociation, promesse…) et observer la réaction. |
| **Migration** | Conversion d'une ancienne sauvegarde au format actuel. |

## Données initiales

| Terme | Définition |
| --- | --- |
| **Jeu de données initial** | Ensemble des fichiers CSV qui décrivent le monde au départ de la partie (écuries, personnes, contrats, carrières, palmarès). Entièrement modifiable. |
| **Grille 2026** | Jeu de données initial inspiré de la grille réelle de F1 2026, avec des noms altérés (D-042). |
| **Nom altéré** | Nom réel modifié d'une seule lettre, en gardant si possible la prononciation (Ferrari → Ferrary). |
| **Histoire ancrée** | Préparation du passé où les faits viennent des données, et seule la couche humaine (souvenirs, relations) est simulée. Elle ne modifie pas la grille de départ. |
| **Simulation historique libre** | Préparation du passé où tout est simulé. Réservée aux mondes entièrement fictifs. |

## Saison et performance (phase 3)

| Terme | Définition |
| --- | --- |
| **Caractéristiques de la voiture** | Virages lents, virages rapides, vitesse de pointe, efficacité aérodynamique, motorisation (celle du motoriste), fiabilité, gestion des pneus (D-056). |
| **Profil de circuit** | Poids de chaque caractéristique de vitesse selon le type de circuit. |
| **Indice voiture (sur un circuit)** | Moyenne pondérée des caractéristiques selon le profil du circuit. |
| **Retard de la voiture** | Écart, en % du temps au tour, entre une voiture et la meilleure voiture du circuit. |
| **Victoire inattendue** | Victoire avec une voiture en retard d'au moins 0,4 % sur la meilleure. |
| **Tirage local** | Tirage au hasard déterminé seulement par la graine et une clé (système, date, entité) ; indépendant des autres tirages (D-057). |
| **Élagage des causes** | Au-delà de 10 saisons, les liens vers des causes mineures sont remplacés par un résumé (D-058). |
| **Capacité de développement** | Aptitude d'une écurie à améliorer sa voiture : personnel technique, installations, budget. |
| **Rendements décroissants** | Plus une caractéristique est proche du plafond technique, plus elle progresse lentement. |
| **Dynastie** | Série d'au moins 5 titres constructeurs consécutifs. |
| **Rival au championnat** (`duelChampionnat`) | Écurie classée juste devant la vôtre au championnat constructeurs (ou juste derrière quand vous êtes en tête), suivie à l'accueil avec l'écart de points (D-355). Rien à voir avec le « duel » en piste. |
| **Débrief** (`debriefCourse`) | Quelques phrases du directeur sportif après un Grand Prix, tirées des résultats enregistrés (D-356). Ne compare jamais au plan automatique. |
| **Bulletin de mi-saison** (`bulletinMiSaison`) | Carte de l'accueil après la course qui passe la moitié du calendrier : classement, progrès de la voiture face à la grille, résultats des pilotes (D-358). |
| **Attentes** (`attentesSaison`) | Les exigences de la saison réunies : conseil (seul à pouvoir renvoyer), propriétaire, président et clauses du sponsor titre, avec enjeu et raison (D-354). |
| **Rendement constaté** (`rendementConstate`) | Par pôle, gain estimé par vos ingénieurs à la fin de la conception, rapporté au gain annoncé à l'écran au lancement, sur vos dernières pièces (D-359). Ne révèle aucune efficacité réelle. |
| **Évolution ambitieuse** | *Retiré du jeu en 1.99.12 (D-335) ; gardé pour lire les anciens rapports.* Projet de conception deux fois plus long et cher, qui réussit (gros gain) ou déçoit (petit gain) selon la corrélation du responsable du pôle (D-261). Le gain d'une réussite dépend de l'âge du règlement : fort dans un règlement neuf, faible dans un règlement mûr (D-273). |
| **Espérance du pari** | *Retiré du jeu en 1.99.12 (D-335) ; gardé pour lire les anciens rapports.* Multiplicateur moyen d'une évolution ambitieuse : chance de réussite × gain d'une réussite + chance d'échec × gain d'une déception. Une ambitieuse prend le temps de deux évolutions normales : il faut une espérance au-dessus de 2 pour qu'elle rapporte plus qu'elles en moyenne, ce qui n'arrive que dans un règlement neuf (D-317). |
| **Verdict en piste** | *Retiré du jeu en 1.99.12 (D-335) ; gardé pour lire les anciens rapports.* Moment où l'on apprend si une évolution ambitieuse a réussi : aux essais libres du premier Grand Prix où le paquet roule (D-334). Avant, l'équipe ne connaît que l'espérance du pari. Un paquet raté est moins bon que la pièce d'avant, que l'équipe garde en réserve pour la remonter. |
| **Déficit de compréhension** | Points d'indice qu'une voiture neuve perd tant que l'équipe ne la comprend pas ; il fond à chaque Grand Prix (D-261). Plafonné, et estimé par l'ingénieur, en dixièmes au tour (D-273). |
| **Programme de compréhension** | Effort décidé par une écurie pour comprendre plus vite sa voiture neuve : le déficit fond deux fois plus vite, contre une part des heures de soufflerie et une dépense chaque semaine (D-273). |
| **Réserve pour les casses** | Part du budget de pièces de l'année que seul le remplacement d'une pièce cassée peut utiliser ; réglable, environ 1 M€ conseillé, perdue si elle n'est pas utilisée (D-274). |
| **Budget utile de l'année** | Budget de développement réellement utilisable, retenu au premier calcul de l'année (budget fixé, borné par la place sous le plafond). Il ne baisse ensuite que par une décision (coupe de trésorerie, budget réduit) ; le plafond reste respecté par le calcul exact de la place restante (D-277). |
| **Bilan du développement** | Partie du bilan de saison qui montre, pièce par pièce, les versions conçues, fabriquées, jamais fabriquées (coût de conception perdu) et le gain apporté, avec les casses de la saison (D-274). |

## Contrats et relations (phase 4)

| Terme | Définition |
| --- | --- |
| **Valeur de marché** | Salaire annuel qu'une personne peut espérer : niveau métier, âge et courbe du métier, potentiel restant, palmarès. |
| **Utilité d'une offre** | Score d'une offre pour la personne : ses valeurs, ses relations (seul canal des souvenirs), ses aspirations, les promesses (pondérées par leur crédibilité). |
| **Conviction forte** | Valeur ≥ 17 : pèse double dans les décisions (D-052). |
| **Ligne rouge** | Valeur ≥ 19 chez une personne qui se remet peu en question, attachée à une situation concrète (D-067). Refus ou acceptation absolus. |
| **Prime de continuité** | Valeur attribuée par une écurie au fait de garder quelqu'un qui connaît ses méthodes. |
| **Remplacement provisoire** | Recrutement dans le réservoir des personnes libres, en tours d'offres simultanées, en attendant le marché de la phase 7 (D-066). |
| **Saturation** | Un même geste répété à moins de 12 semaines d'intervalle compte beaucoup moins (D-070). |
| **Réconciliation** | Excuses, reconnaissance d'une erreur, discussion privée : réduisent les souvenirs négatifs, freinées par la rancune. |
| **Écurie pilotée** | Écurie dont le joueur prend les décisions de personnel dans le bac à sable. |
| **Score de réussite** | 40 % sport, 25 % personnel, 20 % finances, 15 % confiance et réputation (D-069). |
| **Effort technique** | Total des dépenses plafonnées prévues d'une écurie sur l'année (personnel, installations, opérations, développement), rapporté à une référence : il règle la vitesse de développement de la voiture (D-084). |
| **Restriction aérodynamique** | Efficacité du développement aéro selon le classement de l'an passé : 75 % pour le premier, 115 % pour le dernier. Réduite en cas de sanction pour dépassement du plafond. |
| **Dividendes** | Part de la trésorerie excédentaire retirée chaque année par le propriétaire (D-085). |
| **Étage** | Groupe de rangs au classement constructeurs (1–4, 5–8, 9 et plus) servant à mesurer la mobilité de la hiérarchie (D-088). |
| **Rang attendu** | Rang des moyens financiers d'une écurie parmi toutes ; le conseil compare les résultats à ce rang pour juger le team principal. |
| **Valeur commerciale** | Ce qu'un personnage rapporte commercialement (sponsors, marchés), distinct de ses compétences ; dynamique. Prévue en phase 7 (D-096). |
| **Pilote payant** | Pilote dont l'accès au baquet est en partie financé par ses sponsors ou ses soutiens (D-097). |
| **Profil de carrière** | Paramètres cachés propres à une personne (archétype, âges de progression, d'apogée et de déclin) qui façonnent sa courbe de carrière (phase 6a, à valider). |
| **Potentiel estimé** | Fourchette que se fait une écurie du potentiel caché d'une personne, plus ou moins juste selon le temps d'observation et son département recrutement (phase 6a, à valider). |
| **Affinité (circuit)** | Préférence individuelle d'un pilote pour un circuit (appréciée, neutre, redoutée), évolutive ; modifie sa performance effective (D-103, phase 13). |
| **Forme du jour** | Écart ponctuel, cohérent sur un week-end, entre la performance d'un pilote et son niveau habituel (D-103, phase 13). |
| **Forme à moyen terme** | Série de réussite ou de méforme sur plusieurs semaines, lue dans l'état émotionnel (confiance, motivation) (D-103, phase 13). |
| **Budget de variance** | Répartition de l'écart total entre performance attendue et réelle entre des sources explicables (affinité, forme, stratégie, incidents) et un aléa résiduel (D-103). |
| **Veille technologique** | Observation légale des voitures et des performances adverses pour en comprendre les concepts, jamais pour en obtenir les plans (D-109). |
| **Délégation** | Confier un domaine (recherche, fabrication, stocks, recrutement…) au personnel ; la qualité dépend de ses compétences (D-109). |
| **Frontière de compromis** | Ensemble des combinaisons techniques possibles pour une écurie sous un règlement donné ; le concept est le point choisi sur cette frontière, le développement la repousse (D-114, proposition pour la phase 12). |
| **Air perturbé / aspiration** | En virage, perte d'appui derrière une autre voiture (air perturbé) ; en ligne droite, réduction de traînée en la suivant (aspiration). Deux phénomènes distincts (D-114). |
| **Fenêtre d'exploitation** | Plage de conditions (températures, piste, réglages, carburant, pilote) dans laquelle une voiture donne son maximum (D-114). |

| **Fenêtre de transferts** | Période (semaines 26 à 48) pendant laquelle les écuries font des offres aux pilotes pour les saisons suivantes ; les contrats signés prennent effet en semaine 50 (phase 7a, D-116). |
| **Offre (marché)** | Proposition d'une écurie à une personne : salaire, durée, première saison, statut de n°1, indemnité à verser à l'employeur actuel. En direct, la négociation dure tant que l'agent a de la patience ; quand une autre écurie négocie aussi, la réponse vient la semaine suivante, en trois tours au plus (phase 7a, D-331). |
| **Négociation en direct** | L'agent répond dans la commande d'offre elle-même : accord (contrat signé), demande chiffrée, « pas une question d'argent », ou rupture. Seulement si aucune autre écurie n'a d'offre en cours auprès de la personne et que son employeur n'a plus à donner son accord (D-331). |
| **Salaire minimal (d'une personne)** | Salaire le plus bas qu'une personne accepte pour une offre donnée, à conditions égales. Calculé par l'agent ; jamais affiché au joueur, qui ne voit que la demande (D-331). |
| **Demande de l'agent** | Somme que l'agent réclame quand une offre est sous le salaire minimal : le minimum majoré selon l'audace de la personne et le talent de négociation de l'agent. La payer suffit toujours (D-331). |
| **Patience de l'agent** | Nombre d'offres ratées que l'agent tolère dans une négociation en direct (2 à 5) ; une offre insultante en coûte deux. À zéro, il rompt : plus d'offre de l'écurie à cette personne de la saison (D-331). |
| **Pré-accord** | Contrat signé pendant la fenêtre qui ne commence qu'une saison plus tard (ou deux) ; la personne reste chez son employeur jusque-là (phase 7a, D-117). |
| **Contrat signé** | Statut d'un contrat conclu mais pas encore commencé (« signe ») ; il devient actif en semaine 50 de l'année qui précède son début (phase 7a). |
| **Débauchage** | Recrutement d'une personne encore sous contrat (ou affiliée à une académie) à la date de début du nouveau contrat, contre une indemnité versée à son employeur (phase 7a). |
| **Clause de rachat** | Montant inscrit au contrat qui permettait à une autre écurie de libérer la personne sans l'accord de son employeur (phase 7a). **Supprimée pour les contrats d'emploi (D-216)** ; ne subsiste que pour l'affiliation d'académie. |
| **Star** | Un des 5 meilleurs pilotes en activité (niveau). Il refuse de négocier avec une écurie trop mal classée (D-219). |
| **Clause de sortie (sur résultats)** | Clause d'un contrat de pilote : sans le nombre de podiums promis (1 la 1re saison, ou 2 en 2 saisons), il peut partir librement entre la fin de la saison et le premier Grand Prix suivant (D-219). |
| **Offre de rachat** | Offre d'une écurie pour une personne encore sous contrat ailleurs : l'indemnité exigée est proposée à l'employeur, qui l'accepte ou la refuse avant que la personne réponde (D-216). |
| **Pilier** | Pour la règle de l'IA face à une offre de rachat : le meilleur pilote de l'écurie (ou presque aussi bon), ou un membre du personnel de niveau 15 ou plus. L'IA ne le cède pas, sauf crise financière (D-216). |
| **Boîte de réception du marché** | Liste des faits du marché qui concernent l'écurie du joueur (offres acceptées, refusées, expirées, approches de ses gens, rachats, contrats signés qui tombent) ; un nouveau message arrête « Continuer » (D-216). |
| **Indemnité de transfert** | Somme versée à l'employeur actuel lors d'un débauchage : l'indemnité exigée par l'écurie, versée à la signature si l'employeur a accepté l'offre de rachat (phase 7a, D-216). |
| **Contre-attaque** | Réaction d'un employeur à une offre extérieure faite à son pilote : il le prolonge et l'augmente pour le garder (phase 7a). |
| **Lassitude** | Envie d'un nouveau défi d'une personne installée depuis longtemps (et titrée) au même endroit ; calculée, modérée, jamais un départ automatique (D-117 ; pilotes en 7a, personnel en 7b). |
| **Réputation de prédatrice** | Réputation d'une écurie qui débauche souvent : un coût (méfiance, indemnités plus chères), jamais une interdiction ; elle s'efface avec le temps (D-117). |
| **Non-concurrence** | Période (6 mois) pendant laquelle une personne débauchée travaille à efficacité réduite (50 %) dans sa nouvelle écurie, sans pouvoir utiliser ce qu'elle savait de l'ancienne (D-117, D-127). |
| **Remplacement (marché)** | Recrutement d'un responsable nettement meilleur que celui en place, qui est alors libéré avec indemnité (phase 7b). |
| **Départ en groupe** | Une partie du niveau d'un département suit un responsable technique influent débauché (D-077, phase 7b). |
| **Candidature spontanée** | Proposition de services d'une personne ambitieuse et lassée à une autre écurie, pour un poste égal ou supérieur (D-117, phase 7b). |
| **Popularité** | Notoriété d'un pilote (0 à 100), nationale et internationale ; base de sa valeur commerciale (phase 7c). |
| **Valeur commerciale** | Ce qu'un pilote peut rapporter en sponsoring par an : popularité, taille du marché de sa nationalité, rareté de sa nationalité sur la grille (phase 7c). |
| **Sponsor personnel** | Sponsor lié à un pilote : il l'accompagne dans son écurie (dans un emplacement existant) ou le paie lui-même (phase 7c). |
| **Pilote payant** | Pilote dont l'apport commercial (sponsors, famille) compte dans son recrutement ; le marché le régule, aucune règle (D-099, phase 7c). |
| **Agent** | Représentant d'un pilote ou d'un cadre : négocie, prend une commission négociée, pousse parfois au transfert, démarche les écuries (phase 7c). |
| **Équipe des stands** | Mécaniciens d'une écurie gérés collectivement (rapidité, précision, cohésion, fatigue), avec un chef d'équipe individualisé sous le directeur sportif (D-129 ; humain en phase 8, arrêts simulés en phase 13). |
| **Cohésion (équipe des stands)** | Synchronisation collective : elle libère la part du potentiel de rapidité réellement exprimée, sans jamais le dépasser (D-129). |
| **Engagement conditionnel** | Promesse d'un partenaire réel (entreprise familiale ou nationale) de financer un jeune pilote s'il accède à la F1 ; le sponsor est réservé jusque-là (D-131). |
| **Remplacement de sponsor** | Un sponsor qui suit un pilote prend la place d'un sponsor moins généreux de l'écurie, contre une indemnité de rupture ; seulement si le gain net est positif (D-131). |
| **Grande réforme** | Nouveau règlement technique proposé par la fédération (aérodynamique, motorisation et énergie, châssis et mécanique, refonte majeure), voté par les écuries et appliqué environ deux saisons complètes après le vote (D-128, phase 8a). |
| **Prolongation** | Option du vote d'une grande réforme : le règlement en vigueur est prolongé d'une ou deux saisons (phase 8a). |
| **Évolution mineure** | Petite modification annuelle du règlement, sur 1 ou 2 domaines, décidée par la fédération seule (D-132, phase 8a). |
| **Intensité (d'un changement)** | Part d'un domaine technique qui change avec un règlement, de 0 (inchangé) à 1 (entièrement nouveau) ; elle fixe la part du savoir qui devient obsolète et l'ampleur de la reconception (phase 8a). |
| **Domaine technique** | L'un des 12 champs de connaissance des voitures (aérodynamique avant, fond plat, énergie, interface pneus…), avec ses voisins ; identifiants stables repris par la phase 12 (D-132). |
| **Savoir** | Connaissance accumulée par une écurie dans un domaine technique : une part **fondamentale** (toujours utile) et une part **propre à un règlement** (en partie obsolète quand il change) (D-128, phase 8b). |
| **Programme de recherche** | Effort de recherche d'une écurie : un domaine, un horizon et une part des moyens de développement ; deux au plus, suspendables sans perte (D-128, phase 8b). |
| **Horizon (de recherche)** | Ce que vise un programme : la voiture actuelle, la saison suivante, ou un règlement futur (annoncé ou seulement proposé) (D-128, phase 8b). |
| **Remise en route** | Semaines à efficacité réduite après la réorientation d'un programme vers un autre domaine ; coût en temps seulement (D-132). |
| **Reconception** | Adaptation des voitures à l'entrée d'un règlement ou d'une évolution mineure : chaque caractéristique se rapproche de la moyenne du plateau selon l'intensité, puis s'en écarte selon le savoir, la compétence et l'exécution ; provisoire jusqu'à la phase 12 (phase 8). |
| **Découverte** | Avancée rare et expliquée d'une écurie pour un règlement futur (savoir fondamental et vision technique de son DT), copiée peu à peu par les autres après l'entrée en vigueur ; sans quota (D-128). |
| **Délégation de la recherche** | Le joueur confie ses programmes de recherche à son directeur technique, qui décide avec les règles de l'IA (D-132). |
| **Fait suivi** | Événement privé qui intéresse les autres (promesse rompue, tension financière, débauchage…) et dont le moteur tient la liste de ceux qui le connaissent, bornée (phase 8c). |
| **Fuite** | Transmission d'un fait privé par une personne qui le connaît à l'une de ses relations, parfois dans une autre écurie ; freinée par la discrétion (phase 8c). |
| **Rumeur** | Version déformée (exagérée) d'un fait, reçue lors d'une fuite ; elle pèse plus qu'un fait exact, selon la croyance de celui qui l'entend (phase 8c). |
| **Croyance** | Crédit qu'une personne accorde à ce qu'on lui rapporte, selon sa confiance envers la source (phase 8c). |
| **Révélation** | Passage d'un fait privé au public, par la presse ou parce que trop de monde est au courant (phase 8c). |
| **Réputation perçue** | Réputation d'un acteur aux yeux d'un observateur : faits publics, plus les faits privés qu'il connaît, pondérés par ce qu'il en croit (phase 8c). |
| **Avant-projet** | Réforme préparée par la fédération avant sa publication ; seules les écuries qui en ont vent le connaissent, et approximativement (phase 8c). |
| **Chef d'équipe des stands** | Seul mécanicien individualisé de l'équipe des stands, sous l'autorité du directeur sportif ; son encadrement fixe le plafond de cohésion et l'efficacité de l'entraînement (D-129, phase 8d). |
| **Plan d'entraînement (stands)** | Orientation (rapidité, précision, coordination, récupération) et intensité (légère, normale, intensive) de l'entraînement de l'équipe des stands, modifiable à tout moment (D-132, phase 8d). |
| **Charge du circuit** (`chargeCircuit`) | Part du circuit dans l'usure des pneus : dégradation du circuit et chaleur du mois du Grand Prix ; 1 pour un circuit moyen. L'effet des consignes de pneus d'avant-course en dépend (D-360). |
| **Fatigue (stands)** | Charge accumulée par l'équipe des stands (entraînement, Grands Prix, enchaînements), réduite par la récupération ; elle freine les progrès et, en phase 13, augmentera les erreurs (phase 8d). |
| **Encadrement (stands)** | Qualité de la direction de l'équipe des stands : chef d'équipe, directeur sportif et leur relation ; il fixe le plafond de cohésion (phase 8d). |
| **Envie de partir** | Désir d'une personne de quitter son poste, calculé à partir de sa motivation, de sa méfiance envers le team principal, de sa rancœur envers l'écurie et de sa lassitude (phase 8d). |
| **Demande de départ** | Demande d'une personne de quitter son poste à l'amiable, contre une partie de son indemnité ; l'employeur accepte ou refuse (phase 8d). |
| **Rupture négociée** | Fin de contrat d'un commun accord, avec une indemnité convenue, proposée par l'employeur ou demandée par la personne (D-077, phase 8d). |
| **Démission** | Départ unilatéral d'une personne, sans indemnité, suivi d'une période de non-concurrence (phase 8d). |
| **Groupe social** | Ensemble de personnes liées par l'affinité ou le respect et une expérience commune, détecté chaque saison autour d'un leader, jamais créé à la main (memoire.md §4, phase 8d). |
| **Lien social** | Relation de la mémoire v1, plus une affinité née de valeurs proches et un respect né de la compétence, en proportion de la familiarité ; lu seulement par les groupes (D-137). |
| **Leader (groupe)** | Membre d'un groupe social qui reçoit le plus de respect ; quand il change d'écurie, certains membres veulent le suivre (phase 8d). |
| **Président de la fédération** | Personnalité élue tous les 4 ans par les écuries ; son orientation préférée, sa rigueur budgétaire et sa sensibilité au lobbying pèsent sur les propositions (D-132, phase 8d). |
| **Lobbying** | Argent dépensé par une écurie pour que la fédération retienne une orientation parmi ses propositions de réforme ; il ne touche jamais au décompte des voix (phase 8d). |
| **Alliance** | Rapprochement d'écuries (même motoriste, écuries partenaires, dirigeants qui s'entendent) ; dans les votes, chacune tient compte de l'intérêt de ses alliées (phase 8d). |
| **Usure du succès** | Lassitude d'une personne qui gagne depuis longtemps avec la même écurie, à partir d'un seuil personnel de 3 à 5 titres (jamais chez les très loyaux) ; elle annonce son besoin d'un nouveau défi, sa motivation baisse, puis elle cherche à partir. Équilibrage volontaire (D-140). |
| **Histoire réelle** | Rivalité ou histoire publiquement connue entre personnages inspirés de personnes réelles, saisie dans `histoires.csv` ; elle laisse des souvenirs au départ de 2027 (D-143). |
| **Ère** | Série d'au moins trois titres constructeurs consécutifs d'une écurie, inscrite dans la Chronique (phase 9). |
| **Date d'arrivée** | Année où un dirigeant a rejoint son écurie, saisie dans `carrieres.csv` ; elle fixe son ancienneté au départ (D-143). |
| **Manager (du joueur)** | Personne incarnée par le joueur : team principal de son écurie, aux traits et valeurs neutres, jamais décidée par l'IA (ni marché, ni retraite) ; le conseil la juge comme les autres (phase 10, D-147). |
| **Délégation** | Domaine de décision (pilotes, personnel, recherche, stands, académie, politique, communication, commercial) que le joueur confie à son équipe : elle décide avec exactement les règles de l'IA (phase 10). |
| **Décision en attente** | Ce qui attend une réponse du joueur (contre-proposition, demande d'augmentation ou de départ, fin de contrat, place à pourvoir, vote), avec son échéance et la conséquence d'une absence de réponse (phase 10). |
| **Filet de sécurité** | Recrutement d'office d'un remplaçant pour un poste encore vacant, la même règle pour toutes les écuries : une écurie n'est jamais sans directeur ni sans pilote (phase 10). |
| **Média** | Journal fictif (`data/commun/medias.csv`) avec une ligne éditoriale (quotidien de référence, tabloïd, revue technique, presse nationale) et une fiabilité ; il ne publie que des faits du moteur (phase 11). |
| **Article** | Ce qu'un média publie à partir d'un fait du moteur (jamais inventé) ; volume borné (phase 11). |
| **Rumeur de presse** | Article présenté comme une rumeur : un fait qui circule déjà dans le paddock (exagéré), ou une rumeur de transfert, vraie ou fausse ; le moteur sait laquelle, le joueur non (phase 11). |
| **Image publique** | Manière dont une personne ou une écurie est perçue, de −100 à 100, distincte de la popularité ; lue par la valeur commerciale, les sponsors, le conseil et les candidats (phase 11, D-149). |
| **Exposition médiatique** | Présence récente dans les articles (0 à 100), qui s'efface ; elle nourrit la popularité (phase 11). |
| **Scandale** | Fait privé grave, strictement professionnel et issu de la simulation, révélé par la presse : image en baisse, sponsors sensibles déçus (phase 11). |
| **Conférence de presse** | Question d'un journaliste à un team principal, avec quelques réponses possibles (commande `media.declaration`, commune au joueur et à l'IA) ; délégable au service de communication (phase 11). |
| **Objectif annoncé** | « Viser le titre » déclaré en conférence de presse : le conseil juge la saison sur cet objectif (phase 11). |
| **Record** | Meilleure performance (titres depuis 2010, victoires et podiums depuis 2027) ; quand il change de détenteur, c'est un fait et un article (phase 11). |
| **Rang attendu public** | Ce que le paddock attend d'une écurie : moyenne pondérée de ses deux derniers classements constructeurs (au départ, le rang de sa voiture). Les sponsors chiffrent leurs offres et repèrent les exploits avec lui (phase 11c, D-155). |
| **Variante de contrat** | Forme d'un contrat de sponsor titre ou principal : prudente (fixe et une prime de classement, le contrat d'avant la refonte), équilibrée ou audacieuse (une part du fixe remplacée par des primes). Même valeur attendue pour le sponsor, à sa marge de risque près (phase 11c). |
| **Clause (de sponsoring)** | Condition annuelle d'une prime : rang constructeurs, places gagnées, au moins un podium, une victoire, un nombre d'arrivées dans les points. Sa prime est fixée à la signature (phase 11c). |
| **Objectif de course** | Défi que le sponsor titre propose avant chaque Grand Prix (prudent, intermédiaire, audacieux, ou aucun), payé sur son enveloppe de course ; jugé sur le meilleur pilote de l'écurie (phase 11c). |
| **Opération exceptionnelle** | Opération publicitaire qu'un sponsor principal propose après un exploit inattendu d'une petite écurie (tenues, visibilité sur la voiture, interview, campagne) ; le pilote demandé est connu avant d'accepter (phase 11c). |
| **Sollicitation** | Charge qu'une opération publicitaire fait peser sur un pilote (légère, moyenne, lourde) ; fait daté que la jauge d'énergie de la phase 13 lira. Aucun effet sportif avant (phase 11c). |
| **Courbure effective** | Courbure du tracé lissée sur une durée de trajet (0,25 s) à la vitesse calculée de la voiture : une voiture rapide traverse un pic de courbure court sans ralentir. C'est elle que lit le profil de vitesse. |
| **Banc de spécialisation** | Mesure qui compare des voitures améliorées chacune sur une seule caractéristique, dosées pour gagner le même temps moyen sur le calendrier (`tools/banc-specialisation.mts`). |
| **Caractéristique future** | Caractéristique de la voiture déclarée dans le registre mais sans effet physique (refroidissement, gestion des pneus) : non testée, aucun effet inventé. |
| **Vivier (de circuits)** | Les 30 circuits que le jeu connaît. Chaque saison, 20 y sont choisis : les 10 permanents et 10 en rotation. |
| **Circuit permanent** | Circuit du vivier présent à chaque saison (10 au départ). |
| **Rotation (des circuits)** | Partage des places restantes du calendrier : contrats en cours, puis circuits absents depuis le plus longtemps, sans tirage. |
| **Perte nette au stand** | Temps perdu par un arrêt par rapport à un tour sans arrêt : temps de passage dans la voie moins le temps de la même distance en piste. À ne pas confondre avec le temps de passage. |
| **Retraite annoncée** | Décision d'un pilote, rendue publique en semaine 24 (avant le marché), d'arrêter à la fin de la saison : il ne signe plus rien et son contrat prend fin avec la saison (D-167). |
| **Retraite surprise** | Retraite décidée en fin de saison par un pilote qui avait une suite (contrat en cours ou signé) sans l'avoir annoncée ; rare (D-167). |
| **Demande bloquante** | Demande d'une personne d'un domaine non délégué (augmentation, départ, contre-proposition) qui arrête l'avance du temps tant que le joueur n'a pas répondu ou choisi « ne pas répondre » (D-168). |
| **Argent réellement payé** | Dépenses plafonnées débitées à la dernière écriture comptable, ramenées à l'année ; c'est ce que lit la progression des voitures (D-166). |
| **Pièce** | Élément de la voiture conçu par l'écurie (châssis, aileron avant, aileron arrière, pontons, fond plat, suspensions), en versions successives ; il modifie des paramètres physiques (appui, traînée, masse, adhérences, refroidissement), jamais une note (phase 12a, D-170). |
| **Efficacité (d'une pièce)** | Qualité d'exécution d'une pièce, en points : chaque point au-dessus de la référence améliore ses paramètres sans compromis. Elle tend vers la frontière sans la dépasser par le développement ordinaire ni par l'intersaison ; un projet très réussi (évolution ambitieuse réussie, rattrapage d'ère, bonus de soufflerie ou d'événement) peut la dépasser, et la pièce garde cette avance jusqu'à la réforme suivante (D-327). |
| **Concept (d'une pièce)** | Point choisi entre deux orientations opposées (de −1 à +1, par exemple faible traînée ou fort appui) : un compromis qui gagne sur certains circuits et perd sur d'autres. Changer de concept fait perdre de l'efficacité. |
| **Frontière** | Efficacité que le développement d'une écurie vise sur une pièce sous le règlement en vigueur : elle dépend du savoir (rendement décroissant) et de l'architecture choisie ; la borne du règlement n'est jamais atteinte (D-114, D-170). Ce n'est pas une borne stricte de l'efficacité : voir « Efficacité (d'une pièce) » (D-327). |
| **Architecture (pari de concept)** | Famille de conception choisie pour un nouveau règlement ; le règlement en cache une meilleure que les autres, que la recherche aide à deviner (D-170 Q7). |
| **Sensibilités (d'un circuit)** | Effet sur le temps au tour d'un petit changement de chaque paramètre physique de la voiture, calculé par le profil de vitesse sur le tracé réel (phase 12a). |
| **Projet de conception** | Travail d'un pôle technique pour créer une nouvelle version de pièce : durée et coût de F1 Manager 2024, puis fabrication et installation si le responsable l'estime meilleure. |
| **Prévisions (financières)** | Projection, par le moteur et sans rien modifier, des comptes d'une écurie jusqu'à la fin de l'année au niveau actuel des recettes et des dépenses (trésorerie, plafond, développement, dividendes, saison suivante), hors imprévus (D-180). |
| **Dépense non dépensable** | Part du budget de développement qu'une écurie ne pourra pas payer d'ici la fin de l'année au rythme actuel de ses projets (faute d'équipes ou de projets utiles). |
| **Projet prioritaire** | Projet de conception qui reçoit deux parts des ingénieurs de son pôle (les autres une), donc avance plus vite (D-182). |
| **Essais renforcés** | Option d'un projet de conception : coût de conception majoré, résultat plus sûr (aléa d'exécution et erreur d'estimation réduits) (D-182). |
| **Argent libre** | Pour l'IA, l'argent qu'elle peut engager sans risque : le plus petit de la marge prévue sous le plafond et de la trésorerie qui partirait sinon en dividendes (D-182). |
| **Mode de départ** | Situation de départ proposée au joueur en V1 (fond de grille, milieu de grille), qui impose l'écurie dont il prend la tête ; donnée de `departs.csv` (D-185). |
| **Réduction (d'une installation)** | Retrait d'un niveau d'une installation, sans frais, pour économiser son entretien sous le plafond ; une fois par saison et par installation (D-186). |
| **Écurie dominante (de l'ère)** | Écurie qui a au moins 3 titres constructeurs depuis le début du règlement en vigueur, ou les 2 derniers titres ; visée par l'anti-domination aux réformes (D-190). |
| **Entretien hors plafond** | Depuis D-191, l'entretien des installations se paie avec l'argent de l'écurie, en dehors du plafond budgétaire. |
| **Qualifications (Q1, Q2, Q3)** | Séances qui fixent la grille de départ : toutes les voitures en Q1, les moins rapides éliminées en Q1 puis en Q2, les 10 meilleures se disputent la pole en Q3 (phase 13b). |
| **Facilité de dépassement** | Multiplicateur de la probabilité de dépassement propre au circuit, tiré de sa difficulté de dépassement (1 facile → 5 très difficile) ; Monaco très faible, Monza forte (phase 13b). |
| **Forme du week-end** | Part aléatoire du rythme d'un pilote sur un Grand Prix (réglages, sensations), commune aux qualifications et à la course. |
| **Essais libres (EL1, EL2, EL3)** | Les trois séances avant les qualifications ; chaque pilote titulaire y suit un programme par séance (phase 13b+). |
| **Programme d'essais** | Travail d'une séance d'essais libres : réglages, longs relais, simulation de qualification, apprentissage du circuit, essai d'une pièce, jeune pilote (phase 13b+). |
| **Perte de réglage** | Rythme perdu (% du tour) sur tout le week-end parce que le réglage n'a pas été bien trouvé ; réduite par les séances de réglages et le retour technique du pilote (phase 13b+). |
| **Neutralisation** | Moment où la course est ralentie pour tous : voiture de sécurité (peloton regroupé), VSC (voiture de sécurité virtuelle, écarts conservés) ou drapeau rouge (course arrêtée, pneus neufs pour tous) (phase 13c). |
| **Petite erreur** | Faute légère d'un pilote pendant un tour (sortie large, blocage de roue), qui coûte 1 à 3 s sans abandon ; dépend de la régularité, de la fatigue et de la pression (phase 13c). |
| **Changement de météo** | Tour où la piste passe de sèche à mouillée ou l'inverse pendant la course ; chaque voiture rentre changer de pneus après un délai qui dépend de l'intelligence de course (phase 13c). |
| **Fatigue physique (en course)** | Perte de rythme en seconde moitié de course, selon l'exigence physique du circuit et la condition du pilote (phase 13c). |
| **Stratège** | Le directeur sportif dans son rôle de course : il peut avancer l'arrêt d'un pilote pendant la course, selon un style et sa compétence stratégie (phase 13d). |
| **Undercut** | S'arrêter avant la voiture qu'on suit pour la passer grâce aux pneus neufs pendant qu'elle reste dehors (phase 13d). |
| **Couverture** | S'arrêter juste après la voiture qui suivait, pour garder la place face à son undercut (phase 13d). |
| **Style de stratégie** | Prudent (couvre), équilibré (couvre et tente l'undercut), offensif (tente l'undercut, s'arrête plus tôt sous neutralisation) ; choisi par le joueur, ou selon la propension au risque du directeur sportif (phase 13d). |
| **Course en direct** | Le Grand Prix regardé tour par tour par le joueur ; ce qu'il voit est la vraie course, ses ordres comptent pour le résultat (phase 13e). |
| **Ordre en course** | Consigne ou arrêt demandé par le joueur pendant la course en direct, appliqué au tour suivant (phase 13e). |
| **Mode de course** | Implication du joueur dans la course regardée : automatique (le stratège gère), assisté (il réagit seul à la météo et propose ses décisions), manuel (rien d'automatique) (D-203). |
| **Proposition du stratège** | Décision suggérée au joueur pendant la course (undercut, couverture, arrêt sous neutralisation, pneus, overcut), avec l'estimation du stratège ; au plus 4 par course en mode assisté (D-203). |
| **Projection (du stratège)** | Course imaginée par le stratège à partir de ce que l'équipe sait, sans connaître l'avenir, pour estimer ce qu'une décision rapporterait ; son erreur dépend de sa compétence (D-203). |
| **Bilan d'une décision** | Ce qu'un ordre a rapporté ou coûté, calculé en rejouant la même course sans lui (mêmes tirages) ; seulement après coup (D-203). |
| **Livrée** | Couleurs et motif de la voiture d'une écurie (principale, secondaire, ailerons, motif, numéros, casque) ; donnée d'affichage, lue par aucune formule (D-214). |
| **Train de pneus** | Jeu de quatre pneus d'un composé, compté pour le week-end (D-213) : dotation par pilote, usé par les essais libres, les sorties de qualification et les relais de course ; un train usé garde son usure (tours-équivalents). |
| **Envol** | Temps gagné ou perdu au départ selon le pneu monté (le tendre accroche mieux, le dur moins bien), en plus de la place sur la grille et de la compétence « départs ». Connu du stratège, qui compte aussi les places ainsi perdues (D-285). |
| **Coût de position en piste** | Ce que le stratège ajoute au temps pur d'une stratégie : places perdues dans le trafic à chaque arrêt, premier relais court, places perdues ou gagnées à l'envol, d'autant plus chères qu'on double mal sur le circuit (D-283 à D-285). Compté dans les écarts affichés au joueur depuis la 1.88 (D-319). |
| **Coup précoce** | Offre lancée par une écurie de l'IA hors du pic du mercato (avant la semaine 26), rare, pour un pilote d'exception et pour la saison suivante (D-287). |
| **Philosophie de stratégie** | Préférence d'une écurie pour des stratégies offensives (plus d'arrêts, tendres au départ) ou prudentes (D-213) : base stable, dérive d'une saison à l'autre, objectif au championnat, style du stratège. |
| **Vie réelle d'un train** | Nombre de tours avant la falaise propre à un train de pneus, inconnu de l'équipe (vie nominale ± 10 %), raccourci par l'air perturbé, l'attaque et la chaleur (D-203). |
| **Humidité de la piste** | État de la piste de 0 (sèche) à 1 (détrempée), qui monte sous une averse et baisse ensuite ; elle décide du meilleur pneu (D-203). |
| **Intermédiaires** | Pneus pour piste humide, entre les pneus secs et les pneus pluie (D-203). |
| **Radar** | Prévision de l'humidité sur quelques tours, d'autant moins fiable que l'horizon est lointain et le stratège moins bon (D-203). |
| **Briefing du stratège** | Analyse d'avant-course : stratégies envisagées, fiabilité de l'estimation de l'usure, difficulté de dépasser, risque de pluie, adversaires à surveiller (D-203). |
| **Duel** | En course, une voiture restée au moins 2 tours de suite à moins de 1 s de celle de devant : depuis D-278, chaque tour de duel est un face-à-face : un plan d'attaque contre une réponse en défense, choisis sans voir le choix de l'autre (avant : bonus d'attaque forte, de batterie et de défense, D-252). Une voiture nettement plus rapide passe sans duel. À ne pas confondre avec le « duel des coéquipiers » du bilan de saison (comparaison des résultats). |
| **Plan de duel** | Choix de l'attaquant à chaque tour de duel : attaque au freinage, croisement, pression ou tout donner (batterie). Fixé par le joueur (consigne `planDuel`) ou choisi par le pilote et le muret (D-278). |
| **Réponse en duel** | Choix du défenseur à chaque tour de duel : couvrir l'intérieur, défendre en sortie, garder son rythme ou batterie en défense (consigne `reponseDuel`, D-278). |
| **Panneau de duel** | Dans la course en direct, encadré de la carte d'un de nos pilotes en duel : il montre l'adversaire, la pression et le dernier choix de l'adversaire, et permet de choisir le plan (ou la réponse) à partir du tour suivant (ordre `duelTour`). Depuis D-323, le choix est **gardé** pour la suite du même duel (même adversaire, duel ininterrompu) jusqu'à un autre choix ou « Pilote », et le panneau prévient quand il ne contre plus le dernier coup de l'adversaire. Sans choix, le pilote décide ; la course ne se met pas en pause (D-280). |
| **Aller-retour** | Dépassement repris par la voiture dépassée dans les 2 tours qui suivent (`DUEL2.toursReprise`). Mesure de la qualité des dépassements (D-279), lue par aucune formule du jeu. |
| **Habitude (duel)** | Un pilote qui décide seul en duel rejoue son dernier choix (plan ou réponse) avec la probabilité `DUEL2.habitude` ; c'est ce qui rend la lecture de l'adversaire utile, pour le joueur comme pour le muret de l'IA (D-281). |
| **Pression (duel)** | Crans accumulés (3 au plus) par un attaquant qui colle sans attaquer : chaque cran rend une faute du défenseur plus probable (selon son sang-froid) et aide la prochaine attaque ; retombe à zéro après une attaque (D-278). |
| **Réforme moteur** | Réforme du règlement d'orientation « motorisation » ou « refonte » : à son entrée en vigueur, les niveaux des motoristes sont rebattus (base commune, préparation, pari technique) (D-253). |
| **Usine (d'un motoriste)** | Écurie qui fabrique son moteur (Mercédès, Ferrary, Red Bull, Audy au départ) ; elle décide de la préparation du moteur d'une réforme et la paie ; les autres écuries sont clientes (D-253). Pour le joueur sans décision, le choix de son directeur technique s'applique 8 semaines après l'annonce (D-344). |
| **Profil moteur / point fort** | Répartition du niveau d'un moteur sur 4 axes (puissance, reprise, énergie, sobriété), de somme nulle ; le point fort est l'axe le plus haut ; fixé pour toute une génération de moteurs (D-256). |
| **Génération de moteurs** | Période entre deux nouveaux règlements moteur (5 à 8 ans, la première en 2031) : rumeur, annonce, préparation, puis nouveaux moteurs (D-254, D-255). |
| **Tuyau** | Signalement gratuit, par un recruteur, d'une personne meilleure que sa réputation ; son nombre et sa profondeur dépendent du réseau du recruteur (D-257). |
| **Changement d’architecture** | Chantier par lequel une écurie abandonne, en cours d'ère, la famille d'architecture choisie à la réforme pour copier celle d'une autre écurie (D-258). |
| **Pneu inadapté** | Pneu monté qui ne convient pas à l'humidité de la piste : slicks au-dessus de 0,15 d'humidité, intermédiaires au-dessus de 0,65 (piste détrempée). Les pneus pluie ne sont jamais « inadaptés » au sens du risque (sur le sec, ils s'usent vite) (D-265). |
| **Sortie de piste (pneus)** | Sortie due à un pneu inadapté, tirée à chaque tour selon l'écart d'humidité, la compétence pluie du pilote et la consigne de conduite ; 3 sur 4 se rattrapent (6 à 15 s perdues), 1 sur 4 finit en accident et abandon (D-265). Distincte de la « petite erreur » (sortie large, blocage de roue), qui touche tous les pneus. |
| **Mode dépassement** | Supplément d'énergie automatique, comme le DRS : une voiture à moins d'une seconde de celle de devant au passage de la ligne l'a pour le tour suivant ; +15 points de chance de dépasser, pour une unité de batterie par tentative ; batterie trop basse : moitié moins. Remplace l'ancien bonus d'aspiration (D-267, D-268). |
| **Train (de DRS)** | File de voitures à moins d'une seconde les unes des autres : la voiture attaquée a elle aussi le mode dépassement, qui annule celui de l'attaquant ; personne ne double tant que la tête de file ne s'échappe pas (D-267, D-268). |
| **Dépense (batterie)** | Consigne de batterie « déploiement » vue par le joueur : environ 0,45 s gagnée par tour pendant environ 3 tours d'une réserve pleine, sans recharge. L'énergie vidée crée une dette d'énergie (D-267, D-268). |
| **Récupération légère** | Consigne de batterie « conservatrice » vue par le joueur : +0,25 % du tour, recharge deux fois plus rapide (D-267). |
| **Dette d'énergie** | Énergie vidée par la Dépense et pas encore reprise ; la reprendre coûte 0,35 % du tour par unité rechargée, quel que soit le mode. Un cycle « vider puis remplir » reste ainsi à peu près neutre : l'intérêt est de choisir où placer les tours rapides (D-268). |
| **Rentabilité d'un changement météo** | Calcul du muret avant de changer de pneus pour la météo : gain attendu sur les tours lus au radar, puis supposés durer (6 tours de plus), comparé à la perte d'un arrêt (D-269). |
| **Ingénieur de piste** | Membre de l'écurie (deux par écurie) qui suit un pilote titulaire tout le week-end : sa note de réglages réduit l'erreur de réglage aux essais libres, son analyse l'erreur d'estimation de l'usure (D-302). En course, son sang-froid calme le pilote sous pression et sa communication fait mieux passer les consignes d'équipe (D-338). |
| **Binôme (pilote–ingénieur)** | Association d'un pilote titulaire et de son ingénieur de piste, choisie par le joueur pour son écurie, par l'IA ailleurs (commande `equipe.binome`, D-302). |
| **Synergie (d'un binôme)** | Entente d'un binôme, de 0 à 100 : elle monte à chaque Grand Prix couru ensemble (plus vite s'ils communiquent bien), s'érode quand ils sont séparés, et renforce l'effet des notes de l'ingénieur. Elle baisse après un conflit de binôme. Paliers : Nouveau binôme, Bonne entente, Binôme soudé, Légendaire (D-302). |
| **Note casse** | Lettre de A (casse très peu) à E (casse beaucoup) d'un pilote, avec ses accidents attendus par saison et leur coût en pièces (M€). Elle suit sa régularité, son goût du risque et, pour un pilote peu expérimenté, son inexpérience (sauf s'il est très régulier). L'IA en tient compte au recrutement : argent des pièces et points perdus sur abandon (D-340). |
| **Ingénieur qui suit son pilote** | Ingénieur de piste qui, en binôme soudé avec un pilote parti dans une autre écurie, propose ses services à cette écurie ; elle l'engage s'il vaut mieux que son ingénieur le plus faible (IA) ou sur décision du joueur (D-341). |
| **Mentorat** | Un aîné expérimenté de l'écurie, plus fort et en bonne relation, encadre un coéquipier plus jeune du même métier : celui-ci progresse jusqu'à 15 % plus vite selon l'intensité (fort, moyen, faible), divisée par deux s'ils sont rivaux (D-342). |
| **Pilote de référence** | Titulaire de l'écurie aux meilleurs retours techniques : avec de l'expérience, il rend l'estimation des pièces neuves plus sûre (jusqu'à 15 %) ; débutant aux retours faibles, un peu moins sûre. Il ne rend pas la voiture plus rapide (D-342). |
| **Conflit de binôme** | Baisse de la synergie d'un binôme après une consigne d'équipe vécue : place cédée (−3) ou désobéissance (−6, et souvenir « conflit » de l'ingénieur envers son pilote). Événement `equipe.binome.conflit` (D-338). |
| **Radio (course)** | Messages de l'ingénieur de piste à son pilote dans le fil de la course du joueur : consigne transmise et réponse du pilote, fin de course sous pression, erreur, piste glissante, essence. Le ton dépend du sang-froid de l'ingénieur et du tempérament du pilote ; affichage seulement (D-338). |
| **Visite (du directeur sportif)** | Présentation de l'écurie en début de partie, dans une tuile en bas de l'écran (visage, texte, Précédent / Suivant / Passer), d'écran en écran (D-300). |
| **Tutoriel guidé** | Partie de la visite qui attend les actions du joueur : la case à regarder est encadrée et l'étape avance seule quand l'action demandée est faite (choix du pilote, D-303). |
| **Plan du président** | Trois paliers au classement des constructeurs (fin de la 3e, de la 6e et de la 9e saison) fixés par le président du groupe propriétaire à l'arrivée d'un team principal, d'après le rang attendu de l'écurie ; un palier atteint en progressant majore l'apport du propriétaire de la saison suivante ; après le dernier, nouveau plan (D-314). Affiché en tête de l'écran Direction. |
