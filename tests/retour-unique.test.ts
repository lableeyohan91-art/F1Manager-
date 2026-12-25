/** Porteur (25/12, audit de santé) : un seul retour de la retraite par carrière ; format 68 avec migration. */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, type Personne } from '../src/engine';
import { VERSION_FORMAT } from '../src/engine/core/monde';
import { RETOUR } from '../src/engine/balance/carriere';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Retour de la retraite', () => {
  it('jamais plus d’un retour par carrière en 10 saisons (graine 8, où un pilote revenait deux fois)', () => {
    expect(RETOUR.retoursMax).toBe(1);
    const m = sc.creerMonde(8), mo = sc.creerMoteur();
    mo.avancer(m, 52 * 10);
    const ps = Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
    expect(ps.some((p) => (p.carriere?.retours ?? 0) === 1)).toBe(true);
    expect(ps.every((p) => (p.carriere?.retours ?? 0) <= RETOUR.retoursMax)).toBe(true);
  }, 900_000);

  it('une sauvegarde au format 67 se charge (migration vers le format actuel)', () => {
    const m = sc.creerMonde(3);
    expect(VERSION_FORMAT).toBe(68);
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":67'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
  });
});
