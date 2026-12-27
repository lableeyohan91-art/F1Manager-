# Versions publiées

Numérotation décidée par le porteur (30/11) : 1.1, 1.2 … 1.99, puis 1.99.1, 1.99.2… Le numéro s'affiche en haut de l'écran
(`src/ui/version.ts`). Pour revenir à une version, on republie le code du commit indiqué (les étiquettes git ne peuvent pas être
envoyées depuis l'environnement de travail : ce tableau les remplace).

Attention : une version ancienne ne lit pas une sauvegarde faite avec une version dont le format de sauvegarde est plus récent.

| Version | Date | Commit | Contenu |
|---|---|---|---|
| 1.1 | 30/11/2026 | `7d7c548` | Numéro de version affiché ; jeu tourné (téléphone tenu droit) affiché en entier ; menu dépliant des qualifications |
| 1.2 | 30/11/2026 | `0932024` | La page est toujours redemandée au site (nouvelle version visible tout de suite) ; numéro plus visible |
| 1.3 | 30/11/2026 | `0e5097b` | (prévu : application installée ouverte en paysage — en fait non appliqué, corrigé en 1.5) ; plein écran abandonné si le paysage ne peut pas être verrouillé (moitié d'écran noire sur Android) |
| 1.4 | 30/11/2026 | `663c03b` | Le jeu mesure lui-même l'écran au lancement et à chaque changement (écran coupé à l'ouverture sur Android, corrigé par un rafraîchissement) |
| 1.5 | 30/11/2026 | `1751a6e` | Écran titre en pleine page et centré ; application installée en plein écran et en paysage (fiche d'application réellement modifiée) |
| 1.6 | 30/11/2026 | `80785cb` | Paysage : plein écran gardé (barre d'état et bande noire masquées) et redemandé au toucher s'il est perdu |
| 1.7 | 30/11/2026 | `be528cb` | Écran titre affiné (titre fin et espacé, boutons plus bas à trait fin, texte plus léger, image en pleine hauteur) |
| 1.8 | 30/11/2026 | `38fde03` | Accueil sans bandeau en haut ; version à côté du grand titre |
| 1.9 | 30/11/2026 | `037357b` | Nouveau fond d'écran d'accueil (garage au coucher du soleil, 1916 × 821), voile sombre allégé |
| 1.10 | 30/11/2026 | `95ccfdb` | Deuxième image d'accueil (choisie par le porteur) ; plein écran gardé aussi téléphone tenu droit (plus de barre d'état) |
| 1.11 | 30/11/2026 | `21ef336` | Fiche d'application remise comme celle de Paddock (mode standard, orientation libre) : avec « plein écran + paysage », l'icône ne s'ouvrait plus. Le plein écran passe par le premier toucher |
| 1.12 | 30/11/2026 | `099a950` | Image d'accueil bord à bord (plus de marges noires ni de coins arrondis) |
| 1.13 | 30/11/2026 | `024041c` | Plein écran déclenché au relâchement du doigt (le toucher seul ne compte pas pour Android : activation au hasard) |
| 1.14 | 30/11/2026 | `cbc0f67` | Échelle des potentiels (D-231) pour les nouvelles parties ; 674 tests passés |
| 1.15 | 30/11/2026 | `3ba11d9` | Affichage téléphone (D-232) : en-tête fin, plus de photo d'écran, accueil en deux colonnes qui tient dans l'écran |
| 1.16 | 30/11/2026 | `11dfbe6` | Téléphone : marché, équipe et actualités en liste à gauche, détail à droite |
| 1.17 | 30/11/2026 | `27fc143` | Onglet Technique refait (D-233) : 4 sous-onglets, voiture classée sur la grille, nouveau projet en 3 étapes avec effet prévu |
| 1.18 | 01/12/2026 | `c1c03db` | Course : commandes (allure, carburant, batterie, tactiques), plans de stratégie A–D, fin de course modifiable, fiche du circuit (D-234) |
| 1.19 | 01/12/2026 | `1fb5068` | Conception refaite : assistant en 4 étapes (pièce, essais, priorités, équipe et lancement), effet prévu en classements ou en valeurs, confirmation |
| 1.20 | 01/12/2026 | `381fb8a` | Bugs du bilan Cadilac corrigés : grille de départ, retraite et prolongation, candidat en double, sponsor impossible, augmentation 0,2→0,2, rumeurs périmées, re-signature annoncée comme arrivée, nom Mekkies, textes périmés, bouton de projet sans budget |
| 1.21 | 01/12/2026 | `46db801` | Page « Préparation course » avant le départ (D-235) : cartes pilotes, éditeur de stratégie en pleine page, circuit et week-end ; réglages choisis avant le départ affichés tout de suite ; numéros de la grille sur la carte |
| 1.22 | 01/12/2026 | `2bfd9c4` | Options de course, 1re étape (D-236) : effet de chaque option jusqu'à l'arrivée, alerte « bloqué derrière », mode Assisté qui réagit seul aux voitures de sécurité, « Refuser » respecté, propositions radar déconseillées masquées ; bug : un ordre sans rapport avec l'usure avançait l'arrêt prévu ; fil d'actualité sans les nouvelles d'avant la partie |
| 1.23 | 01/12/2026 | `ed4bf82` | Technique : la conception donne une version rangée à l'atelier ; nouvel onglet Fabrication (version, quantité, approche normale / accélérée / urgente, rebuts, voiture 1 puis voiture 2, réserve) ; la voiture 2 peut porter une autre version ; format 48 (D-237 A+B) |
| 1.24 | 01/12/2026 | `1d9291a` | Casses en course (D-238) : après un accident, des pièces cassent ; remplacées par la réserve, sinon réparées en urgence (voiture moins rapide) jusqu'à un exemplaire neuf ; l'IA refabrique et garde une réserve ; décision « réparée en urgence » à l'accueil ; format 49 |
| 1.25 | 01/12/2026 | `8d2cf64` | Aileron avant abîmé dans un accrochage (contacts possibles pour tous) et changé à l'arrêt (+9 s, une réserve) ; alerte et case à cocher dans la fenêtre Stand (D-240) |
| 1.26 | 01/12/2026 | `db8563f` | Fabrication calée sur le calendrier (D-241) : 15 jours par pièce en normale, 10 en accélérée (× 1,25), 7 en urgente (× 2) ; chaque saison commence avec deux voitures identiques et une réserve de chaque pièce ; l'IA choisit l'urgence selon le prochain Grand Prix |
| 1.27 | 01/12/2026 | `24b771c` | Recherche dans les emplacements des pôles (D-242) : projets de recherche par pièce (saison suivante ou futur règlement) au lieu des programmes ; il faut choisir entre concevoir et rechercher ; format 50 |
| 1.28 | 01/12/2026 | `6ce7c82` | Préparation des qualifications à trois onglets (attentes, voitures et pièces, circuit et météo) ; voitures fluides en qualifications (D-243) ; un seul bouton « Week-end de course », simuler ou jouer sur les pages de préparation (D-244) |
| 1.29 | 01/12/2026 | `0e3d919` | Usure du moteur, de l'électrique et de la boîte (D-245, format 51) ; soufflerie et CFD pilotées par projet (D-246) ; correction de la réserve de l'IA (audit v1.26) |
| 1.30 | 01/12/2026 | `6167cd1` | Soufflerie décisive (D-247) : effet direct fort, barème ×2, conception accélérée par les heures de soufflerie |
| 1.31 | 01/12/2026 | `51eeced` | Rattrapage dans une ère, force 2 (D-248) |
| 1.32 | 02/12/2026 | `906450e` | Ergonomie (calendrier, messages, équipe, marché, menu), recruteurs, corrections de l'audit v1.26 (D-249) |
| 1.33 | 02/12/2026 | `24989cd` | Trafic en qualifications : affluence, sorties annoncées, gêne estimée, repère des stands (D-250) ; Messages : titre seul, lus en gris |
| 1.34 | 02/12/2026 | `f79d3a4` | Duels en course décisifs, IA comprise (D-252) |
| 1.35 | 02/12/2026 | `629afb7` | Générations de moteurs (2031, puis tous les 5 à 8 ans), préparation, clientes, prix, profils (D-253 à D-256, format 52) |
| 1.36 | 02/12/2026 | cf2dc4d | Tuyaux des recruteurs (D-257), découvertes élargies et changement d'architecture en cours d'ère (D-258, format 53), corrections D-259 (moteur sous plafond, IA, découvertes), messagerie (thème + titre, pastille, un seul média par fait), sablier sur « Continuer » |
| 1.37 | 03/12/2026 | `e09b707` | Plus-value du joueur en course (D-260, étape 1) : muret selon la compétence du directeur sportif, assistance en duel coûteuse, le muret gère ce que le joueur n'a pas fixé ; objectif du propriétaire relevé à l'arrivée d'un nouveau team principal |
| 1.38 | 03/12/2026 | `95a44ef` | Erreurs de développement du personnel selon sa compétence, IA et domaines délégués (D-260, étape B) ; message quand le directeur technique se trompe de concept |
| 1.39 | 03/12/2026 | `8107115` | Développement pendant la saison (D-261) : évolutions ambitieuses (réussite ou déception), retard de compréhension de la voiture neuve et estimation de l'ingénieur ; format de sauvegarde 54 |
| 1.40 | 03/12/2026 | `20ef6c4` | Course jouée ou simulée (D-262) : deux boutons, plan simple en simulation, batterie à 3 modes, retour en ×1 sur pneus usés, batterie vide et duels, bouton « Ingénieur » |
| 1.41 | 04/12/2026 | `36bb89e` | Voiture de sécurité qui n'efface plus les tours de retard ; muret de l'IA à 3 styles avec goût du risque dynamique (D-262, D-263) |
| 1.42 | 04/12/2026 | `8ca1fb3` | Recalage des consignes de conduite et de pneus (k6) : la consigne conservatrice ne gagne plus toute la course (D-263) |
| 1.43 | 04/12/2026 | `0f8eb5e` | Consignes agressives plus usantes (k7) : l'agressive gardée toute la course ne gagne plus en moyenne (D-263) |
| 1.44 | 04/12/2026 | `bf123c1` | Projections qui n'usent plus les vrais pneus de la course ; alertes de duel réduites aux duels qui comptent (D-266) |
| 1.45 | 04/12/2026 | `55d38da` | Sorties de piste avec des pneus inadaptés à la pluie (D-265) ; radar stable, averses espacées, avertissement « Jouer », aileron et essence annoncés (D-267) |
| 1.46 | 04/12/2026 | `8117c84` | Mode dépassement automatique avec effet train, batterie et carburant marqués, plus de panne sèche (D-268) ; muret qui ne change de pneus sous la pluie que si l'arrêt est rentable (D-269) ; corrections de l'audit |
| 1.47 | 05/12/2026 | `c845f90` | Écran de course plus réactif (états de la course gardés en mémoire) ; journal des décisions rangé avec la liste des points ouverts (D-270) |
| 1.48 | 05/12/2026 | `211f703` | Écran de secours en cas d'erreur d'affichage (plus d'écran blanc) |
| 1.49 | 05/12/2026 | `1369ffb` | Outil de diagnostic retiré de la version publiée ; 12 relectures validées (D-271) |
| 1.50 | 05/12/2026 | `cb52d05` | Effet prévu d'un projet juste pour l'aéro : soufflerie et variantes CFD comptées (D-272, point 5) ; fiche des points 2 à 4 à valider |
| 1.51 | 05/12/2026 | `4ac2029` | Évolution ambitieuse selon l'âge du règlement, déficit de compréhension plafonné et programme de compréhension, attendu du conseil corrigé (D-273) |
| 1.52 | 05/12/2026 | `a46f7ae` | Réserve pour les casses (protégée, réglable) et bilan du développement pièce par pièce (D-274) |
| 1.53 | 05/12/2026 | `e7b6961` | Mercato sans changement de titulaire pendant la saison (D-275) ; budget de pièces qui ne devient plus négatif tout seul (D-277) ; fiche des duels (D-278, à relire) |
| 1.54 | 05/12/2026 | `124e3c4` | Duels en face-à-face, lot 1 : plan d'attaque contre réponse en défense, choix dans Tactiques (D-278, à relire) |
| 1.55 | 06/12/2026 | `1871e69` | Panneau de duel en direct (D-280) ; allers-retours mesurés, objectif de dépassements assoupli (D-279) |
| 1.56 | 06/12/2026 | `efc2561` | Duels : habitude des pilotes et contres plus forts, bien lire l'adversaire fait gagner des places (D-281) |
| 1.57 | 07/12/2026 | `1211b1e` | Le stratège compte la place perdue en piste à chaque arrêt : moins de deux arrêts là où l'on double mal (D-283) |
| 1.58 | 07/12/2026 | `3b9f5f0` | Le stratège évite les premiers relais trop courts là où l'on double mal (D-284, 4 s) |
| 1.59 | 07/12/2026 | `521d08d` | Le pneu de départ compte à l'envol : la plupart des voitures partent en moyens (D-285) |
| 1.60 | 07/12/2026 | `49ecc85` | Coups précoces de l'IA au mercato (D-287) ; « Normal » rend la batterie au muret (D-286) |
| 1.61 | 08/12/2026 | `b20502b` | La batterie reste au muret : l'aide de « Normal » le dit (D-288) |
| 1.62 | 08/12/2026 | `1223b55` | Un seul modèle de course : l'ancien modèle au temps total est retiré (D-289) |
| 1.63 | 08/12/2026 | `e341963` | Lot 1 de la campagne : préparation moteur hors plafond, ingénieurs plus utiles, la hiérarchie ne s'inverse plus (D-291) |
| 1.64 | 09/12/2026 | `2be2e0e` | Nouvelles couleurs : noir minuit, blanc pur, vert citron |
| 1.65 | 09/12/2026 | `d67fa29` | Nouvelle ère plus marquée : plafond plus haut, chute plus forte à chaque réforme (D-292) |
| 1.66 | 09/12/2026 | `deea267` | Style « start-up » dans le jeu : lueur verte, bulles, rouge rendu aux erreurs |
| 1.67 | 09/12/2026 | `1db1e80` | Accueil en vert citron, nouvelle image de fond |
| 1.68 | 09/12/2026 | `35a92d3` | Retour à l'écran d'accueil de la 1.66 |
| 1.69 | 09/12/2026 | `13b55aa` | Accueil en rouge (menus d'avant la 1.64), temps limites des tests lents allongés |
| 1.70 | 09/12/2026 | `480e6e6` | Haas à 90 M€ d'apport (lot 3, économie), prix des moteurs clients conservé |
| 1.71 | 09/12/2026 | `4d47f1d` | Accueil en vert citron avec la monoplace APEX (à l'essai) |
| 1.72 | 09/12/2026 | `48a4561` | Création de partie refaite (fil des étapes, image du garage), départ Audi d'office |
| 1.73 | 09/12/2026 | `7b8017b` | Création de partie : noms des étapes sur téléphone, écurie absente à l'étape du manager |
| 1.74 | 09/12/2026 | `bbe9fe1` | Visage du team principal, livrée APEX par défaut, moments forts, dates en jours, couleurs vert/orange/rouge |
| 1.75 | 09/12/2026 | `4e77b88` | Visite de l'écurie par le directeur sportif (portraits), choix du second pilote avec rapports de recrutement, grille 2027, « Continuer » de 7 jours avec arrêts et réglage |
| 1.76 | 09/12/2026 | `20804a8` | Choix du second pilote : offre pour la saison en cours par défaut, bandeau d'arrêt explicite |
| 1.77 | 10/12/2026 | `b5179e2` | Ingénieurs de piste (lot 1) : binômes pilote–ingénieur affectés par le joueur, synergie en barre et palier, notes Réglages et Analyse aux essais libres |
| 1.78 | 10/12/2026 | `035ae74` | Tutoriel guidé du choix du pilote (cases en surbrillance, étapes qui attendent l’action), bulle du directeur sportif à la première réponse |
| 1.79 | 10/12/2026 | `79c8eba` | Visite en pause pendant le choix du pilote (bandeau discret, « Montre-moi le bureau » une fois l'offre partie) |
| 1.80 | 10/12/2026 | `a8e62ae` | Batterie pleine sans pénalité (« Récupération légère » gratuite batterie pleine, affichage « Batterie pleine ») ; enquête délégation (D-304) |
| 1.81 | 10/12/2026 | `9ea1588` | Rapports de recrutement en liste, rapport complet dans une fenêtre ; défilement du Marché sur téléphone corrigé (D-306) |
| 1.82 | 10/12/2026 | `41053e5` | Arrivée sur une image aux couleurs du jeu, sans l'interface (D-308) |
| 1.83 | 10/12/2026 | `f18691b` | Tutoriel raccourci puis directeur technique (stock, fabrication, premier développement), Okon et Pourchère B+, salaire selon l'expérience en F1 (D-310 à D-313) |
| 1.84 | 11/12/2026 | `eafe621` | Plan du président sur 3, 6 et 9 saisons, objectif du nouveau propriétaire borné, pas de grand espoir libre au départ (académies), salaire d'un junior en baquet de titulaire, bandeau du tutoriel pleine largeur (D-314 à D-316) |
| 1.85 | 11/12/2026 | `f1ca65a` | Budget de pièces qui ne passe plus sous zéro sans décision (audit v1.74, D-315) |
| 1.86 | 11/12/2026 | `7fd391d` | Évolution ambitieuse annoncée juste, réussite ×3,5 en règlement neuf (D-317) |
| 1.87 | 11/12/2026 | `6660347` | Conseil de recherche du directeur technique dans l'assistant de conception (D-318) |
| 1.88 | 11/12/2026 | `a78eead` | Écarts des plans de course avec les places perdues en piste (D-319) |
| 1.89 | 11/12/2026 | `4b7c209` | Raison de la recommandation du stratège ; alerte sur le budget des moteurs de fin de saison (D-320) |
| 1.90 | 11/12/2026 | `4a37689` | Effet prévu d'un projet à partir de la version déjà en route (D-321, audit v1.74 point 9) |
| 1.91 | 11/12/2026 | `b1f671b` | Programme de compréhension expliqué comme un choix entre cette saison et la suivante (D-322, audit v1.74 point 8) |
| 1.92 | 11/12/2026 | `dffb8c4` | Choix de duel gardé pendant le duel (D-323, audit v1.74 point 7) ; fenêtres sous la bulle de la visite guidée |
| 1.93 | 11/12/2026 | `322d33a` | Marché en quatre onglets (Mes rapports, Offres en cours, Historique, Base de données) |
| 1.94 | 11/12/2026 | `a5cc4eb` | Fiche de la personne façon FM, offre par étapes, statut de pilote n°2 |
| 1.95 | 11/12/2026 | `290f4f7` | Primes de victoire et de podium, messages agrandis, marché en cartes, rapports conservés, accueil et finances en tuiles |
| 1.96 | 12/12/2026 | `11cbbe5` | Onglet Équipe en cartes, chiffres clés de l'effectif |
| 1.97 | 12/12/2026 | `b0b022a` | Onglet Technique : chiffres clés, pôles, fabrication et savoir technique en couleur |
| 1.98 | 12/12/2026 | `c1ab878` | Calendrier façon agenda : prochaine course, frise de la saison, pastilles de date |
| 1.99 | 12/12/2026 | `a79ae6f` | Onglet Championnat en classements à barres, tuile des contrats à renouveler |
| 1.99.1 | 12/12/2026 | `ad5bc28` | Onglet Direction en tuiles et trois vues (président, délégations, fédération) |
| 1.99.2 | 12/12/2026 | `0325930` | Onglet Archives en tuiles, palmarès en couleur, records en cartes, image en barres |
| 1.99.3 | 13/12/2026 | `e6b6738` | Onglet Circuits en liste et aperçu du circuit choisi |
| 1.99.4 | 14/12/2026 | `7569c9b` | Un pilote qui a signé pour la saison suivante n'annonce plus sa retraite en juin (contrat gardé) ; bilan du propriétaire : texte juste pour une écurie 2e ou 3e (D-330) |
| 1.99.5 | 15/12/2026 | `d27a636` | Création d’une partie : nom d’écurie proposé par défaut « Apex » (APX) |
| 1.99.6 | 15/12/2026 | `69fa466` | Visite d’accueil : le directeur sportif envoie le joueur voir le directeur technique |
| 1.99.7 | 15/12/2026 | `ff7d7d3` | Visite d’accueil : « Continuer » encadré en rouge, le reste de l’écran bloqué |
| 1.99.8 | 15/12/2026 | `2f02ba7` | Visite d’accueil : le directeur technique commence à l’usine par le stock, commande de pièces guidée |
| 1.99.9 | 15/12/2026 | `c030038` | Nouveau projet en deux portes (concevoir / rechercher), compteur de projets par pôle, portrait du président, bulle de refus corrigée, confirmation sous le bandeau de la visite |
| 1.99.10 | 15/12/2026 | `ba4df0f` | Qualifications jouées : le stratège ne sort personne, les pilotes ne sortent que sur ordre |
| 1.99.11 | 15/12/2026 | `45d8b7f` | Évolution ambitieuse : verdict en piste (D-334), paquet raté qui recule, retour à l'ancienne version proposé par le directeur technique ; format 63 |
| 1.99.12 | 17/12/2026 | `7b434cc` | Retrait de l'évolution ambitieuse (D-335), format de sauvegarde 64 |
| 1.99.13 | 18/12/2026 | `ff5f195` | 2 projets en même temps par pôle (D-336) |
| 1.99.14 | 18/12/2026 | `6141e72` | Négociation en direct avec l'agent (D-331) : réponse immédiate, demande chiffrée, jauge de patience ; l'IA paie la demande la même semaine ; format 65. |
| 1.99.15 | 19/12/2026 | `098715c` | Radio et ingénieurs de piste en course (D-338) |
| 1.99.16 | 20/12/2026 | `2b47700` | Note casse (A–E, coût des casses pour l'IA), ingénieurs lot 3 (promotion, l'ingénieur suit son pilote, vrais binômes), mentor gradué et pilote de référence ; format 66 |
| 1.99.17 | 20/12/2026 | `98ce127` | Conseils du directeur technique au joueur : recherche, futur moteur (choix par défaut après 8 semaines), architecture (D-344) ; texte de fin de contrat |
| 1.99.18 | 21/12/2026 | `838230b` | Conseil de recherche aligné sur la règle exacte du directeur technique (D-344) |
| 1.99.19 | 21/12/2026 | `700374e` | Mentorat possible dès que l'entente n'est pas négative ; promotions d'ingénieurs limitées aux postes vacants (D-345) ; enquête Yas terminée |
| 1.99.20 | 22/12/2026 | `be3625c` | Promotions d'ingénieurs plus exigeantes (D-346), texte honnête des cartes de stratégie, équipe de quatre sous-agents (D-349) |
| 1.99.21 | 22/12/2026 | `6960a57` | Casses réparables (D-350 à D-352), cartes « Ce qu’on attend de vous », rival, débrief, mi-saison, conseils du DT (D-354 à D-358) |
| 1.99.22 | 22/12/2026 | `73811f9` | Consigne de pneus selon le circuit (D-360), rendement constaté (D-359, format 67), lecture du budget sans effet, corrections de l’audit des cartes |
| 1.99.23 | 22/12/2026 | `46f56b1` | Écran aéro juste : durée attendue de la conception (D-361, lot 3 étape A) |
| 1.99.24 | 22/12/2026 | `1bc7a68` | Course sur téléphone (boutons Stand visibles), alertes météo de pneus inadaptés, textes météo (lot 4) |
| 1.99.25 | 22/12/2026 | `597c3ea` | Radar en mots dans la barre et la fenêtre météo (lot 4) |
| 1.99.26 | 23/12/2026 | `ef97998` | L'IA qui reprend l'écurie ne garde plus les réglages du joueur ; mesure joueur sur saisons |
| 1.99.27 | 23/12/2026 | `1056084` | Tour en cours sur le graphique météo, zones tactiles de 44 px |
| 1.99.28 | 23/12/2026 | `9bdbf3c` | Ordre en direct : le passé affiché ne change plus ; mesure longue joueur contre IA |
| 1.99.29 | 25/12/2026 | `3a21bfe` | Audit final : course en direct identique au résultat, qualifications, consignes d'équipe, textes, fenêtres sur téléphone |
| 1.99.30 | 25/12/2026 | `30a0a3b` | Disqualification sans deux composés, un seul retour de la retraite, salaire des réservistes |
| 1.99.31 | 25/12/2026 | `6039c13` | Pneus de pluie bien plus lents sur le sec (d'après les vraies courses), radar et arrêts de l'IA corrigés |
| 1.99.32 | 27/12/2026 | `fcc04f2` | Radar des qualifications sans fausse alerte de pluie |
| 1.99.33 | 27/12/2026 | `38ec7e9` | Aides du bilan du testeur : aileron, voiture de sécurité, budget de pièces, recherche des rivaux |
| 1.99.34 | 27/12/2026 | `195f9c9` | Les écuries de tête cherchent autant que les autres (mesure sur 64 parties) |
