/**
 * D-273 — suite du bilan du testeur (D-272) : évolution ambitieuse selon l'âge du règlement, compréhension plafonnée et programme de
 * compréhension, attendu du conseil (moyenne des rangs, pas de renouvellement autour d'une réforme), format 55.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type Monde, type Reglement, type Voiture } from '../src/engine';
import { COMPREHENSION, PARI_EVOLUTION, PROGRAMME_COMPREHENSION } from '../src/engine/balance/monoplaces';
import { esperancePari, gainReussitePari, deficitEstime } from '../src/engine/systems/monoplaces/conception';
import { noterHeritage, rangAttenduMoyens } from '../src/engine/systems/economie/crises';
import { reglementEnVigueur } from '../src/engine/systems/technique/acces';
import { enveloppeRestante } from '../src/engine/systems/monoplaces/depenses';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const voitures = (m: Monde) => Object.values(table(m, TABLES.voitures)) as unknown as Voiture[];
const ecuries = (m: Monde) => Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[];
const evenements = (m: Monde, type: string) => Object.values(m.evenements).filter((e) => e.type === type);

describe('D-273 — évolution ambitieuse selon l’âge du règlement', () => {
  it('réussite × 2,3 dans un règlement neuf, × 1,8 à deux ans, × 1,3 dans un règlement mûr ; espérance cohérente', () => {
    const m = sc.creerMonde(1);
    sc.creerMoteur().avancer(m, 1);
    const r = reglementEnVigueur(m)!;
    const P = PARI_EVOLUTION;
    m.date.annee = r.debut;
    expect(gainReussitePari(m)).toBeCloseTo(P.gainReussiteMax, 6);
    m.date.annee = r.debut + P.ageJeune;
    expect(gainReussitePari(m)).toBeCloseTo(P.gainReussiteMax, 6);
    m.date.annee = r.debut + 2;
    expect(gainReussitePari(m)).toBeCloseTo((P.gainReussiteMin + P.gainReussiteMax) / 2, 6);
    m.date.annee = r.debut + P.ageMur + 3;
    expect(gainReussitePari(m)).toBeCloseTo(P.gainReussiteMin, 6);
    // Règlement mûr : l'espérance du pari est sous 1 (pari perdant en moyenne) pour une chance de 50 %.
    const e = ecuries(m)[0]!;
    const esp = esperancePari(m, e.id, 'aero');
    expect(esp).toBeGreaterThan(P.gainDeception);
    expect(esp).toBeLessThan(P.gainReussiteMin);
    // Laboratoire : valeur fixe possible.
    m.parametres['pari.gainReussite'] = 2;
    expect(gainReussitePari(m)).toBe(2);
  }, 120_000);
});

describe('D-273 — compréhension de la voiture', () => {
  it('déficit plafonné (3 points, 5 l’année d’un nouveau règlement) et estimation gardée pour l’écran et l’IA', () => {
    for (const g of [1, 2, 3, 4]) {
      const m = sc.creerMonde(g);
      sc.creerMoteur().avancer(m, 2);
      for (const v of voitures(m)) {
        expect(v.deficitComprehension ?? 0).toBeLessThanOrEqual(COMPREHENSION.plafondReforme + 1e-9);
        if ((v.deficitComprehension ?? 0) > 0.05) expect(v.deficitEstime).toBeGreaterThan(0);
      }
      const ev = evenements(m, 'voiture.comprehension');
      for (const x of ev) if (!x.contexte['reforme']) expect(Number(x.contexte['deficit'])).toBeLessThanOrEqual(COMPREHENSION.plafond + 1e-9);
    }
  }, 240_000);

  it('programme de compréhension : même commande pour tous, refusé si rien à comprendre, payé chaque semaine, arrêté une fois compris', () => {
    const m = sc.creerMonde(3), moteur = sc.creerMoteur();
    moteur.avancer(m, 2);
    const v = voitures(m).find((x) => (x.deficitEstime ?? 0) >= COMPREHENSION.seuilCompris)!;
    expect(v).toBeDefined();
    const e = table(m, TABLES.ecuries)[v.ecurie] as unknown as Ecurie;
    // Sans déficit estimé : refusé.
    const autre = voitures(m).find((x) => deficitEstime(m, x.ecurie) < COMPREHENSION.seuilCompris);
    if (autre) {
      const tpA = Object.values(table(m, TABLES.personnes)).find((p) => (p as { ecurie?: string; poste?: string; statut?: string }).ecurie === autre.ecurie && (p as { poste?: string }).poste === 'team_principal' && (p as { statut?: string }).statut === 'actif') as { id: string } | undefined;
      if (tpA && !(table(m, TABLES.ecuries)[autre.ecurie] as unknown as Ecurie).programmeComprehension)
        expect(moteur.commandes.executer(m, { type: 'comprehension.programme', auteur: tpA.id, source: 'exterieur', parametres: { ecurie: autre.ecurie, actif: true } }).ok).toBe(false);
    }
    const tp = Object.values(table(m, TABLES.personnes)).find((p) => (p as { ecurie?: string }).ecurie === e.id && (p as { poste?: string }).poste === 'team_principal' && (p as { statut?: string }).statut === 'actif') as { id: string };
    if (!e.programmeComprehension) expect(moteur.commandes.executer(m, { type: 'comprehension.programme', auteur: tp.id, source: 'exterieur', parametres: { ecurie: e.id, actif: true } }).ok).toBe(true);
    expect(e.programmeComprehension).toBe(true);
    const avant = enveloppeRestante(m, e.id);
    moteur.avancer(m, 1);
    if (e.programmeComprehension) expect(enveloppeRestante(m, e.id)).toBeLessThan(avant);
    moteur.avancer(m, 40);
    // Compris (ou budget épuisé) : le programme s'arrête de lui-même, avec un événement.
    expect(e.programmeComprehension).toBeFalsy();
    expect(evenements(m, 'comprehension.programme').some((x) => x.contexte['actif'] === false && x.acteurs.some((a) => a.id === e.id))).toBe(true);
  }, 300_000);

  it('le programme fait fondre le déficit plus vite (même graine, avec ou sans)', () => {
    const fin = (avec: boolean) => {
      const m = sc.creerMonde(6), moteur = sc.creerMoteur();
      m.parametres['pari.actif'] = 0;
      moteur.avancer(m, 2);
      const v = [...voitures(m)].sort((a, b) => (b.deficitComprehension ?? 0) - (a.deficitComprehension ?? 0))[0]!;
      const e = table(m, TABLES.ecuries)[v.ecurie] as unknown as Ecurie;
      const d0 = v.deficitComprehension ?? 0;
      for (let k = 0; k < 12; k++) { if (avec) e.programmeComprehension = true; else delete e.programmeComprehension; moteur.avancer(m, 1); }
      return (v.deficitComprehension ?? 0) / Math.max(1e-9, d0);
    };
    expect(fin(true)).toBeLessThan(fin(false));
    expect(PROGRAMME_COMPREHENSION.facteurFonte).toBeGreaterThan(1);
  }, 300_000);
});

describe('D-273 — attendu du conseil', () => {
  const prepare = () => {
    const m = sc.creerMonde(2);
    sc.creerMoteur().avancer(m, 2);
    const e = ecuries(m).find((x) => x.heritage)!;
    return { m, e };
  };

  it('au renouvellement, l’attendu est la moyenne des rangs notés (pas la dernière voiture) et le texte change', () => {
    const { m, e } = prepare();
    const h = e.heritage!;
    const a = m.date.annee;
    e.heritage = { ...h, annee: a - 4, rang: 10, rangs: { [a - 4]: 10, [a - 3]: 9, [a - 2]: 8, [a - 1]: 7 } };
    for (const r of Object.values(table(m, TABLES.reglements)) as unknown as Reglement[]) if (r.orientation !== 'initial' && (r.debut === a || r.debut === a + 1)) r.debut = a + 5;
    noterHeritage(m, e);
    const notes = [10, 9, 8, 7, e.heritage!.rangs![a]!];
    expect(e.heritage!.annee).toBe(a);
    expect(e.heritage!.recalcule).toBe(true);
    expect(e.heritage!.rang).toBe(Math.round(notes.reduce((x, y) => x + y, 0) / notes.length));
    expect(rangAttenduMoyens(m, e.id)).toBe(e.heritage!.rang);
  }, 120_000);

  it('pas de renouvellement l’année d’un nouveau règlement ni la saison qui la précède', () => {
    const { m, e } = prepare();
    const a = m.date.annee;
    const r = Object.values(table(m, TABLES.reglements))[0] as unknown as Reglement;
    for (const debut of [a, a + 1]) {
      table(m, TABLES.reglements)['reg_test_d273'] = { ...r, id: 'reg_test_d273', orientation: 'aero', statut: 'annonce', debut, fin: debut + 4 } as never;
      e.heritage = { personne: e.heritage!.personne, annee: a - 4, rang: 10, rangs: { [a - 4]: 10 } };
      noterHeritage(m, e);
      expect(e.heritage!.annee).toBe(a - 4);
      expect(e.heritage!.rang).toBe(10);
    }
  }, 120_000);
});

describe('D-273 — sauvegarde format 55', () => {
  it('une sauvegarde au format 54 se charge (champs facultatifs, rien à convertir)', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 2);
    for (const v of voitures(m)) delete v.deficitEstime;
    for (const e of ecuries(m)) { delete e.programmeComprehension; if (e.heritage) { delete e.heritage.rangs; delete e.heritage.recalcule; } }
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":54'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(55);
  }, 120_000);
});
