/** D-359 (lot 3 du mode autonome) : annonce gardée au lancement, rendement constaté, migration du format 66. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, rendementConstate, serialiser, table, TABLES, VERSION_FORMAT, type PieceVoiture } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-359 — rendement constaté', () => {
  it('les pièces conçues gardent l’annonce, le rendement se calcule, l’ancienne sauvegarde se charge', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 60);
    const ps = (Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.annonceLancement);
    expect(ps.length).toBeGreaterThan(10);
    for (const x of ps) expect(x.annonceLancement!.attendue).toBeGreaterThanOrEqual(x.annonceLancement!.base - 5);
    const r = ['eq_williams', 'eq_mclaren', 'eq_ferrari'].map((id) => rendementConstate(m, id, 'aero')).find(Boolean);
    expect(r).toBeTruthy();
    expect(r!.pieces).toBeGreaterThanOrEqual(3);
    expect(r!.rapport).toBeGreaterThan(0);
    expect(r!.rapport).toBeLessThan(3);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(67);
    // Une pièce d'une ancienne sauvegarde (sans annonce) n'entre pas dans le calcul.
    const id = ps[0]!.ecurie;
    const avant = rendementConstate(m, id, 'aero')?.pieces ?? 0;
    const pa = ps.filter((x) => x.ecurie === id);
    for (const x of pa) delete x.annonceLancement;
    expect(rendementConstate(m, id, 'aero')).toBeNull();
    expect(avant).toBeGreaterThanOrEqual(0);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":66'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
  }, 180_000);
});
