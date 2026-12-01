/**
 * D-237 (A, B) — la conception donne une version rangée à l'atelier ; la fabrication est une commande à part (quantité, approche), les
 * exemplaires sortent l'un après l'autre (voiture 1, puis voiture 2), la voiture 2 peut donc porter une autre version ; format 48.
 */
import { describe, expect, it } from 'vitest';
import {
  ajouterPiece, creerScenarioGrille2026, invaliderVoitures, deserialiser, fabrications, indiceSurCircuit, numeroVoiture, piecesInstallees, serialiser, table, TABLES,
  teamPrincipal, VERSION_FORMAT, versions, type Circuit, type Ecurie, type Monde,
} from '../src/engine';
import { FABRICATION, PIECES } from '../src/engine/balance/monoplaces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

function monde() {
  const m = sc.creerMonde(4);
  ecurie(m, 'eq_williams').pilotee = true; // le joueur seul décide pour Williams (pas de délégation)
  ecurie(m, 'eq_williams').delegationRecherche = false;
  const moteur = sc.creerMoteur();
  moteur.avancer(m, 3);
  return { m, moteur, tp: teamPrincipal(m, 'eq_williams')! };
}

describe('D-237 — conception puis fabrication', () => {
  it('la conception range une version à l’atelier, sans la monter, et libère l’équipe', () => {
    const { m, moteur, tp } = monde();
    expect(moteur.commandes.executer(m, { type: 'conception.lancer', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_williams', type: 'aileron_avant', concept: 0 } })).toEqual({ ok: true });
    const avant = piecesInstallees(m, 'eq_williams').find((p) => p.type === 'aileron_avant')!.id;
    for (let i = 0; i < 20 && Object.values(table(m, TABLES.projetsConception)).some((p) => (p as unknown as { ecurie: string }).ecurie === 'eq_williams'); i++) moteur.avancer(m, 1);
    const v = versions(m, 'eq_williams', 'aileron_avant').at(-1)!;
    expect(v.conceptionSeule).toBe(true);
    expect(v.estimee).toBeTypeOf('number');
    expect(piecesInstallees(m, 'eq_williams').find((p) => p.type === 'aileron_avant')!.id).toBe(avant);
  });

  it('fabrication : validation, coût, exemplaires l’un après l’autre, voiture 1 puis voiture 2', () => {
    const { m, moteur, tp } = monde();
    const actuelle = piecesInstallees(m, 'eq_williams').find((p) => p.type === 'aileron_avant')!;
    // Une version nettement meilleure, conçue (estimation juste), pas encore fabriquée.
    const v = ajouterPiece(m, { ecurie: 'eq_williams', type: 'aileron_avant', version: actuelle.version + 1, efficacite: actuelle.efficacite + 3, estimee: actuelle.efficacite + 3, concept: actuelle.concept, reglement: '', saison: m.date.annee, installee: false, sur: [], stock: 0, conceptionSeule: true });
    const fab = (prm: Record<string, unknown>, auteur = tp.id) => moteur.commandes.executer(m, { type: 'fabrication.lancer', auteur, source: 'exterieur', parametres: { ecurie: 'eq_williams', piece: v.id, ...prm } });
    expect(fab({ quantite: 2, approche: 'normale' }, teamPrincipal(m, 'eq_mercedes')!.id).ok).toBe(false);
    expect(fab({ quantite: 0, approche: 'normale' }).ok).toBe(false);
    expect(fab({ quantite: FABRICATION.quantiteMax + 1, approche: 'normale' }).ok).toBe(false);
    expect(fab({ quantite: 2, approche: 'eclair' }).ok).toBe(false);
    const fi = (Object.values(table(m, TABLES.finances)) as unknown as { ecurie: string; depensesTechniques?: { projetsMEUR: number } }[]).find((f) => f.ecurie === 'eq_williams')!;
    const depense = fi.depensesTechniques?.projetsMEUR ?? 0;
    expect(fab({ quantite: 2, approche: 'acceleree' })).toEqual({ ok: true });
    expect(fi.depensesTechniques!.projetsMEUR).toBeCloseTo(depense + 2 * PIECES.aileron_avant.coutUnitaireMEUR * FABRICATION.approches.acceleree.cout, 2);
    expect(fab({ quantite: 1, approche: 'normale' }).ok).toBe(false); // une fabrication à la fois par pièce
    // Exemplaires : la voiture 1 d'abord ; tant que la voiture 2 n'a pas le sien, les deux voitures diffèrent.
    let vu2 = false;
    for (let i = 0; i < 8 && fabrications(m, 'eq_williams').length; i++) {
      moteur.avancer(m, 1);
      const sur1 = piecesInstallees(m, 'eq_williams', 1).some((p) => p.id === v.id), sur2 = piecesInstallees(m, 'eq_williams', 2).some((p) => p.id === v.id);
      if (sur2) expect(sur1).toBe(true);
      if (sur1 && !sur2) vu2 = true;
    }
    expect(fabrications(m, 'eq_williams')).toHaveLength(0);
    const montees = Object.values(m.evenements).filter((x) => x.type === 'fabrication.montee' && x.contexte['fabrication']);
    const rebuts = Object.values(m.evenements).filter((x) => x.type === 'fabrication.rebut');
    expect(montees.length + rebuts.length).toBe(2);
    void vu2;
  });

  it('la voiture 2 peut porter une autre version que la voiture 1 (indices différents)', () => {
    const { m } = monde();
    const actuelle = piecesInstallees(m, 'eq_williams').find((p) => p.type === 'aileron_avant')!;
    const v = ajouterPiece(m, { ecurie: 'eq_williams', type: 'aileron_avant', version: actuelle.version + 1, efficacite: actuelle.efficacite + 5, concept: actuelle.concept, reglement: '', saison: m.date.annee, installee: true, sur: [1] });
    actuelle.sur = [2]; actuelle.installee = false;
    void v;
    const c = Object.values(table(m, TABLES.circuits))[0] as unknown as Circuit;
    expect(indiceSurCircuit(m, ecurie(m, 'eq_williams'), c, undefined, 1)).toBeGreaterThan(indiceSurCircuit(m, ecurie(m, 'eq_williams'), c, undefined, 2));
    const titulaires = (Object.values(table(m, TABLES.personnes)) as unknown as { id: string; ecurie?: string; poste: string; statut: string }[]).filter((p) => p.ecurie === 'eq_williams' && p.poste === 'pilote_titulaire' && p.statut === 'actif').map((p) => p.id).sort();
    expect(titulaires.map((id) => numeroVoiture(m, 'eq_williams', id))).toEqual([1, 2]);
  });

  it('format 48 : une sauvegarde au format 47 reçoit la table des fabrications', () => {
    const { m } = monde();
    const texte = serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":47').replace('"fabrications":{}', '"fabricationsAncien":{}');
    const migre = deserialiser(texte);
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    expect(migre.tables['fabrications']).toEqual({});
  });
});

describe('D-238 — casses en course et pièces de réserve', () => {
  it('une pièce cassée est remplacée par la réserve, sinon réparée en urgence (voiture moins rapide) ; format 49 sans casse rétroactive', () => {
    const { m } = monde();
    const aa = piecesInstallees(m, 'eq_williams', 2).find((p) => p.type === 'aileron_avant')!;
    const c = Object.values(table(m, TABLES.circuits))[0] as unknown as Circuit;
    const avant = indiceSurCircuit(m, ecurie(m, 'eq_williams'), c, undefined, 2);
    aa.abimeeSur = [2];
    invaliderVoitures(m);
    const apres = indiceSurCircuit(m, ecurie(m, 'eq_williams'), c, undefined, 2);
    expect(apres).toBeLessThan(avant);
    expect(indiceSurCircuit(m, ecurie(m, 'eq_williams'), c, undefined, 1)).toBeCloseTo(avant, 6); // la voiture 1 n'est pas touchée
    // Migration 48 → 49 : les Grands Prix courus sont marqués traités.
    const gp = Object.values(table(m, TABLES.grandsPrix))[0] as unknown as { termine: boolean; cassesFaites?: boolean };
    gp.termine = true; delete gp.cassesFaites;
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":48'));
    expect((Object.values(table(migre, TABLES.grandsPrix))[0] as unknown as { cassesFaites?: boolean }).cassesFaites).toBe(true);
  });

  it('sur une saison, des accidents cassent des pièces et les écuries les refabriquent', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(m, 40);
    const ev = Object.values(m.evenements);
    expect(ev.some((x) => x.type === 'fabrication.casse')).toBe(true);
    expect(ev.some((x) => x.type === 'fabrication.lancement')).toBe(true);
  });
});

describe('D-240 — aileron avant abîmé, changé à l’arrêt', () => {
  it('l’ordre « aileron » est valide ; sur une saison, des ailerons sont abîmés et certains changés à l’arrêt', async () => {
    const { motifRefusOrdre } = await import('../src/engine/systems/saison/direct');
    const { m, tp } = monde();
    const gp = Object.values(table(m, TABLES.grandsPrix)).map((g) => g as unknown as { id: string; termine: boolean }).find((g) => !g.termine)!;
    const pilote = (Object.values(table(m, TABLES.personnes)) as unknown as { id: string; ecurie?: string; poste: string; statut: string }[]).find((p) => p.ecurie === 'eq_williams' && p.poste === 'pilote_titulaire' && p.statut === 'actif')!;
    expect(motifRefusOrdre(m, tp.id, { grandPrix: gp.id, ecurie: 'eq_williams', pilote: pilote.id, tour: 5, aileron: true })).toBeNull();
    const w = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(w, 50);
    const ex = (Object.values(table(w, TABLES.grandsPrix)) as unknown as { termine: boolean; resultats: { explication?: { ailerons?: number; aileronAbime?: boolean } }[] }[])
      .filter((g) => g.termine).flatMap((g) => g.resultats.map((r) => r.explication ?? {}));
    expect(ex.some((x) => x.ailerons || x.aileronAbime)).toBe(true);
  }, 120_000);
});

describe('D-241 — délais fixes par pièce et réserve de départ', () => {
  it('urgente = 7 jours et deux fois plus chère, accélérée = 10 jours, normale = 15 jours ; une réserve de chaque pièce au départ', async () => {
    const { devisFabrication } = await import('../src/engine');
    const { m } = monde();
    const n = devisFabrication(m, 'eq_williams', 'fond_plat', 1, 'normale'), a = devisFabrication(m, 'eq_williams', 'fond_plat', 1, 'acceleree'), u = devisFabrication(m, 'eq_williams', 'fond_plat', 1, 'urgente');
    expect([n.joursUnite, a.joursUnite, u.joursUnite]).toEqual([15, 10, 7]);
    expect(u.coutMEUR).toBeCloseTo(2 * n.coutMEUR, 2);
    expect(devisFabrication(m, 'eq_williams', 'fond_plat', 2, 'urgente').joursTotal).toBe(14);
    const w = sc.creerMonde(5);
    expect(piecesInstallees(w, 'eq_williams').every((p) => p.stock === FABRICATION.stockDepart)).toBe(true);
  });
});

describe('D-242 — projets de recherche dans les emplacements des pôles', () => {
  it('un projet de recherche prend un emplacement, verse du savoir pour la saison suivante ; les programmes sont refusés ; format 50', async () => {
    const { motifRefusProgramme } = await import('../src/engine/systems/technique/index');
    const { m, moteur, tp } = monde();
    const lancer = (prm: Record<string, unknown>) => moteur.commandes.executer(m, { type: 'conception.lancer', auteur: tp.id, source: 'exterieur', parametres: { ecurie: 'eq_williams', concept: 0, ...prm } });
    expect(lancer({ type: 'fond_plat', recherche: 'reglement_inconnu' }).ok).toBe(false);
    const savoirSuivante = () => (Object.values(table(m, TABLES.savoirs)) as unknown as { ecurie: string; pourSaisonSuivante: number }[]).filter((s) => s.ecurie === 'eq_williams').reduce((a, s) => a + s.pourSaisonSuivante, 0);
    const avant = savoirSuivante();
    expect(lancer({ type: 'fond_plat', recherche: 'suivante' })).toEqual({ ok: true });
    const p = Object.values(table(m, TABLES.projetsConception)).map((x) => x as unknown as { ecurie: string; recherche?: string }).find((x) => x.ecurie === 'eq_williams' && x.recherche);
    expect(p?.recherche).toBe('suivante');
    moteur.avancer(m, 5);
    expect(savoirSuivante()).toBeGreaterThan(avant);
    expect(motifRefusProgramme(m, tp.id, { ecurie: 'eq_williams', emplacement: 1, domaine: 'aero_appui', horizon: 'suivante', part: 0.2 })).not.toBeNull();
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":49'));
    expect(migre.tables['programmes']).toEqual({});
  });
});
