/**
 * Réaction aux moments importants pendant une séance regardée (D-205) : repasser en x1, mettre en pause ou ne rien changer.
 * Bilan joueur n°2 (30/11 : « la course repasse sans arrêt en x1, même réglée au plus rapide ») : le choix est retenu d'une séance à
 * l'autre (préférence de ce navigateur) et vaut aussi pour les qualifications (avant : toujours x1, sans choix). Interface seulement.
 */
export type ReactionMoment = 'x1' | 'pause' | 'rien';
const CLE = 'apex.reactionMoment';

export function lireReaction(): ReactionMoment {
  try {
    const v = localStorage.getItem(CLE);
    return v === 'pause' || v === 'rien' || v === 'x1' ? v : 'x1';
  } catch { return 'x1'; }
}

export function ecrireReaction(r: ReactionMoment): void {
  try { localStorage.setItem(CLE, r); } catch { /* stockage indisponible : le choix vaut pour cette séance */ }
}

/** Liste déroulante du choix, commune à la course et aux qualifications. */
export function ChoixReaction({ valeur, changer }: { valeur: ReactionMoment; changer: (r: ReactionMoment) => void }) {
  return (
    <label class="champ">Moments importants <select value={valeur} onChange={(v) => { const r = (v.target as HTMLSelectElement).value as ReactionMoment; ecrireReaction(r); changer(r); }}>
      <option value="x1">repasser en x1</option><option value="pause">mettre en pause</option><option value="rien">ne rien changer</option>
    </select></label>
  );
}
