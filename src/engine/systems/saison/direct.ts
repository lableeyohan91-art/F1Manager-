/**
 * Phase 13e (fiche docs/systemes/phase-13e-course-en-direct.md) — ordres du joueur pendant la course regardée en direct. Ils sont gardés
 * dans le Grand Prix et rejoués par la course elle-même : l'aperçu tour par tour et le résultat final sont le même calcul.
 */
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { table, type Monde } from '../../core/monde';
import { QUALIF_CHRONO } from '../../balance/course';
import { TABLES, type Circuit, type ConsigneEquipe, type Ecurie, type OrdreQualif, type SortieQualifPrevue, type GrandPrix, type ModeCourse, type OrdreCourse, type Personne } from '../../model/types';
import { motifConsigne, motifStrategie, toursCourse } from './course-tours';

const COMPOSES_ORDRE = ['tendre', 'moyen', 'dur', 'pluie', 'intermediaire'];

export function motifRefusOrdre(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const gp = table(monde, TABLES.grandsPrix)[String(prm['grandPrix'] ?? '')] as unknown as GrandPrix | undefined;
  if (!gp || gp.termine) return 'Grand Prix inconnu ou déjà couru.';
  const e = table(monde, TABLES.ecuries)[String(prm['ecurie'] ?? '')] as unknown as Ecurie | undefined;
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  const a = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  if (!a || a.statut !== 'actif' || a.ecurie !== e.id || !['team_principal', 'directeur_sportif'].includes(a.poste ?? '')) return 'Seuls le team principal et le directeur sportif donnent des ordres en course.';
  const p = table(monde, TABLES.personnes)[String(prm['pilote'] ?? '')] as unknown as Personne | undefined;
  if (!p || p.ecurie !== e.id || p.poste !== 'pilote_titulaire') return 'Pilote titulaire inconnu dans cette écurie.';
  const tours = toursCourse(table(monde, TABLES.circuits)[gp.circuit] as unknown as Circuit);
  const tour = Number(prm['tour']);
  if (!Number.isInteger(tour) || tour < 1 || tour > tours) return `Tour entre 1 et ${tours}.`;
  if (prm['arret'] !== undefined && !COMPOSES_ORDRE.includes(String(prm['arret']))) return 'Pneus : tendre, moyen, dur, intermédiaire ou pluie.';
  if (prm['prolonger'] !== undefined && (!Number.isInteger(Number(prm['prolonger'])) || Number(prm['prolonger']) < 1 || Number(prm['prolonger']) > 20)) return 'Rester dehors : de 1 à 20 tours.';
  const consignes = (prm['consignes'] ?? {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(consignes)) { const m = motifConsigne(k, v); if (m) return m; }
  // D-280 : choix du panneau de duel pour ce tour ; D-323 : gardé pour la suite du duel contre `adversaire` (un seul rôle ; « auto » le lève).
  const dt = prm['duelTour'] as { plan?: unknown; reponse?: unknown; garder?: unknown; adversaire?: unknown } | undefined;
  if (dt !== undefined) {
    if (!dt || (dt.plan === undefined && dt.reponse === undefined)) return 'Duel : un plan ou une réponse.';
    const garder = dt.garder === true;
    if (dt.garder !== undefined && typeof dt.garder !== 'boolean') return 'Duel : garder ou non.';
    if (garder && (dt.plan !== undefined) === (dt.reponse !== undefined)) return 'Choix gardé : un plan ou une réponse, pas les deux.';
    if (garder && (typeof dt.adversaire !== 'string' || !dt.adversaire)) return 'Choix gardé : adversaire du duel manquant.';
    if (dt.plan !== undefined && ((dt.plan === 'auto' && !garder) || motifConsigne('planDuel', dt.plan))) return 'Plan de duel : freinage, croisement, pression ou tout donner.';
    if (dt.reponse !== undefined && ((dt.reponse === 'auto' && !garder) || motifConsigne('reponseDuel', dt.reponse))) return 'Réponse en duel : couvrir, sortie, rythme ou batterie.';
  }
  // D-234 : nouvelle fin de course (plan restant) : tours sur les pneus actuels, puis relais ; somme = tours restants à partir de ce tour.
  const pr = prm['planRestant'] as { arretDans?: unknown; composes?: unknown; relais?: unknown } | undefined;
  if (pr !== undefined) {
    if (!pr || !Array.isArray(pr.composes) || !Array.isArray(pr.relais) || pr.composes.length !== pr.relais.length) return 'Plan incomplet.';
    if (pr.composes.length > 3) return 'Au plus 3 arrêts de plus.';
    const n = Number(pr.arretDans), rel = pr.relais.map(Number);
    if (!Number.isInteger(n) || n < 0 || rel.some((x) => !Number.isInteger(x) || x < 1)) return 'Longueurs de relais : nombres entiers de tours.';
    if (pr.composes.some((x) => !COMPOSES_ORDRE.includes(String(x)))) return 'Pneus : tendre, moyen, dur, intermédiaire ou pluie.';
    if (pr.composes.length && n < 1) return 'Au moins un tour avant le prochain arrêt.';
    const reste = tours - tour + 1;
    if ((pr.composes.length ? n : 0) + rel.reduce((a, b) => a + b, 0) !== (pr.composes.length ? reste : 0)) return `Le plan doit couvrir les ${reste} tours restants.`;
  }
  if (prm['arret'] === undefined && prm['prolonger'] === undefined && prm['garderPneus'] === undefined && prm['rester'] === undefined && prm['aileron'] === undefined && pr === undefined && dt === undefined && !Object.keys(consignes).length) return 'Ordre vide.';
  return null;
}

/** Phase 13e : ordre en direct (arrêt au stand ou consignes), appliqué au début du tour indiqué. */
export const commandeOrdreCourse: DefinitionCommande = {
  type: 'course.ordre',
  valider: (monde, c) => motifRefusOrdre(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const o: OrdreCourse = { tour: Number(c.parametres['tour']), pilote: String(c.parametres['pilote']) };
    if (c.parametres['arret'] !== undefined) o.arret = c.parametres['arret'] as OrdreCourse['arret'];
    if (c.parametres['prolonger'] !== undefined) o.prolonger = Number(c.parametres['prolonger']);
    if (c.parametres['garderPneus']) o.garderPneus = true;
    if (c.parametres['rester']) o.rester = true;
    if (c.parametres['aileron']) o.aileron = true;
    const consignes = c.parametres['consignes'] as OrdreCourse['consignes'] | undefined;
    if (consignes && Object.keys(consignes).length) o.consignes = consignes;
    const dt = c.parametres['duelTour'] as OrdreCourse['duelTour'] | undefined;
    if (dt) o.duelTour = { ...(dt.plan ? { plan: dt.plan } : {}), ...(dt.reponse ? { reponse: dt.reponse } : {}), ...(dt.garder ? { garder: true, adversaire: String(dt.adversaire) } : {}) };
    const pr = c.parametres['planRestant'] as OrdreCourse['planRestant'] | undefined;
    if (pr) o.planRestant = { arretDans: Number(pr.arretDans), composes: pr.composes.map(String), relais: pr.relais.map(Number) };
    (gp.direct ??= { ordres: [] }).ordres.push(o);
    ajouterEvenement(monde, {
      type: 'course.ordre', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: o.pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }],
      importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, tour: o.tour, ...(o.arret ? { arret: o.arret } : {}), ...(o.prolonger ? { prolonger: o.prolonger } : {}), ...(o.consignes ?? {}), ...(o.duelTour ? { duelPlan: o.duelTour.plan ?? '', duelReponse: o.duelTour.reponse ?? '' } : {}) },
    });
  },
};

/** D-208 : la course a-t-elle commencé (un ordre au-delà du premier tour) ? Les choix d'avant-course sont alors figés. */
const courseCommencee = (gp: GrandPrix) => (gp.direct?.ordres ?? []).some((o) => o.tour > 1);

/** Commun aux commandes de la direction de course : Grand Prix à venir, écurie active, auteur habilité. */
function motifDirection(monde: Monde, auteur: string, prm: Record<string, unknown>): { motif: string } | { gp: GrandPrix; e: Ecurie } {
  const gp = table(monde, TABLES.grandsPrix)[String(prm['grandPrix'] ?? '')] as unknown as GrandPrix | undefined;
  if (!gp || gp.termine) return { motif: 'Grand Prix inconnu ou déjà couru.' };
  const e = table(monde, TABLES.ecuries)[String(prm['ecurie'] ?? '')] as unknown as Ecurie | undefined;
  if (!e || e.statut !== 'active') return { motif: 'Écurie inconnue.' };
  const a = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  if (!a || a.statut !== 'actif' || a.ecurie !== e.id || !['team_principal', 'directeur_sportif'].includes(a.poste ?? '')) return { motif: 'Seuls le team principal et le directeur sportif dirigent la course.' };
  return { gp, e };
}
const titulaire = (monde: Monde, e: Ecurie, id: unknown) => { const p = table(monde, TABLES.personnes)[String(id ?? '')] as unknown as Personne | undefined; return !!p && p.ecurie === e.id && p.poste === 'pilote_titulaire'; };

/**
 * D-234 — plans de stratégie préparés avant la course (A à D) pour un pilote : chacun validé comme une stratégie de départ. Le plan actif
 * reste celui de `course.strategie` ; en course, un plan sert de modèle à une nouvelle fin de course (`course.ordre`, `planRestant`).
 */
export const PLANS_MAX = 4;
export const commandePlansCourse: DefinitionCommande = {
  type: 'course.plans',
  valider(monde, c) {
    const r = motifDirection(monde, c.auteur, c.parametres);
    if ('motif' in r) return r.motif;
    if (!titulaire(monde, r.e, c.parametres['pilote'])) return 'Pilote titulaire inconnu dans cette écurie.';
    const plans = c.parametres['plans'];
    if (!Array.isArray(plans) || plans.length > PLANS_MAX) return `De 0 à ${PLANS_MAX} plans.`;
    const tours = toursCourse(table(monde, TABLES.circuits)[r.gp.circuit] as unknown as Circuit);
    for (const x of plans as { nom?: unknown; composes?: unknown; relais?: unknown }[]) {
      if (!x || typeof x.nom !== 'string' || !Array.isArray(x.composes) || !Array.isArray(x.relais)) return 'Plan incomplet.';
      const m = motifStrategie(tours, x.composes.map(String), x.relais.map(Number), r.gp.pluie);
      if (m) return `Plan ${x.nom} : ${m}`;
    }
    return null;
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const pilote = String(c.parametres['pilote']);
    gp.direct ??= { ordres: [] };
    const plans = { ...(gp.direct.plans ?? {}) };
    const liste = (c.parametres['plans'] as { nom: string; composes: unknown[]; relais: unknown[] }[]).map((x) => ({ nom: x.nom.slice(0, 12), composes: x.composes.map(String), relais: x.relais.map(Number) }));
    if (liste.length) plans[pilote] = liste; else delete plans[pilote];
    if (Object.keys(plans).length) gp.direct.plans = plans; else delete gp.direct.plans;
    ajouterEvenement(monde, { type: 'course.plans', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, plans: liste.length } });
  },
};

/**
 * D-208 — stratégie d'avant-course d'un pilote (composés et longueur de chaque relais), jusqu'au départ. Même validation que la stratégie
 * de l'équipe (`motifStrategie`). Sans choix : la stratégie calculée par l'équipe.
 */
export const commandeStrategieCourse: DefinitionCommande = {
  type: 'course.strategie',
  valider(monde, c) {
    const r = motifDirection(monde, c.auteur, c.parametres);
    if ('motif' in r) return r.motif;
    if (!titulaire(monde, r.e, c.parametres['pilote'])) return 'Pilote titulaire inconnu dans cette écurie.';
    if (courseCommencee(r.gp)) return 'La course a commencé : la stratégie de départ ne change plus (ordres d’arrêt en course).';
    if (c.parametres['composes'] === null) return null; // retour à la stratégie de l'équipe
    const composes = c.parametres['composes'], relais = c.parametres['relais'];
    if (!Array.isArray(composes) || !Array.isArray(relais)) return 'Stratégie incomplète.';
    const tours = toursCourse(table(monde, TABLES.circuits)[r.gp.circuit] as unknown as Circuit);
    return motifStrategie(tours, composes.map(String), relais.map(Number), r.gp.pluie);
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const pilote = String(c.parametres['pilote']);
    gp.direct ??= { ordres: [] };
    const s = { ...(gp.direct.strategies ?? {}) };
    if (c.parametres['composes'] === null) delete s[pilote];
    else s[pilote] = { composes: (c.parametres['composes'] as unknown[]).map(String), relais: (c.parametres['relais'] as unknown[]).map(Number) };
    if (Object.keys(s).length) gp.direct.strategies = s; else delete gp.direct.strategies;
    ajouterEvenement(monde, { type: 'course.strategie', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive',
      contexte: { grandPrix: gp.id, strategie: s[pilote] ? s[pilote]!.composes.map((x, i) => `${x}:${s[pilote]!.relais[i]}`).join(' ') : 'equipe' } });
  },
};

/**
 * D-209 — plan de qualification d'un pilote pour une séance : sorties (départ du garage en s depuis le début de la séance, 1 ou 2 tours
 * lancés), au plus `sortiesMax`. `sorties` = null : plan du stratège ; [] : aucune sortie prévue, seulement les ordres en direct (D-333). Même règle pour l'IA (son plan passe par la même validation).
 */
export function motifPlanQualif(seance: unknown, sorties: unknown): string | null {
  const s = Number(seance);
  if (![1, 2, 3].includes(s)) return 'Séance : 1, 2 ou 3.';
  if (sorties === null) return null;
  // Porteur, 15/12 (D-333) : plan vide = le pilote reste au garage et n'attend que les ordres en direct (qualifications jouées).
  if (!Array.isArray(sorties) || sorties.length > QUALIF_CHRONO.sortiesMax) return `De 0 à ${QUALIF_CHRONO.sortiesMax} sorties.`;
  const duree = QUALIF_CHRONO.dureesMin[s - 1]! * 60;
  for (const x of sorties as { departS?: unknown; tours?: unknown; compose?: unknown; train?: unknown }[]) {
    if (typeof x?.departS !== 'number' || !Number.isFinite(x.departS) || x.departS < 0 || x.departS >= duree) return `Départ entre 0 et ${duree} s.`;
    if (x.tours !== 1 && x.tours !== 2) return 'Un ou deux tours lancés par sortie.';
    const m = motifPneusQualif(x);
    if (m) return m;
  }
  return null;
}

/** D-213 : pneus d'une sortie de qualification (facultatifs : sans choix, le stratège décide). */
export function motifPneusQualif(x: { compose?: unknown; train?: unknown }): string | null {
  if (x.compose !== undefined && !['tendre', 'moyen', 'dur', 'intermediaire', 'pluie'].includes(String(x.compose))) return 'Pneus : tendres, moyens, durs, intermédiaires ou pluie.';
  if (x.train !== undefined && !['neuf', 'use'].includes(String(x.train))) return 'Train : neuf ou déjà utilisé.';
  return null;
}

/** D-209 — plan de qualification (avant ou pendant les qualifications ; une séance commencée garde les sorties déjà faites). */
export const commandePlanQualif: DefinitionCommande = {
  type: 'qualif.plan',
  valider(monde, c) {
    const r = motifDirection(monde, c.auteur, c.parametres);
    if ('motif' in r) return r.motif;
    if (!titulaire(monde, r.e, c.parametres['pilote'])) return 'Pilote titulaire inconnu dans cette écurie.';
    if ((r.gp.direct?.ordres ?? []).length) return 'La course a commencé : les qualifications sont finies.';
    return motifPlanQualif(c.parametres['seance'], c.parametres['sorties'] ?? null);
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const pilote = String(c.parametres['pilote']), s = Number(c.parametres['seance']) - 1;
    gp.direct ??= { ordres: [] };
    const q = (gp.direct.qualif ??= {});
    const plans = { ...(q.plans ?? {}) };
    const p = [...(plans[pilote] ?? [null, null, null])];
    p[s] = c.parametres['sorties'] === null || c.parametres['sorties'] === undefined ? null : (c.parametres['sorties'] as SortieQualifPrevue[]).map((x) => ({ departS: Math.round(x.departS), tours: x.tours, ...(x.compose ? { compose: x.compose } : {}), ...(x.train ? { train: x.train } : {}) }));
    plans[pilote] = p; q.plans = plans;
    ajouterEvenement(monde, { type: 'qualif.plan', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, seance: s + 1, sorties: p[s] ? p[s]!.length : 'stratege' } });
  },
};

/** D-209 — ordre en direct pendant une séance : envoyer un pilote en piste maintenant, ou le rappeler au garage. */
export const commandeOrdreQualif: DefinitionCommande = {
  type: 'qualif.ordre',
  valider(monde, c) {
    const r = motifDirection(monde, c.auteur, c.parametres);
    if ('motif' in r) return r.motif;
    if (!titulaire(monde, r.e, c.parametres['pilote'])) return 'Pilote titulaire inconnu dans cette écurie.';
    if ((r.gp.direct?.ordres ?? []).length) return 'La course a commencé : les qualifications sont finies.';
    const s = Number(c.parametres['seance']), t = Number(c.parametres['tempsS']);
    if (![1, 2, 3].includes(s)) return 'Séance : 1, 2 ou 3.';
    if (!Number.isFinite(t) || t < 0 || t >= QUALIF_CHRONO.dureesMin[s - 1]! * 60) return 'Instant hors de la séance.';
    if (!['envoyer', 'rappeler'].includes(String(c.parametres['action']))) return 'Action : envoyer ou rappeler.';
    const mp = motifPneusQualif(c.parametres);
    if (mp) return mp;
    return null;
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    gp.direct ??= { ordres: [] };
    const q = (gp.direct.qualif ??= {});
    const o: OrdreQualif = { seance: Number(c.parametres['seance']) as 1 | 2 | 3, tempsS: Math.round(Number(c.parametres['tempsS'])), pilote: String(c.parametres['pilote']), action: c.parametres['action'] as 'envoyer' | 'rappeler', ...(c.parametres['tours'] === 2 ? { tours: 2 as const } : {}),
      ...(c.parametres['compose'] !== undefined ? { compose: c.parametres['compose'] as OrdreQualif['compose'] } : {}), ...(c.parametres['train'] !== undefined ? { train: c.parametres['train'] as OrdreQualif['train'] } : {}) };
    q.ordres = [...(q.ordres ?? []), o];
    ajouterEvenement(monde, { type: 'qualif.ordre', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: o.pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, seance: o.seance, tempsS: o.tempsS, action: o.action } });
  },
};

/** D-208 — validation d'une consigne d'équipe (même règle pour le joueur et pour l'IA). */
export function motifConsigneEquipe(monde: Monde, e: Ecurie, priorite: unknown, tour: number, tours: number): string | null {
  if (priorite !== null && !titulaire(monde, e, priorite)) return 'Le pilote prioritaire doit être un titulaire de l’écurie (ou aucun : même statut).';
  if (!Number.isInteger(tour) || tour < 1 || tour > tours) return `Tour entre 1 et ${tours}.`;
  return null;
}

/** D-208 — consigne d'équipe « prioriser un pilote » (ou même statut), à partir d'un tour (avant le départ : tour 1). */
export const commandeConsigneEquipe: DefinitionCommande = {
  type: 'course.consigneEquipe',
  valider(monde, c) {
    const r = motifDirection(monde, c.auteur, c.parametres);
    if ('motif' in r) return r.motif;
    const tours = toursCourse(table(monde, TABLES.circuits)[r.gp.circuit] as unknown as Circuit);
    return motifConsigneEquipe(monde, r.e, c.parametres['priorite'] ?? null, Number(c.parametres['tour'] ?? 1), tours);
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const ce: ConsigneEquipe = { tour: Number(c.parametres['tour'] ?? 1), ecurie: String(c.parametres['ecurie']), priorite: c.parametres['priorite'] === null || c.parametres['priorite'] === undefined ? null : String(c.parametres['priorite']) };
    gp.direct ??= { ordres: [] };
    // Une seule consigne par tour et par écurie : la dernière donnée l'emporte.
    gp.direct.consignesEquipe = [...(gp.direct.consignesEquipe ?? []).filter((x) => !(x.ecurie === ce.ecurie && x.tour === ce.tour)), ce].sort((a, b) => a.tour - b.tour);
    ajouterEvenement(monde, { type: 'course.consigneEquipe', acteurs: [{ id: ce.ecurie, role: 'ecurie' }, ...(ce.priorite ? [{ id: ce.priorite, role: 'pilote' }] : []), { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive',
      contexte: { grandPrix: gp.id, tour: ce.tour, priorite: ce.priorite ?? 'meme_statut' } });
  },
};

/**
 * D-203 : le joueur commence à regarder la course, dans un mode : automatique (le stratège gère ses voitures comme celles de l'IA),
 * assisté (le stratège ne décide plus seul : il propose) ou manuel (rien d'automatique). Appelée avant le premier aperçu : la vraie
 * course rejouera le même mode.
 */
export const commandeRegarderCourse: DefinitionCommande = {
  type: 'course.regarder',
  valider(monde, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'] ?? '')] as unknown as GrandPrix | undefined;
    if (!gp || gp.termine) return 'Grand Prix inconnu ou déjà couru.';
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'] ?? '')] as unknown as Ecurie | undefined;
    if (!e || e.statut !== 'active') return 'Écurie inconnue.';
    const a = table(monde, TABLES.personnes)[c.auteur] as unknown as Personne | undefined;
    if (!a || a.statut !== 'actif' || a.ecurie !== e.id || !['team_principal', 'directeur_sportif'].includes(a.poste ?? '')) return 'Seuls le team principal et le directeur sportif dirigent la course.';
    if (!['automatique', 'assiste', 'manuel'].includes(String(c.parametres['mode']))) return 'Mode : automatique, assisté ou manuel.';
    if ((gp.direct?.ordres.length ?? 0) > 0) return 'La course a déjà commencé : le mode ne change plus.';
    return null;
  },
  appliquer({ monde }, c) {
    const gp = table(monde, TABLES.grandsPrix)[String(c.parametres['grandPrix'])] as unknown as GrandPrix;
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'])] as unknown as Ecurie;
    const mode = c.parametres['mode'] as ModeCourse;
    e.modeCourse = mode;
    gp.direct ??= { ordres: [] };
    const sans = (l?: string[]) => (l ?? []).filter((x) => x !== e.id);
    const man = sans(gp.direct.pilotees), ass = sans(gp.direct.assistees);
    if (mode === 'manuel') man.push(e.id);
    if (mode === 'assiste') ass.push(e.id);
    if (man.length) gp.direct.pilotees = man; else delete gp.direct.pilotees;
    if (ass.length) gp.direct.assistees = ass; else delete gp.direct.assistees;
    ajouterEvenement(monde, { type: 'course.regarder', acteurs: [{ id: e.id, role: 'ecurie' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, mode } });
  },
};

/**
 * D-203, lot 9 — bilan vrai d'un ordre : la même course (mêmes tirages) rejouée sans cet ordre, jusqu'au même tour. Seulement APRÈS
 * coup (le joueur apprend de sa décision) : ce n'est jamais un conseil. Le monde n'est pas modifié (l'ordre est remis en place).
 */
export interface BilanOrdre { pilote: string; tourOrdre: number; tour: number; place: number | null; placeSans: number | null; tempsGagneS: number }
export function bilanOrdre(monde: Monde, idGp: string, index: number, tour: number, apercu: (m: Monde, gp: string, t: number) => { etat: { ordre: string[]; voitures: Record<string, { temps: number; enCourse: boolean }> } } | null): BilanOrdre | null {
  const gp = table(monde, TABLES.grandsPrix)[idGp] as unknown as GrandPrix | undefined;
  const o = gp?.direct?.ordres[index];
  if (!gp || !o) return null;
  const avec = apercu(monde, idGp, tour);
  const tous = gp.direct!.ordres;
  gp.direct!.ordres = tous.filter((_, i) => i !== index);
  const sans = apercu(monde, idGp, tour);
  gp.direct!.ordres = tous;
  if (!avec || !sans) return null;
  const place = (a: typeof avec) => { const f = a.etat.ordre.filter((x) => a.etat.voitures[x]!.enCourse); const p = f.indexOf(o.pilote); return p >= 0 ? p + 1 : null; };
  const ecart = (a: typeof avec) => a.etat.voitures[o.pilote]!.temps - a.etat.voitures[a.etat.ordre[0]!]!.temps;
  return { pilote: o.pilote, tourOrdre: o.tour, tour, place: place(avec), placeSans: place(sans), tempsGagneS: Math.round((ecart(sans) - ecart(avec)) * 10) / 10 };
}
