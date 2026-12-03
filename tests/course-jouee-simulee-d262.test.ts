/**
 * D-262 — course jouée ou simulée : l'écurie du joueur qui simule suit un plan simple (aucune réaction en course) ; jouée en direct,
 * elle est pilotée par le joueur (mode manuel) ; les écuries de l'IA gardent leur stratège automatique.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, table, TABLES, type Ecurie, type GrandPrix, type Monde } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;
const prochainGp = (m: Monde) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.semaine - b.semaine)[0]!;

describe('D-262 — course simulée ou jouée', () => {
  it('simulée : plan simple pour l’écurie du joueur seulement ; jouée : pilotée par le joueur ; laboratoire : stratège automatique', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 14);
    (table(m, TABLES.ecuries)['eq_alpine'] as unknown as Ecurie).pilotee = true;
    const gp = prochainGp(m);
    const partants = () => apercuGrandPrix(m, gp.id, 0)!.partants;
    const ecurieDe = (p: { id: string }) => apercuGrandPrix(m, gp.id, 0)!.ecuries[p.id];
    const simules = partants();
    for (const p of simules) expect(Boolean(p.planSimple)).toBe(ecurieDe(p) === 'eq_alpine');
    gp.direct = { ordres: [], pilotees: ['eq_alpine'] };
    for (const p of partants()) { expect(p.planSimple).toBeUndefined(); expect(Boolean(p.manuel)).toBe(ecurieDe(p) === 'eq_alpine'); }
    delete gp.direct;
    m.parametres['course.planSimpleJoueur'] = 0;
    for (const p of partants()) expect(p.planSimple).toBeUndefined();
  }, 120_000);
});

describe('D-262 — muret de l’IA qui s’adapte au classement', () => {
  it('le leader n’a rien à gagner, le dernier rien à perdre ; le style suit les enjeux ; laboratoire : style de la personnalité', async () => {
    const { enjeuxClassement, styleDynamique, stratege } = await import('../src/engine/systems/saison/stratege');
    const m = sc.creerMonde(6);
    sc.creerMoteur().avancer(m, 40);
    const ecuries = (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');
    const enjeux = ecuries.map((e) => ({ e, x: enjeuxClassement(m, e.id)! }));
    for (const { x } of enjeux) { expect(x.gagner).toBeGreaterThanOrEqual(0); expect(x.gagner).toBeLessThanOrEqual(1); expect(x.perdre).toBeLessThanOrEqual(1); }
    expect(enjeux.find(({ x }) => x.rang === 1)!.x.gagner).toBe(0);
    expect(enjeux.find(({ x }) => x.rang === ecuries.length)!.x.perdre).toBe(0);
    // Fin de saison : A mène de 10 points devant B, C est loin derrière : A défend (prudent), B attaque (offensif).
    const saison = table(m, TABLES.saisons)[`ssn_${m.date.annee}`] as unknown as { constructeurs: { ecurie: string; points: number }[] };
    const [a, b, c] = enjeux.map(({ e }) => e.id);
    for (const l of saison.constructeurs) l.points = l.ecurie === a ? 2000 : l.ecurie === b ? 1990 : l.ecurie === c ? 1500 : Math.min(l.points, 1000);
    expect(styleDynamique(m, ecurie(m, a!), 10)!.style).toBe('prudent');
    expect(styleDynamique(m, ecurie(m, b!), 10)!.style).toBe('offensif');
    expect(styleDynamique(m, ecurie(m, b!), 10)!.pression).toBeGreaterThan(0); // l'enjeu du titre pèse sur le muret du 2e
    // Le style choisi par le joueur n'est jamais remplacé.
    const e0 = ecuries[0]!; e0.styleStrategie = 'prudent';
    expect(stratege(m, e0).style).toBe('prudent');
    delete e0.styleStrategie;
    m.parametres['muret.dynamique'] = 0;
    for (const e of ecuries) expect(stratege(m, e).reaction).toBeGreaterThan(0);
  }, 120_000);
});
