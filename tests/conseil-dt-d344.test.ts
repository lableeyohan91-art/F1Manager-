/**
 * D-344 — le directeur technique conseille le joueur qui dirige la technique comme il déciderait pour l'IA :
 * A) recherche à lancer (assistant de conception) ; B) préparation moteur et motoriste, appliqués sans décision après un délai ;
 * C) changement d'architecture signalé dans les décisions.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, decisionsEnAttente, executerCommandeJoueur, generationAnnoncee, motoristeDeUsine, table, TABLES, teamPrincipal, type Ecurie } from '../src/engine';
import { GENERATIONS_MOTEUR as G } from '../src/engine/balance/monoplaces';
import { rechercheAConseiller } from '../src/engine/systems/monoplaces/qualites';
import { parcourirRechercheDT, rechercheConseillee } from '../src/engine/systems/monoplaces/conception';
import { architectureConseillee } from '../src/engine/systems/monoplaces/architecture';
import { conseilMoteur } from '../src/engine/systems/monoplaces/moteur-reforme';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
type M = ReturnType<typeof sc.creerMonde>;
const ec = (m: M, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

describe('D-344 — conseils du directeur technique au joueur', () => {
  it('A : conseil de recherche quand le pôle en manque, rien quand le quota conseillé est atteint', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    const e = ec(m, 'eq_audi');
    e.pilotee = true;
    mo.avancer(m, 1); // budget de l'année établi
    const conseil = rechercheConseillee(m, 'eq_audi');
    const r = rechercheAConseiller(m, 'eq_audi', 'aero');
    if (conseil.parPole > 0) {
      expect(r).not.toBeNull();
      expect(r!.horizon).toBe(conseil.horizon);
    } else expect(r).toBeNull();
    // Même règle et même tirage que le directeur technique : le conseil est la première recherche qu'il lancerait dans ce pôle.
    const dt: string[] = [];
    parcourirRechercheDT(m, e, (prm) => { dt.push(prm.type); return true; });
    if (r) expect(dt).toContain(r.piece);
    // Une fois la recherche lancée par le joueur, le conseil passe à la pièce suivante ou s'arrête au quota conseillé.
    if (r) {
      const tp = teamPrincipal(m, 'eq_audi')!.id;
      expect(executerCommandeJoueur(mo, m, { type: 'conception.lancer', auteur: tp, parametres: { ecurie: 'eq_audi', type: r.piece, concept: 0, recherche: r.horizon } }).ok).toBe(true);
      expect(rechercheAConseiller(m, 'eq_audi', 'aero')?.piece).not.toBe(r.piece);
    }
  });

  it('C : architectureConseillee est la règle de l’IA (aucun conseil en début de règlement) ; pas de décision quand c’est délégué', () => {
    const m = sc.creerMonde(3);
    const e = ec(m, 'eq_audi');
    expect(architectureConseillee(m, e)).toBeUndefined();
    e.pilotee = true; e.delegationRecherche = true;
    expect(decisionsEnAttente(m, 'eq_audi').some((d) => d.type === 'architecture')).toBe(false);
  });

  it('B : sans décision du joueur, le choix du directeur technique s’applique après le délai (usine et cliente)', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    ec(m, 'eq_audi').pilotee = true;
    ec(m, 'eq_haas').pilotee = true;
    while (!generationAnnoncee(m)) mo.avancer(m, 4);
    const g = generationAnnoncee(m)!;
    // Avant le délai : rien n'est choisi pour l'usine du joueur, la décision est en attente avec le conseil.
    const mot = motoristeDeUsine(m, 'eq_audi')!;
    expect(mot.preparation?.choisi ?? false).toBe(false);
    const d = decisionsEnAttente(m, 'eq_audi').find((x) => x.type === 'preparation_moteur');
    expect(d?.consequence).toContain('conseille');
    const conseille = conseilMoteur(m, 'eq_audi').effort;
    expect(conseille).toBeDefined();
    // Après le délai : préparation appliquée, avec un événement qui le dit.
    mo.avancer(m, G.delaiConseilJoueur + 1);
    expect(motoristeDeUsine(m, 'eq_audi')!.preparation?.choisi).toBe(true);
    expect(motoristeDeUsine(m, 'eq_audi')!.preparation?.orientation).toBeDefined();
    expect(Object.values(m.evenements).some((x) => x.type === 'moteur.choix_par_defaut' && x.acteurs.some((a) => a.id === 'eq_audi'))).toBe(true);
    // Cliente : pas de signature automatique avant l'ouverture des signatures + délai, signature après.
    while (m.date.annee < g.annee - G.choixIAAvant || m.date.semaine < G.semaineAnnonce + 2) mo.avancer(m, 2);
    expect(ec(m, 'eq_haas').motoristeFutur?.generation).not.toBe(g.id);
    mo.avancer(m, G.delaiConseilJoueur);
    expect(ec(m, 'eq_haas').motoristeFutur?.generation).toBe(g.id);
    expect(Object.values(m.evenements).some((x) => x.type === 'moteur.choix_par_defaut' && x.acteurs.some((a) => a.id === 'eq_haas'))).toBe(true);
  }, 600000);
});
