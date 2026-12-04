/**
 * D-236 — des options de course qui comptent : effet estimé jusqu'à l'arrivée, un ordre sans rapport avec l'usure n'avance plus l'arrêt
 * prévu, « rester en piste » (proposition refusée) est un vrai ordre, et le mode assisté réagit seul sous neutralisation.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, effetConsigne, table, TABLES, type GrandPrix, type Personne } from '../src/engine';
import { motifRefusOrdre } from '../src/engine/systems/saison/direct';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
function monde() {
  const m = sc.creerMonde(3), mo = sc.creerMoteur();
  mo.avancer(m, 8);
  const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
  const id = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === 'eq_audi' && p.poste === 'pilote_titulaire').map((p) => p.id).sort()[0]!;
  return { m, gp, id };
}

describe('D-236 — options de course', () => {
  it('l’effet d’une consigne jusqu’à l’arrivée est calculé (secondes, places, tours restants)', () => {
    const { m, gp, id } = monde();
    const a = apercuGrandPrix(m, gp.id, 20)!;
    const x = effetConsigne(a, id, { conduite: 'agressive', pneus: 'agressive' });
    expect(x).not.toBeNull();
    expect(x!.tours).toBe(a.tours - 20);
    expect(Number.isFinite(x!.secondes)).toBe(true);
    // Une consigne identique à l'actuelle ne change rien.
    const p = a.partants.find((q) => q.id === id)!;
    expect(effetConsigne(a, id, { conduite: p.consignes.conduite, pneus: p.consignes.pneus })!.secondes).toBe(0);
  });

  it('un ordre sans effet sur l’usure (carburant, tactique) n’ajoute pas d’arrêt', () => {
    const { m, gp, id } = monde();
    const sans = apercuGrandPrix(m, gp.id, 999)!.etat.voitures[id]!;
    gp.direct = { ordres: [{ tour: 20, pilote: id, consignes: { attaque: 'forte' } }, { tour: 21, pilote: id, consignes: { carburant: 'agressive' } }] };
    const avec = apercuGrandPrix(m, gp.id, 999)!.etat.voitures[id]!;
    expect(avec.plan.length).toBe(sans.plan.length);
  });

  it('« rester en piste » est un ordre valide', () => {
    const { m, gp, id } = monde();
    const tp = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === 'eq_audi' && p.poste === 'team_principal')!;
    expect(motifRefusOrdre(m, tp.id, { grandPrix: gp.id, ecurie: 'eq_audi', pilote: id, tour: 10, rester: true })).toBeNull();
    gp.direct = { ordres: [{ tour: 10, pilote: id, rester: true }] };
    expect(apercuGrandPrix(m, gp.id, 999)).not.toBeNull();
  });

  it('une projection ne touche pas aux trains de pneus de la vraie course (audit testeur v1.41)', () => {
    const { m, gp, id } = monde();
    const a = apercuGrandPrix(m, gp.id, 20)!;
    const avant = JSON.stringify(Object.values(a.etat.voitures).map((v) => v.trains ?? null));
    const x1 = effetConsigne(a, id, { conduite: 'agressive', pneus: 'agressive' })!.secondes;
    const x2 = effetConsigne(a, id, { conduite: 'agressive', pneus: 'agressive' })!.secondes;
    const x3 = effetConsigne(a, id, { conduite: 'agressive', pneus: 'agressive' })!.secondes;
    expect(JSON.stringify(Object.values(a.etat.voitures).map((v) => v.trains ?? null))).toBe(avant);
    expect(x2).toBe(x1);
    expect(x3).toBe(x1);
  });
});
