/**
 * D-297 — visage choisi pour le manager du joueur (affichage seulement) : validé par la commande, gardé dans la sauvegarde (format 58).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, VERSION_FORMAT } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prendre = (portrait?: unknown) => {
  const m = sc.creerMonde(1), mo = sc.creerMoteur();
  const tp = Object.values(m.tables['personnes']!).find((p) => (p as { poste?: string }).poste === 'team_principal') as { id: string };
  const r = mo.commandes.executer(m, { type: 'joueur.prendre_ecurie', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', prenom: 'A', nom: 'B', ...(portrait !== undefined ? { portrait } : {}) } });
  return { m, r };
};

describe('D-297 — visage du manager', () => {
  it('le visage choisi est gardé sur le manager et survit à la sauvegarde', () => {
    const { m, r } = prendre('manager-03');
    expect(r.ok).toBe(true);
    const id = m.joueur!.personne;
    expect((m.tables['personnes']![id] as { portrait?: string }).portrait).toBe('manager-03');
    expect((deserialiser(serialiser(m)).tables['personnes']![id] as { portrait?: string }).portrait).toBe('manager-03');
  });
  it('un visage mal formé est refusé ; sans visage, rien n’est inscrit', () => {
    expect(prendre('../autre').r.ok).toBe(false);
    expect(prendre(3).r.ok).toBe(false);
    const { m, r } = prendre();
    expect(r.ok).toBe(true);
    expect((m.tables['personnes']![m.joueur!.personne] as { portrait?: string }).portrait).toBeUndefined();
  });
  it('migration v57 → v58 : la partie se recharge', () => {
    const m = sc.creerMonde(2);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":57'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(58);
  });
});
