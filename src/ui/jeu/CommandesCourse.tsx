/**
 * D-234 (nuit du 30/11, porteur : « chaque consigne doit avoir un vrai effet ») — commandes d'un pilote en course, en quatre onglets :
 * Allure (5 niveaux = combinaisons des consignes de conduite et de pneus du moteur), Carburant (3), Batterie (4 modes + duels),
 * Tactiques (attaque, défense). Chaque option affiche ses effets réels, tirés des coefficients du moteur (rien d'inventé ici). Les ordres
 * passent par la commande commune `course.ordre`.
 */
import { CONSIGNES, TACTIQUES } from '../../engine/balance/course';
import { PISTE, RESSOURCES } from '../../engine/balance/course';
import type { ApercuCourse, ConsignesCourse } from '../../engine';
import { tableauPilote } from '../../engine';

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
const BATTERIES = [
  { id: 'deploiement', lib: 'Déploiement', aide: 'Vide la batterie pour aller plus vite (2 à 3 tours), sans recharger.' },
  { id: 'neutre', lib: 'Neutre', aide: 'Recharge normale ; la batterie sert aux duels si l’assistance est cochée.' },
  { id: 'conservatrice', lib: 'Recharge douce', aide: 'Recharge un peu plus vite, très léger coût en temps.' },
  { id: 'recuperation', lib: 'Récupération', aide: 'Lève le pied pour remplir vite la batterie (avant une attaque, une fin de course).' },
] as const;

/** Effet en secondes par tour d'un écart de rythme (% du tour) ; flèche et couleur (bleu = plus rapide). */
function Chrono({ pct, tempsS }: { pct: number; tempsS: number }) {
  const s = Math.round((pct / 100) * tempsS * 100) / 100;
  if (Math.abs(s) < 0.005) return <span class="eff neutre">=</span>;
  return <span class={`eff ${s < 0 ? 'bon' : 'cout'}`}>{s < 0 ? '▲' : '▼'} {s > 0 ? '+' : '−'}{Math.abs(s).toLocaleString('fr-FR')} s/t.</span>;
}
/** Multiplicateur (usure, consommation, risque) en pourcentage, coloré : plus = coût (rouge), moins = gain (vert). */
function Mult({ x, lib }: { x: number; lib: string }) {
  const p = Math.round((x - 1) * 100);
  if (p === 0) return <span class="eff neutre">{lib} =</span>;
  return <span class={`eff ${p > 0 ? 'cout' : 'bon'}`}>{lib} {p > 0 ? '+' : ''}{p} %</span>;
}

export function CommandesCourse({ a, id, consignes, onglet, changerOnglet, ordonner, tourEffet }: {
  a: ApercuCourse; id: string; /** Consignes à afficher (ordres déjà donnés compris) ; par défaut celles du tour en cours. */ consignes?: ConsignesCourse; onglet: OngletCommandes; changerOnglet: (o: OngletCommandes) => void;
  ordonner: (consignes: Partial<ConsignesCourse>, texte: string) => void; tourEffet: number;
}) {
  const p = a.partants.find((x) => x.id === id);
  const v = a.etat.voitures[id];
  if (!p || !v) return null;
  const c = consignes ?? p.consignes, tb = tableauPilote(a, id);
  const al = allureDe(c);
  const batterie = Math.round((100 * v.reserve) / RESSOURCES.reserveBatterie);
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
          <ul class="cc-liste">
            {ALLURES.map((x) => {
              const kc = CONSIGNES.conduite[x.conduite], kp = CONSIGNES.pneus[x.pneus];
              return (
                <li key={x.id} class={al?.id === x.id ? 'actif' : ''} onClick={() => ordonner({ conduite: x.conduite, pneus: x.pneus }, `allure ${x.lib.toLowerCase()}`)}>
                  <span class="cc-points">{'●'.repeat(x.points)}<span class="vide">{'●'.repeat(5 - x.points)}</span></span>
                  <strong>{x.lib}</strong>
                  <Chrono pct={kc.rythme + kp.rythme} tempsS={a.tempsS} />
                  <Mult x={kc.usure * kp.usure} lib="usure" />
                  <Mult x={kc.incident} lib="erreurs" />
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
                </li>
              );
            })}
          </ul>
          {tb && <p class={`petit ${tb.carburantMargeTours >= 0 ? '' : 'alerte'}`}>Marge à l’arrivée avec la consigne en cours : {tb.carburantMargeTours >= 0 ? '+' : ''}{tb.carburantMargeTours.toLocaleString('fr-FR')} tour{Math.abs(tb.carburantMargeTours) > 1 ? 's' : ''}{tb.carburantMargeTours < 0 ? ' : il faudra économiser en fin de course.' : '.'}</p>}
        </>
      )}
      {onglet === 'batterie' && (
        <>
          <div class="cc-batterie"><span class="cc-jauge"><span style={{ width: `${batterie}%` }} /></span><strong>{batterie} %</strong></div>
          <ul class="cc-liste sans-points">
            {BATTERIES.map((x) => {
              const k = CONSIGNES.batterie[x.id];
              const recharge = x.id === 'deploiement' ? -k.energie : (k.energie < 0 ? 1 - k.energie : 1) * PISTE.rechargeParTour;
              return (
                <li key={x.id} class={c.batterie === x.id || (x.id === 'neutre' && c.batterie === 'agressive') ? 'actif' : ''} onClick={() => ordonner({ batterie: x.id }, `batterie : ${x.lib.toLowerCase()}`)}>
                  <strong>{x.lib}</strong>
                  <Chrono pct={k.rythme} tempsS={a.tempsS} />
                  <span class={`eff ${recharge < 0 ? 'cout' : 'bon'}`}>{recharge < 0 ? '−' : '+'}{Math.round((100 * Math.abs(recharge)) / RESSOURCES.reserveBatterie)} %/t.</span>
                  <small class="muted">{x.aide}</small>
                </li>
              );
            })}
          </ul>
          <label class="case"><input type="checkbox" checked={c.duel !== false || c.batterie === 'agressive'} onChange={(x) => ordonner({ duel: (x.target as HTMLInputElement).checked }, (x.target as HTMLInputElement).checked ? 'batterie pour les duels' : 'batterie gardée hors duels')} /> Assistance aux duels : la batterie sert à attaquer et à se défendre (coûte {Math.round(100 / RESSOURCES.reserveBatterie)} % par duel).</label>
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
                  <span class={`eff ${t.bonus > 0 ? 'bon' : t.bonus < 0 ? 'cout' : 'neutre'}`}>dépassement {t.bonus > 0 ? '+' : t.bonus < 0 ? '−' : '='}{t.bonus ? `${Math.round(Math.abs(t.bonus) * 100)} pts` : ''}</span>
                  <span class={`eff ${t.accrochage > 0 ? 'cout' : 'neutre'}`}>accrochage {t.accrochage ? `+${Math.round(t.accrochage * 100)} %` : '='}</span>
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
                  <span class={`eff ${t.bonus > 0 ? 'bon' : t.bonus < 0 ? 'cout' : 'neutre'}`}>défense {t.bonus > 0 ? '+' : t.bonus < 0 ? '−' : '='}{t.bonus ? `${Math.round(Math.abs(t.bonus) * 100)} pts` : ''}</span>
                  <span class={`eff ${t.perteS > 0 ? 'cout' : 'neutre'}`}>{t.perteS ? `−${t.perteS.toLocaleString('fr-FR')} s par attaque` : 'pas de perte'}</span>
                  <small class="muted">{aide}</small>
                </li>
              );
            })}
          </ul>
        </>
      )}
      <p class="muted petit">Prend effet au tour {tourEffet}. « pts » : points de probabilité de réussite d’un dépassement.</p>
    </div>
  );
}
