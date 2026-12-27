/**
 * D-237 (B) — onglet Technique → Fabrication (porteur : « on sélectionne une pièce qu'on a déjà conçue et on la fabrique dans un certain
 * délai ; plus le délai est court, plus ça fatigue, plus il y a de risque d'erreur »). Trois colonnes, comme la conception :
 * la pièce, puis la version et ce que chaque voiture porte, puis la commande (quantité, approche, résumé) et « Confirmer ».
 * L'écran ne calcule rien : devis, gains estimés et validation viennent du moteur ; l'ordre passe par `fabrication.lancer`.
 */
import { useState } from 'preact/hooks';
import {
  budgetFabrication, recherchesRivaux, conseilBudgetFabrication, coutRemplacementCasse, rechercheConseillee, detailBudgetPieces, devisFabrication, emplacements, projets, fabrications, fatigueAtelier, gainSurVoiture, piecesInstallees, positionPiece, risqueFabrication, surVoiture, table, TABLES, versions,
  type GrandPrix, type PieceVoiture,
} from '../../engine';
import { couleurRang } from './Garage';
import { APPROCHES_FABRICATION, FABRICATION, PIECES, RECHERCHE_PROJETS, TYPES_PIECES, type ApprocheFabrication, type TypePiece } from '../../engine/balance/monoplaces';
import { commander, ecurieJoueur, meur, nomEcurie, type Partie } from './partie';
import type { Navigation } from './Jeu';

const LIB_APPROCHE: Record<ApprocheFabrication, { lib: string; aide: string }> = {
  normale: { lib: 'Normale', aide: 'plus de deux semaines par pièce : il faut anticiper' },
  acceleree: { lib: 'Accélérée', aide: 'prête pour un Grand Prix dans deux semaines ; l’atelier fatigue' },
  urgente: { lib: 'Urgente', aide: 'prête pour le Grand Prix suivant, même la semaine d’après : deux fois plus chère, risque élevé' },
};
const pct = (x: number) => `${Math.round(x * 100)} %`;
const sGain = (x: number) => (Math.abs(x) < 0.0005 ? '=' : `${x > 0 ? '▲ −' : '▼ +'}${Math.abs(x).toLocaleString('fr-FR', { maximumFractionDigits: 3 })} % au tour`);

export function AtelierFabrication({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [type, setType] = useState<TypePiece>(TYPES_PIECES[0]!);
  const [version, setVersion] = useState<string | null>(null);
  const [quantite, setQuantite] = useState(2);
  const [approche, setApproche] = useState<ApprocheFabrication>('normale');
  const [msg, setMsg] = useState<string | null>(null);
  const enCours = fabrications(m, e.id);
  const liste = versions(m, e.id, type).slice().reverse();
  const choisie = liste.find((p) => p.id === version) ?? liste.find((p) => p.conceptionSeule) ?? liste[0];
  const v1 = piecesInstallees(m, e.id, 1).find((p) => p.type === type), v2 = piecesInstallees(m, e.id, 2).find((p) => p.type === type);
  const devis = choisie ? devisFabrication(m, e.id, type, quantite, approche) : null;
  // D-274 : budget libre, plus la réserve pour les casses pour la part de la commande qui remplace une pièce cassée.
  const detail = detailBudgetPieces(m, e.id);
  const budget = budgetFabrication(m, e.id, type, quantite, approche);
  const casse = coutRemplacementCasse(m, e.id, type, quantite, approche) > 0;
  const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.saison - b.saison || a.semaine - b.semaine)[0];
  const joursGp = gp ? Math.max(0, (gp.saison - m.date.annee) * 364 + (gp.semaine - m.date.semaine) * 7) : null;
  const fab = enCours.find((f) => f.type === type);
  const agir = (t: string, prm: Record<string, unknown>, ok: string) => { const r = commander(partie, t, prm); setMsg(r.ok ? ok : `⛔ Impossible : ${(r as { motif: string }).motif}`); nav.rafraichir(); };
  const etat = (p: PieceVoiture) => [p.id === v1?.id ? 'voiture 1' : '', p.id === v2?.id ? 'voiture 2' : '', (p.stock ?? 0) > 0 ? `${p.stock} en réserve` : '', p.conceptionSeule ? 'à fabriquer' : '', p.abimeeSur?.length ? `⚠ réparée en urgence (voiture ${p.abimeeSur.join(' et ')})` : ''].filter(Boolean).join(' · ') || 'au garage';

  return (
    <div class="fab-ecran">
      {msg && <div class={`carte retour ${msg.startsWith('⛔') ? 'erreur' : ''}`} role="status">{msg}</div>}
      <div class="fab-colonnes">
        <section class="carte fab-pieces">
          <h3>// Choisir une pièce</h3>
          <ul class="fab-liste">
            {TYPES_PIECES.map((t) => {
              const aFab = versions(m, e.id, t).some((p) => p.conceptionSeule), casse = versions(m, e.id, t).some((p) => p.abimeeSur?.length), f = enCours.find((x) => x.type === t);
              return (
                <li key={t} data-visite={`fab-${t}`} class={t === type ? 'actif' : ''} onClick={() => { setType(t); setVersion(null); }}>
                  {/* 12/12/2026 : place sur la grille (couleur) et version montée, comme les cartes du garage. */}
                  {(() => { const pos = positionPiece(m, e.id, t), vm = piecesInstallees(m, e.id, 1).find((p) => p.type === t);
                    return <span class="fab-piece"><strong>{PIECES[t].libelle}</strong><small class="muted">v{vm?.version ?? '—'} montée{pos ? <> · <span style={{ color: couleurRang(pos.rang, pos.nombre) }}>{pos.rang}e / {pos.nombre} sur la grille</span></> : null}</small></span>; })()}
                  {casse && <small class="badge alerte">⚠ cassée</small>}{f ? <small class="badge">en fabrication</small> : aFab ? <small class="badge alerte">à fabriquer</small> : null}
                </li>
              );
            })}
          </ul>
          <p class="muted petit">Une version conçue n’est pas sur la voiture tant qu’elle n’est pas fabriquée.</p>
        </section>

        <section class="carte fab-versions" data-visite="fab-versions">
          <h3>{PIECES[type].libelle} : versions</h3>
          {liste.some((p) => p.abimeeSur?.length) && <p class="alerte petit">Pièce cassée dans un accident et réparée en urgence : la voiture est moins performante. Un exemplaire neuf la remplace dès sa sortie ; une pièce de réserve l’aurait remplacée tout de suite.</p>}
          <p class="muted petit">Fabrication : {meur(PIECES[type].coutUnitaireMEUR)} par exemplaire en approche normale ; {FABRICATION.approches.normale.jours} jours par pièce (accélérée {FABRICATION.approches.acceleree.jours}, urgente {FABRICATION.approches.urgente.jours}).</p>
          {!liste.length && <p class="muted">Aucune version.</p>}
          <ul class="fab-liste versions">
            {liste.map((p) => (
              <li key={p.id} class={p.id === choisie?.id ? 'actif' : ''} onClick={() => setVersion(p.id)}>
                <strong>v{p.version}</strong>
                <span class="muted petit">{etat(p)}</span>
                <span class="petit">voit. 1 : {sGain(gainSurVoiture(m, e, p, 1))} · voit. 2 : {sGain(gainSurVoiture(m, e, p, 2))}</span>
                {(p.stock ?? 0) > 0 && (
                  <span class="actions">
                    {/* Audit v1.26 (h) : pas de bouton pour une voiture qui porte déjà cette version. */}
                    {[1, 2].filter((n) => !surVoiture(p, n)).map((n) => <button key={n} class="btn petit" onClick={(x) => { x.stopPropagation(); agir('fabrication.monter', { piece: p.id, voiture: n }, `v${p.version} montée sur la voiture ${n}.`); }}>Monter sur la voiture {n}</button>)}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p class="muted petit">Gains : estimation de votre responsable par rapport à ce que porte chaque voiture aujourd’hui (« ▲ » = plus rapide), sur les circuits à venir.</p>
        </section>

        <section class="carte fab-commande" data-visite="fab-commande">
          <h3>// Fabrication{choisie ? ` : v${choisie.version}` : ''}</h3>
          {fab ? (
            <>
              <p>En cours : v{(table(m, TABLES.pieces)[fab.piece] as unknown as PieceVoiture | undefined)?.version ?? '?'}, {fab.faits} / {fab.quantite} exemplaire{fab.quantite > 1 ? 's' : ''} sorti{fab.faits > 1 ? 's' : ''}{fab.rebuts ? ` (${fab.rebuts} au rebut)` : ''}, approche {LIB_APPROCHE[fab.approche].lib.toLowerCase()}.</p>
              <p class="muted petit">Prochain exemplaire dans ≈ {Math.ceil(fab.joursRestants)} jours. Une seule fabrication à la fois par pièce.</p>
            </>
          ) : choisie && devis ? (
            <>
              <h4>Quantité</h4>
              <div class="actions" data-visite="fab-quantite">
                {Array.from({ length: FABRICATION.quantiteMax }, (_, i) => i + 1).map((q) => (
                  <button key={q} class={`btn ${quantite === q ? 'actif' : ''}`} onClick={() => setQuantite(q)}>{q === 1 ? '1 (voiture 1)' : q === 2 ? '2 (les deux voitures)' : `${q} (+${q - 2} rechange${q > 3 ? 's' : ''})`}</button>
                ))}
              </div>
              <h4>Approche</h4>
              <ul class="cc-liste sans-points" data-visite="fab-approche">
                {APPROCHES_FABRICATION.map((a) => {
                  const k = FABRICATION.approches[a];
                  return (
                    <li key={a} class={approche === a ? 'actif' : ''} onClick={() => setApproche(a)}>
                      <strong>{LIB_APPROCHE[a].lib}</strong>
                      <span class={`eff ${k.jours < FABRICATION.approches.normale.jours ? 'bon' : 'neutre'}`}>{k.jours} jours par pièce</span>
                      <span class={`eff ${k.cout > 1 ? 'cout' : 'neutre'}`}>coût ×{k.cout.toLocaleString('fr-FR')}</span>
                      <span class={`eff ${k.risque > FABRICATION.approches.normale.risque ? 'cout' : 'neutre'}`}>risque {pct(risqueFabrication(m, e.id, a))}</span>
                      <small class="muted">{LIB_APPROCHE[a].aide}</small>
                    </li>
                  );
                })}
              </ul>
              <h4>Résumé</h4>
              <table class="compact">
                <tbody>
                  <tr><td>1re pièce</td><td class="num">≈ {Math.ceil(devis.joursTotal / quantite)} jours</td></tr>
                  <tr><td>Dernière pièce</td><td class="num">≈ {Math.ceil(devis.joursTotal)} jours</td></tr>
                  {joursGp !== null && <tr><td>Prochain Grand Prix</td><td class={`num ${devis.joursTotal / quantite > joursGp ? 'alerte' : ''}`}>dans {joursGp} jours</td></tr>}
                  <tr><td>Coût</td><td class="num">{meur(devis.coutMEUR)}</td></tr>
                  <tr><td>Budget pièces restant</td><td class={`num ${budget < devis.coutMEUR ? 'alerte' : ''}`}>{meur(Math.max(0, detail.libre))}</td></tr>
                  <tr><td>Réserve pour les casses</td><td class="num">{meur(detail.reserve)}{casse ? ' · utilisable ici (pièce cassée)' : ' · seulement pour une pièce cassée'}</td></tr>
                  <tr><td>Risque par exemplaire</td><td class="num">{pct(devis.risque)} (atelier fatigué à {Math.round(fatigueAtelier(m, e.id))} %)</td></tr>
                </tbody>
              </table>
              {budget < devis.coutMEUR && <p class="alerte petit">Le budget de pièces de l’année ne couvre pas cette fabrication{detail.reserve > 0 && !casse ? ' (la réserve pour les casses ne sert qu’à remplacer une pièce cassée)' : ''}. {conseilBudgetFabrication(m, e.id, type, quantite, approche)}</p>}
              {detail.limiteParPlafond && <p class="muted petit">Le budget de pièces est limité par la place qui reste sous le plafond de dépenses : il baisse quand les frais fixes augmentent (embauches, salaires).</p>}
              <div class="actions" data-visite="fab-confirmer">
                <button class="btn principal" disabled={budget < devis.coutMEUR} onClick={() => agir('fabrication.lancer', { ecurie: e.id, piece: choisie.id, quantite, approche }, `Fabrication lancée : ${PIECES[type].libelle.toLowerCase()} v${choisie.version}, ${quantite} exemplaire${quantite > 1 ? 's' : ''}.`)}>✔ Confirmer · {meur(devis.coutMEUR)}</button>
              </div>
              <p class="muted petit">Les exemplaires sortent l’un après l’autre. Chacun est monté par votre responsable sur la première voiture à qui il apporte un gain estimé (voiture 1 d’abord) ; sinon il part en réserve. Un exemplaire défectueux est mis au rebut.</p>
            </>
          ) : <p class="muted">Aucune version à fabriquer.</p>}
        </section>
      </div>
      {enCours.length > 0 && (
        <div class="carte">
          <h3>Fabrications en cours</h3>
          <ul class="liste-faits">
            {enCours.map((f) => <li key={f.id}>{PIECES[f.type as TypePiece].libelle} : {f.faits} / {f.quantite}{f.rebuts ? ` (${f.rebuts} au rebut)` : ''} · approche {LIB_APPROCHE[f.approche].lib.toLowerCase()} · prochain dans ≈ {Math.ceil(f.joursRestants)} j</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * D-318 (audit v1.74, point 4) — conseil de recherche du directeur technique : la même règle que l'IA (rechercheConseillee). Montré dans
 * l'assistant de conception et l'écran Recherche, surtout quand une réforme est annoncée : sans recherche, la voiture du nouveau
 * règlement repart de loin, et le conseil d'administration juge sur les résultats.
 */
export function ConseilRecherche({ partie, aller }: { partie: Partie; aller?: () => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const c = rechercheConseillee(m, e.id);
  const enCours = (pole: 'aero' | 'conception') => projets(m, e.id).filter((p) => p.recherche && PIECES[p.type as TypePiece].pole === pole).length;
  const a = enCours('aero'), k = enCours('conception');
  if (c.parPole <= 0 && !c.reforme) return null;
  const manque = a < c.parPole || k < c.parPole;
  return (
    <div class={`carte ${c.reforme && manque ? 'alerte-carte' : ''}`}>
      <h3>🔬 Conseil de votre directeur technique : la recherche</h3>
      {c.reforme
        ? <p>Un <strong>nouveau règlement</strong> entre en vigueur en {c.reforme.debut} : la voiture actuelle ne servira plus. Sans recherche, la voiture de {c.reforme.debut} repartira de loin, et le conseil vous jugera sur ses résultats.</p>
        : <p>La recherche relève notre <strong>plafond</strong> : le niveau maximum que nos pièces peuvent atteindre dans le règlement actuel. Elle compte dès {m.date.annee + 1} : la voiture neuve de l'hiver en profite, puis chaque projet de conception vise plus haut.</p>}
      <p>En ce moment, il consacrerait <strong>{c.parPole} projet{c.parPole > 1 ? 's' : ''} de recherche par pôle</strong> (c'est ce que font les écuries de l'IA). Vous en avez : aéro {a}, conception {k}.{c.pieces.length ? ` Pièces les plus touchées par la réforme : ${c.pieces.slice(0, 3).map((t) => PIECES[t].libelle.toLowerCase()).join(', ')}.` : ''}</p>
      {/* D-368 (testeur v1.99.28) : avant une réforme, ce que préparent les rivaux. */}
      {c.reforme && (() => { const r = recherchesRivaux(m, e.id, c.reforme.id), nomMax = r.ecurieMax ? nomEcurie(m, r.ecurieMax) : ''; return (
        <p class={r.nous < r.mediane ? 'attention' : 'muted petit'}>Projets de recherche en cours pour le règlement {c.reforme.debut} : vous <strong>{r.nous}</strong>, vos rivaux <strong>{r.moyenne.toLocaleString('fr-FR')}</strong> en moyenne{nomMax ? ` (${nomMax} : ${r.max})` : ''}.{r.nous < r.mediane ? ' Vous préparez moins la réforme que la plupart des écuries.' : ''}</p>); })()}
      {!manque && <p class="muted petit">Vous suivez son conseil.</p>}
      {aller && manque && <button class="btn" onClick={aller}>Aller à la recherche</button>}
    </div>
  );
}

/**
 * D-242 — projets de recherche (porteur : « la recherche sert de base à la voiture de l'année suivante ou à la nouvelle réforme ; on doit
 * choisir entre faire de la conception ou de la recherche ») : une pièce et un horizon, dans un emplacement du pôle (le même que la
 * conception). L'écran ne calcule rien : coût, durée et validation viennent du moteur (`conception.lancer` avec `recherche`).
 */
export function ProjetsRecherche({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, setMsg] = useState<string | null>(null);
  const futurs = (Object.values(table(m, TABLES.reglements)) as unknown as { id: string; statut: string; orientation: string; debut: number }[])
    .filter((r) => r.statut === 'annonce' || r.statut === 'propose').sort((a, b) => a.debut - b.debut);
  const [horizon, setHorizon] = useState<string>(futurs.find((r) => r.statut === 'annonce')?.id ?? 'suivante');
  const tous = projets(m, e.id);
  const delegue = !!e.delegationRecherche;
  const conseil = rechercheConseillee(m, e.id);
  const agir = (prm: Record<string, unknown>, ok: string) => { const r = commander(partie, 'conception.lancer', prm); setMsg(r.ok ? ok : `⛔ Impossible : ${(r as { motif: string }).motif}`); nav.rafraichir(); };
  return (
    <div class="carte">
      <ConseilRecherche partie={partie} />
      <h3>🔬 Recherche</h3>
      <p class="muted petit">La recherche prépare la voiture de la saison suivante ou celle d’un futur règlement : elle ne change rien à la voiture actuelle. Chaque projet de recherche prend un emplacement du pôle de la pièce, <strong>le même que la conception</strong> : ce que vous cherchez pour demain, vous ne le concevez pas aujourd’hui.</p>
      {msg && <p class={`retour ${msg.startsWith('⛔') ? 'erreur' : ''}`}>{msg}</p>}
      {(['aero', 'conception'] as const).map((pole) => {
        const liste = tous.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined);
        return <p key={pole} class="petit">Pôle {pole === 'aero' ? 'aérodynamique' : 'conception'} : {liste.length} / {emplacements(m, e.id, pole)} emplacements occupés, dont {liste.filter((p) => p.recherche).length} en recherche.</p>;
      })}
      <label class="champ">Horizon <select value={horizon} onChange={(v) => setHorizon((v.target as HTMLSelectElement).value)}>
        <option value="suivante">Relever notre plafond (dès {m.date.annee + 1}, règlement actuel)</option>
        {futurs.map((r) => <option key={r.id} value={r.id}>Règlement {r.debut} ({r.statut === 'annonce' ? 'annoncé' : 'proposé'})</option>)}
      </select></label>
      {delegue && <p class="muted petit">La recherche est déléguée à votre directeur technique : il choisit lui-même (Direction → Délégations pour reprendre la main).</p>}
      <ul class="fab-liste">
        {TYPES_PIECES.map((t) => {
          const enCours = tous.find((p) => p.type === t);
          const cout = PIECES[t].coutProjetMEUR * RECHERCHE_PROJETS.cout, jours = Math.round(PIECES[t].conceptionJours * RECHERCHE_PROJETS.jours);
          return (
            <li key={t}>
              <span><strong>{PIECES[t].libelle}</strong>{conseil.pieces.slice(0, 3).includes(t) ? <small class="badge">conseillé</small> : null} <small class="muted">({PIECES[t].pole === 'aero' ? 'aéro' : 'conception'} · {PIECES[t].domaines.length} domaine{PIECES[t].domaines.length > 1 ? 's' : ''})</small></span>
              {enCours ? <small class="badge">{enCours.recherche ? 'recherche en cours' : 'conception en cours'}</small>
                : !delegue && <button class="btn petit" onClick={() => agir({ ecurie: e.id, type: t, concept: 0, recherche: horizon }, `Recherche lancée : ${PIECES[t].libelle.toLowerCase()}.`)}>Rechercher · {meur(cout)} · ≈ {jours} j</button>}
            </li>
          );
        })}
      </ul>
      <p class="muted petit">Le savoir gagné passe dans la voiture de la saison suivante (ou du futur règlement) ; plus vous cherchez tôt, plus l’avance est grande. Les projets en cours sont dans « Projets en cours ».</p>
    </div>
  );
}
