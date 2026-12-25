/**
 * Habillage (29/11) — dépêches des médias : après une simulation, les articles marquants de la période (ceux qui parlent de l'écurie du
 * joueur, ou les grands titres) s'affichent un à un, comme un fil d'actualité. Affichage seulement : les articles viennent du moteur.
 */
import { ordF } from './libelles';
import { useState } from 'preact/hooks';
import { dateCourse, dateJeu } from './dates';
import { articles, ecurieDuJoueur, medias, table, TABLES, texteArticle, type Article, type Ecurie, type Finances, type GrandPrix, type Media, type Monde, type Personne, type Saison } from '../../engine';

export interface Post { pseudo: string; texte: string; jaime: number }
export interface Depeche { titre: string; texte: string; media: string; type: string; date: string; posts?: Post[]; lignes?: string[]; image?: string }

/*
 * Moments forts (D-298, porteur 09/12 : « rendre tout plus vivant ») : images fournies par le porteur, dans public/images/moments/,
 * montrées dans la dépêche quand le fait touche notre écurie. Affichage seulement ; choix stable (dérivé de l'identifiant).
 */
export const imageMoment = (nom: string) => `${import.meta.env.BASE_URL}images/moments/${nom}.webp`;
const VICTOIRE = ['moments-01', 'moments-01b'];
/** Type d'événement du moteur → image du moment (les autres faits n'en ont pas). */
const MOMENT_PAR_FAIT: Record<string, string> = {
  'titre.constructeurs': 'moments-08', 'titre.pilotes': 'moments-08',
  'gp.abandon': 'moments-02',
  'marche.signature': 'moments-05', 'negociation.accord': 'moments-05',
  'sponsor.offre_signee': 'moments-06', 'sponsor.signer': 'moments-06',
  'conseil.avertissement': 'moments-07', 'finances.crise': 'moments-07',
};
function momentDuFait(type: string | undefined, id: string): string | undefined {
  if (!type) return undefined;
  if (type === 'gp.victoire' || type === 'gp.victoire_surprise') return VICTOIRE[hache(id) % VICTOIRE.length];
  return MOMENT_PAR_FAIT[type];
}

/*
 * Réactions des supporters (30/11) : après un Grand Prix couru pendant la simulation, quelques messages façon réseau social, tirés du
 * résultat de nos pilotes. Affichage seulement ; pseudos et textes fictifs ; choix stable (dérivé de l'identifiant du Grand Prix).
 */
const PSEUDOS = ['@TifosiDuDimanche', '@PneusTendres', '@LeMuretDesStands', '@VirageUn', '@DRSouvert', '@FanDeLaPremiereHeure', '@ChronoMaison', '@DrapeauADamier', '@AspirationMax', '@TribuneNord', '@GommeUsee', '@PitWallFR'];
const MODELES: Record<string, string[]> = {
  victoire: ['QUELLE COURSE !!! {p} vainqueur, je n’y crois pas 🏆', '{p} qui gagne avec {e}, c’est historique 😭', 'J’ai hurlé dans mon salon. Bravo {p} 🔥'],
  podium: ['Podium pour {p} ! {e} est de retour 🍾', '{p} sur la boîte, quelle fierté', 'On voulait du spectacle, {p} nous l’a donné 👏'],
  points: ['Des points pour {p}, on prend 💪', '{p} {r}e, solide. On construit.', 'Pas spectaculaire mais efficace, {p} dans les points.'],
  rien: ['{p} {r}e… il va falloir trouver de la vitesse 😬', 'Dimanche compliqué pour {e}. On y croit quand même.', 'Le stratège de {e} doit nous expliquer quelque chose 🤔'],
  abandon: ['Abandon de {p}… le cœur brisé 💔', 'Encore un abandon pour {e}, la fiabilité doit suivre 😤', 'Rien ne va ce week-end pour {p}.'],
};
const hache = (x: string) => { let h = 7; for (const c of x) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

/** Réactions au dernier Grand Prix couru (s'il est nouveau : absent de `gpAvant`). */
export function reactionsSupporters(m: Monde, gpAvant: Set<string>): Depeche | null {
  const e = ecurieDuJoueur(m);
  if (!e) return null;
  const ec = table(m, TABLES.ecuries)[e] as unknown as Ecurie;
  const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && !gpAvant.has(g.id)).sort((a, b) => b.saison - a.saison || b.manche - a.manche)[0];
  if (!gp) return null;
  const nom = (id: string) => (table(m, TABLES.personnes)[id] as unknown as Personne | undefined)?.nom ?? id;
  const nos = gp.resultats.filter((r) => r.ecurie === e);
  if (!nos.length) return null;
  const posts: Post[] = nos.map((r, i) => {
    const cle = r.position === 1 ? 'victoire' : r.position && r.position <= 3 ? 'podium' : r.position && r.points > 0 ? 'points' : r.position ? 'rien' : 'abandon';
    const h = hache(`${gp.id}|${r.pilote}`);
    const modele = MODELES[cle]![h % MODELES[cle]!.length]!;
    return { pseudo: PSEUDOS[(h >>> 3) % PSEUDOS.length]!, texte: modele.replace('{p}', nom(r.pilote)).replace('{e}', ec.nom).replace('{r}', String(r.position ?? '')), jaime: 40 + ((h >>> 5) % 900) * (cle === 'victoire' ? 9 : cle === 'podium' ? 4 : 1) + i };
  });
  const meilleur = nos.filter((r) => r.position).sort((a, b) => a.position! - b.position!)[0];
  return { titre: meilleur ? `${nom(meilleur.pilote)} ${meilleur.position}${meilleur.position === 1 ? 'er' : 'e'} : les supporters réagissent` : 'Les supporters réagissent', texte: '', media: 'Réseaux sociaux', type: 'social', date: `${dateCourse({ annee: gp.saison, semaine: gp.semaine })} · manche ${gp.manche}`, posts };
}

/**
 * Audit externe du 30/11, idée 2 — carte « Résultat du Grand Prix » après une course simulée ou regardée : place de nos pilotes et
 * places gagnées depuis la grille, points, duel des coéquipiers sur la saison, position au championnat et écart avec l'objectif du
 * propriétaire. Affichage seulement : tout vient des résultats gardés par le moteur.
 */
export function resultatGrandPrix(m: Monde, gpAvant: Set<string>): Depeche | null {
  const e = ecurieDuJoueur(m);
  if (!e) return null;
  const gps = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine);
  const gp = gps.filter((g) => !gpAvant.has(g.id)).sort((a, b) => b.saison - a.saison || b.manche - a.manche)[0];
  if (!gp) return null;
  const nom = (id: string) => { const p = table(m, TABLES.personnes)[id] as unknown as Personne | undefined; return p ? `${p.prenom} ${p.nom}` : id; };
  const nos = gp.resultats.filter((r) => r.ecurie === e);
  if (!nos.length) return null;
  const lignes: string[] = nos.map((r) => {
    const grille = (r.explication as { grille?: number } | undefined)?.grille;
    const gain = r.position && grille ? grille - r.position : 0;
    const depuis = grille ? ` (parti ${grille}e${gain ? `, ${gain > 0 ? '+' : ''}${gain} place${Math.abs(gain) > 1 ? 's' : ''}` : ''})` : '';
    return r.position ? `${nom(r.pilote)} : ${r.position}e${depuis}, ${r.points} point${r.points > 1 ? 's' : ''}` : `${nom(r.pilote)} : abandon${depuis}`;
  });
  // Duel des coéquipiers sur la saison (courses où les deux étaient au départ).
  if (nos.length === 2) {
    const [a, b] = nos.map((r) => r.pilote) as [string, string];
    let va = 0, vb = 0, qa = 0, qb = 0;
    for (const g of gps.filter((x) => x.saison === gp.saison)) {
      const ra = g.resultats.find((r) => r.pilote === a), rb = g.resultats.find((r) => r.pilote === b);
      if (!ra || !rb) continue;
      const pa = ra.position ?? 99, pb = rb.position ?? 99;
      if (pa < pb) va++; else if (pb < pa) vb++;
      const ga = (ra.explication as { grille?: number } | undefined)?.grille, gb = (rb.explication as { grille?: number } | undefined)?.grille;
      if (ga && gb) { if (ga < gb) qa++; else qb++; }
    }
    const nomCourt = (id: string) => (table(m, TABLES.personnes)[id] as unknown as Personne | undefined)?.nom ?? id;
    lignes.push(`Duel de la saison : ${nomCourt(a)} ${va} – ${vb} ${nomCourt(b)} en course${qa + qb ? `, ${qa} – ${qb} en qualifications` : ''}`);
  }
  // Championnat et objectif du propriétaire.
  const s = table(m, TABLES.saisons)[`ssn_${gp.saison}`] as unknown as Saison | undefined;
  if (s) {
    const cl = [...s.constructeurs].sort((x, y) => y.points - x.points);
    const i = cl.findIndex((c) => c.ecurie === e);
    if (i >= 0) {
      const restantes = s.calendrier.length - gp.manche;
      const devant = i > 0 ? `, ${cl[i - 1]!.points - cl[i]!.points} point${cl[i - 1]!.points - cl[i]!.points > 1 ? 's' : ''} derrière l'écurie ${ordF(i)}` : '';
      lignes.push(`Championnat : ${ordF(i + 1)} avec ${cl[i]!.points} point${cl[i]!.points > 1 ? 's' : ''}${devant} ; ${restantes} course${restantes > 1 ? 's' : ''} restante${restantes > 1 ? 's' : ''}`);
      const fi = (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === e);
      const obj = fi?.objectifProprietaire;
      if (obj && obj.annee === gp.saison) {
        const cible = cl[obj.place - 1];
        lignes.push(i + 1 <= obj.place ? `Objectif du propriétaire (${obj.place}e ou mieux) : tenu pour l'instant` : `Objectif du propriétaire (${obj.place}e ou mieux) : il manque ${cible ? cible.points - cl[i]!.points + 1 : '?'} points`);
      }
    }
  }
  const meilleur = nos.filter((r) => r.position).sort((a, b) => a.position! - b.position!)[0];
  // Moments forts : victoire, aucune arrivée, course sous la pluie, sinon l'arrêt au stand.
  const image = meilleur?.position === 1 ? VICTOIRE[hache(gp.id) % VICTOIRE.length]! : !meilleur ? 'moments-02' : gp.pluie || gp.changementsMeteo?.length ? 'moments-03' : 'moments-04';
  return { titre: meilleur ? `Résultat : ${nom(meilleur.pilote)} ${meilleur.position}${meilleur.position === 1 ? 'er' : 'e'}` : 'Résultat : week-end sans arrivée', texte: '', media: 'Votre équipe', type: 'resultat', date: `${dateCourse({ annee: gp.saison, semaine: gp.semaine })} · manche ${gp.manche}`, lignes, image };
}

/** Les dépêches à montrer : articles parus depuis `avant` (identifiants déjà vus), au plus 3, les plus importants d'abord. */
export function nouvellesDepeches(m: Monde, avant: Set<string>): Depeche[] {
  const e = ecurieDuJoueur(m);
  const nous = new Set<string>(e ? [e, ...(Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.ecurie === e && p.statut === 'actif').map((p) => p.id)] : []);
  const ms = new Map((medias(m) as Media[]).map((x) => [x.id, x]));
  return (articles(m) as Article[])
    .filter((a) => !avant.has(a.id) && (a.importance >= 4 || (a.importance >= 2 && a.sujets.some((x) => nous.has(x)))))
    .sort((a, b) => b.importance - a.importance || (a.id < b.id ? 1 : -1))
    // Porteur (30/11) : un même fait repris par plusieurs journaux ne s'affiche qu'une fois.
    .filter((a, i, l) => l.findIndex((x) => x.titre === a.titre) === i)
    .slice(0, 3)
    .map((a) => {
      const md = ms.get(a.media);
      const t = texteArticle(a);
      // Image du moment seulement quand l'article parle de notre écurie ou de nos gens, et que c'est un fait (pas une rumeur).
      const image = a.genre === 'fait' && a.sujets.some((x) => nous.has(x)) ? momentDuFait(m.evenements[a.source]?.type, a.source) : undefined;
      return { titre: a.titre, texte: t !== a.titre ? t : '', media: md?.nom ?? 'Presse', type: md?.type ?? 'reference', date: dateJeu(a.date), ...(image ? { image } : {}) };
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
      <div key={i} class={`depeche ${d.type}${d.image ? ' avec-image' : ''}`} onClick={(x) => x.stopPropagation()}>
        <div class="depeche-source" style={d.image ? { backgroundImage: `linear-gradient(180deg, rgba(8,10,14,.15) 40%, rgba(8,10,14,.85)), url(${imageMoment(d.image)})` } : undefined}><span class="depeche-logo">{logo(d.media)}</span><strong>{d.media}</strong><small>{d.date}</small></div>
        <div class="depeche-corps">
          <h3>{d.titre}</h3>
          {d.texte && <p>{d.texte}</p>}
          {d.lignes && <ul class="liste-faits">{d.lignes.map((x, j) => <li key={j}>{x}</li>)}</ul>}
          {d.posts && <ul class="posts">{d.posts.map((x, j) => <li key={j}><strong>{x.pseudo}</strong><span>{x.texte}</span><small>♥ {x.jaime.toLocaleString('fr-FR')}</small></li>)}</ul>}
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
