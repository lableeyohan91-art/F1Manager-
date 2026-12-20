/**
 * D-340 (note « casse ») : risque d'accident propre au pilote (inexpérience, sauf les très réguliers ; goût du risque), lettre A–E,
 * coût des pièces, et terme de l'IA au recrutement (argent + points), plus fort pour une écurie au petit budget.
 */
import { describe, expect, it } from 'vitest';
import { bilanCasse, coutMoyenCasseMEUR, creerScenarioGrille2026, lettreCasse, risqueAccidentType, scoreCandidat, table, TABLES, type Ecurie, type Monde, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { CASSE_RECRUTEMENT, INCIDENT, RISQUE_PILOTE as K } from '../src/engine/balance/course';
import { facteurAccidentPilote, partInexperience, termeCasseRecrutement } from '../src/engine/systems/saison/casse';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
const pilote = (m: Monde) => personnes(m).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
const avec = (p: Personne, reg: number, risque: number, gp: number): Personne => ({ ...p, competences: { ...p.competences, regularite: reg }, traits: { ...p.traits, risque }, carriere: { ...p.carriere!, experience: { ...(p.carriere!.experience ?? { pluie: 0, luttesTitre: 0, circuits: {}, ecurie: '', gpEcurie: 0 }), gp } } });

describe('D-340 — risque d’accident du pilote et note « casse »', () => {
  it('inexpérience : +50 % au premier Grand Prix, rien après 66 ; très régulier exempté ; goût du risque borné', () => {
    const m = sc.creerMonde(1), p = pilote(m);
    expect(facteurAccidentPilote(m, avec(p, 10, 12, 0))).toBeCloseTo(1 + K.debutant, 9);
    expect(facteurAccidentPilote(m, avec(p, 10, 12, 33))).toBeCloseTo(1 + K.debutant / 2, 9);
    expect(facteurAccidentPilote(m, avec(p, 10, 12, 100))).toBeCloseTo(1, 9);
    expect(partInexperience(17)).toBe(0);
    expect(facteurAccidentPilote(m, avec(p, 18, 12, 0))).toBeCloseTo(1, 9);
    expect(facteurAccidentPilote(m, avec(p, 14.5, 12, 0))).toBeCloseTo(1 + K.debutant * 0.5, 9);
    expect(facteurAccidentPilote(m, avec(p, 15, 20, 100))).toBeCloseTo(1 + K.parPointRisque * 8, 9);
    expect(facteurAccidentPilote(m, avec(p, 15, 1, 100))).toBe(K.risqueMin);
    m.parametres = { ...(m.parametres ?? {}), 'casse.pilote': 0 };
    expect(facteurAccidentPilote(m, avec(p, 10, 20, 0))).toBe(1);
  });

  it('lettre A à E et coût : un pilote régulier et expérimenté casse moins, et coûte moins', () => {
    const m = sc.creerMonde(1), p = pilote(m);
    const fiable = avec(p, 18, 10, 200), casseur = avec(p, 8, 18, 0);
    expect(risqueAccidentType(m, fiable)).toBeCloseTo((INCIDENT.base + 2 * INCIDENT.parPoint) * (1 + K.parPointRisque * -2), 9);
    expect(lettreCasse(risqueAccidentType(m, fiable))).toBe('A');
    expect(lettreCasse(risqueAccidentType(m, casseur))).toBe('E');
    const b1 = bilanCasse(m, fiable, 20), b2 = bilanCasse(m, casseur, 20);
    expect(b2.accidentsSaison).toBeGreaterThan(2 * b1.accidentsSaison);
    expect(b1.coutSaisonMEUR).toBeCloseTo(b1.accidentsSaison * coutMoyenCasseMEUR(), 9);
    expect(coutMoyenCasseMEUR()).toBeGreaterThan(0.7);
    expect(coutMoyenCasseMEUR()).toBeLessThan(1.2);
    expect(b2.debutant).toBe(true);
    expect(b1.debutant).toBe(false);
  });

  it('IA : le terme de casse pèse plus pour une écurie pauvre ; il entre dans le score ; neutralisable', () => {
    const m = sc.creerMonde(1), p = avec(pilote(m), 8, 18, 0);
    const e = table(m, TABLES.ecuries)['eq_haas'] as unknown as Ecurie;
    const pauvre = { ...e, budgetMEUR: 100 }, riche = { ...e, budgetMEUR: 400 };
    const tp = termeCasseRecrutement(m, pauvre, p, 15, CASSE_RECRUTEMENT.gpSaison), tr = termeCasseRecrutement(m, riche, p, 15, CASSE_RECRUTEMENT.gpSaison);
    expect(tp).toBeLessThan(tr);
    expect(tr).toBeLessThan(0);
    const fiable = avec(pilote(m), 18, 10, 200);
    expect(termeCasseRecrutement(m, pauvre, fiable, 15, 20)).toBeGreaterThan(tp);
    const s = scoreCandidat(m, pauvre as Ecurie, 'x', p, 1);
    expect(s.raisons.some((r) => r.libelle === 'risque de casse')).toBe(true);
    m.parametres = { ...(m.parametres ?? {}), 'casse.recrutement': 0 };
    expect(termeCasseRecrutement(m, pauvre, p, 15, 20)).toBe(0);
  });
});
