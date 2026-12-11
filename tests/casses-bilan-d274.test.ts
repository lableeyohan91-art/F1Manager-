/**
 * D-274 — réserve pour les casses (protégée, réglable, même règle pour le joueur et l'IA) et bilan du développement de fin de saison.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, VERSION_FORMAT, type Ecurie, type Monde, type PieceVoiture } from '../src/engine';
import { PIECES, RESERVE_CASSES, type TypePiece } from '../src/engine/balance/monoplaces';
import { depenser, detailBudgetPieces, enveloppeRestante, reserveCassesRestante, reserveConseillee } from '../src/engine/systems/monoplaces/depenses';
import { devisFabrication, motifRefusFabrication } from '../src/engine/systems/monoplaces/fabrication';
import { coutOption } from '../src/engine/systems/monoplaces/dilemmes';
import { piecesInstallees } from '../src/engine/systems/monoplaces/physique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecuries = (m: Monde) => (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active');
const tpDe = (m: Monde, id: string) => (Object.values(table(m, TABLES.personnes)) as { id: string; ecurie?: string; poste?: string; statut?: string }[])
  .find((p) => p.ecurie === id && p.poste === 'team_principal' && p.statut === 'actif')!;

describe('D-274 — réserve pour les casses', () => {
  it('valeur conseillée ≈ 1 M€ ; la réserve est retirée du budget libre', () => {
    const m = sc.creerMonde(1);
    sc.creerMoteur().avancer(m, 3);
    const attendu = (PIECES.aileron_avant.coutUnitaireMEUR + PIECES.suspensions.coutUnitaireMEUR + PIECES.aileron_arriere.coutUnitaireMEUR) * 1.25;
    expect(reserveConseillee(m)).toBeCloseTo(attendu, 2);
    expect(reserveConseillee(m)).toBeGreaterThan(0.9);
    expect(reserveConseillee(m)).toBeLessThan(1.1);
    const e = ecuries(m)[0]!;
    const d = detailBudgetPieces(m, e.id);
    // Audit v1.74 (3a) : les dépenses imposées (surcoût du rythme intensif, moteur hors quota) puisent d'abord dans la réserve.
    expect(d.reserveChoisie).toBeCloseTo(reserveConseillee(m), 6);
    expect(d.reserve).toBeCloseTo(reserveCassesRestante(m, e.id), 6);
    expect(d.reserve).toBeLessThanOrEqual(d.reserveChoisie);
    expect(enveloppeRestante(m, e.id) + reserveCassesRestante(m, e.id)).toBeCloseTo(d.libre + d.reserve, 6);
  }, 120_000);

  it('seul le remplacement d’une pièce cassée puise dans la réserve ; une nouvelle version est refusée', () => {
    const m = sc.creerMonde(2), moteur = sc.creerMoteur();
    moteur.avancer(m, 3);
    const e = ecuries(m)[0]!;
    const tp = tpDe(m, e.id);
    const type: TypePiece = 'aileron_avant';
    const p1 = piecesInstallees(m, e.id, 1).find((x) => x.type === type)! as PieceVoiture;
    for (const f of Object.values(table(m, TABLES.fabrications)) as { id: string; ecurie: string }[]) if (f.ecurie === e.id) delete table(m, TABLES.fabrications)[f.id];
    // Budget libre vidé : il ne reste que la réserve.
    depenser(m, e.id, Math.max(0, enveloppeRestante(m, e.id)));
    expect(enveloppeRestante(m, e.id)).toBeLessThan(0.05);
    expect(reserveCassesRestante(m, e.id)).toBeGreaterThan(0.5);
    const prm = { ecurie: e.id, piece: p1.id, quantite: 1, approche: 'normale' };
    // Pièce intacte : la réserve ne sert pas.
    expect(motifRefusFabrication(m, tp.id, prm)).toMatch(/budget/);
    // Pièce cassée sur la voiture 1 : un exemplaire de remplacement passe, payé sur la réserve.
    p1.abimeeSur = [1];
    expect(motifRefusFabrication(m, tp.id, prm)).toBeNull();
    // Deux exemplaires pour une seule voiture abîmée : le second n'est pas un remplacement.
    expect(motifRefusFabrication(m, tp.id, { ...prm, quantite: 2 })).toMatch(/budget/);
    const avant = reserveCassesRestante(m, e.id);
    const r = moteur.commandes.executer(m, { type: 'fabrication.lancer', auteur: tp.id, source: 'exterieur', parametres: prm });
    expect(r.ok).toBe(true);
    expect(reserveCassesRestante(m, e.id)).toBeCloseTo(avant - devisFabrication(m, e.id, type, 1, 'normale').coutMEUR, 2);
  }, 120_000);

  it('commande budget.reserve_casses : bornée, appliquée, avec un événement ; même commande pour tous', () => {
    const m = sc.creerMonde(3), moteur = sc.creerMoteur();
    moteur.avancer(m, 3);
    const e = ecuries(m)[1]!;
    const tp = tpDe(m, e.id);
    const cmd = (montant: unknown) => moteur.commandes.executer(m, { type: 'budget.reserve_casses', auteur: tp.id, source: 'exterieur', parametres: { ecurie: e.id, montant } });
    expect(cmd(RESERVE_CASSES.maxMEUR + 1).ok).toBe(false);
    expect(cmd(-1).ok).toBe(false);
    const libreAvant = enveloppeRestante(m, e.id);
    expect(cmd(0).ok).toBe(true);
    expect(reserveCassesRestante(m, e.id)).toBe(0);
    expect(enveloppeRestante(m, e.id)).toBeGreaterThan(libreAvant);
    expect(Object.values(m.evenements).some((x) => x.type === 'budget.reserve_casses' && x.acteurs.some((a) => a.id === e.id))).toBe(true);
    // Un autre membre de l'écurie qu'un dirigeant technique est refusé.
    const pilote = (Object.values(table(m, TABLES.personnes)) as { id: string; ecurie?: string; poste?: string }[]).find((p) => p.ecurie === e.id && p.poste === 'pilote');
    if (pilote) expect(moteur.commandes.executer(m, { type: 'budget.reserve_casses', auteur: pilote.id, source: 'exterieur', parametres: { ecurie: e.id, montant: 1 } }).ok).toBe(false);
  }, 120_000);

  it('les options payantes des dilemmes ont un coût ; les gratuites non', () => {
    expect(coutOption('alerte', 'verifier')).toBeGreaterThan(0);
    expect(coutOption('alerte', 'ralentir')).toBe(0);
    expect(coutOption('piste', 'explorer_soufflerie')).toBeGreaterThan(0);
    expect(coutOption('materiau', 'conserver')).toBe(0);
  });
});

describe('D-274 — bilan du développement', () => {
  it('une saison jouée donne un bilan par écurie : versions conçues ≥ fabriquées, coût perdu cohérent', () => {
    const m = sc.creerMonde(4), moteur = sc.creerMoteur();
    moteur.avancer(m, 53);
    const bilans = Object.values(m.evenements).filter((x) => x.type === 'developpement.bilan');
    expect(bilans.length).toBe(ecuries(m).length);
    let concues = 0;
    for (const b of bilans) {
      expect(Number(b.contexte['annee'])).toBe(m.date.annee - 1);
      for (const x of Object.values(b.contexte['pieces'] as Record<string, { concues: number; fabriquees: number; perdues: number; coutPerduMEUR: number; gain: number }>)) {
        expect(x.fabriquees).toBeLessThanOrEqual(x.concues);
        expect(x.perdues).toBe(x.concues - x.fabriquees);
        if (x.perdues === 0) expect(x.coutPerduMEUR).toBeCloseTo(0, 6);
        expect(Number.isFinite(x.gain)).toBe(true);
        concues += x.concues;
      }
      expect(Number(b.contexte['departsAbimes'])).toBeGreaterThanOrEqual(0);
    }
    expect(concues).toBeGreaterThan(0);
  }, 300_000);
});

describe('D-274 — sauvegarde format 56', () => {
  it('une sauvegarde au format 55 se charge (champs facultatifs)', () => {
    const m = sc.creerMonde(5);
    sc.creerMoteur().avancer(m, 2);
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":55'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(56);
  }, 120_000);
});
