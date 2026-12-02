/**
 * D-257 — réseau des recruteurs : tuyaux de début de saison sur des personnes meilleures que leur réputation.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Connaissance, type Personne } from '../src/engine';
import { TUYAUX } from '../src/engine/balance/juniors';
import { recruteur, tuyauxRecruteurs } from '../src/engine/systems/juniors/academies';
import { potentielEstime } from '../src/engine/systems/carriere/estimation';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const tuyaux = (m: ReturnType<typeof sc.creerMonde>) => Object.values(m.evenements).filter((e) => e.type === 'recrutement.tuyau');

describe('D-257 — tuyaux des recruteurs', () => {
  it('chaque recruteur rapporte 1 à 4 tuyaux, plutôt sur des personnes sous-estimées ; connaissance gratuite', () => {
    const m = sc.creerMonde(1);
    const annee = m.date.annee;
    tuyauxRecruteurs(m, annee);
    const ev = tuyaux(m);
    expect(ev.length).toBeGreaterThan(0);
    let ecartChoisis = 0, nChoisis = 0;
    for (const e of ev) {
      const ids = e.contexte!['personnes'] as string[];
      expect(ids.length).toBeGreaterThanOrEqual(TUYAUX.min);
      expect(ids.length).toBeLessThanOrEqual(TUYAUX.max);
      const ecurie = e.acteurs.find((a) => a.role === 'ecurie')!.id;
      for (const id of ids) {
        const k = table(m, TABLES.connaissances)[`${ecurie}:${id}`] as unknown as Connaissance;
        expect(k.niveau).toBeGreaterThanOrEqual(TUYAUX.connaissance);
        expect(k.tuyau).toBe(annee);
        const p = table(m, TABLES.personnes)[id] as unknown as Personne;
        expect(p.ecurie === ecurie && p.statut === 'actif').toBe(false);
        ecartChoisis += p.potentiel - potentielEstime(m, null, p).centre; nChoisis++;
      }
    }
    // Les personnes signalées sont en moyenne meilleures que ce que pense le paddock.
    expect(ecartChoisis / nChoisis).toBeGreaterThan(0);
  });

  it('un meilleur réseau va chercher plus loin et rapporte plus de tuyaux', () => {
    const essai = (reseau: number) => {
      const m = sc.creerMonde(2);
      const r = recruteur(m, 'eq_williams', 'recruteur_pilotes');
      if (!r) return null;
      r.competences['reseau'] = reseau;
      tuyauxRecruteurs(m, m.date.annee);
      return tuyaux(m).find((e) => e.acteurs.some((a) => a.id === r.id));
    };
    const faible = essai(2), fort = essai(20);
    if (!faible || !fort) return;
    expect(Number(fort.contexte!['profondeur'])).toBeGreaterThan(Number(faible.contexte!['profondeur']));
    expect((fort.contexte!['personnes'] as string[]).length).toBeGreaterThan((faible.contexte!['personnes'] as string[]).length);
  });

  it('déterministe : même graine, mêmes tuyaux', () => {
    const a = sc.creerMonde(3), b = sc.creerMonde(3);
    tuyauxRecruteurs(a, a.date.annee); tuyauxRecruteurs(b, b.date.annee);
    expect(tuyaux(a).map((e) => e.contexte!['personnes'])).toEqual(tuyaux(b).map((e) => e.contexte!['personnes']));
  });
});
