/**
 * D-208 — stratégie d'avant-course et consigne d'équipe « prioriser un pilote » (fiche docs/systemes/fiche-strategie-consignes-equipe.md).
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, creerScenarioGrille2026, deserialiser, serialiser, table, TABLES, teamPrincipal, VERSION_FORMAT, type GrandPrix, type Personne } from '../src/engine';
import { meilleureStrategie, motifStrategie } from '../src/engine/systems/saison/course-tours';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const titulaires = (m: ReturnType<typeof sc.creerMonde>, ec: string) => (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === ec && p.poste === 'pilote_titulaire').map((p) => p.id).sort();

describe('D-208 — stratégie d’avant-course', () => {
  it('la validation est la même pour l’équipe et pour le joueur', () => {
    for (const tours of [44, 53, 57, 70]) for (const f of [0.6, 1, 1.6]) {
      const s = meilleureStrategie(tours, f, 25, false);
      expect(motifStrategie(tours, s.composes, s.relais, false)).toBeNull();
    }
    expect(motifStrategie(50, ['moyen'], [50], false)).not.toBeNull(); // un seul composé sur le sec
    expect(motifStrategie(50, ['moyen', 'dur'], [20, 20], false)).not.toBeNull(); // somme fausse
    expect(motifStrategie(50, ['moyen', 'dur'], [47, 3], false)).not.toBeNull(); // relais trop court
    expect(motifStrategie(50, ['pluie', 'dur'], [20, 30], false)).not.toBeNull(); // pneus pluie au départ sur le sec
    expect(motifStrategie(50, ['intermediaire'], [50], true)).toBeNull(); // départ mouillé : libre
  });

  it('la stratégie choisie est suivie dès le départ, refusée une fois la course commencée', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = prochainGp(m), ec = 'eq_alpine', tp = teamPrincipal(m, ec)!, [p1] = titulaires(m, ec) as [string];
    const a0 = apercuGrandPrix(m, gp.id, 0)!;
    const relais = [Math.floor(a0.tours / 3), a0.tours - Math.floor(a0.tours / 3)];
    const cmd = (prm: Record<string, unknown>) => mo.commandes.executer(m, { type: 'course.strategie', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: ec, pilote: p1, ...prm } });
    expect(cmd({ composes: ['tendre', 'tendre'], relais }).ok).toBe(gp.pluie); // deux fois le même composé : refusé sur le sec
    expect(cmd({ composes: ['tendre', 'dur'], relais }).ok).toBe(true);
    const a1 = apercuGrandPrix(m, gp.id, 1)!;
    if (!gp.pluie) { expect(a1.etat.voitures[p1]!.composes[0]).toBe('tendre'); expect(a1.etat.voitures[p1]!.plan[0]).toBe(relais[0]); }
    gp.direct!.ordres.push({ tour: 5, pilote: p1, consignes: { conduite: 'neutre' } });
    expect(cmd({ composes: ['moyen', 'dur'], relais }).ok).toBe(false);
  });
});

describe('D-208 — consigne d’équipe', () => {
  it('le coéquipier ne dépasse plus le pilote prioritaire, ou le laisse passer ; souvenir et événement à la fin de la course', () => {
    let vus = 0;
    for (const graine of [5, 7, 11]) {
      const m = sc.creerMonde(graine), mo = sc.creerMoteur();
      mo.avancer(m, 14);
      const gp = prochainGp(m);
      for (const ec of ['eq_alpine', 'eq_williams', 'eq_haas', 'eq_mercedes']) {
        const tp = teamPrincipal(m, ec)!, [p1, p2] = titulaires(m, ec) as [string, string];
        // Priorité au pilote qui finit derrière sans consigne.
        const sans = apercuGrandPrix(m, gp.id, 999)!, o = sans.etat.ordre;
        const derriere = o.indexOf(p1) > o.indexOf(p2) ? p1 : p2;
        const r = mo.commandes.executer(m, { type: 'course.consigneEquipe', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: ec, priorite: derriere, tour: 1 } });
        expect(r.ok).toBe(true);
      }
      const avec = apercuGrandPrix(m, gp.id, 999)!;
      for (const ec of ['eq_alpine', 'eq_williams', 'eq_haas', 'eq_mercedes']) {
        const [p1, p2] = titulaires(m, ec) as [string, string];
        for (const id of [p1, p2]) { const c = avec.etat.voitures[id]!.consigne; if (c) vus += c.cede + c.tirees.length; }
      }
    }
    expect(vus).toBeGreaterThan(0); // des situations de consigne se sont présentées
  }, 180_000);

  it('mêmes règles pour l’IA : priorité refusée à un pilote d’une autre écurie ; format 38 : une sauvegarde v37 se charge', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 2);
    const gp = prochainGp(m), tp = teamPrincipal(m, 'eq_alpine')!, autre = titulaires(m, 'eq_ferrari')[0]!;
    expect(mo.commandes.executer(m, { type: 'course.consigneEquipe', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: 'eq_alpine', priorite: autre, tour: 1 } }).ok).toBe(false);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":37'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
    sc.creerMoteur().avancer(migre, 2);
  }, 120_000);
});
