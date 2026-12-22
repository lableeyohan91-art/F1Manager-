/**
 * Lot 1 du mode autonome (D-354) — carte « Ce qu'on attend de vous » : conseil, propriétaire et président réunis, avec l'enjeu et la
 * raison de chaque cible (audit du testeur v1.99.15, § 5 : deux objectifs semblaient se contredire). Affichage seulement.
 */
import { attentesSaison, debriefRecent, duelChampionnat, type Monde } from '../../engine';
import { nomEcurie } from './partie';

const lib = (p: number) => (p === 1 ? 'le titre' : `${p}e ou mieux`);

export function CarteAttentes({ m, ecurie }: { m: Monde; ecurie: string }) {
  const liste = attentesSaison(m, ecurie);
  if (!liste.length) return null;
  const trie = [...liste].sort((a, b) => Number(b.grave) - Number(a.grave));
  return (
    <div class="carte pleine attentes">
      <h3>Ce qu’on attend de vous</h3>
      <ul class="liste-attentes">
        {trie.map((a) => (
          <li key={a.source} class={a.grave ? 'attente-grave' : ''}>
            <div>
              <strong>{a.qui}</strong>
              {a.place ? <> : {lib(a.place)} en {a.annee}</> : <> : pas d’exigence cette saison</>}
              {a.etat && <span class={`petit ${a.etat === 'atteint' ? 'note-bon' : 'note-mauvais'}`}> · {a.etat === 'atteint' ? 'en bonne voie' : 'en retard'}</span>}
            </div>
            <div class="petit">{a.enjeu}</div>
            <details class="petit muted"><summary>Pourquoi cette cible ?</summary>{a.raison}</details>
          </li>
        ))}
      </ul>
      <p class="muted petit">Seul le conseil peut vous renvoyer. Les cibles diffèrent parce qu’elles ne partent pas du même point : votre dernier classement pour le propriétaire, vos moyens à votre arrivée pour le président, vos moyens actuels pour le conseil.</p>
    </div>
  );
}

/**
 * Lot 5 du mode autonome (D-355) — « Duel au championnat » : l'écurie juste devant (ou, en tête, celle qui vous suit), l'écart de points
 * et son évolution sur les dernières courses. Affichage seulement.
 */
export function CarteDuel({ m, ecurie }: { m: Monde; ecurie: string }) {
  const d = duelChampionnat(m, ecurie);
  if (!d) return null;
  const nom = nomEcurie(m, d.rival);
  const pts = (x: number) => `${x > 0 ? '+' : ''}${x} pt${Math.abs(x) > 1 ? 's' : ''}`;
  const max = Math.max(1, ...d.historique.map((h) => Math.abs(h.ecart)));
  const titre = d.devant
    ? `${d.rang}e, à ${Math.abs(d.ecart)} pt${Math.abs(d.ecart) > 1 ? 's' : ''} de ${nom} (${d.rang - 1}e)`
    : `En tête, ${nom} à ${d.ecart} pt${d.ecart > 1 ? 's' : ''} derrière`;
  const premier = d.historique[0];
  const tendance = premier && d.historique.length > 1 ? d.ecart - premier.ecart : 0;
  return (
    <div class="carte pleine duel">
      <h3>Duel au championnat</h3>
      <p><strong>{titre}</strong></p>
      <div class="duel-barres" aria-label="Écart de points après les dernières courses">
        {d.historique.map((h) => (
          <div key={h.manche} class="duel-barre" title={`Manche ${h.manche} : ${pts(h.ecart)}`}>
            <span class={h.ecart >= 0 ? 'duel-plus' : 'duel-moins'} style={{ height: `${Math.round((Math.abs(h.ecart) / max) * 100)}%` }} />
            <small>{h.manche}</small>
          </div>
        ))}
      </div>
      {d.dernier && <p class="petit">Dernier Grand Prix : vous {d.dernier.nous} pts, {nom} {d.dernier.lui} pts.{premier && d.historique.length > 1 ? ` Sur ${d.historique.length} courses, l’écart a ${tendance > 0 ? `tourné en votre faveur de ${tendance} pts` : tendance < 0 ? `tourné en sa faveur de ${-tendance} pts` : 'peu bougé'}.` : ''}</p>}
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
      <h3>Débrief{d.auteur ? ` de ${d.auteur}` : ''}, directeur sportif</h3>
      <ul class="liste-debrief">{d.phrases.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </div>
  );
}
