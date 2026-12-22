/**
 * Lot 1 du mode autonome (D-354) — carte « Ce qu'on attend de vous » : conseil, propriétaire et président réunis, avec l'enjeu et la
 * raison de chaque cible (audit du testeur v1.99.15, § 5 : deux objectifs semblaient se contredire). Affichage seulement.
 */
import { attentesSaison, type Monde } from '../../engine';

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
