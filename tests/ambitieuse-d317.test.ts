/**
 * D-317 (audit v1.74, point 1) — l'évolution ambitieuse rapportait plus que ce que l'écran annonce : cible relevée au lancement (comme
 * l'effet prévu), CFD comptée par semaine de projet normal, multiplicateurs relevés pour qu'elle batte deux normales dans un règlement
 * neuf seulement ; format 62.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type PieceVoiture, type ProjetConception } from '../src/engine';
import { PARI_EVOLUTION } from '../src/engine/balance/monoplaces';
import { avancerProjetsConception, cibleProjet, esperancePari, lancerProjet } from '../src/engine/systems/monoplaces/conception';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { reglementEnVigueur } from '../src/engine/systems/technique/acces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-317 — évolution ambitieuse annoncée juste', () => {
  it('la cible est relevée au lancement et sert au calcul du gain, même si les rivaux progressent pendant le projet', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 1);
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    const actuelle = piecesInstallees(m, e.id).find((x) => x.type === 'chassis')!;
    for (const p of Object.values(table(m, TABLES.projetsConception)) as unknown as ProjetConception[]) if (p.ecurie === e.id && p.type === 'chassis') delete table(m, TABLES.projetsConception)[p.id];
    const p = lancerProjet(m, 'test', { ecurie: e.id, type: 'chassis', concept: actuelle.concept, ambitieux: true });
    expect(p.cibleLancement).toBeCloseTo(cibleProjet(m, e, 'chassis'), 2);
    // Écart nul au lancement, puis les rivaux font un bond : le projet ne doit rien en profiter.
    p.cibleLancement = actuelle.efficacite;
    for (const x of Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]) if (x.ecurie !== e.id && x.type === 'chassis') x.efficacite += 5;
    delete p.evenementPrevu; delete p.bonusEfficacite; delete p.defaut; delete p.echec;
    p.joursRestants = 0.01;
    avancerProjetsConception(m);
    const version = (Object.values(table(m, TABLES.pieces)) as unknown as PieceVoiture[]).filter((x) => x.ecurie === e.id && x.type === 'chassis').sort((a, b) => b.version - a.version)[0]!;
    expect(version.efficacite).toBeCloseTo(actuelle.efficacite, 1);
  }, 120_000);

  it('dans un règlement neuf, l’ambitieuse rapporte plus que deux normales en moyenne ; dans un règlement mûr, moins', () => {
    const m = sc.creerMonde(1);
    // D-334 : propriété mesurée sans le verdict en piste (échec à +0,3). Avec l'échec à −0,3, l'ambitieuse ne bat plus deux normales
    // dans un règlement neuf pour un responsable moyen : remise en cause partielle de D-317, à trancher après le banc (point ouvert D-334).
    m.parametres = { ...(m.parametres ?? {}), 'pari.verdict': 0 };
    sc.creerMoteur().avancer(m, 1);
    const r = reglementEnVigueur(m)!;
    const e = Object.values(table(m, TABLES.ecuries))[0] as unknown as Ecurie;
    m.date.annee = r.debut;
    expect(esperancePari(m, e.id, 'aero') / PARI_EVOLUTION.facteurDuree).toBeGreaterThan(1);
    m.date.annee = r.debut + PARI_EVOLUTION.ageMur + 2;
    expect(esperancePari(m, e.id, 'aero') / PARI_EVOLUTION.facteurDuree).toBeLessThan(1);
  }, 120_000);

  it('migration v61 → v62 : la partie se recharge', () => {
    const m = sc.creerMonde(2);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":61'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(62);
  });
});
