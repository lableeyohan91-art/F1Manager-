/**
 * D-280 (lot 2 des duels) — choix du panneau de duel pour un seul tour (`course.ordre`, champ `duelTour`) : validé comme les autres
 * ordres, appliqué au tour indiqué seulement ; sans choix, le pilote décide.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;

describe('D-280 — panneau de duel', () => {
  it('le choix d’un tour est validé, puis joué à chaque tour de duel où il est donné', () => {
    const m = sc.creerMonde(6), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = prochainGp(m);
    const e = 'eq_alpine', tp = teamPrincipal(m, e)!;
    const pilotes = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.ecurie === e && p.poste === 'pilote_titulaire' && p.statut === 'actif');
    const cmd = (pilote: string, prm: Record<string, unknown>) => mo.commandes.executer(m, { type: 'course.ordre', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: e, pilote, ...prm } });
    // Validation : « auto » n'est pas un choix de panneau (sans choix, le pilote décide) ; plan et réponse doivent exister.
    expect(cmd(pilotes[0]!.id, { tour: 3, duelTour: { plan: 'auto' } }).ok).toBe(false);
    expect(cmd(pilotes[0]!.id, { tour: 3, duelTour: { plan: 'couvrir' } }).ok).toBe(false);
    expect(cmd(pilotes[0]!.id, { tour: 3, duelTour: {} }).ok).toBe(false);
    expect(cmd(pilotes[0]!.id, { tour: 3, duelTour: { reponse: 'n_importe_quoi' } }).ok).toBe(false);
    const tours = apercuGrandPrix(m, gp.id, 0)!.tours;
    // « Croisement » en attaque et « Défendre en sortie » en défense, à chaque tour, pour les deux pilotes.
    for (const p of pilotes) for (let t = 1; t <= tours; t++) expect(cmd(p.id, { tour: t, duelTour: { plan: 'croisement', reponse: 'sortie' } }).ok).toBe(true);
    const fin = apercuGrandPrix(m, gp.id, tours)!;
    let vus = 0;
    for (const p of pilotes) {
      const v = fin.etat.voitures[p.id]!;
      if (v.dernierPlan) { expect(v.dernierPlan).toBe('croisement'); vus++; }
      if (v.derniereReponse) { expect(v.derniereReponse).toBe('sortie'); vus++; }
    }
    expect(vus).toBeGreaterThan(0);
  }, 300_000);
});
