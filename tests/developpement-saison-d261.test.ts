/**
 * D-261 — développement pendant la saison : compréhension de la voiture neuve, format 54 (les évolutions ambitieuses ont été retirées par D-335).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Monde, type Voiture } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const voitures = (m: Monde) => Object.values(table(m, TABLES.voitures)) as unknown as Voiture[];
const evenements = (m: Monde, type: string) => Object.values(m.evenements).filter((e) => e.type === type);

describe('D-261 — compréhension de la voiture', () => {
  it('déficit tiré en début de saison, qui fond au fil des Grands Prix ; estimation de l’ingénieur pour le joueur', () => {
    const m = sc.creerMonde(3), moteur = sc.creerMoteur();
    moteur.avancer(m, 2);
    const debut = voitures(m).map((v) => v.deficitComprehension ?? 0);
    expect(debut.some((d) => d > 0)).toBe(true);
    for (const d of debut) expect(d).toBeGreaterThanOrEqual(0);
    expect(evenements(m, 'voiture.comprehension').length).toBe(voitures(m).length);
    moteur.avancer(m, 30);
    const apres = voitures(m).map((v) => v.deficitComprehension ?? 0);
    expect(apres.reduce((a, b) => a + b, 0)).toBeLessThan(0.6 * debut.reduce((a, b) => a + b, 0));
  }, 240_000);

  it('désactivée (paramètre comprehension.actif = 0) : aucun déficit', () => {
    const m = sc.creerMonde(3);
    m.parametres['comprehension.actif'] = 0;
    sc.creerMoteur().avancer(m, 2);
    expect(voitures(m).every((v) => !v.deficitComprehension)).toBe(true);
  }, 120_000);
});

describe('D-261 — sauvegarde format 54', () => {
  it('une sauvegarde au format 53 se charge (champs facultatifs, rien à convertir)', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 2);
    for (const v of voitures(m)) delete v.deficitComprehension;
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":53'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(54);
  }, 120_000);
});
