/**
 * Tuiles de chiffres clés et barres de montants (11/12/2026) : même langage visuel que les cartes du marché
 * (gros chiffre coloré, libellé court, détail en petit) pour l'accueil et les finances.
 */
import type { ComponentChildren } from 'preact';
import { meur } from './partie';

export type Ton = 'bon' | 'moyen' | 'mauvais' | 'neutre';

export function Tuile({ titre, valeur, ton = 'neutre', sous, onClick }: { titre: string; valeur: ComponentChildren; ton?: Ton; sous?: ComponentChildren; onClick?: () => void }) {
  return (
    <div class={`tuile ton-${ton} ${onClick ? 'cliquable' : ''}`} onClick={onClick}>
      <span class="tuile-titre">{titre}</span>
      <strong class="tuile-valeur">{valeur}</strong>
      {sous !== undefined && <span class="tuile-sous">{sous}</span>}
    </div>
  );
}

export function Tuiles({ children }: { children: ComponentChildren }) {
  return <div class="tuiles">{children}</div>;
}

/** Montants en barres horizontales, du plus gros au plus petit ; les montants nuls sont omis. */
export function BarresMontants({ lignes, ton }: { lignes: { libelle: string; montant: number }[]; ton: 'recette' | 'depense' }) {
  const vues = lignes.filter((l) => Math.abs(l.montant) >= 0.05).sort((a, b) => b.montant - a.montant);
  const max = Math.max(...vues.map((l) => l.montant), 0);
  if (!vues.length) return <p class="muted petit">Rien depuis janvier.</p>;
  return (
    <ul class="barres-montants">
      {vues.map((l) => (
        <li key={l.libelle}>
          <span class="bm-lib">{l.libelle}</span>
          <span class="bm-barre"><span class={`bm-rempli ${ton}`} style={{ width: `${max > 0 ? Math.max(2, (100 * l.montant) / max) : 0}%` }} /></span>
          <span class="bm-val num">{meur(l.montant)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Jauge du plafond : déjà dépensé, à venir, marge restante (ou dépassement). */
export function JaugePlafond({ montant, depense, aVenir }: { montant: number; depense: number; aVenir: number }) {
  const total = Math.max(montant, depense + aVenir);
  const p = (x: number) => `${total > 0 ? (100 * Math.max(0, x)) / total : 0}%`;
  const marge = montant - depense - aVenir;
  return (
    <div class="jauge-plafond">
      <div class="jp-barre">
        <span class="jp-depense" style={{ width: p(depense) }} />
        <span class={`jp-avenir ${marge < 0 ? 'depasse' : ''}`} style={{ width: p(aVenir) }} />
        {marge < 0 && <span class="jp-trait" style={{ left: p(montant) }} />}
      </div>
      <div class="jp-legende petit">
        <span><i class="jp-depense" /> dépensé {meur(depense)}</span>
        <span><i class="jp-avenir" /> à venir {meur(aVenir)}</span>
        <span class={marge < 0 ? 'note-mauvais' : 'note-bon'}>{marge < 0 ? `dépassement ${meur(-marge)}` : `marge ${meur(marge)}`}</span>
      </div>
    </div>
  );
}
