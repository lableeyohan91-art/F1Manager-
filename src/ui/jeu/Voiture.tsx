/**
 * Phase 12a — écran Technique : la voiture et ses pièces (D-170). Refonte du 30/11 (fiche docs/systemes/fiche-onglet-technique.md) :
 * les sous-onglets « Projets en cours », « Nouveau projet » (en étapes, avec l'effet prévu avant de confirmer) et « Recherche et avenir »
 * (part de la soufflerie, architecture du futur règlement). Mêmes commandes qu'avant ; seule la présentation change.
 * Ce qui est montré est ce que le personnel de l'écurie sait : l'estimation d'un projet vient du responsable (jamais la vérité).
 */
import { useState } from 'preact/hooks';
import {
  allocationPeriode, architectureRecommandee, circuitsAVenir, coutTotal, departementDe, facteurIngenieurs, dilemmes, fatiguePole, ecuriesActives, efficaciteAttendue, enveloppeRestante, estDelegue, indiceSurCircuit, meilleurProjet, paysage, paysagePercu,
  effetPrevuProjet, piecesInstallees, positionPiece, projets, reglementAnnonce, type Circuit, type Ecurie, type Monde,
} from '../../engine';
import { FILE_PROJETS, PIECES, SOUFFLERIE, TYPES_PIECES, type TypePiece } from '../../engine/balance/monoplaces';
import { ESSAIS_RENFORCES } from '../../engine/balance/capacites';
import { commander, ecurieJoueur, meur, type Partie } from './partie';
import type { Navigation } from './Jeu';

const LIB_OPTION: Record<string, string> = {
  ralentir: 'Ralentir le rythme', verifier: 'Financer une vérification', maintenir: 'Maintenir le calendrier',
  refuser: 'Refuser', explorer: 'Explorer (2 semaines, 0,45 M€)', explorer_soufflerie: 'Explorer avec la soufflerie (2 semaines, 0,45 M€)',
  prudence: 'Jouer la prudence', poursuivre: 'Poursuivre', tenter: 'Tenter', essais: 'Essais de résistance (0,4 M€, 1 semaine)', conserver: 'Garder la solution éprouvée',
  reorienter: 'Réorienter (1 semaine)',
  etudier: 'Étudier la piste', ignorer: 'Ignorer',
};
const LIB_RYTHME: Record<string, string> = { allege: 'allégé', normal: 'normal', intensif: 'intensif' };
const couleurFatigue = (f: number) => (f < 30 ? 'var(--green)' : f < 55 ? 'var(--yellow)' : 'var(--accent)');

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
      <div class="carte pleine">
        <div class="tech-entete">
          {(['aero', 'conception'] as const).map((pole) => {
            const f = fatiguePole(m, e.id, pole), eff = departementDe(m, e.id, pole)?.effectif ?? 0;
            const occ = enCours.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length;
            return <div key={pole} class="tech-chiffre"><span class="petit muted">{pole === 'aero' ? 'Pôle aérodynamique' : 'Pôle conception'}</span><strong>{eff} ingénieurs</strong><span class="petit">{occ} projet{occ > 1 ? 's' : ''} · <span style={{ color: couleurFatigue(f) }}>{f < 30 ? 'équipe fraîche' : f < 55 ? 'équipe fatiguée' : 'équipe épuisée'}</span></span></div>;
          })}
          <div class="tech-chiffre"><span class="petit muted">Soufflerie par période</span><strong>{Math.round(souff.heures)} h</strong><span class="petit">{Math.round(souff.cfd)} simulations · barème {Math.round(souff.bareme * 100)} %</span></div>
          <div class="tech-chiffre"><span class="petit muted">Budget pièces restant</span><strong>{meur(Math.max(0, enveloppeRestante(m, e.id)))}</strong><span class="petit">cette année</span></div>
        </div>
      </div>
      <div class="carte pleine">
        <h3>Projets en cours</h3>
        {enCours.length === 0 && <p class="muted">Aucun projet en cours.</p>}
        <ul class="tech-projets">
          {enCours.map((p) => {
            const t = p.type as TypePiece, fab = p.fabricationJoursRestants !== undefined;
            return (
              <li key={p.id}>
                <div class="tp-nom"><strong>{PIECES[t].libelle}</strong><span class="petit muted">{libConcept(t, p.concept)}{p.essaisRenforces ? ' · essais renforcés' : ''}</span></div>
                <div class="tp-etat">
                  <span class="petit">{fab ? `🔧 Fabrication : ${Math.max(0, Math.ceil(p.fabricationJoursRestants!))} jours` : `✏️ Conception : ${Math.round(100 * avancement(p))} % · ${Math.max(0, Math.ceil(p.joursRestants))} jours`}</span>
                  <span class="barre"><span style={{ width: `${Math.round(100 * avancement(p))}%`, background: fab ? 'var(--green)' : 'var(--yellow)' }} /></span>
                  {!fab && <span class="petit muted">vitesse × {facteurIngenieurs(m, p).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}{p.prioritaire ? ' · prioritaire' : ''}</span>}
                </div>
                {!delegue && !fab && (
                  <div class="tp-actions">
                    <select value={p.rythme ?? 'normal'} title="Rythme" onChange={(v) => agir('conception.rythme', { projet: p.id, rythme: (v.target as HTMLSelectElement).value }, 'Rythme modifié.')}>{Object.entries(LIB_RYTHME).map(([k, l]) => <option key={k} value={k}>Rythme {l}</option>)}</select>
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

/** Sous-onglet « Nouveau projet » : 1. la pièce, 2. l'orientation (effet prévu en direct), 3. essais et récapitulatif. */
export function NouveauProjet({ partie, nav, pieceInitiale, fini }: { partie: Partie; nav: Navigation; pieceInitiale?: TypePiece; fini: () => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [msg, agir] = useAgir(partie, nav);
  const [etape, setEtape] = useState<1 | 2 | 3>(pieceInitiale ? 2 : 1);
  const [type, setType] = useState<TypePiece>(pieceInitiale ?? 'aileron_arriere');
  const circuits = circuitsAVenir(m);
  const conseils = Object.fromEntries(TYPES_PIECES.map((t) => [t, meilleurProjet(m, e, t, circuits)])) as Record<TypePiece, { concept: number; gain: number }>;
  const meilleure = TYPES_PIECES.reduce((a, b) => (conseils[b].gain / coutTotal(b) > conseils[a].gain / coutTotal(a) ? b : a));
  const [concept, setConcept] = useState<number>(conseils[pieceInitiale ?? 'aileron_arriere'].concept);
  const [essais, setEssais] = useState<'normaux' | 'renforces'>('normaux');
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
  const cout = coutTotal(type) * (essais === 'renforces' ? 1 + ESSAIS_RENFORCES.surcout * PIECES[type].coutProjetMEUR / coutTotal(type) : 1);
  const reste = enveloppeRestante(m, e.id);
  const actuelle = piecesInstallees(m, e.id).find((x) => x.type === type);
  return (
    <div class="tech-assistant">
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      <div class="tech-etapes">
        {(['La pièce', 'L’orientation', 'Essais et lancement'] as const).map((l, i) => <button key={l} class={`tech-etape ${etape === i + 1 ? 'actif' : ''} ${etape > i + 1 ? 'faite' : ''}`} onClick={() => setEtape((i + 1) as 1 | 2 | 3)}>{i + 1}. {l}</button>)}
      </div>
      <div class="tech-trois">
        <div class="carte">
          {etape === 1 && (
            <>
              <h3>Choisir une pièce</h3>
              <ul class="tech-pieces">
                {TYPES_PIECES.map((t) => {
                  const pos = positionPiece(m, e.id, t), occupe = enCours.some((p) => p.type === t);
                  return (
                    <li key={t} class={`${t === type ? 'choisi' : ''}`} onClick={() => choisirPiece(t)}>
                      <strong>{PIECES[t].libelle}</strong>
                      <span class="petit muted">{pos ? `${pos.rang}e sur ${pos.nombre} · ${pos.mot}` : ''}{occupe ? ' · projet déjà en cours' : ''}</span>
                      <span class="petit">{conseils[t].gain > 0.005 ? `≈ ${secondes(conseils[t].gain)} par tour à gagner` : 'peu à gagner'}{t === meilleure && conseils[t].gain > 0.005 ? <span class="badge">conseillé</span> : null}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {etape === 2 && (
            <>
              <h3>{PIECES[type].libelle} : orientation</h3>
              <p class="petit muted">Vers quoi pousser la nouvelle version ? Votre responsable conseille la position marquée ●.</p>
              <div class="tech-curseur">
                <span class="petit">{PIECES[type].conceptMoins}</span>
                <div class="tech-crans">{CONCEPTS.map((c) => <button key={c} class={`cran ${c === concept ? 'actif' : ''}`} title={String(c)} onClick={() => setConcept(c)}>{c === conseils[type].concept ? '●' : ''}</button>)}</div>
                <span class="petit">{PIECES[type].conceptPlus}</span>
              </div>
              <p class="petit">Choix : <strong>{libConcept(type, concept)}</strong>{actuelle && Math.abs(concept - actuelle.concept) > 0.01 ? ' · s’éloigner de la pièce actuelle coûte un peu d’efficacité au départ' : ''}.</p>
              <button class="btn principal" onClick={() => setEtape(3)}>Suivant ›</button>
            </>
          )}
          {etape === 3 && (
            <>
              <h3>Récapitulatif</h3>
              <div class="actions">
                <button class={`btn ${essais === 'normaux' ? 'actif' : ''}`} onClick={() => setEssais('normaux')}>Essais normaux</button>
                <button class={`btn ${essais === 'renforces' ? 'actif' : ''}`} onClick={() => setEssais('renforces')}>Essais renforcés (+{Math.round(100 * ESSAIS_RENFORCES.surcout)} % du coût de conception, résultat plus sûr)</button>
              </div>
              <ul class="tech-recap">
                <li><span>Pièce</span><strong>{PIECES[type].libelle} · {libConcept(type, concept)}</strong></li>
                <li><span>Conception</span><strong>{PIECES[type].conceptionJours} jours</strong></li>
                <li><span>Fabrication</span><strong>{PIECES[type].fabricationJours} jours</strong></li>
                <li><span>Coût</span><strong>{meur(cout)}</strong></li>
                <li><span>Budget pièces disponible</span><strong class={reste < cout ? 'ko' : ''}>{meur(Math.max(0, reste))}</strong></li>
                <li><span>Gain estimé</span><strong>{conseils[type].concept === concept && conseils[type].gain > 0 ? `≈ ${secondes(conseils[type].gain)} par tour` : 'voir l’effet à droite'}</strong></li>
              </ul>
              {reste < cout && <p class="alerte petit">Le budget de pièces de l’année ne couvre pas ce projet{m.date.semaine <= 2 ? ' (il est fixé après la première semaine)' : ''} : mettez-le en file d’attente, il partira dès que le budget le permettra, ou augmentez le budget de développement dans Finances.</p>}
              <div class="actions">
                <button class="btn principal" onClick={() => { if (agir('conception.lancer', { ecurie: e.id, type, concept, essais }, 'Projet lancé.')) fini(); }}>🚀 Lancer le projet</button>
                <button class="btn" onClick={() => { if (agir('conception.file', { ecurie: e.id, action: 'ajouter', type, concept, essais }, 'Projet ajouté à la file d’attente.')) fini(); }}>Mettre en file d’attente</button>
              </div>
            </>
          )}
        </div>
        <div class="carte">
          <h3>{PIECES[type].libelle}</h3>
          <p class="petit">{AIDE_PIECE[type]}</p>
          <p class="petit muted">Les deux orientations : <strong>{PIECES[type].conceptMoins}</strong> ou <strong>{PIECES[type].conceptPlus}</strong>. Un projet ne crée pas une meilleure pièce à coup sûr : le résultat réel dépend de vos ingénieurs, de leur fatigue et de la chance.</p>
        </div>
        <div class="carte">
          <h3>Effet prévu sur la voiture</h3>
          <ul class="qualites-liste effet">
            {effet.apres.map((q, i) => {
              const avant = effet.avant[i]!, d = avant.rang - q.rang;
              return <li key={q.id} title={q.aide}><span class="q-nom">{q.libelle}{q.importance ? <span class="q-etoiles">{q.importance === 2 ? ' ★★' : ' ★'}</span> : null}</span><span class="q-rang">{avant.rang}e</span><span class={`q-delta ${d > 0 ? 'ok' : d < 0 ? 'ko' : ''}`}>{d > 0 ? `▲ ${q.rang}e` : d < 0 ? `▼ ${q.rang}e` : '='}</span></li>;
            })}
          </ul>
          <p class="petit muted">Estimation de votre responsable (classement sur la grille si la pièce sortait aujourd’hui). ★ : compte au prochain circuit.</p>
        </div>
      </div>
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
  const partRech = e.souffleriePartRecherche ?? SOUFFLERIE.partRechercheDefaut;
  return (
    <>
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      <div class="carte">
        <h3>Soufflerie : présent ou avenir ?</h3>
        <p class="petit muted">Part de la soufflerie consacrée à la recherche et à la préparation de l’avenir ; le reste sert aux projets de la voiture actuelle.</p>
        {!delegue ? (
          <div class="actions">{[0, 0.15, 0.3, 0.45, 0.6, 0.8, 1].map((x) => <button key={x} class={`btn ${Math.abs(x - partRech) < 0.01 ? 'actif' : ''}`} onClick={() => agir('conception.soufflerie', { ecurie: e.id, partRecherche: x }, 'Répartition modifiée.')}>{Math.round(x * 100)} %</button>)}</div>
        ) : <p class="muted petit">Part de la recherche : {Math.round(partRech * 100)} % (décidée par votre directeur technique).</p>}
      </div>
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
