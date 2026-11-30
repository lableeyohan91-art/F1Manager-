/**
 * Porteur, 30/11 : pas de pilote femme pour l'instant, des femmes dans le personnel oui. Les prénoms féminins sont marqués `prenom_f`
 * dans data/commun/noms.csv ; un pilote généré n'en reçoit jamais. Migration 45 → 46 du référentiel des noms.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const feminins = new Set(readFileSync('data/commun/noms.csv', 'utf-8').split('\n').map((l) => l.split(';')).filter((c) => c[1] === 'prenom_f').map((c) => c[2]!.trim()));
const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Prénoms des pilotes', () => {
  it('aucun pilote généré n’a un prénom féminin ; le personnel en a', () => {
    expect(feminins.size).toBeGreaterThan(50);
    const m = sc.creerMonde(1);
    sc.creerMoteur().avancer(m, 52 * 2);
    const ps = Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
    const pilotes = ps.filter((p) => p.poste.startsWith('pilote'));
    expect(pilotes.length).toBeGreaterThan(30);
    expect(pilotes.filter((p) => feminins.has(p.prenom)).map((p) => `${p.prenom} ${p.nom}`)).toEqual([]);
    expect(ps.filter((p) => !p.poste.startsWith('pilote') && feminins.has(p.prenom)).length).toBeGreaterThan(0);
  }, 300_000);

  it('une partie au format 45 reçoit la liste des prénoms de pilotes (ancien comportement : tous les prénoms)', () => {
    const brut = JSON.parse(serialiser(sc.creerMonde(2)));
    brut.entete.versionFormat = 45; brut.monde.versionFormat = 45;
    for (const e of Object.values(brut.monde.tables.referentiel.referentiel.noms) as { prenomsPilotes?: string[] }[]) delete e.prenomsPilotes;
    const w = deserialiser(JSON.stringify(brut));
    const fra = (table(w, 'referentiel')['referentiel'] as unknown as { noms: Record<string, { prenoms: string[]; prenomsPilotes: string[] }> }).noms['FRA']!;
    expect(fra.prenomsPilotes).toEqual(fra.prenoms);
  });
});
