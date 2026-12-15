/**
 * D-334 — verdict en piste d'une évolution ambitieuse : le résultat du pari reste caché jusqu'aux essais libres du premier Grand Prix où
 * le paquet roule ; un échec fait reculer la pièce ; l'IA (et le directeur technique délégué) remonte alors l'ancienne version. Format 63.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type GrandPrix, type Monde, type PieceVoiture, type ProjetConception } from '../src/engine';
import { PARI_EVOLUTION } from '../src/engine/balance/monoplaces';
import { avancerProjetsConception, gainDeceptionPari, lancerProjet } from '../src/engine/systems/monoplaces/conception';
import { revelerVerdicts } from '../src/engine/systems/monoplaces/fabrication';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const pieces = (m: Monde) => Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[];

/** Lance puis termine aussitôt un projet ambitieux de châssis ; rend la nouvelle version. */
function terminerAmbitieuse(m: Monde, e: Ecurie): PieceVoiture {
  const actuelle = piecesInstallees(m, e.id).find((x) => x.type === 'chassis')!;
  for (const p of Object.values(table(m, TABLES.projetsConception)) as unknown as ProjetConception[]) if (p.ecurie === e.id && p.type === 'chassis') delete table(m, TABLES.projetsConception)[p.id];
  const p = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept, ambitieux: true });
  delete p.evenementPrevu; delete p.defaut; delete p.echec;
  p.joursRestants = 0.01;
  avancerProjetsConception(m);
  return pieces(m).filter((x) => x.ecurie === e.id && x.type === 'chassis').sort((a, b) => b.version - a.version)[0]!;
}

describe('D-334 — verdict en piste', () => {
  it('à la fin de la conception, le résultat est caché : verdict en attente, échec possible sous la pièce d’avant', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 1);
    expect(gainDeceptionPari(m)).toBe(PARI_EVOLUTION.gainDeceptionVerdict);
    expect(PARI_EVOLUTION.gainDeceptionVerdict).toBeLessThan(0);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    const v = terminerAmbitieuse(m, e);
    expect(v.verdict).toBeDefined();
    // Le texte du joueur ne dévoile pas le résultat.
    const ev = (Object.values(m.evenements) as unknown as { type: string; contexte: Record<string, unknown> }[]).filter((x) => x.type === 'conception.pari_resultat').at(-1)!;
    expect(ev.contexte.cache).toBe(true);
  }, 120_000);

  it('paramètre pari.verdict = 0 : ancien comportement (résultat connu tout de suite, déception positive)', () => {
    const m = sc.creerMonde(3);
    m.parametres = { ...(m.parametres ?? {}), 'pari.verdict': 0 };
    sc.creerMoteur().avancer(m, 1);
    expect(gainDeceptionPari(m)).toBe(PARI_EVOLUTION.gainDeception);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    expect(terminerAmbitieuse(m, e).verdict).toBeUndefined();
  }, 120_000);

  it('la semaine avant un Grand Prix : verdict révélé ; en cas d’échec, l’IA remonte la version gardée en réserve', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 1);
    const e = (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).find((x) => !x.pilotee)!;
    const ancienne = piecesInstallees(m, e.id, 1).find((x) => x.type === 'chassis')!;
    // Paquet ambitieux raté, monté sur les deux voitures, l'ancienne version gardée en réserve.
    const t = table(m, TABLES.pieces);
    const nouvelle: PieceVoiture = { ...ancienne, id: `${ancienne.id}-amb`, version: ancienne.version + 1, efficacite: ancienne.efficacite - 1, estimee: ancienne.efficacite + 2, verdict: { reussi: false, estimeeApres: ancienne.efficacite - 1 }, sur: [1, 2], installee: true, stock: 0 };
    t[nouvelle.id] = nouvelle as never;
    ancienne.sur = []; ancienne.installee = false; ancienne.stock = 2;
    const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine && g.saison === m.date.annee).sort((a, b) => a.semaine - b.semaine)[0]!;
    // Deux semaines avant : rien.
    m.date.semaine = gp.semaine - 2;
    const commandes: { type: string; parametres: Record<string, unknown> }[] = [];
    revelerVerdicts(m, (c) => commandes.push(c));
    expect(nouvelle.verdict).toBeDefined();
    // La semaine avant : verdict.
    m.date.semaine = gp.semaine - 1;
    revelerVerdicts(m, (c) => commandes.push(c));
    expect(nouvelle.verdict).toBeUndefined();
    expect(nouvelle.estimee).toBeCloseTo(ancienne.efficacite - 1, 5);
    expect(commandes.filter((c) => c.type === 'fabrication.monter' && c.parametres.piece === ancienne.id).map((c) => c.parametres.voiture)).toEqual([1, 2]);
  }, 120_000);

  it('migration v62 → v63 : la partie se recharge', () => {
    const m = sc.creerMonde(2);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":62'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(63);
  });
});
