/**
 * D-215 (fiche docs/systemes/fiche-carriere-manager.md, § 4) — « Pourquoi notre voiture recule » : quand la voiture perd des rangs,
 * un événement en donne les causes que le moteur connaît (rivaux qui ont conçu plus de pièces, budget réellement dépensé plus bas que
 * prévu, pièces ratées, départs d'ingénieurs, règlement à venir). Mêmes règles pour toutes les écuries.
 */
import { PROGRAMME_COMPREHENSION, RECUL_VOITURE } from '../../balance/monoplaces';
import { rangSemaine } from '../../core/calendrier';
import { ajouterEvenement } from '../../core/evenements';
import { table, type Monde } from '../../core/monde';
import type { Systeme } from '../../core/moteur';
import { TABLES, type Ecurie, type Personne } from '../../model/types';
import { ecuriesActives, indiceMoyen } from '../saison/performance';
import { reglementAnnonce } from '../technique/acces';
import { budgetDeveloppementUtile } from './depenses';
import { financesDe } from '../economie';

const POSTES_TECHNIQUES = new Set(['directeur_technique', 'responsable_aero', 'responsable_conception', 'ingenieur']);
const DEPARTS = new Set(['contrat.fin', 'contrat.demission', 'contrat.rupture_negociee', 'contrat.licenciement']);

/** Causes connues du recul d'une écurie depuis le dernier relevé (événements de la période). */
export function causesRecul(monde: Monde, e: Ecurie, depuis: number, devantNous: readonly string[]): { causes: string[]; evenements: string[] } {
  const evts = Object.values(monde.evenements).filter((x) => rangSemaine(x.date) >= depuis);
  const pour = (id: string, type: string) => evts.filter((x) => x.type === type && x.acteurs.some((a) => a.id === id));
  const causes: string[] = [], ids: string[] = [];
  const nos = pour(e.id, 'conception.terminee').length;
  const rivaux = devantNous.map((id) => [id, pour(id, 'conception.terminee').length] as const).filter(([, n]) => n > nos);
  if (rivaux.length) causes.push(`${rivaux.length === 1 ? 'Une écurie passée devant a' : `${rivaux.length} écuries passées devant ont`} terminé plus de pièces que nous (${nos} pour nous, jusqu'à ${Math.max(...rivaux.map(([, n]) => n))} pour elles).`);
  const fi = financesDe(monde, e.id);
  if (fi) {
    const fixe = fi.budget.developpementMEUR, utile = budgetDeveloppementUtile(monde, e.id);
    if (fixe > 0 && utile < fixe * (1 - RECUL_VOITURE.ecartBudgetPart)) causes.push(`Le budget de développement réellement dépensable (${Math.round(utile)} M€) est plus bas que le budget fixé (${Math.round(fixe)} M€) : plafond ou trésorerie.`);
  }
  const echecs = pour(e.id, 'conception.echec');
  if (echecs.length) { causes.push(`${echecs.length} projet${echecs.length > 1 ? 's' : ''} de pièce raté${echecs.length > 1 ? 's' : ''}.`); ids.push(...echecs.map((x) => x.id)); }
  const poste = (id: string) => (table(monde, TABLES.personnes)[id] as unknown as Personne | undefined)?.poste ?? '';
  const departs = evts.filter((x) => DEPARTS.has(x.type) && x.acteurs.some((a) => a.id === e.id) && x.acteurs.some((a) => (a.role === 'personne' || a.role === 'auteur') && POSTES_TECHNIQUES.has(poste(a.id))));
  if (departs.length) { causes.push(`Départ${departs.length > 1 ? 's' : ''} d'ingénieurs (${departs.length}).`); ids.push(...departs.map((x) => x.id)); }
  // D-273 : le programme de compréhension prend une part de la soufflerie aux évolutions (choix de l'écurie).
  if (e.programmeComprehension) causes.push(`Le programme de compréhension prend ${Math.round(100 * PROGRAMME_COMPREHENSION.partSoufflerie)} % de la soufflerie aux évolutions.`);
  if (reglementAnnonce(monde)) causes.push('Un nouveau règlement est annoncé : une partie du travail des écuries vise déjà la prochaine voiture.');
  if (!causes.length) causes.push('Aucune cause nette repérée : les rivaux ont simplement progressé un peu plus vite.');
  return { causes, evenements: ids };
}

export const systemeReculVoiture: Systeme = {
  nom: 'monoplaces.recul',
  executer({ monde, date }) {
    if (date.semaine % RECUL_VOITURE.periodeSemaines !== 0) return;
    const ecuries = ecuriesActives(monde);
    const indices = new Map(ecuries.map((e) => [e.id, indiceMoyen(monde, e)]));
    const ordre = [...ecuries].sort((a, b) => indices.get(b.id)! - indices.get(a.id)! || (a.id < b.id ? -1 : 1)).map((e) => e.id);
    for (const e of ecuries) {
      const rang = ordre.indexOf(e.id) + 1, avant = e.suiviVoiture;
      if (avant && avant.annee === date.annee && rang - avant.rang >= RECUL_VOITURE.placesMin) {
        const depuis = rangSemaine({ annee: avant.annee, semaine: avant.semaine });
        const devant = ordre.slice(0, rang - 1);
        const { causes, evenements } = causesRecul(monde, e, depuis, devant);
        ajouterEvenement(monde, {
          type: 'voiture.recul', acteurs: [{ id: e.id, role: 'ecurie' }], importance: e.pilotee ? 3 : 1, visibilite: 'prive', causes: evenements,
          contexte: { avant: avant.rang, apres: rang, causes },
          texte: `Pourquoi notre voiture recule (${avant.rang}e → ${rang}e) : ${causes.join(' ')}`,
        });
      }
      e.suiviVoiture = { rang, annee: date.annee, semaine: date.semaine };
    }
  },
};
