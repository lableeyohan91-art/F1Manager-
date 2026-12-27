/** Phase 12a — dépenses techniques (projets, fabrication, vérifications), sous le plafond, payées à la prochaine écriture comptable. */

import { parametre, table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type Finances } from '../../model/types';
import { totalPlafonne } from '../../model/finances';
import { MARGE_SECURITE_PLAFOND, PERIODES_PAR_AN } from '../../balance/finances';
import { FABRICATION, PAQUETS, PIECES, RESERVE_CASSES } from '../../balance/monoplaces';
import { depensesFixes, plafond } from '../economie/index';
import { BUDGET_JOUEUR } from '../../balance/joueur';
import { programmes } from '../technique/acces';

const r2 = (x: number) => Math.round(x * 100) / 100;
const financesDe = (m: Monde, id: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);

/** Dépenses techniques de l'année (créées au besoin). */
/** Lecture seule : dépenses de projets déjà engagées cette année (0 si l'année n'a pas encore d'écriture). */
function projetsEngages(fi: Finances, annee: number): number {
  return fi.depensesTechniques?.annee === annee ? fi.depensesTechniques.projetsMEUR : 0;
}

function depenses(fi: Finances, annee: number): NonNullable<Finances['depensesTechniques']> {
  if (!fi.depensesTechniques || fi.depensesTechniques.annee !== annee) fi.depensesTechniques = { annee, projetsMEUR: 0, aPayerMEUR: fi.depensesTechniques?.aPayerMEUR ?? 0 };
  return fi.depensesTechniques;
}

/**
 * Rapport de joueur externe (29/11) — budget de développement RÉELLEMENT utilisable cette année : le budget fixé, borné par la place
 * sous le plafond visé une fois les frais fixes plafonnés payés. Avant, la recherche (part du budget) et la réserve du directeur technique
 * se calculaient sur le budget fixé même quand il dépassait cette place : monter le budget au maximum grossissait la recherche et la
 * réserve sans ajouter d'argent dépensable, et l'équipe lançait MOINS de pièces (43 au lieu de 67 en 5 saisons).
 */
export function budgetDeveloppementUtile(monde: Monde, idEcurie: string): number {
  const fi = financesDe(monde, idEcurie);
  if (!fi) return 0;
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e || !fi.budget.plafondVise) return fi.budget.developpementMEUR;
  return Math.max(0, Math.min(fi.budget.developpementMEUR, placeDeveloppement(monde, e, fi)));
}

/** Place sous le plafond visé pour le développement, une fois les frais fixes payés (M€). */
function placeDeveloppement(monde: Monde, e: Ecurie, fi: Finances): number {
  const f = depensesFixes(monde, e);
  return (fi.budget.plafondVise ?? 0) * (1 - MARGE_SECURITE_PLAFOND) - (f.personnelPlafonne + f.departements + f.operations + (f.moteurPlafonne ?? 0) + f.entretien);
}

/**
 * D-368 : ce qu'on pourrait encore ajouter au budget de développement annuel (M€), borné par la place sous le plafond et le budget
 * maximal (la trésorerie est vérifiée par l'appelant, avec la prévision de fin d'année). 0 si aucun plafond n'est visé.
 */
export function ajoutBudgetPossible(monde: Monde, idEcurie: string): number {
  const fi = financesDe(monde, idEcurie), e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!fi || !e || !fi.budget.plafondVise) return 0;
  const dev = fi.budget.developpementMEUR;
  return r2(Math.max(0, Math.min(placeDeveloppement(monde, e, fi) - dev, budgetMaxDeveloppement(monde) - dev)));
}

/** D-274 : réserve pour les casses conseillée (M€) : un exemplaire des pièces les plus souvent cassées, en approche accélérée. */
export function reserveConseillee(monde: Monde): number {
  const paquet = parametre(monde, 'conception.paquets', PAQUETS.facteur);
  return r2(RESERVE_CASSES.piecesConseil.reduce((a, t) => a + PIECES[t].coutUnitaireMEUR, 0) * FABRICATION.approches[RESERVE_CASSES.approcheConseil].cout * paquet);
}

/** D-274 : réserve pour les casses choisie pour la saison (M€) ; sans choix, la valeur conseillée. */
export function reserveCasses(monde: Monde, idEcurie: string): number {
  const fi = financesDe(monde, idEcurie);
  return fi?.reserveCassesMEUR ?? reserveConseillee(monde);
}

/** D-274 : part de la réserve pour les casses encore disponible cette année (M€). */
export function reserveCassesRestante(monde: Monde, idEcurie: string): number {
  const fi = financesDe(monde, idEcurie);
  if (!fi) return 0;
  const utilisee = fi.depensesTechniques?.annee === monde.date.annee ? (fi.depensesTechniques.reserveUtiliseeMEUR ?? 0) : 0;
  return Math.max(0, r2(reserveCasses(monde, idEcurie) - utilisee));
}

/** D-274 : une dépense de remplacement de pièce cassée puise d'abord dans la réserve (le reste sur le budget libre). */
export function utiliserReserveCasses(monde: Monde, idEcurie: string, montant: number): void {
  const fi = financesDe(monde, idEcurie);
  if (!fi || montant <= 0) return;
  const d = depenses(fi, monde.date.annee);
  d.reserveUtiliseeMEUR = r2((d.reserveUtiliseeMEUR ?? 0) + montant);
}

/**
 * Enveloppe encore disponible pour les projets cette année : budget de développement hors part de la recherche, moins le déjà dépensé,
 * moins (D-274) ce qui reste de la réserve pour les casses. Seul le remplacement d'une pièce cassée peut puiser dans la réserve
 * (`motifRefusFabrication`).
 */
export function enveloppeRestante(monde: Monde, idEcurie: string): number {
  return enveloppeTotale(monde, idEcurie) - reserveCassesRestante(monde, idEcurie);
}

/** D-274 : détail du budget de pièces pour l'écran (budget libre, réserve, et place sous le plafond quand elle limite le budget). */
export function detailBudgetPieces(monde: Monde, idEcurie: string): { libre: number; reserve: number; reserveChoisie: number; limiteParPlafond: boolean } {
  const fi = financesDe(monde, idEcurie);
  const totale = enveloppeTotale(monde, idEcurie);
  const sansPlafond = fi ? utileDeLAnnee(monde, idEcurie, fi) * (1 - programmes(monde, idEcurie).filter((p) => p.statut === 'actif').reduce((a, p) => a + p.part, 0)) - projetsEngages(fi, monde.date.annee) : totale;
  return { libre: r2(enveloppeRestante(monde, idEcurie)), reserve: reserveCassesRestante(monde, idEcurie), reserveChoisie: reserveCasses(monde, idEcurie), limiteParPlafond: totale < sansPlafond - 0.005 };
}

/**
 * D-277 : budget de développement utile retenu pour l'année. La place sous le plafond est lue au premier calcul de l'année ; elle ne
 * baisse ensuite que par une décision explicite (coupe du budget, budget réduit par le joueur). Avant, des frais fixes apparus en cours
 * d'année (surtout la préparation d'un moteur de nouvelle génération, D-259 : +6,9 M€ par saison et par écurie) réduisaient après coup
 * un budget déjà dépensé : le budget de pièces devenait négatif et la réserve pour les casses disparaissait. Le respect du plafond reste
 * assuré par le calcul exact de la place restante (`enveloppeTotale`).
 */
function utileDeLAnnee(monde: Monde, idEcurie: string, fi: Finances): number {
  const maintenant = budgetDeveloppementUtile(monde, idEcurie);
  // Audit des lots autonomes (22/12, point 10) : lecture seule. Le budget retenu n'est plus écrit à chaque lecture (un écran ouvert au
  // bon moment pouvait le relever pour toute l'année) mais une fois par semaine par le moteur (`noterBudgetsUtiles`).
  const retenu = fi.depensesTechniques?.annee === monde.date.annee ? fi.depensesTechniques.utileMEUR : undefined;
  return retenu === undefined ? maintenant : Math.max(maintenant, Math.min(fi.budget.developpementMEUR, retenu));
}

/**
 * D-277 / audit v1.74 (3a) : relevé du budget de développement utile retenu pour l'année, fait par le moteur au début de chaque semaine
 * (et après une commande de budget) pour chaque écurie : il suit les hausses (budget fixé en semaine 2, budget relevé en cours d'année) et
 * ne baisse que par une décision explicite.
 */
export function noterBudgetUtile(monde: Monde, idEcurie: string): void {
  const fi = financesDe(monde, idEcurie);
  if (!fi) return;
  const d = depenses(fi, monde.date.annee);
  const maintenant = budgetDeveloppementUtile(monde, idEcurie);
  if (d.utileMEUR === undefined || maintenant > d.utileMEUR) d.utileMEUR = r2(maintenant);
}

/** D-351 : part du budget de développement qui va aux pièces cette année (1 − part de la recherche en cours). */
export function partBudgetPieces(monde: Monde, idEcurie: string): number {
  return 1 - programmes(monde, idEcurie).filter((p) => p.statut === 'actif').reduce((a, p) => a + p.part, 0);
}

/** Enveloppe totale encore disponible (réserve pour les casses comprise). */
function enveloppeTotale(monde: Monde, idEcurie: string): number {
  const fi = financesDe(monde, idEcurie);
  if (!fi) return Infinity;
  // Audit v1.74 (3a) : en semaine 1, le budget de l'année n'est pas encore fixé (il l'est à la première écriture) : rien à dépenser,
  // plutôt qu'un montant très négatif calculé avec le plafond de l'an dernier à zéro.
  if (fi.budget.annee !== monde.date.annee) return 0;
  const recherche = programmes(monde, idEcurie).filter((p) => p.statut === 'actif').reduce((a, p) => a + p.part, 0);
  const utile = utileDeLAnnee(monde, idEcurie, fi);
  const budget = utile * (1 - recherche) - projetsEngages(fi, monde.date.annee);
  // Place réellement restante sous le plafond visé : déjà payé cette année + frais plafonnés des périodes restantes (au niveau actuel,
  // embauches de l'année comprises) + recherche + dépenses engagées non encore payées. Sans cette borne, une écurie qui consomme toute son
  // enveloppe dépasse le plafond quand ses frais fixes ont augmenté depuis le budget (test « aucun dépassement involontaire »).
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e || fi.comptes.annee !== monde.date.annee) return budget;
  const n = PERIODES_PAR_AN;
  // Écritures encore à passer cette année (même décompte que les prévisions, `periodesRestantes`) : avant, l'arrondi comptait 0 écriture
  // en semaines 49 à 52 alors qu'il en restait une, et le plafond pouvait être dépassé de quelques centaines de milliers d'euros.
  const restantes = Math.max(0, n - Math.floor((monde.date.semaine - 1) / 4));
  const f = depensesFixes(monde, e);
  const aVenir = restantes * ((f.personnelPlafonne + f.departements + f.operations + (f.moteurPlafonne ?? 0) + f.entretien) / n + (utile * recherche) / n);
  const place = fi.budget.plafondVise * (1 - MARGE_SECURITE_PLAFOND) - totalPlafonne(fi.comptes) - aVenir - (fi.depensesTechniques?.aPayerMEUR ?? 0);
  return Math.min(budget, place);
}

/** Engage une dépense technique (comptée à la prochaine écriture comptable, sous le plafond). */
export function depenser(monde: Monde, idEcurie: string, montant: number): void {
  const fi = financesDe(monde, idEcurie);
  if (!fi) return;
  const d = depenses(fi, monde.date.annee);
  d.projetsMEUR = r2(d.projetsMEUR + montant);
  d.aPayerMEUR = r2(d.aPayerMEUR + montant);
}


/** Budget de développement maximal qu'un team principal peut fixer (M€ par an) : part du plafond de dépenses (`BUDGET_JOUEUR`). */
export function budgetMaxDeveloppement(monde: Monde): number {
  return Math.round(plafond(monde) * BUDGET_JOUEUR.maxEnPartDuPlafond * 10) / 10;
}
