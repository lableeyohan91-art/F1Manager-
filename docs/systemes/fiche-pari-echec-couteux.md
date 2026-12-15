# Faire coûter l'échec d'une évolution ambitieuse (D-334)

Fiche de conception. Statut : **validée par le porteur le 15/12/2026**, avec le verdict dès les essais libres (voir § 8).

Demande du porteur (15/12/2026) : « Oui, fais la fiche pour faire coûter l'échec » (piste C du rapport `docs/rapports/d330-ambitieuse/rapport.md`).

## 1. Le problème mesuré

Calcul B (rapport D-330, §7, 16 graines × 3 écuries × 10 saisons) :

- Cocher « toujours ambitieux » rapporte **+49 %** de points par rapport à une conduite comme l'IA.
- La moitié vient du dépassement de la cible par une ambitieuse réussie. **On n'y touche pas ici** : c'est ce que vous avez validé en D-327.
- L'autre moitié vient du hasard du pari : à gain moyen égal, le tirage réussite / échec rapporte +23 % au lieu de +6 %.

## 2. Pourquoi un échec ne coûte presque rien aujourd'hui (vérifié dans le code)

1. À la fin de la conception, on tire réussite ou échec (`conception.ts`, `PARI_EVOLUTION`).
   - Réussite : gain × 2 à 3,5 selon l'âge du règlement.
   - Échec : gain × 0,3. **La pièce reste un peu meilleure que l'ancienne.**
2. Le responsable du pôle estime aussitôt la nouvelle version, avec une petite erreur. Un échec se voit donc **avant** de fabriquer quoi que ce soit.
3. Le joueur comme l'IA ne fabriquent que les versions estimées meilleures que celle qui roule.

Résultat : un échec ne coûte que le temps et l'argent de conception. On ne fabrique pas la pièce ratée, et l'on ne roule jamais avec. Les bonnes surprises restent sur la voiture, les mauvaises disparaissent sans trace. C'est pour cela que parier tout le temps est gagnant.

**Conséquence importante** : il ne suffit pas de rendre l'échec plus mauvais (gain négatif). Tant qu'il se voit avant la fabrication, personne ne le fabrique, et il ne coûte toujours que du temps. Il faut changer **le moment où l'on apprend l'échec**.

## 3. Proposition recommandée : « le verdict tombe en piste »

C'est ce qui se passe en vrai : une écurie apporte un gros paquet d'évolutions, et c'est en piste qu'elle découvre s'il fonctionne. S'il ne fonctionne pas, elle revient à l'ancienne version, avec la saison déjà entamée.

### 3.1 Déroulement

1. **Fin de la conception** : le pari est tiré comme aujourd'hui, mais **le résultat reste caché**.
   - Le responsable annonce une fourchette : « si le paquet fonctionne, environ X ; sinon, on peut reculer ».
   - L'estimation affichée est le gain moyen attendu (le même calcul que l'annonce du lancement, D-317).
2. **Fabrication** : comme une pièce normale (coût, délai, atelier). Il faut la fabriquer pour savoir.
3. **Premier Grand Prix avec la pièce** : le verdict tombe à la fin du week-end. Le directeur technique l'annonce : « le paquet fonctionne » ou « le paquet ne fonctionne pas, on recule ».
4. **En cas d'échec** :
   - la pièce ratée est **moins bonne que l'ancienne** : elle perd 30 % du gain d'un projet normal (`gainDeception` passe de +0,3 à −0,3, à mesurer) ;
   - la voiture a roulé **un Grand Prix** avec elle ;
   - l'argent et le temps de l'atelier sont perdus ;
   - à partir du Grand Prix suivant, l'ancienne version est remontée si elle est encore en stock. Sinon, il faut la refabriquer.
5. **En cas de réussite** : rien ne change par rapport à aujourd'hui (gain × 2 à 3,5, dépassement possible de la cible, D-327).

### 3.2 Ce que coûte un échec, au total

- le temps de conception (deux fois un projet normal, comme aujourd'hui) ;
- l'argent de la fabrication ;
- un Grand Prix couru avec une pièce moins bonne ;
- le retour à l'ancienne version, qui prend du stock ou une nouvelle fabrication.

Le pari devient un vrai risque : le joueur qui parie à chaque fois accumulera aussi les week-ends ratés.

### 3.3 L'IA

Mêmes règles, mêmes informations (règle du projet D-012) :
- elle voit la même estimation moyenne ;
- elle fabrique si cette estimation dépasse la pièce qui roule, comme aujourd'hui ;
- elle remonte l'ancienne version après un échec, comme le joueur.

Sa probabilité de choisir l'ambitieuse dépend déjà du gain moyen attendu. Avec un échec négatif, ce gain moyen baisse. L'IA en choisira donc un peu moins qu'aujourd'hui (16 % des projets). C'est à mesurer.

### 3.4 Écrans

- Conception terminée, ambitieuse : « Paquet ambitieux prêt : verdict en piste. Si ça marche, environ X ; sinon, recul d'environ Y. »
- Après le premier Grand Prix avec la pièce : message du directeur technique, avec le choix proposé (garder ou remonter l'ancienne).
- L'écran de lancement (D-317) affiche l'espérance avec un échec négatif.

### 3.5 Sauvegarde

Un champ nouveau sur la pièce (« verdict en attente »). Le format de sauvegarde change, avec une migration et un test : les pièces des anciennes parties sont considérées comme déjà jugées.

## 4. Autres options, plus simples, moins bonnes

- **Échec qui fatigue le pôle et retarde le projet suivant.** Facile à coder et à régler, mais sans lien clair avec ce qui se passe en vrai, et le joueur ne le voit pas sur la voiture.
- **Échec qui fait reculer la pièce, sans cacher le résultat.** **Inefficace**, voir le § 2 : la pièce ratée se voit, personne ne la fabrique, et l'échec ne coûte toujours que du temps.

## 5. Mesure prévue (D-076)

1. **Banc court**, comme le calcul B : 16 graines × 3 écuries × 2 conduites × 10 saisons, référence identique (mêmes graines, même code de départ). Variantes :
   - verdict en piste avec un échec à −0,3 ;
   - verdict en piste avec un échec à 0 (pour séparer l'effet du verdict caché de celui du recul).
2. **Objectif** : avantage de « toujours » sur l'IA à +10 % au plus, sans que l'IA abandonne l'ambitieuse.
3. Tous les indicateurs suivis seront présentés : points, rang, indice des voitures, part d'ambitieuses (IA et « toujours »), paris réussis, pièces au-delà de la cible, week-ends courus avec une pièce ratée.
4. Si le banc est bon : **campagne de 30 graines × 10 saisons** pour l'écart entre les voitures (déjà jugé trop serré, D-327) et les séries de titres. Votre priorité reste d'éviter les dynasties.

## 6. Ce qui ne change pas

- Le dépassement de la cible par une ambitieuse réussie (D-327).
- Les multiplicateurs de réussite et la chance de réussite (D-273, D-317). Ils pourront être revus à la grande campagne d'équilibrage.
- Les projets normaux.

## 7. Questions au porteur

1. Le principe « le verdict tombe en piste » vous va-t-il ? (recommandé : oui)
2. Le verdict tombe-t-il à la fin du premier Grand Prix avec la pièce, ou dès les essais libres ? (recommandé : fin du Grand Prix. Avec les essais libres, on pourrait remonter l'ancienne version avant les qualifications, et l'échec ne coûterait presque plus rien.)
3. Après un échec, le joueur choisit-il de remonter l'ancienne version, ou c'est automatique ? (recommandé : proposé par le directeur technique, fait automatiquement si le domaine est délégué)

## 8. Réponses du porteur (15/12/2026)

1. Principe « le verdict tombe en piste » : **oui**.
2. Moment du verdict : **dès les essais libres** du premier Grand Prix avec la pièce (contre la recommandation, qui était la fin du Grand Prix).
3. Retour à l'ancienne version : **proposé par le directeur technique**, automatique si le domaine est délégué.

Conséquences du choix 2, à vérifier par la mesure :
- Une pièce ratée peut être retirée avant les qualifications, si l'ancienne version est en stock. L'échec coûte alors la fabrication, le temps de l'atelier et les essais libres, mais pas le résultat du Grand Prix.
- Le recul de la pièce ratée (−0,3) ne joue presque plus : on ne roule avec elle qu'en essais libres.
- **Risque** : le coût de l'échec peut rester trop faible pour ramener l'avantage de « toujours » sous +10 %. Le banc le dira. Si c'est le cas, je reviendrai avec le chiffre et une proposition (par exemple : remontage impossible avant le Grand Prix suivant, ou fabrication plus chère pour un paquet ambitieux).
- Le § 3.1 point 3 s'entend donc « à la fin des essais libres », et le § 3.2 « un Grand Prix couru avec une pièce moins bonne » devient « des essais libres, et le Grand Prix si l'ancienne version n'est plus en stock ».
