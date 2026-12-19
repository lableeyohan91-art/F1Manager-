/**
 * D-338 (ingénieurs de piste, lot 2) : l'ingénieur calme son pilote sous pression (sang-froid, synergie), la consigne passe mieux
 * (communication, synergie), conflits qui font baisser la synergie (place cédée, désobéissance + souvenir « conflit »), presse sur les
 * désobéissances ; mêmes règles pour toutes les écuries (monde tout IA) ; paramètre de laboratoire `ingenieurs.radio`.
 */
import { describe, expect, it } from 'vitest';
import {
  apercuGrandPrix, conflitBinome, creerScenarioGrille2026, ingenieurDe, radioIngenieur, souvenirsDe, synergie, table, TABLES, type GrandPrix, type Monde, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { RADIO_INGENIEUR as R } from '../src/engine/balance/ingenieurs';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
const titulaire = (m: Monde, ec: string) => personnes(m).filter((p) => p.statut === 'actif' && p.ecurie === ec && p.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
const binome = (m: Monde, p: string, i: string) => table(m, TABLES.binomes)[`bin_${p}_${i}`] as unknown as { synergie: number };

describe('D-338 — l’ingénieur de piste pendant la course', () => {
  it('calme sous pression : meilleur sang-froid et synergie plus forte = moins d’erreurs ; bornes ; sans ingénieur ; laboratoire', () => {
    const m = sc.creerMonde(2);
    const p = titulaire(m, 'eq_williams'), ing = ingenieurDe(m, p.id)!;
    ing.traits['sangFroid'] = 12;
    expect(radioIngenieur(m, p).calme).toBeCloseTo(1, 9);
    ing.traits['sangFroid'] = 16; binome(m, p.id, ing.id).synergie = 0;
    const faible = radioIngenieur(m, p).calme;
    binome(m, p.id, ing.id).synergie = 100;
    const fort = radioIngenieur(m, p).calme;
    expect(faible).toBeCloseTo(1 - R.calmeParPoint * 4 * 0.5, 9);
    expect(fort).toBeCloseTo(1 - R.calmeParPoint * 4, 9);
    ing.traits['sangFroid'] = 20;
    expect(radioIngenieur(m, p).calme).toBe(R.calmeMin);
    ing.traits['sangFroid'] = 1;
    expect(radioIngenieur(m, p).calme).toBe(R.calmeMax);
    m.parametres = { ...(m.parametres ?? {}), 'ingenieurs.radio': 0 };
    expect(radioIngenieur(m, p)).toEqual({ calme: 1, moinsDesobeir: 0 });
    m.parametres['ingenieurs.radio'] = 1;
    const e = table(m, TABLES.ecuries)['eq_williams'] as unknown as { binomes: Record<string, string> };
    delete e.binomes[p.id];
    expect(radioIngenieur(m, p)).toEqual({ calme: R.calmeSansIngenieur, moinsDesobeir: 0 });
  });

  it('consigne transmise : bonne communication et synergie forte réduisent la désobéissance', () => {
    const m = sc.creerMonde(2);
    const p = titulaire(m, 'eq_ferrari'), ing = ingenieurDe(m, p.id)!;
    ing.competences['communication'] = 12; binome(m, p.id, ing.id).synergie = 0;
    expect(radioIngenieur(m, p).moinsDesobeir).toBeCloseTo(0, 9);
    ing.competences['communication'] = 18; binome(m, p.id, ing.id).synergie = 50;
    expect(radioIngenieur(m, p).moinsDesobeir).toBeCloseTo(R.desobeissanceParPointCommunication * 6 + R.desobeissanceParSynergie * 0.5, 9);
  });

  it('conflits : la synergie baisse après une place cédée (−3) et une désobéissance (−6, souvenir « conflit » de l’ingénieur)', () => {
    const m = sc.creerMonde(2);
    const p = titulaire(m, 'eq_mclaren'), ing = ingenieurDe(m, p.id)!;
    binome(m, p.id, ing.id).synergie = 40;
    const cause = Object.keys(m.evenements)[0]!;
    conflitBinome(m, p.id, 'cede', cause);
    expect(synergie(m, p.id, ing.id)).toBe(40 - R.perteCede);
    conflitBinome(m, p.id, 'desobeissance', cause);
    expect(synergie(m, p.id, ing.id)).toBe(40 - R.perteCede - R.perteDesobeissance);
    const conflits = Object.values(m.evenements).filter((e) => e.type === 'equipe.binome.conflit');
    expect(conflits).toHaveLength(2);
    expect(conflits[1]!.causes).toContain(cause);
    expect(souvenirsDe(m, ing.id).some((x) => x.etiquette === 'conflit' && x.cible === p.id && x.evenement === conflits[1]!.id)).toBe(true);
  });

  it('en course : chaque partant porte le calme de son ingénieur ; une saison tout IA donne des désobéissances reprises par la presse', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    let vu = false;
    for (let w = 0; w < 52; w++) {
      mo.avancer(m, 1);
      if (!vu) {
        const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).find((g) => !g.termine && g.saison === m.date.annee);
        const ap = gp ? apercuGrandPrix(m, gp.id, 1) : null;
        if (ap) {
          vu = true;
          for (const x of ap.partants) {
            expect(x.calmeIngenieur).toBeGreaterThanOrEqual(R.calmeMin);
            expect(x.calmeIngenieur).toBeLessThanOrEqual(R.calmeMax);
          }
        }
      }
    }
    expect(vu).toBe(true);
    const desob = Object.values(m.evenements).filter((e) => e.type === 'course.consigneEquipe.desobeissance');
    expect(desob.length).toBeGreaterThan(0);
    for (const e of desob) {
      expect(e.texte).toMatch(/ignore la consigne de son équipe/);
      expect([R.importanceDesobeissance, R.importanceDesobeissancePodium]).toContain(e.importance);
    }
    const sources = new Set(desob.map((e) => e.id));
    expect((Object.values(table(m, TABLES.articles)) as unknown as { source: string }[]).some((a) => sources.has(a.source))).toBe(true);
    expect(Object.values(m.evenements).some((e) => e.type === 'equipe.binome.conflit')).toBe(true);
  });
});
