/**
 * Phase 13d (fiche docs/systemes/phase-13d-decisions-en-course.md) — le stratège de chaque écurie (son directeur sportif) : style de
 * décision en course (choisi par le joueur avec la commande `course.style`, sinon selon la personnalité) et qualité (compétence
 * stratégie). Les décisions elles-mêmes sont prises tour par tour dans course-piste.ts, avec la même règle pour toutes les écuries.
 */
import { EVALUATION, MURET, MURET_DYNAMIQUE, STRATEGE, STYLES_STRATEGIE } from '../../balance/course';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { parametre, table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type GrandPrix, type Personne, type Saison, type StyleStrategie } from '../../model/types';

export function directeurSportif(monde: Monde, idEcurie: string): Personne | undefined {
  return (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'directeur_sportif');
}

export interface Stratege { style: StyleStrategie; lecture: number; facteurEstimation: number; delaiMeteo: number; /** D-203 : erreur d'estimation d'une décision (écart type, places). */ bruit: number;
  /** D-260 : chance par tour de remettre à jour les consignes de lutte ; chance de voir l'arrêt sous neutralisation. */ reaction: number; lectureNeutralisation: number }

/**
 * D-262 : enjeux d'une écurie au classement constructeurs de la saison en cours : à gagner (G), à perdre (P), sans point, part de la
 * saison écoulée et rang (voir MURET_DYNAMIQUE). Null hors saison.
 */
export function enjeuxClassement(monde: Monde, idEcurie: string): { gagner: number; perdre: number; sansPoints: boolean; avancee: number; rang: number } | null {
  const s = table(monde, TABLES.saisons)[`ssn_${monde.date.annee}`] as unknown as Saison | undefined;
  if (!s?.constructeurs?.length || !s.calendrier?.length) return null;
  const gps = table(monde, TABLES.grandsPrix);
  const faites = s.calendrier.filter((id) => (gps[id] as unknown as GrandPrix | undefined)?.termine).length;
  const restantes = Math.max(1, s.calendrier.length - faites);
  const cl = [...s.constructeurs].sort((a, b) => b.points - a.points);
  const i = cl.findIndex((x) => x.ecurie === idEcurie);
  if (i < 0) return null;
  const pts = cl[i]!.points, capacite = restantes * MURET_DYNAMIQUE.ecartParCourse;
  const borne = (x: number) => Math.max(0, Math.min(1, x));
  return {
    gagner: i > 0 ? borne(1 - (cl[i - 1]!.points - pts) / capacite) : 0,
    perdre: i < cl.length - 1 ? borne(1 - (pts - cl[i + 1]!.points) / capacite) : 0,
    sansPoints: pts <= 0, avancee: faites / s.calendrier.length, rang: i + 1,
  };
}

/** D-262 : style du muret de l'IA selon les enjeux du classement (et un léger penchant du directeur sportif) ; null = pas de saison. */
export function styleDynamique(monde: Monde, e: Ecurie, traitRisque: number): { style: StyleStrategie; pression: number } | null {
  const x = enjeuxClassement(monde, e.id);
  if (!x) return null;
  const M = MURET_DYNAMIQUE;
  const r = M.poidsGagner * x.gagner - M.poidsPerdre * x.perdre + (x.sansPoints ? M.sansPoints : 0) + M.traitParPoint * (traitRisque - STRATEGE.defaut);
  const style: StyleStrategie = r >= M.seuilAgressif ? 'agressif' : r >= M.seuilOffensif ? 'offensif' : r <= M.seuilPrudent ? 'prudent' : 'equilibre';
  return { style, pression: x.rang <= M.rangsTitre ? M.pression * Math.max(x.gagner, x.perdre) * x.avancee : 0 };
}

/** Style et qualité du stratège d'une écurie. */
export function stratege(monde: Monde, e: Ecurie): Stratege {
  const ds = directeurSportif(monde, e.id);
  const S = STRATEGE, comp = ds?.competences['strategie'] ?? S.defaut, risque = ds?.traits['risque'] ?? S.defaut;
  // D-262 : l'IA adapte son style au classement (paramètre `muret.dynamique`) ; le style choisi par le joueur reste le sien.
  const dyn = !e.styleStrategie && parametre(monde, 'muret.dynamique', 1) > 0 ? styleDynamique(monde, e, risque) : null;
  const style: StyleStrategie = e.styleStrategie ?? dyn?.style ?? (risque >= S.agressifRisque ? 'agressif' : risque >= S.offensifRisque ? 'offensif' : risque <= S.prudentRisque ? 'prudent' : 'equilibre');
  const kp = 1 - (dyn?.pression ?? 0);
  const d = comp - S.reference;
  return {
    style,
    lecture: Math.min(S.lectureMax, Math.max(S.lectureMin, S.lectureBase + S.lectureParPoint * d)),
    facteurEstimation: Math.min(S.estimationMax, Math.max(S.estimationMin, 1 - S.estimationParPoint * d)),
    delaiMeteo: STYLES_STRATEGIE[style].meteoDelai - S.meteoParPoint * d,
    bruit: Math.min(EVALUATION.bruitMax, Math.max(EVALUATION.bruitMin, EVALUATION.bruitBase * (1 - EVALUATION.bruitParPoint * d))),
    reaction: kp * Math.min(MURET.reactionMax, Math.max(MURET.reactionMin, MURET.reactionBase + MURET.reactionParPoint * d)),
    lectureNeutralisation: kp * Math.min(MURET.neutralisationMax, Math.max(MURET.neutralisationMin, MURET.neutralisationBase + MURET.neutralisationParPoint * d)),
  };
}

/** Phase 13d : style de stratégie en course de l'écurie (joueur ; l'IA suit la personnalité de son directeur sportif). */
export const commandeStyleStrategie: DefinitionCommande = {
  type: 'course.style',
  valider(monde, c) {
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'] ?? '')] as unknown as Ecurie | undefined;
    if (!e || e.statut !== 'active') return 'Écurie inconnue.';
    const a = table(monde, TABLES.personnes)[c.auteur] as unknown as Personne | undefined;
    if (!a || a.statut !== 'actif' || a.ecurie !== e.id || !['team_principal', 'directeur_sportif'].includes(a.poste ?? '')) return 'Seuls le team principal et le directeur sportif fixent le style de stratégie.';
    if (!['prudent', 'equilibre', 'offensif', 'agressif'].includes(String(c.parametres['style']))) return 'Style : prudent, normal, opportuniste ou agressif.';
    return null;
  },
  appliquer({ monde }, c) {
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'])] as unknown as Ecurie;
    const avant = e.styleStrategie ?? null;
    e.styleStrategie = c.parametres['style'] as StyleStrategie;
    ajouterEvenement(monde, { type: 'course.style', acteurs: [{ id: e.id, role: 'ecurie' }, { id: c.auteur, role: 'decideur' }], importance: 1, visibilite: 'prive', contexte: { avant, apres: e.styleStrategie } });
  },
};
