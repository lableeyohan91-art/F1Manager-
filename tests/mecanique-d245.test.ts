/**
 * D-245 — usure du moteur, de l'électrique et de la boîte : usure après chaque Grand Prix, quota, pénalités sur la grille, coût au-delà
 * du quota, forfait ajouté au plafond, remplacement par l'IA, perte de temps et risque de panne, format 51.
 */
import { describe, expect, it } from 'vitest';
import {
  appliquerPenalites, creerScenarioGrille2026, deserialiser, forfaitMecanique, lireMeca, perteMecaPct, plafond, probaPanneElement, serialiser,
  table, TABLES, teamPrincipal, VERSION_FORMAT, type Ecurie, type GrandPrix, type Monde,
} from '../src/engine';
import { MECANIQUE } from '../src/engine/balance/monoplaces';
import { PLAFOND_BUDGETAIRE_MEUR } from '../src/engine/balance/reglement';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;
const gps = (m: Monde) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.saison === m.date.annee).sort((a, b) => a.manche - b.manche);

function jusquAuGP(n: number) {
  const m = sc.creerMonde(4);
  ecurie(m, 'eq_williams').pilotee = true;
  ecurie(m, 'eq_williams').delegationRecherche = false;
  const moteur = sc.creerMoteur();
  for (let i = 0; i < 60 && gps(m).filter((g) => g.termine).length < n; i++) moteur.avancer(m, 1);
  return { m, moteur, tp: teamPrincipal(m, 'eq_williams')! };
}

describe('D-245 — usure mécanique', () => {
  it('les éléments s’usent à chaque Grand Prix ; l’IA change avant la casse ; le forfait relève le plafond', () => {
    const { m } = jusquAuGP(3);
    const v = lireMeca(m, ecurie(m, 'eq_williams'), 1)!;
    expect(v).toBeDefined();
    expect(v.elements['moteur']![v.monte['moteur']!]!).toBeLessThan(1);
    expect(v.elements['boite']![0]!).toBeLessThan(0.8);
    for (const id of ['eq_mercedes', 'eq_haas']) for (const n of [1, 2]) {
      const w = lireMeca(m, ecurie(m, id), n)!;
      for (const t of ['moteur', 'electrique', 'boite']) expect(w.elements[t]![w.monte[t]!]!).toBeGreaterThan(0);
    }
    expect(forfaitMecanique(m)).toBeCloseTo(15.2, 6);
    expect(plafond(m)).toBeCloseTo(PLAFOND_BUDGETAIRE_MEUR + 15.2, 6);
  });

  it('monter un élément neuf : quota, puis pénalité (10 puis 5) et coût ; un ancien se remonte sans pénalité', () => {
    const { m, moteur, tp } = jusquAuGP(1);
    const e = ecurie(m, 'eq_williams');
    const monter = (unite: number | string) => moteur.commandes.executer(m, { type: 'mecanique.monter', auteur: tp.id, source: 'exterieur', parametres: { ecurie: e.id, voiture: 1, element: 'boite', unite } });
    for (let i = 0; i < MECANIQUE.types.boite.quota - 1; i++) expect(monter('neuf')).toEqual({ ok: true });
    expect(lireMeca(m, e, 1)!.penalite ?? 0).toBe(0);
    const avant = e.mecanique!.voitures['1']!;
    expect(monter('neuf')).toEqual({ ok: true });
    expect(avant.penalite).toBe(MECANIQUE.penalitePremiere);
    expect(monter('neuf')).toEqual({ ok: true });
    expect(avant.penalite).toBe(MECANIQUE.penalitePremiere + MECANIQUE.penaliteSuivante);
    expect(monter(1)).toEqual({ ok: true }); // remonter le premier : pas de pénalité de plus
    expect(avant.penalite).toBe(MECANIQUE.penalitePremiere + MECANIQUE.penaliteSuivante);
    expect(monter(99).ok).toBe(false);
    expect(moteur.commandes.executer(m, { type: 'mecanique.monter', auteur: tp.id, source: 'exterieur', parametres: { ecurie: e.id, voiture: 3, element: 'boite', unite: 'neuf' } }).ok).toBe(false);
  });

  it('pénalités : recul sur la grille, ordre conservé ; usure : perte de temps et pannes croissantes', () => {
    expect(appliquerPenalites(['a', 'b', 'c', 'd'], new Map([['a', 2]]))).toEqual(['b', 'c', 'a', 'd']);
    expect(appliquerPenalites(['a', 'b', 'c'], new Map([['a', 10]]))).toEqual(['b', 'c', 'a']);
    expect(probaPanneElement(0.5)).toBe(MECANIQUE.panneBase);
    expect(probaPanneElement(0.1)).toBeGreaterThan(probaPanneElement(0.19));
    expect(probaPanneElement(0)).toBe(1);
    const { m } = jusquAuGP(1);
    const e = ecurie(m, 'eq_williams');
    const v = e.mecanique!.voitures['1']!;
    v.elements['moteur']![v.monte['moteur']!] = 0.1;
    expect(perteMecaPct(m, e, 1)).toBeGreaterThan(0);
    expect(perteMecaPct(m, e, 2)).toBeLessThan(perteMecaPct(m, e, 1));
  });

  it('format 51 : une sauvegarde au format 50 n’applique pas d’usure aux Grands Prix déjà courus', () => {
    const { m } = jusquAuGP(1);
    const g = gps(m)[0]!;
    delete g.usureFaite;
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":50'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect((table(migre, TABLES.grandsPrix)[g.id] as unknown as GrandPrix).usureFaite).toBe(true);
  });
});
