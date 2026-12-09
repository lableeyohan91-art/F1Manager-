/**
 * Portraits (30/11, porteur : « OK, mais les nextgen ? ») — visages génériques inventés (ChatGPT, docs/echanges/prompts-portraits.md),
 * réutilisés : chaque personne, y compris celles créées au fil des saisons, reçoit toujours le même visage (choisi d'après son
 * identifiant), parmi les pilotes ou parmi le personnel selon son poste. Affichage seulement. Sans images : le casque.
 */
import type { Personne } from '../../engine';

/**
 * Visages disponibles dans public/images/portraits/ : pilote-NN / pilote-fNN, personnel-NN / personnel-fNN (f : visages de femmes).
 * Le jeu n'enregistre pas le sexe des personnes : le visage suit le prénom. Le générateur de noms (data/commun/noms.csv) mêle prénoms
 * masculins et féminins ; un prénom de la liste ci-dessous reçoit un visage de femme (porteur, 30/11 : des femmes ingénieures oui ; pas de
 * pilote femme : depuis le format 46, le générateur ne donne plus de prénom féminin à un pilote ; les visages pilote-fNN ne servent qu'aux
 * parties commencées avant).
 * Prénoms ambigus (Camille, Charlie, Jordan, Taylor, Riley, Bo, Yu, Lin, Xin, Aoi…) : visage d'homme.
 */
const VISAGES = {
  pilote: { h: [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29], f: [1, 2, 3, 4, 5] },
  personnel: { h: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17], f: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
};
export const PRENOMS_FEMININS = new Set(('Aino Ana Anna Ashley Ava Beatriz Brooke Camila Carmen Chiara Chloe Chloé Claire Clara Céline Elena Elise Ella '
  + 'Emilia Emily Emma Fernanda Fleur Freja Giulia Hannah Hina Ida Isla Jessica Julia Katharina Larissa Laura Lea Lena Lotte Louise Lucy '
  + 'Lucía Madison Magdalena Manon Marie Martina María Matilda Maëlle Mei Mia Noemi Olivia Paula Regina Ruby Sakura Sanne Sanni Sara Sofie '
  + 'Sofía Sophie Valentina Valeria Veera Ximena Yui Élodie').split(' '));

const hache = (x: string) => { let h = 11; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

type Visage = Pick<Personne, 'id' | 'poste'> & { prenom?: string; portrait?: string };

/** D-297 : visages proposés au joueur pour son manager (public/images/managers/manager-01 … manager-NN). */
export const NB_VISAGES_MANAGER = 6;
export const imageManager = (portrait: string) => `${import.meta.env.BASE_URL}images/managers/${portrait}.webp`;

export function imagePortrait(p: Visage): string | null {
  if (p.portrait) return imageManager(p.portrait);
  const metier = p.poste.startsWith('pilote') ? 'pilote' : 'personnel';
  const femme = !!p.prenom && PRENOMS_FEMININS.has(p.prenom);
  const l = VISAGES[metier][femme ? 'f' : 'h'];
  if (!l.length) return null;
  const n = l[hache(p.id) % l.length]!;
  return `${import.meta.env.BASE_URL}images/portraits/${metier}-${femme ? 'f' : ''}${String(n).padStart(2, '0')}.webp`;
}

/** Portrait rond (ou casque), à la couleur de l'écurie. */
export function Portrait({ p, couleur, taille = 40 }: { p: Visage | undefined; couleur?: string; taille?: number }) {
  const img = p ? imagePortrait(p) : null;
  // D-297 : les visages du manager sont en hauteur (buste) : le rond se centre sur le visage.
  const style = { width: `${taille}px`, height: `${taille}px`, borderColor: couleur ?? 'var(--line)', ...(p?.portrait ? { objectFit: 'cover' as const, objectPosition: 'center 22%' } : {}) };
  return img ? <img class="portrait" src={img} alt="" style={style} loading="lazy" /> : <span class="portrait casque" style={{ ...style, fontSize: `${taille * 0.55}px` }} aria-hidden="true">⛑</span>;
}
