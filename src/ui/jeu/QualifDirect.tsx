/**
 * D-209 (fiche docs/systemes/fiche-qualifications-jouables.md) — les qualifications regardées en direct, avec chronomètre. L'écran ne
 * calcule rien : il demande au moteur l'état des séances à l'instant affiché (`apercuQualifications`) et envoie les ordres du joueur par
 * les commandes communes `qualif.ordre` (envoyer, rappeler). La grille obtenue est celle de la course.
 */
import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { apercuQualifications, debutSeanceS, motHumidite, table, TABLES, type Ecurie, type GrandPrix } from '../../engine';
import { QUALIF_CHRONO, QUALIFS } from '../../engine/balance/course';
import { commander, ecurieJoueur, nomCircuit, personne, type Partie } from './partie';

/** Vitesses : x1 = temps réel (une seconde de séance par seconde), puis plus vite ; Max = un pas du chronomètre toutes les `PAS_MAX_MS`. */
const VITESSES = [1, 2, 4, 8, 16, 32, 64] as const;
const VITESSE_DEFAUT = 8;
const VITESSE_MAX = 0;
const PAS_MAX_MS = 60;
const PNEU: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', intermediaire: 'I', pluie: 'P' };
const NOM_PNEU: Record<string, string> = { tendre: 'tendres', moyen: 'moyens', dur: 'durs', intermediaire: 'intermédiaires', pluie: 'pluie' };
type ChoixPneus = { compose: string; train: string };
const SEANCES = ['Q1', 'Q2', 'Q3'];

const mmss = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;

export function QualifDirect({ partie, gpId, terminer }: { partie: Partie; gpId: string; terminer: () => void }) {
  const m = partie.monde;
  const gp = table(m, TABLES.grandsPrix)[gpId] as unknown as GrandPrix;
  const e = ecurieJoueur(m)!;
  const C = QUALIF_CHRONO;
  const [t, setT] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState<number>(VITESSE_DEFAUT);
  const [journal, setJournal] = useState<string[]>([]);
  const [, setVersion] = useState(0);
  // D-213 : pneus de la prochaine sortie, par pilote ('' : choix du stratège).
  const [pneus, setPneus] = useState<Record<string, ChoixPneus>>({});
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

  // Lecture : un pas du chronomètre (`pasS`) à la vitesse choisie.
  useEffect(() => {
    if (!lecture || fini) { if (fini) setLecture(false); return; }
    const ms = vitesse === VITESSE_MAX ? PAS_MAX_MS : (C.pasS * 1000) / vitesse;
    const id = setTimeout(() => setT((x) => x + C.pasS), ms);
    return () => clearTimeout(id);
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
      if (rang > limite && !d.zone.has(`${s}|${id}`)) { d.zone.add(`${s}|${id}`); msgs.push(`${court(id)} est ${rang}e, dans la zone d'élimination, à ${mmss(duree - rel)} de la fin.`); }
    }
    if (msgs.length) { setJournal((j) => [...msgs.map((x) => `${SEANCES[s]} ${mmss(rel)} — ${x}`), ...j].slice(0, 40)); if (lecture) setVitesse(1); }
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
  const ordre = (id: string, action: 'envoyer' | 'rappeler', tours: 1 | 2 = 1) => {
    const tempsS = Math.min(C.dureesMin[s]! * 60 - 1, Math.ceil((rel + 1) / C.pasS) * C.pasS);
    const ch = pneus[id];
    const r = commander(partie, 'qualif.ordre', { grandPrix: gpId, ecurie: e.id, pilote: id, seance: s + 1, tempsS, action, ...(tours === 2 ? { tours: 2 } : {}), ...(action === 'envoyer' && ch?.compose ? { compose: ch.compose } : {}), ...(action === 'envoyer' && ch?.train ? { train: ch.train } : {}) });
    setJournal((j) => [`${SEANCES[s]} ${mmss(rel)} — ${r.ok ? `${court(id)} : ${action === 'envoyer' ? `en piste (${tours} tour${tours > 1 ? 's' : ''} lancé${tours > 1 ? 's' : ''})` : 'rappelé au garage'}` : `refusé : ${r.motif}`}`, ...j]);
    setVersion((v) => v + 1);
  };
  const meilleur = seance.classement[0]?.meilleur ?? null;
  const ecartS = (x: number | null) => (x === null ? '—' : meilleur === null || x === meilleur ? 'meilleur' : `+${(((x - meilleur) / 100) * a.tempsTourS).toFixed(3)} s`);
  const h = a.resultat.humidites[Math.floor(t / 60)] ?? 0;

  return (
    <div class="course-direct">
      <div class="carte">
        <h3>{nomCircuit(m, gp.circuit)} — qualifications · {SEANCES[s]} {enPause ? (s < 2 ? '(terminée, pause)' : '(terminée)') : `· ${mmss(duree - rel)} restantes`}</h3>
        <p class="muted petit">Piste {motHumidite(h)}{seance.rougeS !== null && rel >= seance.rougeS && rel < seance.rougeS + C.repriseS ? ' · DRAPEAU ROUGE' : ''}. Sortir tôt : piste plus lente, mais un temps assuré ; sortir tard : piste plus rapide, plus de trafic, et pas de seconde chance.</p>
        <div class="actions">
          {!fini && <button class="btn principal" onClick={() => setLecture(!lecture)}>{lecture ? '⏸ Pause' : '▶ Lecture'}</button>}
          {!fini && <button class="btn" onClick={() => { setLecture(false); setT((x) => Math.min(finQualif, (enPause && s < 2 ? debutSeanceS(s + 1) : debutSeanceS(s) + duree + (s < 2 ? 0 : a.tempsTourS * 3)))); }}>{enPause && s < 2 ? `Aller à ${SEANCES[s + 1]}` : 'Aller à la fin de la séance'}</button>}
          {fini && <button class="btn principal" onClick={terminer}>Passer à la course ▸</button>}
          <span class="vitesses" role="group" aria-label="Vitesse">
            {[...VITESSES, VITESSE_MAX].map((x) => <button key={x} class={`btn petit ${vitesse === x ? 'principal' : ''}`} onClick={() => setVitesse(x)}>{x === VITESSE_MAX ? 'Max' : `x${x}`}</button>)}
          </span>
        </div>
      </div>
      <div class="grille">
        <div class="carte">
          <h3>Classement {SEANCES[s]}</h3>
          <table class="compact">
            <thead><tr><th>#</th><th>Pilote</th><th>Écurie</th><th>Meilleur</th><th>Statut</th></tr></thead>
            <tbody>
              {seance.classement.map((c, i) => (
                <Fragment key={c.pilote}>
                  {s < 2 && i === limite && <tr><td colSpan={5} class="ligne-elimination">— limite d'élimination —</td></tr>}
                  <tr class={nosPilotes.includes(c.pilote) ? 'nous' : ''}>
                    <td>{i + 1}</td><td>{court(c.pilote)}</td><td class="muted">{nomCourt(a.ecuries[c.pilote]!)}</td><td>{ecartS(c.meilleur)}</td><td class="muted petit">{statut(c.pilote).texte}</td>
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          {!fini && !enPause && nosPilotes.filter((id) => seance.participants.includes(id)).map((id) => {
            const st = statut(id), rang = seance.classement.findIndex((c) => c.pilote === id) + 1;
            return (
              <div class="carte" key={id}>
                <h3>{court(id)} — {rang}e{s < 2 && rang > limite ? ' (zone d’élimination)' : ''}</h3>
                <p class="petit">{st.texte}</p>
                <p class="muted petit">Trains : {Object.entries(trainsRestants(id)).map(([c, x]) => `${NOM_PNEU[c] ?? c} ${x.neufs} neuf${x.neufs > 1 ? 's' : ''}${x.uses ? ` + ${x.uses} usé${x.uses > 1 ? 's' : ''}` : ''}`).join(' · ') || '—'}. Chaque sortie use un train : un train neuf de moins pour la course.</p>
                {!st.enPiste && (
                  <div class="actions">
                    <select aria-label="Pneus" value={pneus[id]?.compose ?? ''} onChange={(ev) => setPneus({ ...pneus, [id]: { compose: (ev.target as HTMLSelectElement).value, train: pneus[id]?.train ?? '' } })}>
                      <option value="">Pneus : choix du stratège</option>
                      {['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'].map((c) => <option key={c} value={c}>{NOM_PNEU[c]}</option>)}
                    </select>
                    <select aria-label="Train" value={pneus[id]?.train ?? ''} onChange={(ev) => setPneus({ ...pneus, [id]: { compose: pneus[id]?.compose ?? '', train: (ev.target as HTMLSelectElement).value } })}>
                      <option value="">Train : choix du stratège</option>
                      <option value="neuf">neuf (le plus rapide)</option>
                      <option value="use">déjà utilisé (garde un neuf)</option>
                    </select>
                  </div>
                )}
                <div class="actions">
                  {!st.enPiste && <button class="btn" onClick={() => ordre(id, 'envoyer', 1)}>Envoyer (1 tour lancé)</button>}
                  {!st.enPiste && <button class="btn" onClick={() => ordre(id, 'envoyer', 2)}>Envoyer (2 tours lancés)</button>}
                  {st.enPiste && <button class="btn" onClick={() => ordre(id, 'rappeler')}>Rappeler au garage</button>}
                </div>
                <p class="muted petit">Sans ordre de votre part, le stratège fait sortir le pilote selon son plan.</p>
              </div>
            );
          })}
          {fini && (
            <div class="carte">
              <h3>Grille de départ</h3>
              <ol class="liste-faits">{a.resultat.grille.map((id) => <li key={id} class={nosPilotes.includes(id) ? 'fort' : ''}>{court(id)} <span class="muted">{nomCourt(a.ecuries[id]!)}</span></li>)}</ol>
            </div>
          )}
          <div class="carte">
            <h3>En direct</h3>
            {!journal.length && <p class="muted petit">Lancez la séance. Le stratège gère vos sorties si vous ne donnez aucun ordre.</p>}
            <ul class="liste-faits">{journal.map((x, i) => <li key={i}>{x}</li>)}</ul>
          </div>
        </div>
      </div>
    </div>
  );
}
