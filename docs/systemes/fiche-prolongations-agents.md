# Fiche — prolongations selon les performances, agents qui démarchent (à valider)

> Statut : **VALIDÉE** le 30/11 (D-228) et mise en œuvre ; mesures dans `docs/rapports/bilan-joueur-2/rapport.md` § 7. Statut initial : à valider par le porteur. Demande du 30/11 : « est-ce que l'IA renouvelle toujours ? Ocon ne performe pas, Haas ne
> renouvelle pas et prend un jeune » ; « l'important c'est les propositions un an avant… on pourrait même avoir des agents de pilotes qui
> démarchent d'autres écuries avant le terme du contrat ». Aucune ligne de code avant validation.

## Constat (mesure du 30/11, 6 parties × 12 saisons, `docs/rapports/bilan-joueur-2/renouvellements-et-courbes.md`)

- L'IA garde 34 % de ses titulaires en fin de contrat ; un pilote nettement battu par son coéquipier est gardé presque aussi souvent
  (32 %) qu'un pilote qui le bat (38 %).
- Règle actuelle (`deciderProlongation`, `humain/contrats.ts`) : niveau du pilote comparé au meilleur remplaçant libre abordable, prime de
  continuité, loyauté du team principal, relation, déclin après 34 ans, un peu de hasard. **Les résultats de la saison n'y sont pas.**
- Les agents existent (phase 7c : négociation, réseau) mais ne prennent aucune initiative ; les candidatures spontanées existent
  (Jalon A) mais seulement pendant le marché, pour la saison suivante.

## Partie 1 — prolongation selon les performances (mêmes règles pour l'IA et pour l'avis donné au joueur)

Le team principal ajoute à son calcul :
1. **Forme de la saison** : points marqués face au coéquipier (part des points de l'écurie) et face à ce que permettait la voiture ;
   un pilote nettement battu perd l'avantage de la continuité.
2. **Les jeunes disponibles** : un jeune (23 ans ou moins) dont le **potentiel estimé** (phase 6a, estimation de l'équipe, pas la vérité)
   dépasse le niveau du pilote en place rend le remplacement plus tentant — davantage pour une petite écurie ou une écurie qui a une
   académie (son propre junior passe devant).
3. **L'âge** : la pénalité de déclin commence plus tôt pour un pilote qui recule déjà (deux saisons de baisse).
Ce qui ne change pas : la loyauté, la relation, le salaire demandé, et le pilote peut toujours refuser.

**Cible** : un pilote qui domine son coéquipier gardé nettement plus souvent qu'un pilote dominé (par exemple 55 % contre 20 %, à
mesurer) ; davantage de jeunes promus quand ils le méritent.

## Partie 2 — agents qui démarchent un an avant la fin du contrat

1. **Quand** : à partir de la semaine du marché de l'avant-dernière saison du contrat (environ un an avant la fin).
2. **Qui** : l'agent d'un pilote qui a une raison de partir : il serait mieux ailleurs (utilité d'une écurie mieux classée ou plus
   ambitieuse au-dessus de « rester »), il est sous-payé (salaire nettement sous sa valeur), il est n°2 alors qu'il bat son coéquipier, ou
   il ressent la lassitude (déjà calculée, D-117).
3. **Quoi** : l'agent propose son pilote à une à trois écuries qui auront un baquet libre (ou un titulaire en fin de contrat) l'année
   suivant la fin du contrat. Cela prend la forme d'une **candidature** (le mécanisme existant), avec une date de début = l'année après
   la fin du contrat (un **pré-accord**, déjà possible).
4. **Combien** : le réseau de l'agent fixe le nombre d'écuries contactées ; sa négociation, le salaire demandé.
5. **Le joueur** : il reçoit ces propositions dans la boîte de réception du marché (il peut les ignorer) ; son propre pilote peut aussi
   être démarché ailleurs : il l'apprend par la presse ou les fuites (« qui sait quoi », phase 8c), et peut le prolonger avant.
6. **L'IA** : elle répond aux candidatures comme aujourd'hui (même règle que le joueur).

Rachats en cours de contrat : inchangés (rares, D-226) ; c'est le marché « un an avant » qui devient vivant.

## Mesures (D-076)

Avant / après, mêmes graines : part des titulaires gardés selon leurs performances, âge des remplaçants, jeunes promus, pré-accords
signés par saison, pilotes changeant d'écurie par saison, salaires, part des stars dans les grandes écuries, effet sur le joueur
(propositions reçues par saison).

## Questions au porteur

1. Partie 1 : d'accord pour que les résultats de la saison pèsent dans la prolongation (avec les jeunes disponibles) ?
2. Partie 2 : d'accord pour les agents qui démarchent un an avant ? Combien de propositions par saison dans votre boîte de réception
   vous semble juste (peu : 2 à 4 ; beaucoup : 6 à 10) ?
3. Votre propre pilote démarché : seulement appris par les fuites et la presse (réaliste), ou toujours signalé (plus simple) ?
