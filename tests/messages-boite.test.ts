/**
 * Porteur (02/12) : dans la boîte de réception, un fait couvert par plusieurs médias (le résultat d'un Grand Prix) n'apparaît qu'une
 * fois, envoyé par le média le plus fiable ; les autres sont cités en « Également repris par ».
 */
import { describe, expect, it } from 'vitest';
import { articles, creerScenarioGrille2026, executerCommandeJoueur } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());

describe('Boîte de réception : un seul message par fait', () => {
  it('après un Grand Prix, le résultat n’arrive qu’une fois', async () => {
    const { messagesBoite } = await import('../src/ui/jeu/Medias');
    const { grandsPrix } = await import('../src/ui/jeu/partie');
    const m = sc.creerMonde(4), moteur = sc.creerMoteur();
    executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai' } });
    while (grandsPrix(m).filter((g) => g.termine).length < 2) moteur.avancerUneSemaine(m);
    // Précondition : plusieurs médias ont couvert le même fait.
    const parSource = new Map<string, number>();
    for (const a of articles(m)) parSource.set(a.source, (parSource.get(a.source) ?? 0) + 1);
    expect([...parSource.values()].some((n) => n > 1)).toBe(true);
    const boite = messagesBoite(m, 'eq_audi');
    const titres = boite.filter((x) => x.type === 'monde').map((x) => `${x.date.annee}-${x.date.semaine}|${x.titre}`);
    expect(new Set(titres).size).toBe(titres.length);
    expect(boite.some((x) => (x.reprisPar?.length ?? 0) > 0)).toBe(true);
  }, 120_000);
});
