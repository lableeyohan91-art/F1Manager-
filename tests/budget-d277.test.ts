/**
 * D-277 — le budget de pièces ne devient plus négatif « tout seul » : la coupe de trésorerie porte sur le budget libre restant,
 * et des frais fixes apparus en cours d'année ne reprennent pas un budget déjà dépensé.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type Finances, type Monde } from '../src/engine';
import { depenser, enveloppeRestante, reserveCassesRestante } from '../src/engine/systems/monoplaces/depenses';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecuries = (m: Monde) => (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');
const finances = (m: Monde, id: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id)!;

describe('D-277 — budget de pièces', () => {
  it('une coupe de trésorerie ne prend que sur le budget libre restant (la réserve reste)', () => {
    const m = sc.creerMonde(11), moteur = sc.creerMoteur();
    moteur.avancer(m, 14);
    const e = ecuries(m)[3]!;
    const fi = finances(m, e.id);
    // D-334 : marge portée de 12 à 25 M€ (avec le verdict en piste, l'écurie fabrique un peu plus cette semaine-là et passait sous zéro).
    depenser(m, e.id, Math.max(0, enveloppeRestante(m, e.id) - 25));
    fi.tresorerieMEUR = -500;
    const reserve = reserveCassesRestante(m, e.id);
    moteur.avancer(m, 4);
    const coupe = Object.values(m.evenements).find((x) => x.type === 'finances.coupe_budget' && x.acteurs.some((a) => a.id === e.id));
    expect(coupe).toBeDefined();
    expect(Number(coupe!.contexte['libreAvant'])).toBeGreaterThan(0);
    // Avant D-277 : −20 % du budget annuel, soit un budget libre très négatif.
    expect(enveloppeRestante(m, e.id)).toBeGreaterThan(-1);
    expect(reserveCassesRestante(m, e.id)).toBeGreaterThan(reserve - 1.01);
  }, 300_000);

  it('des frais fixes nouveaux en cours d’année ne réduisent pas le budget utile retenu', () => {
    const m = sc.creerMonde(12), moteur = sc.creerMoteur();
    moteur.avancer(m, 14);
    const e = ecuries(m)[2]!;
    const avant = enveloppeRestante(m, e.id);
    const fi = finances(m, e.id);
    expect(fi.depensesTechniques?.utileMEUR).toBeGreaterThan(0);
    // Plafond visé abaissé (comme si les frais fixes avaient augmenté d'autant) : le budget utile retenu ne bouge pas ;
    // seule la place exacte sous le plafond (calculée à part) peut encore limiter.
    const retenu = fi.depensesTechniques!.utileMEUR!;
    fi.budget.plafondVise -= 3;
    enveloppeRestante(m, e.id);
    expect(fi.depensesTechniques!.utileMEUR).toBe(retenu);
    expect(Number.isFinite(avant)).toBe(true);
  }, 300_000);

  it('une sauvegarde au format 56 se charge', () => {
    const m = sc.creerMonde(13);
    sc.creerMoteur().avancer(m, 2);
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":56'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(57);
  }, 120_000);
});
