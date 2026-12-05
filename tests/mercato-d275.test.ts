/**
 * D-275 — mercato sans changement de pilote titulaire pendant la saison (présaison et saison) : ni licenciement, ni rupture à
 * l'amiable, pour tout le monde (même règle pour le joueur et l'IA). À l'intersaison, la séparation reste possible.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, table, TABLES, type Monde } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
type P = { id: string; ecurie?: string; poste?: string; statut?: string };
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as P[];
const paire = (m: Monde) => {
  const pilote = personnes(m).find((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire')!;
  const tp = personnes(m).find((p) => p.statut === 'actif' && p.ecurie === pilote.ecurie && p.poste === 'team_principal')!;
  return { pilote, tp };
};

describe('D-275 — pas de changement de titulaire dans l’année', () => {
  it('pendant la saison : licenciement et rupture à l’amiable refusés ; à l’intersaison : licenciement possible', () => {
    const m = sc.creerMonde(7), moteur = sc.creerMoteur();
    moteur.avancer(m, 20 - m.date.semaine);
    expect(m.date.semaine).toBeGreaterThanOrEqual(9);
    const { pilote, tp } = paire(m);
    const licencier = () => moteur.commandes.executer(m, { type: 'contrat.licencier', auteur: tp.id, source: 'exterieur', parametres: { personne: pilote.id } });
    const r1 = licencier();
    expect(r1.ok).toBe(false);
    const r2 = moteur.commandes.executer(m, { type: 'contrat.rupture_negociee', auteur: tp.id, source: 'exterieur', parametres: { personne: pilote.id, indemnite: 0 } });
    expect(r2.ok).toBe(false);
    expect(pilote.poste).toBe('pilote_titulaire');
    // Intersaison suivante (semaine 3) : la séparation redevient possible.
    moteur.avancer(m, 52 - m.date.semaine + 3);
    expect(m.date.semaine).toBeLessThanOrEqual(8);
    const { pilote: p2, tp: tp2 } = paire(m);
    const r3 = moteur.commandes.executer(m, { type: 'contrat.licencier', auteur: tp2.id, source: 'exterieur', parametres: { personne: p2.id } });
    expect(r3.ok).toBe(true);
  }, 300_000);
});
