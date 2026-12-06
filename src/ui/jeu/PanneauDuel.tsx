/**
 * D-280 (lot 2 des duels, fiche docs/systemes/fiche-d278-duels.md) — panneau de duel dans la course en direct. Quand un de nos pilotes
 * attaque ou défend en duel, le joueur choisit le plan (ou la réponse) du tour suivant. Pas de pause : sans choix, le pilote décide
 * (ou la consigne permanente de l'onglet Tactiques). Le choix part par la même commande que les autres ordres (`course.ordre`,
 * champ `duelTour`) ; l'IA passe par la même règle de résolution.
 */
import { DUEL2 } from '../../engine/balance/course';
import { enDuelDe, type ApercuCourse, type OrdreCourse } from '../../engine';
import { PLANS_DUEL, REPONSES_DUEL } from './CommandesCourse';

const COURT: Record<string, string> = {
  freinage: 'Frein', croisement: 'Croise', pression: 'Presse', tout_donner: 'Tout',
  couvrir: 'Couvre', sortie: 'Sortie', rythme: 'Rythme', batterie: 'Batt.',
};
const NOM: Record<string, string> = Object.fromEntries([...PLANS_DUEL, ...REPONSES_DUEL].map(([k, lib]) => [k, lib.toLowerCase()]));

/** Duels de notre pilote au prochain tour : il attaque la voiture devant, il défend contre celle derrière, ou les deux. */
export function rolesEnDuel(a: ApercuCourse, id: string): { role: 'attaque' | 'defense'; adversaire: string }[] {
  const ordre = a.etat.ordre, i = ordre.indexOf(id), v = a.etat.voitures[id], r: { role: 'attaque' | 'defense'; adversaire: string }[] = [];
  if (!v?.enCourse || a.tour === 0 || a.tour >= a.tours) return r;
  if (i > 0 && enDuelDe(v) && a.etat.voitures[ordre[i - 1]!]?.enCourse) r.push({ role: 'attaque', adversaire: ordre[i - 1]! });
  const derriere = ordre[i + 1], vd = derriere ? a.etat.voitures[derriere] : undefined;
  if (derriere && vd?.enCourse && enDuelDe(vd)) r.push({ role: 'defense', adversaire: derriere });
  return r;
}

export function PanneauDuel({ a, id, ordres, tourSuivant, court, choisir }: {
  a: ApercuCourse; id: string; ordres: OrdreCourse[]; tourSuivant: number; court: (id: string) => string;
  choisir: (duelTour: NonNullable<OrdreCourse['duelTour']>, texte: string) => void;
}) {
  const roles = rolesEnDuel(a, id);
  if (!roles.length) return null;
  const v = a.etat.voitures[id]!;
  // Choix déjà donnés pour le prochain tour (le dernier l'emporte, comme dans le moteur).
  const deja = ordres.filter((o) => o.pilote === id && o.tour === tourSuivant && o.duelTour).reduce<OrdreCourse['duelTour']>((x, o) => ({ ...x, ...o.duelTour }), undefined);
  return (
    <div class="ce-panneau-duel">
      {roles.map(({ role, adversaire }) => {
        const adv = a.etat.voitures[adversaire]!, attaque = role === 'attaque';
        const actuel = attaque ? deja?.plan : deja?.reponse;
        const pression = attaque ? v.pression ?? 0 : adv.pression ?? 0;
        // Ce que l'adversaire a joué au dernier tour de duel : c'est l'information à lire (il a tendance à recommencer).
        const vu = attaque ? adv.derniereReponse : adv.dernierPlan;
        const options = (attaque ? PLANS_DUEL : REPONSES_DUEL).filter(([k]) => k !== 'auto');
        return (
          <div key={role} class={`ce-pd-bloc ${attaque ? '' : 'def'}`}>
            <div class="ce-pd-tete">
              <strong>{attaque ? `⚔ ${court(adversaire)}` : `🛡 ${court(adversaire)}`}</strong>
              <span class="ce-pd-pression" title={`Pression de l'attaquant : la faute du défenseur devient plus probable (${DUEL2.pressionMax} crans au plus)`}>
                {Array.from({ length: DUEL2.pressionMax }, (_, k) => <i key={k} class={k < pression ? 'plein' : ''} />)}
              </span>
            </div>
            <small class="muted" title={`Les pilotes ont leurs habitudes : un pilote qui décide seul rejoue son dernier choix ${Math.round(DUEL2.habitude * 10)} fois sur 10.`}>{vu ? `Il a joué « ${NOM[vu]} » (il le refait souvent).` : 'Rien à lire encore.'} {actuel ? `Tour ${tourSuivant} : ${NOM[actuel]}.` : `Tour ${tourSuivant} : le pilote décide.`}</small>
            <div class="ce-pd-choix">
              {options.map(([k, lib, aide]) => (
                <button key={k} class={`btn petit ${actuel === k ? 'principal' : ''}`} title={`${lib} : ${aide}`}
                  onClick={() => choisir(attaque ? { plan: k as 'freinage' } : { reponse: k as 'couvrir' }, `${court(id)}, tour ${tourSuivant} : ${attaque ? 'attaque' : 'défense'} « ${lib.toLowerCase()} »`)}>
                  {COURT[k]}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
