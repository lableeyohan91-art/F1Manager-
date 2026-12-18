/**
 * D-335 — retrait de l'évolution ambitieuse (règle de sortie D-334 ter) : plus aucun projet ambitieux, ni pour l'IA ni par commande ;
 * migration v63 → v64 (projet ambitieux en cours rendu normal, file d'attente nettoyée, verdict en attente révélé).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type PieceVoiture } from '../src/engine';
import { lancerProjet } from '../src/engine/systems/monoplaces/conception';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-335 — plus d’évolution ambitieuse', () => {
  it('l’IA n’en lance aucune et le paramètre « ambitieux » d’une commande est sans effet', () => {
    const m = sc.creerMonde(4);
    sc.creerMoteur().avancer(m, 30);
    const projets = Object.values(table(m, TABLES.projetsConception)) as unknown as Record<string, unknown>[];
    expect(projets.length).toBeGreaterThan(0);
    expect(projets.some((p) => 'ambitieux' in p)).toBe(false);
    expect(Object.values(m.evenements).some((e) => e.type === 'conception.pari_resultat' || e.type === 'conception.verdict')).toBe(false);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    for (const id of Object.keys(table(m, TABLES.projetsConception))) delete table(m, TABLES.projetsConception)[id];
    const actuelle = piecesInstallees(m, e.id).find((x) => x.type === 'chassis')!;
    const normal = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept });
    delete table(m, TABLES.projetsConception)[normal.id];
    const demande = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept, ambitieux: true });
    expect('ambitieux' in demande).toBe(false);
    expect(demande.joursTotal).toBe(normal.joursTotal);
    expect(demande.coutMEUR).toBe(normal.coutMEUR);
  }, 240_000);

  it('migration v63 → v64 : projet ambitieux en cours rendu normal, file nettoyée, verdict révélé', () => {
    const m = sc.creerMonde(2);
    sc.creerMoteur().avancer(m, 3);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    const actuelle = piecesInstallees(m, e.id).find((x) => x.type === 'chassis')!;
    for (const id of Object.keys(table(m, TABLES.projetsConception))) delete table(m, TABLES.projetsConception)[id];
    const p = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept });
    // Projet tel qu'une sauvegarde 1.99.11 l'aurait : deux fois plus long, heures et CFD déjà reçues.
    Object.assign(p, { ambitieux: true, joursTotal: 2 * p.joursTotal, joursRestants: 2 * p.joursRestants - 10, heures: 40, cfd: 8 });
    const jours = p.joursTotal, restants = p.joursRestants;
    Object.assign(e, { fileProjets: [{ type: 'aileron_avant', concept: 0, ambitieux: true }] });
    Object.assign(actuelle, { verdict: { reussi: false, estimeeApres: 3.21 } });
    const texte = serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":63');
    const migre = deserialiser(texte);
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(64); // D-331 : format 65 depuis
    const q = table(migre, TABLES.projetsConception)[p.id] as unknown as Record<string, number | undefined>;
    expect('ambitieux' in q).toBe(false);
    expect(q['joursTotal']).toBeCloseTo(jours / 2, 2);
    expect(q['joursRestants']).toBeCloseTo(restants / 2, 2);
    expect(q['heures']).toBe(20);
    expect(q['cfd']).toBe(4);
    const e2 = table(migre, TABLES.ecuries)[e.id] as unknown as Ecurie;
    expect(e2.fileProjets).toEqual([{ type: 'aileron_avant', concept: 0 }]);
    const piece = table(migre, TABLES.pieces)[actuelle.id] as unknown as PieceVoiture & { verdict?: unknown };
    expect(piece.verdict).toBeUndefined();
    expect(piece.estimee).toBe(3.21);
    // La partie migrée continue.
    sc.creerMoteur().avancer(migre, 2);
  }, 240_000);
});
