/**
 * D-317 (audit v1.74, point 1) — cible d'un projet relevée au lancement (comme l'effet prévu) ; format 62. Le reste de D-317 (évolution
 * ambitieuse) a été retiré par D-335.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type PieceVoiture, type ProjetConception } from '../src/engine';
import { avancerProjetsConception, cibleProjet, lancerProjet } from '../src/engine/systems/monoplaces/conception';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-317 — cible relevée au lancement', () => {
  it('la cible est relevée au lancement et sert au calcul du gain, même si les rivaux progressent pendant le projet', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 1);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    const actuelle = piecesInstallees(m, e.id).find((x) => x.type === 'chassis')!;
    for (const p of Object.values(table(m, TABLES.projetsConception)) as unknown as ProjetConception[]) if (p.ecurie === e.id && p.type === 'chassis') delete table(m, TABLES.projetsConception)[p.id];
    const p = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept });
    expect(p.cibleLancement).toBeCloseTo(cibleProjet(m, e, 'chassis'), 2);
    // Écart nul au lancement, puis les rivaux font un bond : le projet ne doit rien en profiter.
    p.cibleLancement = actuelle.efficacite;
    for (const x of Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]) if (x.ecurie !== e.id && x.type === 'chassis') x.efficacite += 5;
    delete p.evenementPrevu; delete p.bonusEfficacite; delete p.defaut; delete p.echec;
    p.joursRestants = 0.01;
    avancerProjetsConception(m);
    const version = (Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.ecurie === e.id && x.type === 'chassis').sort((a, b) => b.version - a.version)[0]!;
    expect(version.efficacite).toBeCloseTo(actuelle.efficacite, 1);
  }, 120_000);

  it('migration v61 → v62 : la partie se recharge', () => {
    const m = sc.creerMonde(2);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":61'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(62);
  });
});
