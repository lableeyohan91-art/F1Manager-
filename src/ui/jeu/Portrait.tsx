/**
 * Portraits (30/11, porteur : « OK, mais les nextgen ? ») — visages génériques inventés (ChatGPT, docs/echanges/prompts-portraits.md),
 * réutilisés : chaque personne, y compris celles créées au fil des saisons, reçoit toujours le même visage (choisi d'après son
 * identifiant), parmi les pilotes ou parmi le personnel selon son poste. Affichage seulement. Sans images : le casque.
 */
import type { Personne } from '../../engine';

/**
 * Numéros des visages disponibles dans public/images/portraits/ (pilote-01.webp…, personnel-01.webp…). Vides : casque.
 * Pilotes : 01 à 05 sont des visages de femmes, 06 à 17 d'hommes (porteur, 30/11). Le jeu n'a pas encore de sexe des personnes et les
 * prénoms de la grille sont masculins : seuls les visages d'hommes sont utilisés (porteur : pas de femmes pour l'instant).
 * Personnel : 7 visages d'hommes, ingénieurs et directeurs (porteur, 30/11).
 */
const PILOTES: number[] = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
const PERSONNEL: number[] = [1, 2, 3, 4, 5, 6, 7];

const hache = (x: string) => { let h = 11; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

export function imagePortrait(p: Pick<Personne, 'id' | 'poste'>): string | null {
  const pilote = p.poste.startsWith('pilote');
  const l = pilote ? PILOTES : PERSONNEL;
  if (!l.length) return null;
  const n = l[hache(p.id) % l.length]!;
  return `${import.meta.env.BASE_URL}images/portraits/${pilote ? 'pilote' : 'personnel'}-${String(n).padStart(2, '0')}.webp`;
}

/** Portrait rond (ou casque), à la couleur de l'écurie. */
export function Portrait({ p, couleur, taille = 40 }: { p: Pick<Personne, 'id' | 'poste'> | undefined; couleur?: string; taille?: number }) {
  const img = p ? imagePortrait(p) : null;
  const style = { width: `${taille}px`, height: `${taille}px`, borderColor: couleur ?? 'var(--line)' };
  return img ? <img class="portrait" src={img} alt="" style={style} loading="lazy" /> : <span class="portrait casque" style={{ ...style, fontSize: `${taille * 0.55}px` }} aria-hidden="true">⛑</span>;
}
