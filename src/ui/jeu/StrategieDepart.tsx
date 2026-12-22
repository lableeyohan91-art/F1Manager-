/**
 * D-208 — choix de la stratégie d'un pilote avant le départ : cartes du stratège (sa recommandation, 1 arrêt, 2 arrêts, avec son coût
 * estimé) et éditeur libre (composé et tours de chaque relais). L'écran ne calcule rien : propositions et validation viennent du moteur,
 * le choix passe par la commande commune `course.strategie`.
 */
import { useState } from 'preact/hooks';
import { motifStrategie, resumeTrains, strategiesProposees, type ApercuCourse } from '../../engine';

const LIB: Record<string, string> = { tendre: 'Tendres', moyen: 'Moyens', dur: 'Durs', intermediaire: 'Intermédiaires', pluie: 'Pluie' };
const COMPOSES = ['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'];
const RELAIS_MAX = 4;

/** D-320 : pourquoi le stratège préfère sa recommandation à la plus rapide affichée. */
export const RAISON_STRATEGIE: Record<string, string> = {
  'plan-ecurie': 'il reprend le plan de l’autre voiture de l’écurie',
  offensif: 'choix offensif de l’écurie',
  prudent: 'choix prudent de l’écurie',
  'fond-grille': 'départ en pneus durs depuis le fond de grille',
  appreciation: 'son appréciation de la course (un stratège plus compétent se trompe moins)',
};

export function StrategieDepart({ a, id, choisie, choisir }: { a: ApercuCourse; id: string; choisie?: { composes: string[]; relais: number[] }; choisir: (s: { composes: string[]; relais: number[] } | null) => void }) {
  const cartes = strategiesProposees(a, id);
  const v = a.etat.voitures[id]!;
  const pt = a.partants.find((x) => x.id === id)?.trains;
  const trains = pt ? resumeTrains(pt) : null;
  const [edition, setEdition] = useState<{ composes: string[]; relais: number[] }>(() => ({ composes: [...v.composes], relais: [...v.plan] }));
  const motif = motifStrategie(a.tours, edition.composes, edition.relais, a.pluie);
  const total = edition.relais.reduce((s, x) => s + x, 0);
  const texte = (s: { composes: string[]; relais: number[] }) => s.composes.map((c, i) => `${LIB[c] ?? c} ${s.relais[i]} t.`).join(' → ');
  const maj = (i: number, champ: 'composes' | 'relais', val: string) => setEdition((x) => {
    const n = { composes: [...x.composes], relais: [...x.relais] };
    if (champ === 'composes') n.composes[i] = val; else n.relais[i] = Math.max(1, Math.round(Number(val) || 0));
    return n;
  });
  return (
    <details class="strategie-depart" open>
      <summary><strong>Stratégie de départ</strong> <span class="muted petit">{choisie ? `votre choix : ${texte(choisie)}` : 'celle de l’équipe (aucun choix)'}</span></summary>
      <div class="cartes-strategie">
        {cartes.map((c) => (
          <button key={c.nom} class="carte-strategie" onClick={() => { setEdition({ composes: c.composes, relais: c.relais }); choisir({ composes: c.composes, relais: c.relais }); }}>
            <strong>{c.nom}</strong><span>{texte(c)}</span>
            <span class="muted petit">{c.ecartS <= 0.05 ? 'la plus rapide selon le stratège' : `≈ +${c.ecartS.toLocaleString('fr-FR')} s selon le stratège`}</span>
            {c.raison && <span class="muted petit">Pourquoi : {RAISON_STRATEGIE[c.raison]}</span>}
          </button>
        ))}
      </div>
      <p class="muted petit">Estimations du stratège avec sa propre estimation de l’usure (elle peut se tromper). Le trafic n’y est compté qu’à peu près : un forfait par arrêt, plus cher là où l’on double mal ; l’usure plus forte derrière une autre voiture n’est pas comptée. Les vrais écarts sont souvent plus grands qu’affiché.</p>
      {trains && <p class="muted petit">Trains secs restants : {Object.entries(trains).filter(([c]) => c !== 'intermediaire' && c !== 'pluie').map(([c, x]) => `${LIB[c] ?? c} ${x.neufs} neuf${x.neufs > 1 ? 's' : ''}${x.uses.length ? ` + ${x.uses.length} usé${x.uses.length > 1 ? 's' : ''} (${x.uses.join(', ')} tours)` : ''}`).join(' · ')}. Un arrêt monte le train le moins usé du composé ; sans train neuf, un usé (plus lent, falaise plus proche). Pneus de pluie : toujours disponibles.</p>}
      <div class="editeur-strategie">
        {edition.composes.map((c, i) => (
          <span key={i} class="relais">
            Relais {i + 1} <select value={c} onChange={(x) => maj(i, 'composes', (x.target as HTMLSelectElement).value)}>{COMPOSES.map((k) => <option key={k} value={k}>{LIB[k]}</option>)}</select>
            <input type="number" class="num" min={1} max={a.tours} value={edition.relais[i]} onChange={(x) => maj(i, 'relais', (x.target as HTMLInputElement).value)} /> t.
          </span>
        ))}
        {edition.composes.length < RELAIS_MAX && <button class="btn petit" onClick={() => setEdition((x) => ({ composes: [...x.composes, 'dur'], relais: [...x.relais, 10] }))}>+ relais</button>}
        {edition.composes.length > 1 && <button class="btn petit" onClick={() => setEdition((x) => ({ composes: x.composes.slice(0, -1), relais: x.relais.slice(0, -1) }))}>− relais</button>}
        <span class={`petit ${total === a.tours ? 'muted' : ''}`}>{total} / {a.tours} tours</span>
        <button class="btn principal petit" disabled={!!motif} title={motif ?? ''} onClick={() => choisir(edition)}>Choisir</button>
        {choisie && <button class="btn petit" onClick={() => choisir(null)}>Revenir à celle de l’équipe</button>}
      </div>
      {motif && <p class="muted petit">{motif}</p>}
    </details>
  );
}
