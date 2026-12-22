/**
 * D-354 (lot 1 du mode autonome) : « Ce qu'on attend de vous » réunit conseil, propriétaire et président, avec les mêmes cibles que les
 * règles (aucune règle changée).
 */
import { describe, expect, it } from 'vitest';
import { attentesSaison, creerScenarioGrille2026, financesDe, planPresident, table, TABLES, teamPrincipal, type Ecurie } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('D-354 — attentes de la saison', () => {
  it('les cibles affichées sont celles du propriétaire, du président et du conseil', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 54); // deuxième saison commencée : objectif du propriétaire fixé d'après la première
    const id = 'eq_williams';
    const a = attentesSaison(m, id);
    const fi = financesDe(m, id)!;
    expect(a.map((x) => x.source).filter((x) => x !== 'sponsor')).toEqual(['conseil', 'proprietaire', 'president']);
    expect(a[1]!.place).toBe(fi.objectifProprietaire!.place);
    expect(a[2]!.place).toBe(planPresident(m, id)!.paliers.find((p) => !p.resultat)!.place);
    for (const x of a) { expect(x.enjeu.length).toBeGreaterThan(10); expect(x.raison.length).toBeGreaterThan(10); }
    // Avertissement de la saison en cours : la cible du conseil passe en tête, avec le renvoi pour enjeu.
    const e = table(m, TABLES.ecuries)[id] as unknown as Ecurie;
    e.avertissementConseil = { annee: m.date.annee, objectif: 6, personne: teamPrincipal(m, id)!.id };
    const b = attentesSaison(m, id).find((x) => x.source === 'conseil')!;
    expect(b.grave).toBe(true);
    expect(b.place).toBe(6);
    expect(b.annee).toBe(m.date.annee);
    expect(b.enjeu).toMatch(/renvoi/);
  }, 120_000);
});

describe('D-354 — textes fidèles aux règles (audit du 22/12)', () => {
  it('propriétaire « au moins une place de mieux », avertissement pour la saison suivante, seuils jamais au-delà du nombre d’écuries', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 54);
    const n = Object.values(table(m, TABLES.ecuries)).filter((x) => (x as unknown as Ecurie).statut === 'active').length;
    for (const id of Object.keys(table(m, TABLES.ecuries))) {
      const a = attentesSaison(m, id);
      const p = a.find((x) => x.source === 'proprietaire');
      if (p) { expect(p.raison).toMatch(/Au moins une place de mieux/); expect(p.raison).not.toMatch(/jamais au-delà/); }
      const c = a.find((x) => x.source === 'conseil')!;
      for (const k of c.raison.matchAll(/finir (\d+)e ou plus bas/g)) expect(Number(k[1])).toBeLessThanOrEqual(n);
    }
    // Avertissement daté de la saison suivante (rachat en cours d'année) : la carte le montre, pas « pas de menace ».
    const id = 'eq_haas';
    const e = table(m, TABLES.ecuries)[id] as unknown as Ecurie;
    e.avertissementConseil = { annee: m.date.annee + 1, objectif: 7, personne: teamPrincipal(m, id)!.id };
    const c = attentesSaison(m, id).find((x) => x.source === 'conseil')!;
    expect(c.grave).toBe(true);
    expect(c.annee).toBe(m.date.annee + 1);
    expect(c.etat).toBeUndefined();
    expect(c.enjeu).toMatch(new RegExp(`saison ${m.date.annee + 1}`));
    // « Viser le titre » en conférence relève l'exigence du conseil, comme au jugement.
    delete e.avertissementConseil;
    e.objectifAnnonce = { annee: m.date.annee, niveau: 'titre' };
    expect(attentesSaison(m, id).find((x) => x.source === 'conseil')!.raison).toMatch(/viser le titre/);
  }, 120_000);
});
