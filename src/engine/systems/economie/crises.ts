/**
 * Dette, crises et rachats — phase 5b (docs/systemes/phase-5-economie.md §8).
 *
 * - Sous la réserve minimale, l'écurie emprunte, dans la limite acceptée par le propriétaire et la banque.
 * - Intérêts à chaque période ; remboursement quand la trésorerie est confortable.
 * - Trésorerie négative : crise (motivation du personnel en baisse, événement causé), sauvetage possible par le propriétaire,
 *   puis administration et rachat si la crise dure.
 * - Lassitude : un propriétaire impatient qui perd de l'argent et des places peut vendre.
 */

import { deNom } from '../../core/textes';
import {
  CRISE_MOTIVATION, INVESTISSEUR, LASSITUDE, LIMITE_DETTE_RECETTES, PERIODES_CRISE_AVANT_ADMINISTRATION, PERIODES_PAR_AN, RACHAT, REMBOURSEMENT, REPRENEURS,
  RESERVE_MINIMALE_PERIODES, SAUVETAGE, TAUX_DETTE, CONSEIL,
} from '../../balance/finances';
import { ecuriesActives, indiceMoyen } from '../saison/performance';
import { ATTENDU } from '../../balance/finances';
import { plafond } from './index';
import { ajouterEvenement } from '../../core/evenements';
import { nouvelIdentifiant } from '../../core/identifiants';
import { tirageLocal } from '../../core/moteur';
import { idsTries, parametre, table, type Entite, type Monde } from '../../core/monde';
import { totalDepenses, totalRecettes } from '../../model/finances';
import { TABLES, type Contrat, type Ecurie, type Finances, type Installation, type Personne, type Proprietaire, type Saison, type TypeProprietaire } from '../../model/types';
import { liberer, pourvoirPostes } from '../humain/contrats';
import { teamPrincipal } from '../humain/decision';
import { reglements } from '../technique/acces';

const arrondi = (x: number) => Math.round(x * 10) / 10;
const borner = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));

export function proprietaireActif(monde: Monde, idEcurie: string): Proprietaire | undefined {
  const t = table(monde, TABLES.proprietaires);
  return idsTries(t).map((id) => t[id] as unknown as Proprietaire).find((p) => p.ecurie === idEcurie && p.actif !== false);
}

export function tauxDette(fi: Finances, recettesAnnuelles: number): number {
  return Math.min(TAUX_DETTE.max, TAUX_DETTE.base + TAUX_DETTE.primeRisque * (fi.detteMEUR / Math.max(1, recettesAnnuelles)));
}

/** Capacité d'emprunt restante : limite acceptée par le propriétaire (goût du risque) moins la dette existante. */
export function capaciteEmprunt(monde: Monde, e: Ecurie, fi: Finances, recettesAnnuelles: number): number {
  const p = proprietaireActif(monde, e.id);
  return Math.max(0, LIMITE_DETTE_RECETTES * recettesAnnuelles * (0.5 + (p?.risque ?? 10) / 20) - fi.detteMEUR);
}

/**
 * Gestion de trésorerie en fin de période : intérêts, emprunt, remboursement, état de santé.
 * `depensesPeriode` et `recettesAnnuelles` sont les ordres de grandeur de l'année en cours.
 */
export function gererTresorerie(monde: Monde, e: Ecurie, fi: Finances, depensesPeriode: number, recettesAnnuelles: number): void {
  const interets = (fi.detteMEUR * tauxDette(fi, recettesAnnuelles)) / PERIODES_PAR_AN;
  fi.comptes.interets += interets;
  fi.tresorerieMEUR -= interets;

  const reserve = RESERVE_MINIMALE_PERIODES * depensesPeriode;
  if (fi.tresorerieMEUR < reserve) {
    const emprunt = Math.min(capaciteEmprunt(monde, e, fi, recettesAnnuelles), 1.5 * reserve - fi.tresorerieMEUR);
    if (emprunt > 0.5) {
      fi.detteMEUR += emprunt;
      fi.tresorerieMEUR += emprunt;
      ajouterEvenement(monde, {
        type: 'finances.emprunt', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive',
        contexte: { montant: arrondi(emprunt), dette: arrondi(fi.detteMEUR) },
      });
    }
  } else if (fi.detteMEUR > 0 && fi.tresorerieMEUR > REMBOURSEMENT.seuilPeriodes * depensesPeriode) {
    const r = Math.min(fi.detteMEUR, (fi.tresorerieMEUR - REMBOURSEMENT.seuilPeriodes * depensesPeriode) * REMBOURSEMENT.part);
    fi.detteMEUR -= r;
    fi.tresorerieMEUR -= r;
    // Audit 5.12 : un remboursement est inscrit comme un fait.
    if (r > 0.5) ajouterEvenement(monde, { type: 'finances.remboursement', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', contexte: { montant: arrondi(r), dette: arrondi(fi.detteMEUR) } });
  }

  const avant = fi.etatCrise;
  if (fi.tresorerieMEUR < 0) {
    fi.etatCrise = 'crise';
    fi.periodesEnCrise++;
  } else {
    fi.etatCrise = fi.tresorerieMEUR < reserve ? 'tension' : 'sain';
    fi.periodesEnCrise = 0;
  }
  if (fi.etatCrise === 'crise' && avant !== 'crise') entrerEnCrise(monde, e, fi);
  if (fi.etatCrise === 'tension' && avant === 'sain') {
    ajouterEvenement(monde, { type: 'finances.tension', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive', contexte: { tresorerie: arrondi(fi.tresorerieMEUR), dette: arrondi(fi.detteMEUR) } });
  }
  if (fi.etatCrise === 'crise') tenterSauvetage(monde, e, fi, depensesPeriode);
}

/** Entrée en crise : salaires menacés, le personnel le ressent (motivation), événement public. */
function entrerEnCrise(monde: Monde, e: Ecurie, fi: Finances): void {
  const ev = ajouterEvenement(monde, {
    type: 'finances.crise', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 3, visibilite: 'public',
    contexte: { tresorerie: arrondi(fi.tresorerieMEUR), dette: arrondi(fi.detteMEUR) },
    texte: `${e.nom} est en crise financière : trésorerie négative, salaires menacés.`,
  });
  const t = table(monde, TABLES.personnes);
  for (const id of idsTries(t)) {
    const p = t[id] as unknown as Personne;
    if (p.statut === 'actif' && p.ecurie === e.id) p.etat.motivation = Math.max(0, p.etat.motivation - CRISE_MOTIVATION);
  }
  fi.evenementCrise = ev.id; // audit 5.12 : cause du sauvetage, de l'administration ou du rachat qui suivront
}

/** Sauvetage par le propriétaire, sinon administration puis rachat si la crise dure. */
function tenterSauvetage(monde: Monde, e: Ecurie, fi: Finances, depensesPeriode: number): void {
  const p = proprietaireActif(monde, e.id);
  const f = tirageLocal(monde, 'crise.sauvetage', e.id, monde.date.annee, monde.date.semaine);
  if (p && f.chance(borner((SAUVETAGE[p.type] ?? 0.4) + (p.ambition - 10) / 40, 0, 0.95))) {
    const montant = -fi.tresorerieMEUR + 2 * depensesPeriode;
    fi.tresorerieMEUR += montant;
    fi.comptes.apportsExceptionnels += montant;
    fi.etatCrise = 'tension';
    fi.periodesEnCrise = 0;
    ajouterEvenement(monde, {
      type: 'proprietaire.sauvetage', acteurs: [{ id: p.id, role: 'auteur' }, { id: e.id, role: 'ecurie' }], causes: fi.evenementCrise && monde.evenements[fi.evenementCrise] ? [fi.evenementCrise] : [], importance: 3, visibilite: 'public',
      contexte: { montant: arrondi(montant) }, texte: `Le propriétaire ${deNom(e.nom)} injecte ${arrondi(montant)} M€ pour sauver l'écurie.`,
    });
    return;
  }
  if (fi.periodesEnCrise >= PERIODES_CRISE_AVANT_ADMINISTRATION) {
    fi.etatCrise = 'administration';
    ajouterEvenement(monde, {
      type: 'finances.administration', acteurs: [{ id: e.id, role: 'ecurie' }], causes: fi.evenementCrise && monde.evenements[fi.evenementCrise] ? [fi.evenementCrise] : [], importance: 4, visibilite: 'public',
      contexte: { dette: arrondi(fi.detteMEUR), tresorerie: arrondi(fi.tresorerieMEUR) }, texte: `${e.nom} est placée sous administration.`,
    });
    racheter(monde, e, fi, 'administration', depensesPeriode);
  }
}

/** Changement de propriétaire : nouveau type, nouvelle personnalité, dette en partie effacée, réserve injectée. */
export function racheter(monde: Monde, e: Ecurie, fi: Finances, motif: 'administration' | 'lassitude' | 'investisseur', depensesPeriode: number, exigences: { apportMin?: number; ambitionMin?: number } = {}): void {
  const ancien = proprietaireActif(monde, e.id);
  const f = tirageLocal(monde, 'rachat', e.id, monde.date.annee, monde.date.semaine);
  const types = Object.keys(REPRENEURS) as TypeProprietaire[];
  const type = f.choisirPondere(types, types.map((t) => REPRENEURS[t]!.poids));
  const r = REPRENEURS[type]!;
  const trait = () => Math.round(borner(f.normale(10.5, 3.5), 1, 20));
  const nouveau: Proprietaire = {
    id: nouvelIdentifiant(monde, 'pro'), ecurie: e.id, type, apportBaseMEUR: arrondi(Math.max(exigences.apportMin ?? 0, r.apportMin + f.suivant() * (r.apportMax - r.apportMin))),
    patience: trait(), ambition: Math.max(exigences.ambitionMin ?? 0, trait()), risque: trait(), actif: true, depuis: monde.date.annee,
  };
  if (ancien) ancien.actif = false;
  table(monde, TABLES.proprietaires)[nouveau.id] = nouveau as unknown as Entite;
  delete fi.chocApport; // audit 5.3 : le retrait de l'ancien propriétaire ne s'applique pas au nouveau
  const efface = RACHAT.partDetteEffacee * fi.detteMEUR;
  fi.detteMEUR -= efface;
  const injection = Math.max(0, -fi.tresorerieMEUR) + RACHAT.periodesReserveInjectees * depensesPeriode;
  fi.tresorerieMEUR += injection;
  fi.comptes.apportsExceptionnels += injection;
  fi.etatCrise = 'sain';
  fi.periodesEnCrise = 0;
  const ev = ajouterEvenement(monde, {
    type: 'proprietaire.rachat', acteurs: [{ id: e.id, role: 'ecurie' }, { id: nouveau.id, role: 'acheteur' }, ...(ancien ? [{ id: ancien.id, role: 'vendeur' }] : [])],
    importance: 4, visibilite: 'public', contexte: { motif, type, detteEffacee: arrondi(efface), injection: arrondi(injection) },
    texte: motif === 'investisseur'
      ? `Un investisseur ambitieux rachète ${e.nom}, qui stagnait en fond de grille : plus de moyens, et de nouvelles exigences.`
      : `${e.nom} change de propriétaire (${motif === 'administration' ? 'rachat après administration' : 'vente par un propriétaire lassé'}).`,
  });
  // Le nouveau propriétaire veut souvent juger lui-même le team principal. D-215 : jamais de renvoi sans saison d'avertissement (joueur
  // comme IA) : il fixe un objectif pour la saison qui vient ; le conseil renverra si l'objectif n'est pas tenu.
  const tp = teamPrincipal(monde, e.id);
  if (tp && f.chance(RACHAT.probabiliteChangementTP) && !e.avertissementConseil) {
    const attendu = rangAttenduMoyens(monde, e.id);
    // D-220 : au plus CONSEIL.progressionMaxAvertissement places de mieux que le dernier classement.
    const derniere = (Object.values(table(monde, TABLES.saisons)) as unknown as { annee: number; termine?: boolean; constructeurs: { ecurie: string }[] }[]).filter((s) => s.termine).sort((a, b) => b.annee - a.annee)[0];
    const rangActuel = derniere ? derniere.constructeurs.findIndex((c) => c.ecurie === e.id) + 1 : 0;
    // Audit v1.74 (3b) : jamais au-delà du nombre d'écuries (« finir 13e » sur 11 écuries).
    const objectif = Math.min(ecuriesActives(monde).length, Math.max(1, attendu + CONSEIL.margeAvertissement, rangActuel ? rangActuel - CONSEIL.progressionMaxAvertissement : 1));
    const annee = monde.date.semaine <= 1 ? monde.date.annee : monde.date.annee + 1;
    e.avertissementConseil = { annee, objectif, personne: tp.id };
    ajouterEvenement(monde, {
      type: 'conseil.avertissement', acteurs: [{ id: e.id, role: 'auteur' }, { id: tp.id, role: 'cible' }],
      importance: e.pilotee ? 5 : 3, visibilite: 'public', causes: [ev.id], contexte: { motif: 'nouveau_proprietaire', objectif, attendu },
      texte: e.pilotee ? `Le nouveau propriétaire ${deNom(e.nom)} vous met à l'épreuve : finir ${objectif}e ou mieux en ${annee}, sinon vous serez remplacé.`
        : `Le nouveau propriétaire ${deNom(e.nom)} met son team principal à l'épreuve : finir ${objectif}e ou mieux en ${annee}.`,
    });
  }
}

/**
 * D-222 : score de ce qu'une écurie offre à son team principal : indice de la voiture, installations, argent compté jusqu'au plafond.
 * (D-215 avant : apport du propriétaire + droits commerciaux, sans plafond.)
 */
function scoreHeritage(monde: Monde, e: Ecurie): number {
  const inst = (Object.values(table(monde, TABLES.installations)) as unknown as Installation[]).filter((i) => i.ecurie === e.id);
  const niveau = inst.length ? inst.reduce((s, i) => s + i.niveau, 0) / inst.length : ATTENDU.installationsReference;
  const moyens = (proprietaireActif(monde, e.id)?.apportBaseMEUR ?? 0) + ((Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === e.id)?.revenusCommerciauxBaseMEUR ?? 0);
  const p = plafond(monde);
  return indiceMoyen(monde, e) + ATTENDU.parNiveauInstallations * (niveau - ATTENDU.installationsReference) + ATTENDU.argentAuPlafond * Math.min(1, p > 0 ? moyens / p : 1);
}

/** D-222 : rang actuel de l'écurie selon ce qu'elle offre (1 = la mieux pourvue). */
function rangHeritageActuel(monde: Monde, idEcurie: string): number {
  const l = ecuriesActives(monde).map((x) => [x.id, scoreHeritage(monde, x)] as const).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return l.findIndex(([id]) => id === idEcurie) + 1;
}

/**
 * Classement attendu par le conseil (D-222) : rang hérité par le team principal en place, relevé à son arrivée (`Ecurie.heritage`) ;
 * à défaut (arrivée pas encore relevée), le rang actuel. Mêmes règles pour le joueur et l'IA.
 */
export function rangAttenduMoyens(monde: Monde, idEcurie: string): number {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  const tp = teamPrincipal(monde, idEcurie);
  if (e?.heritage && tp && e.heritage.personne === tp.id) return e.heritage.rang;
  return rangHeritageActuel(monde, idEcurie);
}

/**
 * D-222 : relève l'héritage d'un nouveau team principal, puis le renouvelle après `ATTENDU.renouvellementAnnees` saisons en poste.
 * D-273 (porteur, 05/12 : « 4a oui ») : chaque année le rang est noté ; au renouvellement, l'attendu devient la MOYENNE des rangs notés
 * depuis le dernier relevé (avant : la seule dernière voiture, souvent la meilleure, figée pour 4 ans) ; pas de renouvellement l'année
 * d'un nouveau règlement ni la saison qui la précède (repoussé après la première saison du nouveau règlement).
 */
export function noterHeritage(monde: Monde, e: Ecurie): void {
  const tp = teamPrincipal(monde, e.id);
  if (!tp) return;
  const h = e.heritage, annee = monde.date.annee;
  if (!h || h.personne !== tp.id) {
    const r = rangHeritageActuel(monde, e.id);
    e.heritage = { personne: tp.id, annee, rang: r, rangs: { [annee]: r } };
    return;
  }
  h.rangs ??= {};
  if (h.rangs[annee] === undefined) h.rangs[annee] = rangHeritageActuel(monde, e.id);
  if (annee - h.annee < ATTENDU.renouvellementAnnees) return;
  if (reglements(monde).some((r) => r.orientation !== 'initial' && (r.statut === 'annonce' || r.statut === 'en_vigueur') && (r.debut === annee || r.debut === annee + 1))) return;
  const notes = Object.values(h.rangs);
  e.heritage = { personne: tp.id, annee, rang: Math.round(notes.reduce((a, b) => a + b, 0) / notes.length), rangs: { [annee]: h.rangs[annee]! }, recalcule: true };
}

/** Lassitude (bilan annuel) : déficits répétés + mauvais résultats + propriétaire impatient → vente possible. */
export function verifierLassitude(monde: Monde, e: Ecurie, fi: Finances, rangAttendu: number): void {
  const p = proprietaireActif(monde, e.id);
  if (!p || p.patience > LASSITUDE.patienceMax || (p.depuis && monde.date.annee - p.depuis < LASSITUDE.anneesDeficit)) return;
  const h = fi.historique.slice(-LASSITUDE.anneesDeficit);
  if (h.length < LASSITUDE.anneesDeficit || !h.every((x) => totalDepenses(x) > totalRecettes(x))) return;
  const s = table(monde, TABLES.saisons)[`ssn_${monde.date.annee - 1}`] as unknown as Saison | undefined;
  const rang = s ? s.constructeurs.findIndex((c) => c.ecurie === e.id) + 1 : 0;
  if (rang <= rangAttendu) return;
  if (!tirageLocal(monde, 'proprietaire.lassitude', e.id, monde.date.annee).chance(LASSITUDE.probabilite)) return;
  racheter(monde, e, fi, 'lassitude', totalDepenses(h.at(-1)!) / PERIODES_PAR_AN);
}

/**
 * D-179, levier A : investisseur d'opportunité (bilan annuel). Une écurie qui stagne dans les dernières places sans être en crise vaut peu ;
 * un repreneur ambitieux peut l'acheter pour la faire monter. Mêmes règles pour l'écurie du joueur (nouveau patron, nouvelles exigences).
 */
export function verifierInvestisseur(monde: Monde, e: Ecurie, fi: Finances): void {
  const p = proprietaireActif(monde, e.id);
  if (parametre(monde, 'proprietaire.investisseur', 1) <= 0) return; // expérience : levier désactivé
  if (!p || fi.etatCrise === 'administration') return;
  if (p.depuis && monde.date.annee - p.depuis < INVESTISSEUR.delaiDepuisRachat) return;
  const saisons = table(monde, TABLES.saisons);
  let enBas = 0;
  for (let k = 1; k <= INVESTISSEUR.fenetreSaisons; k++) {
    const s = saisons[`ssn_${monde.date.annee - k}`] as unknown as Saison | undefined;
    if (!s) return; // historique trop court
    const rang = s.constructeurs.findIndex((c) => c.ecurie === e.id) + 1;
    if (rang > 0 && rang > s.constructeurs.length - INVESTISSEUR.placesBas) enBas++;
  }
  if (enBas < INVESTISSEUR.saisonsBasMin) return;
  const proba = borner(INVESTISSEUR.probabiliteBase + INVESTISSEUR.parPointImpatience * (10 - p.patience), INVESTISSEUR.probabiliteMin, INVESTISSEUR.probabiliteMax);
  if (!tirageLocal(monde, 'proprietaire.investisseur', e.id, monde.date.annee).chance(proba)) return;
  const dernier = fi.historique.at(-1);
  racheter(monde, e, fi, 'investisseur', dernier ? totalDepenses(dernier) / PERIODES_PAR_AN : 0, { apportMin: INVESTISSEUR.hausseApportMin * p.apportBaseMEUR, ambitionMin: INVESTISSEUR.ambitionMin });
}
