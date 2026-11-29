/**
 * Habillage (29/11) — dépêches des médias : après une simulation, les articles marquants de la période (ceux qui parlent de l'écurie du
 * joueur, ou les grands titres) s'affichent un à un, comme un fil d'actualité. Affichage seulement : les articles viennent du moteur.
 */
import { useState } from 'preact/hooks';
import { articles, ecurieDuJoueur, medias, table, TABLES, texteArticle, type Article, type Media, type Monde, type Personne } from '../../engine';

export interface Depeche { titre: string; texte: string; media: string; type: string; date: string }

/** Les dépêches à montrer : articles parus depuis `avant` (identifiants déjà vus), au plus 3, les plus importants d'abord. */
export function nouvellesDepeches(m: Monde, avant: Set<string>): Depeche[] {
  const e = ecurieDuJoueur(m);
  const nous = new Set<string>(e ? [e, ...(Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.ecurie === e && p.statut === 'actif').map((p) => p.id)] : []);
  const ms = new Map((medias(m) as Media[]).map((x) => [x.id, x]));
  return (articles(m) as Article[])
    .filter((a) => !avant.has(a.id) && (a.importance >= 4 || (a.importance >= 2 && a.sujets.some((x) => nous.has(x)))))
    .sort((a, b) => b.importance - a.importance || (a.id < b.id ? 1 : -1))
    .slice(0, 3)
    .map((a) => {
      const md = ms.get(a.media);
      const t = texteArticle(a);
      return { titre: a.titre, texte: t !== a.titre ? t : '', media: md?.nom ?? 'Presse', type: md?.type ?? 'reference', date: `${a.date.annee} · sem. ${a.date.semaine}` };
    });
}

/** Initiales du média, en guise de logo (aucun logo réel). */
const logo = (nom: string) => nom.split(/\s+/).filter((x) => x.length > 2 || /^[A-Z]/.test(x)).map((x) => x[0]!.toUpperCase()).join('').slice(0, 4) || nom.slice(0, 3).toUpperCase();

export function Depeches({ liste, fermer }: { liste: Depeche[]; fermer: () => void }) {
  const [i, setI] = useState(0);
  const d = liste[i];
  if (!d) return null;
  const suivant = () => (i + 1 < liste.length ? setI(i + 1) : fermer());
  return (
    <div class="depeches" onClick={suivant} role="dialog" aria-label="Dépêches des médias">
      <div key={i} class={`depeche ${d.type}`} onClick={(x) => x.stopPropagation()}>
        <div class="depeche-source"><span class="depeche-logo">{logo(d.media)}</span><strong>{d.media}</strong><small>{d.date}</small></div>
        <div class="depeche-corps">
          <h3>{d.titre}</h3>
          {d.texte && <p>{d.texte}</p>}
          <div class="depeche-pied">
            <span class="muted petit">{i + 1} / {liste.length}</span>
            <span class="actions">
              {i + 1 < liste.length && <button class="btn" onClick={fermer}>Tout passer</button>}
              <button class="btn principal" onClick={suivant}>{i + 1 < liste.length ? 'Suivante' : 'Continuer'}</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
