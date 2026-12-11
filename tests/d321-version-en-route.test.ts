/**
 * D-321 (audit v1.74, point 9) : un projet sur une pièce dont une version meilleure est déjà conçue ou en réserve part de cette version.
 * L'effet prévu, le projet conseillé et le choix de l'IA en tiennent compte.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Ecurie } from '../src/engine';
import { efficaciteAttendue, referenceProjet, versionEnRoute } from '../src/engine/systems/monoplaces/conception';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import type { PieceVoiture } from '../src/engine/model/types';
import { reglementEnVigueur } from '../src/engine/systems/technique/acces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-321 — version déjà en route', () => {
  it('une version conçue meilleure devient la référence du projet ; une version moins bonne est ignorée', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 3);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    const type = 'aileron_avant' as const;
    const pieces = table(m, TABLES.pieces) as unknown as Record<string, PieceVoiture>;
    // On part d'un état sans autre version de cette pièce.
    for (const p of Object.values(pieces)) if (p.ecurie === e.id && p.type === type && p.id !== piecesInstallees(m, e.id).find((x) => x.type === type)?.id) delete pieces[p.id];
    const montee = piecesInstallees(m, e.id).find((x) => x.type === type)!;
    expect(versionEnRoute(m, e.id, type)).toBeUndefined();
    const sansRoute = efficaciteAttendue(m, e, type, montee.concept);
    expect(referenceProjet(m, e, type).efficacite).toBe(montee.efficacite);

    // Version moins bonne en réserve : ignorée.
    const estMontee = montee.estimee ?? montee.efficacite;
    const reglement = reglementEnVigueur(m)?.id ?? '';
    pieces['pce_test_moins'] = { ...montee, id: 'pce_test_moins', version: montee.version + 1, efficacite: estMontee - 1, estimee: estMontee - 1, stock: 1, conceptionSeule: false, reglement, installee: false };
    expect(versionEnRoute(m, e.id, type)).toBeUndefined();

    // Version meilleure conçue, pas encore fabriquée : référence du projet ; le gain prévu au-delà d'elle est plus petit.
    pieces['pce_test_plus'] = { ...montee, id: 'pce_test_plus', version: montee.version + 2, efficacite: estMontee + 2, estimee: estMontee + 2, stock: 0, conceptionSeule: true, reglement, installee: false };
    expect(versionEnRoute(m, e.id, type)?.id).toBe('pce_test_plus');
    expect(referenceProjet(m, e, type).efficacite).toBe(estMontee + 2);
    const avecRoute = efficaciteAttendue(m, e, type, montee.concept);
    expect(avecRoute - (estMontee + 2)).toBeLessThan(sansRoute - montee.efficacite);
  }, 120_000);
});
