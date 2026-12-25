/**
 * Cycle de vie des personnages — phase 6a (docs/systemes/phase-6a-cycle-de-vie.md, D-100, D-101).
 *
 * - Toutes les 4 semaines : progression, plateau ou déclin de chaque compétence, selon le profil de carrière caché,
 *   la nature de la compétence, le temps de jeu, l'encadrement, un mentor, la motivation et le travail personnel.
 * - Une fois par an : déclics et stagnations (révision rare du potentiel), expérience, bilan, retraites, abandons
 *   des jeunes qui n'ont pas percé (D-101), retours, reconversions.
 * - En intersaison : nouvelle cohorte de jeunes pilotes et de jeunes ingénieurs.
 */

import { posteEnMots } from '../../core/textes';
import {
  ABANDON_AGE_MIN, ABANDON_AGE_QUASI_CERTAIN, ABANDON_JEUNES, ABANDON_PROBABILITE_MAX, ALEA_PROGRESSION, ARCHETYPES, DECLIC, DECLIN, ENCADREMENT,
  ANNONCE_RETRAITE, MENTOR, MOTIVATION_PROGRESSION, NATURE_COMPETENCE, NATURES, PROGRESSION_PLATEAU, RECONVERSION, RETOUR, RETRAITE, STAGNATION, TAUX_PROGRESSION,
  TEMPS_DE_JEU, TRAVAIL, ARCHIVAGE,
} from '../../balance/carriere';
import { COMPETENCES_TRANSVERSALES } from '../../balance/personnages';
import { TEMPS_DE_JEU_BAQUET_JUNIOR } from '../../balance/juniors';
import { ajouterEvenement } from '../../core/evenements';
import { tirageLocal, type Moteur, type Systeme } from '../../core/moteur';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { genererCohorte } from '../../generation/construction';
import { TABLES, type Contrat, type EcurieJunior, type Installation, type Palmares, type Personne, type PersonneArchivee, type Poste, type Saison } from '../../model/types';
import { lireEvenement, relation, souvenirsDe } from '../memoire';
import { liberer, postesVacants, pourvoirPostes } from '../humain/contrats';
import { ecuriesActives } from '../saison/performance';
import { niveauEffectif } from '../economie/infrastructures';
import { changerMetier, competencesMetier, niveauCarriere, plafondCompetence } from './profil';
import { facteurExperience } from './performance';

export * from './profil';
export * from './estimation';
export * from './performance';

const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const r2 = (x: number) => Math.round(x * 100) / 100;
/** Semaine des décisions de fin de carrière : juste après la fin de saison, avant les fins de contrat (semaine 50). */
const SEMAINE_BILAN_CARRIERE = 49;
/** Semaine de la nouvelle cohorte (intersaison). */
const SEMAINE_COHORTE = 2;

const personnes = (m: Monde) => idsTries(table(m, TABLES.personnes)).map((id) => table(m, TABLES.personnes)[id] as unknown as Personne);
const ageExact = (m: Monde, p: Personne) => m.date.annee - p.anneeNaissance + m.date.semaine / 52;
const estPilote = (p: Personne) => p.poste.startsWith('pilote');

/* ---------------------------------------------------------------- Environnement */

function tempsDeJeu(p: Personne, anneeCourante: number): number {
  if (estPilote(p)) {
    if (p.statut === 'actif') return TEMPS_DE_JEU[p.poste === 'pilote_titulaire' ? 'pilote_titulaire' : 'pilote_reserve']!;
    // Phase 6b : un baquet junior de la saison donne un temps de jeu proche de celui d'un titulaire.
    if (p.junior && p.junior.annee >= anneeCourante) return TEMPS_DE_JEU_BAQUET_JUNIOR;
    return p.poste === 'pilote_junior' ? TEMPS_DE_JEU['junior']! : TEMPS_DE_JEU['pilote_libre']!;
  }
  return p.statut === 'actif' ? TEMPS_DE_JEU['personnel_actif']! : TEMPS_DE_JEU['personnel_libre']!;
}

/** Qualité de l'encadrement (0 à 1) : installations et chef direct, selon le métier. Libres : encadrement moyen-faible. */
function qualiteEncadrement(p: Personne, equipe: Personne[], installations: Map<string, number>, ecuriesJuniors?: Map<string, number>): number {
  // Phase 6b : un jeune en baquet junior est encadré par son écurie junior.
  if (p.statut === 'libre' && p.junior && ecuriesJuniors) return (ecuriesJuniors.get(p.junior.ecurie) ?? 10) / 20;
  if (p.statut !== 'actif' || !p.ecurie) return 0.35;
  const inst = (type: string) => installations.get(`${p.ecurie}:${type}`) ?? 0.5;
  const chef = (poste: string, comp: string) => (equipe.find((x) => x.poste === poste)?.competences[comp] ?? 10) / 20;
  return estPilote(p)
    ? (inst('simulateur') + chef('directeur_sportif', 'gestionPilotes')) / 2
    : (inst('centre_recherche') + chef('directeur_technique', 'visionTechnique')) / 2;
}

/** D-342 : un mentorat en cours (mentor, intensité de 0 à 1, rivalité qui l'atténue). */
export interface Mentorat { mentor: Personne; intensite: number; rivaux: boolean }

const experienceMentor = (m: Personne) => (estPilote(m) ? m.carriere?.saisonsF1 : m.carriere?.saisonsActives) ?? 0;

/** Rivalité : souvenir négatif de l'élève envers le mentor, ou (entre pilotes) élève devant le mentor au dernier championnat. */
function sontRivaux(monde: Monde, p: Personne, m: Personne): boolean {
  if (souvenirsDe(monde, p.id).some((s) => s.cible === m.id && s.ressenti < 0 && MENTOR.etiquettesRivalite.includes(s.etiquette))) return true;
  if (!estPilote(p)) return false;
  const s = table(monde, TABLES.saisons)[`ssn_${monde.date.annee - 1}`] as unknown as Saison | undefined;
  const lp = s?.pilotes.find((x) => x.pilote === p.id), lm = s?.pilotes.find((x) => x.pilote === m.id);
  return !!lp && !!lm && lp.points > lm.points;
}

/** Intensité (0 à 1) d'un mentor possible pour p, avant rivalité (balance/carriere.ts, MENTOR). */
export function intensiteMentorat(monde: Monde, p: Personne, m: Personne): number {
  const affinite = Math.min(1, Math.max(Math.max(0, parametre(monde, 'mentor.seuilAffinite', MENTOR.seuilAffinite)), relation(monde, p.id, m.id).affinite));
  const transmettre = ((m.traits['sociabilite'] ?? 10) + (m.competences['leadership'] ?? 10)) / 40;
  return (Math.min(1, experienceMentor(m) / MENTOR.saisonsPleines) + transmettre + affinite) / 3;
}

/**
 * Mentor de p dans son équipe (D-342) : un aîné plus fort, de la même famille de métiers, expérimenté, avec qui la relation est bonne ;
 * le plus intense s'il y en a plusieurs.
 */
export function mentorDe(monde: Monde, p: Personne, equipe: Personne[]): Mentorat | undefined {
  const niveau = niveauCarriere(p);
  let meilleur: Mentorat | undefined;
  for (const m of equipe) {
    if (m.id === p.id || estPilote(m) !== estPilote(p) || m.anneeNaissance >= p.anneeNaissance) continue;
    if (niveauCarriere(m) < niveau + MENTOR.ecartNiveau || experienceMentor(m) < MENTOR.saisonsMin) continue;
    // Laboratoire : `mentor.seuilAffinite` remplace le seuil (mesure D-342 : l'affinité entre coéquipiers reste presque toujours proche de 0).
    if (relation(monde, p.id, m.id).affinite < parametre(monde, 'mentor.seuilAffinite', MENTOR.seuilAffinite)) continue;
    const rivaux = sontRivaux(monde, p, m);
    const intensite = intensiteMentorat(monde, p, m) * (rivaux ? MENTOR.facteurRivalite : 1);
    if (!meilleur || intensite > meilleur.intensite || (intensite === meilleur.intensite && m.id < meilleur.mentor.id)) meilleur = { mentor: m, intensite, rivaux };
  }
  return meilleur;
}

/** Palier affiché d'un mentorat (fort, moyen, faible). */
export const palierMentorat = (intensite: number) => MENTOR.paliers.find((x) => intensite >= x.min)?.libelle ?? 'faible';

/** Ancienne règle (laboratoire, `mentor.gradue` = 0) : un aîné plus fort, en bonne relation ; tout ou rien. */
function aUnMentorFixe(monde: Monde, p: Personne, equipe: Personne[]): boolean {
  const niveau = niveauCarriere(p);
  return equipe.some((m) => m.id !== p.id && estPilote(m) === estPilote(p) && m.anneeNaissance < p.anneeNaissance
    && niveauCarriere(m) >= niveau + MENTOR.ecartNiveau && relation(monde, p.id, m.id).affinite >= MENTOR.seuilAffinite);
}

/**
 * Multiplicateur de progression dû au mentor, et suivi du couple mentor–élève (D-342) : début et fin sont des faits (pilotes seulement,
 * volume borné : un mentor par personne), le début laisse un souvenir « soutien » chez l'élève.
 */
function effetMentor(monde: Monde, p: Personne, equipe: Personne[]): number {
  if (parametre(monde, 'mentor.gradue', 1) <= 0) return aUnMentorFixe(monde, p, equipe) ? 1 + MENTOR.bonusFixe : 1;
  const k = p.carriere!;
  const mt = mentorDe(monde, p, equipe);
  if ((mt?.mentor.id ?? undefined) !== k.mentor) {
    const ancien = k.mentor ? table(monde, TABLES.personnes)[k.mentor] as unknown as Personne | undefined : undefined;
    if (ancien && estPilote(p)) {
      const motif = ancien.statut !== 'actif' || ancien.ecurie !== p.ecurie ? 'depart'
        : niveauCarriere(ancien) < niveauCarriere(p) + MENTOR.ecartNiveau ? 'depasse'
          : sontRivaux(monde, p, ancien) ? 'rivalite' : 'relation';
      const libelles: Record<string, string> = { depart: 'ils ne sont plus coéquipiers', depasse: 'l’élève a rattrapé le maître', rivalite: 'la rivalité a pris le dessus', relation: 'leur relation s’est dégradée' };
      ajouterEvenement(monde, {
        type: 'carriere.mentorat_fin', acteurs: [{ id: p.id, role: 'eleve' }, { id: ancien.id, role: 'mentor' }], importance: 1, visibilite: 'prive',
        contexte: { motif }, texte: `${ancien.prenom} ${ancien.nom} n’encadre plus ${p.prenom} ${p.nom} : ${libelles[motif]}.`,
      });
    }
    if (mt) {
      k.mentor = mt.mentor.id;
      if (estPilote(p)) {
        const ev = ajouterEvenement(monde, {
          type: 'carriere.mentorat_debut', acteurs: [{ id: p.id, role: 'eleve' }, { id: mt.mentor.id, role: 'mentor' }, ...(p.ecurie ? [{ id: p.ecurie, role: 'organisation' }] : [])],
          importance: 2, visibilite: 'prive', contexte: { intensite: Math.round(mt.intensite * 100) / 100 },
          texte: `${mt.mentor.prenom} ${mt.mentor.nom} prend ${p.prenom} ${p.nom} sous son aile (mentorat ${palierMentorat(mt.intensite)}).`,
        });
        lireEvenement(monde, p.id, mt.mentor.id, 'soutien', ev.id, { facteur: 0.5 });
      }
    } else delete k.mentor;
  }
  return mt ? 1 + MENTOR.bonusMax * mt.intensite : 1;
}

/** Qualité des écuries juniors extraite de l'index (clés « junior:<id> »). */
function juniorsQualite(index: Map<string, number>): Map<string, number> {
  const res = new Map<string, number>();
  for (const [k, v] of index) if (k.startsWith('junior:')) res.set(k.slice(7), v);
  return res;
}

/** Niveau effectif (0 à 1) des installations, indexé par « écurie:type » (calculé une fois par période). */
export function indexInstallations(monde: Monde): Map<string, number> {
  const res = new Map<string, number>();
  for (const i of Object.values(table(monde, TABLES.installations)) as unknown as Installation[]) res.set(`${i.ecurie}:${i.type}`, niveauEffectif(i) / 10);
  // Phase 6b : qualité des écuries juniors (clé = identifiant de l'écurie junior).
  for (const e of Object.values(table(monde, TABLES.ecuriesJuniors)) as unknown as EcurieJunior[]) res.set(`junior:${e.id}`, e.qualite);
  return res;
}

/* ---------------------------------------------------------------- Progression (toutes les 4 semaines) */

export function faireProgresser(monde: Monde, p: Personne, equipe: Personne[], installations = indexInstallations(monde)): void {
  const k = p.carriere;
  if (!k) return;
  const age = ageExact(monde, p);
  const env = tempsDeJeu(p, monde.date.annee) * (ENCADREMENT.min + ENCADREMENT.amplitude * Math.sqrt(qualiteEncadrement(p, equipe, installations, juniorsQualite(installations))))
    * effetMentor(monde, p, equipe)
    * (MOTIVATION_PROGRESSION.min + MOTIVATION_PROGRESSION.amplitude * (p.etat.motivation / 100));
  const travail = TRAVAIL.min + TRAVAIL.amplitude * (((p.traits['professionnalisme'] ?? 10) + (p.traits['remiseEnQuestion'] ?? 10)) / 40);
  const frein = TRAVAIL.freinDeclin - TRAVAIL.amplitudeDeclin * ((p.traits['professionnalisme'] ?? 10) / 20);
  const special = k.phaseSpeciale ? (k.phaseSpeciale.type === 'declic' ? DECLIC.multiplicateur : STAGNATION.multiplicateur) : 1;
  const f = tirageLocal(monde, 'progression', p.id, monde.date.annee, monde.date.semaine);
  const experience = facteurExperience(p);
  for (const c of [...competencesMetier(p.poste), ...COMPETENCES_TRANSVERSALES]) {
    const v = p.competences[c];
    if (v === undefined) continue;
    const nomNature = NATURE_COMPETENCE[c] ?? 'technique';
    const nature = NATURES[nomNature]!;
    const ageC = age - nature.decalage;
    // D-106 : pour les compétences d'expérience, l'expérience réelle (et non l'âge seul) règle la progression et freine le déclin.
    const exp = nomNature === 'experience' ? experience : 1;
    let delta: number;
    if (ageC < k.finApogee) {
      const taux = TAUX_PROGRESSION * k.vitesseProgression * env * travail * special * exp * (ageC < k.debutApogee ? 1 : PROGRESSION_PLATEAU);
      delta = taux * Math.max(0, plafondCompetence(p, c) - v);
    } else {
      delta = (-DECLIN.pointsParPeriode * k.vitesseDeclin * nature.declin * (1 + DECLIN.acceleration * (ageC - k.finApogee)) * frein) / exp;
    }
    p.competences[c] = r2(borner(v + delta + f.normale(0, ALEA_PROGRESSION), 1, 20));
  }
  k.niveauMax = Math.max(k.niveauMax, Math.round(niveauCarriere(p) * 10) / 10);
  if (k.phaseSpeciale && --k.phaseSpeciale.periodes <= 0) delete k.phaseSpeciale;
}

/** Une fois par an : déclic ou stagnation (avant la fin du plateau), avec révision rare du potentiel (D-100). */
function tirerPhaseSpeciale(monde: Monde, p: Personne): void {
  const k = p.carriere;
  if (!k || k.phaseSpeciale || ageExact(monde, p) >= k.finApogee) return;
  const f = tirageLocal(monde, 'carriere.declic', p.id, monde.date.annee);
  const mult = ARCHETYPES[k.archetype]?.declic ?? 1;
  const type: 'declic' | 'stagnation' | null = f.chance(DECLIC.probabiliteAnnuelle * mult) ? 'declic' : f.chance(STAGNATION.probabiliteAnnuelle * mult) ? 'stagnation' : null;
  if (!type) return;
  const regle = type === 'declic' ? DECLIC : STAGNATION;
  k.phaseSpeciale = { type, periodes: regle.periodes };
  const revision = f.chance(regle.revisionPotentiel) ? (type === 'declic' ? 1 : -1) : 0;
  const avant = p.potentiel;
  if (revision) p.potentiel = borner(p.potentiel + revision, Math.ceil(niveauCarriere(p)), 20);
  if (p.statut === 'actif' || revision) {
    ajouterEvenement(monde, {
      type: `personne.${type}`, acteurs: [{ id: p.id, role: 'personne' }], importance: 1, visibilite: 'prive',
      contexte: { potentielAvant: avant, potentielApres: p.potentiel },
    });
  }
}

/* ---------------------------------------------------------------- Fin de carrière (semaine 49) */

function contratsSignes(monde: Monde, p: Personne): Contrat[] {
  return (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).filter((c) => c.personne === p.id && c.statut === 'signe' && c.type === 'emploi');
}

/**
 * D-167 : annonces de retraite des pilotes, avant l'ouverture du marché. Le pilote termine la saison ; son contrat prend fin avec
 * elle et un éventuel contrat signé pour la suite est annulé : son écurie a tout le marché pour le remplacer.
 */
export function annoncerRetraites(monde: Monde): void {
  const annee = monde.date.annee;
  for (const p of personnes(monde)) {
    if (!estPilote(p) || p.statut !== 'actif' || p.retraiteAnnoncee !== undefined || p.joueur) continue;
    // D-330 (audit v1.99.3, 5a) : depuis le marché ouvert toute l'année (D-187), un pilote peut avoir signé pour la suite avant juin.
    // Il a choisi de continuer : pas d'annonce cette année (seule la petite chance de retraite surprise de fin de saison demeure).
    if (contratsSignes(monde, p).length) continue;
    if (!tirageLocal(monde, 'carriere.annonce', p.id, annee).chance(probabiliteRetraite(monde, p))) continue;
    p.retraiteAnnoncee = annee;
    const t = titres(monde, p);
    const evt = ajouterEvenement(monde, {
      type: 'personne.retraite_annoncee', acteurs: [{ id: p.id, role: 'personne' }, ...(p.ecurie ? [{ id: p.ecurie, role: 'organisation' }] : [])],
      importance: t > 0 ? 4 : (p.carriere?.saisonsF1 ?? 0) > 0 ? 3 : 2, visibilite: 'public',
      contexte: { age: annee - p.anneeNaissance, titres: t, saisonsF1: p.carriere?.saisonsF1 ?? 0 },
      texte: `${p.prenom} ${p.nom} annonce qu'il mettra fin à sa carrière à l'issue de la saison ${annee}.`,
    });
    const c = contratActif(monde, p);
    if (c && c.fin > annee) c.fin = annee; // le contrat prend fin avec la saison (aucune indemnité : décision annoncée)
    for (const s of contratsSignes(monde, p)) {
    s.statut = 'rompu'; s.motifFin = 'demission';
    // Bilan joueur du 29/11 : l'écurie qui avait signé est prévenue (avant : la recrue disparaissait sans message).
    const ec = table(monde, TABLES.ecuries)[s.organisation] as unknown as { nom: string; pilotee?: boolean } | undefined;
    ajouterEvenement(monde, {
      type: 'marche.contrat_signe_annule', acteurs: [{ id: p.id, role: 'personne' }, { id: s.organisation, role: 'organisation' }], importance: ec?.pilotee ? 4 : 2, visibilite: 'public',
      contexte: { contrat: s.id, motif: 'retraite' },
      texte: `${p.prenom} ${p.nom} met fin à sa carrière : son contrat signé avec ${ec?.nom ?? s.organisation} pour ${s.debut} est annulé.`,
    });
  }
    void evt;
  }
}

function contratActif(monde: Monde, p: Personne): Contrat | undefined {
  return (Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).find((c) => c.personne === p.id && c.statut === 'actif' && c.type === 'emploi');
}

function titres(monde: Monde, p: Personne): number {
  return (Object.values(table(monde, TABLES.palmares)) as unknown as Palmares[]).filter((x) => x.championPilote === p.id).length;
}

/** Probabilité de prendre sa retraite cette année (décision de la personne, §7). */
export function probabiliteRetraite(monde: Monde, p: Personne): number {
  const k = p.carriere;
  if (!k || p.joueur) return 0; // Phase 10 : le joueur ne prend jamais sa retraite à sa place
  const age = monde.date.annee - p.anneeNaissance;
  if (age >= RETRAITE.ageMaximal) return 1;
  // L'âge minimal ne vaut que pour les personnes en poste : un sans-emploi finit par quitter le milieu, à tout âge.
  if (p.statut === 'actif' && age < (estPilote(p) ? RETRAITE.ageMinimalPilote : RETRAITE.ageMinimalPersonnel)) return 0;
  const declinRessenti = k.niveauMax > 0 ? Math.max(0, (k.niveauMax - niveauCarriere(p)) / k.niveauMax) : 0;
  // Les jeunes qui n'ont jamais eu de baquet relèvent de l'abandon (D-101), pas de l'usure du chômage.
  const jeuneVivier = estPilote(p) && (k.saisonsF1 ?? 0) === 0;
  if (jeuneVivier && p.statut === 'libre' && age < RETRAITE.ageMinimalPilote) return 0;
  const libre = p.statut === 'libre' && p.libreDepuis !== undefined ? monde.date.annee - p.libreDepuis : 0;
  const reveTitre = p.aspirations.some((a) => a.type === 'etre_champion') && titres(monde, p) === 0 && p.poste === 'pilote_titulaire' ? RETRAITE.envieTitre : 0;
  let pr = RETRAITE.base + RETRAITE.parAnneeApresPlateau * Math.max(0, age - k.finApogee) + RETRAITE.declinRessenti * declinRessenti
    + RETRAITE.parSaisonLibre * libre - RETRAITE.ambition * ((p.traits['ambition'] ?? 10) - 10) - reveTitre
    + (estPilote(p) ? RETRAITE.parAnneeAgePilote * Math.max(0, age - RETRAITE.agePilote) : 0);
  // Le personnel termine en général son contrat. D-167 : un pilote n'est jamais protégé par son contrat (il annonce sa retraite
  // avant le marché, et le contrat prend fin avec la saison).
  const c = contratActif(monde, p);
  if (!estPilote(p) && c && c.fin > monde.date.annee) pr *= RETRAITE.facteurSousContrat;
  return borner(pr, 0, 1);
}

export function prendreRetraite(monde: Monde, p: Personne, motif: string): void {
  const c = contratActif(monde, p);
  if (c) liberer(monde, p, c, 'demission');
  // D-167 : une retraite surprise annule un contrat signé pour la suite (l'écurie le sait tout de suite, pas à la saison suivante).
  for (const s of contratsSignes(monde, p)) { s.statut = 'rompu'; s.motifFin = 'demission'; }
  delete p.retraiteAnnoncee;
  p.statut = 'retraite';
  p.ecurie = '';
  p.retraiteDepuis = monde.date.annee;
  const t = titres(monde, p);
  ajouterEvenement(monde, {
    type: 'personne.retraite', acteurs: [{ id: p.id, role: 'personne' }], importance: t > 0 ? 4 : estPilote(p) && (p.carriere?.saisonsF1 ?? 0) > 0 ? 3 : 2,
    visibilite: 'public', contexte: { motif, poste: p.poste, age: monde.date.annee - p.anneeNaissance, titres: t, saisonsF1: p.carriere?.saisonsF1 ?? 0 },
    texte: `${p.prenom} ${p.nom} met fin à sa carrière${t > 0 ? ` (${t} titre${t > 1 ? 's' : ''} de champion)` : ''}.`,
  });
}

/** Reconversion à la retraite (§8) : d'après les transversales, les aspirations et un peu de chance. */
function tenterReconversion(monde: Monde, p: Personne, f: ReturnType<typeof tirageLocal>): void {
  const age = monde.date.annee - p.anneeNaissance;
  if (age > (estPilote(p) ? RECONVERSION.ageMaxPilote : RECONVERSION.ageMaxPersonnel)) return;
  const leadership = p.competences['leadership'] ?? 10;
  const aspire = p.aspirations.some((a) => a.type === 'diriger_ecurie' || a.type === 'transmettre');
  let poste: Poste | undefined;
  if (estPilote(p)) {
    if ((p.carriere?.saisonsF1 ?? 0) === 0) poste = 'ingenieur'; // un jeune qui abandonne peut devenir ingénieur
    else if (leadership >= RECONVERSION.leadershipMin) poste = leadership >= 16 && f.chance(0.3) ? 'team_principal' : 'directeur_sportif';
  } else if ((p.poste === 'directeur_technique' || p.poste === 'directeur_sportif') && leadership >= RECONVERSION.leadershipMin) {
    poste = 'team_principal';
  }
  if (!poste || !f.chance(RECONVERSION.probabilite + (aspire ? RECONVERSION.bonusAspiration : 0))) return;
  const ancien = p.poste;
  changerMetier(p, poste, f, age);
  p.statut = 'libre';
  p.libreDepuis = monde.date.annee;
  delete p.retraiteDepuis;
  ajouterEvenement(monde, {
    type: 'personne.reconversion', acteurs: [{ id: p.id, role: 'personne' }], importance: 2, visibilite: 'public',
    contexte: { ancien, nouveau: poste }, texte: `${p.prenom} ${p.nom} se reconvertit (${posteEnMots(poste)}).`,
  });
}

export function bilanCarrieres(monde: Monde): void {
  const annee = monde.date.annee;
  const signes = new Set((Object.values(table(monde, TABLES.contrats)) as unknown as Contrat[]).filter((c) => c.statut === 'signe').map((c) => c.personne));
  for (const p of personnes(monde)) {
    const k = p.carriere;
    if (!k) continue;
    // Retours (D-072) : un retraité récent, ambitieux et encore performant peut revenir.
    if (p.statut === 'retraite') {
      if (estPilote(p) && (k.retours ?? 0) < RETOUR.retoursMax && p.retraiteDepuis !== undefined && annee - p.retraiteDepuis <= RETOUR.anneesMax && (p.traits['ambition'] ?? 10) >= RETOUR.ambitionMin
        && niveauCarriere(p) >= RETOUR.niveauMin && tirageLocal(monde, 'carriere.retour', p.id, annee).chance(RETOUR.probabilite)) {
        p.statut = 'libre';
        p.libreDepuis = annee;
        delete p.retraiteDepuis;
        k.retours = (k.retours ?? 0) + 1;
        ajouterEvenement(monde, { type: 'personne.retour', acteurs: [{ id: p.id, role: 'personne' }], importance: 3, visibilite: 'public', texte: `${p.prenom} ${p.nom} annonce son retour.` });
      }
      continue;
    }
    tirerPhaseSpeciale(monde, p);
    // Phase 7a : on ne quitte pas le métier juste après avoir signé un contrat qui commence bientôt. D-167 : sauf un pilote (il
    // annonce sa retraite avant le marché ; en fin de saison, il ne reste qu'une petite chance de surprise).
    const vientDeSigner = signes.has(p.id) && !estPilote(p);
    if (p.statut === 'actif') {
      k.saisonsActives++;
      if (p.poste === 'pilote_titulaire') k.saisonsF1++;
    }
    const age = annee - p.anneeNaissance;
    const f = tirageLocal(monde, 'carriere.fin', p.id, annee);
    // Abandon des jeunes qui n'ont pas percé (D-101) : jamais titulaire en F1, sans baquet.
    if (estPilote(p) && p.statut === 'libre' && k.saisonsF1 === 0 && age >= ABANDON_AGE_MIN && !vientDeSigner) {
      const pr = age >= ABANDON_AGE_QUASI_CERTAIN ? ABANDON_PROBABILITE_MAX : (ABANDON_JEUNES[age] ?? 0);
      if (f.chance(pr)) {
        prendreRetraite(monde, p, 'abandon : pas de baquet en F1');
        tenterReconversion(monde, p, f);
        continue;
      }
    }
    // D-167 : retraite annoncée avant le marché, effective en fin de saison.
    if (p.retraiteAnnoncee !== undefined && p.retraiteAnnoncee <= annee) {
      prendreRetraite(monde, p, 'retraite annoncée');
      tenterReconversion(monde, p, f);
      continue;
    }
    // Pilote sous contrat (ou déjà signé pour la suite) sans annonce : seulement une surprise rare (D-167).
    const suite = contratActif(monde, p);
    const surprise = estPilote(p) && ((!!suite && suite.fin > annee) || signes.has(p.id));
    if (!vientDeSigner && f.chance(probabiliteRetraite(monde, p) * (surprise ? ANNONCE_RETRAITE.partSurprise : 1))) {
      prendreRetraite(monde, p, p.statut === 'libre' ? 'sans contrat' : surprise ? 'retraite surprise' : 'choix personnel');
      tenterReconversion(monde, p, f);
    }
  }
}

/* ---------------------------------------------------------------- Systèmes */

export const systemeProgression: Systeme = {
  nom: 'carriere.progression',
  executer({ monde, date }) {
    if (date.semaine % 4 !== 0) return;
    const tous = personnes(monde).filter((p) => p.statut !== 'retraite');
    const parEcurie = new Map<string, Personne[]>();
    for (const p of tous) if (p.statut === 'actif' && p.ecurie) parEcurie.set(p.ecurie, [...(parEcurie.get(p.ecurie) ?? []), p]);
    const installations = indexInstallations(monde);
    for (const p of tous) faireProgresser(monde, p, p.statut === 'actif' ? (parEcurie.get(p.ecurie) ?? []) : [], installations);
  },
};

/** D-167 : annonces de retraite des pilotes avant l'ouverture du marché. */
export const systemeAnnoncesRetraite: Systeme = {
  nom: 'carriere.annonces',
  executer({ monde, date }) {
    if (date.semaine === ANNONCE_RETRAITE.semaine) annoncerRetraites(monde);
  },
};

export const systemeBilanCarrieres: Systeme = {
  nom: 'carriere.bilan',
  executer({ monde, date }) {
    if (date.semaine !== SEMAINE_BILAN_CARRIERE) return;
    bilanCarrieres(monde);
    // Jalon A (correction) : un poste libéré par une retraite (un team principal, par exemple) est pourvu tout de suite.
    if (ecuriesActives(monde).some((e) => postesVacants(monde, e).some((x) => !x.startsWith('pilote')))) pourvoirPostes(monde, true);
  },
};

export const systemeCohorte: Systeme = {
  nom: 'carriere.cohorte',
  executer({ monde, date }) {
    if (date.semaine !== SEMAINE_COHORTE) return;
    archiverRetraites(monde); // D-121 : volumes bornés
    const ids = genererCohorte(monde);
    ajouterEvenement(monde, { type: 'generation.cohorte', acteurs: [], importance: 1, contexte: { annee: date.annee, nouveaux: ids.length } });
  },
};

/**
 * D-121 : archive les personnes retirées depuis longtemps. Fiche légère conservée (nom, dates, poste, palmarès) ;
 * relations, souvenirs, contrats terminés, repérages et promesses closes les concernant sont effacés.
 */
export function archiverRetraites(monde: Monde): number {
  const annee = monde.date.annee;
  const tp = table(monde, TABLES.personnes);
  const aArchiver = new Set<string>();
  for (const p of Object.values(tp) as unknown as Personne[]) {
    if (p.statut === 'retraite' && p.retraiteDepuis !== undefined && annee - p.retraiteDepuis >= ARCHIVAGE.anneesApresRetraite) aArchiver.add(p.id);
  }
  if (!aArchiver.size) return 0;
  const pal = Object.values(table(monde, TABLES.palmares)) as unknown as Palmares[];
  const ta = table(monde, TABLES.archives);
  for (const id of [...aArchiver].sort()) {
    const p = tp[id] as unknown as Personne;
    const fiche: PersonneArchivee = {
      id, prenom: p.prenom, nom: p.nom, nationalite: p.nationalite, anneeNaissance: p.anneeNaissance, poste: p.poste,
      retraiteDepuis: p.retraiteDepuis as number, saisonsF1: p.carriere?.saisonsF1 ?? 0, titres: pal.filter((x) => x.championPilote === id).length,
    };
    ta[id] = fiche as unknown as Entite;
    delete tp[id];
  }
  const effacerSi = (nom: string, test: (x: Record<string, unknown>) => boolean) => {
    const t = table(monde, nom);
    for (const [k, v] of Object.entries(t)) if (test(v as Record<string, unknown>)) delete t[k];
  };
  effacerSi('souvenirs', (x) => aArchiver.has(String(x['porteur'])) || aArchiver.has(String(x['cible'])));
  effacerSi('relations', (x) => aArchiver.has(String(x['de'])) || aArchiver.has(String(x['vers'])));
  effacerSi(TABLES.contrats, (x) => aArchiver.has(String(x['personne'])) && x['statut'] !== 'actif' && x['statut'] !== 'signe');
  effacerSi(TABLES.connaissances, (x) => aArchiver.has(String(x['personne'])));
  effacerSi('promesses', (x) => (aArchiver.has(String(x['beneficiaire'])) || aArchiver.has(String(x['auteur']))) && x['statut'] !== 'en_cours');
  return aArchiver.size;
}

/** À installer après les systèmes humains (contrats) : la retraite libère les postes avant les fins de contrat. */
export function installerCarriere(moteur: Moteur): Moteur {
  return moteur.ajouterSysteme(systemeProgression).ajouterSysteme(systemeAnnoncesRetraite).ajouterSysteme(systemeBilanCarrieres).ajouterSysteme(systemeCohorte);
}
