/**
 * D-206 — tableau de bord du pilote et plages de pneus (affichage de la course en direct) : uniquement ce que l'équipe sait.
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, plagesPneus, tableauPilote, table, TABLES, type GrandPrix } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-206 — affichage de la course en direct', () => {
  it('le tableau du pilote suit les relais, borne les jauges et ne lit pas la vie cachée du train', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
    const a = apercuGrandPrix(m, gp.id, 30)!;
    for (const id of a.etat.ordre.slice(0, 5)) {
      const t = tableauPilote(a, id)!;
      const v = a.etat.voitures[id]!;
      expect(t.relais).toHaveLength(v.relais + 1);
      expect(t.relais.reduce((s, r) => s + r.tours, 0)).toBe(30);
      expect(t.pneus.usure).toBeGreaterThanOrEqual(0);
      expect(t.batterie.reserve).toBeLessThanOrEqual(t.batterie.max);
      // Changer la vie réelle (cachée) du train ne change pas ce que voit l'équipe.
      const vie = v.vieTrain;
      v.vieTrain = (vie ?? 30) * 2;
      expect(tableauPilote(a, id)!.pneus.usure).toBe(t.pneus.usure);
      v.vieTrain = vie;
    }
  });

  it('les plages de pneus couvrent toute l’humidité, dans l’ordre sec → intermédiaires → pluie', () => {
    const p = plagesPneus(30);
    expect(p.map((x) => x.famille)).toEqual(['sec', 'intermediaire', 'pluie']);
    expect(p[0]!.de).toBe(0);
    expect(p[p.length - 1]!.a).toBe(1);
  });
});

describe('D-206 — plages jointives', () => {
  it('chaque plage commence où finit la précédente', () => {
    const p = plagesPneus(30);
    for (let i = 1; i < p.length; i++) expect(p[i]!.de).toBeCloseTo(p[i - 1]!.a, 9);
  });
});

describe('D-206 — si on rentre maintenant', () => {
  it('la place de sortie tient compte de la perte au stand, et la perte est réduite sous voiture de sécurité', async () => {
    const { siArretMaintenant } = await import('../src/engine');
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
    const a = apercuGrandPrix(m, gp.id, 20)!;
    const o = a.etat.ordre.filter((k) => a.etat.voitures[k]!.enCourse);
    const tete = siArretMaintenant(a, o[0]!)!;
    expect(tete.perteS).toBe(tete.perteNormaleS);
    expect(tete.perteScS).toBeLessThan(tete.perteNormaleS);
    // Le leader qui s'arrête ressort derrière toutes les voitures à moins de « perte » secondes de lui.
    const t0 = a.etat.voitures[o[0]!]!.temps;
    const devant = o.slice(1).filter((k) => a.etat.voitures[k]!.temps < t0 + tete.perteS).length;
    expect(tete.place).toBe(devant + 1);
  });
});
