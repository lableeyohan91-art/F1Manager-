/**
 * D-215 — carrière du manager (fiche docs/systemes/fiche-carriere-manager.md) : avertissement avant renvoi, classement attendu sur les
 * moyens non contrôlés, objectif plancher, argent dormant repris, recul de la voiture expliqué.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, ecuriesActives, financesDe, rangAttendu, table, TABLES, type Evenement, type Monde } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
let m: Monde;
const SAISONS = 7;
/** Reculs relevés au fil de la simulation (les faits d'importance 1 peuvent être effacés plus tard : volume borné des événements). */
const reculs: Evenement[] = [];

beforeAll(() => {
  m = sc.creerMonde(8);
  const mo = sc.creerMoteur();
  for (let k = 0; k < 52 * SAISONS + 2; k++) {
    mo.avancerUneSemaine(m);
    if (m.date.semaine % 4 === 0) for (const x of Object.values(m.evenements) as Evenement[]) if (x.type === 'voiture.recul' && !reculs.some((y) => y.id === x.id)) reculs.push(x);
  }
}, 600_000);

const evts = (type: string) => (Object.values(m.evenements) as Evenement[]).filter((x) => x.type === type);

describe('D-215 — carrière du manager', () => {
  it('aucun renvoi par le conseil sans avertissement la saison précédente (mêmes règles pour l’IA)', () => {
    const renvois = evts('conseil.licenciement_tp');
    for (const r of renvois) {
      const ec = r.acteurs.find((a) => a.role === 'auteur')!.id, tp = r.acteurs.find((a) => a.role === 'cible')!.id;
      const avert = evts('conseil.avertissement').find((a) => a.acteurs.some((x) => x.id === ec) && a.acteurs.some((x) => x.id === tp) && a.date.annee === r.date.annee - 1);
      expect(avert, `renvoi ${r.id} sans avertissement`).toBeDefined();
    }
    // Des avertissements existent sur 7 saisons (sinon le test ne prouve rien).
    expect(evts('conseil.avertissement').length + evts('conseil.avertissement_leve').length).toBeGreaterThan(0);
  });

  it('le classement attendu ne dépend pas des recettes de l’an dernier (refuser les sponsors ne baisse plus l’exigence)', () => {
    const e = ecuriesActives(m)[0]!;
    const avant = rangAttendu(m, e.id);
    const fi = financesDe(m, e.id)!;
    const sauvegarde = fi.historique.map((h) => ({ ...h }));
    for (const h of fi.historique) { h.sponsors = 0; h.primes = 0; h.commercial = 0; }
    expect(rangAttendu(m, e.id)).toBe(avant);
    fi.historique = sauvegarde;
  });

  it('l’objectif du propriétaire ne descend jamais sous le rang permis par les moyens', () => {
    for (const e of ecuriesActives(m)) {
      const o = financesDe(m, e.id)?.objectifProprietaire;
      if (o) expect(o.place).toBeLessThanOrEqual(rangAttendu(m, e.id));
    }
  });

  it('le recul de la voiture est expliqué, avec au moins une cause', () => {
    const r = reculs;
    expect(r.length).toBeGreaterThan(0);
    for (const x of r) {
      expect((x.contexte['causes'] as string[]).length).toBeGreaterThan(0);
      expect(Number(x.contexte['apres'])).toBeGreaterThan(Number(x.contexte['avant']));
    }
  });
});

describe('D-215 — l’argent dormant est repris par le propriétaire', () => {
  it('une écurie de fond de classement très riche paie des dividendes sur l’argent dormant', () => {
    const w = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(w, 50);
    const s = table(w, TABLES.saisons)[`ssn_${w.date.annee}`] as unknown as { constructeurs: { ecurie: string }[] };
    const dernier = s.constructeurs.at(-1)!.ecurie;
    const fi = financesDe(w, dernier)!;
    fi.tresorerieMEUR = 2000;
    mo.avancer(w, 4);
    const div = (Object.values(w.evenements) as Evenement[]).filter((x) => x.type === 'finances.dividendes' && x.acteurs.some((a) => a.id === dernier));
    expect(div.length).toBeGreaterThan(0);
    expect(financesDe(w, dernier)!.tresorerieMEUR).toBeLessThan(2000);
  }, 300_000);
});
