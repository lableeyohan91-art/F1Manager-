/**
 * Garage (29/11, porteur : « une vue comme les jeux de gestion du genre, sans que ça se voie copié ») — la voiture vue de dessus, aux
 * couleurs de l'écurie, avec ses 6 pièces en cartes reliées à leur place ; à gauche, le résumé de la voiture. On ne montre que ce que
 * l'écurie sait (D-170) : le niveau de ses propres pièces (mesuré en essais), le projet en cours, le rang de la voiture sur les circuits
 * à venir (temps au tour observés) — jamais le niveau exact des pièces adverses.
 */
import { virgule } from './libelles';
import { circuitsAVenir, ecuriesActives, enveloppeRestante, fatiguePole, indiceSurCircuit, piecesInstallees, positionPiece, prochainCircuit, projets, qualitesVoiture, voitureDe, type Circuit, type Ecurie, type Monde } from '../../engine';
import { EFFICACITE_REFERENCE, PIECES, type TypePiece } from '../../engine/balance/monoplaces';
import { ecurieJoueur, meur, type Partie } from './partie';
import { livreeDefaut, VoitureLivree } from './Livree';

/** Emplacement de chaque pièce sur l'image vue de dessus (560 × 1419, nez en haut) et côté de sa carte. */
const PLAN: { type: TypePiece; x: number; y: number; cote: 'g' | 'd'; rang: 0 | 1 | 2 }[] = [
  { type: 'aileron_avant', x: 150, y: 110, cote: 'g', rang: 0 },
  { type: 'suspensions', x: 420, y: 330, cote: 'd', rang: 0 },
  { type: 'chassis', x: 280, y: 690, cote: 'g', rang: 1 },
  { type: 'pontons', x: 420, y: 860, cote: 'd', rang: 1 },
  { type: 'fond_plat', x: 160, y: 1080, cote: 'g', rang: 2 },
  { type: 'aileron_arriere', x: 380, y: 1370, cote: 'd', rang: 2 },
];
/** Niveau affiché d'une pièce (efficacité × 10 : 100 = voiture de référence). */
const niveau = (eff: number) => Math.round((eff / EFFICACITE_REFERENCE) * 100);
const couleurNiveau = (n: number) => (n >= 100 ? 'var(--bon)' : n >= 85 ? 'var(--moyen)' : 'var(--mauvais)');

function rangSur(m: Monde, e: Ecurie, c: Circuit): number {
  const indices = ecuriesActives(m).map((x) => ({ id: x.id, v: indiceSurCircuit(m, x, c) })).sort((a, b) => b.v - a.v);
  return indices.findIndex((x) => x.id === e.id) + 1;
}

/** Couleur d'un rang sur la grille (vert : premier tiers ; jaune : milieu ; rouge : dernier tiers). */
export const couleurRang = (r: number, n: number) => (r <= Math.ceil(n / 3) ? 'var(--bon)' : r > n - Math.ceil(n / 3) ? 'var(--mauvais)' : 'var(--moyen)');
const COULEUR_MOT: Record<string, string> = { 'en avance': 'var(--bon)', 'dans la moyenne': 'var(--moyen)', 'en retard': 'var(--mauvais)' };

/** Refonte Technique (fiche-onglet-technique.md) : qualités de la voiture classées sur la grille, ★ pour le prochain circuit. */
export function QualitesVoiture({ m, idEcurie }: { m: Monde; idEcurie: string }) {
  const q = qualitesVoiture(m, idEcurie);
  const c = prochainCircuit(m);
  return (
    <div class="qualites">
      <p class="petit muted">Classement de votre voiture sur la grille{c ? <> · ★ compte à <strong>{c.nom}</strong>, ★★ y est crucial</> : ''}</p>
      <ul class="qualites-liste">
        {q.map((x) => (
          <li key={x.id} title={x.aide}>
            <span class="q-nom">{x.libelle}{x.importance ? <span class="q-etoiles">{x.importance === 2 ? ' ★★' : ' ★'}</span> : null}</span>
            <span class="barre"><span style={{ width: `${Math.round((100 * (x.nombre - x.rang + 1)) / x.nombre)}%`, background: couleurRang(x.rang, x.nombre) }} /></span>
            <span class="q-rang" style={{ color: couleurRang(x.rang, x.nombre) }}>{x.rang}<sup>{x.rang === 1 ? 'er' : 'e'}</sup></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 12/12/2026 : rang moyen de la voiture sur les prochains circuits (repris par les chiffres clés de l'onglet Technique). */
export function rangMoyenVoiture(m: Monde, e: Ecurie): { rang: number; circuits: number } {
  const circuits = circuitsAVenir(m);
  const rangs = circuits.map((c) => rangSur(m, e, c));
  return { rang: rangs.length ? rangs.reduce((a, b) => a + b, 0) / rangs.length : 0, circuits: circuits.length };
}

export function Garage({ partie, choisir }: { partie: Partie; choisir?: (t: TypePiece) => void }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const pieces = piecesInstallees(m, e.id);
  const enCours = projets(m, e.id);
  const circuits = circuitsAVenir(m);
  const rangs = circuits.map((c) => rangSur(m, e, c));
  const rangMoyen = rangs.length ? rangs.reduce((a, b) => a + b, 0) / rangs.length : 0;
  const v = voitureDe(m, e.id);
  const niveaux = pieces.map((p) => niveau(p.efficacite));
  const global = niveaux.length ? Math.round(niveaux.reduce((a, b) => a + b, 0) / niveaux.length) : 0;
  const n = ecuriesActives(m).length;
  // Lignes de rappel : de la pièce vers le bord de l'image, à la hauteur de sa carte (haut, milieu, bas).
  const H = 1419, hauteurs = [H / 6, H / 2, (5 * H) / 6];
  const colonne = (cote: 'g' | 'd') => (
          <div key={cote} class={`garage-colonne ${cote}`}>
            {PLAN.filter((x) => x.cote === cote).map(({ type }) => {
              const p = pieces.find((x) => x.type === type), nv = p ? niveau(p.efficacite) : 0;
              const projet = enCours.find((x) => x.type === type);
              const pos = positionPiece(m, e.id, type);
              const coul = pos ? COULEUR_MOT[pos.mot]! : couleurNiveau(nv);
              return (
                <div key={type} class={`carte-piece ${choisir ? 'cliquable' : ''}`} onClick={choisir ? () => choisir(type) : undefined} role={choisir ? 'button' : undefined}>
                  <div class="titre-piece" style={{ background: coul }}>{PIECES[type].libelle}{choisir ? ' ›' : ''}</div>
                  <div class="corps-piece">
                    <div><span class="petit muted">Sur la grille</span><strong style={{ color: coul }}>{pos ? `${pos.rang}e / ${pos.nombre}` : '—'}</strong></div>
                    <div><span class="petit muted">Version</span><strong>{p?.version ?? '—'}</strong></div>
                  </div>
                  {pos && <div class="mot-piece" style={{ color: coul }}>{pos.mot}</div>}
                  <div class="pied-piece petit">{projet ? (projet.fabricationJoursRestants !== undefined ? `Nouvelle version en fabrication (${Math.max(0, Math.ceil(projet.fabricationJoursRestants))} j)` : `Nouvelle version : conception ${Math.round(100 * (1 - projet.joursRestants / projet.joursTotal))} %`) : <span class="muted">Aucun projet en cours</span>}</div>
                </div>
              );
            })}
          </div>
  );
  return (
    <div class="carte pleine garage">
      <div class="garage-resume">
        <h3>Voiture {e.nomCourt}</h3>
        <div class="garage-chiffres">
          <div><span class="petit muted">Niveau des pièces</span><strong style={{ color: couleurNiveau(global) }}>{global}</strong></div>
          <div><span class="petit muted">Fiabilité</span><strong>{Math.round((v.fiabilite / 20) * 100)} %</strong></div>
        </div>
        <p class="petit">Rang moyen sur les {circuits.length} prochains circuits : <strong>{rangMoyen ? `${virgule(rangMoyen, 1)}e` : '—'}</strong> sur {n}</p>
        <QualitesVoiture m={m} idEcurie={e.id} />
        <p class="petit muted">Pôle aéro : fatigue {Math.round(fatiguePole(m, e.id, 'aero'))}/100 · pôle conception : {Math.round(fatiguePole(m, e.id, 'conception'))}/100</p>
        <p class="petit muted">Budget pièces encore disponible cette année : {meur(Math.max(0, enveloppeRestante(m, e.id)))}</p>
      </div>
      <div class="garage-plateau">
        {colonne('g')}
        <svg class="garage-liens" viewBox={`-220 0 1000 ${H}`} aria-label="La voiture et ses pièces">
          <VoitureLivree livree={e.livree ?? livreeDefaut(e)} vue="dessus" imbrique={{ x: 0, y: 0, l: 560, h: H }} />
          {PLAN.map(({ type, x, y, cote, rang }) => <g key={type}><line x1={x} y1={y} x2={cote === 'g' ? -210 : 770} y2={hauteurs[rang]} stroke="#8b95a3" stroke-width={3} /><circle cx={x} cy={y} r={10} fill="#fff" stroke="#5d6673" stroke-width={3} /></g>)}
        </svg>
        {colonne('d')}
      </div>
    </div>
  );
}
