/**
 * Phase 13e (fiche docs/systemes/phase-13e-course-en-direct.md) — ordres du joueur pendant la course regardée en direct. Ils sont gardés
 * dans le Grand Prix et rejoués par la course elle-même : l'aperçu tour par tour et le résultat final sont le même calcul.
 */
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Circuit, type Ecurie, type GrandPrix, type ModeCourse, type OrdreCourse, type Personne } from '../../model/types';
import { toursCourse } from './course-tours';

const COMPOSES_ORDRE = ['tendre', 'moyen', 'dur', 'pluie', 'intermediaire'];
const NIVEAUX = ['agressive', 'neutre', 'conservatrice'];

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
  for (const [k, v] of Object.entries(consignes)) if (!['conduite', 'pneus', 'batterie', 'carburant'].includes(k) || !NIVEAUX.includes(String(v))) return 'Consigne inconnue.';
  if (prm['arret'] === undefined && prm['prolonger'] === undefined && prm['garderPneus'] === undefined && !Object.keys(consignes).length) return 'Ordre vide.';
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
    const consignes = c.parametres['consignes'] as OrdreCourse['consignes'] | undefined;
    if (consignes && Object.keys(consignes).length) o.consignes = consignes;
    (gp.direct ??= { ordres: [] }).ordres.push(o);
    ajouterEvenement(monde, {
      type: 'course.ordre', acteurs: [{ id: String(c.parametres['ecurie']), role: 'ecurie' }, { id: o.pilote, role: 'pilote' }, { id: c.auteur, role: 'decideur' }],
      importance: 1, visibilite: 'prive', contexte: { grandPrix: gp.id, tour: o.tour, ...(o.arret ? { arret: o.arret } : {}), ...(o.prolonger ? { prolonger: o.prolonger } : {}), ...(o.consignes ?? {}) },
    });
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
