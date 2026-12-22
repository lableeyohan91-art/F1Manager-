/**
 * Audit du testeur v1.99.15, point 3b (casses non réparables faute de budget).
 * D-350 : quand l'argent restant est inférieur à la réserve pour les casses, le remplacement d'une pièce cassée couvert par cet argent
 * n'est plus refusé (avant : refusé, d'autant plus que la réserve était grosse).
 * D-351 : le refus indique la hausse du budget de développement qui débloque la fabrication.
 * D-352 : moteur, électrique ou boîte cassé sans ancien élément en bon état et sans budget : le joueur remonte le moins usé de ses
 * anciens éléments, comme l'IA (avant : un neuf payé même budget vide).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, lireMeca, table, TABLES, teamPrincipal, type Ecurie, type Monde } from '../src/engine';
import { depenser, enveloppeRestante, reserveCassesRestante } from '../src/engine/systems/monoplaces/depenses';
import { conseilBudgetFabrication, devisFabrication, motifRefusFabrication } from '../src/engine/systems/monoplaces/fabrication';
import { decisionsMecanique } from '../src/engine/systems/monoplaces/mecanique';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { MECANIQUE } from '../src/engine/balance/monoplaces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ID = 'eq_williams';
const ecurie = (m: Monde) => table(m, TABLES.ecuries)[ID] as unknown as Ecurie;
const total = (m: Monde) => enveloppeRestante(m, ID) + reserveCassesRestante(m, ID);

function partie(semaines: number) {
  const m = sc.creerMonde(11), moteur = sc.creerMoteur();
  ecurie(m).pilotee = true;
  ecurie(m).delegationRecherche = false;
  moteur.avancer(m, semaines);
  for (const k of Object.keys(table(m, TABLES.fabrications))) delete table(m, TABLES.fabrications)[k];
  return { m, tp: teamPrincipal(m, ID)! };
}

describe('Casses et budget (D-350 à D-352)', () => {
  it('D-350 : argent restant sous la réserve, mais suffisant : le remplacement d’une casse est accepté', () => {
    const { m, tp } = partie(8);
    const p = piecesInstallees(m, ID, 1).find((x) => x.type === 'aileron_avant')!;
    p.abimeeSur = [1]; p.stock = 0;
    const cout = devisFabrication(m, ID, 'aileron_avant', 1, 'normale').coutMEUR;
    expect(reserveCassesRestante(m, ID)).toBeGreaterThan(cout * 2);
    // Il reste moins que la réserve, mais plus que le coût du remplacement.
    depenser(m, ID, total(m) - Math.min(reserveCassesRestante(m, ID) * 0.8, cout * 2));
    expect(total(m)).toBeLessThan(reserveCassesRestante(m, ID));
    expect(total(m)).toBeGreaterThan(cout);
    expect(motifRefusFabrication(m, tp.id, { ecurie: ID, piece: p.id, quantite: 1, approche: 'normale' })).toBeNull();
    // Sans casse, la même commande reste refusée : la réserve ne sert qu'aux casses (D-274).
    p.abimeeSur = [];
    expect(motifRefusFabrication(m, tp.id, { ecurie: ID, piece: p.id, quantite: 1, approche: 'normale' })).toMatch(/ne couvre pas/);
  });

  it('D-351 : budget épuisé : le refus indique la hausse du budget de développement', () => {
    const { m, tp } = partie(8);
    const p = piecesInstallees(m, ID, 1).find((x) => x.type === 'aileron_avant')!;
    p.abimeeSur = [1]; p.stock = 0;
    depenser(m, ID, total(m));
    const motif = motifRefusFabrication(m, tp.id, { ecurie: ID, piece: p.id, quantite: 1, approche: 'normale' })!;
    expect(motif).toMatch(/ne couvre pas/);
    expect(motif).toMatch(/Relevez le budget de développement d’au moins \d+,\d M€|la place sous le plafond de dépenses ne suffit pas/);
    p.abimeeSur = [1];
    expect(conseilBudgetFabrication(m, ID, 'aileron_avant', 1, 'normale')).not.toBe('');
  });

  it('D-351 (audit 22/12) : la hausse conseillée, appliquée par la commande, débloque vraiment la fabrication ; sinon le plafond est cité', () => {
    let debloques = 0, bloques = 0;
    for (const id of ['eq_williams', 'eq_haas', 'eq_mclaren', 'eq_alpine']) {
      const m = sc.creerMonde(11), moteur = sc.creerMoteur();
      const e = table(m, TABLES.ecuries)[id] as unknown as Ecurie;
      e.pilotee = true; e.delegationRecherche = false;
      moteur.avancer(m, 8);
      const tp = teamPrincipal(m, id)!;
      const p = piecesInstallees(m, id, 1).find((x) => x.type === 'aileron_avant')!;
      p.stock = 0;
      depenser(m, id, enveloppeRestante(m, id) + reserveCassesRestante(m, id));
      const avant = JSON.stringify(m);
      const c = conseilBudgetFabrication(m, id, 'aileron_avant', 2, 'normale');
      expect(JSON.stringify(m)).toBe(avant);
      const h = /d’au moins (\d+),(\d) M€/.exec(c);
      if (!h) { expect(c).toMatch(/plafond de dépenses ne suffit pas/); bloques++; continue; }
      const fi = (Object.values(table(m, TABLES.finances)) as unknown as { ecurie: string; budget: { developpementMEUR: number } }[]).find((f) => f.ecurie === id)!;
      const r = moteur.commandes.executer(m, { type: 'budget.developpement', auteur: tp.id, source: 'exterieur', parametres: { ecurie: id, montant: fi.budget.developpementMEUR + Number(`${h[1]}.${h[2]}`) } });
      expect(r.ok).toBe(true);
      expect(motifRefusFabrication(m, tp.id, { ecurie: id, piece: p.id, quantite: 2, approche: 'normale' })).toBeNull();
      debloques++;
    }
    expect(debloques + bloques).toBe(4);
    expect(debloques).toBeGreaterThanOrEqual(1);
    expect(bloques).toBeGreaterThanOrEqual(1);
  }, 120_000);

  it('D-352 : boîte cassée, aucun ancien en bon état, budget vide : le joueur remonte la moins usée, sans payer de neuve', () => {
    const { m, tp } = partie(8);
    const e = ecurie(m);
    const v = lireMeca(m, e, 1)!;
    const q = MECANIQUE.types.boite.quota;
    // Quota atteint : la montée (cassée), une usée à 25 % (sous le seuil de remontage), les autres cassées.
    v.elements['boite'] = Array.from({ length: q }, (_, i) => (i === 1 ? 0.25 : 0));
    v.monte['boite'] = 0;
    depenser(m, ID, enveloppeRestante(m, ID) + 1);
    expect(enveloppeRestante(m, ID)).toBeLessThan(MECANIQUE.types.boite.prixMEUR);
    decisionsMecanique(m, () => false, () => tp.id, () => undefined);
    expect(v.monte['boite']).toBe(1);
    expect(v.elements['boite']!.length).toBe(q);
  });

  it('D-352 : budget vide mais l’usé ne tient pas une course : un neuf est acheté', () => {
    const { m, tp } = partie(8);
    const v = lireMeca(m, ecurie(m), 1)!;
    const q = MECANIQUE.types.boite.quota;
    const presqueMorte = (MECANIQUE.coursesMinUse / MECANIQUE.types.boite.vieGP) * 0.5;
    v.elements['boite'] = Array.from({ length: q }, (_, i) => (i === 1 ? presqueMorte : 0));
    v.monte['boite'] = 0;
    depenser(m, ID, enveloppeRestante(m, ID) + 1);
    decisionsMecanique(m, () => false, () => tp.id, () => undefined);
    expect(v.elements['boite']!.length).toBe(q + 1);
    expect(v.monte['boite']).toBe(q);
  });

  it('D-352 : avec du budget, le joueur reçoit toujours un élément neuf ; sans aucun élément en état, un neuf quand même', () => {
    const a = partie(8);
    const va = lireMeca(a.m, ecurie(a.m), 1)!;
    const q = MECANIQUE.types.boite.quota;
    va.elements['boite'] = Array.from({ length: q }, (_, i) => (i === 1 ? 0.25 : 0));
    va.monte['boite'] = 0;
    decisionsMecanique(a.m, () => false, () => a.tp.id, () => undefined);
    expect(va.elements['boite']!.length).toBe(q + 1);
    const b = partie(8);
    const vb = lireMeca(b.m, ecurie(b.m), 1)!;
    vb.elements['boite'] = Array.from({ length: q }, () => 0);
    vb.monte['boite'] = 0;
    depenser(b.m, ID, enveloppeRestante(b.m, ID) + 1);
    decisionsMecanique(b.m, () => false, () => b.tp.id, () => undefined);
    expect(vb.elements['boite']!.length).toBe(q + 1);
  });
});
