/**
 * Bilan joueur n°2 — file d'attente des projets de pièces : le joueur choisit pièce, concept et essais ; chaque projet est lancé dans
 * l'ordre dès que la validation ordinaire l'accepte (équipe du pôle libre, pas de projet sur la même pièce, budget).
 */
import { describe, expect, it } from 'vitest';
import { TYPES_PIECES } from '../src/engine/balance/monoplaces';
import { creerScenarioGrille2026, executerCommandeJoueur, motifRefusProjet, table, TABLES, type Ecurie } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('File d’attente des projets', () => {
  it('chaque projet en file attend que la validation ordinaire l’accepte, puis démarre seul', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'A', nom: 'B' } });
    const moi = m.joueur!.personne;
    mo.avancer(m, 3); // le budget de l'année est établi en début de saison
    const cmd = (type: string, parametres: Record<string, unknown>) => executerCommandeJoueur(mo, m, { type, auteur: moi, parametres });
    const e = table(m, TABLES.ecuries)['eq_williams'] as unknown as Ecurie;
    const [a, b] = [TYPES_PIECES[0], TYPES_PIECES[1]];
    expect(cmd('conception.file', { ecurie: e.id, action: 'ajouter', type: a, concept: 0.25 })).toEqual({ ok: true });
    expect(cmd('conception.file', { ecurie: e.id, action: 'ajouter', type: a, concept: 0 }).ok).toBe(false); // déjà en file
    expect(cmd('conception.file', { ecurie: e.id, action: 'ajouter', type: 'inconnue', concept: 0 }).ok).toBe(false);
    expect(cmd('conception.file', { ecurie: e.id, action: 'ajouter', type: b, concept: -0.25, essais: 'renforces' })).toEqual({ ok: true });
    const lances: { type: string; concept: number }[] = [];
    const vus = new Set(Object.keys(m.evenements));
    for (let i = 0; i < 52 && e.fileProjets?.length; i++) {
      // Tant qu'un projet est en file, c'est que la validation ordinaire le refuse encore.
      const premier = e.fileProjets[0]!;
      expect(motifRefusProjet(m, moi, { ecurie: e.id, type: premier.type, concept: premier.concept, ...(premier.essais ? { essais: premier.essais } : {}) })).not.toBeNull();
      mo.avancer(m, 1);
      for (const ev of Object.values(m.evenements)) if (!vus.has(ev.id)) { vus.add(ev.id); if (ev.type === 'conception.lancement' && ev.contexte['fileAttente']) lances.push({ type: String(ev.contexte['piece']), concept: Number(ev.contexte['concept']) }); }
    }
    expect(e.fileProjets).toBeUndefined();
    // Deux pièces de pôles différents peuvent démarrer dans un ordre différent : chacune attend seulement sa propre place.
    expect(lances.map((x) => `${x.type}|${x.concept}`).sort()).toEqual([`${a}|0.25`, `${b}|-0.25`].sort());
    expect(cmd('conception.file', { ecurie: e.id, action: 'ajouter', type: a, concept: 0 })).toEqual({ ok: true });
    expect(cmd('conception.file', { ecurie: e.id, action: 'retirer', rang: 0 })).toEqual({ ok: true });
    expect(e.fileProjets).toBeUndefined();
  }, 120_000);
});
