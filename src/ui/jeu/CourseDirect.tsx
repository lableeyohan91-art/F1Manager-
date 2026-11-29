/**
 * Phase 13e (fiche docs/systemes/phase-13e-course-en-direct.md) — la course regardée en direct, tour par tour. L'écran ne calcule rien :
 * il demande au moteur l'aperçu de la course à la fin d'un tour (`apercuGrandPrix`, sans rien modifier) et envoie les ordres du joueur
 * par la commande commune `course.ordre`. Le résultat final est le même calcul que ce que le joueur a regardé.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { apercuGrandPrix, bilanOrdre, briefingCourse, humidite, motHumidite, radarEcurie, siArretMaintenant, tableauPilote, moisDeSemaine, propositionsCourse, table, TABLES, type ApercuCourse, type Ecurie, type GrandPrix, type ModeCourse, type PropositionCourse } from '../../engine';
import { commander, ecurieJoueur, nom, nomCircuit, personne, type Partie } from './partie';
import { PisteDirect } from './PisteDirect';
import { MeteoDirect } from './MeteoDirect';
import { StrategieDepart } from './StrategieDepart';

const PNEU: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', pluie: 'P', intermediaire: 'I' };
const TYPE_NZ: Record<string, string> = { sc: 'Voiture de sécurité', vsc: 'VSC', rouge: 'Drapeau rouge' };

interface Fait { tour: number; texte: string; alerte?: boolean }

/**
 * Vitesses de lecture (D-205, porteur) : multiples du temps réel d'un tour (x1 = un tour dure autant qu'en vrai, ≈ 1 min 30), puis
 * « maximum » (`TOUR_MIN_MS` par tour). Par défaut x8 : une course de 60 tours dure ≈ 10 min.
 */
const VITESSES = [1, 2, 4, 8, 16, 32, 64, 128] as const;
const VITESSE_DEFAUT = 8;
const VITESSE_MAX = 0; // code de « maximum »
const TOUR_MIN_MS = 125; // durée d'un tour à la vitesse maximale (8 tours par seconde)
/** Réaction aux moments importants (neutralisation, météo, arrêt d'un voisin, proposition du stratège). */
type ReactionMoment = 'x1' | 'pause' | 'rien';

/** Ce qui s'est passé entre deux aperçus, vu du joueur (ses pilotes, les neutralisations, la météo, les arrêts de ses adversaires directs). */
function faitsDuTour(avant: ApercuCourse, apres: ApercuCourse, nosPilotes: string[], court: (id: string) => string): Fait[] {
  const t = apres.tour, f: Fait[] = [];
  const nz = apres.etat.neutralisations[apres.etat.neutralisations.length - 1];
  if (apres.etat.neutralisations.length > avant.etat.neutralisations.length && nz) f.push({ tour: t, texte: `${TYPE_NZ[nz.type]} (${nz.cause === 'debris' ? 'débris' : `${nz.cause === 'incident' ? 'accident' : 'panne'} de ${court(nz.pilote ?? '')}`})`, alerte: true });
  if (apres.changementsMeteo.includes(t)) f.push({ tour: t, texte: 'La météo change : la piste ' + ((apres.changementsMeteo.filter((x) => x <= t).length % 2 === 1) !== apres.pluie ? 'devient mouillée' : 'sèche'), alerte: true });
  for (const id of nosPilotes) {
    const a = avant.etat.voitures[id], b = apres.etat.voitures[id];
    if (!a || !b) continue;
    if (a.enCourse && !b.enCourse) { f.push({ tour: t, texte: `${court(id)} abandonne`, alerte: true }); continue; }
    const pa = avant.etat.ordre.indexOf(id) + 1, pb = apres.etat.ordre.indexOf(id) + 1;
    if (b.relais > a.relais) f.push({ tour: t, texte: `${court(id)} s'arrête : pneus ${b.composes[b.relais]} (${pb}e)` });
    // D-208 : consigne d'équipe.
    if ((b.consigne?.cede ?? 0) > (a.consigne?.cede ?? 0)) f.push({ tour: t, texte: `${court(id)} laisse passer son coéquipier (consigne d'équipe)` });
    if (b.consigne?.desobeit && !a.consigne?.desobeit) f.push({ tour: t, alerte: true, texte: `${court(id)} refuse la consigne d'équipe (${b.consigne.desobeit.situation === 'attaque' ? 'il attaque son coéquipier' : b.consigne.desobeit.situation === 'ceder' ? 'il ne le laisse pas passer' : 'il ne décale pas son arrêt'}) !` });
    if (b.depassements > a.depassements) f.push({ tour: t, texte: `${court(id)} dépasse ${court(apres.etat.ordre[pb] ?? '')} (${pb}e)` });
    else if (pb > pa && b.relais === a.relais) f.push({ tour: t, texte: `${court(id)} perd ${pb - pa} place${pb - pa > 1 ? 's' : ''} (${pb}e)` + (b.erreurs > a.erreurs ? ' après une erreur' : '') });
    else if (b.erreurs > a.erreurs) f.push({ tour: t, texte: `${court(id)} commet une petite erreur` });
    // Adversaires directs (juste devant ou juste derrière) qui s'arrêtent : moment de décider (undercut, couverture).
    for (const voisin of [avant.etat.ordre[pa - 2], avant.etat.ordre[pa]]) {
      if (!voisin || nosPilotes.includes(voisin)) continue;
      if (apres.etat.voitures[voisin]!.relais > avant.etat.voitures[voisin]!.relais) f.push({ tour: t, texte: `${court(voisin)}, juste ${voisin === avant.etat.ordre[pa - 2] ? 'devant' : 'derrière'} ${court(id)}, s'arrête`, alerte: true });
    }
  }
  return f;
}

export function CourseDirect({ partie, gpId, terminer }: { partie: Partie; gpId: string; terminer: () => void }) {
  const m = partie.monde;
  const gp = table(m, TABLES.grandsPrix)[gpId] as unknown as GrandPrix;
  const e = ecurieJoueur(m)!;
  const [tour, setTour] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<number>(VITESSE_DEFAUT);
  const [reaction, setReaction] = useState<ReactionMoment>('x1');
  // Avancement du tour en cours (0 à 1) : un changement de vitesse ou une pause ne fait pas recommencer le tour.
  const avance = useRef({ tour: -1, fraction: 0, debut: 0, duree: 1 });
  const [glisse, setGlisse] = useState({ depart: 0, duree: 1 });
  const [faits, setFaits] = useState<Fait[]>([]);
  // D-203 : mode de course (choisi avant le départ), onglet du pilote affiché, propositions déjà présentées (au plus 4 par course).
  const [mode, setMode] = useState<ModeCourse | null>(gp.direct?.ordres.length ? (e.modeCourse ?? 'assiste') : null);
  const [onglet, setOnglet] = useState(0);
  const presentees = useRef<Set<string>>(new Set());
  const bilans = useRef<Set<string>>(new Set());
  const [enCours, setEnCours] = useState<(PropositionCourse & { tour: number }) | null>(null);
  const BUDGET_PROPOSITIONS = 4;
  const [, setVersion] = useState(0);
  const precedent = useRef<ApercuCourse | null>(null);
  const a = apercuGrandPrix(m, gpId, tour);
  // D-206 : temps cumulés de chaque voiture à la fin des tours déjà vus (derniers tours, tendance des écarts). Aperçus recalculés au besoin.
  const instantanes = useRef(new Map<number, Record<string, number>>());
  const tempsAu = (k: number): Record<string, number> | null => {
    if (k < 0) return null;
    let x = instantanes.current.get(k);
    if (!x) {
      const ap = k === a?.tour ? a : apercuGrandPrix(m, gpId, k);
      if (!ap) return null;
      x = Object.fromEntries(Object.entries(ap.etat.voitures).map(([id, v]) => [id, v.temps]));
      instantanes.current.set(k, x);
    }
    return x;
  };
  /** Temps du tour `k` d'une voiture (s), arrêt compris. */
  const tempsTour = (id: string, k: number) => { const t1 = tempsAu(k)?.[id], t0 = tempsAu(k - 1)?.[id]; return t1 !== undefined && t0 !== undefined && k >= 1 ? t1 - t0 : null; };
  /** Évolution de l'écart avec une autre voiture sur les `n` derniers tours (s par tour, négatif = on se rapproche). */
  const tendance = (id: string, autre: string, n = 3) => {
    if (!a || a.tour < n + 1) return null;
    const g = (k: number) => { const x = tempsAu(k); return x && x[id] !== undefined && x[autre] !== undefined ? Math.abs(x[id]! - x[autre]!) : null; };
    const g1 = g(a.tour), g0 = g(a.tour - n);
    return g1 !== null && g0 !== null ? (g1 - g0) / n : null;
  };
  const sec = (x: number) => `${x.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
  /** Durée d'un tour à l'écran (ms) pour une vitesse. */
  const dureeTour = (x: number) => (x === VITESSE_MAX || !a ? TOUR_MIN_MS : Math.max(TOUR_MIN_MS, (a.tempsS * 1000) / x));
  /** Moment important : repasser en x1, mettre en pause, ou rien, selon le choix du joueur. */
  const momentImportant = () => { if (reaction === 'pause') setLecture(false); else if (reaction === 'x1') setVitesse(1); };
  const nosPilotes = a ? Object.entries(a.ecuries).filter(([, ec]) => ec === e.id).map(([id]) => id) : [];
  const court = (id: string) => personne(m, id)?.nom ?? id;
  const nomCourt = (ec: string) => (table(m, TABLES.ecuries)[ec] as unknown as Ecurie | undefined)?.nomCourt ?? ec;

  // Faits du tour et pause aux moments clés.
  useEffect(() => {
    if (!a) return;
    // Tous les tours écoulés depuis le dernier affiché (y compris après « +5 tours » ou « aller à l'arrivée »).
    let p = precedent.current;
    const nouveaux: Fait[] = [];
    if (p) for (let k = p.tour + 1; k <= a.tour; k++) {
      const x = k === a.tour ? a : apercuGrandPrix(m, gpId, k)!;
      nouveaux.push(...faitsDuTour(p, x, nosPilotes, court));
      p = x;
    }
    // D-203, lot 9 : bilan vrai de chaque ordre, 5 tours après (et à l'arrivée) : la même course rejouée sans lui.
    (gp.direct?.ordres ?? []).forEach((o, i) => {
      if (!nosPilotes.includes(o.pilote)) return;
      for (const [cle, quand] of [[`${i}|5`, o.tour + 5], [`${i}|fin`, a.tours]] as const) {
        if (bilans.current.has(cle) || a.tour < quand || (cle.endsWith('|5') && quand >= a.tours)) continue;
        bilans.current.add(cle);
        const b = bilanOrdre(m, gpId, i, Math.min(a.tour, quand), apercuGrandPrix);
        if (!b) continue;
        const quoi = o.arret ? `arrêt au tour ${o.tour} (${o.arret})` : o.prolonger ? `relais prolongé au tour ${o.tour}` : o.garderPneus ? `pneus gardés au tour ${o.tour}` : `consignes du tour ${o.tour}`;
        const abandon = a.partants.length + 1; // un abandon compte comme une place après la dernière
        const d = (b.placeSans ?? abandon) - (b.place ?? abandon);
        nouveaux.push({ tour: a.tour, alerte: Math.abs(d) >= 2, texte: `Bilan ${cle.endsWith('fin') ? 'à l’arrivée' : 'après 5 tours'} — ${court(b.pilote)}, ${quoi} : ${b.tempsGagneS >= 0 ? '+' : ''}${b.tempsGagneS} s et ${d > 0 ? `${d} place${d > 1 ? 's' : ''} gagnée${d > 1 ? 's' : ''}` : d < 0 ? `${-d} place${d < -1 ? 's' : ''} perdue${d < -1 ? 's' : ''}` : 'même place'} par rapport à la même course sans cette décision${b.place ? ` (${b.place}e au lieu de ${b.placeSans ?? 'abandon'}e)` : ''}.` });
      }
    });
    if (nouveaux.length) setFaits((x) => [...nouveaux.reverse(), ...x].slice(0, 80));
    if (lecture && nouveaux.some((x) => x.alerte)) momentImportant();
    precedent.current = a;
  }, [tour]);

  // Lecture automatique : le reste du tour en cours à la vitesse choisie (un changement de vitesse garde l'avancement du tour).
  useEffect(() => {
    const v = avance.current;
    if (v.tour !== tour) { v.tour = tour; v.fraction = 0; }
    if (!lecture || !a || a.tour >= a.tours) { if (lecture && a && a.tour >= a.tours) setLecture(false); setGlisse({ depart: v.fraction, duree: 0 }); return; }
    v.debut = performance.now(); v.duree = dureeTour(vitesse);
    const reste = (1 - v.fraction) * v.duree;
    setGlisse({ depart: v.fraction, duree: reste });
    const id = setTimeout(() => setTour((t) => t + 1), reste);
    return () => { clearTimeout(id); v.fraction = Math.min(1, v.fraction + (performance.now() - v.debut) / v.duree); };
  }, [lecture, tour, vitesse]);

  // Mode assisté : le stratège propose (pause), au plus BUDGET_PROPOSITIONS fois par course.
  useEffect(() => {
    if (!a || mode !== 'assiste') return;
    // Une proposition restée sans réponse pendant tout un tour n'est plus d'actualité (le bon moment est passé).
    if (enCours) {
      if (a.tour > enCours.tour) { setFaits((x) => [{ tour: a.tour, texte: `Proposition non retenue, le moment est passé : ${enCours.texte}` }, ...x]); setEnCours(null); }
      return;
    }
    // Audit externe (I3) : les alertes (météo, neutralisation, drapeau rouge) ne comptent pas dans le budget ; seules les décisions au
    // choix du stratège (undercut, couverture, overcut) sont limitées à BUDGET_PROPOSITIONS par course.
    const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
    const faites = [...presentees.current].filter((k) => auChoix(k.split('|')[0]!)).length;
    const p = propositionsCourse(a, e.id, court).find((x) => !presentees.current.has(x.cle) && (!auChoix(x.type) || faites < BUDGET_PROPOSITIONS));
    if (p) { presentees.current.add(p.cle); setEnCours({ ...p, tour: a.tour }); if (lecture) momentImportant(); }
  }, [tour, mode]);

  if (!a) return <div class="carte"><p>Cette course ne peut pas être regardée en direct.</p><button class="btn" onClick={terminer}>Retour</button></div>;
  if (!mode) return (
    <div class="carte">
      <h3>{nomCircuit(m, gp.circuit)} — comment gérer la course ?</h3>
      <div class="actions">
        {([['assiste', 'Assisté (conseillé)', 'Le stratège gère (il réagit seul à la météo) et vous propose les décisions importantes (au plus 4).'], ['automatique', 'Automatique', 'Le stratège gère tout ; vous regardez.'], ['manuel', 'Manuel', 'Rien n’est automatique : arrêts, pneus et consignes sont à vous.']] as const).map(([k, lib, texte]) => (
          <button key={k} class={`btn ${k === 'assiste' ? 'principal' : ''}`} title={texte} onClick={() => { const r = commander(partie, 'course.regarder', { grandPrix: gpId, ecurie: e.id, mode: k }); if (r.ok) setMode(k); }}>{lib}</button>
        ))}
      </div>
      <p class="muted petit">Assisté : le stratège gère, réagit seul à la météo et vous propose les décisions importantes (au plus {BUDGET_PROPOSITIONS}). Automatique : il gère tout. Manuel : tout est à vous.</p>
    </div>
  );
  const fini = a.tour >= a.tours;
  const ordre = a.etat.ordre;
  const t0 = a.etat.voitures[ordre[0]!]!.temps;
  const nz = a.etat.neutralisation;
  const ordreSuivant = Math.min(a.tours, a.tour + 1);

  const ordonner = (pilote: string, prm: Record<string, unknown>, texte: string) => {
    const r = commander(partie, 'course.ordre', { grandPrix: gpId, ecurie: e.id, pilote, tour: ordreSuivant, ...prm });
    setFaits((x) => [{ tour: a.tour, texte: r.ok ? texte : `Refusé : ${r.motif}` }, ...x]);
    setVersion((v) => v + 1);
  };

  return (
    <div class="course-direct">
      <div class="carte course-haut">
        <div class="course-commandes">
        <h3>{nomCircuit(m, gp.circuit)} — tour {a.tour} / {a.tours}</h3>
        <p class="muted petit">
          {a.tour === 0 ? `Grille de départ. ` : ''}{a.pluie ? 'Départ sous la pluie. ' : ''}{nz ? `${TYPE_NZ[nz.type]} en piste. ` : ''}
          {(a.etat.averses?.length || a.etat.changementsMeteo?.length) ? (() => {
            const h = humidite(a.etat, a.tour), r = radarEcurie(a, e.id), mot = motHumidite;
            return `Piste ${mot(h)}. Radar (prévision imparfaite) : ${r.map((x) => mot(x)).join(' → ')}. `;
          })() : ''}
          Ce que vous voyez est la vraie course : vos ordres comptent pour le résultat.
        </p>
        <div class="actions">
          {!fini && <button class="btn principal" onClick={() => setLecture(!lecture)}>{lecture ? '⏸ Pause' : '▶ Lecture'}</button>}
          {!fini && <button class="btn" onClick={() => { setLecture(false); setTour((t) => t + 1); }}>+1 tour</button>}
          {!fini && <button class="btn" onClick={() => { setLecture(false); setTour((t) => Math.min(a.tours, t + 5)); }}>+5 tours</button>}
          {!fini && <button class="btn" onClick={() => { setLecture(false); setTour(a.tours); }}>Aller à l’arrivée</button>}
          <span class="vitesses" role="group" aria-label="Vitesse">
            {[...VITESSES, VITESSE_MAX].map((x) => (
              <button key={x} class={`btn petit ${vitesse === x ? 'principal' : ''}`} title={x === 1 ? 'Temps réel : un tour dure autant qu’en vrai' : x === VITESSE_MAX ? 'Le plus vite possible' : `${x} fois plus vite que la réalité`} onClick={() => setVitesse(x)}>{x === VITESSE_MAX ? 'Max' : `x${x}`}</button>
            ))}
          </span>
          <span class="muted petit">{lecture ? `${Math.round(dureeTour(vitesse) / 100) / 10} s par tour` : 'en pause'}</span>
          {nosPilotes.length === 2 && !fini && (() => {
            const ces = gp.direct?.consignesEquipe?.filter((x) => x.ecurie === e.id) ?? [];
            const actuelle = ces.filter((x) => x.tour <= Math.max(1, a.tour + 1)).pop()?.priorite ?? null;
            return (
              <label class="champ" title="Le coéquipier n'attaque pas le pilote prioritaire, le laisse passer s'il est juste devant et plus lent, et s'arrête après lui. Il peut refuser selon son caractère, et il s'en souviendra.">Consigne d’équipe <select value={actuelle ?? ''} onChange={(x) => {
                const v = (x.target as HTMLSelectElement).value || null;
                const r = commander(partie, 'course.consigneEquipe', { grandPrix: gpId, ecurie: e.id, priorite: v, tour: a.tour === 0 ? 1 : ordreSuivant });
                setFaits((f) => [{ tour: a.tour, texte: r.ok ? (v ? `Consigne d'équipe : priorité à ${court(v)}` : 'Consigne d’équipe : même statut') : `Refusé : ${r.motif}` }, ...f]); setVersion((n) => n + 1);
              }}><option value="">même statut</option>{nosPilotes.map((id) => <option key={id} value={id}>priorité à {court(id)}</option>)}</select></label>
            );
          })()}
          <label class="champ">Moments importants <select value={reaction} onChange={(v) => setReaction((v.target as HTMLSelectElement).value as ReactionMoment)}><option value="x1">repasser en x1</option><option value="pause">mettre en pause</option><option value="rien">ne rien changer</option></select></label>
          {fini && <button class="btn principal" onClick={terminer}>Terminer le Grand Prix ▸</button>}
        </div>
        </div>
        <div class="piste-carte"><PisteDirect a={a} depart={glisse.depart} dureeMs={glisse.duree} nous={nosPilotes} court={court} couleurs={Object.fromEntries((Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.livree).map((x) => [x.id, x.livree!.principale]))} /></div>
      </div>
      <details class="carte" open={a.tour === 0}>
        <summary><strong>Briefing du stratège</strong> <span class="muted petit">(estimations faites avant le départ : elles peuvent se tromper)</span></summary>
        <ul class="liste-faits">{briefingCourse(a, e.id, court, (table(m, TABLES.circuits)[gp.circuit] as unknown as { pluieMensuelle?: number[] }).pluieMensuelle?.[moisDeSemaine(gp.semaine) - 1]).map((l, i) => <li key={i}>{l}</li>)}</ul>
      </details>
      {(a.etat.averses?.length || a.etat.changementsMeteo?.length) ? (
        <details class="carte" open>
          <summary><strong>Météo</strong></summary>
          <MeteoDirect a={a} prevision={radarEcurie(a, e.id)} />
        </details>
      ) : null}
      <div class="grille">
        <div class="carte">
          <h3>Classement</h3>
          <table class="compact">
            <thead><tr><th>#</th><th>Pilote</th><th>Écurie</th><th>Écart</th><th title="relais faits puis relais en cours : composé et nombre de tours">Pneus (historique)</th><th>Arrêts</th></tr></thead>
            <tbody>
              {ordre.map((id, i) => {
                const v = a.etat.voitures[id]!;
                return (
                  <tr key={id} class={nosPilotes.includes(id) ? 'nous' : ''}>
                    <td>{v.enCourse ? i + 1 : '—'}</td><td>{court(id)}</td><td class="muted">{nomCourt(a.ecuries[id]!)}</td>
                    <td>{!v.enCourse ? 'abandon' : i === 0 ? 'en tête' : `+${(v.temps - t0).toFixed(1)} s`}</td>
                    <td class="historique-pneus">{v.plan.slice(0, v.relais).map((l, k) => <span key={k} class={`pneu p-${v.composes[k]}`}>{PNEU[v.composes[k] ?? ''] ?? '?'}{l}</span>)}<span class={`pneu actuel p-${v.composes[v.relais]}`}>{PNEU[v.composes[v.relais] ?? ''] ?? '?'}{v.tourRelais}</span></td><td>{v.relais}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          {enCours && (
            <div class="carte attention">
              <h3>Proposition du stratège</h3>
              <p>{enCours.texte}</p>
              <div class="actions">
                <button class="btn principal" onClick={() => { ordonner(enCours.pilote, enCours.ordre as Record<string, unknown>, `Proposition acceptée : ${enCours.texte}`); setEnCours(null); }}>Accepter</button>
                <button class="btn" onClick={() => { setFaits((x) => [{ tour: a.tour, texte: `Proposition refusée : ${enCours.texte}` }, ...x]); setEnCours(null); }}>Refuser</button>
              </div>
            </div>
          )}
          {!fini && nosPilotes.length > 0 && (
            <div class="actions onglets">
              {nosPilotes.map((id, i) => <button key={id} class={`btn ${onglet === i ? 'principal' : ''}`} onClick={() => setOnglet(i)}>Pilote {i + 1} : {court(id)}</button>)}
              <span class="muted petit">Mode {mode === 'assiste' ? 'assisté' : mode}</span>
            </div>
          )}
          {!fini && nosPilotes.filter((_, i) => i === onglet).map((id) => {
            const v = a.etat.voitures[id]!;
            if (!v.enCourse) return <div class="carte" key={id}><p>{court(id)} a abandonné.</p></div>;
            return (
              <div class="carte" key={id}>
                <h3>{nom(personne(m, id))} — {ordre.indexOf(id) + 1}e</h3>
                {(() => { const c = a.partants.find((x) => x.id === id)?.consignes; return c ? <p class="petit">Consignes en cours : conduite {c.conduite}, pneus {c.pneus}, batterie {c.batterie}, carburant {c.carburant}{v.reserve !== undefined ? ` · batterie ${v.reserve.toFixed(1)} / ${tableauPilote(a, id)?.batterie.max ?? ''}` : ''}</p> : null; })()}
                {(() => {
                  const tb = tableauPilote(a, id);
                  if (!tb) return null;
                  const u = tb.pneus.usure, couleurPneu = u >= 1 ? 'var(--accent)' : u >= 0.75 ? 'var(--yellow)' : 'var(--green)';
                  const c = tb.carburantMargeTours;
                  return (
                    <div class="jauges">
                      <div class="jauge-ligne" title="Estimation de l'équipe : la vraie vie de ce train est inconnue (± 10 %), et l'air perturbé, l'attaque et la chaleur l'usent plus vite.">
                        <span>Pneus {v.composes[v.relais]} · {tb.pneus.tours} t.</span>
                        <span class="jauge"><span style={{ width: `${Math.max(0, Math.min(100, (1 - u) * 100))}%`, background: couleurPneu }} /></span>
                        <span class="petit">{u >= 1 ? 'dans la falaise' : `≈ ${tb.pneus.toursAvantFalaise} t. avant la falaise`}</span>
                      </div>
                      <div class="jauge-ligne">
                        <span>Batterie</span>
                        <span class="jauge"><span style={{ width: `${(100 * tb.batterie.reserve) / tb.batterie.max}%`, background: 'var(--purple)' }} /></span>
                        <span class="petit">{tb.batterie.reserve.toFixed(1)} / {tb.batterie.max}</span>
                      </div>
                      <div class="jauge-ligne" title="Avec la consigne de carburant en cours, jusqu'à l'arrivée.">
                        <span>Carburant</span>
                        <span class="jauge"><span style={{ width: `${Math.max(5, Math.min(100, 50 + c * 25))}%`, background: c >= 0 ? 'var(--green)' : 'var(--yellow)' }} /></span>
                        <span class="petit">{c >= 0 ? `marge ${c.toLocaleString('fr-FR')} tour${c >= 2 ? 's' : ''}` : `manque ${(-c).toLocaleString('fr-FR')} tour${c <= -2 ? 's' : ''} : économie forcée en fin de course`}</span>
                      </div>
                      <p class="muted petit">Arrêts faits : {v.relais}{v.relais < v.plan.length - 1 ? ` · prochain arrêt prévu dans ${v.plan[v.relais]! - v.tourRelais} tours` : ' · plus d’arrêt prévu'}</p>
                    </div>
                  );
                })()}
                {a.tour === 0 && (
                  <StrategieDepart a={a} id={id} choisie={gp.direct?.strategies?.[id]} choisir={(st) => {
                    const r = commander(partie, 'course.strategie', { grandPrix: gpId, ecurie: e.id, pilote: id, composes: st ? st.composes : null, relais: st ? st.relais : null });
                    setFaits((f) => [{ tour: 0, texte: r.ok ? (st ? `${court(id)} : stratégie de départ choisie` : `${court(id)} : stratégie de l'équipe`) : `Refusé : ${r.motif}` }, ...f]); setVersion((n) => n + 1);
                  }} />
                )}
                {(() => {
                  // D-206 : de quoi décider seul (aucune connaissance de l'avenir).
                  const sa = siArretMaintenant(a, id);
                  const o = ordre.filter((k) => a.etat.voitures[k]!.enCourse), i = o.indexOf(id);
                  const voisins = ([['devant', o[i - 1]], ['derrière', o[i + 1]]] as const).filter(([, k]) => k) as [string, string][];
                  const derniers = [a.tour - 2, a.tour - 1, a.tour].filter((k) => k >= 1).map((k) => tempsTour(id, k)).filter((x): x is number => x !== null);
                  const pneuDe = (k: string) => { const w = a.etat.voitures[k]!; return `${PNEU[w.composes[w.relais] ?? ''] ?? '?'}, ${w.tourRelais} t.${w.relais ? ` (${w.relais} arrêt${w.relais > 1 ? 's' : ''})` : ''}`; };
                  return (
                    <div class="situation">
                      {sa && <p><strong>Si on rentre maintenant :</strong> ≈ {sec(sa.perteS)} au stand → ressort <strong>{sa.place}e</strong>{sa.devant ? `, ${sec(sa.ecartDevantS!)} derrière ${court(sa.devant)}` : ''}{sa.derriere ? `, ${sec(sa.ecartDerriereS!)} devant ${court(sa.derriere)}` : ''}.{nz?.type === 'sc' ? ' (Peloton qui se resserre : estimation approximative.)' : ''}</p>}
                      <table class="compact">
                        <thead><tr><th></th><th>Pilote</th><th>Écart</th><th title="évolution de l'écart sur les 3 derniers tours">Tendance</th><th>Dernier tour</th><th>Pneus</th></tr></thead>
                        <tbody>
                          {voisins.map(([ou, k]) => {
                            const ecart = Math.abs(a.etat.voitures[id]!.temps - a.etat.voitures[k]!.temps), td = tendance(id, k), dt = tempsTour(k, a.tour);
                            return (
                              <tr key={k}><td class="muted">{ou}</td><td>{court(k)}</td><td>{sec(ecart)}</td>
                                <td>{td === null ? '—' : Math.abs(td) < 0.05 ? 'stable' : td < 0 ? `se rapproche (${sec(-td)}/t.)` : `s'éloigne (${sec(td)}/t.)`}</td>
                                <td>{dt === null ? '—' : sec(dt)}</td><td>{pneuDe(k)}</td></tr>
                            );
                          })}
                        </tbody>
                      </table>
                      <p class="muted petit">Derniers tours de {court(id)} : {derniers.length ? derniers.map(sec).join(' · ') : '—'}{sa ? ` · arrêt ici : ≈ ${sec(sa.perteNormaleS)} (≈ ${sec(sa.perteScS)} sous voiture de sécurité)` : ''}</p>
                    </div>
                  );
                })()}
                <div class="actions">
                  {(['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'] as const).map((c) => { const lib = { tendre: 'tendres', moyen: 'moyens', dur: 'durs', intermediaire: 'intermédiaires', pluie: 'pluie' }[c]; return <button key={c} class="btn" onClick={() => ordonner(id, { arret: c }, `${court(id)} : rentrer au tour ${ordreSuivant} pour des ${lib}`)}>Stand : {lib}</button>; })}
                  {<button class="btn" onClick={() => ordonner(id, { garderPneus: true }, `${court(id)} : garder ces pneus malgré la météo`)}>Garder ces pneus</button>}
                  {v.relais < v.plan.length - 1 && <button class="btn" onClick={() => ordonner(id, { prolonger: 3 }, `${court(id)} : rester dehors 3 tours de plus`)}>Rester dehors +3 tours</button>}
                </div>
                <div class="ligne-champs">
                  {([['conduite', 'Conduite'], ['pneus', 'Pneus'], ['batterie', 'Batterie']] as const).map(([k, lib]) => (
                    <label key={k} class="champ">{lib} <select value="" onChange={(x) => { const val = (x.target as HTMLSelectElement).value; if (val) ordonner(id, { consignes: { [k]: val } }, `${court(id)} : ${lib.toLowerCase()} ${val}`); }}>
                      <option value="">changer…</option><option value="agressive">agressive</option><option value="neutre">neutre</option><option value="conservatrice">conservatrice</option>
                    </select></label>
                  ))}
                </div>
              </div>
            );
          })}
          <div class="carte">
            <h3>En direct</h3>
            {!faits.length && <p class="muted petit">Lancez la course. L’ingénieur gère tout seul si vous ne donnez aucun ordre.</p>}
            <ul class="liste-faits">{faits.map((f, i) => <li key={i} class={f.alerte ? 'fort' : ''}>Tour {f.tour} — {f.texte}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
