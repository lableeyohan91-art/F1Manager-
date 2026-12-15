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
