/**
 * D-234 (nuit du 30/11, porteur : « chaque consigne doit avoir un vrai effet ») — commandes d'un pilote en course, en quatre onglets :
 * Allure (5 niveaux = combinaisons des consignes de conduite et de pneus du moteur), Carburant (3), Batterie (3 modes + duels, D-262),
 * Tactiques (attaque, défense). Chaque option affiche ses effets réels, tirés des coefficients du moteur (rien d'inventé ici). Les ordres
 * passent par la commande commune `course.ordre`.
 */
import { CONSIGNES, DUEL, DUEL2, TACTIQUES } from '../../engine/balance/course';
import { MODE_DEPASSEMENT, PISTE, RESSOURCES } from '../../engine/balance/course';
import type { ApercuCourse, ConsignesCourse } from '../../engine';
import { effetConsigne, tableauPilote, usureConsignePneus, type EffetConsigne } from '../../engine';
import { useMemo } from 'preact/hooks';

/** D-278 : choix en duel (« auto » : le pilote et le muret décident). */
export const PLANS_DUEL = [
  ['auto', 'Laisser le pilote décider', 'selon son style et la lecture du muret'],
  ['freinage', 'Attaque au freinage', 'plonge à l’intérieur ; risque d’accrochage si la porte est fermée'],
  ['croisement', 'Croisement', 'laisse plonger le défenseur et ressort mieux'],
  ['pression', 'Pression', `colle sans attaquer : la faute du défenseur devient plus probable, la prochaine attaque plus forte (${DUEL2.pressionMax} crans au plus)`],
  ['tout_donner', 'Tout donner', `${DUEL2.coutToutDonner} unités de batterie d’un coup (+${Math.round(DUEL2.bonusToutDonner * 100)} pts)`],
] as const;
export const REPONSES_DUEL = [
  ['auto', 'Laisser le pilote décider', 'selon son style et la lecture du muret'],
  ['couvrir', 'Couvrir l’intérieur', `ferme la porte (−${DUEL2.perteCouvrirS.toLocaleString('fr-FR')} s par tour)`],
  ['sortie', 'Défendre en sortie', `freine tôt, soigne la sortie (−${DUEL2.perteSortieS.toLocaleString('fr-FR')} s par tour)`],
  ['rythme', 'Garder son rythme', 'ne perd rien, protège ses pneus'],
  ['batterie', 'Batterie en défense', `${DUEL2.coutDefenseBatterie} unité de batterie : annule « Tout donner »`],
] as const;
const NOMS_REP: Record<string, string> = { couvrir: 'couvrir', sortie: 'sortie', rythme: 'rythme', batterie: 'batterie' };
/** « fort contre … / faible contre … », lu dans la table du moteur. */
function faceTexte(plan: string): string {
  const f = (DUEL2.face as Record<string, Record<string, number>>)[plan] ?? {};
  const fort = Object.keys(f).filter((r) => f[r]! > 0).map((r) => NOMS_REP[r]).join(', ');
  const faible = Object.keys(f).filter((r) => f[r]! < 0).map((r) => NOMS_REP[r]).join(', ');
  return `fort contre : ${fort || '—'} ; faible contre : ${faible || '—'}`;
}

export type OngletCommandes = 'allure' | 'carburant' | 'batterie' | 'tactiques';

/** Allure : cinq niveaux, chacun une combinaison des consignes « conduite » et « pneus » du moteur. */
export const ALLURES = [
  { id: 'attaque', lib: 'Attaque', points: 5, conduite: 'agressive', pneus: 'agressive' },
  { id: 'agressive', lib: 'Agressive', points: 4, conduite: 'agressive', pneus: 'neutre' },
  { id: 'standard', lib: 'Standard', points: 3, conduite: 'neutre', pneus: 'neutre' },
  { id: 'legere', lib: 'Légère', points: 2, conduite: 'neutre', pneus: 'conservatrice' },
  { id: 'conservation', lib: 'Conservation', points: 1, conduite: 'conservatrice', pneus: 'conservatrice' },
] as const;
export const allureDe = (c?: Pick<ConsignesCourse, 'conduite' | 'pneus'>) => ALLURES.find((x) => x.conduite === (c?.conduite ?? 'neutre') && x.pneus === (c?.pneus ?? 'neutre'));

const CARBURANTS = [{ id: 'agressive', lib: 'Pousser', points: 3 }, { id: 'neutre', lib: 'Équilibrer', points: 2 }, { id: 'conservatrice', lib: 'Économiser', points: 1 }] as const;
// D-262 (porteur, 03/12) : trois modes lisibles pour le joueur ; le mode « récupération » forte reste dans le moteur pour l'IA.
const BATTERIES = [
  { id: 'deploiement', lib: 'Dépense', aide: 'Vide la batterie pour aller nettement plus vite (environ 3 tours), sans recharger. L’énergie dépensée se reprend ensuite : en Normal, cela coûte un peu de temps ; batterie vide, le mode dépassement ne marche qu’à moitié.' },
  { id: 'neutre', lib: 'Normal', aide: 'Le muret gère la batterie : recharge normale (plus forte quand elle est basse), Dépense dans les derniers tours qu’elle couvre ; elle sert aux duels si l’assistance est cochée, et au mode dépassement. C’est en général le meilleur choix : les autres consignes servent aux cas particuliers.' },
  { id: 'conservatrice', lib: 'Récupération légère', aide: 'Recharge deux fois plus vite contre un peu de temps : à utiliser seul en piste, avant une attaque ou une fin de course.' },
] as const;
/** D-267 : nombre de tours de « Dépense » que couvre la réserve. */
export const toursDepense = (reserve: number) => Math.floor(reserve / CONSIGNES.batterie.deploiement.energie);

/** Effet en secondes par tour d'un écart de rythme (% du tour) ; flèche et couleur (bleu = plus rapide). */
function Chrono({ pct, tempsS }: { pct: number; tempsS: number }) {
  const s = Math.round((pct / 100) * tempsS * 100) / 100;
  if (Math.abs(s) < 0.005) return <span class="eff neutre">=</span>;
  return <span class={`eff ${s < 0 ? 'bon' : 'cout'}`}>{s < 0 ? '▲' : '▼'} {s > 0 ? '+' : '−'}{Math.abs(s).toLocaleString('fr-FR')} s/t.</span>;
}
/** Seuils d'affichage (s) : en dessous, l'effet est dans le bruit de l'estimation ; places annoncées seulement au-delà du second. */
const SEUIL_TEMPS_S = 0.5, SEUIL_PLACES_S = 3;
/**
 * D-236 (A) : effet estimé de l'option gardée jusqu'à l'arrivée (projection du moteur avec l'estimation d'usure de l'équipe, sans
 * incident) : ce que l'option rapporte vraiment, pas seulement au premier tour.
 */
function Arrivee({ x }: { x: EffetConsigne | null | undefined }) {
  if (!x) return null;
  // Bilan Audy v1.22 : sur une petite option, l'écart de places entre deux projections est du bruit (« 2,2 s perdues, +2 places ») :
  // les places ne sont annoncées que si l'écart de temps est net et va dans le même sens.
  const s = Math.abs(x.secondes) < SEUIL_TEMPS_S ? 0 : x.secondes;
  const places = s !== 0 && Math.abs(x.secondes) >= SEUIL_PLACES_S && Math.sign(x.places) === Math.sign(s) ? x.places : 0;
  const cls = s > 0 ? 'bon' : s < 0 ? 'cout' : 'neutre';
  return <span class={`eff arrivee ${cls}`} title="Estimation de l'équipe jusqu'à l'arrivée, sans incident">→ arrivée : {s === 0 ? '≈ 0 s' : `${Math.abs(s).toLocaleString('fr-FR')} s ${s > 0 ? 'gagnées' : 'perdues'}`}{places ? `, ${places > 0 ? '+' : '−'}${Math.abs(places)} place${Math.abs(places) > 1 ? 's' : ''}` : s !== 0 ? ', ≈ même place' : ''}</span>;
}
/** Multiplicateur (usure, consommation, risque) en pourcentage, coloré : plus = coût (rouge), moins = gain (vert). */
function Mult({ x, lib }: { x: number; lib: string }) {
  const p = Math.round((x - 1) * 100);
  if (p === 0) return <span class="eff neutre">{lib} =</span>;
  return <span class={`eff ${p > 0 ? 'cout' : 'bon'}`}>{lib} {p > 0 ? '+' : ''}{p} %</span>;
}

export function CommandesCourse({ a, id, consignes, nom, onglet, changerOnglet, ordonner, tourEffet }: {
  a: ApercuCourse; id: string; /** Consignes à afficher (ordres déjà donnés compris) ; par défaut celles du tour en cours. */ consignes?: ConsignesCourse; nom?: (id: string) => string; onglet: OngletCommandes; changerOnglet: (o: OngletCommandes) => void;
  ordonner: (consignes: Partial<ConsignesCourse>, texte: string) => void; tourEffet: number;
}) {
  const p = a.partants.find((x) => x.id === id);
  const v = a.etat.voitures[id];
  // D-236 (A) : effets jusqu'à l'arrivée des options de l'onglet affiché (une projection par option, calculée à l'ouverture).
  // Audit du 04/12 : calculé avant tout retour anticipé (règle des hooks : même ordre d'appel à chaque rendu).
  const effets = useMemo(() => {
    const r: Record<string, EffetConsigne | null> = {};
    if (!p || !v) return r;
    if (onglet === 'allure') for (const x of ALLURES) r[x.id] = effetConsigne(a, id, { conduite: x.conduite, pneus: x.pneus });
    if (onglet === 'carburant') for (const x of CARBURANTS) r[x.id] = effetConsigne(a, id, { carburant: x.id });
    if (onglet === 'batterie') for (const x of BATTERIES) r[x.id] = effetConsigne(a, id, { batterie: x.id });
    if (onglet === 'tactiques') { for (const k of ['forte', 'moyenne', 'basse'] as const) r[`a-${k}`] = effetConsigne(a, id, { attaque: k }); for (const k of ['toujours', 'neutre', 'rythme'] as const) r[`d-${k}`] = effetConsigne(a, id, { defense: k }); }
    return r;
  }, [a.tour, id, onglet, a]);
  if (!p || !v) return null;
  const c = consignes ?? p.consignes, tb = tableauPilote(a, id);
  const al = allureDe(c);
  const batterie = Math.round((100 * v.reserve) / RESSOURCES.reserveBatterie);
  const ordreV = a.etat.ordre.filter((k) => a.etat.voitures[k]!.enCourse), iv = ordreV.indexOf(id), devant = iv > 0 ? ordreV[iv - 1] : undefined;
  const ecartDevant = devant && a.tour > 0 ? v.temps - a.etat.voitures[devant]!.temps : Infinity;
  return (
    <div class="commandes-course">
      <div class="cc-onglets">
        {([['allure', '⏱ Allure'], ['carburant', '⛽ Carburant'], ['batterie', '⚡ Batterie'], ['tactiques', '🛡 Tactiques']] as const).map(([o, l]) => (
          <button key={o} class={`btn ${onglet === o ? 'actif' : ''}`} onClick={() => changerOnglet(o)}>{l}</button>
        ))}
      </div>
      {onglet === 'allure' && (
        <>
          <p class="muted petit">L’allure règle le rythme du pilote : plus vite, c’est plus d’usure des pneus et plus de risque d’erreur.</p>
          {ecartDevant < 1 && devant && <p class="alerte petit">À {ecartDevant.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} s de {nom ? nom(devant) : devant} : tant qu’il ne le dépasse pas, une allure plus rapide ne fait presque rien gagner (il reste bloqué derrière) mais use quand même ses pneus.</p>}
          <ul class="cc-liste">
            {ALLURES.map((x) => {
              const kc = CONSIGNES.conduite[x.conduite], kp = CONSIGNES.pneus[x.pneus];
              return (
                <li key={x.id} class={al?.id === x.id ? 'actif' : ''} onClick={() => ordonner({ conduite: x.conduite, pneus: x.pneus }, `allure ${x.lib.toLowerCase()}`)}>
                  <span class="cc-points">{'●'.repeat(x.points)}<span class="vide">{'●'.repeat(5 - x.points)}</span></span>
                  <strong>{x.lib}</strong>
                  <Chrono pct={kc.rythme + kp.rythme} tempsS={a.tempsS} />
                  <Mult x={kc.usure * usureConsignePneus(x.pneus, p?.chargeCircuit)} lib="usure" />
                  <Mult x={kc.incident} lib="erreurs" />
                  <Arrivee x={effets[x.id]} />
                </li>
              );
            })}
          </ul>
          {tb && <p class="petit">Pneus : {Math.max(0, Math.round((1 - tb.pneus.usure) * 100))} % · ≈ {tb.pneus.toursAvantFalaise} tours avant la falaise (estimation de l’équipe).</p>}
        </>
      )}
      {onglet === 'carburant' && (
        <>
          <p class="muted petit">Pousser fait gagner du temps mais consomme plus : s’il manque du carburant, le pilote devra économiser en fin de course (et risque la panne sèche).</p>
          <ul class="cc-liste">
            {CARBURANTS.map((x) => {
              const k = CONSIGNES.carburant[x.id];
              return (
                <li key={x.id} class={c.carburant === x.id ? 'actif' : ''} onClick={() => ordonner({ carburant: x.id }, `carburant : ${x.lib.toLowerCase()}`)}>
                  <span class="cc-points">{'●'.repeat(x.points)}<span class="vide">{'●'.repeat(3 - x.points)}</span></span>
                  <strong>{x.lib}</strong>
                  <Chrono pct={k.rythme} tempsS={a.tempsS} />
                  <Mult x={k.conso} lib="consommation" />
                  <Arrivee x={effets[x.id]} />
                </li>
              );
            })}
          </ul>
          {tb && <p class={`petit ${tb.carburantMargeTours >= 0 ? '' : 'alerte'}`}>Marge à l’arrivée avec la consigne en cours : {tb.carburantMargeTours >= 0 ? '+' : ''}{tb.carburantMargeTours.toLocaleString('fr-FR')} tour{Math.abs(tb.carburantMargeTours) > 1 ? 's' : ''}{tb.carburantMargeTours < 0 ? ' : il faudra économiser en fin de course.' : '.'}</p>}
        </>
      )}
      {onglet === 'batterie' && (
        <>
          <div class="cc-batterie"><span class="cc-jauge"><span style={{ width: `${batterie}%` }} /></span><strong>{batterie} %</strong><span class="petit muted">{toursDepense(v.reserve)} tour{toursDepense(v.reserve) > 1 ? 's' : ''} de dépense</span>{batterie >= 100 && <span class="eff bon">Batterie pleine</span>}</div>
          {batterie >= 100 && <p class="petit muted">Batterie pleine : en « Récupération légère », le pilote ne lève pas le pied (rien à reprendre), donc ne perd pas de temps. Il ne ralentit que lorsqu’il y a de l’énergie à recharger.</p>}
          <ul class="cc-liste sans-points">
            {BATTERIES.map((x) => {
              const k = CONSIGNES.batterie[x.id];
              const recharge = x.id === 'deploiement' ? -k.energie : (k.energie < 0 ? 1 - k.energie : 1) * PISTE.rechargeParTour;
              return (
                <li key={x.id} class={c.batterie === x.id || (x.id === 'neutre' && c.batterie === 'agressive') ? 'actif' : ''} onClick={() => ordonner({ batterie: x.id }, `batterie : ${x.lib.toLowerCase()}`)}>
                  <strong>{x.lib}</strong>
                  <Chrono pct={k.rythme} tempsS={a.tempsS} />
                  <span class={`eff ${recharge < 0 ? 'cout' : 'bon'}`}>{recharge < 0 ? '−' : '+'}{Math.round((100 * Math.abs(recharge)) / RESSOURCES.reserveBatterie)} %/t.</span>
                  <Arrivee x={effets[x.id]} />
                  <small class="muted">{x.aide}</small>
                </li>
              );
            })}
          </ul>
          <label class="case"><input type="checkbox" checked={c.duel !== false || c.batterie === 'agressive'} onChange={(x) => ordonner({ duel: (x.target as HTMLInputElement).checked }, (x.target as HTMLInputElement).checked ? 'batterie pour les duels' : 'batterie gardée hors duels')} /> Assistance aux duels : la batterie sert à attaquer et à se défendre (coûte {Math.round(100 / RESSOURCES.reserveBatterie)} % par attaque hors duel ; en duel, elle permet « Tout donner » en attaque et « Batterie en défense », onglet Tactiques).</label>
          <p class="petit muted">Mode dépassement (automatique, comme le DRS) : à moins de {MODE_DEPASSEMENT.seuilS} s de la voiture devant au passage de la ligne, +{Math.round(MODE_DEPASSEMENT.bonus * 100)} pts de chance de doubler au tour suivant, pour {Math.round((100 * MODE_DEPASSEMENT.cout) / RESSOURCES.reserveBatterie)} % de batterie ; batterie vide : moitié moins. Si la voiture devant l’a aussi (train), il ne sert à rien.</p>
          <p class="petit muted">Duel : {DUEL.toursMin} tours de suite à moins de {DUEL.ecartS} s de la voiture devant. Gardez la batterie pour ces moments : une batterie vide en duel, c'est une place qui s'envole.</p>
        </>
      )}
      {onglet === 'tactiques' && (
        <>
          <h4>Agressivité en dépassement</h4>
          <ul class="cc-liste sans-points">
            {([['forte', 'Forte', 'tente sa chance plus souvent, risque d’accrochage'], ['moyenne', 'Moyenne', 'équilibre'], ['basse', 'Basse', 'n’attaque que s’il est nettement plus rapide']] as const).map(([k, lib, aide]) => {
              const t = TACTIQUES.attaque[k];
              return (
                <li key={k} class={(c.attaque ?? 'moyenne') === k ? 'actif' : ''} onClick={() => ordonner({ attaque: k }, `dépassements : ${lib.toLowerCase()}`)}>
                  <strong>{lib}</strong>
                  <span class={`eff ${t.bonus > 0 ? 'bon' : t.bonus < 0 ? 'cout' : 'neutre'}`}>dépassement {t.bonus > 0 ? '+' : t.bonus < 0 ? '−' : '='}{t.bonus ? `${Math.round(Math.abs(t.bonus) * 100)} pts` : ''}{t.bonus > 0 ? ' (en duel : oriente le plan du pilote)' : ''}</span>
                  <span class={`eff ${t.accrochage > 0 ? 'cout' : 'neutre'}`}>accrochage {t.accrochage ? `+${Math.round(t.accrochage * 100)} %` : '='}</span>
                  <Arrivee x={effets[`a-${k}`]} />
                  <small class="muted">{aide}</small>
                </li>
              );
            })}
          </ul>
          <h4>Approche défensive</h4>
          <ul class="cc-liste sans-points">
            {([['toujours', 'Toujours défendre', 'bloque, mais perd du temps et use ses pneus'], ['neutre', 'Neutre', 'équilibre'], ['rythme', 'Se concentrer sur le rythme', 'se laisse passer plus facilement, ne perd rien']] as const).map(([k, lib, aide]) => {
              const t = TACTIQUES.defense[k];
              return (
                <li key={k} class={(c.defense ?? 'neutre') === k ? 'actif' : ''} onClick={() => ordonner({ defense: k }, `défense : ${lib.toLowerCase()}`)}>
                  <strong>{lib}</strong>
                  <span class={`eff ${t.bonus > 0 ? 'bon' : t.bonus < 0 ? 'cout' : 'neutre'}`}>défense {t.bonus > 0 ? '+' : t.bonus < 0 ? '−' : '='}{t.bonus ? `${Math.round(Math.abs(t.bonus) * 100)} pts` : ''}{t.bonus > 0 ? ' (en duel : oriente la réponse du pilote)' : ''}</span>
                  <span class={`eff ${t.perteS > 0 ? 'cout' : 'neutre'}`}>{t.perteS ? `−${t.perteS.toLocaleString('fr-FR')} s par attaque` : 'pas de perte'}</span>
                  <Arrivee x={effets[`d-${k}`]} />
                  <small class="muted">{aide}</small>
                </li>
              );
            })}
          </ul>
          {/* D-278 : duel en face-à-face. Les effets affichés viennent de la table du moteur (DUEL2.face). */}
          <h4>En duel : plan d’attaque</h4>
          <ul class="cc-liste sans-points">
            {PLANS_DUEL.map(([k, lib, aide]) => (
              <li key={k} class={(c.planDuel ?? 'auto') === k ? 'actif' : ''} onClick={() => ordonner({ planDuel: k }, `duel, attaque : ${lib.toLowerCase()}`)}>
                <strong>{lib}</strong>
                {k !== 'auto' && k !== 'pression' && <span class="eff neutre">{faceTexte(k)}</span>}
                <small class="muted">{aide}</small>
              </li>
            ))}
          </ul>
          <h4>En duel : réponse en défense</h4>
          <ul class="cc-liste sans-points">
            {REPONSES_DUEL.map(([k, lib, aide]) => (
              <li key={k} class={(c.reponseDuel ?? 'auto') === k ? 'actif' : ''} onClick={() => ordonner({ reponseDuel: k }, `duel, défense : ${lib.toLowerCase()}`)}>
                <strong>{lib}</strong>
                <small class="muted">{aide}</small>
              </li>
            ))}
          </ul>
          <p class="petit muted">Chaque tour de duel, le plan de l’attaquant et la réponse du défenseur sont choisis sans voir le choix de l’autre. « Laisser le pilote décider » : son style et la lecture du muret choisissent. Une voiture nettement plus rapide (plus de {DUEL2.avanceNetteS.toLocaleString('fr-FR')} s par tour) passe sans duel ; après {DUEL2.toursMax} tours de duel sans résultat, l’attaquant décroche.</p>
        </>
      )}
      <p class="muted petit">« → arrivée » : estimation de l’équipe si l’option est gardée jusqu’au drapeau à damier (usure, arrêts, trafic ; sans incident). Prend effet au tour {tourEffet}.{onglet === 'tactiques' ? ' « pts » : points de probabilité de réussite d’un dépassement.' : ''}</p>
    </div>
  );
}
