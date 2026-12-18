/**
 * D-336 — 2 projets en même temps par pôle (au lieu de 3) ; l'effectif visé par l'IA reste calculé sur 3 projets ; le conseil de
 * recherche ne dépasse pas les emplacements.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Ecurie } from '../src/engine';
import { IA_EFFECTIFS, PROJETS_PAR_POLE, RECRUTEMENT_DEPARTEMENT } from '../src/engine/balance/capacites';
import { PIECES, type TypePiece } from '../src/engine/balance/monoplaces';
import { emplacements, rechercheConseillee } from '../src/engine/systems/monoplaces/conception';
import { effectifVise } from '../src/engine/systems/economie/capacites';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-336 — projets par pôle', () => {
  it('2 emplacements par pôle pour toutes les écuries, effectif visé inchangé, conseil de recherche borné', () => {
    const m = sc.creerMonde(1);
    expect(PROJETS_PAR_POLE).toBe(2);
    for (const e of Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]) {
      expect(emplacements(m, e.id, 'aero')).toBe(2);
      expect(emplacements(m, e.id, 'conception')).toBe(2);
      for (const semaine of [5, 30, 45]) { m.date.semaine = semaine; expect(rechercheConseillee(m, e.id).parPole).toBeLessThanOrEqual(2); }
    }
    expect(IA_EFFECTIFS.projetsReference).toBe(3);
    const [min, max] = RECRUTEMENT_DEPARTEMENT.bornes['aero']!;
    expect(effectifVise('aero')).toBe(Math.min(max, Math.max(min, 3 * IA_EFFECTIFS.cibleParProjet)));
  });

  it('l’IA ne mène jamais plus de 2 projets en conception par pôle', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    for (let w = 0; w < 30; w++) {
      mo.avancer(m, 1);
      const parPole = new Map<string, number>();
      for (const p of Object.values(table(m, TABLES.projetsConception)) as unknown as { ecurie: string; type: string; fabricationJoursRestants?: number }[]) {
        if (p.fabricationJoursRestants !== undefined) continue; // même décompte que le moteur (motifRefusProjet)
        const pole = PIECES[p.type as TypePiece].pole;
        parPole.set(`${p.ecurie}:${pole}`, (parPole.get(`${p.ecurie}:${pole}`) ?? 0) + 1);
      }
      for (const n of parPole.values()) expect(n).toBeLessThanOrEqual(2);
    }
  }, 240_000);
});
