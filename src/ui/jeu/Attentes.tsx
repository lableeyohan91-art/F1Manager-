/**
 * Lot 1 du mode autonome (D-354) — carte « Ce qu'on attend de vous » : conseil, propriétaire et président réunis, avec l'enjeu et la
 * raison de chaque cible (audit du testeur v1.99.15, § 5 : deux objectifs semblaient se contredire). Affichage seulement.
 */
import { attentesSaison, bulletinMiSaison, rangConstructeursActuel, rangTexte, debriefRecent, duelChampionnat, type Monde } from '../../engine';
import { nom, nomCircuit, nomEcurie, personne } from './partie';

const lib = (p: number) => (p === 1 ? 'le titre' : `${p}e ou mieux`);
/** Rang au féminin (place, voiture) : « 1re », « 2e ». */
const rangF = (p: number) => `${p}${p === 1 ? 're' : 'e'}`;

export function CarteAttentes({ m, ecurie }: { m: Monde; ecurie: string }) {
  const liste = attentesSaison(m, ecurie);
  if (!liste.length) return null;
  const trie = [...liste].sort((a, b) => Number(b.grave) - Number(a.grave));
  const rang = rangConstructeursActuel(m, ecurie);
  const sources = new Set(liste.map((a) => a.source));
  const note = [
    'Seul le conseil peut vous renvoyer.',
    sources.has('sponsor') ? 'Le sponsor titre ne juge que ses clauses ; il peut partir, pas vous renvoyer.' : '',
    sources.size > 1 ? `Les cibles diffèrent parce qu’elles ne partent pas du même point : ${[sources.has('proprietaire') && 'votre dernier classement pour le propriétaire', sources.has('president') && 'les moyens au début de son plan pour le président', 'les moyens hérités à votre arrivée pour le conseil'].filter(Boolean).join(', ')}.` : '',
  ].join(' ');
  return (
    <div class="carte pleine attentes">
      <h3>Ce qu’on attend de vous</h3>
      <ul class="liste-attentes">
        {trie.map((a) => (
          <li key={a.source} class={a.grave ? 'attente-grave' : ''}>
            <strong>{a.qui}</strong>
            {a.place ? <> : {lib(a.place)} en {a.annee}</> : a.source === 'sponsor' ? <> : objectifs de course (voir les enjeux)</> : <> : pas d’exigence cette saison</>}
            {a.etat && <span class={`petit ${a.etat === 'atteint' ? 'note-bon' : 'note-mauvais'}`}> · {a.etat === 'atteint' ? 'en bonne voie' : 'en retard'}{rang ? ` (actuellement ${rangTexte(rang)})` : ''}</span>}
          </li>
        ))}
      </ul>
      <details class="petit details-attentes">
        <summary>Enjeux et raisons</summary>
        {trie.map((a) => (
          <p key={a.source}><strong>{a.qui}</strong> : {a.enjeu} {a.raison}</p>
        ))}
        <p class="muted">{note}</p>
      </details>
    </div>
  );
}

/**
 * Lot 5 du mode autonome (D-355) — « Rival au championnat » : l'écurie juste devant (ou, en tête, celle qui vous suit), l'écart de points
 * et son évolution sur les dernières courses. Affichage seulement.
 */
const pts = (x: number) => `${Math.abs(x)} pt${Math.abs(x) > 1 ? 's' : ''}`;
const signe = (x: number) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0');

export function CarteDuel({ m, ecurie }: { m: Monde; ecurie: string }) {
  const d = duelChampionnat(m, ecurie);
  if (!d) return null;
  const nom = nomEcurie(m, d.rival);
  const max = Math.max(5, ...d.historique.map((h) => Math.abs(h.ecart)));
  const titre = d.ecart === 0
    ? `${rangTexte(d.rang)}, à égalité de points avec ${nom} (${rangTexte(d.devant ? d.rang - 1 : d.rang + 1)})`
    : d.devant ? `${rangTexte(d.rang)}, à ${pts(d.ecart)} de ${nom} (${rangTexte(d.rang - 1)})` : `En tête, ${nom} à ${pts(d.ecart)} derrière`;
  const premier = d.historique[0];
  const tendance = premier && d.historique.length > 1 ? d.ecart - premier.ecart : 0;
  const libelle = `Écart de points avec ${nom} après chaque manche : ${d.historique.map((h) => `manche ${h.manche} ${signe(h.ecart)}`).join(', ')}`;
  return (
    <div class="carte pleine duel">
      <h3>Rival au championnat</h3>
      <p><strong>{titre}</strong></p>
      <div class="duel-barres" role="img" aria-label={libelle}>
        {d.historique.map((h) => (
          <div key={h.manche} class="duel-barre">
            <em>{signe(h.ecart)}</em>
            <span class={h.ecart >= 0 ? 'duel-plus' : 'duel-moins'} style={{ height: `${Math.round((Math.abs(h.ecart) / max) * 100)}%` }} />
            <small>M{h.manche}</small>
          </div>
        ))}
      </div>
      <p class="muted petit">Écart de points avec {nom} après chaque manche (+ : vous devant).</p>
      {d.dernier && <p class="petit">Dernier Grand Prix : vous {pts(d.dernier.nous)}, {nom} {pts(d.dernier.lui)}.{premier && d.historique.length > 1 ? ` Depuis la manche ${premier.manche}, l’écart a ${tendance > 0 ? `tourné en votre faveur de ${pts(tendance)}` : tendance < 0 ? `tourné en sa faveur de ${pts(tendance)}` : 'peu bougé'}.` : ''}</p>}
      {d.restantes > 0 && <p class="muted petit">Encore {d.restantes} course{d.restantes > 1 ? 's' : ''}, jusqu’à {d.enJeu} points en jeu par écurie.</p>}
    </div>
  );
}

/** Lot 5 du mode autonome (D-356) — débrief du directeur sportif après le dernier Grand Prix (deux semaines). Affichage seulement. */
export function CarteDebrief({ m, ecurie }: { m: Monde; ecurie: string }) {
  const d = debriefRecent(m, ecurie);
  if (!d) return null;
  return (
    <div class="carte pleine debrief">
      <h3>Débrief · {nomCircuit(m, d.circuit)}</h3>
      {d.auteur && <p class="muted petit">{d.auteur}, directeur sportif</p>}
      <ul class="liste-debrief">{d.phrases.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </div>
  );
}

/** Lot 5 du mode autonome (D-358) — bulletin de mi-saison, trois semaines après la course qui passe la moitié du calendrier. */
export function CarteMiSaison({ m, ecurie }: { m: Monde; ecurie: string }) {
  const b = bulletinMiSaison(m, ecurie);
  if (!b) return null;
  const v = (x: number) => `${x >= 0 ? '+' : ''}${x.toFixed(1).replace('.', ',')}`;
  const sens = b.voiture.maintenant < b.voiture.debut ? 'note-bon' : b.voiture.maintenant > b.voiture.debut ? 'note-mauvais' : '';
  return (
    <div class="carte pleine mi-saison">
      <h3>Bulletin de mi-saison {b.annee}</h3>
      <p><strong>{rangTexte(b.rang)}</strong> au championnat constructeurs avec {b.points} points, après {b.manches} courses sur {b.total}.</p>
      <p>Voiture : <span class={sens}>{b.voiture.debut === 1 ? 'la plus rapide' : `${rangF(b.voiture.debut)} plus rapide`} au début de saison, {b.voiture.maintenant === 1 ? 'la plus rapide' : rangF(b.voiture.maintenant)} aujourd’hui</span>. Progrès depuis le début de saison {v(b.progres)} points d’indice (moyenne de la grille {v(b.progresGrille)}), {b.rangProgres === 1 ? 'le meilleur de la grille' : `${rangTexte(b.rangProgres)} progrès de la grille`}.</p>
      <ul class="liste-debrief">{b.pilotes.map((p) => <li key={p.pilote}>{nom(personne(m, p.pilote))} : {p.points} points{p.meilleur ? `, meilleur résultat ${p.meilleur}${p.meilleur === 1 ? 're' : 'e'} place` : ', aucune arrivée'}</li>)}</ul>
      <p class="muted petit">{b.progres < b.progresGrille ? 'La voiture progresse moins vite que la grille : regardez « Ce que ferait votre directeur technique » (Technique → Projets) et vos recherches.' : 'La voiture progresse au moins aussi vite que la grille.'}</p>
    </div>
  );
}
