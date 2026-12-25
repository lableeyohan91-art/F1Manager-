/**
 * D-314 — plan du président : trois paliers au championnat constructeurs (3, 6 et 9 saisons), fixés à l'arrivée de chaque team
 * principal, pour toutes les écuries (mêmes règles pour le joueur et l'IA). Fiche : docs/systemes/fiche-objectifs-president.md.
 * Lu par : l'apport du propriétaire (`bonusApport`, economie/index.ts), l'écran Direction et le tutoriel (interface).
 */
import { deNom } from '../../core/textes';
import { OBJECTIF_PROPRIETAIRE, PLAN_PRESIDENT } from '../../balance/finances';
import { ajouterEvenement } from '../../core/evenements';
import { parametre, table, type Monde } from '../../core/monde';
import type { Systeme } from '../../core/moteur';
import { TABLES, type Ecurie, type Finances, type Saison } from '../../model/types';
import { teamPrincipal } from '../humain/decision';
import { ecuriesActives } from '../saison/performance';
import { rangAttenduMoyens } from './crises';

type Plan = NonNullable<Finances['planPresident']>;

const financesDe = (monde: Monde, id: string) => (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);

/** Paliers d'un plan qui part du rang attendu `attendu`, sur une grille de `n` écuries. */
export function paliersPlan(attendu: number, n: number): number[] {
  return PLAN_PRESIDENT.paliers.map(({ part }) => Math.min(n, Math.max(1, Math.round(1 + (attendu - 1) * part))));
}

/** Le plan en cours de l'écurie (celui de son team principal actuel), s'il existe. */
export function planPresident(monde: Monde, idEcurie: string): Plan | undefined {
  const plan = financesDe(monde, idEcurie)?.planPresident;
  const tp = teamPrincipal(monde, idEcurie);
  return plan && tp && plan.personne === tp.id ? plan : undefined;
}

/** Fixe un plan si le team principal n'en a pas (arrivée, début de partie) ou si le précédent est fini (porteur, 11/12 : nouveau plan). */
export function assurerPlanPresident(monde: Monde, e: Ecurie): void {
  const fi = financesDe(monde, e.id);
  const tp = teamPrincipal(monde, e.id);
  if (!fi || !tp) return;
  const p = fi.planPresident;
  if (p && p.personne === tp.id && p.paliers.some((x) => !x.resultat)) return;
  const debut = monde.date.semaine <= PLAN_PRESIDENT.semaineLimite ? monde.date.annee : monde.date.annee + 1;
  const attendu = Math.round(rangAttenduMoyens(monde, e.id));
  const places = paliersPlan(attendu, ecuriesActives(monde).length);
  fi.planPresident = { personne: tp.id, debut, attendu, paliers: PLAN_PRESIDENT.paliers.map((x, i) => ({ annee: debut + x.saisons - 1, place: places[i]! })) };
  const t = places.map((x, i) => `${x === 1 ? 'le titre' : `${x}e`} en ${debut + PLAN_PRESIDENT.paliers[i]!.saisons - 1}`).join(', ');
  ajouterEvenement(monde, {
    type: 'president.plan', acteurs: [{ id: e.id, role: 'ecurie' }, { id: tp.id, role: 'cible' }], importance: 2, visibilite: 'prive',
    contexte: { attendu, debut, paliers: places.join(',') },
    texte: `Le président ${deNom(e.nom)} fixe son plan : ${t} au championnat constructeurs.`,
  });
}

/** Bilan de fin de saison : juge le palier de la saison écoulée ; atteint en progressant → apport de la saison qui commence majoré. */
export function jugerPlanPresident(monde: Monde, e: Ecurie, fi: Finances): void {
  const plan = fi.planPresident;
  const annee = monde.date.annee - 1;
  const palier = plan?.paliers.find((x) => x.annee === annee && !x.resultat);
  const s = table(monde, TABLES.saisons)[`ssn_${annee}`] as unknown as Saison | undefined;
  if (!plan || !palier || !s) return;
  const rang = s.constructeurs.findIndex((c) => c.ecurie === e.id) + 1;
  if (rang <= 0) return;
  palier.rang = rang;
  palier.resultat = rang <= palier.place ? 'atteint' : 'manque';
  const bonus = parametre(monde, 'president.bonusPalier', PLAN_PRESIDENT.bonusApport); // réglable pour les mesures (0 = sans effet)
  palier.prime = palier.resultat === 'atteint' && bonus > 0 && palier.place < plan.attendu && plan.attendu >= OBJECTIF_PROPRIETAIRE.placeMinBonus;
  if (palier.prime) {
    const avant = fi.bonusApport?.annee === monde.date.annee ? fi.bonusApport.facteur : 1;
    fi.bonusApport = { annee: monde.date.annee, facteur: avant * (1 + bonus) };
  }
  const n = plan.paliers.indexOf(palier) + 1;
  ajouterEvenement(monde, {
    type: 'president.palier', acteurs: [{ id: e.id, role: 'ecurie' }, { id: plan.personne, role: 'cible' }], importance: 3, visibilite: 'prive',
    contexte: { palier: n, objectif: palier.place, rang, atteint: palier.resultat === 'atteint', prime: !!palier.prime },
    texte: palier.resultat === 'atteint'
      ? `Plan du président, palier ${n} atteint (${rang}e, objectif ${palier.place}e)${palier.prime ? ` : l'apport du propriétaire augmente de ${Math.round(100 * bonus)} % cette saison.` : '.'}`
      : `Plan du président, palier ${n} manqué (${rang}e, objectif ${palier.place}e).`,
  });
}

/** Chaque semaine : un team principal arrivé (ou un plan fini) reçoit son plan. */
export const systemePresident: Systeme = {
  nom: 'economie.president',
  executer({ monde }) {
    for (const e of ecuriesActives(monde)) assurerPlanPresident(monde, e);
  },
};
