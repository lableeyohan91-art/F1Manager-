/**
 * Porteur (25/12) : « disqualification si pas deux types de pneus quand c'est prévu ». Audit final M4 : une « nouvelle fin de course
 * sans arrêt » permettait de finir sur un seul composé sec.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;

describe('Règle des deux composés secs', () => {
  it('finir sur le sec sans arrêt : disqualifié, en direct comme dans le résultat ; les autres ne le sont pas', () => {
    let verifies = 0;
    for (const g of [12, 3, 5, 9]) {
      const m = sc.creerMonde(g), mo = sc.creerMoteur();
      mo.avancer(m, 14);
      const gp = prochainGp(m), e = 'eq_alpine', tp = teamPrincipal(m, e)!;
      const avant = apercuGrandPrix(m, gp.id, 999)!;
      // Course sèche pour tout le monde (aucun pneu pluie ni intermédiaire) : sinon la règle ne s'applique pas.
      if (Object.values(avant.etat.voitures).some((v) => v.composes.slice(0, v.relais + 1).some((x) => x === 'pluie' || x === 'intermediaire'))) continue;
      expect(Object.values(avant.etat.voitures).some((v) => v.disqualifie)).toBe(false);
      const pilote = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).find((p) => p.ecurie === e && p.poste === 'pilote_titulaire' && p.statut === 'actif')!;
      const r = mo.commandes.executer(m, { type: 'course.ordre', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: e, pilote: pilote.id, tour: 2, planRestant: { arretDans: 0, composes: [], relais: [] } } });
      expect(r.ok).toBe(true);
      const fin = apercuGrandPrix(m, gp.id, 999)!;
      const v = fin.etat.voitures[pilote.id]!;
      if (!v.disqualifie && !v.enCourse) continue; // abandon avant l'arrivée : rien à vérifier
      expect(v.disqualifie).toBe(true);
      while (!(table(m, TABLES.grandsPrix)[gp.id] as unknown as GrandPrix).termine) mo.avancerUneSemaine(m);
      const res = (table(m, TABLES.grandsPrix)[gp.id] as unknown as GrandPrix).resultats.find((x) => x.pilote === pilote.id)!;
      expect(res.position).toBeFalsy();
      expect(res.abandon).toBe('disqualification');
      expect(res.points ?? 0).toBe(0);
      verifies++;
    }
    expect(verifies).toBeGreaterThanOrEqual(2);
  }, 900_000);
});
