# Négociation en direct avec l'agent (D-331)

Fiche de conception. Statut : **validée par le porteur le 15/12/2026** (« oui à tout » : réponses recommandées aux quatre questions du § 6, chantier lancé). Voir D-331.

## 1. Le problème

Bilan du porteur, 15/12/2026, pendant le tutoriel : Théo Pourchère refuse la première offre. Le porteur ne peut plus lui en faire d'autre de la saison (« Cette personne a déjà refusé une offre de l'écurie cette saison »). Pourtant, la bulle du directeur sportif lui conseille de « faire une meilleure offre ». Les deux se contredisent.

Fonctionnement actuel (phase 7a, D-216) :

- On envoie une offre. La personne répond **une semaine plus tard**.
- Elle accepte, refuse, ou fait une contre-proposition (au plus 3 tours, `TOURS_MARCHE`).
- Un refus de la personne est définitif pour la saison. On ne peut revenir que si c'est son **écurie** qui a refusé (D-226).

Défaut : un premier essai trop bas suffit pour tout perdre. Le joueur ne sait pas où est la limite, il attend une semaine pour l'apprendre, et le tutoriel le pousse dans le piège.

## 2. Choix du porteur (15/12/2026)

> « Soit il nous faut une négociation en live : si elle échoue, c'est foutu. Soit on doit pouvoir reproposer. Je préfère la négo en live. »

## 3. Proposition

### 3.1 Déroulement

1. Le joueur ouvre l'offre (fenêtre actuelle en étapes, D-325) et propose ses conditions.
2. **L'agent répond tout de suite**, sans attendre une semaine :
   - **« D'accord »** : l'accord est conclu (voir 3.3).
   - **« Pas assez »** : l'agent dit ce qu'il demande (salaire, durée, statut de n°1, primes…). Le joueur peut corriger et reproposer.
   - **« On arrête là »** : la négociation est rompue.
3. Une **jauge de patience** est affichée. Chaque proposition refusée la fait baisser. Une proposition très éloignée de la demande (« insultante ») la fait baisser deux fois plus vite.
4. Quand la patience tombe à zéro, la négociation est rompue : **plus d'offre possible à cette personne de la saison**. C'est la règle actuelle, mais elle ne s'applique qu'à la fin de la négociation, pas dès le premier refus.

### 3.2 Patience

- Base : 3 propositions (à régler, `balance/marche.ts`).
- Plus : personne patiente (loyauté, peu d'ambition), agent peu exigeant.
- Moins : star (D-219), tempérament vif, agent bon négociateur (`AGENTS`), écurie mal classée.
- Lignes rouges (D-219, manager du joueur, etc.) : refus immédiat, comme aujourd'hui. Le motif est affiché.

### 3.3 Ce qui se passe à l'accord

- **Personne libre** : le contrat est signé tout de suite.
- **Personne sous contrat** : son écurie doit d'abord accepter l'indemnité (D-226, inchangé). La négociation en direct se fait ensuite avec la personne.
- **Pilote très demandé** (plusieurs offres en cours) : à décider (question 2 ci-dessous).

### 3.4 L'IA

Mêmes règles, même commande (règle du projet D-012). L'IA négocie avec la même jauge. Sa règle :
- elle accepte la demande de l'agent si elle tient dans son budget pour le poste ;
- sinon, elle passe au candidat suivant.

Conséquence à mesurer : le marché va plus vite (signatures immédiates) et le « premier arrivé » est avantagé. Mesure avant / après sur les graines habituelles (signatures par semaine, salaires, places restées vides, part des stars dans le top 5), conformément à D-076.

## 4. Ce qui ne change pas

- La règle « un pilote sous contrat n'est libéré que si son écurie accepte » (D-216 B1, D-226).
- Les stars qui ignorent les petites écuries (D-219).
- Le contenu d'une offre (salaire, durée, clause, primes, statut).

## 5. Volume de travail

Moteur (marché, décision, IA), fenêtre d'offre, tutoriel, sauvegarde (nouveau format pour la patience et les négociations en cours), tests, mesure. C'est un gros chantier (plusieurs jours), comparable à D-216.

En attendant, **correctif immédiat proposé** : la bulle du directeur sportif ne conseille plus une « meilleure offre » après un refus. Elle dit que le pilote ne reviendra pas cette saison et propose un autre profil.

## 6. Questions au porteur

1. Après l'accord, la signature est-elle immédiate ? (recommandé : oui)
2. Un pilote très demandé peut-il dire « j'ai d'autres offres, je vous réponds la semaine prochaine » ? (recommandé : oui, seulement s'il a déjà une autre offre en cours, pour garder la concurrence entre écuries)
3. La négociation en direct vaut-elle aussi pour le personnel (ingénieurs, directeurs), pas seulement les pilotes ? (recommandé : oui, même fenêtre, mêmes règles)

## 7. Plan technique (Claude Code, 18/12/2026)

### 7.1 Quand l'agent répond-il tout de suite ?

- **Tout de suite**, dans la commande `marche.offre` elle-même, quand personne d'autre ne négocie avec la personne et que son employeur n'a plus à donner son accord.
- **La semaine suivante**, comme aujourd'hui, dans deux cas :
  - une autre écurie a une offre en cours auprès de la même personne (question 2 : « j'ai d'autres offres, je vous réponds la semaine prochaine ») ;
  - la personne est sous contrat et son employeur n'a pas encore accepté l'indemnité (D-226).
- Dès que l'employeur accepte, la personne répond tout de suite, si elle n'a pas d'autre offre.

### 7.2 Ce que l'agent calcule

- **Salaire minimal** : le salaire le plus bas que la personne accepte, à conditions égales (durée, statut, primes, clause). Il est trouvé par dichotomie sur la même évaluation qu'aujourd'hui (`evaluerOffre`), qui augmente avec le salaire.
- Le petit aléa de décision est **fixé pour la personne, l'écurie et la saison**. Reproposer la même offre donne donc la même réponse, et payer la somme demandée suffit toujours.
- **Somme demandée** : le salaire minimal, majoré selon l'audace de la personne et le talent de négociation de son agent (comme les contre-offres actuelles). Une offre comprise entre le minimum et la demande est acceptée.
- **Réponses :**
  - offre au moins égale au minimum : accord, contrat signé tout de suite (question 1) ;
  - offre en dessous : « pas assez », avec la somme demandée, et la patience baisse de 1 ; de 2 si l'offre est sous `seuilInsultant` × minimum ;
  - aucun salaire, même très élevé (`plafondSalaire` × valeur), ne convainc la personne : « ce n'est pas une question d'argent », avec ses raisons (statut, écurie trop faible, etc.), et la patience baisse de 1 ;
  - ligne rouge qui ne dépend pas du salaire (trahison, vient de partir, écurie sans ambition) : rupture immédiate, avec le motif. La ligne rouge « pas de contrat d'un an » se corrige en changeant la durée, elle est donc traitée comme un « pas assez ».
- Patience à zéro : rupture, et la règle actuelle s'applique (plus d'offre de la saison).
- Personne sous contrat ailleurs, qui doit encore le quitter : on compare à « rester » plus l'inertie du contrat (`INERTIE_CONTRAT`), comme aujourd'hui.

### 7.3 Patience

Patience = `base` + loyauté − ambition − tempérament (écarts à 10, ramenés à ±1), − 1 pour une star, − négociation de l'agent / 20, − 1 si l'écurie est classée au-delà de `rangFaible`. Arrondie et bornée entre `min` et `max`. Coefficients dans `balance/marche.ts` (`NEGOCIATION_DIRECTE`), provisoires.

### 7.4 L'IA

- Pilotes : quand l'agent fait une demande, l'IA la paie si elle tient sous son plafond actuel (`OFFRE_MARCHE`). Sinon elle retire l'offre et passe au candidat suivant. Elle le fait **la même semaine**, dans le même tour de plan.
- Personnel : même règle. Aujourd'hui, une contre-offre faite au personnel de l'IA restait sans suite et bloquait le poste jusqu'à la fermeture du marché. C'est corrigé au passage.
- L'IA paie la somme demandée, sans chercher le minimum. Le joueur peut tenter moins, au prix de sa patience. C'est une différence de stratégie, pas de règle : les commandes et les informations sont les mêmes.

### 7.5 Ce qui reste comme aujourd'hui

- La concurrence entre plusieurs écuries suit la réponse hebdomadaire, avec ses 3 tours.
- Les prolongations de contrat suivent leur propre négociation (D-168), qui n'est pas touchée.
- L'agent ne demande que du **salaire** (v1). Le statut de n°1, la durée ou les primes apparaissent seulement dans ses raisons. Le joueur peut les changer, mais l'agent ne les chiffre pas.

### 7.6 Sauvegarde et mesure

- Format 65 : `OffreMarche.patience`, champ facultatif. Une contre-offre d'une ancienne sauvegarde reçoit sa patience à la proposition suivante.
- Mesure avant / après : `tools/diagnostic-marche.mts`, 8 graines × 8 saisons, sur deux copies du dépôt.
