# Bilans courts du mode autonome (D-353)

## Version 1.99.21 — 22/12/2026 (en ligne)

**Ce qui change pour vous**
- **Casses** : une pièce cassée se remplace dès que l'argent restant suffit. Un moteur usé n'est remonté que s'il tient une course ;
  sinon on achète un neuf. Quand une fabrication est refusée, le message dit quoi faire.
- **« Ce qu'on attend de vous »** (accueil et Direction) : les exigences du conseil, du propriétaire, du président et du sponsor titre,
  avec ce qui se passe si on les rate. Seul le conseil peut vous renvoyer.
- **« Rival au championnat »** : l'écurie juste devant vous, l'écart de points et son évolution.
- **« Débrief »** du directeur sportif après chaque course. **« Bulletin de mi-saison »**.
- **« Ce que ferait votre directeur technique »** (Technique → Projets) : les points où vos réglages diffèrent des siens.

**Contrôles**
- Suite complète : 861 tests sur 861.
- Les nouvelles cartes ne changent rien à la simulation : même monde au bit près, sur deux graines et deux saisons.
- Casses : mesure sur 16 parties de 10 saisons. Les dynasties et les indicateurs ne bougent pas.
- L'agent interface a relu les écrans et trouvé 13 points. Corrigés avant publication : un rang faux dans la carte du rival, l'ordre
  de l'accueil sur téléphone et des textes ambigus.

**Reste ouvert**
- Remesure de la règle « usé seulement s'il tient une course » : en cours, j'ajouterai les chiffres au rapport
  `docs/rapports/d350-352/`.
- Tout ce qui précède est marqué « À RELIRE » (D-354 à D-358).

**Prochaine étape**
- Le « rendement constaté de vos projets » est codé. Il sort avec la prochaine version, car il change le format de sauvegarde.
- Ensuite : la course (lot 4). Un agent mesure circuit par circuit quelles consignes paient vraiment.
- Le travail continue sur la branche `fin-du-jeu`.
