/**
 * D-326 : primes de victoire et de podium (offre, contrat, paiement après chaque Grand Prix, jugement du pilote).
 */
import { describe, expect, it } from 'vitest';
import { contratEmploi, creerScenarioGrille2026, resultatsReferencePrimes, evaluerOffre, executerCommandeJoueur, primesResultatsAttendues, table, TABLES, teamPrincipal, type Contrat, type Finances, type GrandPrix, type Personne } from '../src/engine';
import { PRIMES_PILOTES, PRIMES_PREMIERE_SAISON } from '../src/engine/balance/contrats';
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
const gps = (m: ReturnType<typeof partie>['m']) => Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[];

describe('D-326 — primes de victoire et de podium', () => {
  it('la commande borne les primes et les réserve aux titulaires', () => {
    const { m, moteur } = partie();
    const tp = teamPrincipal(m, 'eq_audi')!.id;
    const base = { ecurie: 'eq_audi', personne: m.joueur!.baquet!.liste[0]!, salaire: 3, duree: 2, debut: m.date.annee };
    const v = (prm: Record<string, unknown>) => { const r = moteur.commandes.verifier(m, { type: 'marche.offre', auteur: tp, source: 'exterieur', parametres: { ...base, ...prm } }); return r.ok ? null : (r as { motif: string }).motif; };
    expect(v({ primeVictoire: PRIMES_PILOTES.victoireMaxMEUR + 0.1 })).toContain('par victoire');
    expect(v({ primePodium: -1 })).toContain('par podium');
    expect(v({ poste: 'pilote_reserve', primePodium: 0.5 })).toContain('titulaires');
    expect(v({ primeVictoire: 1, primePodium: 0.5 })).toBeNull();
    const r = moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp, source: 'exterieur', parametres: { ...base, primeVictoire: 1, primePodium: 0.5 } });
    expect(r.ok).toBe(true);
    const o = (Object.values(table(m, TABLES.offres)) as unknown as { personne: string; primeVictoireMEUR?: number; primePodiumMEUR?: number }[]).find((x) => x.personne === base.personne)!;
    expect([o.primeVictoireMEUR, o.primePodiumMEUR]).toEqual([1, 0.5]);
  });

  it('le pilote compte les primes selon les résultats passés de l’écurie et son ambition', () => {
    const { m, moteur } = partie();
    moteur.avancer(m, 52); // une saison courue : la saison passée a des résultats
    const p = personnes(m).find((x) => x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
    const passes = gps(m).filter((g) => g.saison === m.date.annee - 1 && g.termine);
    expect(passes.length).toBeGreaterThan(0);
    const compte = (eq: string) => { let v = 0, pd = 0; for (const g of passes) for (const r of g.resultats) if (r.ecurie === eq && r.position !== null && r.position <= 3) { pd++; if (r.position === 1) v++; } return { v, pd }; };
    const gagnante = passes.flatMap((g) => g.resultats).find((r) => r.position === 1)!.ecurie;
    const { v, pd } = compte(gagnante);
    const o = { organisation: gagnante, primeVictoireMEUR: 1, primePodiumMEUR: 0.5 };
    const confiance = Math.min(1, 0.5 + 0.5 * ((p.traits['ambition'] ?? 10) / 20));
    expect(primesResultatsAttendues(m, p, o)).toBeCloseTo(((v * 1 + pd * 0.5) / 2) * confiance, 6);
    expect(primesResultatsAttendues(m, p, { organisation: gagnante })).toBe(0);
    // Dans l'évaluation de l'offre, les primes valent du salaire : utilité plus haute qu'à salaire égal sans prime.
    const tp = teamPrincipal(m, gagnante)!.id;
    const base = { organisation: gagnante, decideur: tp, poste: 'pilote_titulaire' as const, salaireMEUR: 2, dureeAnnees: 2, promesses: [], prolongation: false };
    expect(evaluerOffre(m, p, { ...base, primeVictoireMEUR: 1, primePodiumMEUR: 0.5 }).utilite).toBeGreaterThan(evaluerOffre(m, p, base).utilite);
  });

  it('après un Grand Prix, l’écurie verse les primes prévues, hors plafond, avec un événement', () => {
    const { m, moteur } = partie();
    const contrats = (Object.values(table(m, TABLES.contrats)) as unknown as Contrat[]).filter((c) => c.type === 'emploi' && c.statut === 'actif' && c.poste === 'pilote_titulaire');
    for (const c of contrats) { c.clauses.primeVictoireMEUR = 1; c.clauses.primePodiumMEUR = 0.5; }
    let n = 0;
    while (!gps(m).some((g) => g.termine) && n++ < 30) moteur.avancer(m, 1);
    const gp = gps(m).find((g) => g.termine)!;
    const versees = Object.values(m.evenements).filter((x) => x.type === 'contrat.prime_versee');
    const podium = gp.resultats.filter((r) => r.position !== null && r.position <= 3 && contratEmploi(m, r.pilote)?.organisation === r.ecurie);
    expect(versees.length).toBe(podium.length);
    const fins = Object.values(table(m, TABLES.finances)) as unknown as Finances[];
    for (const r of podium) {
      const attendu = 0.5 + (r.position === 1 ? 1 : 0);
      expect(fins.find((f) => f.ecurie === r.ecurie)!.comptes.primesPilotes).toBeCloseTo(gp.resultats.filter((x) => x.ecurie === r.ecurie && x.position !== null && x.position <= 3).reduce((s, x) => s + 0.5 + (x.position === 1 ? 1 : 0), 0), 6);
      expect(versees.some((x) => x.acteurs[0]!.id === r.pilote && Number(x.contexte['montant']) === attendu)).toBe(true);
    }
  });

  it('avant toute saison courue, le pilote se fie au rang de la voiture de l’écurie', () => {
    const { m } = partie();
    expect(gps(m).some((g) => g.termine)).toBe(false);
    const ecuries = [...new Set(personnes(m).filter((x) => x.poste === 'pilote_titulaire' && x.statut === 'actif').map((x) => x.ecurie!))];
    const refs = ecuries.map((id) => ({ id, ...resultatsReferencePrimes(m, id) }));
    expect(refs.every((r) => r.source === 'voiture')).toBe(true);
    const meilleure = refs.find((r) => r.rang === 1)!, lointaine = refs.find((r) => (r.rang ?? 0) > PRIMES_PREMIERE_SAISON.partPodiumsParRang.length)!;
    expect(meilleure.podiums).toBeGreaterThan(0);
    expect(lointaine.podiums).toBe(0);
    const p = personnes(m).find((x) => x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
    expect(primesResultatsAttendues(m, p, { organisation: meilleure.id, primePodiumMEUR: 1 })).toBeGreaterThan(0);
    expect(primesResultatsAttendues(m, p, { organisation: lointaine.id, primePodiumMEUR: 1 })).toBe(0);
  });
});
