/**
 * Lot 5 du mode autonome (D-358) — bulletin de mi-saison : classement, progrès de la voiture depuis le début de saison comparé à la
 * grille, points et meilleur résultat de chaque pilote. Lecture seule (indices et résultats déjà calculés). Lu par : la carte de l'accueil.
 */
import { BULLETIN_MI_SAISON } from '../../balance/course';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type GrandPrix, type Saison } from '../../model/types';
import { indiceMoyen } from './performance';

export interface BulletinMiSaison {
  annee: number;
  manches: number;
  total: number;
  rang: number;
  points: number;
  /** Rang de la voiture (indice moyen) au début de la saison et maintenant. */
  voiture: { debut: number; maintenant: number };
  /** Progrès de notre indice depuis le début de saison, et progrès moyen de la grille (points d'indice). */
  progres: number;
  progresGrille: number;
  /** Rang de notre progrès parmi les écuries (1 = celle qui a le plus progressé). */
  rangProgres: number;
  pilotes: { pilote: string; points: number; meilleur: number | null }[];
}

export function bulletinMiSaison(monde: Monde, idEcurie: string): BulletinMiSaison | null {
  const annee = monde.date.annee;
  const s = table(monde, TABLES.saisons)[`ssn_${annee}`] as unknown as Saison | undefined;
  if (!s) return null;
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === annee).sort((a, b) => a.manche - b.manche);
  const faits = gps.filter((g) => g.termine);
  const mi = Math.ceil(gps.length / 2);
  const pivot = gps[mi - 1];
  if (!pivot?.termine || faits.length > mi + 1 || monde.date.semaine - pivot.semaine > BULLETIN_MI_SAISON.semainesAffichage) return null;
  const ecuries = Object.keys(s.indiceDebut).map((id) => table(monde, TABLES.ecuries)[id] as unknown as Ecurie | undefined).filter((e): e is Ecurie => !!e && e.statut === 'active');
  if (!ecuries.some((e) => e.id === idEcurie)) return null;
  const maintenant = new Map(ecuries.map((e) => [e.id, indiceMoyen(monde, e)]));
  const rangDans = (val: (id: string) => number) => 1 + ecuries.filter((e) => e.id !== idEcurie && val(e.id) > val(idEcurie) + 1e-9).length;
  const prog = (id: string) => (maintenant.get(id) ?? 0) - (s.indiceDebut[id] ?? 0);
  const cl = [...s.constructeurs].sort((a, b) => b.points - a.points);
  const ligne = cl.find((c) => c.ecurie === idEcurie);
  const nos = faits.flatMap((g) => g.resultats.filter((r) => r.ecurie === idEcurie));
  const ids = [...new Set(nos.map((r) => r.pilote))];
  return {
    annee, manches: faits.length, total: gps.length,
    rang: cl.findIndex((c) => c.ecurie === idEcurie) + 1, points: ligne?.points ?? 0,
    voiture: { debut: rangDans((id) => s.indiceDebut[id] ?? 0), maintenant: rangDans((id) => maintenant.get(id) ?? 0) },
    progres: prog(idEcurie), progresGrille: ecuries.reduce((a, e) => a + prog(e.id), 0) / ecuries.length, rangProgres: rangDans(prog),
    pilotes: ids.map((p) => { const rs = nos.filter((r) => r.pilote === p); const pos = rs.map((r) => r.position).filter((x): x is number => x !== null); return { pilote: p, points: rs.reduce((a, r) => a + r.points, 0), meilleur: pos.length ? Math.min(...pos) : null }; }).sort((a, b) => b.points - a.points),
  };
}
