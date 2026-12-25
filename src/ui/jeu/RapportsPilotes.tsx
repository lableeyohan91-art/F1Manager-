/**
 * D-300 (porteur, 09/12 : « des fiches rapport à la FM26, avec les notes et une colonne conseils avec les + et les − », capture d'un
 * rapport de recrutement à l'appui) : profils étudiés par le directeur sportif pour le baquet libéré. Même organisation qu'un rapport de
 * recruteur (note globale, niveau et potentiel, pour / contre, transfert, comparaison avec l'effectif), dans le style d'APEX.
 * Affichage seulement : lit les compétences (connues à fond), le contrat et l'estimation du potentiel ; les seuils ci-dessous ne règlent
 * que le texte des conseils, jamais une formule du moteur.
 * D-306 (porteur, 10/12 : « sur cette fenêtre je verrais plutôt seulement les pilotes et notes, et quand on clique ça ouvre la fenêtre
 * rapport ») : la carte ne montre qu'une ligne par profil (lettre, nom, âge, situation, salaire estimé) ; le rapport complet s'ouvre dans
 * une fenêtre par-dessus la page (pilote précédent / suivant, « Faire une offre », « Fermer »).
 */
import { createPortal } from 'preact/compat';
import { racineJeu } from '../affichage';
import { useEffect, useState } from 'preact/hooks';
import { baquetAuJoueur, connaissanceAffichee, contratEmploi, contratSigne, indemniteExigee, niveauMetier, placesLibres, potentielEstime, POSTES_MARCHE, valeurMarche, valeurTitulaire, type Personne } from '../../engine';
import { CONNAISSANCE_AFFICHEE } from '../../engine/balance/carriere';
import { RISQUE_PILOTE } from '../../engine/balance/course';
import { LigneCasse } from './NoteCasse';
import { LIB_COMPETENCES, libellePoste } from './libelles';
import { ecurieJoueur, meur, nom, nomEcurie, personne, type Partie } from './partie';
import { Portrait } from './Portrait';
import { guideVisite } from './Visite';

/** Une phrase « pour » et une « contre » par compétence de pilote. */
const PHRASES: Record<string, [string, string]> = {
  freinage: ['Freine très tard et gagne du temps à chaque gros freinage.', 'Perd du temps dans les zones de freinage.'],
  viragesLents: ['Redoutable dans les virages lents et les épingles.', 'Moins efficace dans les virages lents.'],
  viragesRapides: ['Très engagé dans les grandes courbes rapides.', 'Manque d’engagement dans les virages rapides.'],
  motricite: ['Excellente motricité en sortie de virage.', 'Patine en sortie de virage : motricité perfectible.'],
  regularite: ['Pilote très régulier, tour après tour.', 'Irrégulier sur la durée d’une course.'],
  depassement: ['Dépasseur opportuniste et efficace.', 'A du mal à finir ses dépassements.'],
  defense: ['Défend sa position avec intelligence.', 'Se laisse dépasser trop facilement.'],
  pluie: ['Brillant sous la pluie.', 'Mal à l’aise quand la piste est mouillée.'],
  gestionPneus: ['Ménage ses pneus : des relais longs possibles.', 'Use ses pneus trop vite.'],
  departs: ['Excellent aux départs.', 'Départs souvent moyens.'],
  retourTechnique: ['Retours techniques précis : il trouve vite les bons réglages aux essais libres.', 'Retours techniques peu exploitables : réglages plus longs à trouver aux essais libres.'],
  condition: ['Condition physique irréprochable.', 'Condition physique juste en fin de course.'],
  intelligenceCourse: ['Lit très bien la course et ses stratégies.', 'Prend parfois de mauvaises décisions en course.'],
};
/** Seuils du texte des conseils (notes sur 20, âges en ans) et note globale (lettre). */
const CONSEIL = { forte: 16, faible: 13, ecartProgression: 1.5, ageDeclin: 33, ageJeune: 23, experience: 3, grandeExperience: 7, poidsNiveau: 0.6 };
const LETTRES: [number, string][] = [[17, 'A'], [16.3, 'A-'], [15.7, 'B+'], [15.2, 'B'], [14.7, 'B-'], [14.2, 'C+'], [13.5, 'C'], [0, 'D']];

/** Étoiles (0 à 5) d'une note sur 20 : l'échelle commence à `ETOILES.zero` pour séparer les pilotes de F1 (tous entre 12 et 20). */
const ETOILES = { zero: 8, parEtoile: 2.4 };
const etoiles = (n: number) => { const e = Math.max(0, Math.min(5, Math.round((n - ETOILES.zero) / ETOILES.parEtoile))); return '★'.repeat(e) + '☆'.repeat(5 - e); };
const classeNote = (n: number) => (n >= 16 ? 'note-bon' : n >= 14 ? 'note-moyen' : 'note-mauvais');
const estPilote = (x: Personne) => x.poste.startsWith('pilote');
const libelleNiveau = (n: number, pilote = true) => pilote
  ? (n >= 17 ? 'Parmi les meilleurs de la grille' : n >= 15.5 ? 'Solide pilote de F1' : n >= 14 ? 'Au niveau de la F1' : 'Juste pour la F1')
  : (n >= 17 ? 'Parmi les meilleurs du paddock' : n >= 15.5 ? 'Très solide à ce poste' : n >= 14 ? 'Au niveau de la F1' : 'Juste pour la F1');
const libellePotentiel = (n: number, pilote = true) => pilote
  ? (n >= 17.5 ? 'Peut devenir champion du monde' : n >= 16 ? 'Peut gagner des Grands Prix' : n >= 14.5 ? 'Peut s’installer en F1' : 'Plafond limité')
  : (n >= 17.5 ? 'Peut devenir une référence du paddock' : n >= 16 ? 'Peut mener une écurie de pointe' : n >= 14.5 ? 'Peut s’installer en F1' : 'Plafond limité');

interface Rapport { x: Personne; dispo: boolean; niveau: number; potentiel: number; marge: number; lettre: string; avis: string; pour: string[]; contre: string[]; situation: string; indemnite?: number }

function rapport(partie: Partie, x: Personne): Rapport {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const niveau = niveauMetier(x), est = potentielEstime(m, e.id, x), age = m.date.annee - x.anneeNaissance;
  const c = contratEmploi(m, x.id), signe = contratSigne(m, x.id);
  const dispo = !c && !signe && x.statut === 'libre';
  const chezNous = x.ecurie === e.id && x.statut === 'actif';
  // Porteur (11/12) : les rapports couvrent aussi le personnel ; une compétence sans phrase dédiée se dit simplement.
  const phrase = (k: string, i: 0 | 1) => PHRASES[k]?.[i] ?? `${i === 0 ? 'Point fort' : 'Point faible'} : ${(LIB_COMPETENCES[k] ?? k).toLowerCase()}.`;
  const comp = Object.entries(x.competences).sort((a, b) => b[1] - a[1]);
  const pour = comp.filter(([, v]) => v >= CONSEIL.forte).slice(0, 4).map(([k]) => phrase(k, 0));
  const contre = [...comp].reverse().filter(([, v]) => v <= CONSEIL.faible).slice(0, 3).map(([k]) => phrase(k, 1));
  const pilote = estPilote(x);
  if (dispo) pour.push('Libre de tout contrat : il peut arriver tout de suite.');
  if (est.centre - niveau >= CONSEIL.ecartProgression) pour.push('Encore une belle marge de progression.');
  const saisons = pilote ? x.carriere?.saisonsF1 ?? 0 : -1;
  // D-311 (porteur : « on souligne son expertise ») : une longue carrière se dit, et elle se paie (valeur de marché).
  if (saisons >= CONSEIL.grandeExperience) pour.push(`Grande expérience : ${saisons} saisons en F1. Il connaît tous les circuits et sait tirer le maximum d’un week-end ; il le sait et demande un salaire en conséquence.`);
  else if (saisons >= CONSEIL.experience) pour.push(`Expérimenté : ${saisons} saisons en F1.`);
  else if (pilote && saisons === 0) { contre.push('N’a jamais couru en F1 : il lui faudra du temps pour s’adapter.'); if (dispo) pour.push('Prêt à beaucoup pour courir en F1 : il demande un salaire modeste.'); }
  if (age >= CONSEIL.ageDeclin) contre.push(`À ${age} ans, le déclin peut venir vite.`);
  // D-340 : l'inexpérience fait vraiment casser plus, sauf les pilotes très réguliers.
  else if (pilote && age <= CONSEIL.ageJeune && saisons < CONSEIL.experience) {
    if ((x.competences['regularite'] ?? 10) >= RISQUE_PILOTE.regulariteExempte) pour.push('Jeune, mais très régulier : il ne casse pas plus qu’un pilote expérimenté.');
    else contre.push('Encore jeune : il fera des erreurs de débutant et cassera plus de voitures au début.');
  }
  if (signe) contre.push(`A déjà signé avec ${nomEcurie(m, signe.organisation)} pour ${signe.debut}.`);
  else if (c) contre.push(`Sous contrat avec ${nomEcurie(m, c.organisation)} jusqu’en ${c.fin} : pas d’arrivée possible cette saison.`);
  const score = CONSEIL.poidsNiveau * niveau + (1 - CONSEIL.poidsNiveau) * est.centre;
  const lettre = LETTRES.find(([s]) => score >= s)![1];
  const avis = chezNous ? 'Il fait maintenant partie de l’équipe.' : !dispo ? 'Pas disponible cette saison : à garder en tête pour plus tard.'
    : score >= 16 ? 'Serait une excellente recrue, tout de suite.' : est.centre - niveau >= CONSEIL.ecartProgression ? 'Serait une très bonne recrue pour l’avenir.'
    : score >= 14.7 ? 'Serait une bonne recrue.' : 'Une solution correcte, sans plus.';
  const situation = chezNous ? `Chez nous · contrat jusqu’en ${c?.fin ?? '?'}` : signe ? `a signé avec ${nomEcurie(m, signe.organisation)}` : c ? `${nomEcurie(m, c.organisation)} · contrat jusqu’en ${c.fin}` : 'Libre';
  return { x, dispo, niveau, potentiel: est.centre, marge: est.demiLargeur, lettre, avis, pour, contre, situation, ...(c && !signe ? { indemnite: indemniteExigee(m, c, e, m.date.annee + 1) } : {}) };
}

/** Carte du Marché : affichée tant que le baquet libéré à la prise de fonction attend le choix du joueur. */
/** D-324 : y a-t-il des rapports de recrutement à montrer (baquet à pourvoir chez le joueur, profils étudiés encore en activité) ? */
/** Le baquet du second pilote est à pourvoir, avec des profils étudiés (choix du second pilote, D-300) : ouvre le marché sur les rapports. */
export function baquetOuvert(partie: Partie): boolean {
  const m = partie.monde, e = ecurieJoueur(m), b = m.joueur?.baquet;
  if (!e || !b || !baquetAuJoueur(m, e.id) || placesLibres(m, e.id, 'pilote_titulaire', m.date.annee) <= 0) return false;
  return b.liste.some((id) => { const x = personne(m, id); return !!x && x.statut !== 'retraite'; });
}

/**
 * Porteur (11/12 : « les anciens rapports devraient toujours être dispo, dont les 5 premiers ») : profils étudiés = les profils du
 * directeur sportif pour le second baquet (gardés même après la signature) et toute personne que nos recruteurs connaissent assez
 * (connaissance au moins `SEUIL_RAPPORT`), hors notre effectif.
 */
const SEUIL_RAPPORT = CONNAISSANCE_AFFICHEE.seuilPersonnalite;
export function profilsEtudies(partie: Partie): Personne[] {
  const m = partie.monde, e = ecurieJoueur(m);
  if (!e) return [];
  const liste = new Set(m.joueur?.baquet?.liste ?? []);
  return (Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[]).filter((x) => x.statut !== 'retraite' && !x.joueur
    && (liste.has(x.id) || (!(x.ecurie === e.id && x.statut === 'actif') && connaissanceAffichee(m, e.id, x) >= SEUIL_RAPPORT)));
}
export const aDesRapports = (partie: Partie) => profilsEtudies(partie).length > 0;

/** Onglet (catégorie professionnelle de la base de données) d'une personne : tous les pilotes hors réserve vont avec les titulaires. */
export const categorieRapport = (x: Personne) => (estPilote(x) && x.poste !== 'pilote_reserve' ? 'pilote_titulaire' : x.poste);

export function CarteProfilsEtudies({ partie, ouvrir }: { partie: Partie; ouvrir: (id: string) => void }) {
  const m = partie.monde, e = ecurieJoueur(m);
  const b = m.joueur?.baquet;
  const [vu, setVu] = useState<number | null>(null);
  const tous = e ? profilsEtudies(partie).map((x) => rapport(partie, x)).sort((a, z) => (z.niveau + z.potentiel) - (a.niveau + a.potentiel)) : [];
  // Porteur (11/12) : un onglet par catégorie professionnelle, comme la base de données ; on ouvre sur la première qui a des rapports.
  const [onglet, setOnglet] = useState<string>(() => POSTES_MARCHE.find((q) => tous.some((r) => categorieRapport(r.x) === q)) ?? 'pilote_titulaire');
  const fermer = () => setVu(null);
  if (!e || !tous.length) return null;
  const rapports = tous.filter((r) => categorieRapport(r.x) === onglet);
  const ds = guideVisite(m);
  const ouvert = baquetOuvert(partie);
  const parti = ouvert && b?.parti ? personne(m, b.parti) : undefined;
  return (
    <div class="carte rapports-pilotes" data-visite="rapports">
      <h3>Rapports de recrutement{ds ? ` · ${nom(ds)}` : ''}</h3>
      <div class="onglets tel-onglets">
        {POSTES_MARCHE.map((q) => {
          const n = tous.filter((r) => categorieRapport(r.x) === q).length;
          return <button key={q} class={`btn ${onglet === q ? 'actif' : ''}`} onClick={() => { setOnglet(q); setVu(null); }}>{libellePoste(q)}{n ? ` (${n})` : ''}</button>;
        })}
      </div>
      <p class="muted petit">{ouvert && b
        ? <>{parti ? `${nom(parti)} est parti avec l’ancien team principal${parti.statut === 'retraite' ? ', puis a pris sa retraite' : ''}. ` : ''}Notre second pilote {b.annee} est à choisir : voici les profils déjà étudiés. Tu peux aussi contacter quelqu’un d’autre si tu as d’autres idées (onglet « Base de données »).</>
        : 'Les profils étudiés par le directeur sportif et ceux que vos recruteurs ont observés. Ils restent ici, même après une signature.'}</p>
      {!rapports.length ? <p class="muted">Aucun rapport pour ce poste : faites observer quelqu’un depuis sa fiche (« Observer »), dans la base de données.</p> : (
        <ul class="rapports-liste" data-visite="rapports-onglets" data-vu={vu === null ? '' : rapports[Math.min(vu, rapports.length - 1)]?.x.id ?? ''}>
          {rapports.map((x, i) => (
            <li key={x.x.id}>
              <button class={`rapports-ligne ${x.dispo ? '' : 'indispo'}`} onClick={() => setVu(i)}>
                <span class={`lettre-reco l-${x.lettre[0]}`}>{x.lettre}</span>
                <strong>{nom(x.x)}</strong>
                <span class="muted petit">{m.date.annee - x.x.anneeNaissance} ans</span>
                <span class="petit">{x.situation}</span>
                <span class="petit">≈ {meur(salaireEstime(partie, x.x))} / an</span>
                <span class="rapports-voir petit">Voir le rapport ›</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {vu !== null && rapports.length > 0 && <FenetreRapport partie={partie} ids={rapports.map((x) => x.x.id)} depart={vu} fermer={fermer} ouvrir={ouvrir} />}
    </div>
  );
}

/** Salaire estimé : un pilote est jugé comme titulaire (D-311) ; le personnel à sa valeur sur le marché. */
const salaireEstime = (partie: Partie, x: Personne) => (estPilote(x) ? valeurTitulaire(partie.monde, x) : valeurMarche(partie.monde, x));

/**
 * D-306 : fenêtre du rapport complet (précédent / suivant, « Faire une offre », « Fermer »). D-325 : aussi ouverte depuis la fiche d'un
 * profil étudié (raccourci « Rapport »).
 */
export function FenetreRapport({ partie, ids, depart = 0, fermer, ouvrir }: { partie: Partie; ids: string[]; depart?: number; fermer: () => void; ouvrir: (id: string) => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [vu, setVu] = useState(depart);
  useEffect(() => setVu(depart), [depart]);
  useEffect(() => {
    const touche = (ev: KeyboardEvent) => { if (ev.key === 'Escape') fermer(); };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, []);
  const rapports = ids.map((id) => personne(m, id)).filter((x): x is Personne => !!x).map((x) => rapport(partie, x));
  const r = rapports[Math.min(vu, rapports.length - 1)];
  if (!r) return null;
  const iR = rapports.indexOf(r);
  const ds = guideVisite(m);
  // Comparaison avec l'effectif : nos gens du même poste (titulaires pour un pilote) et les profils étudiés, par niveau.
  const pilote = estPilote(r.x);
  const k = connaissanceAffichee(m, e.id, r.x);
  const nos = (Object.values(m.tables['personnes'] ?? {}) as unknown as Personne[]).filter((p) => p.ecurie === e.id && p.statut === 'actif' && p.poste === (pilote ? 'pilote_titulaire' : r.x.poste) && p.id !== r.x.id);
  const compares = [...nos.map((p) => ({ p, est: potentielEstime(m, e.id, p).centre, notre: true })), ...rapports.filter((x) => !nos.some((p) => p.id === x.x.id)).map((x) => ({ p: x.x, est: x.potentiel, notre: false }))]
    .sort((a, z) => niveauMetier(z.p) - niveauMetier(a.p));
  // Portail vers <body> : le flou d'arrière-plan des cartes (backdrop-filter) enfermerait une fenêtre « fixed » dans la carte.
  return createPortal(
      <div class="fenetre-fond jeu" onClick={fermer}>
      <div class="fenetre-rapport" role="dialog" aria-label={`Rapport de recrutement : ${nom(r.x)}`} onClick={(ev) => ev.stopPropagation()}>
        <div class="fenetre-barre">
          <button class="btn" disabled={iR <= 0} onClick={() => setVu(iR - 1)} title="Rapport précédent">‹</button>
          <span class="muted petit">Rapport {iR + 1} / {rapports.length}</span>
          <button class="btn" disabled={iR >= rapports.length - 1} onClick={() => setVu(iR + 1)} title="Rapport suivant">›</button>
          <button class="btn fenetre-fermer" onClick={fermer}>Fermer ✕</button>
        </div>
      <div class={`rapport ${r.dispo ? '' : 'indispo'}`} data-visite="rapport">
        <div class="rapport-entete">
          <Portrait p={r.x} taille={56} />
          <div><strong class="rapport-nom">{nom(r.x)}</strong><div class="muted petit">{pilote ? 'Pilote' : libellePoste(r.x.poste)} · {m.date.annee - r.x.anneeNaissance} ans · {r.x.nationalite}</div></div>
          <div class="rapport-case"><span class="muted petit">Situation</span><span>{r.situation}</span></div>
          {pilote && <div class="rapport-case"><span class="muted petit">Expérience</span><span>{r.x.carriere?.saisonsF1 ?? 0} saison(s) en F1</span></div>}
          <div class="rapport-case"><span class="muted petit">Salaire estimé</span><span>≈ {meur(salaireEstime(partie, r.x))} par an</span></div>
        </div>
        <div class="rapport-reco">
          <span class={`lettre-reco grande l-${r.lettre[0]}`}>{r.lettre}</span>
          <div><span class="muted petit">Recommandation{ds ? ` de ${nom(ds)}` : ''}</span><div>{r.avis}</div></div>
          <div class="rapport-connaissance"><span class="muted petit">Connaissances</span><div>{k >= CONNAISSANCE_AFFICHEE.seuilExact ? 'Étudié à fond ●' : `Connu à ${Math.round(100 * k)} %`}</div></div>
          <button class="btn principal" data-visite="faire-offre" onClick={() => { const id = r.x.id; fermer(); ouvrir(id); }}>{r.dispo && !(r.x.ecurie === e.id && r.x.statut === 'actif') ? 'Faire une offre ›' : 'Voir la fiche ›'}</button>
        </div>
        {pilote && <div class="rapport-casse"><LigneCasse partie={partie} x={r.x} chezMoi={r.x.ecurie === e.id && r.x.statut === 'actif'} /></div>}
        <div class="rapport-corps">
          <div class="rapport-col">
            <h4>Niveau actuel</h4>
            <div class="etoiles">{etoiles(r.niveau)}</div><p class="petit">{libelleNiveau(r.niveau, pilote)} (<strong class={classeNote(r.niveau)}>{Math.round(r.niveau)}</strong>/20)</p>
            <h4>Potentiel</h4>
            <div class="etoiles">{etoiles(r.potentiel)}</div><p class="petit">{libellePotentiel(r.potentiel, pilote)} (<strong class={classeNote(r.potentiel)}>{Math.round(r.potentiel)}</strong> ± {Math.round(r.marge)})</p>
            <h4>Transfert</h4>
            <p class="petit">{r.dispo ? 'Disponible tout de suite, sans indemnité.' : r.indemnite !== undefined ? `Pas avant ${m.date.annee + 1} · indemnité demandée ≈ ${meur(r.indemnite)}` : 'Indisponible.'}</p>
          </div>
          <div class="rapport-col">
            <h4 class="pour">👍 Pour</h4>
            <ul class="rapport-points">{r.pour.length ? r.pour.map((t) => <li key={t} class="plus">{t}</li>) : <li class="muted">Rien qui sorte du lot.</li>}</ul>
            <h4 class="contre">👎 Contre</h4>
            <ul class="rapport-points">{r.contre.length ? r.contre.map((t) => <li key={t} class="moins">{t}</li>) : <li class="muted">Pas de point faible marqué.</li>}</ul>
          </div>
          <div class="rapport-col">
            <h4>Comparaison avec l’effectif</h4>
            <table class="rapport-compare">
              <thead><tr><th>{pilote ? 'Pilote' : 'Nom'}</th><th>Niveau</th><th>Potentiel</th></tr></thead>
              <tbody>{compares.map(({ p, est, notre }) => (
                <tr key={p.id} class={p.id === r.x.id ? 'choisi' : ''}><td>{nom(p)}{notre ? ' (chez nous)' : ''}</td><td class="etoiles">{etoiles(niveauMetier(p))}</td><td class="etoiles">{etoiles(est)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      </div>
      </div>
      </div>, racineJeu());
}
