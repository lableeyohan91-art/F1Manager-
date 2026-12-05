/**
 * D-261 — développement pendant la saison : évolutions ambitieuses (réussite ou déception) et compréhension de la voiture neuve, format 54.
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

describe('D-261 — évolutions ambitieuses', () => {
  it('l’IA en lance, et chacune réussit ou déçoit avec un événement qui en donne la cause', () => {
    const m = sc.creerMonde(4);
    sc.creerMoteur().avancer(m, 30);
    expect(Object.values(table(m, TABLES.projetsConception)).some((p) => (p as { ambitieux?: boolean }).ambitieux)).toBe(true);
    const res = evenements(m, 'conception.pari_resultat');
    expect(res.length).toBeGreaterThan(0);
    for (const ev of res) {
      expect(typeof ev.contexte['reussi']).toBe('boolean');
      expect(ev.contexte['chance']).toBeGreaterThanOrEqual(0.25);
      expect(ev.contexte['chance']).toBeLessThanOrEqual(0.8);
    }
  }, 240_000);

  it('désactivées (paramètre pari.actif = 0) : aucun projet ambitieux', () => {
    const m = sc.creerMonde(4);
    m.parametres['pari.actif'] = 0;
    sc.creerMoteur().avancer(m, 20);
    expect(evenements(m, 'conception.pari_resultat').length).toBe(0);
    expect(Object.values(table(m, TABLES.projetsConception)).some((p) => (p as { ambitieux?: boolean }).ambitieux)).toBe(false);
  }, 240_000);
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
