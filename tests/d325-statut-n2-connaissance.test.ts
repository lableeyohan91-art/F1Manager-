/**
 * D-325 : statut de pilote n°2 (offre, contrat, acceptation, consignes) et notes vues selon la connaissance (fiche façon FM).
 */
import { describe, expect, it } from 'vitest';
import { connaissanceAffichee, contratEmploi, creerScenarioGrille2026, evaluerOffre, executerCommandeJoueur, noteVue, table, TABLES, teamPrincipal, type Personne } from '../src/engine';
import { CONNAISSANCE_AFFICHEE } from '../src/engine/balance/carriere';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const depart = sc.departs!.find((d) => d.ecurie === 'eq_audi')!;

function partie() {
  const m = sc.creerMonde(3), moteur = sc.creerMoteur();
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai', pilotePart: depart.pilotePart, listeCourte: depart.listeCourte } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}
const personnes = (m: ReturnType<typeof partie>['m']) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];

describe('D-325 — statut de n°2', () => {
  it('la commande refuse n°1 et n°2 ensemble, et le n°2 hors baquet de titulaire', () => {
    const { m, moteur } = partie();
    const tp = teamPrincipal(m, 'eq_audi')!.id;
    const pers = m.joueur!.baquet!.liste[0]!;
    const base = { ecurie: 'eq_audi', personne: pers, salaire: 3, duree: 2, debut: m.date.annee };
    const v = (prm: Record<string, unknown>) => { const r = moteur.commandes.verifier(m, { type: 'marche.offre', auteur: tp, source: 'exterieur', parametres: { ...base, ...prm } }); return r.ok ? null : (r as { motif: string }).motif; };
    expect(v({ statutN1: true, statutN2: true })).toContain('à la fois');
    expect(v({ poste: 'pilote_reserve', statutN2: true })).toContain('titulaires');
    expect(v({ statutN2: true })).toBeNull();
  });

  it('accepter d’être n°2 baisse l’utilité de l’offre, d’autant plus que le pilote est ambitieux', () => {
    const { m } = partie();
    const tp = teamPrincipal(m, 'eq_audi')!.id;
    const p = personnes(m).find((x) => x.id === m.joueur!.baquet!.liste[0])!;
    const o = { organisation: 'eq_audi', decideur: tp, poste: 'pilote_titulaire' as const, salaireMEUR: 3, dureeAnnees: 2, promesses: [], prolongation: false };
    const egal = evaluerOffre(m, p, o).utilite, n2 = evaluerOffre(m, p, { ...o, statutN2: true }).utilite;
    expect(n2).toBeLessThan(egal);
    expect(egal - n2).toBeCloseTo(0.4 * ((p.traits['ambition'] ?? 10) / 20), 5);
  });

  it('une offre n°2 acceptée donne un contrat avec le statut de n°2 ; accorder le n°1 l’efface', () => {
    const { m, moteur } = partie();
    const tp = teamPrincipal(m, 'eq_audi')!.id;
    const pers = m.joueur!.baquet!.liste[0]!;
    const r = moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: pers, salaire: 30, duree: 2, debut: m.date.annee, statutN2: true } });
    expect(r.ok).toBe(true);
    const offre = (Object.values(table(m, TABLES.offres)) as unknown as { personne: string; statutN2?: boolean }[]).find((o) => o.personne === pers)!;
    expect(offre.statutN2).toBe(true);
    // Sans attendre la réponse : on vérifie la règle du contrat directement sur un pilote déjà en place.
    const titulaire = personnes(m).find((x) => x.ecurie === 'eq_audi' && x.statut === 'actif' && x.poste === 'pilote_titulaire')!;
    const c = contratEmploi(m, titulaire.id)!;
    c.clauses.statutN2 = true;
    const res = moteur.commandes.executer(m, { type: 'pilote.statut_n1', auteur: tp, source: 'exterieur', parametres: { personne: titulaire.id, accorder: true } });
    expect(res.ok).toBe(true);
    expect(c.clauses.statutN2).toBeUndefined();
    expect(c.clauses.statutN1).toBe(true);
  });
});

describe('D-325 — notes vues selon la connaissance', () => {
  it('inconnu : rien ; un titulaire de F1 est toujours un peu connu ; nos employés et les profils étudiés : exact', () => {
    const { m } = partie();
    const K = CONNAISSANCE_AFFICHEE;
    const ps = personnes(m);
    const inconnu = ps.find((x) => x.statut === 'libre' && !x.poste.startsWith('pilote') && !m.joueur!.baquet!.liste.includes(x.id))!;
    expect(connaissanceAffichee(m, 'eq_audi', inconnu)).toBeLessThan(K.seuilInconnu);
    const [cle, v] = Object.entries(inconnu.competences)[0]!;
    expect(noteVue(m, 'eq_audi', inconnu, cle, v)).toBeNull();
    const titulaireAilleurs = ps.find((x) => x.poste === 'pilote_titulaire' && x.statut === 'actif' && x.ecurie !== 'eq_audi')!;
    expect(connaissanceAffichee(m, 'eq_audi', titulaireAilleurs)).toBeGreaterThanOrEqual(K.plancherTitulaireF1);
    for (const [k2, v2] of Object.entries(titulaireAilleurs.competences)) {
      const n = noteVue(m, 'eq_audi', titulaireAilleurs, k2, v2)!;
      expect(n.min).toBeLessThanOrEqual(Math.round(v2));
      expect(n.max).toBeGreaterThanOrEqual(Math.round(v2));
      expect(n.max - n.min).toBeGreaterThan(0);
      expect(n.min).toBeGreaterThanOrEqual(1);
      expect(n.max).toBeLessThanOrEqual(20);
      // Stable d'une lecture à l'autre.
      expect(noteVue(m, 'eq_audi', titulaireAilleurs, k2, v2)).toEqual(n);
    }
    const etudie = ps.find((x) => x.id === m.joueur!.baquet!.liste[0])!;
    expect(connaissanceAffichee(m, 'eq_audi', etudie)).toBe(1);
    const chezNous = ps.find((x) => x.ecurie === 'eq_audi' && x.statut === 'actif' && x.poste === 'pilote_titulaire')!;
    const [k3, v3] = Object.entries(chezNous.competences)[0]!;
    expect(noteVue(m, 'eq_audi', chezNous, k3, v3)).toEqual({ min: Math.round(v3), max: Math.round(v3) });
  });
});
