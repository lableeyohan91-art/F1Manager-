/**
 * D-302 (lot 1) : ingénieurs de piste. Deux par écurie, un par titulaire ; synergie du binôme ; effets aux essais libres (réglages,
 * analyse) ; commande commune `equipe.binome` ; le joueur affecte toujours lui-même (décision « pilote sans ingénieur ») ; anciennes
 * sauvegardes (format 59) : ingénieurs recrutés à la première semaine jouée.
 */
import { describe, expect, it } from 'vitest';
import {
  creerScenarioGrille2026, decisionsEnAttente, deserialiser, ecuriesActives, effetsIngenieur, executerCommandeJoueur, ingenieurDe, ingenieursPiste,
  palierSynergie, serialiser, synergie, table, TABLES, verifierCoherence, type Ecurie, type Monde, type Personne,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { INGENIEURS_PISTE, BINOMES_REELS, SYNERGIE } from '../src/engine/balance/ingenieurs';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;
const titulaires = (m: Monde, id: string) => personnes(m).filter((p) => p.statut === 'actif' && p.ecurie === id && p.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1));
const EQ = 'eq_williams';

function partie(graine = 5) {
  const m = sc.creerMonde(graine), moteur = sc.creerMoteur();
  const d = sc.departs?.find((x) => x.ecurie === EQ);
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: EQ, prenom: 'Camille', nom: 'Essai', ...(d ? { pilotePart: d.pilotePart, listeCourte: d.listeCourte } : {}) } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}

describe('D-302 — ingénieurs de piste', () => {
  it('monde de départ : deux ingénieurs par écurie, un par titulaire, synergie tirée, un vivier de libres', () => {
    const m = sc.creerMonde(2);
    expect(verifierCoherence(m)).toEqual([]);
    for (const e of ecuriesActives(m)) {
      expect(ingenieursPiste(m, e.id)).toHaveLength(2);
      const ings = new Set<string>();
      for (const p of titulaires(m, e.id)) {
        const ing = ingenieurDe(m, p.id)!;
        expect(ing.poste).toBe('ingenieur_piste');
        ings.add(ing.id);
        const s = synergie(m, p.id, ing.id);
        expect(s).toBeGreaterThanOrEqual(SYNERGIE.departMin);
        expect(s).toBeLessThanOrEqual(Math.max(SYNERGIE.departMax, BINOMES_REELS.max)); // D-341 : vrais binômes (binomes.csv) jusqu'à 85
        expect(ing.competences['reglages']).toBeDefined();
        expect(ing.competences['analyse']).toBeDefined();
      }
      expect(ings.size).toBe(2);
    }
    expect(personnes(m).filter((p) => p.statut === 'libre' && p.poste === 'ingenieur_piste').length).toBeGreaterThanOrEqual(12);
  });

  it('effets : meilleure note et synergie plus forte = moins d’erreur ; sans ingénieur, pénalité', () => {
    const m = sc.creerMonde(2);
    const p = titulaires(m, EQ)[0]!;
    const ing = ingenieurDe(m, p.id)!;
    ing.competences['reglages'] = 20; ing.competences['analyse'] = 20;
    const rec = table(m, TABLES.binomes)[`bin_${p.id}_${ing.id}`] as unknown as { synergie: number };
    rec.synergie = 0;
    const faible = effetsIngenieur(m, p);
    rec.synergie = 100;
    const fort = effetsIngenieur(m, p);
    expect(faible.reglages).toBeCloseTo(1 - INGENIEURS_PISTE.effetReglages * INGENIEURS_PISTE.poidsSansSynergie, 6);
    expect(fort.reglages).toBeCloseTo(1 - INGENIEURS_PISTE.effetReglages, 6);
    expect(fort.analyse).toBeLessThan(faible.analyse);
    ing.competences['reglages'] = 6;
    expect(effetsIngenieur(m, p).reglages).toBeGreaterThan(1);
    delete ecurie(m, EQ).binomes![p.id];
    expect(effetsIngenieur(m, p)).toMatchObject({ reglages: INGENIEURS_PISTE.sansIngenieurReglages, analyse: INGENIEURS_PISTE.sansIngenieurAnalyse });
  });

  it('commande : seuls le team principal ou le directeur sportif de l’écurie ; échange des ingénieurs entre les deux pilotes', () => {
    const { m, moteur } = partie();
    const [a, b] = titulaires(m, EQ);
    const ia = ingenieurDe(m, a!.id)!, ib = ingenieurDe(m, b!.id)!;
    const autre = ingenieursPiste(m, 'eq_ferrari')[0]!;
    expect(executerCommandeJoueur(moteur, m, { type: 'equipe.binome', auteur: m.joueur!.personne, parametres: { ecurie: EQ, pilote: a!.id, ingenieur: autre.id } }).ok).toBe(false);
    const etranger = personnes(m).find((p) => p.statut === 'actif' && p.ecurie === 'eq_ferrari' && p.poste === 'team_principal')!;
    expect(executerCommandeJoueur(moteur, m, { type: 'equipe.binome', auteur: etranger.id, parametres: { ecurie: EQ, pilote: a!.id, ingenieur: ib.id } }).ok).toBe(false);
    const r = executerCommandeJoueur(moteur, m, { type: 'equipe.binome', auteur: m.joueur!.personne, parametres: { ecurie: EQ, pilote: a!.id, ingenieur: ib.id } });
    expect(r.ok).toBe(true);
    expect(ingenieurDe(m, a!.id)!.id).toBe(ib.id);
    expect(ingenieurDe(m, b!.id)!.id).toBe(ia.id);
    // Nouveaux binômes : synergie de départ d'un binôme neuf.
    expect(synergie(m, a!.id, ib.id)).toBe(SYNERGIE.nouveau);
    expect(Object.values(m.evenements).some((x) => x.type === 'equipe.binome')).toBe(true);
  });

  it('le joueur affecte toujours lui-même : décision non bloquante, l’IA n’affecte pas à sa place ; l’IA affecte ses pilotes', () => {
    const { m, moteur } = partie();
    const [a] = titulaires(m, EQ);
    delete ecurie(m, EQ).binomes![a!.id];
    const fer = titulaires(m, 'eq_ferrari')[0]!;
    delete ecurie(m, 'eq_ferrari').binomes![fer.id];
    moteur.avancerUneSemaine(m);
    expect(ingenieurDe(m, a!.id)).toBeUndefined();
    const d = decisionsEnAttente(m).find((x) => x.type === 'sans_ingenieur');
    expect(d?.personne).toBe(a!.id);
    expect(d?.bloquante).toBe(false);
    expect(ingenieurDe(m, fer.id)).toBeDefined();
  });

  it('affectation périmée (pilote qui n’est plus titulaire) retirée : aucun ingénieur ne compte deux fois', () => {
    const m = sc.creerMonde(2), moteur = sc.creerMoteur();
    const fer = ecurie(m, 'eq_ferrari');
    const [a, b] = titulaires(m, 'eq_ferrari');
    // Entrée fantôme : un ancien pilote qui pointe vers l'ingénieur de a.
    fer.binomes!['per_inconnu'] = ingenieurDe(m, a!.id)!.id;
    moteur.avancerUneSemaine(m);
    expect(fer.binomes!['per_inconnu']).toBeUndefined();
    expect(ingenieurDe(m, a!.id)!.id).not.toBe(ingenieurDe(m, b!.id)!.id);
  });

  it('la synergie grandit à chaque Grand Prix couru ensemble (rendements décroissants) ; palier affiché', () => {
    const m = sc.creerMonde(4), moteur = sc.creerMoteur();
    const avant = new Map(ecuriesActives(m).flatMap((e) => titulaires(m, e.id).map((p) => [p.id, synergie(m, p.id, ingenieurDe(m, p.id)!.id)] as const)));
    for (let k = 0; k < 20; k++) moteur.avancerUneSemaine(m);
    const gps = (Object.values(table(m, TABLES.grandsPrix)) as unknown as { termine: boolean; saison: number }[]).filter((g) => g.termine && g.saison === m.date.annee).length;
    expect(gps).toBeGreaterThan(0);
    let hausses = 0;
    for (const e of ecuriesActives(m)) for (const p of titulaires(m, e.id)) {
      const ing = ingenieurDe(m, p.id);
      if (!ing || !avant.has(p.id)) continue;
      const s = synergie(m, p.id, ing.id);
      if (s > avant.get(p.id)!) hausses++;
      expect(s).toBeLessThanOrEqual(100);
    }
    expect(hausses).toBeGreaterThan(15);
    expect(palierSynergie(10)).toBe('Nouveau binôme');
    expect(palierSynergie(30)).toBe('Bonne entente');
    expect(palierSynergie(60)).toBe('Binôme soudé');
    expect(palierSynergie(85)).toBe('Légendaire');
  });

  it('ancienne sauvegarde (format 59) : ingénieurs recrutés à la première semaine, l’IA affecte, le joueur est prévenu', () => {
    const { m, moteur } = partie();
    const f = JSON.parse(serialiser(m));
    const t = f.monde.tables;
    for (const [id, p] of Object.entries(t.personnes) as [string, Personne][]) if (p.poste === 'ingenieur_piste') delete t.personnes[id];
    for (const [id, c] of Object.entries(t.contrats) as [string, { poste: string }][]) if (c.poste === 'ingenieur_piste') delete t.contrats[id];
    for (const e of Object.values(t.ecuries) as Ecurie[]) delete e.binomes;
    delete t.binomes;
    f.entete.versionFormat = 59; f.monde.versionFormat = 59;
    const v = deserialiser(JSON.stringify(f));
    expect(v.versionFormat).toBeGreaterThanOrEqual(60);
    moteur.avancerUneSemaine(v);
    for (const e of ecuriesActives(v)) expect(ingenieursPiste(v, e.id)).toHaveLength(2);
    expect(verifierCoherence(v)).toEqual([]);
    for (const e of ecuriesActives(v)) if (e.id !== EQ) for (const p of titulaires(v, e.id)) expect(ingenieurDe(v, p.id)).toBeDefined();
    expect(decisionsEnAttente(v).filter((x) => x.type === 'sans_ingenieur').length).toBe(titulaires(v, EQ).length);
  });
});
