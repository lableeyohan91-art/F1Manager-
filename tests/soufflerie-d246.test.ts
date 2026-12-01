/**
 * D-246 — soufflerie et CFD pilotées projet par projet : partage selon le niveau de chaque projet aéro, commande commune, conseil du
 * responsable aéro, effet direct des heures sur la pièce (paramètre `soufflerie.bonusPiece`).
 */
import { describe, expect, it } from 'vitest';
import { accelerationSoufflerie, bonusSoufflerie, conseilSoufflerie, creerScenarioGrille2026, projets, table, TABLES, teamPrincipal, type Ecurie, type Monde, type ProjetConception } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

function monde() {
  const m = sc.creerMonde(4);
  ecurie(m, 'eq_williams').pilotee = true;
  ecurie(m, 'eq_williams').delegationRecherche = false;
  const moteur = sc.creerMoteur();
  moteur.avancer(m, 3);
  for (const p of projets(m, 'eq_williams')) delete table(m, TABLES.projetsConception)[p.id];
  return { m, moteur, tp: teamPrincipal(m, 'eq_williams')! };
}

describe('D-246 — soufflerie pilotée', () => {
  it('les heures suivent le niveau de chaque projet ; « aucune » n’en reçoit pas ; le châssis est refusé', () => {
    const { m, moteur, tp } = monde();
    const lancer = (type: string) => moteur.commandes.executer(m, { type: 'conception.lancer', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_williams', type, concept: 0 } });
    expect(lancer('aileron_avant')).toEqual({ ok: true });
    expect(lancer('fond_plat')).toEqual({ ok: true });
    expect(lancer('chassis')).toEqual({ ok: true });
    const p = (t: string) => projets(m, 'eq_williams').find((x) => x.type === t) as ProjetConception;
    const niveau = (t: string, n: string) => moteur.commandes.executer(m, { type: 'conception.soufflerie_projet', auteur: tp.id, source: 'exterieur', parametres: { projet: p(t).id, niveau: n } });
    expect(niveau('aileron_avant', 'beaucoup')).toEqual({ ok: true });
    expect(niveau('fond_plat', 'aucune')).toEqual({ ok: true });
    expect(niveau('chassis', 'beaucoup').ok).toBe(false);
    expect(niveau('aileron_avant', 'énorme').ok).toBe(false);
    moteur.avancer(m, 1);
    expect(p('aileron_avant').heures ?? 0).toBeGreaterThan(0);
    expect(p('fond_plat').heures ?? 0).toBe(0);
    expect(p('chassis').heures ?? 0).toBe(0);
  });

  it('le conseil vaut « beaucoup », « peu » ou « normale » ; l’effet direct est nul par défaut et croît avec les heures', () => {
    const { m, moteur, tp } = monde();
    moteur.commandes.executer(m, { type: 'conception.lancer', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_williams', type: 'aileron_arriere', concept: 0 } });
    const p = projets(m, 'eq_williams').find((x) => x.type === 'aileron_arriere')!;
    expect(['beaucoup', 'peu', 'normale']).toContain(conseilSoufflerie(m, p));
    expect(bonusSoufflerie(m, 0)).toBe(1);
    m.parametres = { ...(m.parametres ?? {}), 'soufflerie.bonusPiece': 0 };
    expect(bonusSoufflerie(m, 40)).toBe(1);
    m.parametres = { ...(m.parametres ?? {}), 'soufflerie.bonusPiece': 0.5 };
    expect(bonusSoufflerie(m, 10)).toBeGreaterThan(1);
    expect(bonusSoufflerie(m, 40)).toBeGreaterThan(bonusSoufflerie(m, 10));
    expect(bonusSoufflerie(m, 1000)).toBeLessThanOrEqual(1.5);
    // Les heures de la semaine accélèrent la conception d'une pièce aéro.
    const q = projets(m, 'eq_williams').find((x) => x.type === 'aileron_arriere')!;
    q.heuresSemaine = 0; const lent = accelerationSoufflerie(m, q);
    q.heuresSemaine = 6; expect(accelerationSoufflerie(m, q)).toBeGreaterThan(lent);
  });
});
