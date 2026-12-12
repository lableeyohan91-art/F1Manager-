/**
 * Dates affichées en jours (porteur, 09/12 : « les dates je veux plus que ce soit semaine mais par jour et date » ; affichage seulement,
 * D-299). Le moteur compte toujours en semaines (année, semaine 1 à 52) ; l'interface montre le lundi de la semaine correspondante
 * (semaine 1 = celle du premier lundi de janvier, pour que la semaine 1 ne tombe jamais l'année d'avant), et le dimanche pour un
 * Grand Prix. Noms de jours et de mois écrits ici, sans dépendre du navigateur.
 */
const JOURS = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

interface Semaine { annee: number; semaine: number }

/** Jour réel : `decalage` jours après le lundi de la semaine (0 = lundi, 6 = dimanche). */
function jourReel(d: Semaine, decalage: number): Date {
  // Premier lundi de janvier (entre le 1er et le 7).
  const premier = new Date(Date.UTC(d.annee, 0, 1));
  const lundi1 = Date.UTC(d.annee, 0, 1 + ((8 - premier.getUTCDay()) % 7));
  return new Date(lundi1 + ((d.semaine - 1) * 7 + decalage) * 86_400_000);
}

function ecrire(j: Date, annee: boolean): string {
  return `${JOURS[j.getUTCDay()]} ${j.getUTCDate() === 1 ? '1er' : j.getUTCDate()} ${MOIS[j.getUTCMonth()]}${annee ? ` ${j.getUTCFullYear()}` : ''}`;
}

/** « lun. 16 mars 2026 » : le début de la semaine de jeu. */
export const dateJeu = (d: Semaine, annee = true) => ecrire(jourReel(d, 0), annee);
/** « dim. 22 mars 2026 » : le jour de la course d'un Grand Prix. */
export const dateCourse = (d: Semaine, annee = true) => ecrire(jourReel(d, 6), annee);
/** Mois réel (1 à 12) du lundi de la semaine, pour regrouper le calendrier par mois. */
export const moisJeu = (d: Semaine) => jourReel(d, 0).getUTCMonth() + 1;
const MOIS_COURTS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
/** 12/12/2026 : pastille d'agenda (jour de la semaine, numéro, mois abrégé) ; `course` : le dimanche du Grand Prix. */
export function pastilleDate(d: Semaine, course: boolean): { jour: string; num: number; mois: string } {
  const j = jourReel(d, course ? 6 : 0);
  return { jour: JOURS[j.getUTCDay()]!, num: j.getUTCDate(), mois: MOIS_COURTS[j.getUTCMonth()]! };
}
