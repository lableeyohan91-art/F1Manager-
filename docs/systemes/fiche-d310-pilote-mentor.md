# Fiche de conception — Le pilote expérimenté : mentor et conseiller technique (D-310)

Proposition du 19/12/2026, **à valider par le porteur**. Aucun code n'est écrit avant validation.

## 1. La demande

D-310 (idée du 10/12) : « un pilote expérimenté qui conseille le développement de la voiture, et qui aide son coéquipier à progresser
(mentorat) ; aujourd'hui, seuls les essais libres lisent les retours techniques ».

## 2. Ce qui existe déjà : la moitié du mentorat est déjà dans le moteur, mais invisible

**Le mentor existe** dans la progression des carrières.
- Un pilote progresse **12 % plus vite** s'il a un mentor. Les conditions :
  - le mentor est un coéquipier **plus âgé** ;
  - son niveau de carrière dépasse d'au moins 1,5 point celui du pilote ;
  - leur affection mutuelle est d'au moins 0,2.
- C'est fixe, tout ou rien, et **le joueur ne le voit nulle part**. Ce qui compte : niveau, âge, affection.

**Le passé du monde** contient aussi des souvenirs « X prend Y sous son aile », et les groupes sociaux connaissent le « cercle de protégés ». Ce ne sont que des étiquettes, sans effet propre.

**Les retours techniques.** La compétence `retourTechnique` du pilote est lue à deux endroits seulement :
- les réglages des essais libres ;
- une petite part (5 %) de son niveau.

**Rien ne la relie au développement de la voiture.**

**L'outil qui sert à juger une pièce.** Le développement a déjà une **erreur d'estimation** : on croit qu'une pièce vaut x, elle vaut un peu autre chose. Cette erreur est réduite par la « corrélation » du responsable technique et par les heures de soufflerie.

## 3. Critiques franches avant de proposer

1. **Le danger principal, ce sont les dynasties.** Le porteur a dit que les éviter était la priorité.
   - Un pilote expérimenté qui rend la voiture **plus rapide** serait un avantage de plus aux grandes écuries, qui ont les meilleurs pilotes.
   - Je propose donc qu'il rende l'écurie **mieux informée**, pas plus puissante : il réduit l'erreur d'estimation des pièces, il ne leur ajoute pas de performance.
   - C'est aussi ce qui se passe en vrai : un bon pilote dit si la pièce marche.
2. **Le mentorat doit rester modeste.** Il fait progresser plus vite des jeunes, donc il touche toute la hiérarchie à long terme.
   - Aujourd'hui, le bonus est de +12 %. Je propose de le **graduer** (0 à +15 % selon le mentor), pas de l'augmenter fortement.
   - Il faut le mesurer avant et après (D-095).
3. **Un attribut qu'aucune formule ne lit n'existe pas.** Pas de nouvelle note « mentorat ». Le rôle se construit avec ce qui existe : expérience, retours techniques, sociabilité et leadership du mentor, affection entre les deux.
4. **Le joueur doit voir l'effet.** Sinon, on ajoute encore une mécanique invisible, comme l'actuelle.

## 4. Proposition

### 4.1 Le mentorat, gradué et visible

**Qui peut être mentor ?** Les conditions actuelles sont gardées : un coéquipier plus âgé, au niveau de carrière plus élevé d'au moins 1,5, avec une bonne relation. On y ajoute **au moins 4 saisons en F1**.

**L'intensité**, entre 0 et 1, est la moyenne de trois termes :
- l'expérience : saisons en F1 ÷ 10, au plus 1 ;
- l'envie de transmettre : (sociabilité + leadership) ÷ 40 ;
- la relation : l'affection entre eux, de 0,2 à 1.

**La rivalité éteint le mentorat.** Si les deux sont rivaux (souvenir de conflit, ou l'élève bat le mentor au championnat), l'intensité est divisée par deux.

**Le bonus de progression** = 0,15 × intensité. Il remplace le +12 % fixe et donne un peu plus ou un peu moins selon le mentor.

**Ce que voit le joueur.** La fiche affiche « Encadré par X (mentorat fort / moyen / faible) », et le mentor « Encadre Y ».
- Un événement est émis au début du mentorat, avec un souvenir « soutien » chez l'élève.
- Un autre est émis quand le mentorat s'arrête : départ, rivalité, ou l'élève dépasse le mentor.

**Le joueur n'a aucun bouton à toucher.** Le mentorat découle des choix de recrutement : associer un vétéran à un jeune devient une vraie décision.

### 4.2 Le conseiller technique : des pièces mieux jugées

**Le « pilote de référence »** de l'écurie est celui des deux titulaires qui a la meilleure note `retourTechnique`.

**Effet** : l'erreur d'estimation des projets et des pièces est multipliée par :

> 1 − `parPointRetour` × (retourTechnique − 12) × min(1, saisons en F1 ÷ 5)

- C'est borné, par exemple entre −15 % et +10 %.
- Un vétéran aux retours excellents fait donc moins souvent croire qu'une pièce est bonne alors qu'elle ne l'est pas.
- Un débutant aux retours faibles rend les estimations un peu moins sûres.

**Ce qui ne change pas** : la performance réelle des pièces. **Aucun gain de vitesse direct.**

**Ce que voit le joueur.** Dans l'écran de conception, la fourchette d'estimation est un peu plus étroite, avec la mention « avis de X pris en compte ».

**IA** : elle utilise les mêmes estimations, donc la même règle. Rien de spécial.

**Option écartée** : un bonus de vitesse de développement (« il fait gagner x % d'efficacité »). Je ne la recommande pas, à cause du risque de dynasties (§3.1).

### 4.3 Ce qu'on mesure (avant / après, mêmes graines, 16 × 10)

- Nombre de mentorats actifs par saison.
- Progression moyenne des jeunes encadrés et non encadrés.
- Erreur moyenne d'estimation des pièces par écurie.
- Pièces « décevantes » (gain réel nettement sous l'estimé).
- Écuries victorieuses et écart entre voitures, pour vérifier les dynasties.
- Tous les indicateurs suivis (D-076).

## 5. Sauvegarde, tests

**Sauvegarde.** Le mentorat se recalcule à chaque période depuis l'état : rien à stocker, sauf peut-être le couple mentor–élève en cours, pour ne pas répéter les événements de début et de fin. Si on le stocke :
- un petit champ, borné à un par pilote ;
- changement de format + migration + test.

**Tests prévus.**
- L'intensité : expérience, traits, relation, rivalité.
- Le bonus gradué : 0 sans mentor, au plus 15 %.
- Les événements de début et de fin.
- L'erreur d'estimation réduite avec un vétéran aux bons retours et augmentée avec un débutant.
- La performance réelle des pièces inchangée.

## 6. Questions au porteur

1. **Mentorat gradué** (0 à +15 % de progression selon le mentor, éteint par la rivalité), visible sur les fiches : d'accord ?
2. **Conseil technique** : il **réduit l'erreur d'estimation** des pièces (mieux informé, pas plus rapide). D'accord, ou veux-tu quand même un petit gain de vitesse, au risque des dynasties ?
3. **Ordre** : faut-il faire ce chantier avant ou après la note « casse » (D-239) et le lot 3 des ingénieurs ?
