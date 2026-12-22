/**
 * Phase 12a — écran Technique : la voiture et ses pièces (D-170). Refonte du 30/11 (fiche docs/systemes/fiche-onglet-technique.md) :
 * les sous-onglets « Projets en cours », « Nouveau projet » (en étapes, avec l'effet prévu avant de confirmer) et « Recherche et avenir »
 * (part de la soufflerie, architecture du futur règlement). Mêmes commandes qu'avant ; seule la présentation change.
 * Ce qui est montré est ce que le personnel de l'écurie sait : l'estimation d'un projet vient du responsable (jamais la vérité).
 */
import { Tuile, Tuiles } from './Tuiles';
import { useState } from 'preact/hooks';
import {
  allocationPeriode, architectureRecommandee, circuitsAVenir, coutTotal, departementDe, facteurIngenieurs, dilemmes, fatiguePole, ecuriesActives, efficaciteAttendue, enveloppeRestante, financesDe, estDelegue, indiceSurCircuit, meilleurProjet, paysage, paysagePercu,
  deficitEstime, dixiemesComprehension, rythmeConseille, conseilsDirecteurTechnique, rendementConstate, conseilSoufflerie, conseilSouffleriePiece, effetsSoufflerie, efficaciteTouchee, famillesObservees, motifRefusChangement, reglementEnVigueur, effetPrevuProjet, versionEnRoute, emplacements, piecesInstallees, piloteReference, positionPiece, projets, rechercheAConseiller, reglementAnnonce, type Circuit, type Ecurie, type Monde,
} from '../../engine';
import { CHANGEMENT_ARCHITECTURE, COMPREHENSION, RENDEMENT_CONSTATE, PROGRAMME_COMPREHENSION, FABRICATION, FILE_PROJETS, NIVEAUX_SOUFFLERIE, PIECES, QUALITES_VOITURE, RECHERCHE_PROJETS, RYTHMES, TYPES_PIECES, type NiveauSoufflerie, type TypePiece } from '../../engine/balance/monoplaces';
import { ESSAIS_RENFORCES } from '../../engine/balance/capacites';
import { commander, ecurieJoueur, meur, type Partie } from './partie';
import type { Navigation } from './Jeu';
import { dateJeu } from './dates';

const LIB_OPTION: Record<string, string> = {
  ralentir: 'Ralentir le rythme', verifier: 'Financer une vérification', maintenir: 'Maintenir le calendrier',
  refuser: 'Refuser', explorer: 'Explorer (2 semaines, 0,45 M€)', explorer_soufflerie: 'Explorer avec la soufflerie (2 semaines, 0,45 M€)',
  prudence: 'Jouer la prudence', poursuivre: 'Poursuivre', tenter: 'Tenter', essais: 'Essais de résistance (0,4 M€, 1 semaine)', conserver: 'Garder la solution éprouvée',
  reorienter: 'Réorienter (1 semaine)',
  etudier: 'Étudier la piste', ignorer: 'Ignorer',
};
const LIB_RYTHME: Record<string, string> = { allege: 'allégé', normal: 'normal', intensif: 'intensif' };
/** D-246 : niveaux de soufflerie d'un projet aéro. */
const LIB_SOUFFLERIE: Record<NiveauSoufflerie, string> = { aucune: 'Aucune', peu: 'Peu', normale: 'Normale', beaucoup: 'Beaucoup' };
const couleurFatigue = (f: number) => (f < 30 ? 'var(--bon)' : f < 55 ? 'var(--moyen)' : 'var(--mauvais)');

const libConcept = (t: TypePiece, c: number) => (c > 0.15 ? PIECES[t].conceptPlus : c < -0.15 ? PIECES[t].conceptMoins : 'équilibré');

/** Rang de chaque voiture sur un circuit (1 = la plus rapide). */
function rangSur(m: Monde, e: Ecurie, c: Circuit): number {
  const indices = ecuriesActives(m).map((x) => ({ id: x.id, v: indiceSurCircuit(m, x, c) })).sort((a, b) => b.v - a.v);
  return indices.findIndex((x) => x.id === e.id) + 1;
}

/** Action commune : commande, message de retour, rafraîchissement. */
function useAgir(partie: Partie, nav: Navigation) {
  const [msg, setMsg] = useState<string | null>(null);
  const agir = (t: string, prm: Record<string, unknown>, ok: string) => {
    const r = commander(partie, t, prm);
    setMsg(r.ok ? ok : `⛔ Impossible : ${(r as { motif: string }).motif}`);
    nav.rafraichir();
    return r.ok;
  };
  return [msg, agir] as const;
}

/** Décisions techniques en attente (alertes, pistes, dilemmes) : toujours en tête. */
export function DilemmesTechniques({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, agir] = useAgir(partie, nav);
  return (
    <>
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      {dilemmes(m, e.id).map((d) => (
        <div key={d.id} class="carte attention">
          <h3>❗ {d.famille === 'alerte' ? 'Alerte de votre responsable' : d.famille === 'imitation' ? 'Une piste chez un concurrent' : 'Décision technique'}</h3>
          <p>« {d.texte} »</p>
          <div class="actions">{d.options.map((o) => <button key={o} class={`btn ${o === d.recommandation ? 'principal' : ''}`} onClick={() => agir('conception.dilemme', { dilemme: d.id, option: o }, 'Décision prise.')}>{LIB_OPTION[o] ?? o}</button>)}</div>
          <p class="muted petit">Le bouton en rouge est la recommandation de votre responsable : ses conseils sont plus fiables quand il est compétent et reposé, jamais certains.</p>
        </div>
      ))}
    </>
  );
}

/** Rang de la voiture sur les circuits à venir : points forts et faibles. */
export function CarteCircuits({ partie }: { partie: Partie }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const tries = circuitsAVenir(m).map((c) => ({ c, r: rangSur(m, e, c) })).sort((a, b) => a.r - b.r);
  if (!tries.length) return null;
  return (
    <div class="carte">
      <h3>Votre voiture, circuit par circuit</h3>
      <p class="muted petit">Rang de votre voiture parmi les {ecuriesActives(m).length} sur les circuits à venir (temps au tour calculé sur le tracé réel).</p>
      <p>👍 Points forts : {tries.slice(0, 3).map((x) => `${x.c.nom} (${x.r}e)`).join(', ')}<br />👎 Points faibles : {tries.slice(-3).reverse().map((x) => `${x.c.nom} (${x.r}e)`).join(', ')}</p>
    </div>
  );
}

const avancement = (p: { joursRestants: number; joursTotal: number; fabricationJoursRestants?: number }) => (p.fabricationJoursRestants !== undefined ? 1 : Math.max(0, Math.min(1, 1 - p.joursRestants / p.joursTotal)));

/** Sous-onglet « Projets en cours » : équipes, soufflerie, budget ; une seule liste (conception, fabrication, file d'attente). */
export function ProjetsEnCours({ partie, nav, nouveau }: { partie: Partie; nav: Navigation; nouveau: () => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, agir] = useAgir(partie, nav);
  const [confirmer, setConfirmer] = useState<string | null>(null);
  const delegue = estDelegue(m, e, 'recherche');
  const enCours = projets(m, e.id);
  const souff = allocationPeriode(m, e.id);
  const file = e.fileProjets ?? [];
  return (
    <>
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      {!delegue && <CarteConseilsDT m={m} ecurie={e.id} />}
      {/* 12/12/2026 : chiffres des pôles en tuiles colorées (fatigue : vert fraîche, orange fatiguée, rouge épuisée). */}
      <Tuiles>
        {(['aero', 'conception'] as const).map((pole) => {
          const f = fatiguePole(m, e.id, pole), eff = departementDe(m, e.id, pole)?.effectif ?? 0;
          const occ = enCours.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length;
          return <Tuile key={pole} titre={pole === 'aero' ? 'Pôle aérodynamique' : 'Pôle conception'} valeur={`${eff} ingénieurs`} ton={f < 30 ? 'bon' : f < 55 ? 'moyen' : 'mauvais'}
            sous={`${occ}/${emplacements(m, e.id, pole)} projets · ${f < 30 ? 'équipe fraîche' : f < 55 ? 'équipe fatiguée' : 'équipe épuisée'}`} />;
        })}
        <Tuile titre="Soufflerie par période" valeur={`${Math.round(souff.heures)} h`} sous={`${Math.round(souff.cfd)} simulations · barème ${Math.round(souff.bareme * 100)} % (plus vous êtes loin au championnat, plus vous en avez)`} />
        {financesDe(m, e.id)?.budget.annee !== m.date.annee
          ? <Tuile titre="Budget pièces restant" valeur="—" sous="fixé à la première écriture comptable" />
          : <Tuile titre="Budget pièces restant" valeur={meur(Math.max(0, enveloppeRestante(m, e.id)))} ton={enveloppeRestante(m, e.id) > 0 ? 'neutre' : 'mauvais'} sous="cette année" />}
      </Tuiles>
      <CarteComprehension m={m} e={e} delegue={delegue} agir={agir} />
      <div class="carte pleine">
        {/* 15/12/2026 (porteur) : projets en cours rapportés au nombre possible, par pôle (fabrication non comptée). */}
        <h3>Projets en cours <span class="petit muted">{(['aero', 'conception'] as const).map((pole) => `${pole === 'aero' ? 'aéro' : 'conception'} ${enCours.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length}/${emplacements(m, e.id, pole)}`).join(' · ')}</span></h3>
        {enCours.length === 0 && <p class="muted">Aucun projet en cours.</p>}
        <AvisPilote m={m} e={e} />
        <ul class="tech-projets" data-visite="projets-en-cours">
          {enCours.map((p) => {
            const t = p.type as TypePiece, fab = p.fabricationJoursRestants !== undefined;
            return (
              <li key={p.id}>
                <div class="tp-nom"><strong>{p.recherche ? '🔬 ' : ''}{PIECES[t].libelle}</strong><span class="petit muted">{p.recherche ? `recherche pour ${p.recherche === 'suivante' ? 'la saison suivante' : 'le futur règlement'}` : libConcept(t, p.concept)}{p.essaisRenforces ? ' · essais renforcés' : ''}</span></div>
                <div class="tp-etat">
                  <span class="petit">{fab ? `🔧 Fabrication : ${Math.max(0, Math.ceil(p.fabricationJoursRestants!))} jours` : `${p.recherche ? '🔬 Recherche' : '✏️ Conception'} : ${Math.round(100 * avancement(p))} % · ${Math.max(0, Math.ceil(p.joursRestants))} jours`}</span>
                  <span class="barre"><span style={{ width: `${Math.round(100 * avancement(p))}%`, background: fab ? 'var(--green)' : 'var(--yellow)' }} /></span>
                  {!fab && <span class="petit muted">vitesse × {facteurIngenieurs(m, p).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}{p.prioritaire ? ' · prioritaire' : ''}</span>}
                </div>
                {!fab && PIECES[t].pole === 'aero' && <BlocSoufflerie m={m} p={p} delegue={delegue} agir={agir} />}
                {!delegue && !fab && (
                  <div class="tp-actions">
                    <select value={p.rythme ?? 'normal'} title="Rythme" onChange={(v) => agir('conception.rythme', { projet: p.id, rythme: (v.target as HTMLSelectElement).value }, 'Rythme modifié.')}>{Object.entries(LIB_RYTHME).map(([k, l]) => <option key={k} value={k}>Rythme {l}{k === rythmeConseille(m, e.id, p) ? ' (conseillé)' : ''}</option>)}</select>
                    {rythmeConseille(m, e.id, p) !== (p.rythme ?? 'normal') && <span class="petit attention">Votre directeur technique mettrait ce projet en rythme {LIB_RYTHME[rythmeConseille(m, e.id, p)]} ({rythmeConseille(m, e.id, p) === 'allege' ? 'équipe épuisée' : rythmeConseille(m, e.id, p) === 'intensif' ? 'équipe fraîche et enjeu, ou fin de projet' : 'rythme sans surcoût'}).</span>}
                    <button class={`btn ${p.prioritaire ? 'actif' : ''}`} onClick={() => agir('conception.priorite', { projet: p.id, prioritaire: !p.prioritaire }, p.prioritaire ? 'Le projet n’est plus prioritaire.' : 'Projet prioritaire : il reçoit plus d’ingénieurs.')}>⚡ Prioritaire</button>
                    {confirmer === p.id
                      ? <button class="btn danger" onClick={() => { agir('conception.annuler', { projet: p.id }, 'Projet abandonné (coût de conception non remboursé).'); setConfirmer(null); }}>Confirmer l’abandon</button>
                      : <button class="btn" title="Abandonner (coût non remboursé)" onClick={() => setConfirmer(p.id)}>✕</button>}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        {!delegue && <button class="btn principal" onClick={nouveau}>＋ Nouveau projet</button>}
        {delegue && <p class="muted petit">Recherche et conception déléguées : votre directeur technique lance les projets. <button class="btn petit" onClick={() => agir('joueur.deleguer', { ecurie: e.id, domaine: 'recherche', actif: false }, 'Vous dirigez maintenant la recherche et la conception.')}>Reprendre la main</button></p>}
      </div>
      <div class="carte pleine">
        <h3>File d’attente ({file.length}/{FILE_PROJETS.tailleMax})</h3>
        {file.length === 0 ? <p class="muted petit">Vide. Un projet mis en file démarre seul, dans l’ordre, dès que son pôle a une équipe libre, qu’aucun projet ne tourne sur la même pièce et que le budget le couvre.</p> : (
          <ol class="liste-faits">
            {file.map((x, i) => <li key={`${x.type}-${i}`}><strong>{PIECES[x.type as TypePiece].libelle}</strong> ({libConcept(x.type as TypePiece, x.concept)}{x.essais ? ', essais renforcés' : ''}) {!delegue && <button class="btn petit" onClick={() => agir('conception.file', { ecurie: e.id, action: 'retirer', rang: i }, 'Retiré de la file d’attente.')}>Retirer</button>}</li>)}
          </ol>
        )}
      </div>
    </>
  );
}

const CONCEPTS = [-1, -0.5, -0.25, 0, 0.25, 0.5, 1];
type EtapeProjet = 1 | 2 | 3 | 4;
const ETAPES: [EtapeProjet, string][] = [[1, 'Pièce'], [2, 'Essais'], [3, 'Priorités'], [4, 'Équipe et lancement']];
/** Unité affichée d'une qualité (les paramètres sont des écarts à la voiture de référence, en %, sauf le refroidissement, en points). */
const unite = (id: string) => (id === 'refroidissement' ? ' pt' : ' %');
const signe = (x: number, n = 2) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${Math.abs(x).toLocaleString('fr-FR', { maximumFractionDigits: n })}`;

/**
 * Nuit du 30/11 (2) — refonte de l'assistant de conception sur le modèle de référence du porteur (F1 Manager : « choisir la pièce, tests,
 * priorités de conception, équipe et approche, résumé, confirmer »), adapté à notre moteur : 4 étapes à gauche, l'explication au centre,
 * l'effet prévu sur la voiture à droite (classement sur la grille ou valeurs), toujours visible. Mêmes commandes qu'avant.
 */
export function NouveauProjet({ partie, nav, pieceInitiale, fini }: { partie: Partie; nav: Navigation; pieceInitiale?: TypePiece; fini: () => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, agir] = useAgir(partie, nav);
  const [etape, setEtape] = useState<EtapeProjet>(pieceInitiale ? 2 : 1);
  const circuits = circuitsAVenir(m);
  const conseils = Object.fromEntries(TYPES_PIECES.map((t) => [t, meilleurProjet(m, e, t, circuits)])) as Record<TypePiece, { concept: number; gain: number }>;
  // Audit v1.26 (f) : la pièce conseillée (et présélectionnée) est la meilleure parmi celles qui n'ont pas déjà un projet en cours.
  const occupees = new Set(projets(m, e.id).map((p) => p.type));
  const libres = TYPES_PIECES.filter((t) => !occupees.has(t));
  // D-344 (mesure D-343) : le directeur technique met d'abord la place libre d'un pôle en recherche s'il en manque ; la conception n'est
  // conseillée que sur un pôle où la recherche est faite.
  const rechercheConseil = { aero: rechercheAConseiller(m, e.id, 'aero'), conception: rechercheAConseiller(m, e.id, 'conception') };
  const pourConception = libres.filter((t) => !rechercheConseil[PIECES[t].pole as 'aero' | 'conception']);
  const parmi = pourConception.length ? pourConception : libres.length ? libres : [...TYPES_PIECES];
  const meilleure = parmi.reduce((a, b) => (conseils[b].gain / coutTotal(b) > conseils[a].gain / coutTotal(a) ? b : a));
  const conceptionConseillee = pourConception.length > 0;
  const [type, setType] = useState<TypePiece>(pieceInitiale ?? meilleure);
  const [concept, setConcept] = useState<number>(conseils[pieceInitiale ?? meilleure].concept);
  const [essais, setEssais] = useState<'normaux' | 'renforces'>('normaux');
  const [rythme, setRythme] = useState<'allege' | 'normal' | 'intensif'>('normal');
  const [prioritaire, setPrioritaire] = useState(false);
  const [niveauSouff, setNiveauSouff] = useState<NiveauSoufflerie | null>(null); // D-246 : null = conseil du responsable aéro
  const [vueEffet, setVueEffet] = useState<'rang' | 'valeur'>('rang');
  const [confirmer, setConfirmer] = useState(false);
  const tempsMoyen = circuits.length ? circuits.reduce((a, c) => a + (c.sensibilites?.tempsS ?? 85), 0) / circuits.length : 85;
  const secondes = (pct: number) => `${(Math.round((pct / 100) * tempsMoyen * 1000) / 1000).toLocaleString('fr-FR')} s`;
  const enCours = projets(m, e.id);
  const choisirPiece = (t: TypePiece) => { setType(t); setConcept(conseils[t].concept); setEtape(2); };
  if (estDelegue(m, e, 'recherche')) return (
    <div class="carte">
      <h3>Votre directeur technique décide</h3>
      <p class="muted">Recherche et conception sont déléguées : il lance lui-même les projets. Reprenez la main pour choisir vos pièces.</p>
      <button class="btn principal" onClick={() => agir('joueur.deleguer', { ecurie: e.id, domaine: 'recherche', actif: false }, 'Vous dirigez maintenant la recherche et la conception.')}>Reprendre la main</button>
      {msg && <p class="retour">{msg}</p>}
    </div>
  );
  const effet = effetPrevuProjet(m, e, type, concept);
  const def = PIECES[type];
  const coutConception = def.coutProjetMEUR * (essais === 'renforces' ? 1 + ESSAIS_RENFORCES.surcout : 1);
  // D-237 : le projet ne paie que la conception ; la fabrication se commande et se paie à part (onglet Fabrication).
  const cout = coutConception;
  const reste = enveloppeRestante(m, e.id);
  const actuelle = piecesInstallees(m, e.id).find((x) => x.type === type);
  const souff = allocationPeriode(m, e.id);
  const pole = def.pole as 'aero' | 'conception';
  const fatigue = fatiguePole(m, e.id, pole), ingenieurs = departementDe(m, e.id, pole)?.effectif ?? 0;
  const occupes = enCours.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length;
  const joursConception = Math.round(def.conceptionJours / RYTHMES.vitesse[rythme]);
  const deja = enCours.some((p) => p.type === type);
  const plein = occupes >= emplacements(m, e.id, pole);
  const lancer = () => {
    if (!agir('conception.lancer', { ecurie: e.id, type, concept, essais }, `Projet lancé : ${def.libelle}.`)) { setConfirmer(false); return; }
    const p = projets(m, e.id).filter((x) => x.type === type).pop();
    if (p && rythme !== 'normal') agir('conception.rythme', { projet: p.id, rythme }, `Projet lancé : ${def.libelle}, rythme ${LIB_RYTHME[rythme]}.`);
    if (p && prioritaire) agir('conception.priorite', { projet: p.id, prioritaire: true }, `Projet lancé : ${def.libelle}, prioritaire.`);
    if (p && def.pole === 'aero') { const n = niveauSouff ?? conseilSoufflerie(m, p); if (n !== 'normale') agir('conception.soufflerie_projet', { projet: p.id, niveau: n }, `Projet lancé : ${def.libelle}, soufflerie ${LIB_SOUFFLERIE[n].toLowerCase()}.`); }
    setConfirmer(false); fini();
  };
  return (
    <div class="tech-assistant">
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      <div class="tech-etapes">
        {ETAPES.map(([n, l]) => <button key={n} class={`tech-etape ${etape === n ? 'actif' : ''} ${etape > n ? 'faite' : ''}`} onClick={() => setEtape(n)}>{n}. {l}</button>)}
      </div>
      <div class="tech-trois">
        {/* Gauche : ce que je règle. */}
        <div class="carte">
          {etape === 1 && (
            <>
              <h3>Choisir une pièce</h3>
              {(['aero', 'conception'] as const).map((pole) => {
                const r = rechercheConseil[pole];
                if (!r) return null;
                const cout = PIECES[r.piece].coutProjetMEUR * RECHERCHE_PROJETS.cout;
                return (
                  <div key={pole} class="carte alerte-carte" data-visite={`recherche-${pole}`}>
                    <p class="petit"><strong>🔬 Conseil de votre directeur technique :</strong> il mettrait la place libre du pôle {pole === 'aero' ? 'aérodynamique' : 'conception'} en <strong>recherche</strong> ({PIECES[r.piece].libelle.toLowerCase()}, {r.horizon === 'suivante' ? `pour relever notre plafond dès ${m.date.annee + 1}` : 'pour le nouveau règlement'}). Concevoir une pièce de plus aujourd’hui rapporte vite, mais sans recherche la voiture suivante repart de loin.</p>
                    <button class="btn principal" onClick={() => { if (agir('conception.lancer', { ecurie: e.id, type: r.piece, concept: 0, recherche: r.horizon }, `Recherche lancée : ${PIECES[r.piece].libelle.toLowerCase()}.`)) fini(); }}>Lancer cette recherche · {meur(cout)}</button>
                  </div>
                );
              })}
              <ul class="tech-pieces">
                {TYPES_PIECES.map((t) => {
                  const pos = positionPiece(m, e.id, t), occupe = enCours.some((p) => p.type === t);
                  return (
                    <li key={t} data-visite={`projet-${t}`} class={`${t === type ? 'choisi' : ''}`} onClick={() => choisirPiece(t)}>
                      <strong>{PIECES[t].libelle}{occupe ? ' ❗' : ''}</strong>
                      <span class="petit muted">{pos ? `${pos.rang}e sur ${pos.nombre} · ${pos.mot}` : ''}{occupe ? ' · projet déjà en cours' : ''}</span>
                      <span class="petit">{conseils[t].gain > 0.005 ? `≈ ${secondes(conseils[t].gain)} par tour à gagner` : 'peu à gagner'}{t === meilleure && conceptionConseillee && conseils[t].gain > 0.005 ? <span class="badge">conseillé</span> : null}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {etape === 2 && (
            <>
              <h3>{def.libelle} : essais</h3>
              <ul class="tech-recap">
                <li><span>Soufflerie (cette période)</span><strong>{Math.round(souff.heures)} h</strong></li>
                <li><span>Simulations (CFD)</span><strong>{Math.round(souff.cfd)}</strong></li>
                <li><span>Barème selon votre classement</span><strong>{Math.round(souff.bareme * 100)} %</strong></li>
              </ul>
              {def.pole === 'aero' ? (
                <>
                  <p class="petit muted">Ces heures sont partagées entre vos projets aéro en cours ({occupes} sur ce pôle) selon le niveau de soufflerie de chacun. « Beaucoup » sur une pièce en retard : elle reçoit plus d’heures (meilleure pièce, estimation plus juste) ; les autres en reçoivent moins.</p>
                  <div class="tech-choix quatre" data-visite="soufflerie">
                    {NIVEAUX_SOUFFLERIE.map((n) => {
                      const c = conseilSouffleriePiece(m, e.id, type), conseille = c === n, actif = (niveauSouff ?? c) === n;
                      return <button key={n} class={`tech-option ${actif ? 'actif' : ''}`} onClick={() => setNiveauSouff(n)}><strong>Soufflerie : {LIB_SOUFFLERIE[n].toLowerCase()}</strong>{conseille ? <small class="badge">conseillé</small> : null}</button>;
                    })}
                  </div>
                </>
              ) : <p class="petit muted">Le châssis et les suspensions ne passent pas en soufflerie : seules les pièces aérodynamiques en reçoivent.</p>}
              <div class="tech-choix">
                <button class={`tech-option ${essais === 'normaux' ? 'actif' : ''}`} onClick={() => setEssais('normaux')}><strong>Essais normaux</strong><small>coût de conception {meur(def.coutProjetMEUR)}</small></button>
                <button class={`tech-option ${essais === 'renforces' ? 'actif' : ''}`} onClick={() => setEssais('renforces')}><strong>Essais renforcés</strong><small>+{Math.round(100 * ESSAIS_RENFORCES.surcout)} % ({meur(def.coutProjetMEUR * (1 + ESSAIS_RENFORCES.surcout))}) · résultat {Math.round(100 * (1 - ESSAIS_RENFORCES.facteurIncertitude))} % moins incertain</small></button>
              </div>
              <button class="btn principal" onClick={() => setEtape(3)}>Suivant ›</button>
            </>
          )}
          {etape === 3 && (
            <>
              <h3>{def.libelle} : priorités</h3>
              <p class="petit muted">Vers quoi pousser la nouvelle version ? Votre responsable conseille la position marquée ●.</p>
              <div class="tech-curseur">
                <span class="petit">{def.conceptMoins}</span>
                <div class="tech-crans">{CONCEPTS.map((c) => <button key={c} class={`cran ${c === concept ? 'actif' : ''}`} title={String(c)} onClick={() => setConcept(c)}>{c === conseils[type].concept ? '●' : ''}</button>)}</div>
                <span class="petit">{def.conceptPlus}</span>
              </div>
              <table class="compact tech-priorites">
                <thead><tr><th>Ce que la pièce change</th><th>Actuel</th><th>Nouveau</th></tr></thead>
                <tbody>
                  {effet.apres.map((q, i) => {
                    const sens = QUALITES_VOITURE.find((x) => x.id === q.id)?.sens ?? 1, av = effet.avant[i]!, d = sens * (q.valeur - av.valeur);
                    if (Math.abs(d) < 0.005) return null;
                    return <tr key={q.id}><td>{q.libelle}{q.importance ? <span class="q-etoiles">{q.importance === 2 ? ' ★★' : ' ★'}</span> : null}</td><td>{signe(sens * av.valeur)}{unite(q.id)}</td><td class={d > 0 ? 'ok' : 'ko'}>{signe(d)}{unite(q.id)}</td></tr>;
                  })}
                </tbody>
              </table>
              <p class="petit">Choix : <strong>{libConcept(type, concept)}</strong>{actuelle && Math.abs(concept - actuelle.concept) > 0.01 ? ' · s’éloigner de la pièce actuelle coûte un peu d’efficacité au départ' : ''}.</p>
              <button class="btn principal" onClick={() => setEtape(4)}>Suivant ›</button>
            </>
          )}
          {etape === 4 && (
            <>
              <h3>Équipe et lancement</h3>
              <div class="tech-choix trois">
                {(['allege', 'normal', 'intensif'] as const).map((r) => (
                  <button key={r} class={`tech-option ${rythme === r ? 'actif' : ''}`} onClick={() => setRythme(r)}>
                    <strong>Rythme {LIB_RYTHME[r]}</strong>
                    <small>vitesse × {RYTHMES.vitesse[r].toLocaleString('fr-FR')} · fatigue × {RYTHMES.charge[r].toLocaleString('fr-FR')}</small>
                  </button>
                ))}
              </div>
              <label class="case"><input type="checkbox" checked={prioritaire} onChange={() => setPrioritaire(!prioritaire)} /> Projet prioritaire : il reçoit deux parts des ingénieurs du pôle (les autres projets ralentissent).</label>
              <ul class="tech-recap">
                <li><span>Pièce</span><strong>{def.libelle} · {libConcept(type, concept)}</strong></li>
                <li><span>Ingénieurs du pôle</span><strong>{ingenieurs} · {fatigue < 30 ? 'frais' : fatigue < 55 ? 'fatigués' : 'épuisés'} · {occupes} projet{occupes > 1 ? 's' : ''} en cours</strong></li>
                <li><span>Conception (estimation)</span><strong>≈ {joursConception} jours{occupes ? ', plus si le pôle est chargé' : ''}</strong></li>
                <li><span>Fabrication (ensuite, à part)</span><strong>{FABRICATION.approches.normale.jours} jours et {meur(def.coutUnitaireMEUR)} par exemplaire (approche normale)</strong></li>
                <li><span>Coût de la conception</span><strong>{meur(cout)}</strong></li>
                <li><span>Budget pièces disponible</span><strong class={reste < cout ? 'ko' : ''}>{meur(Math.max(0, reste))}</strong></li>
                <li><span>Gain estimé</span><strong>{conseils[type].concept === concept && conseils[type].gain > 0 ? `≈ ${secondes(conseils[type].gain)} par tour` : 'voir l’effet à droite'}</strong></li>
              </ul>
              {deja && <p class="alerte petit">Un projet est déjà en cours sur cette pièce : mettez celui-ci en file d’attente.</p>}
              {plein && !deja && <p class="alerte petit">Le pôle {pole === 'aero' ? 'aérodynamique' : 'conception'} a déjà {occupes} projets (le maximum) : mettez celui-ci en file d’attente, il partira dès qu’une équipe se libère.</p>}
              {reste < cout && <p class="alerte petit">Le budget de pièces de l’année ne couvre pas ce projet{m.date.semaine <= 2 ? ' (il est fixé après la première semaine)' : ''} : mettez-le en file d’attente, ou augmentez le budget de développement dans Finances.</p>}
              <div class="actions">
                <button class="btn principal" disabled={deja || plein || reste < cout} onClick={() => setConfirmer(true)}>✔ Confirmer · {meur(cout)}</button>
                <button class="btn" onClick={() => { if (agir('conception.file', { ecurie: e.id, action: 'ajouter', type, concept, essais }, 'Projet ajouté à la file d’attente.')) fini(); }}>Mettre en file d’attente</button>
              </div>
            </>
          )}
        </div>
        {/* Centre : l'explication de ce que je touche. */}
        <div class="carte">
          <h3>{etape === 2 ? 'Soufflerie et simulations' : etape === 4 ? 'Rythme et priorité' : def.libelle}</h3>
          {etape === 2 ? <p class="petit">Les essais en soufflerie et les simulations numériques améliorent la pièce et le savoir de votre équipe. Des essais renforcés coûtent plus cher mais rendent le résultat plus sûr : une pièce moins bonne que prévu arrive moins souvent.</p>
            : etape === 4 ? <p class="petit">Un rythme intensif va plus vite mais fatigue vos ingénieurs : au-delà d’un seuil, les erreurs et les défauts cachés deviennent plus probables. Allégé : plus lent, l’équipe récupère.</p>
              : <p class="petit">{AIDE_PIECE[type]}</p>}
          <ul class="tech-recap">
            <li><span>Version actuelle</span><strong>{actuelle ? `v${actuelle.version} · ${libConcept(type, actuelle.concept)}` : '—'}</strong></li>
            <li><span>Sur la grille</span><strong>{positionPiece(m, e.id, type) ? `${positionPiece(m, e.id, type)!.rang}e · ${positionPiece(m, e.id, type)!.mot}` : '—'}</strong></li>
            <li><span>Conception</span><strong>{deja ? 'en cours' : 'libre'}</strong></li>
          </ul>
          <p class="petit muted">Un projet ne crée pas une meilleure pièce à coup sûr : le résultat réel dépend de vos ingénieurs, de leur fatigue et de la chance.</p>
        </div>
        {/* Droite : l'effet sur la voiture. */}
        <div class="carte">
          <div class="tech-effet-tete">
            <h3>Effet prévu</h3>
            <span class="onglets-mini">
              <button class={`btn petit ${vueEffet === 'rang' ? 'actif' : ''}`} onClick={() => setVueEffet('rang')}>Sur la grille</button>
              <button class={`btn petit ${vueEffet === 'valeur' ? 'actif' : ''}`} onClick={() => setVueEffet('valeur')}>Valeurs</button>
            </span>
          </div>
          {(() => { const rc = rendementConstate(m, e.id, PIECES[type].pole as 'aero' | 'conception'); if (!rc) return null; if (rc.rapport < 0) return <p class="petit attention">Rendement constaté de vos {rc.pieces} derniers projets {PIECES[type].pole === 'aero' ? 'aéro' : 'de conception'} : en moyenne, vos ingénieurs les ont estimés moins bons que la pièce qu’ils devaient battre. Comptez sur nettement moins que ce qui est annoncé.</p>; const pct = Math.round(Math.max(0, Math.min(RENDEMENT_CONSTATE.affichageMax, rc.rapport)) * 100); return <p class={`petit ${pct < 85 ? 'attention' : 'muted'}`}>Rendement constaté de vos {rc.pieces} derniers projets {PIECES[type].pole === 'aero' ? 'aéro' : 'de conception'} : {rc.rapport > RENDEMENT_CONSTATE.affichageMax ? `plus de ${pct}` : pct} % du gain annoncé au lancement (estimations de vos ingénieurs en fin de conception).{pct < 85 ? ' Comptez sur un peu moins que ce qui est annoncé.' : pct > 115 ? ' Vos projets font mieux que l’annonce.' : ''}</p>; })()}
          {(() => { const r = versionEnRoute(m, e.id, type); return r ? <p class="attention petit">La version {r.version} de cette pièce est déjà en route ({r.conceptionSeule ? 'conçue, pas encore montée' : 'en réserve'}). Ce projet partira d’elle si elle est montée avant la fin de la conception : l’effet prévu est celui qu’il ajoute à la v{r.version}, et non à la pièce montée aujourd’hui. Si vous ne la montez pas, le gain sera plus grand.</p> : null; })()}
          <ul class="qualites-liste effet">
            {effet.apres.map((q, i) => {
              const sens = QUALITES_VOITURE.find((x) => x.id === q.id)?.sens ?? 1;
              const avant = effet.avant[i]!, d = avant.rang - q.rang, dv = sens * (q.valeur - avant.valeur);
              const mieux = dv > 0;
              return vueEffet === 'rang'
                ? <li key={q.id} title={q.aide}><span class="q-nom">{q.libelle}{q.importance ? <span class="q-etoiles">{q.importance === 2 ? ' ★★' : ' ★'}</span> : null}</span><span class="q-rang">{avant.rang}e</span><span class={`q-delta ${d > 0 ? 'ok' : d < 0 ? 'ko' : ''}`}>{d > 0 ? `▲ ${q.rang}e` : d < 0 ? `▼ ${q.rang}e` : '='}</span></li>
                : <li key={q.id} title={q.aide}><span class="q-nom">{q.libelle}{q.importance ? <span class="q-etoiles">{q.importance === 2 ? ' ★★' : ' ★'}</span> : null}</span><span class="q-rang">{signe(sens * avant.valeur, 1)}</span><span class={`q-delta ${Math.abs(dv) < 0.005 ? '' : mieux ? 'ok' : 'ko'}`}>{Math.abs(dv) < 0.005 ? '=' : `${signe(dv)}${unite(q.id)}`}</span></li>;
            })}
          </ul>
          <p class="petit muted">Estimation de votre responsable, si la pièce sortait aujourd’hui. Valeurs : écart à une voiture de référence (en %), « + » = mieux. ★ : compte au prochain circuit.</p>
        </div>
      </div>
      {confirmer && (
        <div class="ce-voile" onClick={() => setConfirmer(false)}>
          <div class="ce-fenetre tech-confirmer" onClick={(x) => x.stopPropagation()}>
            <h2>Commencer le projet</h2>
            <p class="muted">{def.libelle} · {libConcept(type, concept)} · essais {essais === 'renforces' ? 'renforcés' : 'normaux'} · rythme {LIB_RYTHME[rythme]}{prioritaire ? ' · prioritaire' : ''}</p>
            <div class="tech-cout">{meur(cout)}</div>
            <ul class="tech-recap">
              <li><span>Version prête à fabriquer dans</span><strong>≈ {joursConception} jours</strong></li>
              <li><span>Budget pièces restant ensuite</span><strong class={reste - cout < 0 ? 'ko' : ''}>{meur(reste - cout)}</strong></li>
            </ul>
            <p class="petit muted">La dépense compte dans le plafond budgétaire. Abandonner le projet ne rembourse pas la conception. À la fin, la version est rangée à l’atelier : lancez sa fabrication dans Technique → Fabrication.</p>
            <div class="actions"><button class="btn principal" onClick={lancer}>Lancer</button><button class="btn" onClick={() => setConfirmer(false)}>Annuler</button></div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Une phrase par pièce : ce qu'elle fait. */
const AIDE_PIECE: Record<TypePiece, string> = {
  chassis: 'La structure de la voiture : elle porte toutes les pièces et pèse sur la masse, la rigidité et la fiabilité.',
  aileron_avant: 'La première pièce que touche l’air : elle règle l’appui à l’avant et prépare le flux pour tout le reste.',
  aileron_arriere: 'L’appui à l’arrière contre la vitesse de pointe : le grand compromis entre virages et lignes droites.',
  pontons: 'Les flancs de la voiture : ils refroidissent le moteur et guident l’air vers l’arrière.',
  fond_plat: 'Le dessous de la voiture : l’effet de sol, la plus grande source d’appui.',
  suspensions: 'Elles tiennent la voiture sur la piste : virages lents, motricité, pneus.',
};

/**
 * D-273 : compréhension de la voiture actuelle (estimation de l'ingénieur en chef) et programme de compréhension (même commande que l'IA).
 * Montrée seulement s'il reste quelque chose à comprendre ou si le programme tourne.
 */
function CarteComprehension({ m, e, delegue, agir }: { m: Monde; e: Ecurie; delegue: boolean; agir: (t: string, prm: Record<string, unknown>, ok: string) => unknown }) {
  const estime = deficitEstime(m, e.id), actif = !!e.programmeComprehension;
  if (!actif && estime < COMPREHENSION.seuilCompris) return null;
  const dix = dixiemesComprehension(estime), P = PROGRAMME_COMPREHENSION;
  return (
    <div class="carte pleine">
      <h3>Compréhension de la voiture</h3>
      <p class="petit">Votre ingénieur en chef estime qu’il reste {dix >= 1 ? <>environ <strong>{dix} dixième{dix > 1 ? 's' : ''} au tour</strong></> : 'moins d’un dixième au tour'} à récupérer en comprenant la voiture. Ce retard fond course après course.</p>
      <p class="petit muted">Programme de compréhension : le retard fond {P.facteurFonte} fois plus vite, mais {Math.round(100 * P.partSoufflerie)} % de la soufflerie et des simulations quittent les évolutions, et il coûte {meur(P.coutSemaineMEUR)} par semaine sur le budget pièces. Il s’arrête seul quand la voiture est comprise.</p>
      <p class="petit">C’est un choix entre maintenant et l’an prochain : en moyenne, le programme fait gagner des points cette saison, mais la voiture de la saison suivante, moins développée, en fait perdre autant. Il vaut le coup quand cette saison compte plus que la prochaine (titre en jeu, objectif du propriétaire, place menacée).</p>
      {!actif && estime < P.seuilConseil && <p class="petit attention">Votre ingénieur en chef le déconseille : avec un retard aussi faible, le programme ne rapporte presque rien, même cette saison.</p>}
      {delegue ? <p class="petit muted">{actif ? 'Programme en cours, décidé par votre directeur technique.' : 'Votre directeur technique décide du programme.'}</p>
        : actif ? <button class="btn" onClick={() => agir('comprehension.programme', { ecurie: e.id, actif: false }, 'Programme de compréhension arrêté.')}>Arrêter le programme</button>
          : <button class="btn principal" onClick={() => agir('comprehension.programme', { ecurie: e.id, actif: true }, 'Programme de compréhension lancé.')}>Lancer le programme de compréhension</button>}
    </div>
  );
}

/** Sous-onglet « Recherche et avenir » (partie voiture) : soufflerie réservée à l'avenir, architecture du futur règlement. */
export function AvenirVoiture({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, agir] = useAgir(partie, nav);
  const delegue = estDelegue(m, e, 'recherche');
  const futur = reglementAnnonce(m);
  const familles = futur ? paysage(m, futur).familles : [];
  const percu = futur && familles.length ? paysagePercu(m, e.id, futur) : {};
  const choisie = futur ? e.architectures?.[futur.id] : undefined;
  const conseil = futur ? architectureRecommandee(m, e.id, futur) : undefined;
  return (
    <>
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      <div class="carte">
        <h3>Soufflerie : présent ou avenir ?</h3>
        <p class="petit muted">Les heures se répartissent maintenant projet par projet (Projets en cours) : un projet de recherche aéro en reçoit comme les autres. Pour préparer l’avenir, lancez un projet de recherche aéro et mettez-lui « beaucoup » de soufflerie. Sans aucun projet aéro, les heures de la semaine sont perdues.</p>
      </div>
      <ArchitectureActuelle partie={partie} delegue={delegue} agir={agir} />
      {futur && familles.length > 0 && (
        <div class="carte">
          <h3>Architecture du prochain règlement ({futur.debut})</h3>
          <p class="muted petit">Personne ne sait quelle architecture sera la meilleure. L’avis de votre directeur technique dépend de la recherche menée sur ce règlement et de sa vision : plus vous préparez, plus il voit juste.</p>
          <ul class="liste-faits">
            {familles.map((f) => <li key={f}><strong>{f}</strong> : {percu[f]! < 0.05 ? 'très prometteuse' : percu[f]! < 0.15 ? 'intéressante' : 'risquée'}{f === conseil ? ' (recommandée)' : ''}{f === choisie ? ' — votre choix' : ''}</li>)}
          </ul>
          {!delegue && <div class="actions">{familles.map((f) => <button key={f} class={`btn ${f === choisie ? 'principal' : ''}`} onClick={() => agir('conception.architecture', { ecurie: e.id, reglement: futur.id, famille: f }, `Architecture retenue : ${f}.`)}>{f}</button>)}</div>}
          {delegue && <p class="muted petit">Recherche déléguée : votre directeur technique choisira {conseil ? `« ${conseil} »` : 'lui-même'}.</p>}
        </div>
      )}
    </>
  );
}

/** D-258 : architecture du règlement en vigueur ; changer de concept en cours d'ère pour copier celui qui marche chez les autres. */
function ArchitectureActuelle({ partie, delegue, agir }: { partie: Partie; delegue: boolean; agir: (t: string, prm: Record<string, unknown>, ok: string) => unknown }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const r = reglementEnVigueur(m);
  if (!r || !paysage(m, r).familles.length) return null;
  const mienne = e.architectures?.[r.id];
  const obs = famillesObservees(m, r, e.id);
  const moi = efficaciteTouchee(m, e.id, r);
  const ch = e.chantierArchitecture;
  return (
    <div class="carte">
      <h3>Architecture actuelle</h3>
      <p class="petit">Votre concept : <strong>{mienne ?? '—'}</strong>{moi !== undefined ? ` (efficacité moyenne des pièces concernées : ${moi.toFixed(1).replace('.', ',')})` : ''}.</p>
      <p class="muted petit">Ce que vous voyez chez les autres (efficacité moyenne des pièces concernées) :</p>
      <ul class="liste-faits">{obs.map((x) => <li key={x.famille}><strong>{x.famille}</strong> : {x.efficacite.toFixed(1).replace('.', ',')} ({x.ecuries} écurie{x.ecuries > 1 ? 's' : ''}){x.famille === mienne ? ' — la vôtre' : ''}</li>)}</ul>
      {ch ? <p class="petit">🔧 Chantier en cours vers « {ch.famille} » : fin le {dateJeu({ annee: ch.finAnnee, semaine: ch.finSemaine })}.</p>
        : e.architecturesChangees?.includes(r.id) ? <p class="muted petit">Vous avez déjà changé d’architecture sous ce règlement.</p>
        : !delegue && (
          <>
            <p class="muted petit">Changer de concept : chantier de {CHANGEMENT_ARCHITECTURE.dureeSemaines} semaines, {CHANGEMENT_ARCHITECTURE.coutMEUR} M€. Les pièces concernées sont ensuite reconçues : vous perdez une partie de leur avance, mais votre plafond devient celui du nouveau concept. Une seule fois par règlement.</p>
            <div class="actions">{obs.filter((x) => x.famille !== mienne).map((x) => { const motif = motifRefusChangement(m, e.id, x.famille); return <button key={x.famille} class="btn" disabled={!!motif} title={motif ?? ''} onClick={() => agir('conception.changement_architecture', { ecurie: e.id, famille: x.famille }, `Chantier lancé : passage à « ${x.famille} ».`)}>Passer à « {x.famille} »</button>; })}</div>
          </>
        )}
    </div>
  );
}

/** D-246 : soufflerie d'un projet aéro : niveau (avec le conseil du responsable aéro) et ce qu'elle a déjà apporté. */
function BlocSoufflerie({ m, p, delegue, agir }: { m: Monde; p: import('../../engine').ProjetConception; delegue: boolean; agir: (t: string, prm: Record<string, unknown>, ok: string) => unknown }) {
  const x = effetsSoufflerie(m, p), conseil = conseilSoufflerie(m, p), niveau = p.soufflerie ?? 'normale';
  return (
    <div class="tp-soufflerie">
      <span class="petit">🌬 {Math.round(x.heures)} h de soufflerie · {Math.round(x.cfd)} simulations · {x.variantes}/{x.variantesMax} versions essayées · estimation {Math.round(100 * x.precision)} % plus précise · défauts repérés à {Math.round(100 * x.detection)} %{x.bonus > 0.005 ? ` · gain de la pièce +${Math.round(100 * x.bonus)} %` : ''}{x.vitesse > 0.005 ? ` · conception +${Math.round(100 * x.vitesse)} % plus rapide` : ''}</span>
      {!delegue ? (
        <span class="tp-niveaux">{NIVEAUX_SOUFFLERIE.map((n) => <button key={n} class={`btn petit ${n === niveau ? 'actif' : ''}`} onClick={() => agir('conception.soufflerie_projet', { projet: p.id, niveau: n }, `Soufflerie : ${LIB_SOUFFLERIE[n].toLowerCase()}.`)}>{LIB_SOUFFLERIE[n]}{n === conseil ? ' ★' : ''}</button>)}<small class="muted"> ★ conseil du responsable aéro</small></span>
      ) : <span class="petit muted">Soufflerie : {LIB_SOUFFLERIE[niveau].toLowerCase()} (décidée par votre directeur technique)</span>}
    </div>
  );
}

/** D-342 : le pilote de référence (meilleurs retours techniques) rend l'estimation des pièces neuves plus ou moins sûre. */
function AvisPilote({ m, e }: { m: Monde; e: Ecurie }) {
  const r = piloteReference(m, e.id);
  if (!r.pilote) return null;
  const pct = Math.round(100 * (1 - r.facteur));
  const nom = `${r.pilote.prenom} ${r.pilote.nom}`;
  return <p class="petit muted">Avis de {nom} pris en compte : {pct > 0 ? `estimation des pièces neuves ${pct} % plus sûre` : pct < 0 ? `estimation des pièces neuves ${-pct} % moins sûre (retours techniques encore limités)` : 'effet neutre sur l’estimation des pièces'}.</p>;
}

/**
 * Lot 2 du mode autonome (D-357) — « Ce que ferait votre directeur technique » : les écarts entre vos réglages et ses règles cette
 * semaine. Repliée par défaut ; aucune obligation : l'assistant de choix des pièces fait mieux que lui (mesure D-344).
 */
function CarteConseilsDT({ m, ecurie }: { m: Monde; ecurie: string }) {
  const liste = conseilsDirecteurTechnique(m, ecurie);
  return (
    <details class="carte pleine conseils-dt">
      <summary><strong>Ce que ferait votre directeur technique</strong> <span class={liste.length ? 'badge' : 'muted petit'}>{liste.length ? liste.length : 'rien à changer'}</span></summary>
      {liste.length ? (
        <ul class="liste-debrief">{liste.map((c, i) => <li key={i}>{c.texte} <span class="muted petit">({c.ou})</span></li>)}</ul>
      ) : <p class="muted petit">Vos réglages sont ceux qu’il aurait choisis cette semaine.</p>}
      <p class="muted petit">Ce sont ses règles, pas des ordres : vous pouvez faire autrement si vous savez pourquoi. Sur 10 saisons mesurées, suivre ses choix de recherche rapportait gros ; ses choix de pièces, moins que l’assistant de l’écran « Nouvelle pièce ».</p>
    </details>
  );
}
