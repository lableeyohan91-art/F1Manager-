/**
 * Mesure longue joueur contre IA (23/12) : un ordre donné au tour N ne doit pas changer les tours déjà vus. Avant, la course recalculée
 * depuis le départ laissait les projections des stratèges des tours précédents « connaître » cet ordre (projeter, course-piste.ts).
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const empreinteTours = (m: ReturnType<typeof sc.creerMonde>, gp: string, t: number) => {
  const a = apercuGrandPrix(m, gp, t)!;
  return JSON.stringify(Object.entries(a.etat.voitures).map(([id, v]) => [id, v.temps.toFixed(6), v.relais, v.composes.join(',')]).concat([a.etat.ordre]));
};

describe('Ordre en direct : le passé ne change pas', () => {
  it('un arrêt demandé au tour suivant ne change rien aux tours déjà vus, pour aucune voiture (courses avec neutralisation comprises)', () => {
    // Graines et courses où le défaut se voyait (sonde du 23/12 : Miami, Sakhir, Montréal, avec voiture de sécurité).
    let differents = 0, essais = 0;
    for (const g of [2, 7, 8]) {
      const m = sc.creerMonde(g), mo = sc.creerMoteur();
      for (let k = 0; k < 3; k++) {
        mo.avancer(m, k === 0 ? 14 : 3);
        const gp = prochainGp(m), e = 'eq_haas', tp = teamPrincipal(m, e)!;
        const pilote = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).find((p) => p.ecurie === e && p.poste === 'pilote_titulaire' && p.statut === 'actif')!;
        const T = Math.floor(apercuGrandPrix(m, gp.id, 999)!.tours * 0.5);
        const avant = empreinteTours(m, gp.id, T);
        expect(mo.commandes.executer(m, { type: 'course.ordre', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: e, pilote: pilote.id, tour: T + 1, arret: 'dur' } }).ok).toBe(true);
        if (empreinteTours(m, gp.id, T) !== avant) differents++;
        essais++;
      }
    }
    expect(essais).toBe(9);
    expect(differents).toBe(0);
  }, 900_000);
});
