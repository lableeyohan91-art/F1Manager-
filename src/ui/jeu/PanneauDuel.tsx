/**
 * D-280 (lot 2 des duels, fiche docs/systemes/fiche-d278-duels.md) — panneau de duel dans la course en direct. Quand un de nos pilotes
 * attaque ou défend en duel, le joueur choisit le plan (ou la réponse) du tour suivant. Pas de pause : sans choix, le pilote décide
 * (ou la consigne permanente de l'onglet Tactiques). Le choix part par la même commande que les autres ordres (`course.ordre`,
 * champ `duelTour`) ; l'IA passe par la même règle de résolution.
 * D-323 (audit v1.74, point 7) : le choix est gardé pour la suite du même duel (même adversaire) jusqu'à un autre choix ou la fin du
 * duel ; le panneau prévient quand il ne contre plus le dernier coup de l'adversaire : c'est le moment de réagir.
 */
import { DUEL2 } from '../../engine/balance/course';
import { choixDuelEnVigueur, effetFaceAFace, enDuelDe, type ApercuCourse, type OrdreCourse } from '../../engine';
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
  return (
    <div class="ce-panneau-duel">
      {roles.map(({ role, adversaire }) => {
        const adv = a.etat.voitures[adversaire]!, attaque = role === 'attaque';
        const cle = attaque ? 'plan' : 'reponse';
        // D-323 : choix en vigueur au prochain tour (donné pour ce tour, ou gardé pour ce duel) ; le compteur de duel de l'attaquant
        // aura avancé d'un tour d'ici là.
        const toursAtt = ((attaque ? v.duelTours : adv.duelTours) ?? 0) + 1;
        const actuel = choixDuelEnVigueur(ordres, id, cle, tourSuivant, adversaire, toursAtt);
        const actif = actuel && actuel !== 'auto' ? actuel : undefined;
        const pression = attaque ? v.pression ?? 0 : adv.pression ?? 0;
        // Ce que l'adversaire a joué au dernier tour de duel : c'est l'information à lire (il a tendance à recommencer).
        const vu = attaque ? adv.derniereReponse : adv.dernierPlan;
        const options = (attaque ? PLANS_DUEL : REPONSES_DUEL).filter(([k]) => k !== 'auto');
        // Le choix gardé contre-t-il encore son dernier coup ? (meilleur effet possible, mêmes valeurs que le moteur)
        const contre = !actif || !vu || vu === 'pression' ? true
          : attaque ? effetFaceAFace(actif as 'freinage', vu as 'couvrir') >= Math.max(...(['freinage', 'croisement', 'tout_donner'] as const).map((x) => effetFaceAFace(x, vu as 'couvrir')))
            : effetFaceAFace(vu as 'freinage', actif as 'couvrir') <= Math.min(...(['couvrir', 'sortie', 'rythme', 'batterie'] as const).map((x) => effetFaceAFace(vu as 'freinage', x)));
        return (
          <div key={role} class={`ce-pd-bloc ${attaque ? '' : 'def'}`}>
            <div class="ce-pd-tete">
              <strong>{attaque ? `⚔ ${court(adversaire)}` : `🛡 ${court(adversaire)}`}</strong>
              <span class="ce-pd-pression" title={`Pression de l'attaquant : la faute du défenseur devient plus probable (${DUEL2.pressionMax} crans au plus)`}>
                {Array.from({ length: DUEL2.pressionMax }, (_, k) => <i key={k} class={k < pression ? 'plein' : ''} />)}
              </span>
            </div>
            <small class="muted" title={`Les pilotes ont leurs habitudes : un pilote qui décide seul rejoue son dernier choix ${Math.round(DUEL2.habitude * 10)} fois sur 10.`}>{vu ? `Il a joué « ${NOM[vu]} » (il le refait souvent).` : 'Rien à lire encore.'} {actif ? `Votre choix « ${NOM[actif]} » est gardé jusqu'à la fin de ce duel.` : 'Le pilote décide.'}</small>
            {!contre && vu && <small class="attention">Il a joué « {NOM[vu]} » : votre choix ne le contre pas. À changer ?</small>}
            <div class="ce-pd-choix">
              {options.map(([k, lib, aide]) => (
                <button key={k} class={`btn petit ${actif === k ? 'principal' : ''}`} title={`${lib} : ${aide}`}
                  onClick={() => choisir(attaque ? { plan: k as 'freinage', garder: true, adversaire } : { reponse: k as 'couvrir', garder: true, adversaire },
                    `${court(id)}, à partir du tour ${tourSuivant} : ${attaque ? 'attaque' : 'défense'} « ${lib.toLowerCase()} » contre ${court(adversaire)}`)}>
                  {COURT[k]}
                </button>
              ))}
              {actif && <button class="btn petit" title="Rendre la main au pilote pour la suite de ce duel"
                onClick={() => choisir(attaque ? { plan: 'auto', garder: true, adversaire } : { reponse: 'auto', garder: true, adversaire }, `${court(id)} : le pilote décide à nouveau contre ${court(adversaire)}`)}>
                Pilote
              </button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
