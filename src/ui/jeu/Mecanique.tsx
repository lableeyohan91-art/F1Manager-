/**
 * D-245 — moteur, partie électrique et boîte d'une voiture : jauge de vie de l'élément monté, éléments utilisés sur le quota, anciens
 * éléments remontables, et les choix (monter un neuf, remonter un ancien) par la commande commune `mecanique.monter`. Affichage
 * seulement : les règles (pénalité, coût, risque) viennent du moteur.
 */
import { useState } from 'preact/hooks';
import { estDelegue, lireMeca, penaliteSiNeuf, usureActive } from '../../engine';
import { MECANIQUE, TYPES_MECA } from '../../engine/balance/monoplaces';
import { commander, ecurieJoueur, type Partie } from './partie';

const couleurVie = (x: number) => (x >= MECANIQUE.seuilPerte ? 'var(--green)' : x >= MECANIQUE.seuilRisque ? 'var(--yellow)' : 'var(--accent)');

export function BlocMecanique({ partie, voiture }: { partie: Partie; voiture: number }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, setMsg] = useState('');
  if (!usureActive(m)) return null;
  const v = lireMeca(m, e, voiture);
  const delegue = estDelegue(m, e, 'recherche');
  const agir = (element: string, unite: number | 'neuf') => {
    const r = commander(partie, 'mecanique.monter', { ecurie: e.id, voiture, element, unite });
    setMsg(r.ok ? 'Élément monté.' : `⛔ ${r.motif ?? 'Refusé.'}`);
  };
  return (
    <div class="meca">
      <h4>Moteur, électrique et boîte</h4>
      {TYPES_MECA.map((t) => {
        const d = MECANIQUE.types[t];
        const liste = v?.elements[t] ?? [1], monte = v?.monte[t] ?? 0, vie = liste[monte] ?? 1;
        const pen = penaliteSiNeuf(m, e, voiture, t);
        return (
          <div key={t} class="meca-ligne">
            <span class="meca-nom">{d.libelle}</span>
            <span class="barre meca-barre"><span style={{ width: `${Math.round(vie * 100)}%`, background: couleurVie(vie) }} /></span>
            <span class="meca-vie" style={{ color: couleurVie(vie) }}>{Math.round(vie * 100)} %</span>
            <span class={`petit ${liste.length > d.quota ? 'alerte' : 'muted'}`}>{liste.length}/{d.quota} utilisés</span>
            {!delegue && (
              <span class="meca-actions">
                {liste.map((x, i) => (i !== monte && x > 0 ? <button key={i} class="btn petit" title="Remonter cet élément déjà utilisé (sans pénalité)" onClick={() => agir(t, i + 1)}>n° {i + 1} ({Math.round(x * 100)} %)</button> : null))}
                <button class={`btn petit ${vie < MECANIQUE.seuilRisque ? 'principal' : ''}`} onClick={() => agir(t, 'neuf')}>Neuf{pen ? ` (−${pen} places)` : ''}</button>
              </span>
            )}
          </div>
        );
      })}
      <p class="muted petit">Sous {Math.round(MECANIQUE.seuilPerte * 100)} % : la voiture perd du temps ; sous {Math.round(MECANIQUE.seuilRisque * 100)} % : le risque de panne monte fortement. Au-delà du quota, un élément neuf coûte {MECANIQUE.penalitePremiere} places sur la grille (puis {MECANIQUE.penaliteSuivante}) et de l'argent ; un ancien élément se remonte sans pénalité.{delegue ? ' La technique est déléguée : votre ingénieur change les éléments lui-même.' : ''}{v?.penalite ? ` Pénalité au prochain départ : ${v.penalite} places.` : ''}</p>
      {msg && <p class="petit">{msg}</p>}
    </div>
  );
}
