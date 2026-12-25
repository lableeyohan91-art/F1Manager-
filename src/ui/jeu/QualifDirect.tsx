/**
 * D-209 (fiche docs/systemes/fiche-qualifications-jouables.md) — les qualifications regardées en direct, avec chronomètre. L'écran ne
 * calcule rien : il demande au moteur l'état des séances à l'instant affiché (`apercuQualifications`) et envoie les ordres du joueur par
 * les commandes communes `qualif.ordre` (envoyer, rappeler). La grille obtenue est celle de la course.
 */
import { virgule } from './libelles';
import { Fragment } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { ecrireReaction, lireReaction, type ReactionMoment } from './lecture';
import { apercuQualifications, appliquerPenalites, previsionTrafic, debutSeanceS, numeroVoiture, penaliteEnAttente, motHumidite, table, TABLES, type Ecurie, type GrandPrix } from '../../engine';
import { AFFICHAGE_TRAFIC, QUALIF_CHRONO, QUALIFS } from '../../engine/balance/course';
import { Portrait } from './Portrait';
import { PreparationQualif } from './PreparationQualif';
import { commander, ecurieJoueur, nomCircuit, personne, type Partie } from './partie';
import { PALETTE, TraceStatique, type VoitureQualif } from './PisteDirect';

/** Vitesses : x1 = temps réel (une seconde de séance par seconde), puis plus vite ; Max = un pas du chronomètre toutes les `PAS_MAX_MS`. */
const VITESSES = [1, 2, 4, 8, 16, 32, 64] as const;
const VITESSE_DEFAUT = 8;
const VITESSE_MAX = 0;
const PAS_MAX_MS = 60;
const PNEU: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', intermediaire: 'I', pluie: 'P' };
/** Délais proposés avant une sortie (minutes). */
const DELAIS_MIN = [0, 1, 2, 3, 5, 8] as const;
const NOM_PNEU: Record<string, string> = { tendre: 'tendres', moyen: 'moyens', dur: 'durs', intermediaire: 'intermédiaires', pluie: 'pluie' };
type ChoixPneus = { compose: string; train: string };
const SEANCES = ['Q1', 'Q2', 'Q3'];

/** D-250 : gêne estimée (% du tour) en mots, pour les boutons « Quand ». */
function motGene(g: number): { mot: string; classe: string } {
  if (!Number.isFinite(g)) return { mot: 'trop tard', classe: 'g-trop' };
  if (g <= 0) return { mot: 'piste libre', classe: 'g-libre' };
  if (g < AFFICHAGE_TRAFIC.seuilFaiblePct) return { mot: 'gêne faible', classe: 'g-faible' };
  if (g < AFFICHAGE_TRAFIC.seuilFortePct) return { mot: 'gêne moyenne', classe: 'g-moyenne' };
  return { mot: 'gêne forte', classe: 'g-forte' };
}

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export function QualifDirect({ partie, gpId, terminer }: { partie: Partie; gpId: string; terminer: () => void }) {
  const m = partie.monde;
  const gp = table(m, TABLES.grandsPrix)[gpId] as unknown as GrandPrix;
  const e = ecurieJoueur(m)!;
  const C = QUALIF_CHRONO;
  const [t, setT] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<number>(VITESSE_DEFAUT);
  const [reaction, setReaction] = useState<ReactionMoment>(lireReaction);
  const [journal, setJournal] = useState<string[]>([]);
  const [, setVersion] = useState(0);
  // D-243 : page de préparation avant la Q1 (sauf si la séance a déjà été entamée).
  const [prepare, setPrepare] = useState(!(gp.direct?.qualif?.ordres?.length));
  const [fraction, setFraction] = useState(0); // part du pas en cours déjà affichée (animation)
  // D-213 : pneus de la prochaine sortie, par pilote ('' : choix du stratège).
  const [pneus, setPneus] = useState<Record<string, ChoixPneus>>({});
  // Porteur (30/11) : un menu dépliant par pilote (pneus, quand l'envoyer, quand le rappeler) ; un seul ouvert à la fois.
  const [ouvert, setOuvert] = useState<string | null>(null);
  const [delai, setDelai] = useState<Record<string, number>>({}); // minutes avant la sortie (0 : maintenant)
  const [nbTours, setNbTours] = useState<Record<string, 1 | 2>>({});
  const dernier = useRef({ rouge: -1, pluie: false, zone: new Set<string>() });
  const a = apercuQualifications(m, gpId, t);
  const court = (id: string) => personne(m, id)?.nom ?? id;
  const nomCourt = (ec: string) => (table(m, TABLES.ecuries)[ec] as unknown as Ecurie | undefined)?.nomCourt ?? ec;
  // Séance en cours (la dernière commencée) et instant dans la séance.
  const s = [2, 1, 0].find((k) => debutSeanceS(k) <= t) ?? 0;
  const seance = a?.resultat.seances[s];
  const rel = t - debutSeanceS(s);
  const duree = C.dureesMin[s]! * 60 + (seance?.rougeS !== null && seance?.rougeS !== undefined ? C.repriseS : 0);
  const finQualif = debutSeanceS(2) + C.dureesMin[2]! * 60 + (a?.resultat.seances[2]?.rougeS !== null && a?.resultat.seances[2] ? C.repriseS : 0) + (a?.tempsTourS ?? 90) * 3;
  const fini = t >= finQualif;
  const nosPilotes = a ? a.pilotes.filter((id) => a.ecuries[id] === e.id) : [];
  const limite = s < 2 ? (a?.resultat.seances[s + 1]?.participants.length ?? (s === 0 ? (seance?.participants.length ?? 0) - Math.floor(((seance?.participants.length ?? 0) - QUALIFS.q3) / 2) : QUALIFS.q3)) : 0;

  // D-250 : ce que voit notre stratège (affluence prévue, sorties annoncées, gêne de chaque départ possible du pilote ouvert).
  const piloteVu = ouvert && nosPilotes.includes(ouvert) ? ouvert : nosPilotes.find((id) => seance?.participants.includes(id)) ?? nosPilotes[0];
  const toursVu = piloteVu ? nbTours[piloteVu] ?? 1 : 1;
  const prevision = useMemo(() => {
    if (!a || !seance || !piloteVu) return null;
    const base = Math.min(C.dureesMin[s]! * 60 - 1, Math.ceil((rel + 1) / C.pasS) * C.pasS);
    const departs = DELAIS_MIN.map((x) => ({ departS: Math.min(C.dureesMin[s]! * 60 - 1, base + x * 60), tours: toursVu }));
    return previsionTrafic(m, gpId, t, piloteVu, departs, a);
  }, [t, piloteVu, toursVu, journal.length]);

  // Lecture : un pas du chronomètre (`pasS`) à la vitesse choisie.
  useEffect(() => {
    if (!lecture || fini) { if (fini) setLecture(false); return; }
    const ms = vitesse === VITESSE_MAX ? PAS_MAX_MS : (C.pasS * 1000) / vitesse;
    const id = setTimeout(() => setT((x) => x + C.pasS), ms);
    // Porteur (01/12) : « la voiture avance point par point ». Entre deux pas du chronomètre, l'affichage glisse en continu
    // (fraction du pas écoulée, de 0 à 1) : les voitures roulent au lieu de sauter de 10 s en 10 s. Affichage seulement.
    const debut = performance.now();
    let image = 0;
    const animer = () => { setFraction(Math.min(1, (performance.now() - debut) / ms)); image = requestAnimationFrame(animer); };
    image = requestAnimationFrame(animer);
    return () => { clearTimeout(id); cancelAnimationFrame(image); setFraction(0); };
  }, [lecture, t, vitesse, fini]);

  // Moments importants : retour en x1 (drapeau rouge, pluie qui arrive, pilote dans la zone d'élimination à moins de 3 minutes de la fin).
  useEffect(() => {
    if (!a || !seance) return;
    const msgs: string[] = [];
    const d = dernier.current;
    if (seance.rougeS !== null && rel >= seance.rougeS && d.rouge !== s) { d.rouge = s; msgs.push(`${SEANCES[s]} : drapeau rouge à ${mmss(seance.rougeS)} — les tours en cours sont perdus.`); }
    const h = a.resultat.humidites[Math.floor(t / 60)] ?? 0, pluie = motHumidite(h) !== 'sèche';
    if (pluie !== d.pluie) { d.pluie = pluie; msgs.push(pluie ? 'La piste devient humide : les premiers temps risquent de ne plus être battus.' : 'La piste sèche.'); }
    if (s < 2 && duree - rel <= 180) for (const id of nosPilotes) {
      const rang = seance.classement.findIndex((c) => c.pilote === id) + 1;
      if (rang > limite && !d.zone.has(`${s}|${id}`)) { d.zone.add(`${s}|${id}`); msgs.push(rel >= duree ? `${court(id)} est éliminé (${rang}e).` : `${court(id)} est ${rang}e, dans la zone d'élimination, à ${mmss(duree - rel)} de la fin.`); }
    }
    if (msgs.length) { setJournal((j) => [...msgs.map((x) => `${SEANCES[s]} ${mmss(rel)} — ${x}`), ...j].slice(0, 40)); if (lecture) { if (reaction === 'x1') setVitesse(1); else if (reaction === 'pause') setLecture(false); } }
  }, [t]);

  if (!a || !seance) return <div class="carte"><p>Ces qualifications ne peuvent pas être regardées.</p><button class="btn" onClick={terminer}>Retour</button></div>;

  const enPause = rel >= duree; // entre deux séances
  const statut = (id: string) => {
    const so = seance.sorties.filter((x) => x.pilote === id);
    const cur = so.find((x) => x.departS <= rel && rel < x.finS);
    if (!cur) return { texte: `au garage (${so.filter((x) => x.departS <= rel).length} / ${C.sortiesMax} sorties)`, enPiste: false };
    const lance = cur.tours.find((l) => l.debutS <= rel && rel < l.finS);
    if (lance) return { texte: `tour lancé (${PNEU[lance.compose] ?? '?'})`, enPiste: true };
    return { texte: cur.tours.length && rel >= cur.tours[cur.tours.length - 1]!.finS ? 'tour de rentrée' : 'tour de sortie', enPiste: true };
  };
  /** D-213 : trains restants d'un pilote à cet instant : ceux d'avant les qualifications, moins les sorties déjà commencées. */
  const trainsRestants = (id: string) => {
    const r: Record<string, { neufs: number; uses: number }> = {};
    for (const tr of a.resultat.trainsDepart[id] ?? []) { const x = (r[tr.compose] ??= { neufs: 0, uses: 0 }); if (tr.usure <= 0) x.neufs++; else x.uses++; }
    a.resultat.seances.forEach((se, k) => { for (const so of se.sorties) {
      if (so.pilote !== id || debutSeanceS(k) + so.departS > t || !r[so.compose]) continue;
      if (so.neuf) { r[so.compose]!.neufs = Math.max(0, r[so.compose]!.neufs - 1); r[so.compose]!.uses++; }
    } });
    return r;
  };
  const maintenantS = () => Math.min(C.dureesMin[s]! * 60 - 1, Math.ceil((rel + 1) / C.pasS) * C.pasS);
  const ordre = (id: string, action: 'envoyer' | 'rappeler', tours: 1 | 2 = 1, instantS?: number) => {
    const tempsS = instantS ?? maintenantS();
    const plusTard = tempsS > maintenantS();
    const ch = pneus[id];
    const r = commander(partie, 'qualif.ordre', { grandPrix: gpId, ecurie: e.id, pilote: id, seance: s + 1, tempsS, action, ...(tours === 2 ? { tours: 2 } : {}), ...(action === 'envoyer' && ch?.compose ? { compose: ch.compose } : {}), ...(action === 'envoyer' && ch?.train ? { train: ch.train } : {}) });
    setJournal((j) => [`${SEANCES[s]} ${mmss(rel)} — ${r.ok ? `${court(id)} : ${action === 'envoyer' ? `${plusTard ? `sortie prévue à ${mmss(duree - tempsS)} de la fin` : 'en piste'} (${tours} tour${tours > 1 ? 's' : ''} lancé${tours > 1 ? 's' : ''})` : plusTard ? `rentrera au stand à ${mmss(duree - tempsS)} de la fin` : 'rappelé au garage'}` : `refusé : ${r.motif}`}`, ...j]);
    setVersion((v) => v + 1);
  };
  const meilleur = seance.classement[0]?.meilleur ?? null;
  const ecartS = (x: number | null) => (x === null ? '—' : meilleur === null || x === meilleur ? 'meilleur' : `+${virgule(((x - meilleur) / 100) * a.tempsTourS, 3)} s`);
  const h = a.resultat.humidites[Math.floor(t / 60)] ?? 0;

  const couleurs = Object.fromEntries((Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.livree).map((x) => [x.id, x.livree!.principale]));
  // Porteur (30/11) : les voitures en piste, à leur place sur le tracé (tour de sortie, tours lancés, tour de rentrée).
  const ecuriesQ = [...new Set(Object.values(a.ecuries))].sort();
  const relV = rel + (lecture ? fraction * C.pasS : 0); // instant affiché pour les voitures (continu)
  const voitures: VoitureQualif[] = enPause ? [] : seance.sorties.filter((so) => so.departS <= relV && relV < so.finS).map((so) => {
    const premier = so.tours[0]?.debutS ?? so.finS, dernier = so.tours.at(-1)?.finS ?? premier;
    const lance = so.tours.find((l) => l.debutS <= relV && relV < l.finS);
    const x = lance ? (relV - lance.debutS) / Math.max(1, lance.finS - lance.debutS)
      : relV < premier ? (relV - so.departS) / Math.max(1, premier - so.departS) : (relV - dernier) / Math.max(1, so.finS - dernier);
    const ec = a.ecuries[so.pilote]!;
    return { id: so.pilote, x, lente: !lance, couleur: couleurs[ec] ?? PALETTE[ecuriesQ.indexOf(ec) % PALETTE.length]!, nous: ec === e.id, nom: court(so.pilote) };
  });
  // Porteur, 15/12 (D-333) : « si on joue les qualifs, on les joue : le stratège ne sort personne ». En jouant la séance, chaque pilote
  // sans plan choisi reçoit un plan vide (il reste au garage jusqu'à un ordre) ; « Simuler » laisse le stratège faire.
  const jouerSoiMeme = () => {
    const plans = gp.direct?.qualif?.plans ?? {};
    for (const id of nosPilotes) for (let k = 0; k < 3; k++) {
      if (plans[id]?.[k]) continue;
      commander(partie, 'qualif.plan', { grandPrix: gpId, ecurie: e.id, pilote: id, seance: k + 1, sorties: [] });
    }
  };
  if (prepare && t === 0) return <PreparationQualif partie={partie} gpId={gpId} nosPilotes={nosPilotes} humiditeDepart={a.resultat.humidites[0] ?? 0} commencer={() => { jouerSoiMeme(); setPrepare(false); window.scrollTo(0, 0); }} simuler={() => { setPrepare(false); setLecture(false); setT(finQualif); window.scrollTo(0, 0); }} />;
  const ecurieDe = (id: string) => table(m, TABLES.ecuries)[a.ecuries[id]!] as unknown as Ecurie;
  const penalites = new Map(a.resultat.grille.map((id) => [id, penaliteEnAttente(m, ecurieDe(id), numeroVoiture(m, a.ecuries[id]!, id))] as const).filter(([, n]) => n > 0));
  const grilleFinale = penalites.size ? appliquerPenalites(a.resultat.grille, penalites) : a.resultat.grille;
  const rouge = seance.rougeS !== null && rel >= seance.rougeS && rel < seance.rougeS + C.repriseS;
  const vitesseSuivante = () => { const l = [...VITESSES, VITESSE_MAX] as number[]; setVitesse(l[(l.indexOf(vitesse) + 1) % l.length]!); };
  const allerFin = () => { setLecture(false); setT(() => Math.min(finQualif, (enPause && s < 2 ? debutSeanceS(s + 1) : debutSeanceS(s) + duree + (s < 2 ? 0 : a.tempsTourS * 3)))); };
  return (
    <div class="course-ecran">
      <header class="ce-haut">
        <div class="ce-titre">
          <strong>{nomCircuit(m, gp.circuit)} · Qualifications</strong>
          <span>{SEANCES[s]} · {enPause ? (s < 2 ? 'terminée, pause' : 'terminée') : `${mmss(duree - rel)} restantes`}{rouge ? ' · DRAPEAU ROUGE' : ''}</span>
          <span class="ce-progres"><span style={{ width: `${Math.min(100, (100 * rel) / Math.max(1, duree))}%` }} /></span>
        </div>
        {!fini && <>
          <button class="btn principal ce-btn ce-lecture" onClick={() => setLecture(!lecture)}>{lecture ? '⏸' : '▶'}</button>
          <button class="btn ce-btn" onClick={vitesseSuivante} title="Vitesse (x1 = temps réel)">{vitesse === VITESSE_MAX ? 'Max' : `x${vitesse}`} ⏩</button>
          <button class="btn ce-btn" title="Moments importants : que faire de la lecture (retenu pour les séances suivantes)" onClick={() => { const r: ReactionMoment = reaction === 'x1' ? 'pause' : reaction === 'pause' ? 'rien' : 'x1'; ecrireReaction(r); setReaction(r); }}>{({ x1: 'Alerte : x1', pause: 'Alerte : pause', rien: 'Alerte : rien' } as const)[reaction]}</button>
          <button class="btn ce-btn" onClick={allerFin}>{enPause && s < 2 ? `Aller à ${SEANCES[s + 1]} ⏭` : 'Fin de séance ⏭'}</button>
        </>}
        {fini && <button class="btn principal ce-btn" onClick={terminer}>Passer à la course ▸</button>}
      </header>

      <aside class="ce-classement">
        {seance.classement.map((c, i) => {
          const st = enPause ? { texte: '', enPiste: false } : statut(c.pilote);
          return (
            <Fragment key={c.pilote}>
              {s < 2 && i === limite && <div class="ce-limite">limite d'élimination</div>}
              <div class={`ce-ligne ${nosPilotes.includes(c.pilote) ? 'nous' : ''} ${s < 2 && i >= limite ? 'zone' : ''}`}>
                <span class="ce-pos">{i + 1}</span>
                <span class="ce-barre" style={{ background: couleurs[a.ecuries[c.pilote]!] ?? '#888' }} />
                <span class="ce-nom">{court(c.pilote)}</span>
                <span class={`ce-etat ${st.enPiste ? 'piste' : ''}`}>{st.enPiste ? 'PISTE' : 'STAND'}</span>
                <span class="ce-ecart">{ecartS(c.meilleur).replace(' s', '')}</span>
              </div>
            </Fragment>
          );
        })}
      </aside>

      <main class="ce-piste">
        <TraceStatique circuit={gp.circuit} mouille={motHumidite(h) !== 'sèche'} voitures={voitures} stands={enPause || fini ? undefined : { prets: prevision?.sortiesAVenir.filter((x) => x.departS - rel <= 60).length ?? 0 }} />
        {/* D-250 : sorties annoncées des autres voitures (prêtes au garage). */}
        {!enPause && !fini && prevision && <div class="ce-sorties">
          <strong>Vont sortir ({AFFICHAGE_TRAFIC.horizonAnnonceMin} min)</strong>
          {prevision.sortiesAVenir.length ? <ul>{prevision.sortiesAVenir.slice(0, 6).map((x) => <li key={`${x.pilote}${x.departS}`}><span class="ce-barre" style={{ background: couleurs[x.ecurie] ?? '#888' }} />{court(x.pilote)} <span class="muted">dans {mmss(x.departS - rel)}</span></li>)}{prevision.sortiesAVenir.length > 6 && <li class="muted">+ {prevision.sortiesAVenir.length - 6} autres</li>}</ul> : <p class="muted">aucune annoncée</p>}
        </div>}
        <div class="ce-chrono"><span>{SEANCES[s]}</span><strong>{enPause ? '0:00' : mmss(duree - rel)}</strong></div>
        {!lecture && !fini && <div class="ce-pause">EN PAUSE</div>}
        {journal[0] && <div key={journal.length} class="ce-fait">{journal[0]}</div>}
        {fini && (
          <div class="ce-grille-finale">
            <h3>Grille de départ</h3>
            {/* D-245 : pénalités de grille (élément mécanique au-delà du quota), appliquées après les qualifications. */}
            <ol>{grilleFinale.slice(0, 22).map((id) => <li key={id} class={nosPilotes.includes(id) ? 'nous' : ''}>{court(id)} <span class="muted">{nomCourt(a.ecuries[id]!)}</span>{penalites.get(id) ? <span class="alerte petit"> (pénalité : {penalites.get(id)} places)</span> : null}</li>)}</ol>
          </div>
        )}
      </main>

      <aside class="ce-pilotes">
        {nosPilotes.map((id) => {
          const dedans = seance.participants.includes(id);
          const st = statut(id), rang = seance.classement.findIndex((c) => c.pilote === id) + 1;
          const tr = trainsRestants(id), choix = pneus[id];
          const deplie = ouvert === id && dedans && !fini && !enPause;
          const d = delai[id] ?? 0, n = nbTours[id] ?? 1;
          const departS = Math.min(C.dureesMin[s]! * 60 - 1, maintenantS() + d * 60);
          // Les tours tiennent-ils avant le damier ? (sortie + tours lancés)
          const tient = departS + a.tempsTourS * (C.facteurSortie + n) <= C.dureesMin[s]! * 60;
          const so = seance.sorties.find((x) => x.pilote === id && x.departS <= rel && rel < x.finS);
          const lance = so?.tours.find((l) => l.debutS <= rel && rel < l.finS);
          const encoreUn = lance && so && so.tours.indexOf(lance) < so.tours.length - 1;
          const prevus = (gp.direct?.qualif?.ordres ?? []).filter((o) => o.pilote === id && o.seance === s + 1 && o.tempsS > rel);
          return (
            <section key={id} class={`ce-carte ce-carte-qualif ${deplie ? 'deplie' : ''}`} style={{ '--ecurie': couleurs[e.id] ?? '#888' } as Record<string, string>}>
              <button class="ce-carte-tete ce-tete-bouton" disabled={!dedans || fini || enPause} onClick={() => setOuvert(ouvert === id ? null : id)} aria-expanded={deplie}>
                <Portrait p={personne(m, id)} couleur="#fff" taille={36} />
                <div><span class="ce-place">{dedans ? `${rang}${rang === 1 ? 'er' : 'e'}` : 'Éliminé'}</span><span class="ce-pilote">{court(id)}</span></div>
                <div class="ce-resume"><span>{dedans ? (s < 2 && rang > limite ? (enPause ? 'éliminé' : 'zone rouge') : enPause && s < 2 ? 'qualifié' : '') : ''}</span></div>
                {dedans && !fini && !enPause && <span class="ce-fleche">{deplie ? '▾' : '▸'}</span>}
              </button>
              {dedans && !fini && !enPause && <p class="ce-statut">{st.texte}{choix?.compose ? ` · prochains pneus : ${NOM_PNEU[choix.compose]}${choix.train === 'use' ? ' (usés)' : ''}` : ''}</p>}
              {deplie && <div class="ce-menu">
                {!st.enPiste && <>
                  <div class="ce-menu-ligne"><span class="ce-menu-titre">Pneus</span>
                    {(['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'] as const).map((g) => (
                      <button key={g} class={`ce-gomme g-${g} ${choix?.compose === g ? 'choisie' : ''}`} title={NOM_PNEU[g]} onClick={() => setPneus({ ...pneus, [id]: { compose: choix?.compose === g ? '' : g, train: choix?.train ?? '' } })}>{PNEU[g]}<small>{tr[g] ? tr[g]!.neufs : 0}</small></button>
                    ))}
                    <button class={`ce-train ${choix?.train === 'use' ? 'choisie' : ''}`} title="Train déjà utilisé : garde un train neuf pour la course" onClick={() => setPneus({ ...pneus, [id]: { compose: choix?.compose ?? '', train: choix?.train === 'use' ? '' : 'use' } })}>usé</button>
                  </div>
                  <p class="ce-menu-aide">Chiffre : trains neufs restants. Sans choix : le stratège décide.</p>
                  <div class="ce-menu-ligne"><span class="ce-menu-titre">Quand</span>
                    {DELAIS_MIN.map((x, k) => {
                      // D-250 : gêne estimée par le stratège pour ce départ (même calcul et même erreur que pour l'IA).
                      const g = prevision && piloteVu === id ? motGene(prevision.genes[k]!) : null;
                      const sec = prevision && piloteVu === id && Number.isFinite(prevision.genes[k]!) ? ((prevision.genes[k]! / 100) * a.tempsTourS).toFixed(2).replace('.', ',') : null;
                      return <button key={x} class={`ce-puce ce-puce-gene ${d === x ? 'choisie' : ''}`} onClick={() => setDelai({ ...delai, [id]: x })} title={g ? `${g.mot}${sec ? ` (perte estimée ≈ ${sec} s)` : ''} — estimation du stratège, avec une marge d'erreur` : undefined}>{x === 0 ? 'Maintenant' : `+${x} min`}{g && <small class={`ce-gene ${g.classe}`}>{g.mot}</small>}</button>;
                    })}
                  </div>
                  <div class="ce-menu-ligne"><span class="ce-menu-titre">Tours</span>
                    {([1, 2] as const).map((x) => <button key={x} class={`ce-puce ${n === x ? 'choisie' : ''}`} onClick={() => setNbTours({ ...nbTours, [id]: x })}>{x} tour{x > 1 ? 's' : ''} lancé{x > 1 ? 's' : ''}</button>)}
                  </div>
                  <div class="ce-menu-ligne">
                    <button class="btn principal ce-envoyer" disabled={!tient} onClick={() => { ordre(id, 'envoyer', n, departS); setDelai({ ...delai, [id]: 0 }); }}>{d === 0 ? 'Envoyer maintenant' : `Programmer la sortie (à ${mmss(duree - departS)} de la fin)`}</button>
                    {!tient && <span class="ce-menu-aide">Trop tard : les tours ne tiendraient pas avant le drapeau à damier.</span>}
                  </div>
                </>}
                {st.enPiste && <div class="ce-menu-ligne"><span class="ce-menu-titre">Rappeler</span>
                  <button class="btn principal ce-envoyer" onClick={() => ordre(id, 'rappeler')}>Maintenant</button>
                  {encoreUn && <button class="btn ce-envoyer" onClick={() => ordre(id, 'rappeler', 1, Math.min(C.dureesMin[s]! * 60 - 1, Math.ceil(lance!.finS / C.pasS) * C.pasS))} title="Termine le tour lancé en cours, puis rentre au lieu d'en faire un autre">Après ce tour</button>}
                </div>}
                {prevus.length > 0 && <ul class="ce-prevus">{prevus.map((o, k) => <li key={k}>Prévu : {o.action === 'envoyer' ? `sortie à ${mmss(duree - o.tempsS)} de la fin${o.compose ? `, ${NOM_PNEU[o.compose]}` : ''}, ${o.tours ?? 1} tour${(o.tours ?? 1) > 1 ? 's' : ''}` : `retour au stand à ${mmss(duree - o.tempsS)} de la fin`}</li>)}</ul>}
              </div>}
            </section>
          );
        })}
        <ul class="ce-fil liste-faits">{journal.slice(0, 12).map((x, i) => <li key={i}>{x}</li>)}</ul>
      </aside>

      <footer class="ce-bas">
        <span class="ce-meteo"><span class="ce-meteo-actuel">{h >= 0.6 ? '🌧' : h >= 0.25 ? '🌦' : h > 0.05 ? '⛅' : '☀'}<small>Actuel</small></span><span class="ce-eau"><small>Eau sur la piste</small><span class="ce-eau-barre"><span style={{ width: `${Math.round(h * 100)}%` }} /></span></span></span>
        {!enPause && !fini && prevision && (() => {
          const max = Math.max(1, seance.participants.length);
          return <span class="ce-affluence" title="Voitures en piste prévues d'après les sorties annoncées (estimation : les équipes peuvent changer d'avis)">
            <small>Affluence prévue</small>
            <span class="ce-aff-barres">{prevision.affluence.map((x) => <span key={x.debutS} class={`${x.debutS + AFFICHAGE_TRAFIC.pasAffluenceS <= rel ? 'passe' : ''}`} style={{ height: `${Math.max(4, (100 * x.enPiste) / max)}%`, background: x.lentes / Math.max(1, x.enPiste) > 0.5 ? '#f5a623' : x.enPiste >= max * 0.4 ? '#e5533d' : x.enPiste >= max * 0.2 ? '#f5c518' : '#3cb44b' }} />)}
              <i class="ce-aff-curseur" style={{ left: `${(100 * Math.min(rel, C.dureesMin[s]! * 60)) / (C.dureesMin[s]! * 60)}%` }} /></span>
          </span>;
        })()}
        <span class="muted petit">Sortir tôt : un temps assuré sur une piste plus lente. Sortir tard : piste plus rapide, plus de trafic, pas de seconde chance. Vous jouez la séance : vos pilotes ne sortent que sur vos ordres. Sans temps, un pilote part du fond de la grille.</span>
      </footer>
    </div>
  );
}
