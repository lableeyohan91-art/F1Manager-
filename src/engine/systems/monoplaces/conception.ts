/**
 * Phase 12a — conception des pièces (docs/systemes/phase-12-conception-detaillee.md §2, §4.3, §6, §10.2 ; D-170).
 *
 * - Frontière : efficacité maximale atteignable par une écurie sur une pièce, fixée par le règlement (borne absolue), son savoir
 *   (phase 8, rendement décroissant) et l'architecture choisie (pari de concept aux grandes réformes).
 * - Projets : durées et coûts de F1 Manager 2024 (rythme normal, sans événement en 12a), capacité des pôles, exécution incertaine,
 *   fabrication puis installation si le responsable estime la nouvelle version meilleure.
 * - Intersaison et réformes : reconception ABSOLUE (jamais relative à la moyenne de la grille).
 * - IA (et directeur technique en délégation) : mêmes commandes, décisions d'après le temps au tour estimé sur les circuits à venir.
 */

import {
  COMPREHENSION, DOMAINES_SOUFFLERIE, EFFICACITE_REFERENCE, PARI_EVOLUTION, FABRICATION, RECHERCHE_PROJETS, FILE_PROJETS, IA_ERREURS, PAQUETS, EVENEMENTS_CONCEPTION, FAMILLES_ARCHITECTURE, FATIGUE, FRONTIERE, IA_RYTHME, RYTHMES, IA_CONCEPTION, INTERSAISON, PAYSAGE, PIECES, PROJETS, RECONCEPTION, RATTRAPAGE_ERE, SOUFFLERIE, SOUFFLERIE_PILOTEE, ESTIMATION_PROJET, PROGRAMME_COMPREHENSION, NIVEAUX_SOUFFLERIE, MECANIQUE, TYPES_PIECES, type NiveauSoufflerie, type TypePiece,
} from '../../balance/monoplaces';
import { USURE_SUCCES } from '../../balance/marche';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { tirageLocal } from '../../core/moteur';

type Commander = (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown;
import {
  TABLES, type Circuit, type Departement, type DilemmeTechnique, type Ecurie, type Finances, type GrandPrix, type Installation, type PieceVoiture, type Personne, type ProjetConception, type Reglement, type Voiture,
} from '../../model/types';
import { partRecherche, programmes, reglementAnnonce, reglementEnVigueur, savoir, savoirApplicable, savoirExistant } from '../technique/acces';
import { noterConception } from './suivi-developpement';
import { accelerationSoufflerie, allocationSemaine, bonusSoufflerie, efficaciteHeure, poidsSoufflerie, projetsAero, repartirSoufflerie } from './soufflerie';
import { positionPiece } from './qualites';
import { usureActive } from './mecanique';
import { budgetDeveloppementUtile, depenser, enveloppeRestante } from './depenses';
import { chargePole, departementPole, evoluerFatigue, facteurProductivite, fatiguePole, fraicheur, partIngenieurs, probaIncident, rythmeDe, type Pole } from './fatigue';
import { COPIE_PIECES, DIFFUSION_RETARD } from '../../balance/technique';
import { COHESION_DEPARTEMENT, ESSAIS_RENFORCES, FIABILITE_DEPARTEMENT, INGENIEURS, PRODUCTION, PROJETS_PAR_POLE } from '../../balance/capacites';
import { facteurDetection, niveauUtile } from '../economie/capacites';
import { alertesResponsables, creerDilemme, dilemmes, echeancesDilemmes, resoudre, responsable, stresser } from './dilemmes';
import { presenterEvenement, tirerEvenement } from './evenements';
import { rangSemaine } from '../../core/calendrier';
export { depenser, enveloppeRestante } from './depenses';
import { IA_RECHERCHE, SAVOIR } from '../../balance/technique';
import { forceEcurie, usureSucces } from '../humain/decision';
import { ecartTempsPct, effetPiece, invaliderVoitures, parametresVoiture, piecesInstallees, type ParametresVoiture } from './physique';
import { ECART_VOITURE_PAR_POINT } from '../../balance/course';
import { ajouterPiece, installer, versions } from './pieces';

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const r2 = (x: number) => Math.round(x * 100) / 100;
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const ecurieDe = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined;
const financesDe = (m: Monde, id: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);

/* ===================================================================== Savoir, architecture, frontière */

/** Savoir applicable moyen des domaines d'une pièce, sous un règlement. */
export function savoirPiece(monde: Monde, idEcurie: string, type: TypePiece, r: Reglement | undefined): number {
  const d = PIECES[type].domaines;
  // Changement d'ère : sous une grande réforme, pour les pièces qu'elle touche, le savoir de fond ne compte qu'en partie ; c'est la
  // recherche menée SUR ce règlement qui fait la différence (D-128 : obsolescence partielle ; fiche §10.2).
  const reforme = !!r && r.orientation !== 'initial' && pieceTouchee(r, type);
  return d.reduce((a, x) => {
    if (!reforme) return a + savoirApplicable(monde, idEcurie, x, r?.id);
    const s = savoirExistant(monde, idEcurie, x);
    return a + (s?.parReglement[r!.id] ?? 0) + FRONTIERE.partFondamentalReforme * (s?.fondamental ?? 0);
  }, 0) / d.length;
}

/** Paysage caché d'une grande réforme : familles d'architecture et pénalité de chacune (la meilleure : 0). Déterministe (graine). */
export function paysage(monde: Monde, r: Reglement): { familles: string[]; penalites: Record<string, number> } {
  const noms = FAMILLES_ARCHITECTURE[r.orientation];
  if (!noms) return { familles: [], penalites: {} };
  const f = tirageLocal(monde, 'monoplaces.paysage', r.id);
  const n = Math.min(noms.length, f.entier(PAYSAGE.famillesMin, PAYSAGE.famillesMax));
  const familles = noms.slice(0, n);
  const meilleure = f.entier(0, n - 1);
  const penalites: Record<string, number> = {};
  familles.forEach((x, i) => { penalites[x] = i === meilleure ? 0 : r3(PAYSAGE.penaliteMin + f.suivant() * (PAYSAGE.penaliteMax - PAYSAGE.penaliteMin)); });
  return { familles, penalites };
}

/** Une pièce est-elle touchée par l'architecture de ce règlement ? */
export function pieceTouchee(r: Reglement, type: TypePiece): boolean {
  return PIECES[type].domaines.some((d) => (r.intensites[d] ?? 0) >= PAYSAGE.intensiteTouchee);
}

function directeurTechnique(monde: Monde, idEcurie: string): Personne | undefined {
  return (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'directeur_technique');
}

/**
 * Pénalités PERÇUES par une écurie (même information pour le joueur et l'IA) : vérité + bruit propre à l'écurie, qui se resserre avec
 * le savoir propre à ce règlement (recherche orientée vers lui, phase 8) et la vision technique du directeur technique. Le tirage de l'erreur est fixe : seule son ampleur
 * diminue quand on apprend (pas de relance possible).
 */
export function paysagePercu(monde: Monde, idEcurie: string, r: Reglement): Record<string, number> {
  const { familles, penalites } = paysage(monde, r);
  // Seule la recherche menée SUR ce règlement (savoir propre au règlement, phase 8) éclaire le pari : le savoir fondamental, partagé par
  // toutes les grandes écuries, ne dit rien de l'architecture qui conviendra aux nouvelles règles (sinon tout le monde devine juste).
  const touchees = TYPES_PIECES.filter((t) => pieceTouchee(r, t));
  const savoirPrepare = touchees.reduce((a, t) => a + PIECES[t].domaines.reduce((b, d) => b + (savoirExistant(monde, idEcurie, d)?.parReglement[r.id] ?? 0), 0) / PIECES[t].domaines.length, 0) / Math.max(1, touchees.length);
  const vision = directeurTechnique(monde, idEcurie)?.competences['visionTechnique'] ?? 10;
  const sigma = PAYSAGE.bruitBase * Math.exp(-savoirPrepare / PAYSAGE.echelleSavoirIndice) * Math.max(0.2, PAYSAGE.visionBase - vision / 20);
  const res: Record<string, number> = {};
  for (const x of familles) res[x] = r3(Math.max(0, penalites[x]! + sigma * tirageLocal(monde, 'monoplaces.indice', idEcurie, r.id, x).normale(0, 1)));
  return res;
}

/** Pénalité réelle d'architecture d'une écurie pour une pièce sous un règlement (0 sans architecture ou pièce non touchée). */
export function penaliteArchitecture(monde: Monde, e: Ecurie, type: TypePiece, r: Reglement | undefined): number {
  if (!r || !pieceTouchee(r, type)) return 0;
  const famille = e.architectures?.[r.id];
  return famille ? paysage(monde, r).penalites[famille] ?? 0 : 0;
}

/** Frontière (efficacité maximale atteignable) d'une écurie pour une pièce, sous le règlement donné (par défaut, celui en vigueur). */
export function frontiere(monde: Monde, e: Ecurie, type: TypePiece, r: Reglement | undefined = reglementEnVigueur(monde)): number {
  const s = savoirPiece(monde, e.id, type, r);
  return FRONTIERE.min + FRONTIERE.etendue * (1 - Math.exp(-s / FRONTIERE.echelleSavoir)) * (1 - penaliteArchitecture(monde, e, type, r));
}

/* ===================================================================== Capacité et qualité */

const INSTALLATIONS_POLE: Record<Pole, string[]> = { aero: ['soufflerie', 'cfd'], conception: ['bureau_etudes', 'simulateur'] };
const COMPETENCE_POLE: Record<Pole, { poste: string; competence: string }> = { aero: { poste: 'responsable_aero', competence: 'aerodynamique' }, conception: { poste: 'responsable_conception', competence: 'conception' } };

function departement(monde: Monde, idEcurie: string, pole: Pole): Departement | undefined {
  return (Object.values(table(monde, TABLES.departements)) as unknown as Departement[]).find((d) => d.ecurie === idEcurie && d.type === pole);
}

/** Projets simultanés possibles dans un pôle (effectif / taille d'équipe, borné). */
export function emplacements(_monde: Monde, _idEcurie: string, _pole: Pole): number {
  // D-181 : même nombre pour toutes les écuries ; l'effectif agit sur la vitesse des projets (facteurIngenieurs).
  return PROJETS_PAR_POLE;
}

/** D-181 : facteur de vitesse d'un projet selon les ingénieurs du pôle qui y travaillent (rendement décroissant). */
export function facteurIngenieurs(monde: Monde, p: ProjetConception): number {
  const pole = PIECES[p.type as TypePiece].pole as Pole;
  const effectif = departement(monde, p.ecurie, pole)?.effectif ?? INGENIEURS.reference;
  const affectes = effectif * partIngenieurs(projets(monde, p.ecurie), p);
  return borner((affectes / INGENIEURS.reference) ** INGENIEURS.exposant, INGENIEURS.vitesseMin, INGENIEURS.vitesseMax);
}

/** D-181 : cohésion d'un département rapportée à sa valeur habituelle (intégration des recrues, licenciements). */
export function facteurCohesion(d: Departement | undefined): number {
  if (!d) return 1;
  const ecart = d.cohesion - (d.cohesionHabituelle ?? d.cohesion);
  return borner(1 + COHESION_DEPARTEMENT.effetParPoint * ecart, COHESION_DEPARTEMENT.facteurMin, COHESION_DEPARTEMENT.facteurMax);
}

/** D-181 : vitesse de fabrication selon l'effectif du département production. */
export function facteurProduction(monde: Monde, idEcurie: string): number {
  const d = (Object.values(table(monde, TABLES.departements)) as unknown as Departement[]).find((x) => x.ecurie === idEcurie && x.type === 'production');
  if (!d) return 1;
  return borner((d.effectif / PRODUCTION.reference) ** PRODUCTION.exposant, PRODUCTION.min, PRODUCTION.max) * facteurCohesion(d);
}


/** Productivité d'un pôle (jours de conception par jour de calendrier), installations et usure du succès comprises (D-140). */
export function productivite(monde: Monde, idEcurie: string, pole: Pole): number {
  const niveau = departement(monde, idEcurie, pole)?.niveauMoyen ?? 10;
  const inst = (Object.values(table(monde, TABLES.installations)) as unknown as Installation[]).filter((i) => i.ecurie === idEcurie && INSTALLATIONS_POLE[pole].includes(i.type));
  // D-181 : rendement décroissant des installations au-dessus du seuil ; cohésion du département.
  const niv = inst.length ? inst.reduce((a, i) => a + niveauUtile(i.niveau), 0) / inst.length : 5;
  return (PROJETS.productiviteBase + (PROJETS.productiviteNiveau * niveau) / 20) * (PROJETS.installationBase + PROJETS.installationParNiveau * (niv - 5)) * facteurCohesion(departement(monde, idEcurie, pole));
}

/** Compétence de conception (sur 20) d'une écurie pour un pôle : directeur technique et responsable du pôle, motivation comprise. */
function competence(monde: Monde, idEcurie: string, pole: Pole): number {
  const { poste, competence: comp } = COMPETENCE_POLE[pole];
  const equipe = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === poste || p.poste === 'directeur_technique'));
  if (!equipe.length) return 10;
  // Motivation (phase 4) et usure du succès des cadres (D-140, équilibrage volontaire) : comme la capacité de développement précédente.
  return equipe.reduce((a, p) => a + (p.competences[comp] ?? 10) * (0.7 + 0.6 * (p.etat.motivation / 100)) * (1 - USURE_SUCCES.effetDeveloppement * usureSucces(monde, p).usure), 0) / equipe.length;
}

/** D-261 : chance de réussite d'une évolution ambitieuse, selon la corrélation du responsable du pôle (lue aussi par l'écran de conception). */
export function chancePari(monde: Monde, idEcurie: string, pole: Pole): number {
  const P = PARI_EVOLUTION;
  return borner(P.chanceBase + P.chanceParPoint * (correlation(monde, idEcurie, pole) - 12), P.chanceMin, P.chanceMax);
}

/** D-273 : multiplicateur du gain d'une évolution ambitieuse réussie, selon l'âge du règlement en vigueur (lu aussi par l'écran). */
export function gainReussitePari(monde: Monde): number {
  const P = PARI_EVOLUTION, fixe = parametre(monde, 'pari.gainReussite', Number.NaN);
  if (Number.isFinite(fixe)) return fixe;
  const r = reglementEnVigueur(monde);
  const age = r ? monde.date.annee - r.debut : P.ageMur;
  const jeunesse = borner((P.ageMur - age) / (P.ageMur - P.ageJeune), 0, 1);
  return P.gainReussiteMin + (P.gainReussiteMax - P.gainReussiteMin) * jeunesse;
}

/** D-273 : espérance du multiplicateur d'une évolution ambitieuse (chance de réussite × réussite + reste × déception). */
export function esperancePari(monde: Monde, idEcurie: string, pole: Pole): number {
  const c = chancePari(monde, idEcurie, pole);
  return c * gainReussitePari(monde) + (1 - c) * gainDeceptionPari(monde);
}

/** D-334 : verdict en piste actif (paramètre d'expérience `pari.verdict`, 1 par défaut). */
export const verdictEnPiste = (monde: Monde) => parametre(monde, 'pari.verdict', 1) > 0;

/** D-334 : multiplicateur du gain d'une ambitieuse décevante (négatif avec le verdict en piste : la pièce recule). */
export function gainDeceptionPari(monde: Monde): number {
  // Paramètre de laboratoire `pari.gainDeceptionVerdict` : valeur d'essai pour le banc D-334 (−0,3 et 0).
  return verdictEnPiste(monde) ? parametre(monde, 'pari.gainDeceptionVerdict', PARI_EVOLUTION.gainDeceptionVerdict) : PARI_EVOLUTION.gainDeception;
}

/** Corrélation (sur 20) du responsable du pôle : précision de l'estimation. */
function correlation(monde: Monde, idEcurie: string, pole: Pole): number {
  const p = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((x) => x.statut === 'actif' && x.ecurie === idEcurie && x.poste === COMPETENCE_POLE[pole].poste);
  return p?.competences['correlation'] ?? 10;
}


/** Part attendue de l'écart à la frontière comblée par un projet (sans l'aléa d'exécution). */
export function progressionAttendue(monde: Monde, e: Ecurie, type: TypePiece): number {
  const pole = PIECES[type].pole as Pole;
  // Phase 12b : le barème selon le classement et la sanction d'un dépassement du plafond passent par les HEURES de soufflerie et de CFD
  // (soufflerie.ts), plus par un coefficient de vitesse.
  // Variante R2 (prototype) : un « paquet » comble une plus grande part de l'écart.
  return Math.min(PAQUETS.progressionMax, PROJETS.progressionBase * parametre(monde, 'conception.progression', 1) * facteurPaquet(monde) * Math.sqrt(competence(monde, e.id, pole) / PROJETS.competenceReference)
    * facteurRattrapage(monde, e, type));
}

/** D-248 : la voiture en retard sur la meilleure pièce de la grille comble une plus grande part de son écart (rendement décroissant relatif). */
export function facteurRattrapage(monde: Monde, e: Ecurie, type: TypePiece): number {
  const force = parametre(monde, 'conception.rattrapage', RATTRAPAGE_ERE.forceDefaut);
  if (force <= 0) return 1;
  const nous = piecesInstallees(monde, e.id).find((x) => x.type === type)?.efficacite ?? EFFICACITE_REFERENCE;
  const meilleure = Math.max(nous, ...(Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.installee && x.type === type && x.ecurie !== e.id).map((x) => x.efficacite));
  return 1 + force * Math.min(1, (meilleure - nous) / RATTRAPAGE_ERE.echelle);
}

/* ===================================================================== Estimation par circuit */

/** Circuits sur lesquels juger une voiture : Grands Prix restants de la saison, sinon le vivier (ou tous les circuits). */
export function circuitsAVenir(monde: Monde): Circuit[] {
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === monde.date.annee && !g.termine);
  const tc = table(monde, TABLES.circuits);
  const parGp = gps.map((g) => tc[g.circuit] as unknown as Circuit).filter((c) => !!c);
  if (parGp.length) return parGp;
  const tous = Object.values(tc) as unknown as Circuit[];
  const vivier = tous.filter((c) => c.vivier);
  return vivier.length ? vivier : tous;
}

/** Écart moyen de temps au tour (%) d'une voiture de paramètres donnés sur une liste de circuits. */
export function ecartMoyen(p: ParametresVoiture, circuits: Circuit[]): number {
  return circuits.length ? circuits.reduce((a, c) => a + ecartTempsPct(p, c), 0) / circuits.length : 0;
}

/** Paramètres de la voiture si une pièce était remplacée par une autre (efficacité, concept). */
export function avecPiece(monde: Monde, e: Ecurie, type: TypePiece, efficacite: number, concept: number, base?: ParametresVoiture, voiture = 1): ParametresVoiture {
  const p = { ...(base ?? parametresVoiture(monde, e, voiture)) };
  const actuelle = piecesInstallees(monde, e.id, voiture).find((x) => x.type === type);
  const retirer = actuelle ? effetPiece(type, actuelle.efficacite, actuelle.concept) : {};
  const ajouter = effetPiece(type, efficacite, concept);
  for (const k of new Set([...Object.keys(retirer), ...Object.keys(ajouter)])) (p as Record<string, number>)[k] = ((p as Record<string, number>)[k] ?? 0) - ((retirer as Record<string, number>)[k] ?? 0) + ((ajouter as Record<string, number>)[k] ?? 0);
  return p;
}

/** Efficacité attendue d'une nouvelle version (concept visé), avant l'aléa d'exécution. */
/**
 * Cible d'un projet : la frontière de l'écurie, relevée vers la meilleure pièce du même type sur la grille selon l'âge de l'ère (copie des
 * solutions vues chez les rivaux ; COPIE_PIECES). Paramètre d'expérience `recherche.diffusion` (0 = pas de copie).
 */
export function cibleProjet(monde: Monde, e: Ecurie, type: TypePiece): number {
  const f = frontiere(monde, e, type);
  const r = reglementEnVigueur(monde);
  const facteur = parametre(monde, 'recherche.diffusion', 1);
  if (!r || facteur <= 0) return f;
  const meilleure = Math.max(...(Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.installee && x.type === type && x.ecurie !== e.id).map((x) => x.efficacite), -Infinity);
  if (!(meilleure > f)) return f;
  const base = facteur * Math.min(COPIE_PIECES.max, COPIE_PIECES.base + COPIE_PIECES.parAnneeEre * Math.max(0, monde.date.annee - r.debut));
  // Piste 2 (27/11) : ce qui est loin devant se copie plus facilement.
  const bonus = DIFFUSION_RETARD.bonusPieces * parametre(monde, 'recherche.diffusionRetard', DIFFUSION_RETARD.actif);
  const part = Math.min(Math.max(base, DIFFUSION_RETARD.partPiecesMax), base * (1 + bonus * (meilleure - f) / meilleure));
  return f + part * (meilleure - f);
}

/**
 * D-321 (audit v1.74, point 9) — version de la pièce déjà « en route » : conçue (en attente ou en cours de fabrication) ou en réserve,
 * pas montée sur la voiture 1, et estimée meilleure par l'équipe que la pièce montée. Un nouveau projet sur cette pièce partira d'elle
 * si elle est montée avant la fin de sa conception (le gain se calcule sur l'écart restant à la cible) : l'effet prévu, l'assistant et
 * l'IA comptent donc à partir d'elle. Avant, l'annonce partait de la pièce montée et surestimait du double ces projets (gain monté ×0,51).
 */
export function versionEnRoute(monde: Monde, idEcurie: string, type: TypePiece): PieceVoiture | undefined {
  const actuelle = piecesInstallees(monde, idEcurie).find((x) => x.type === type);
  const estimee = (x: PieceVoiture) => x.estimee ?? x.efficacite;
  const seuil = actuelle ? estimee(actuelle) : EFFICACITE_REFERENCE;
  const regle = reglementEnVigueur(monde)?.id;
  let best: PieceVoiture | undefined;
  for (const x of Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]) {
    if (x.ecurie !== idEcurie || x.type !== type || x.id === actuelle?.id || (regle && x.reglement !== regle)) continue;
    if (!x.conceptionSeule && !(x.stock ?? 0)) continue;
    if (estimee(x) > (best ? estimee(best) : seuil) || (best && estimee(x) === estimee(best) && x.version > best.version)) best = x;
  }
  return best;
}

/** D-321 : efficacité et concept dont part un nouveau projet sur cette pièce (version en route, sinon pièce montée). */
export function referenceProjet(monde: Monde, e: Ecurie, type: TypePiece): { efficacite: number; concept: number; version?: PieceVoiture } {
  const route = versionEnRoute(monde, e.id, type);
  if (route) return { efficacite: route.estimee ?? route.efficacite, concept: route.concept, version: route };
  const actuelle = piecesInstallees(monde, e.id).find((x) => x.type === type);
  return { efficacite: actuelle?.efficacite ?? EFFICACITE_REFERENCE, concept: actuelle?.concept ?? 0 };
}

/** D-321 : paramètres de la voiture une fois la version en route montée (sinon la voiture actuelle) : référence des effets prévus. */
export function voitureDeReference(monde: Monde, e: Ecurie, type: TypePiece, base: ParametresVoiture = parametresVoiture(monde, e)): ParametresVoiture {
  const route = versionEnRoute(monde, e.id, type);
  return route ? avecPiece(monde, e, type, route.estimee ?? route.efficacite, route.concept, base) : base;
}

export function efficaciteAttendue(monde: Monde, e: Ecurie, type: TypePiece, concept: number, ambitieux = false): number {
  const ref = referenceProjet(monde, e, type);
  const actuelle = { concept: ref.concept };
  const base = ref.efficacite;
  const f = cibleProjet(monde, e, type);
  // D-272 (point 5, porteur 05/12 : « prise en compte de la soufflerie ») : le gain prévu compte ce que la soufflerie et la CFD que la pièce
  // devrait recevoir apportent à la fin de conception (mêmes formules) : le bonus des heures de vent, et la meilleure des variantes
  // calculées en CFD (l'équipe garde celle qui paraît la meilleure). Avant : oubliés, d'où un effet prévu de l'aéro nettement sous-estimé.
  const { heures, cfd } = ressourcesPrevues(monde, e, type);
  // D-273 : une évolution ambitieuse est annoncée à son espérance (réussite et déception pondérées par la chance) ; ses heures de vent
  // comptent par semaine de projet normal, comme en fin de conception, d'où les mêmes ressources qu'un projet normal.
  const q = (progressionAttendue(monde, e, type) + gainVariantesAttendu(monde, e, type, cfd)) * (ambitieux ? esperancePari(monde, e.id, PIECES[type].pole as Pole) : 1);
  return base + q * Math.max(0, f - base) * bonusSoufflerie(monde, heures) - PROJETS.penaliteConcept * Math.abs(concept - (actuelle?.concept ?? 0));
}

/**
 * D-272 (point 5) — part de l'écart gagnée en moyenne grâce aux variantes CFD : sur n variantes, l'équipe garde celle dont la PRÉDICTION
 * est la meilleure ; en moyenne la variante gardée dépasse l'attendu de σexéc × E[max de n tirages normaux] × σexéc / √(σexéc² + σpréd²)
 * (même σ qu'en fin de conception, essais renforcés non comptés).
 */
export function gainVariantesAttendu(monde: Monde, e: Ecurie, type: TypePiece, cfd: number): number {
  const n = Math.min(SOUFFLERIE.variantesMax, 1 + Math.floor(cfd / SOUFFLERIE.cfdParVariante));
  const sExec = PROJETS.ecartExecution * Math.exp(-savoirPiece(monde, e.id, type, reglementEnVigueur(monde)) / PROJETS.echelleSavoirExecution);
  const sPred = SOUFFLERIE.ecartPredictionCfd * (1.5 - correlation(monde, e.id, PIECES[type].pole as Pole) / 20);
  return sExec * (ESTIMATION_PROJET.esperanceMaxNormales[n - 1] ?? 0) * sExec / Math.sqrt(sExec * sExec + sPred * sPred);
}

/**
 * D-272 (point 5) — heures de soufflerie et unités de CFD qu'un nouveau projet de cette pièce devrait recevoir pendant sa conception :
 * allocation de la semaine (barème et efficacité actuels) partagée avec les projets aéro déjà en conception (niveau « normal » pour le
 * nouveau), sur la durée de conception, une semaine = 7 jours de travail. Estimation : l'accélération par la soufflerie, la fatigue et
 * les changements de partage en cours de route sont ignorés. 0 pour une pièce hors du pôle aéro (elle ne reçoit ni vent ni CFD).
 */
export function ressourcesPrevues(monde: Monde, e: Ecurie, type: TypePiece, facteurDuree = 1): { heures: number; cfd: number } {
  if (PIECES[type].pole !== 'aero') return { heures: 0, cfd: 0 };
  const enCours = projetsAero(projets(monde, e.id)).reduce((a, p) => a + poidsSoufflerie(p), 0);
  const nouveau = SOUFFLERIE_PILOTEE.poids.normale;
  const semaines = (PIECES[type].conceptionJours * facteurPaquet(monde) * facteurDuree) / 7;
  const a = allocationSemaine(monde, e.id), part = (nouveau / (enCours + nouveau)) * (e.programmeComprehension ? 1 - PROGRAMME_COMPREHENSION.partSoufflerie : 1);
  return { heures: a.heures * efficaciteHeure(monde, e.id, 'soufflerie') * part * semaines, cfd: a.cfd * efficaciteHeure(monde, e.id, 'cfd') * part * semaines };
}

/* ===================================================================== Projets */

export const projets = (monde: Monde, idEcurie?: string) => idsTries(table(monde, TABLES.projetsConception))
  .map((id) => table(monde, TABLES.projetsConception)[id] as unknown as ProjetConception).filter((p) => !idEcurie || p.ecurie === idEcurie);

/** Coût total d'un projet (conception + exemplaires fabriqués). */
export const coutTotal = (type: TypePiece, paquet = 1) => paquet * (PIECES[type].coutProjetMEUR + PROJETS.exemplaires * PIECES[type].coutUnitaireMEUR);
/** Variante R2 (prototype, `conception.paquets`) : facteur de taille des projets (1 = projets ordinaires). */
export const facteurPaquet = (monde: Monde) => parametre(monde, 'conception.paquets', PAQUETS.facteur);

function auteurAutorise(monde: Monde, auteur: string, idEcurie: string): boolean {
  const p = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  return !!p && p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'team_principal' || p.poste === 'directeur_technique');
}

export function motifRefusProjet(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const e = ecurieDe(monde, String(prm['ecurie'] ?? ''));
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  if (!auteurAutorise(monde, auteur, e.id)) return 'Seuls le team principal et le directeur technique lancent un projet.';
  const type = String(prm['type'] ?? '') as TypePiece;
  if (!(TYPES_PIECES as readonly string[]).includes(type)) return 'Pièce inconnue.';
  const concept = prm['concept'];
  if (typeof concept !== 'number' || !Number.isFinite(concept) || concept < -1 || concept > 1) return 'Concept entre −1 et +1.';
  const enCours = projets(monde, e.id);
  if (enCours.some((p) => p.type === type)) return 'Un projet est déjà en cours sur cette pièce.';
  const pole = PIECES[type].pole as Pole;
  if (enCours.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length >= emplacements(monde, e.id, pole)) return 'Le pôle n’a plus d’équipe disponible.';
  const essais = prm['essais'];
  if (essais !== undefined && essais !== 'normaux' && essais !== 'renforces') return 'Essais : normaux ou renforcés.';
  // D-242 : projet de recherche : horizon « saison suivante » ou un règlement futur annoncé ou proposé.
  const recherche = prm['recherche'];
  if (recherche !== undefined) {
    const r = table(monde, TABLES.reglements)[String(recherche)] as unknown as Reglement | undefined;
    if (recherche !== 'suivante' && !(r && (r.statut === 'annonce' || r.statut === 'propose'))) return 'Recherche : pour la saison suivante ou un règlement annoncé ou proposé.';
    if (enveloppeRestante(monde, e.id) < PIECES[type].coutProjetMEUR * RECHERCHE_PROJETS.cout * facteurPaquet(monde)) return 'Le budget de développement de l’année ne couvre pas ce projet de recherche.';
    return null;
  }
  // D-237 : la fabrication se paie à part (commande `fabrication.lancer`) ; le lancement ne demande que le coût de conception.
  if (prm['ambitieux'] !== undefined && typeof prm['ambitieux'] !== 'boolean') return 'Ambitieux : oui ou non.';
  const kp = facteurPaquet(monde) * (prm['ambitieux'] === true ? PARI_EVOLUTION.facteurDuree : 1); // D-261 (prototype)
  if (enveloppeRestante(monde, e.id) < PIECES[type].coutProjetMEUR * kp + (essais === 'renforces' ? ESSAIS_RENFORCES.surcout * PIECES[type].coutProjetMEUR * kp : 0)) return 'Le budget de développement de l’année ne couvre pas ce projet.';
  return null;
}

/** Lance un projet : coût de conception payé tout de suite (comme dans F1M, pas de remboursement), fabrication payée à la fin. */
export function lancerProjet(monde: Monde, auteur: string, prm: Record<string, unknown>): ProjetConception {
  const idEcurie = String(prm['ecurie']);
  const type = String(prm['type']) as TypePiece;
  const def = PIECES[type];
  const id = `prj_${idEcurie.replace(/^eq_/, '')}_${type}_${monde.date.annee}_${monde.date.semaine}`;
  // D-181 : essais renforcés (plus cher, résultat plus sûr).
  const essais = prm['essais'] === 'renforces';
  // D-261 (prototype) : un projet ambitieux dure et coûte `facteurDuree` fois plus.
  const ambitieux = prm['ambitieux'] === true && prm['recherche'] === undefined;
  const k = facteurPaquet(monde) * (ambitieux ? PARI_EVOLUTION.facteurDuree : 1);
  // D-242 : projet de recherche (même emplacement, autre résultat : du savoir pour l'horizon choisi).
  const recherche = prm['recherche'] !== undefined ? String(prm['recherche']) : undefined;
  if (recherche) {
    const cr = r2(def.coutProjetMEUR * k * RECHERCHE_PROJETS.cout), jr = r2(def.conceptionJours * k * RECHERCHE_PROJETS.jours);
    const pr: ProjetConception = { id: `rch_${idEcurie.replace(/^eq_/, '')}_${type}_${monde.date.annee}_${monde.date.semaine}`, ecurie: idEcurie, type, concept: 0, joursRestants: jr, joursTotal: jr, debut: { ...monde.date }, coutMEUR: cr, recherche, rythme: 'normal' };
    depenser(monde, idEcurie, cr);
    const ev = ajouterEvenement(monde, {
      type: 'recherche.lancement', acteurs: [{ id: auteur, role: 'auteur' }, { id: idEcurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { projet: pr.id, piece: type, horizon: recherche, cout: cr },
      // Volumes bornés : le texte n'est écrit que pour l'écurie du joueur (le contexte suffit pour l'IA).
      ...(ecurieDe(monde, idEcurie)?.pilotee ? { texte: `Recherche lancée : ${def.libelle.toLowerCase()}, pour ${recherche === 'suivante' ? 'la saison suivante' : 'le futur règlement'}.` } : {}),
    });
    pr.evenement = ev.id;
    table(monde, TABLES.projetsConception)[pr.id] = pr as unknown as Entite;
    return pr;
  }
  const cout = r2(def.coutProjetMEUR * k * (essais ? 1 + ESSAIS_RENFORCES.surcout : 1));
  const p: ProjetConception = { id, ecurie: idEcurie, type, concept: r2(Number(prm['concept'])), joursRestants: r2(def.conceptionJours * k), joursTotal: r2(def.conceptionJours * k), debut: { ...monde.date }, coutMEUR: cout, ...(essais ? { essaisRenforces: true } : {}), ...(ambitieux ? { ambitieux: true } : {}) };
  // D-317 : la cible (meilleure pièce visée) est relevée au lancement, comme dans l'effet prévu à l'écran ; avant, elle était relevée à la
  // fin, et un projet plus long trouvait un écart plus grand (les rivaux avaient progressé entre-temps).
  const eLance = ecurieDe(monde, idEcurie);
  if (eLance) p.cibleLancement = r2(cibleProjet(monde, eLance, type));
  depenser(monde, idEcurie, cout);
  const evt = ajouterEvenement(monde, {
    type: 'conception.lancement', acteurs: [{ id: auteur, role: 'auteur' }, { id: idEcurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
    contexte: { projet: id, piece: type, concept: p.concept, cout, essaisRenforces: essais },
    texte: `Lancement d'un nouveau projet : ${def.libelle.toLowerCase()} (${p.concept > 0.05 ? def.conceptPlus : p.concept < -0.05 ? def.conceptMoins : 'concept équilibré'}).`,
  });
  p.evenement = evt.id;
  p.rythme = 'normal';
  // Phase 12b : un éventuel événement de conception est tiré une seule fois, au lancement (pas de relance possible).
  tirerEvenement(monde, p);
  table(monde, TABLES.projetsConception)[id] = p as unknown as Entite;
  return p;
}

export function motifRefusAnnulation(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const p = table(monde, TABLES.projetsConception)[String(prm['projet'] ?? '')] as unknown as ProjetConception | undefined;
  if (!p) return 'Projet inconnu.';
  return auteurAutorise(monde, auteur, p.ecurie) ? null : 'Seuls le team principal et le directeur technique décident d’un projet.';
}

export const commandeLancerProjet: DefinitionCommande = {
  type: 'conception.lancer',
  valider: (monde, c) => motifRefusProjet(monde, c.auteur, c.parametres),
  appliquer: ({ monde }, c) => { lancerProjet(monde, c.auteur, c.parametres); },
};

export const commandeAnnulerProjet: DefinitionCommande = {
  type: 'conception.annuler',
  valider: (monde, c) => motifRefusAnnulation(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'])] as unknown as ProjetConception;
    delete table(monde, TABLES.projetsConception)[p.id];
    ajouterEvenement(monde, {
      type: 'conception.annulation', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      causes: p.evenement ? [p.evenement] : [], contexte: { projet: p.id, piece: p.type }, texte: `Projet abandonné : ${PIECES[p.type as TypePiece].libelle.toLowerCase()}.`,
    });
  },
};

/** Choix de l'architecture (famille) d'un règlement annoncé ou proposé, pour la nouvelle génération (pari de concept). */
export const commandeArchitecture: DefinitionCommande = {
  type: 'conception.architecture',
  valider(monde, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || !auteurAutorise(monde, c.auteur, e.id)) return 'Seuls le team principal et le directeur technique choisissent l’architecture.';
    const r = table(monde, TABLES.reglements)[String(c.parametres['reglement'] ?? '')] as unknown as Reglement | undefined;
    if (!r || (r.statut !== 'annonce' && r.statut !== 'propose')) return 'Règlement à venir inconnu.';
    return paysage(monde, r).familles.includes(String(c.parametres['famille'])) ? null : 'Famille d’architecture inconnue pour ce règlement.';
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie']))!;
    (e.architectures ??= {})[String(c.parametres['reglement'])] = String(c.parametres['famille']);
    ajouterEvenement(monde, {
      type: 'conception.architecture', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive',
      contexte: { reglement: String(c.parametres['reglement']), famille: String(c.parametres['famille']) },
    });
  },
};

/** Savoir gagné par un projet (« jours d'expertise ») : propre au règlement, une part au fondamental, rendement décroissant (phase 8). */
function apprendre(monde: Monde, idEcurie: string, type: TypePiece, idReglement: string | undefined, jours: number): void {
  const doms = PIECES[type].domaines;
  for (const d of doms) {
    const s = savoir(monde, idEcurie, d);
    const gain = (SOUFFLERIE.expertiseParJour * jours) / doms.length / (1 + savoirApplicable(monde, idEcurie, d, idReglement) / SAVOIR.rendementK);
    s.fondamental = r3(s.fondamental + gain * SAVOIR.partFondamental);
    if (idReglement) s.parReglement[idReglement] = r3((s.parReglement[idReglement] ?? 0) + gain * (1 - SAVOIR.partFondamental));
    else s.fondamental = r3(s.fondamental + gain * (1 - SAVOIR.partFondamental));
  }
}

/** Part des heures de soufflerie réservée à la recherche (préparation de l'avenir) : même commande pour le joueur et l'IA. */
export const commandeSoufflerie: DefinitionCommande = {
  type: 'conception.soufflerie',
  valider(monde, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || !auteurAutorise(monde, c.auteur, e.id)) return 'Seuls le team principal et le directeur technique répartissent la soufflerie.';
    const x = c.parametres['partRecherche'];
    return typeof x === 'number' && Number.isFinite(x) && x >= 0 && x <= 1 ? null : 'Part de la recherche entre 0 et 1.';
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie']))!;
    e.souffleriePartRecherche = r2(Number(c.parametres['partRecherche']));
    ajouterEvenement(monde, { type: 'conception.soufflerie', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { partRecherche: e.souffleriePartRecherche } });
  },
};

/** Part de soufflerie visée par l'IA : la préparation de l'avenir si un programme aéro vise un règlement futur. */
function partSouffleriePolitique(monde: Monde, e: Ecurie): number {
  const actuel = reglementEnVigueur(monde)?.id;
  const prepare = programmes(monde, e.id).some((p) => p.statut === 'actif' && (DOMAINES_SOUFFLERIE as readonly string[]).includes(p.domaine) && p.horizon !== 'actuelle' && p.horizon !== 'suivante' && p.horizon !== actuel);
  return prepare ? SOUFFLERIE.partRecherchePreparation : SOUFFLERIE.partRechercheDefaut;
}

/** Fin de conception : qualité réelle tirée (fixée une fois pour toutes), fabrication lancée et payée. */
function terminerConception(monde: Monde, p: ProjetConception): void {
  const e = ecurieDe(monde, p.ecurie);
  if (!e) return;
  const type = p.type as TypePiece;
  const actuelle = piecesInstallees(monde, e.id).find((x) => x.type === type);
  const base = actuelle?.efficacite ?? EFFICACITE_REFERENCE;
  const r = reglementEnVigueur(monde);
  const s = savoirPiece(monde, e.id, type, r);
  const f = tirageLocal(monde, 'monoplaces.conception', p.id);
  // Phase 12b, variantes (CFD) : plusieurs exécutions possibles ; l'équipe garde celle qui PARAÎT la meilleure (prédiction imparfaite,
  // selon la corrélation) : plus de CFD donne en moyenne une meilleure pièce, avec un rendement décroissant.
  const pole = PIECES[type].pole as Pole;
  // D-317 : pour une évolution ambitieuse, la CFD compte par semaine de projet normal, comme les heures de vent (D-273) et comme l'effet prévu.
  const n = Math.min(SOUFFLERIE.variantesMax, 1 + Math.floor((p.cfd ?? 0) / (p.ambitieux ? PARI_EVOLUTION.facteurDuree : 1) / SOUFFLERIE.cfdParVariante));
  const sigmaExec = PROJETS.ecartExecution * Math.exp(-s / PROJETS.echelleSavoirExecution) * (p.essaisRenforces ? ESSAIS_RENFORCES.facteurIncertitude : 1);
  const sigmaPred = SOUFFLERIE.ecartPredictionCfd * (1.5 - correlation(monde, e.id, pole) / 20);
  let q = -Infinity, predite = -Infinity;
  for (let i = 0; i < n; i++) {
    const qi = progressionAttendue(monde, e, type) + f.normale(0, sigmaExec);
    const pi = qi + f.normale(0, sigmaPred);
    if (pi > predite) { predite = pi; q = qi; }
  }
  q = Math.max(PROJETS.progressionMin, q);
  // D-261 : un projet ambitieux réussit ou déçoit (chance selon la corrélation du responsable du pôle).
  // D-334 : avec le verdict en piste, le tirage est fait ici mais reste caché ; l'équipe ne voit que l'espérance du pari.
  const qSansPari = q;
  let reussi: boolean | undefined;
  const cache = !!p.ambitieux && verdictEnPiste(monde);
  if (p.ambitieux) {
    const cor = correlation(monde, e.id, pole);
    const chance = chancePari(monde, e.id, pole);
    reussi = tirageLocal(monde, 'monoplaces.pari', p.id).chance(chance);
    q *= reussi ? gainReussitePari(monde) : gainDeceptionPari(monde);
    ajouterEvenement(monde, {
      type: 'conception.pari_resultat', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
      contexte: { projet: p.id, piece: type, reussi, chance: r2(chance), correlation: cor, cache },
      ...(e.pilotee ? { texte: cache ? `Évolution ambitieuse (${PIECES[type].libelle.toLowerCase()}) : le paquet est dessiné. Le verdict tombera en piste, aux essais libres du premier Grand Prix où il roulera.` : `Évolution ambitieuse (${PIECES[type].libelle.toLowerCase()}) : ${reussi ? 'le paquet fonctionne, gros gain attendu.' : 'le paquet déçoit, le gain est faible.'}` } : {}),
    });
  }
  // Phase 12b : choix faits pendant le projet (part du gain obtenue, bonus d'une piste ou d'un matériau) et défaut caché de performance.
  // D-246 : les heures de vent reçues améliorent directement la pièce (équilibrage déclaré ; 0 par défaut tant que le porteur n'a pas choisi).
  // D-273 : pour une évolution ambitieuse, heures comptées par semaine de projet normal (avant : un projet deux fois plus long recevait deux
  // fois plus d'heures et la réussite valait × 2,4 au lieu du multiplicateur annoncé).
  const ecartCible = Math.max(0, (p.cibleLancement ?? cibleProjet(monde, e, type)) - base) * (p.facteurGain ?? 1) * (p.defaut?.type === 'performance' ? 1 - p.defaut.ampleur : 1) * bonusSoufflerie(monde, (p.heures ?? 0) / (p.ambitieux ? PARI_EVOLUTION.facteurDuree : 1));
  const efficaciteDe = (qx: number) => r2(base + qx * ecartCible + (p.bonusEfficacite ?? 0) - PROJETS.penaliteConcept * Math.abs(p.concept - (actuelle?.concept ?? 0)));
  p.efficacite = efficaciteDe(q);
  // D-334 : ce que l'équipe croit avant le verdict (espérance du pari, même calcul que l'effet prévu au lancement).
  const efficaciteAttendue = cache ? efficaciteDe(qSansPari * esperancePari(monde, e.id, pole)) : p.efficacite;
  // Phase 12b, expertise : la conception et les essais font gagner du savoir propre au règlement dans les domaines de la pièce.
  apprendre(monde, e.id, type, r?.id, p.joursTotal + SOUFFLERIE.joursParHeure * (p.heures ?? 0) + SOUFFLERIE.joursParUniteCfd * (p.cfd ?? 0));
  if (p.echec) {
    // Phase 12b : projet devenu inutilisable (erreurs en cascade d'une équipe épuisée) ; l'expertise reste, l'argent est perdu.
    delete table(monde, TABLES.projetsConception)[p.id];
    ajouterEvenement(monde, {
      type: 'conception.echec', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
      contexte: { projet: p.id, piece: type, incidents: p.incidents ?? 0 }, texte: `Le projet « ${PIECES[type].libelle.toLowerCase()} » est inutilisable : trop d'erreurs accumulées.`,
    });
    return;
  }
  // D-237 (A) : la conception donne une VERSION de la pièce, rangée à l'atelier ; rien n'est monté tant qu'elle n'est pas fabriquée
  // (commande `fabrication.lancer`). L'équipe du pôle est libérée tout de suite. Le responsable estime la version (erreur selon sa
  // corrélation, la fatigue du pôle et les heures de soufflerie) : c'est cette estimation que voient le joueur et l'IA.
  delete table(monde, TABLES.projetsConception)[p.id];
  const liste = versions(monde, e.id, type);
  const piece = ajouterPiece(monde, {
    ecurie: e.id, type, version: (liste.at(-1)?.version ?? 0) + 1, efficacite: p.efficacite ?? EFFICACITE_REFERENCE, concept: p.concept,
    reglement: r?.id ?? '', saison: monde.date.annee, installee: false, sur: [], stock: 0, conceptionSeule: true,
    ...(p.defaut?.type === 'fragile' ? { fragile: true } : {}),
  });
  const sigma = (PROJETS.ecartEstimation * (1.5 - correlation(monde, e.id, pole) / 20) * (1 + fatiguePole(monde, e.id, pole) / 100)) / Math.sqrt(1 + (p.heures ?? 0) / SOUFFLERIE.heuresValidation)
    * (p.essaisRenforces ? ESSAIS_RENFORCES.facteurIncertitude : 1);
  const bruitEstimation = tirageLocal(monde, 'monoplaces.estimation', p.id).normale(0, sigma);
  piece.estimee = r2(piece.efficacite + bruitEstimation);
  // D-334 : verdict en piste : jusqu'aux essais libres, l'estimation est celle de l'espérance du pari (même erreur du responsable).
  if (cache) { piece.verdict = { reussi: !!reussi, estimeeApres: piece.estimee }; piece.estimee = r2(efficaciteAttendue + bruitEstimation); }
  noterConception(monde, piece, p.coutMEUR); // D-274 : relevé pour le bilan du développement
  ajouterEvenement(monde, {
    type: 'conception.terminee', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
    contexte: { projet: p.id, piece: type, version: piece.version, efficacite: piece.efficacite, estimee: piece.estimee, conception: true },
    texte: `Version ${piece.version} de la pièce « ${PIECES[type].libelle.toLowerCase()} » conçue : prête à fabriquer.`,
  });
}

/** Fin de fabrication : nouvelle version créée ; installée si le responsable l'estime meilleure (estimation imparfaite). */
function terminerFabrication(monde: Monde, p: ProjetConception): void {
  const e = ecurieDe(monde, p.ecurie);
  delete table(monde, TABLES.projetsConception)[p.id];
  if (!e) return;
  const type = p.type as TypePiece;
  const liste = versions(monde, e.id, type);
  const piece = ajouterPiece(monde, {
    ecurie: e.id, type, version: (liste.at(-1)?.version ?? 0) + 1, efficacite: p.efficacite ?? EFFICACITE_REFERENCE, concept: p.concept,
    reglement: reglementEnVigueur(monde)?.id ?? '', saison: monde.date.annee, installee: false,
    ...(p.defaut?.type === 'fragile' ? { fragile: true } : {}),
  });
  const pole = PIECES[type].pole as Pole;
  // Phase 12b, validation (soufflerie) : chaque heure de vent resserre l'estimation (rendement décroissant).
  const sigma = (PROJETS.ecartEstimation * (1.5 - correlation(monde, e.id, pole) / 20) * (1 + fatiguePole(monde, e.id, pole) / 100)) / Math.sqrt(1 + (p.heures ?? 0) / SOUFFLERIE.heuresValidation)
    * (p.essaisRenforces ? ESSAIS_RENFORCES.facteurIncertitude : 1);
  const estimee = piece.efficacite + tirageLocal(monde, 'monoplaces.estimation', p.id).normale(0, sigma);
  const circuits = circuitsAVenir(monde);
  const avec = ecartMoyen(avecPiece(monde, e, type, estimee, piece.concept), circuits);
  const sans = ecartMoyen(parametresVoiture(monde, e), circuits);
  const installee = avec < sans;
  if (installee) installer(monde, piece);
  else installer(monde, piecesInstallees(monde, e.id).find((x) => x.type === type) ?? piece); // borne l'historique, garde l'actuelle
  ajouterEvenement(monde, {
    type: 'conception.terminee', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
    contexte: { projet: p.id, piece: type, version: piece.version, efficacite: piece.efficacite, estimee: r2(estimee), installee },
    texte: installee ? `Nouvelle version ${piece.version} de la pièce « ${PIECES[type].libelle.toLowerCase()} » montée sur la voiture.`
      : `La version ${piece.version} de la pièce « ${PIECES[type].libelle.toLowerCase()} » est jugée moins bonne : l'ancienne reste montée.`,
  });
}

/** Avancement hebdomadaire des projets (conception, puis fabrication). */
export function avancerProjetsConception(monde: Monde): void {
  const parEcurie = new Map<string, ProjetConception[]>();
  for (const p of projets(monde)) parEcurie.set(p.ecurie, [...(parEcurie.get(p.ecurie) ?? []), p]);
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    const liste = parEcurie.get(id) ?? [];
    if (e.statut !== 'active') { for (const p of liste) delete table(monde, TABLES.projetsConception)[p.id]; continue; }
    // Phase 12b : fatigue des pôles selon la charge de la semaine, puis heures de soufflerie (moins utiles à une équipe fatiguée).
    for (const pole of ['aero', 'conception'] as Pole[]) {
      const d = departementPole(monde, id, pole);
      if (d) evoluerFatigue(d, chargePole(liste, pole));
    }
    payerProgrammeComprehension(monde, e);
    repartirSoufflerie(monde, e, liste, fraicheur(fatiguePole(monde, id, 'aero')));
    for (const p of liste) avancerProjet(monde, p);
  }
  echeancesDilemmes(monde);
}

/** Une semaine de travail sur un projet : avancement (rythme, fatigue), surcoût de l'intensif, incidents, alertes, événement prévu. */
function avancerProjet(monde: Monde, p: ProjetConception): void {
  if (p.fabricationJoursRestants !== undefined) {
    p.fabricationJoursRestants = r2(p.fabricationJoursRestants - 7 * facteurProduction(monde, p.ecurie));
    if (p.fabricationJoursRestants <= 0) terminerFabrication(monde, p);
    return;
  }
  const type = p.type as TypePiece;
  const pole = PIECES[type].pole as Pole;
  const f = fatiguePole(monde, p.ecurie, pole);
  const rythme = rythmeDe(p);
  const jours = 7 * vitesseProjet(monde, p);
  if (p.recherche) {
    // D-242 : un projet de recherche avance comme une conception ; son savoir est versé par la recherche (technique) ; à la fin, l'équipe est libérée.
    p.joursRestants = r2(p.joursRestants - jours);
    if (p.joursRestants <= 0) {
      delete table(monde, TABLES.projetsConception)[p.id];
      ajouterEvenement(monde, {
        type: 'recherche.terminee', acteurs: [{ id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
        contexte: { projet: p.id, piece: type, horizon: p.recherche }, ...(ecurieDe(monde, p.ecurie)?.pilotee ? { texte: `Recherche terminée : ${PIECES[type].libelle.toLowerCase()} (${p.recherche === 'suivante' ? 'saison suivante' : 'futur règlement'}).` } : {}),
      });
    }
    return;
  }
  if (rythme === 'intensif') {
    // Surcoût variable (D-170 Q11) : heures supplémentaires, plus chères quand l'équipe est fatiguée ; stress du responsable.
    depenser(monde, p.ecurie, FATIGUE.surcout * p.coutMEUR * Math.min(1, jours / p.joursTotal) * (1 + f / 100));
    stresser(monde, p.ecurie, pole, FATIGUE.stressIntensif);
  }
  p.joursRestants = r2(p.joursRestants - jours);
  incidents(monde, p, pole, f);
  presenterEvenement(monde, p, (d) => creerDilemme(monde, d), (x) => conceptAlternatif(monde, x));
  alertesResponsables(monde, p);
  if (p.joursRestants <= 0 && table(monde, TABLES.projetsConception)[p.id] && !dilemmes(monde).some((d) => d.projet === p.id)) terminerConception(monde, p);
}

/** Vitesse d'un projet (jours de travail par jour de calendrier) : productivité du pôle, ingénieurs affectés, rythme, fatigue. */
export function vitesseProjet(monde: Monde, p: ProjetConception): number {
  const pole = PIECES[p.type as TypePiece].pole as Pole;
  return productivite(monde, p.ecurie, pole) * facteurIngenieurs(monde, p) * RYTHMES.vitesse[rythmeDe(p)] * facteurProductivite(fatiguePole(monde, p.ecurie, pole)) * accelerationSoufflerie(monde, p);
}

/** Incidents d'exécution (difficultés normales et erreurs dues à la fatigue) : détectés (retard) ou non (défaut caché). */
function incidents(monde: Monde, p: ProjetConception, pole: Pole, f: number): void {
  const t = tirageLocal(monde, 'monoplaces.incident', p.id, rangSemaine(monde.date));
  if (!t.chance(probaIncident(f))) return;
  p.incidents = (p.incidents ?? 0) + 1;
  stresser(monde, p.ecurie, pole, FATIGUE.stressIncident);
  const rigueur = responsable(monde, p.ecurie, pole)?.competences['rigueur'] ?? 10;
  const equipe = Math.min(FIABILITE_DEPARTEMENT.detectionMax, (FATIGUE.detectionBase + (FATIGUE.detectionRigueur * rigueur) / 20) * fraicheur(f) * facteurDetection(monde, p.ecurie));
  const detecte = t.chance(1 - (1 - equipe) * Math.exp(-(p.heures ?? 0) / SOUFFLERIE.heuresDetection));
  if (detecte) {
    const retard = t.entier(FATIGUE.retardMinJours, FATIGUE.retardMaxJours);
    p.joursRestants = r2(p.joursRestants + retard);
    ajouterEvenement(monde, {
      type: 'conception.incident', acteurs: [{ id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive', causes: p.evenement ? [p.evenement] : [],
      contexte: { projet: p.id, piece: p.type, retardJours: retard, fatigue: f }, texte: `Erreur détectée sur le projet « ${PIECES[p.type as TypePiece].libelle.toLowerCase()} » : ${retard} jours d'essais supplémentaires.`,
    });
    return;
  }
  // Non détecté : défaut caché ; un second au-delà d'une fatigue extrême rend le projet inutilisable.
  if (p.defaut && f >= FATIGUE.echecFatigue) { p.echec = true; return; }
  p.defaut ??= t.chance(FATIGUE.partFragile) ? { type: 'fragile', ampleur: 1 } : { type: 'performance', ampleur: r2(FATIGUE.defautMin + t.suivant() * (FATIGUE.defautMax - FATIGUE.defautMin)) };
}

/** Concept alternatif le plus prometteur pour un projet (réorientation), d'après les circuits à venir. */
function conceptAlternatif(monde: Monde, p: ProjetConception): { concept: number; gain: number } {
  const e = ecurieDe(monde, p.ecurie)!;
  const type = p.type as TypePiece;
  const circuits = circuitsAVenir(monde);
  const base = parametresVoiture(monde, e);
  const eff = efficaciteAttendue(monde, e, type, p.concept);
  const actuel = ecartMoyen(avecPiece(monde, e, type, eff, p.concept, base), circuits);
  let best = { concept: p.concept, gain: 0 };
  for (const c of [p.concept - EVENEMENTS_CONCEPTION.decalageConcept, p.concept + EVENEMENTS_CONCEPTION.decalageConcept].map((x) => r2(borner(x, -1, 1)))) {
    if (c === p.concept) continue;
    const gain = actuel - ecartMoyen(avecPiece(monde, e, type, eff, c, base), circuits);
    if (gain > best.gain || best.concept === p.concept) best = { concept: c, gain };
  }
  return best;
}

/** Rythme d'un projet : même commande pour le joueur et l'IA. */
export const commandeRythme: DefinitionCommande = {
  type: 'conception.rythme',
  valider(monde, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'] ?? '')] as unknown as ProjetConception | undefined;
    if (!p || !auteurAutorise(monde, c.auteur, p.ecurie)) return 'Projet inconnu ou auteur non autorisé.';
    return ['allege', 'normal', 'intensif'].includes(String(c.parametres['rythme'])) ? null : 'Rythme : allégé, normal ou intensif.';
  },
  appliquer({ monde }, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'])] as unknown as ProjetConception;
    p.rythme = String(c.parametres['rythme']) as ProjetConception['rythme'];
    ajouterEvenement(monde, { type: 'conception.rythme', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { projet: p.id, rythme: p.rythme } });
  },
};

/** D-181 : projet prioritaire (il reçoit plus d'ingénieurs du pôle) : même commande pour le joueur et l'IA. */
export const commandePriorite: DefinitionCommande = {
  type: 'conception.priorite',
  valider(monde, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'] ?? '')] as unknown as ProjetConception | undefined;
    if (!p || !auteurAutorise(monde, c.auteur, p.ecurie)) return 'Projet inconnu ou auteur non autorisé.';
    if (p.fabricationJoursRestants !== undefined) return 'Le projet est déjà en fabrication.';
    return typeof c.parametres['prioritaire'] === 'boolean' ? null : 'Préciser prioritaire : vrai ou faux.';
  },
  appliquer({ monde }, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'])] as unknown as ProjetConception;
    if (c.parametres['prioritaire'] === true) p.prioritaire = true; else delete p.prioritaire;
    ajouterEvenement(monde, { type: 'conception.priorite', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { projet: p.id, prioritaire: !!p.prioritaire } });
  },
};

/**
 * D-246 : niveau de soufflerie conseillé par le responsable aéro pour un projet aéro : « beaucoup » sur une pièce en retard sur la
 * grille (ou une recherche quand un règlement est annoncé), « peu » sur une pièce déjà en avance, sinon « normale ».
 */
export function conseilSoufflerie(monde: Monde, p: ProjetConception): NiveauSoufflerie {
  if (p.recherche) return reglementAnnonce(monde) ? 'beaucoup' : 'normale';
  return conseilSouffleriePiece(monde, p.ecurie, p.type as TypePiece);
}

/** D-246 : conseil pour une pièce avant le lancement du projet (selon sa place sur la grille). */
export function conseilSouffleriePiece(monde: Monde, idEcurie: string, type: TypePiece): NiveauSoufflerie {
  const pos = positionPiece(monde, idEcurie, type);
  return pos?.mot === 'en retard' ? 'beaucoup' : pos?.mot === 'en avance' ? 'peu' : 'normale';
}

/** D-246 : niveau de soufflerie et de CFD d'un projet aéro ; même commande pour le joueur et l'IA. */
export const commandeSouffleriePiece: DefinitionCommande = {
  type: 'conception.soufflerie_projet',
  valider(monde, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'] ?? '')] as unknown as ProjetConception | undefined;
    if (!p || !auteurAutorise(monde, c.auteur, p.ecurie)) return 'Projet inconnu ou auteur non autorisé.';
    if (PIECES[p.type as TypePiece]?.pole !== 'aero') return 'Seules les pièces aérodynamiques passent en soufflerie.';
    if (p.fabricationJoursRestants !== undefined) return 'Le projet est déjà en fabrication.';
    return (NIVEAUX_SOUFFLERIE as readonly string[]).includes(String(c.parametres['niveau'])) ? null : 'Niveau : aucune, peu, normale ou beaucoup.';
  },
  appliquer({ monde }, c) {
    const p = table(monde, TABLES.projetsConception)[String(c.parametres['projet'])] as unknown as ProjetConception;
    const niveau = String(c.parametres['niveau']) as NiveauSoufflerie;
    if (niveau === 'normale') delete p.soufflerie; else p.soufflerie = niveau;
    ajouterEvenement(monde, { type: 'conception.soufflerie_projet', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: p.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { projet: p.id, piece: p.type, niveau } });
  },
};

/** Déficit de compréhension (points d'indice) traduit en dixièmes de seconde au tour (message de l'ingénieur, bilan de saison). */
export function dixiemesComprehension(points: number): number {
  return Math.round(points * ECART_VOITURE_PAR_POINT / 100 * COMPREHENSION.tempsTourS * 10);
}

/** D-273 : déficit estimé par l'ingénieur en chef pour la voiture de l'écurie (0 si la voiture est comprise). */
export function deficitEstime(monde: Monde, idEcurie: string): number {
  return (Object.values(table(monde, TABLES.voitures)) as unknown as Voiture[]).find((x) => x.ecurie === idEcurie)?.deficitEstime ?? 0;
}

/** D-273 : fin du programme de compréhension (voiture comprise, budget épuisé, ou décision de l'écurie). */
function arreterProgrammeComprehension(monde: Monde, e: Ecurie, motif: 'compris' | 'budget' | 'decision', auteur?: string): void {
  delete e.programmeComprehension;
  ajouterEvenement(monde, {
    type: 'comprehension.programme', acteurs: [...(auteur ? [{ id: auteur, role: 'auteur' }] : []), { id: e.id, role: 'ecurie' }], importance: e.pilotee ? 2 : 1, visibilite: 'prive',
    contexte: { actif: false, motif },
    ...(e.pilotee ? { texte: motif === 'compris' ? 'Programme de compréhension terminé : la voiture est comprise, la soufflerie retourne aux évolutions.'
      : motif === 'budget' ? 'Programme de compréhension arrêté : le budget de développement ne couvre plus la semaine.' : 'Programme de compréhension arrêté : la soufflerie retourne aux évolutions.' } : {}),
  });
}

/**
 * D-273 : programme de compréhension de la voiture actuelle (même commande pour le joueur et l'IA). Actif : le déficit fond plus vite,
 * une part de la soufflerie et de la CFD quitte les projets de pièces, et l'écurie paie chaque semaine.
 */
export const commandeProgrammeComprehension: DefinitionCommande = {
  type: 'comprehension.programme',
  valider(monde, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || !auteurAutorise(monde, c.auteur, e.id)) return 'Seuls le team principal et le directeur technique décident du programme de compréhension.';
    if (typeof c.parametres['actif'] !== 'boolean') return 'Programme : actif ou non.';
    if (c.parametres['actif'] === true) {
      if (e.programmeComprehension) return 'Le programme de compréhension est déjà en cours.';
      if (deficitEstime(monde, e.id) < COMPREHENSION.seuilCompris) return 'La voiture est déjà comprise : rien à rattraper.';
      if (enveloppeRestante(monde, e.id) < PROGRAMME_COMPREHENSION.coutSemaineMEUR) return 'Le budget de développement de l’année ne couvre pas ce programme.';
    } else if (!e.programmeComprehension) return 'Aucun programme de compréhension en cours.';
    return null;
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie']))!;
    if (c.parametres['actif'] !== true) { arreterProgrammeComprehension(monde, e, 'decision', c.auteur); return; }
    e.programmeComprehension = true;
    ajouterEvenement(monde, {
      type: 'comprehension.programme', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: e.id, role: 'ecurie' }], importance: e.pilotee ? 2 : 1, visibilite: 'prive',
      contexte: { actif: true, estime: deficitEstime(monde, e.id) },
      ...(e.pilotee ? { texte: `Programme de compréhension lancé : ${Math.round(100 * PROGRAMME_COMPREHENSION.partSoufflerie)} % de la soufflerie travaille sur la voiture actuelle, pour ${PROGRAMME_COMPREHENSION.coutSemaineMEUR.toLocaleString('fr-FR')} M€ par semaine.` } : {}),
    });
  },
};

/** D-273 : coût hebdomadaire du programme de compréhension (arrêt si le budget ne suit plus). */
function payerProgrammeComprehension(monde: Monde, e: Ecurie): void {
  if (!e.programmeComprehension) return;
  if (enveloppeRestante(monde, e.id) < PROGRAMME_COMPREHENSION.coutSemaineMEUR) { arreterProgrammeComprehension(monde, e, 'budget'); return; }
  depenser(monde, e.id, PROGRAMME_COMPREHENSION.coutSemaineMEUR);
}

/** Réponse à un dilemme technique : même commande pour le joueur et l'IA. */
export const commandeDilemme: DefinitionCommande = {
  type: 'conception.dilemme',
  valider(monde, c) {
    const d = table(monde, TABLES.dilemmesTechniques)[String(c.parametres['dilemme'] ?? '')] as unknown as DilemmeTechnique | undefined;
    if (!d || !auteurAutorise(monde, c.auteur, d.ecurie)) return 'Dilemme inconnu ou auteur non autorisé.';
    return d.options.includes(String(c.parametres['option'])) ? null : 'Option inconnue.';
  },
  appliquer({ monde }, c) {
    const d = table(monde, TABLES.dilemmesTechniques)[String(c.parametres['dilemme'])] as unknown as DilemmeTechnique;
    resoudre(monde, d, String(c.parametres['option']), c.auteur);
  },
};

/* ===================================================================== Intersaison et réformes */

/** Exécution incertaine d'une reconception (même loi que les projets). */
function aleaExecution(monde: Monde, cle: string, s: number): number {
  return tirageLocal(monde, 'monoplaces.reconception', cle).normale(0, PROJETS.ecartExecution * Math.exp(-s / PROJETS.echelleSavoirExecution));
}

/** D-237 : versions encore utiles d'une écurie (montées sur une voiture, en réserve ou conçues à fabriquer). */
function piecesUtiles(monde: Monde, idEcurie: string): PieceVoiture[] {
  return (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.ecurie === idEcurie && (p.installee || (p.sur?.length ?? 0) > 0 || (p.stock ?? 0) > 0 || p.conceptionSeule))
    .sort((a, b) => (a.id < b.id ? -1 : 1));
}

/** Voiture de l'année suivante (semaine 1) : chaque pièce comble une part de l'écart à sa frontière ; coût d'une voiture neuve. */
export function intersaison(monde: Monde, ecuries: Ecurie[]): void {
  const r = reglementEnVigueur(monde);
  for (const e of ecuries) {
    const gains: Record<string, number> = {};
    // D-237 : toutes les versions encore utiles (voiture 1, voiture 2, réserve, à fabriquer) profitent de la nouvelle voiture.
    for (const p of piecesUtiles(monde, e.id)) {
      const type = p.type as TypePiece;
      if (!(type in PIECES)) continue;
      const s = savoirPiece(monde, e.id, type, r);
      const q = Math.max(PROJETS.progressionMin, INTERSAISON.progression + aleaExecution(monde, `${e.id}|${type}|${monde.date.annee}|inter`, s));
      const avant = p.efficacite;
      p.efficacite = r2(p.efficacite + q * Math.max(0, frontiere(monde, e, type, r) - p.efficacite));
      gains[type] = r2(p.efficacite - avant);
      delete p.abimeeSur; // D-238 : la voiture neuve de l'année repart avec des pièces neuves
    }
    // D-241 (porteur) : la saison commence avec les deux mêmes voitures (version de la voiture 1) et 3 exemplaires de chaque pièce
    // (deux montés, un en réserve) ; la voiture neuve est payée comme avant (conception + exemplaires).
    for (const type of TYPES_PIECES) {
      const p1 = piecesInstallees(monde, e.id, 1).find((x) => x.type === type);
      if (!p1) continue;
      installer(monde, p1);
      for (const x of versions(monde, e.id, type)) x.stock = x.id === p1.id ? FABRICATION.stockDepart : 0;
    }
    invaliderVoitures(monde);
    depenser(monde, e.id, TYPES_PIECES.reduce((a, t) => a + coutTotal(t), 0));
    ajouterEvenement(monde, { type: 'technique.intersaison', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { gains } });
  }
}

/**
 * Reconception à l'entrée d'un nouveau règlement ou d'une évolution mineure : chaque pièce touchée à l'intensité I perd la part I de
 * son avance et repart d'une qualité propre à l'écurie (savoir préparé, exécution), vers SA frontière sous ce règlement (architecture
 * comprise). Absolu : rien ne ramène une écurie vers la moyenne de la grille (fiche §10.4).
 */
export function reconcevoir(monde: Monde, ecuries: Ecurie[], intensites: Record<string, number>, r: Reglement, cle: string, grandeReforme = false): void {
  const coupe = grandeReforme ? parametre(monde, 'reglement.coupeReforme', RECONCEPTION.coupeReforme) : 0;
  for (const e of ecuries) {
    const variations: Record<string, number> = {};
    for (const p of piecesUtiles(monde, e.id)) {
      const type = p.type as TypePiece;
      if (!(type in PIECES)) continue;
      const d = PIECES[type].domaines;
      const I = Math.max(...d.map((x) => intensites[x] ?? 0));
      if (I <= 0) continue;
      const s = savoirPiece(monde, e.id, type, r);
      const qualite = borner(RECONCEPTION.qualiteBase + RECONCEPTION.qualiteSavoir * (1 - Math.exp(-s / FRONTIERE.echelleSavoir)) + aleaExecution(monde, `${e.id}|${type}|${cle}`, s), 0, 1);
      const avant = p.efficacite;
      p.efficacite = r2(Math.max(FRONTIERE.min, FRONTIERE.min + (1 - I) * (p.efficacite - FRONTIERE.min) + I * qualite * (frontiere(monde, e, type, r) - FRONTIERE.min) - I * coupe));
      p.reglement = r.id;
      variations[type] = r2(p.efficacite - avant);
    }
    // Relecture du 26/11/2026 : une pièce déjà conçue (en fabrication) sous l'ancien règlement subit la même variation que la pièce montée ;
    // sinon elle arrivait après la réforme avec une efficacité d'avant la réforme (ni perte d'intensité ni coupe).
    for (const q of projets(monde, e.id)) {
      const dv = variations[q.type];
      if (q.fabricationJoursRestants !== undefined && q.efficacite !== undefined && dv !== undefined) q.efficacite = r2(Math.max(FRONTIERE.min, q.efficacite + dv));
    }
    invaliderVoitures(monde);
    ajouterEvenement(monde, {
      type: 'technique.reconception', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { cle, reglement: r.id, variations, architecture: e.architectures?.[r.id] ?? null },
    });
  }
}

/** Architecture retenue par une écurie qui n'a rien choisi : la famille qu'elle perçoit comme la meilleure (jugement de son DT). */
export function architectureRecommandee(monde: Monde, idEcurie: string, r: Reglement): string | undefined {
  const percu = paysagePercu(monde, idEcurie, r);
  return Object.entries(percu).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))[0]?.[0];
}

/** À l'entrée en vigueur d'une réforme : chaque écurie sans choix prend la recommandation de son directeur technique. */
export function fixerArchitectures(monde: Monde, ecuries: Ecurie[], r: Reglement): void {
  if (!paysage(monde, r).familles.length) return;
  for (const e of ecuries) {
    if (e.architectures?.[r.id]) continue;
    const f = architectureRecommandee(monde, e.id, r);
    if (f) (e.architectures ??= {})[r.id] = f;
  }
}

/* ===================================================================== Décisions (IA et délégation) */

/** Meilleur projet perçu pour une pièce : concept candidat et gain estimé (% de temps au tour, positif = plus rapide). */
export function meilleurProjet(monde: Monde, e: Ecurie, type: TypePiece, circuits: Circuit[]): { concept: number; gain: number } {
  // D-321 : le gain se compte à partir de la version déjà en route (si elle existe), pas de la pièce montée.
  // (avecPiece remplace la pièce montée : la nouvelle version se pose sur la voiture actuelle, on la compare à la voiture avec la version en route.)
  const c0 = referenceProjet(monde, e, type).concept;
  const base = parametresVoiture(monde, e);
  const sans = ecartMoyen(voitureDeReference(monde, e, type, base), circuits);
  let best = { concept: c0, gain: -Infinity };
  for (const c of [...new Set([c0, c0 - IA_CONCEPTION.pasConcept, c0 + IA_CONCEPTION.pasConcept].map((x) => r2(borner(x, -1, 1))))]) {
    const gain = sans - ecartMoyen(avecPiece(monde, e, type, efficaciteAttendue(monde, e, type, c), c, base), circuits);
    if (gain > best.gain) best = { concept: c, gain };
  }
  return best;
}

/** Décisions hebdomadaires : remplir les équipes libres avec le projet au meilleur gain estimé par million (même règle pour tous). */
export function decisionsConception(monde: Monde, commander: Commander): void {
  const circuits = circuitsAVenir(monde);
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    if (e.statut !== 'active' || (e.pilotee && !e.delegationRecherche)) continue;
    const auteur = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && (p.poste === 'directeur_technique' || p.poste === 'team_principal'));
    if (!auteur) continue;
    // Phase 12b : rythme des projets selon la fatigue du pôle et l'enjeu (repos d'une équipe épuisée, intensif pour une écurie qui
    // joue le titre ou un directeur technique audacieux, si l'équipe est fraîche).
    const dt = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((x) => x.statut === 'actif' && x.ecurie === e.id && x.poste === 'directeur_technique');
    const enjeu = forceEcurie(monde, e.id) >= IA_RYTHME.forcePretendant || (dt?.traits['risque'] ?? 10) >= IA_RYTHME.risqueAudacieux;
    for (const p of projets(monde, e.id)) {
      if (p.fabricationJoursRestants !== undefined) continue;
      const f = fatiguePole(monde, e.id, PIECES[p.type as TypePiece].pole as Pole);
      // Coup de collier pour finir une pièce (les dernières semaines), si l'équipe n'est pas déjà fatiguée ; repos d'une équipe épuisée.
      const finProche = p.joursRestants <= IA_RYTHME.joursFinProjet;
      // Le surcoût de l'intensif se paie chaque semaine : l'IA ne le choisit que si l'enveloppe couvre le pire cas (équipe épuisée, ×2) pour
      // le reste du projet ; sinon le plafond peut être dépassé de quelques centaines de milliers d'euros (test « aucun dépassement »).
      const surcoutMax = FATIGUE.surcout * p.coutMEUR * Math.min(1, Math.max(0, p.joursRestants) / p.joursTotal) * 2;
      const intensifPayable = enveloppeRestante(monde, e.id) >= surcoutMax;
      const voulu = f >= IA_RYTHME.fatigueRepos ? 'allege' : intensifPayable && ((finProche && f < IA_RYTHME.fatigueFinProjet) || (f < IA_RYTHME.fatigueIntensif && enjeu)) ? 'intensif' : 'normal';
      if (rythmeDe(p) !== voulu) commander({ type: 'conception.rythme', auteur: auteur.id, parametres: { projet: p.id, rythme: voulu } });
    }
    const voulue = partSouffleriePolitique(monde, e);
    if ((e.souffleriePartRecherche ?? SOUFFLERIE.partRechercheDefaut) !== voulue) commander({ type: 'conception.soufflerie', auteur: auteur.id, parametres: { ecurie: e.id, partRecherche: voulue } });
    decisionsRechercheIA(monde, e, auteur.id, commander);
    // D-273 : programme de compréhension quand l'ingénieur en chef estime le déficit important (arrêt automatique une fois compris).
    if (!e.programmeComprehension && deficitEstime(monde, e.id) >= PROGRAMME_COMPREHENSION.seuilIA && enveloppeRestante(monde, e.id) >= PROGRAMME_COMPREHENSION.coutSemaineMEUR)
      commander({ type: 'comprehension.programme', auteur: auteur.id, parametres: { ecurie: e.id, actif: true } });
    // D-246 : l'IA suit le conseil de son responsable aéro, projet par projet (mêmes commandes que le joueur).
    for (const p of projetsAero(projets(monde, e.id))) {
      const voulu = conseilSoufflerie(monde, p);
      if ((p.soufflerie ?? 'normale') !== voulu) commander({ type: 'conception.soufflerie_projet', auteur: auteur.id, parametres: { projet: p.id, niveau: voulu } });
    }
    const enCoursListe = projets(monde, e.id);
    const libres = (['aero', 'conception'] as Pole[]).filter((pole) => enCoursListe.filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined).length < emplacements(monde, e.id, pole));
    // L'IA garde de quoi payer ses programmes de recherche quand ils ne sont pas encore lancés (début de partie) : sinon les projets
    // du début d'année consomment l'argent de la recherche et le plafond est dépassé.
    const fiIA = (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((x) => x.ecurie === e.id);
    // Audit v1.26 (3-a) : depuis D-242, la recherche passe par des projets payés à leur lancement ; sans programmes (paramètre
    // `recherche.programmes` à 0), plus rien à mettre de côté. Avant, l'IA gardait ≈ 45 % de son budget pièces en réserve pour des
    // programmes qui n'existent plus, et cessait de développer dès que l'enveloppe passait sous ce montant.
    const avecProgrammes = parametre(monde, 'recherche.programmes', 0) > 0;
    const reserve = avecProgrammes ? Math.max(0, 2 * (IA_RECHERCHE.partDefaut + IA_RECHERCHE.partAudace / 2) - partRecherche(monde, e.id)) * (fiIA ? budgetDeveloppementUtile(monde, e.id) : 0) : 0; // réserve sur l'argent réellement utilisable (rapport de joueur externe)
    // D-245 : une petite réserve pour les éléments mécaniques hors quota (moteur, électrique, boîte).
    const disponible = () => enveloppeRestante(monde, e.id) - reserve - (usureActive(monde) ? MECANIQUE.reserveIAMEUR : 0);
    if (!libres.length || disponible() < Math.min(...TYPES_PIECES.map(coutTotal))) continue;
    const enCours = new Set(enCoursListe.map((p) => p.type));
    const f = tirageLocal(monde, 'monoplaces.ia', e.id, monde.date.annee, monde.date.semaine);
    // D-260 (B) : erreurs de développement du personnel selon la compétence de conception du pôle (IA_ERREURS).
    const erreurs = e.id === IA_ERREURS.ecurieExemptee ? 0 : parametre(monde, 'ia.erreurs', IA_ERREURS.intensite);
    const poidsCompetence = parametre(monde, 'ia.erreursCompetence', IA_ERREURS.poidsCompetence);
    const facteurErreur = (t: TypePiece) => erreurs * (poidsCompetence * borner((IA_ERREURS.competenceSansErreur - competence(monde, e.id, PIECES[t].pole as Pole)) / IA_ERREURS.etendue, 0, 1)
      + (1 - poidsCompetence) * IA_ERREURS.facteurUniforme);
    const candidats = TYPES_PIECES.filter((t) => !enCours.has(t) && libres.includes(PIECES[t].pole as Pole)).map((t) => {
      const best = meilleurProjet(monde, e, t, circuits);
      const fe = facteurErreur(t);
      const concept = fe > 0 && f.chance(IA_ERREURS.probaConcept * fe) ? r2(borner(best.concept + (f.chance(0.5) ? 1 : -1) * IA_ERREURS.decalageConcept, -1, 1)) : best.concept;
      return { t, gain: best.gain, concept, ideal: best.concept, bruit: f.normale(0, IA_CONCEPTION.alea) + (fe > 0 ? f.normale(0, IA_ERREURS.ecartGain * fe) : 0) };
    })
      .map((x) => ({ ...x, score: (x.gain + x.bruit) / coutTotal(x.t, facteurPaquet(monde)) })).sort((a, b) => b.score - a.score);
    for (const x of candidats) {
      if (x.gain < IA_CONCEPTION.gainMin || disponible() < coutTotal(x.t, facteurPaquet(monde))) continue;
      // D-261 : l'IA tente une évolution ambitieuse (mêmes règles que le joueur).
      // D-273 : selon l'espérance du pari (même information que l'écran du joueur), avec une part de hasard.
      const pari = parametre(monde, 'pari.actif', 1) > 0 && tirageLocal(monde, 'monoplaces.pari', e.id, x.t, monde.date.annee, monde.date.semaine)
        .chance(borner(PARI_EVOLUTION.iaBase + PARI_EVOLUTION.iaPente * (esperancePari(monde, e.id, PIECES[x.t].pole as Pole) / PARI_EVOLUTION.facteurDuree - 1), PARI_EVOLUTION.iaMin, PARI_EVOLUTION.iaMax));
      const prm = { ecurie: e.id, type: x.t, concept: x.concept, ...(pari ? { ambitieux: true } : {}) };
      if (motifRefusProjet(monde, auteur.id, prm)) continue;
      commander({ type: 'conception.lancer', auteur: auteur.id, parametres: prm });
      // D-260 (B) : l'erreur de concept du personnel se voit (porteur : sinon le joueur ne comprend pas pourquoi une écurie stagne).
      // Volumes bornés : le texte n'est écrit que pour l'écurie du joueur (domaine délégué) ; le contexte suffit pour l'IA.
      if (x.concept !== x.ideal) {
        const def = PIECES[x.t];
        const lib = (c: number) => (c > 0.05 ? def.conceptPlus : c < -0.05 ? def.conceptMoins : 'concept équilibré');
        ajouterEvenement(monde, {
          type: 'conception.erreur_concept', acteurs: [{ id: auteur.id, role: 'auteur' }, { id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive',
          contexte: { piece: x.t, concept: x.concept, ideal: x.ideal, cause: 'competence_pole' },
          ...(e.pilotee ? { texte: `${def.libelle} : votre directeur technique a misé sur « ${lib(x.concept)} », alors que les ingénieurs estimaient « ${lib(x.ideal)} » plus rentable. Vous pouvez reprendre la main sur la conception pour décider vous-même.` } : {}),
        });
      }
    }
  }
}

/**
 * D-242 — IA (et directeur technique délégué) : emplacements consacrés à la recherche selon le moment de la saison (la conception d'abord,
 * puis la voiture suivante), +1 pour une écurie distancée ou une réforme qui entre en vigueur la saison suivante, −1 pour un prétendant
 * avant la fin de saison. Horizon : la réforme à venir (annoncée ou proposée), sinon la saison suivante. Pièce : la plus touchée par la
 * réforme, sinon au jugement (tirage propre à l'écurie).
 */
/**
 * D-318 (audit v1.74, point 4) — conseil de recherche : nombre de projets de recherche par pôle que l'IA (et le directeur technique
 * délégué) consacrerait en ce moment, horizon et pièces les plus touchées par la réforme annoncée. Lu par l'IA et par l'écran du joueur
 * (assistant de conception, écran Recherche) : même règle, mêmes informations.
 */
export function rechercheConseillee(monde: Monde, idEcurie: string): { horizon: string; reforme?: Reglement; parPole: number; pieces: TypePiece[] } {
  const R = RECHERCHE_PROJETS, sem = monde.date.semaine;
  const futur = reglementAnnonce(monde);
  const reforme = futur && futur.debut > monde.date.annee ? futur : undefined;
  const force = forceEcurie(monde, idEcurie);
  let cible = R.emplacementsIA[sem < R.semaineMilieu ? 0 : sem < R.semaineFin ? 1 : 2]!;
  if (force <= IA_RECHERCHE.forceDistancee || (futur && futur.debut === monde.date.annee + 1)) cible++;
  if (force >= IA_RECHERCHE.forcePretendant && sem < R.semaineFin) cible--;
  const touche = (t: TypePiece) => (reforme ? PIECES[t].domaines.reduce((a, d) => a + (reforme.intensites[d] ?? 0), 0) : 0);
  const pieces = reforme ? [...TYPES_PIECES].filter((t) => touche(t) > 0).sort((a, b) => touche(b) - touche(a) || (a < b ? -1 : 1)) : [];
  return { horizon: reforme ? reforme.id : 'suivante', ...(reforme ? { reforme } : {}), parPole: Math.max(0, cible), pieces };
}

function decisionsRechercheIA(monde: Monde, e: Ecurie, auteur: string, commander: Commander): void {
  const conseil = rechercheConseillee(monde, e.id);
  const futur = conseil.reforme;
  const horizon = conseil.horizon;
  const cible = conseil.parPole;
  const f = tirageLocal(monde, 'recherche.projets', e.id, monde.date.annee, monde.date.semaine);
  for (const pole of ['aero', 'conception'] as Pole[]) {
    const max = Math.max(0, Math.min(emplacements(monde, e.id, pole), cible));
    const liste = projets(monde, e.id).filter((p) => PIECES[p.type as TypePiece].pole === pole && p.fabricationJoursRestants === undefined);
    let n = liste.filter((p) => p.recherche).length;
    const occupes = new Set(liste.map((p) => p.type));
    const candidats = TYPES_PIECES.filter((t) => PIECES[t].pole === pole && !occupes.has(t))
      .map((t) => ({ t, score: f.suivant() + (futur && horizon === futur.id ? PIECES[t].domaines.reduce((a, d) => a + (futur.intensites[d] ?? 0), 0) : 0) }))
      .sort((a, b) => b.score - a.score || (a.t < b.t ? -1 : 1));
    for (const c of candidats) {
      if (n >= max || liste.length + n - liste.filter((p) => p.recherche).length >= emplacements(monde, e.id, pole)) break;
      const prm = { ecurie: e.id, type: c.t, concept: 0, recherche: horizon };
      if (motifRefusProjet(monde, auteur, prm)) continue;
      commander({ type: 'conception.lancer', auteur, parametres: prm });
      n++;
    }
  }
}

/** Règlement visé par le choix d'architecture : annoncé, sinon le premier proposé. */
export function reglementAChoisir(monde: Monde): Reglement | undefined {
  return reglementAnnonce(monde);
}

/* ===================================================================== File d'attente des projets (bilan joueur n°2) */

/** Validation d'une modification de la file d'attente : ajouter (pièce, concept, essais), retirer (rang), vider. */
export function motifRefusFile(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const e = ecurieDe(monde, String(prm['ecurie'] ?? ''));
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  if (!auteurAutorise(monde, auteur, e.id)) return 'Seuls le team principal et le directeur technique décident des projets.';
  const file = e.fileProjets ?? [];
  const action = prm['action'];
  if (action === 'vider') return null;
  if (action === 'retirer') {
    const i = prm['rang'];
    return typeof i === 'number' && Number.isInteger(i) && i >= 0 && i < file.length ? null : 'Projet de la file inconnu.';
  }
  if (action !== 'ajouter') return 'Action : ajouter, retirer ou vider.';
  if (file.length >= FILE_PROJETS.tailleMax) return `La file d’attente est pleine (${FILE_PROJETS.tailleMax} projets).`;
  const type = String(prm['type'] ?? '');
  if (!(TYPES_PIECES as readonly string[]).includes(type)) return 'Pièce inconnue.';
  if (file.some((x) => x.type === type)) return 'Cette pièce est déjà dans la file.';
  const concept = prm['concept'];
  if (typeof concept !== 'number' || !Number.isFinite(concept) || concept < -1 || concept > 1) return 'Concept entre −1 et +1.';
  const essais = prm['essais'];
  if (essais !== undefined && essais !== 'normaux' && essais !== 'renforces') return 'Essais : normaux ou renforcés.';
  if (prm['ambitieux'] !== undefined && typeof prm['ambitieux'] !== 'boolean') return 'Ambitieux : oui ou non.';
  return null;
}

export const commandeFileProjets: DefinitionCommande = {
  type: 'conception.file',
  valider: (monde, c) => motifRefusFile(monde, c.auteur, c.parametres),
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie']))!;
    const file = (e.fileProjets ??= []);
    const action = c.parametres['action'];
    if (action === 'vider') file.length = 0;
    else if (action === 'retirer') file.splice(Number(c.parametres['rang']), 1);
    else file.push({ type: String(c.parametres['type']), concept: r2(Number(c.parametres['concept'])), ...(c.parametres['essais'] === 'renforces' ? { essais: 'renforces' as const } : {}), ...(c.parametres['ambitieux'] === true ? { ambitieux: true as const } : {}) });
    if (!file.length) delete e.fileProjets;
  },
};

/**
 * Chaque semaine : lance, dans l'ordre, les projets de la file d'attente que la validation ordinaire accepte (mêmes règles qu'un lancement
 * à la main, au nom du team principal). Un projet encore refusé (équipe occupée, pièce déjà en cours, budget) attend son tour.
 */
export function lancerFileProjets(monde: Monde): void {
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    if (e.statut !== 'active' || !e.fileProjets?.length) continue;
    const tp = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && p.poste === 'team_principal');
    if (!tp) continue;
    for (let i = 0; i < e.fileProjets.length;) {
      const x = e.fileProjets[i]!;
      const prm = { ecurie: e.id, type: x.type, concept: x.concept, ...(x.essais ? { essais: x.essais } : {}), ...(x.ambitieux ? { ambitieux: true } : {}) };
      if (motifRefusProjet(monde, tp.id, prm)) { i++; continue; }
      const projet = lancerProjet(monde, tp.id, prm);
      const ev = projet.evenement ? monde.evenements[projet.evenement] : undefined;
      if (ev) ev.contexte = { ...ev.contexte, fileAttente: true };
      e.fileProjets.splice(i, 1);
    }
    if (!e.fileProjets.length) delete e.fileProjets;
  }
}

/* ===================================================================== D-261, piste 2 : compréhension de la voiture */

/** Corrélation moyenne des deux pôles (aéro, conception) : capacité de l'équipe à comprendre sa voiture. */
function correlationEquipe(monde: Monde, idEcurie: string): number {
  return (correlation(monde, idEcurie, 'aero') + correlation(monde, idEcurie, 'conception')) / 2;
}

/** Semaine 1 : déficit de compréhension caché de la voiture de l'année (paramètre `comprehension.actif`). */
export function tirerComprehension(monde: Monde, ecuries: Ecurie[]): void {
  if (parametre(monde, 'comprehension.actif', 1) <= 0) return;
  const C = COMPREHENSION, r = reglementEnVigueur(monde);
  const reforme = r && r.debut === monde.date.annee ? C.facteurReforme : 1;
  for (const e of ecuries) {
    const v = (Object.values(table(monde, TABLES.voitures)) as unknown as Voiture[]).find((x) => x.ecurie === e.id);
    if (!v) continue;
    const echelle = parametre(monde, 'comprehension.echelle', 1); // laboratoire : amplitude du déficit
    const brut = Math.max(0, tirageLocal(monde, 'monoplaces.comprehension', e.id, monde.date.annee).normale(C.moyenne * echelle, C.ecart * echelle));
    // D-273 : plafonné (un mauvais tirage coûte quelques places en début de saison, plus une saison entière).
    const d = r2(Math.min(reforme > 1 ? C.plafondReforme : C.plafond, brut * reforme * Math.max(0, 1 - C.reductionParPoint * (correlationEquipe(monde, e.id) - 12))));
    v.deficitComprehension = d;
    // L'ingénieur en chef n'annonce qu'une estimation, d'autant plus juste que l'équipe est compétente (texte pour l'écurie du joueur).
    const cor = correlationEquipe(monde, e.id);
    const bruit = borner(C.bruitEstimation - C.bruitParPoint * (cor - 12), C.bruitMin, C.bruitMax);
    const estime = Math.max(0, d * (1 + tirageLocal(monde, 'monoplaces.comprehension', e.id, monde.date.annee, 'estimation').normale(0, bruit)));
    // D-273 : l'estimation est gardée (le joueur la revoit à l'écran, l'IA décide du programme de compréhension avec elle).
    if (estime > 0) v.deficitEstime = r2(estime); else delete v.deficitEstime;
    const dixiemes = dixiemesComprehension(estime);
    ajouterEvenement(monde, {
      type: 'voiture.comprehension', acteurs: [{ id: e.id, role: 'ecurie' }], importance: e.pilotee ? 2 : 1, visibilite: 'prive',
      contexte: { deficit: d, estime: r2(estime), reforme: reforme > 1, correlation: r2(cor) },
      ...(e.pilotee ? { texte: dixiemes >= 1
        ? `Ingénieur en chef : « Nous ne comprenons pas encore la voiture. Il y a environ ${dixiemes} dixième${dixiemes > 1 ? 's' : ''} au tour à récupérer au fil des courses. »${estime >= PROGRAMME_COMPREHENSION.seuilIA ? ' Un programme de compréhension (onglet Voiture) peut accélérer le rattrapage, au détriment des évolutions : des points gagnés cette saison, autant perdus la suivante.' : ''}`
        : 'Ingénieur en chef : « La voiture se comporte comme prévu, nous la comprenons bien. »' } : {}),
    });
  }
  invaliderVoitures(monde);
}

/** Après chaque Grand Prix : le déficit fond selon la compétence de l'équipe. */
export function fondreComprehension(monde: Monde): void {
  if (parametre(monde, 'comprehension.actif', 1) <= 0) return;
  const C = COMPREHENSION;
  for (const v of Object.values(table(monde, TABLES.voitures)) as unknown as Voiture[]) {
    if (!v.deficitComprehension) continue;
    const avant = v.deficitComprehension;
    const e0 = ecurieDe(monde, v.ecurie);
    // D-273 : le programme de compréhension fait fondre le déficit plus vite.
    const fonte = borner(C.fonteBase + C.fonteParPoint * (correlationEquipe(monde, v.ecurie) - 12), C.fonteMin, C.fonteMax) * (e0?.programmeComprehension ? PROGRAMME_COMPREHENSION.facteurFonte : 1);
    v.deficitComprehension = avant * (1 - fonte) < 0.01 ? 0 : r2(avant * (1 - fonte));
    if (v.deficitEstime !== undefined) { if (v.deficitComprehension > 0) v.deficitEstime = r2(v.deficitEstime * (1 - fonte)); else delete v.deficitEstime; }
    if (e0?.programmeComprehension && v.deficitComprehension < C.seuilCompris) arreterProgrammeComprehension(monde, e0, 'compris');
    if (avant >= C.seuilCompris && v.deficitComprehension < C.seuilCompris) {
      const e = ecurieDe(monde, v.ecurie);
      ajouterEvenement(monde, {
        type: 'voiture.comprehension_progres', acteurs: [{ id: v.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
        contexte: { deficit: v.deficitComprehension, fonte: r2(fonte) },
        ...(e?.pilotee ? { texte: 'Ingénieur en chef : « Nous comprenons maintenant la voiture : le retard du début de saison est presque rattrapé. »' } : {}),
      });
    }
  }
  invaliderVoitures(monde);
}
