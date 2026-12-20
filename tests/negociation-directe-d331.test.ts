/**
 * D-331 — négociation en direct avec l'agent : réponse immédiate (accord signé, demande chiffrée, rupture), patience, même réponse à la
 * même offre, concurrence (réponse la semaine suivante), l'IA paie la demande la même semaine, sauvegarde (format 65).
 */
import { describe, expect, it } from 'vitest';
import {
  avisAgent, besoinsPour, creerScenarioGrille2026, ecuriesActives, deserialiser, executerCommandeJoueur, motifRefusOffre, offreIA, patienceInitiale, serialiser, table, TABLES,
  teamPrincipal, valeurTitulaire, VERSION_FORMAT, type Monde, type OffreMarche, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { NEGOCIATION_DIRECTE } from '../src/engine/balance/marche';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const depart = sc.departs!.find((d) => d.ecurie === 'eq_audi')!;
const personne = (m: Monde, id: string) => table(m, TABLES.personnes)[id] as unknown as Personne;
const offreDe = (m: Monde, ecurie: string, pers: string) => (Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[]).find((o) => o.ecurie === ecurie && o.personne === pers);

function partie(graine = 3) {
  const m = sc.creerMonde(graine), moteur = sc.creerMoteur();
  expect(executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_audi', prenom: 'Camille', nom: 'Essai', pilotePart: depart.pilotePart, listeCourte: depart.listeCourte } }).ok).toBe(true);
  const tp = teamPrincipal(m, 'eq_audi')!;
  const offrir = (pers: string, salaire: number, duree = 2) => moteur.commandes.executer(m, { type: 'marche.offre', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_audi', personne: pers, salaire, duree, debut: m.date.annee } });
  return { m, moteur, tp, offrir };
}

describe('D-331 — négociation en direct avec l’agent', () => {
  it('« pas assez » : demande chiffrée tout de suite, même réponse à la même offre, la patience baisse ; payer la demande signe', () => {
    const { m, offrir } = partie();
    const p = personne(m, 'per_pourchere');
    const valeur = Math.round(valeurTitulaire(m, p) * 10) / 10;
    expect(offrir('per_pourchere', valeur).ok).toBe(true);
    const o = offreDe(m, 'eq_audi', 'per_pourchere')!;
    expect(o.statut).toBe('contre_offre'); // écurie peu compétitive : il veut plus que sa valeur
    const demande = o.salaireDemande!;
    expect(demande).toBeGreaterThan(valeur);
    const patience0 = patienceInitiale(m, p, 'eq_audi');
    expect(patience0).toBeGreaterThanOrEqual(NEGOCIATION_DIRECTE.patienceMin);
    expect(o.patience).toBe(patience0 - 1);
    expect(Object.values(m.evenements).some((e) => e.type === 'marche.demande_agent' && e.contexte['offre'] === o.id)).toBe(true);
    // Le minimum est entre l'offre et la demande ; l'avis est le même tant que rien ne change (aléa fixé pour l'écurie et la saison).
    const avis = avisAgent(m, o, p);
    expect(avis.type).toBe('pas_assez');
    if (avis.type === 'pas_assez') {
      expect(avis.minimum).toBeGreaterThan(valeur);
      expect(avis.minimum).toBeLessThanOrEqual(demande);
      expect(avis.demande).toBe(demande);
    }
    // Payer la somme demandée suffit toujours : contrat signé tout de suite.
    expect(offrir('per_pourchere', demande).ok).toBe(true);
    expect(o.statut).toBe('acceptee');
    expect((Object.values(table(m, TABLES.contrats)) as unknown as { personne: string; organisation: string; salaireMEUR: number }[])
      .some((c) => c.personne === 'per_pourchere' && c.organisation === 'eq_audi' && c.salaireMEUR === demande)).toBe(true);
  });

  it('offre insultante ou patience épuisée : rupture, plus d’offre de la saison', () => {
    const { m, tp, offrir } = partie();
    expect(offrir('per_okon', 2, 1).ok).toBe(true);
    const o = offreDe(m, 'eq_audi', 'per_okon')!;
    expect(o.statut).toBe('refusee');
    expect(o.raisons?.[0]).toContain('rompt');
    expect(motifRefusOffre(m, tp.id, { ecurie: 'eq_audi', personne: 'per_okon', salaire: 20, duree: 2, debut: m.date.annee })).toContain('déjà refusé');
    // Offres juste sous la demande, répétées : la patience tombe à zéro et l'agent rompt.
    const { m: m2, offrir: offrir2 } = partie();
    const p = personne(m2, 'per_pourchere');
    let s = Math.round(valeurTitulaire(m2, p) * 10) / 10;
    for (let i = 0; i < NEGOCIATION_DIRECTE.patienceMax + 1; i++) {
      const r = offrir2('per_pourchere', s);
      if (!r.ok) break;
      const q = offreDe(m2, 'eq_audi', 'per_pourchere')!;
      if (q.statut !== 'contre_offre') break;
      s = Math.round((s + 0.1) * 10) / 10; // à peine plus : toujours sous le minimum
    }
    const q = offreDe(m2, 'eq_audi', 'per_pourchere')!;
    expect(q.statut).toBe('refusee');
    expect(q.patience).toBe(0);
  });

  it('une autre écurie négocie déjà : réponse la semaine suivante (concurrence gardée)', () => {
    const { m, moteur, offrir } = partie();
    const tpF = teamPrincipal(m, 'eq_ferrari')!;
    // Une offre concurrente en attente (posée directement : celle de l'IA aurait déjà reçu sa réponse).
    const concurrente: OffreMarche = { id: 'off_test', ecurie: 'eq_ferrari', decideur: tpF.id, personne: 'per_schumaker', poste: 'pilote_titulaire', salaireMEUR: 1, dureeAnnees: 2, debut: m.date.annee + 1, statutN1: false, indemniteMEUR: 0, tour: 0, annee: m.date.annee, semaine: m.date.semaine, statut: 'en_attente' };
    table(m, TABLES.offres)[concurrente.id] = concurrente as unknown as never;
    expect(offrir('per_schumaker', 12).ok).toBe(true);
    const o = offreDe(m, 'eq_audi', 'per_schumaker')!;
    expect(o.statut).toBe('en_attente');
    expect(o.patience).toBeUndefined();
    void moteur;
  });

  it('l’IA paie la demande la même semaine si elle tient sous son plafond, sinon elle retire l’offre', () => {
    const { m } = partie();
    const annee = m.date.annee + 1;
    const idE = ecuriesActives(m).map((e) => e.id).find((id) => id !== 'eq_audi' && besoinsPour(m, id, annee) > 0)!;
    expect(idE).toBeDefined();
    const tpF = teamPrincipal(m, idE)!;
    const commander = (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => sc.creerMoteur().commandes.executer(m, { ...c, source: 'ia' });
    const p = personne(m, 'per_pourchere');
    const r = offreIA(m, commander, { type: 'marche.offre', auteur: tpF.id, parametres: { ecurie: idE, personne: p.id, salaire: Math.round(valeurTitulaire(m, p) * 0.75 * 10) / 10, duree: 2, debut: annee } });
    expect(r).toEqual({ ok: true });
    const o = offreDe(m, idE, p.id)!;
    expect(['acceptee', 'retiree', 'refusee']).toContain(o.statut); // jamais une demande laissée sans suite
  });

  it('sauvegarde : la patience est gardée ; migration du format 64', () => {
    const { m, offrir } = partie();
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(65); // D-342 : format 66 depuis
    const p = personne(m, 'per_pourchere');
    expect(offrir('per_pourchere', Math.round(valeurTitulaire(m, p) * 10) / 10).ok).toBe(true);
    const o = offreDe(m, 'eq_audi', 'per_pourchere')!;
    const relu = deserialiser(serialiser(m));
    expect(offreDe(relu, 'eq_audi', 'per_pourchere')!.patience).toBe(o.patience);
    const ancienne = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":64'));
    expect(ancienne.versionFormat).toBe(VERSION_FORMAT);
  });
});
