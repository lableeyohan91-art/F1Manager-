import { describe, expect, it } from 'vitest';
import { dateCourse, dateJeu, moisJeu } from '../src/ui/jeu/dates';

// D-299 : dates affichées en jours (affichage seulement), semaine 1 = celle du premier lundi de janvier.
describe('dates affichées', () => {
  it('semaine 1 de 2026 commence le lundi 5 janvier, course le dimanche 11', () => {
    expect(dateJeu({ annee: 2026, semaine: 1 })).toBe('lun. 5 janvier 2026');
    expect(dateCourse({ annee: 2026, semaine: 1 })).toBe('dim. 11 janvier 2026');
  });
  it('la semaine 52 reste dans la même année', () => {
    for (const annee of [2026, 2027, 2028, 2029, 2030, 2031, 2032]) expect(dateJeu({ annee, semaine: 52 })).toMatch(new RegExp(`décembre ${annee}$`));
  });
  it('mois et premier du mois', () => {
    expect(moisJeu({ annee: 2026, semaine: 9 })).toBe(3);
    expect(dateJeu({ annee: 2027, semaine: 1 }, false)).toBe('lun. 4 janvier');
    expect(dateJeu({ annee: 2026, semaine: 22 })).toBe('lun. 1er juin 2026');
  });
});
