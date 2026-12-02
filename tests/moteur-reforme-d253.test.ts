/**
 * D-253 — réforme moteur : préparation (usine, commande commune, coût hors plafond) et cartes rebattues à l'entrée en vigueur.
 */
import { describe, expect, it } from 'vitest';
import { appliquerReformeMoteur, coutPreparationMoteur, creerScenarioGrille2026, executerCommandeJoueur, motoristeDeUsine, preparerMoteurs, reformeMoteurAnnoncee, table, TABLES, teamPrincipal, usineDe, type Motoriste, type Reglement } from '../src/engine';
import { BORNES_CARACTERISTIQUE } from '../src/engine/balance/developpement';
import { REFORME_MOTEUR } from '../src/engine/balance/monoplaces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const reforme = (statut: Reglement['statut'], i = 1): Reglement => ({ id: 'reg_test', generation: 2, orientation: 'motorisation', debut: 2030, fin: 2034, statut, intensites: { groupe_propulseur: i }, pneus: 1 } as Reglement);
const niveaux = (m: ReturnType<typeof sc.creerMonde>) => Object.fromEntries((Object.values(table(m, TABLES.motoristes)) as unknown as Motoriste[]).map((x) => [x.id, x.niveau]));

describe('D-253 — réforme moteur', () => {
  it('usines : celles qui fabriquent leur moteur ; un motoriste partenaire n’en a pas', () => {
    const m = sc.creerMonde(1);
    expect(usineDe(m, 'mot_audi')?.id).toBe('eq_audi');
    expect(usineDe(m, 'mot_mercedes')?.id).toBe('eq_mercedes');
    expect(usineDe(m, 'mot_honda')).toBeUndefined();
    expect(motoristeDeUsine(m, 'eq_haas')).toBeUndefined();
  });

  it('préparation : commande commune, refusée à une cliente, payée hors plafond par l’usine', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    table(m, TABLES.reglements)['reg_test'] = reforme('annonce') as never;
    expect(reformeMoteurAnnoncee(m)?.id).toBe('reg_test');
    const tp = (ec: string) => teamPrincipal(m, ec)!.id;
    expect(executerCommandeJoueur(mo, m, { type: 'moteur.preparation', auteur: tp('eq_haas'), parametres: { ecurie: 'eq_haas', effort: 'maximal' } }).ok).toBe(false);
    expect(executerCommandeJoueur(mo, m, { type: 'moteur.preparation', auteur: tp('eq_audi'), parametres: { ecurie: 'eq_audi', effort: 'maximal' } }).ok).toBe(true);
    expect(coutPreparationMoteur(m, 'eq_audi')).toBe(REFORME_MOTEUR.efforts.maximal.coutMEUR);
    expect(coutPreparationMoteur(m, 'eq_haas')).toBe(0);
    for (let k = 0; k < 52; k++) preparerMoteurs(m, () => false, () => undefined, () => null);
    const audi = table(m, TABLES.motoristes)['mot_audi'] as unknown as Motoriste;
    expect(audi.preparation!.points).toBeCloseTo(REFORME_MOTEUR.efforts.maximal.gainParAn, 1);
  });

  it('entrée en vigueur : les écarts se resserrent autour de la base commune ; sans la règle, rien ne change ; reproductible', () => {
    const run = (actif: number) => {
      const m = sc.creerMonde(3);
      m.parametres = { ...(m.parametres ?? {}), 'moteur.reforme': actif };
      appliquerReformeMoteur(m, reforme('en_vigueur', 1), BORNES_CARACTERISTIQUE);
      return niveaux(m);
    };
    const avant = niveaux(sc.creerMonde(3));
    const apres = run(1);
    expect(run(0)).toEqual(avant);
    expect(run(1)).toEqual(apres);
    const ecart = (x: Record<string, number>) => Math.max(...Object.values(x)) - Math.min(...Object.values(x));
    expect(ecart(apres)).toBeLessThan(ecart(avant));
  });
});
