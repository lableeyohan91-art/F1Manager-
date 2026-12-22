/**
 * D-234 (nuit du 30/11, porteur : « mettre en place notre stratégie de manière claire », « la stratégie qui s'adapte en course ») —
 * éditeur de stratégie d'un pilote : jusqu'à 4 plans (A à D) préparés avant la course, chacun montré en frise (relais et pneus, usure
 * estimée, fenêtres d'arrêt), avec son temps estimé ; un plan est choisi comme stratégie de départ (`course.strategie`). En course, un
 * plan sert de modèle à une nouvelle fin de course (`course.ordre` avec `planRestant`), ou la fin de course s'édite directement.
 * L'écran ne calcule rien : estimations, adaptation et validation viennent du moteur.
 */
import { useState } from 'preact/hooks';
import { RAISON_STRATEGIE } from './StrategieDepart';
import { adapterPlan, evaluerPlans, motifStrategie, resumeTrains, strategiesProposees, vieEstimee, type ApercuCourse } from '../../engine';

const LIB: Record<string, string> = { tendre: 'Tendres', moyen: 'Moyens', dur: 'Durs', intermediaire: 'Intermédiaires', pluie: 'Pluie' };
const LETTRE: Record<string, string> = { tendre: 'T', moyen: 'M', dur: 'D', intermediaire: 'I', pluie: 'P' };
const COMPOSES = ['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'];
const NOMS = ['A', 'B', 'C', 'D'];
/** Fenêtre d'arrêt affichée : de cette part de la vie estimée du train à la falaise (sans unité). */
const DEBUT_FENETRE = 0.7;
type Plan = { nom: string; composes: string[]; relais: number[] };

const mmss = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = Math.floor(s % 60); return `${h}:${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`; };

/** Frise d'un plan : usure estimée (dents de scie), fenêtres d'arrêt (bandes), relais colorés et pastilles de pneus. */
export function FrisePlan({ a, id, plan, compacte, depuis }: { a: ApercuCourse; id: string; plan: { composes: string[]; relais: number[] }; compacte?: boolean; depuis?: number }) {
  const L = 1000, H = compacte ? 26 : 120, bas = compacte ? 0 : 92, T = a.tours;
  const x = (t: number) => (t / T) * L;
  let debut = 0;
  const morceaux = plan.composes.map((c, i) => { const d = debut, n = plan.relais[i] ?? 0; debut += n; return { c, d, n, vie: Math.max(1, vieEstimee(a, id, c)) }; });
  return (
    <svg class={`frise ${compacte ? 'compacte' : ''}`} viewBox={`0 0 ${L} ${H}`} preserveAspectRatio="none" aria-label="Frise de la stratégie">
      {!compacte && morceaux.map((m, i) => {
        // Usure : 100 % au début du relais, puis baisse jusqu'à 0 à la falaise (estimée) ; au-delà, zone rouge.
        const fin = m.d + m.n, bas0 = 100 * (1 - m.n / m.vie);
        const y = (u: number) => 8 + (1 - Math.max(-0.2, u) / 100) * (bas - 16);
        const f0 = m.d + Math.min(m.n, DEBUT_FENETRE * m.vie), f1 = m.d + Math.min(m.n, m.vie);
        return (
          <g key={i}>
            {f1 > f0 && i < morceaux.length - 1 && <rect x={x(f0)} y={0} width={Math.max(2, x(f1) - x(f0))} height={bas} class="frise-fenetre" />}
            <polygon points={`${x(m.d)},${bas} ${x(m.d)},${y(100)} ${x(fin)},${y(bas0)} ${x(fin)},${bas}`} class={`frise-usure g-${m.c}`} />
            {m.n > m.vie && <rect x={x(m.d + m.vie)} y={0} width={x(fin) - x(m.d + m.vie)} height={bas} class="frise-falaise" />}
          </g>
        );
      })}
      {depuis !== undefined && <line x1={x(depuis)} x2={x(depuis)} y1={0} y2={H} class="frise-maintenant" />}
      {morceaux.map((m, i) => <rect key={`b${i}`} x={x(m.d)} y={compacte ? 10 : bas + 10} width={Math.max(1, x(m.n) - 2)} height={6} class={`frise-barre g-${m.c}`} />)}
      {morceaux.map((m, i) => <g key={`p${i}`}><circle cx={x(m.d) + 9} cy={compacte ? 13 : bas + 13} r={9} class={`frise-pastille g-${m.c}`} /><text x={x(m.d) + 9} y={(compacte ? 13 : bas + 13) + 4} class="frise-lettre">{LETTRE[m.c]}</text></g>)}
      {!compacte && [10, 20, 30, 40, 50, 60, 70].filter((t) => t < T).map((t) => <text key={t} x={x(t)} y={bas - 2} class="frise-tour">{t}</text>)}
    </svg>
  );
}

/** Éditeur d'un plan complet (relais : pneus et tours). */
function EditeurPlan({ a, plan, valider, annuler }: { a: ApercuCourse; plan: Plan; valider: (p: Plan) => void; annuler: () => void }) {
  const [p, setP] = useState<Plan>({ ...plan, composes: [...plan.composes], relais: [...plan.relais] });
  const total = p.relais.reduce((s, x) => s + x, 0), motif = motifStrategie(a.tours, p.composes, p.relais, a.pluie);
  const maj = (i: number, champ: 'composes' | 'relais', v: string) => setP((x) => { const n = { ...x, composes: [...x.composes], relais: [...x.relais] }; if (champ === 'composes') n.composes[i] = v; else n.relais[i] = Math.max(1, Math.round(Number(v) || 0)); return n; });
  // Ajuster le dernier relais pour couvrir la course.
  const completer = () => setP((x) => { const n = { ...x, relais: [...x.relais] }; n.relais[n.relais.length - 1] = Math.max(1, n.relais[n.relais.length - 1]! + a.tours - n.relais.reduce((s, y) => s + y, 0)); return n; });
  return (
    <div class="editeur-plan">
      <div class="editeur-relais">
        {p.composes.map((c, i) => (
          <span key={i} class={`relais g-${c}`}>
            <small>Relais {i + 1}</small>
            <select value={c} onChange={(v) => maj(i, 'composes', (v.target as HTMLSelectElement).value)}>{COMPOSES.map((k) => <option key={k} value={k}>{LIB[k]}</option>)}</select>
            <input type="number" class="num" min={1} max={a.tours} value={p.relais[i]} onChange={(v) => maj(i, 'relais', (v.target as HTMLInputElement).value)} /> tours
          </span>
        ))}
      </div>
      <div class="actions">
        {p.composes.length < 4 && <button class="btn petit" onClick={() => setP((x) => ({ ...x, composes: [...x.composes, 'dur'], relais: [...x.relais, 10] }))}>＋ Arrêt</button>}
        {p.composes.length > 1 && <button class="btn petit" onClick={() => setP((x) => ({ ...x, composes: x.composes.slice(0, -1), relais: x.relais.slice(0, -1) }))}>− Arrêt</button>}
        {total !== a.tours && <button class="btn petit" onClick={completer}>Ajuster le dernier relais ({total} / {a.tours} tours)</button>}
        <button class="btn principal petit" disabled={!!motif} onClick={() => valider(p)}>Enregistrer le plan {p.nom}</button>
        <button class="btn petit" onClick={annuler}>Annuler</button>
      </div>
      {motif && <p class="alerte petit">{motif}</p>}
      <FrisePlan a={a} id="" plan={p} compacte />
    </div>
  );
}

/**
 * Stratégie d'un pilote. Avant le départ (`a.tour === 0`) : plans A à D, choix du plan de départ. En course : plan en cours (avec le tour
 * actuel), modèles A à D appliqués aux tours restants, ou fin de course éditée directement.
 */
export function StrategiePlans({ a, id, plans, active, enregistrer, choisir, ordonner }: {
  a: ApercuCourse; id: string; plans: Plan[]; active?: { composes: string[]; relais: number[] };
  enregistrer: (plans: Plan[]) => boolean; choisir: (s: { composes: string[]; relais: number[] } | null) => boolean;
  ordonner: (planRestant: { arretDans: number; composes: string[]; relais: number[] }, texte: string) => boolean;
}) {
  const [edition, setEdition] = useState<number | null>(null);
  const v = a.etat.voitures[id]!;
  const enCourse = a.tour > 0;
  const proposees = strategiesProposees(a, id);
  // Sans plan enregistré : les propositions du stratège servent de plans A, B, C (rien n'est enregistré tant que le joueur ne modifie pas).
  const liste: Plan[] = plans.length ? plans : proposees.slice(0, 3).map((s, i) => ({ nom: NOMS[i]!, composes: s.composes, relais: s.relais }));
  const evals = evaluerPlans(a, id, liste);
  const actuel = { composes: v.composes, relais: v.plan };
  const memePlan = (p: { composes: string[]; relais: number[] }, q?: { composes: readonly string[]; relais: readonly number[] }) => !!q && p.composes.join() === q.composes.join() && p.relais.join() === q.relais.join();
  const pt = a.partants.find((x) => x.id === id)?.trains, trains = pt ? resumeTrains(pt) : null;
  const sauver = (i: number, p: Plan) => { const n = [...liste]; n[i] = p; if (enregistrer(n)) setEdition(null); };
  const reste = a.tours - a.tour;
  // En course : fin de course éditée directement (pneus actuels encore N tours, puis relais).
  const [fin, setFin] = useState<{ arretDans: number; composes: string[]; relais: number[] }>(() => ({ arretDans: Math.max(1, Math.min(reste, (v.plan[v.relais] ?? reste) - v.tourRelais)), composes: [...v.composes.slice(v.relais + 1)], relais: v.plan.slice(v.relais + 1) }));
  const sommeFin = (fin.composes.length ? fin.arretDans : 0) + fin.relais.reduce((s, x) => s + x, 0);
  return (
    <div class="strategie-plans">
      <div class="sp-actif">
        <div class="sp-entete">
          <strong>{enCourse ? 'Plan en cours' : 'Stratégie de départ'}</strong>
          <span class="muted petit">{v.plan.length - 1} arrêt{v.plan.length > 2 ? 's' : ''} · {v.composes.map((c, i) => `${LIB[c]} ${v.plan[i]} t.`).join(' → ')}</span>
        </div>
        <FrisePlan a={a} id={id} plan={actuel} {...(enCourse ? { depuis: a.tour } : {})} />
        <p class="legende petit"><span class="l-usure" /> usure estimée des pneus <span class="l-fenetre" /> fenêtre d’arrêt <span class="l-falaise" /> au-delà de la falaise (perte forte)</p>
      </div>
      <div class="sp-plans">
        {liste.map((p, i) => {
          const ev = evals[i]!;
          const actif = enCourse ? false : memePlan(p, active ?? actuel);
          return (
            <div key={p.nom + i} class={`sp-plan ${actif ? 'actif' : ''}`}>
              <div class="sp-plan-tete">
                <span class="sp-lettre">{p.nom}</span>
                <span class="petit">{ev.arrets} arrêt{ev.arrets > 1 ? 's' : ''}{ev.tempsS ? ` · ${mmss(ev.tempsS)}` : ''}{ev.ecartS > 0.05 ? ` · +${ev.ecartS.toLocaleString('fr-FR')} s` : ev.tempsS ? ' · le plus rapide' : ''}</span>
                <span class="sp-boutons">
                  {!enCourse && <button class={`btn petit ${actif ? 'principal' : ''}`} onClick={() => choisir({ composes: p.composes, relais: p.relais })}>{actif ? '✓ Au départ' : 'Partir avec'}</button>}
                  {enCourse && v.enCourse && reste > 1 && <button class="btn petit principal" onClick={() => { const pr = adapterPlan(a, id, p); if (pr) ordonner(pr, `plan ${p.nom} pour la fin de course`); }}>Passer au plan {p.nom}</button>}
                  <button class="btn petit" title="Modifier" onClick={() => setEdition(edition === i ? null : i)}>✎</button>
                  {plans.length > 0 && <button class="btn petit" title="Supprimer" onClick={() => enregistrer(liste.filter((_, j) => j !== i).map((x, j) => ({ ...x, nom: NOMS[j]! })))}>🗑</button>}
                </span>
              </div>
              {!plans.length && proposees[i]?.raison && <p class="muted petit">Recommandé par le stratège · pourquoi : {RAISON_STRATEGIE[proposees[i]!.raison!]}</p>}
              <FrisePlan a={a} id={id} plan={p} compacte />
              {edition === i && <EditeurPlan a={a} plan={p} valider={(n) => sauver(i, n)} annuler={() => setEdition(null)} />}
            </div>
          );
        })}
        <p class="muted petit">Temps estimés par le stratège. Trafic compté à peu près (un forfait par arrêt, plus cher là où l’on double mal ; rien sous la pluie au départ), sans l’usure plus forte derrière une autre voiture : les vrais écarts sont souvent plus grands.</p>
        {liste.length < 4 && <button class="btn sp-ajout" onClick={() => { const n = [...liste, { nom: NOMS[liste.length]!, composes: [...(proposees[0]?.composes ?? ['moyen', 'dur'])], relais: [...(proposees[0]?.relais ?? [Math.floor(a.tours / 2), a.tours - Math.floor(a.tours / 2)])] }]; if (enregistrer(n)) setEdition(n.length - 1); }}>＋ Nouveau plan</button>}
      </div>
      {enCourse && v.enCourse && reste > 1 && (
        <div class="sp-fin">
          <strong>Ou réglez la fin de course vous-même</strong>
          <div class="editeur-relais">
            <span class={`relais g-${v.composes[v.relais]}`}><small>Pneus actuels</small>{fin.composes.length ? <><input type="number" class="num" min={1} max={reste} value={fin.arretDans} onChange={(x) => setFin({ ...fin, arretDans: Math.max(1, Math.round(Number((x.target as HTMLInputElement).value) || 1)) })} /> tours encore</> : <span class="petit"> jusqu’à l’arrivée</span>}</span>
            {fin.composes.map((c, i) => (
              <span key={i} class={`relais g-${c}`}>
                <small>Puis</small>
                <select value={c} onChange={(x) => { const n = [...fin.composes]; n[i] = (x.target as HTMLSelectElement).value; setFin({ ...fin, composes: n }); }}>{COMPOSES.map((k) => <option key={k} value={k}>{LIB[k]}</option>)}</select>
                <input type="number" class="num" min={1} max={reste} value={fin.relais[i]} onChange={(x) => { const n = [...fin.relais]; n[i] = Math.max(1, Math.round(Number((x.target as HTMLInputElement).value) || 1)); setFin({ ...fin, relais: n }); }} /> t.
              </span>
            ))}
          </div>
          <div class="actions">
            {fin.composes.length < 3 && <button class="btn petit" onClick={() => setFin({ ...fin, composes: [...fin.composes, 'dur'], relais: [...fin.relais, Math.max(1, reste - fin.arretDans - fin.relais.reduce((s, x) => s + x, 0))] })}>＋ Arrêt</button>}
            {fin.composes.length > 0 && <button class="btn petit" onClick={() => setFin({ ...fin, composes: fin.composes.slice(0, -1), relais: fin.relais.slice(0, -1) })}>− Arrêt</button>}
            <span class={`petit ${sommeFin === reste || !fin.composes.length ? 'muted' : 'alerte'}`}>{fin.composes.length ? `${sommeFin} / ${reste} tours restants` : 'Plus aucun arrêt'}</span>
            <button class="btn principal petit" disabled={!!fin.composes.length && sommeFin !== reste} onClick={() => ordonner(fin.composes.length ? fin : { arretDans: 0, composes: [], relais: [] }, 'nouvelle fin de course')}>Appliquer</button>
          </div>
        </div>
      )}
      <div class="sp-regles petit muted">
        <p><strong>Règles :</strong> au moins deux composés secs différents dans la course, sauf si des pneus pluie ou intermédiaires ont servi.</p>
        {trains && <p><strong>Trains secs restants :</strong> {Object.entries(trains).filter(([c]) => c !== 'intermediaire' && c !== 'pluie').map(([c, t]) => `${LIB[c]} ${t.neufs} neuf${t.neufs > 1 ? 's' : ''}${t.uses.length ? ` + ${t.uses.length} usé${t.uses.length > 1 ? 's' : ''}` : ''}`).join(' · ')}</p>}
        <p>Temps et usure : estimations de votre équipe (elle peut se tromper). Trafic compté à peu près (forfait par arrêt, rien sous la pluie au départ), sans incident.</p>
      </div>
    </div>
  );
}
