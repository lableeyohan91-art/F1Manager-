/**
 * D-228 (fiche docs/systemes/fiche-prolongations-agents.md) — la prolongation d'un titulaire lit ses résultats face à son coéquipier ;
 * un agent démarche un an avant la fin du contrat de son client s'il a une raison de partir (le joueur est prévenu).
 */
import { describe, expect, it } from 'vitest';
import { avisProlongation, creerScenarioGrille2026, demarchageAgents, executerCommandeJoueur, messagesMarche, table, TABLES, type Contrat, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const contrats = (m: ReturnType<typeof sc.creerMonde>) => Object.values(table(m, TABLES.contrats)) as unknown as Contrat[];

describe('D-228 — prolongations et agents', () => {
  it('un pilote dominé par son coéquipier est moins bien vu pour une prolongation que s’il le domine', () => {
    const m = sc.creerMonde(4);
    const c = contrats(m).find((x) => x.organisation === 'eq_haas' && x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
    const coeq = contrats(m).find((x) => x.organisation === 'eq_haas' && x.poste === 'pilote_titulaire' && x.statut === 'actif' && x.personne !== c.personne)!;
    const s = { id: `ssn_${m.date.annee}`, pilotes: [{ pilote: c.personne, points: 0 }, { pilote: coeq.personne, points: 40 }], constructeurs: [] } as never;
    table(m, TABLES.saisons)[`ssn_${m.date.annee}`] = s;
    const domine = avisProlongation(m, c);
    (table(m, TABLES.saisons)[`ssn_${m.date.annee}`] as unknown as { pilotes: { pilote: string; points: number }[] }).pilotes = [{ pilote: c.personne, points: 40 }, { pilote: coeq.personne, points: 0 }];
    const domine2 = avisProlongation(m, c);
    expect(domine2.raison).not.toBe(domine.raison);
  });

  it('un agent propose un an avant la fin du contrat un client sous-payé, et l’employeur (le joueur) est prévenu', () => {
    const m = sc.creerMonde(4), mo = sc.creerMoteur();
    executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: 'eq_williams', prenom: 'A', nom: 'B' } });
    mo.avancer(m, 3); // agents attribués en début d'année
    const annee = m.date.annee;
    const ps = table(m, TABLES.personnes) as unknown as Record<string, Personne>;
    const c = contrats(m).find((x) => x.organisation === 'eq_williams' && x.poste === 'pilote_titulaire' && x.statut === 'actif' && ps[x.personne]!.agent)!;
    expect(c).toBeDefined();
    c.fin = annee + 1; c.salaireMEUR = 0.1; // sous-payé, contrat qui finit l'an prochain
    // Une autre écurie aura un baquet libre dans deux ans.
    const autre = contrats(m).find((x) => x.organisation === 'eq_ferrari' && x.poste === 'pilote_titulaire' && x.statut === 'actif')!;
    autre.fin = annee + 1;
    demarchageAgents(m);
    const evts = Object.values(m.evenements).filter((e) => e.type === 'agent.demarchage' && e.acteurs.some((a) => a.id === c.personne));
    expect(evts.length).toBeGreaterThan(0);
    expect(evts[0]!.contexte['debut']).toBe(annee + 2);
    expect(messagesMarche(m, 'eq_williams').some((e) => e.type === 'agent.demarchage' && e.acteurs.some((a) => a.id === c.personne))).toBe(true);
  }, 60_000);
});
