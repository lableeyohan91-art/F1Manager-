/**
 * D-341 — ingénieurs de piste, lot 3 : promotion vers directeur sportif, bonus de binôme au recrutement, « l'ingénieur suit son pilote »
 * (candidature, réponse de l'IA, proposition au joueur), vrais binômes de départ (binomes.csv) et leur validation.
 * Aucun nom réel ici : les identifiants viennent des données.
 */
import { describe, expect, it } from 'vitest';
import { chargerDonnees, creerScenarioGrille2026, ingenieurDe, scoreCandidat, synergie, table, TABLES, teamPrincipal, type Contrat, type Ecurie, type Monde, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { BINOMES_REELS, CARRIERE_INGENIEUR_PISTE as C, SUIVRE_PILOTE } from '../src/engine/balance/ingenieurs';
import { candidatPour } from '../src/engine/systems/humain/contrats';
import { relationBrute } from '../src/engine';
import { suivreSonPilote } from '../src/engine/systems/marche/personnel';

const fichiers = lireDonneesGrille2026();
const sc = creerScenarioGrille2026(fichiers);
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
const ecurie = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;
const binomeDe = (m: Monde, pilote: string, ing: string) => (table(m, TABLES.binomes) as unknown as Record<string, { synergie: number }>)[`bin_${pilote}_${ing}`];

describe('D-341 — vrais binômes de départ', () => {
  it('chaque binôme de binomes.csv est formé au départ, avec la synergie de ses saisons passées', () => {
    const d = chargerDonnees(fichiers);
    expect(d.binomes.length).toBeGreaterThan(0);
    const m = sc.creerMonde(1);
    for (const b of d.binomes) {
      expect(ingenieurDe(m, b.pilote)?.id).toBe(b.ingenieur);
      expect(synergie(m, b.pilote, b.ingenieur)).toBe(Math.min(BINOMES_REELS.max, BINOMES_REELS.base + BINOMES_REELS.parSaison * b.saisons));
    }
    // Toujours deux ingénieurs de piste par écurie.
    for (const e of Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]) {
      if (e.statut !== 'active') continue;
      expect(personnes(m).filter((p) => p.statut === 'actif' && p.ecurie === e.id && p.poste === 'ingenieur_piste').length).toBe(2);
    }
  });

  it('binomes.csv refuse un ingénieur qui n’est pas dans l’écurie du pilote', () => {
    const d = chargerDonnees(fichiers);
    const b0 = d.binomes[0]!, autre = d.binomes.find((b) => b.ingenieur !== b0.ingenieur && d.personnes.find((p) => p.id === b.ingenieur)?.ecurie !== d.personnes.find((p) => p.id === b0.pilote)?.ecurie)!;
    const faux = { ...fichiers, 'binomes.csv': `pilote;ingenieur;saisons;verification\n${b0.pilote};${autre.ingenieur};3;test` };
    expect(() => chargerDonnees(faux)).toThrow(/même écurie/);
  });
});

describe('D-341 — carrière et recrutement', () => {
  it('promotion : un ingénieur de piste meneur et expérimenté peut devenir directeur sportif', () => {
    const m = sc.creerMonde(1);
    const ing = personnes(m).find((p) => p.statut === 'actif' && p.poste === 'ingenieur_piste')!;
    const annee = m.date.annee;
    const avec = (lead: number, age: number): Personne => ({ ...ing, anneeNaissance: annee - age, competences: { ...ing.competences, leadership: lead } });
    expect(candidatPour(avec(C.leadershipMin, C.ageMin), 'directeur_sportif', annee)).toBe(true);
    expect(candidatPour(avec(C.leadershipMin - 1, C.ageMin), 'directeur_sportif', annee)).toBe(false);
    expect(candidatPour(avec(C.leadershipMin, C.ageMin - 1), 'directeur_sportif', annee)).toBe(false);
    expect(candidatPour({ ...avec(C.leadershipMin, C.ageMin), statut: 'libre' }, 'directeur_sportif', annee)).toBe(false);
  });

  it('un ingénieur qui a déjà travaillé avec un pilote de l’écurie vaut plus (bonus de binôme)', () => {
    const m = sc.creerMonde(1);
    const e = (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.statut === 'active').sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
    const tp = teamPrincipal(m, e.id)!;
    const pilote = personnes(m).find((p) => p.statut === 'actif' && p.ecurie === e.id && p.poste === 'pilote_titulaire')!;
    const ing = personnes(m).find((p) => p.statut === 'actif' && p.poste === 'ingenieur_piste' && p.ecurie !== e.id && synergie(m, pilote.id, p.id) === 0)!;
    const avant = scoreCandidat(m, e, tp.id, ing, 1).score;
    table(m, TABLES.binomes)[`bin_${pilote.id}_${ing.id}`] = { id: `bin_${pilote.id}_${ing.id}`, pilote: pilote.id, ingenieur: ing.id, synergie: 60, grandsPrix: 40 } as never;
    const apres = scoreCandidat(m, e, tp.id, ing, 1);
    expect(apres.score - avant).toBeCloseTo((C.bonusParPointSynergie * 60) / 20, 6);
    expect(apres.raisons.some((r) => r.libelle === 'binôme déjà formé')).toBe(true);
  });
});

/** Prépare un transfert : le premier titulaire d'une écurie a signé pour la saison suivante chez `vers` ; son ingénieur l'adore. */
function transfert(m: Monde, vers: string, syn: number) {
  const pilote = personnes(m).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire' && p.ecurie !== vers && ingenieurDe(m, p.id)).sort((a, b) => (a.id < b.id ? -1 : 1))[0]!;
  const ing = ingenieurDe(m, pilote.id)!;
  binomeDe(m, pilote.id, ing.id)!.synergie = syn;
  ing.traits['ambition'] = 18;
  ing.traits['loyaute'] = 2;
  const r = relationBrute(m, ing.id, pilote.id, true)!;
  r.familiarite = 0.9; r.base.affinite = 1;
  const c: Contrat = { id: 'ctr_test_suivi', personne: pilote.id, organisation: vers, type: 'emploi', poste: 'pilote_titulaire', debut: m.date.annee + 1, fin: m.date.annee + 3, salaireMEUR: 5, clauses: {} as never, statut: 'signe', verification: 'test' } as Contrat;
  table(m, TABLES.contrats)[c.id] = c as never;
  return { pilote, ing };
}

describe('D-341 — l’ingénieur suit son pilote', () => {
  it('binôme soudé : il pose sa candidature à la nouvelle écurie ; en dessous du palier, rien', () => {
    const m = sc.creerMonde(1);
    const moteur = sc.creerMoteur();
    moteur.avancer(m, 2);
    const vers = 'eq_haas';
    const { ing } = transfert(m, vers, SUIVRE_PILOTE.synergieMin - 1);
    const cmd: string[] = [];
    const commander = (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => { cmd.push(`${c.type}:${c.auteur}:${String(c.parametres['ecurie'] ?? '')}`); return moteur.commandes.executer(m, { ...c, source: 'ia' }) as never; };
    suivreSonPilote(m, commander);
    expect(cmd.filter((x) => x.startsWith('marche.candidature'))).toEqual([]);
    const m2 = sc.creerMonde(1);
    moteur.avancer(m2, 2);
    const t2 = transfert(m2, vers, 80);
    const cmd2: string[] = [];
    suivreSonPilote(m2, (c) => { cmd2.push(`${c.type}:${c.auteur}:${String(c.parametres['ecurie'] ?? '')}`); return moteur.commandes.executer(m2, { ...c, source: 'ia' }) as never; });
    expect(cmd2).toContain(`marche.candidature:${t2.ing.id}:${vers}`);
    expect(Object.values(m2.evenements).some((ev) => ev.type === 'ingenieur.suit_pilote' && ev.acteurs.some((a) => a.id === t2.ing.id))).toBe(true);
    // La réponse de l'IA est l'une des deux issues prévues : offre (avec remplacement de son ingénieur le plus faible) ou refus motivé.
    const offre = cmd2.some((x) => x.startsWith('marche.offre'));
    const refus = Object.values(m2.evenements).some((ev) => ev.type === 'ingenieur.suit_pilote_refuse');
    expect(offre !== refus).toBe(true);
    void ing;
  }, 60_000);

  it('écurie du joueur : proposition « l’engager / refuser » dans la boîte, et l’engager envoie l’offre', () => {
    const m = sc.creerMonde(1);
    const moteur = sc.creerMoteur();
    moteur.avancer(m, 2);
    const vers = 'eq_haas';
    ecurie(m, vers).pilotee = true;
    const { ing, pilote } = transfert(m, vers, 80);
    suivreSonPilote(m, (c) => moteur.commandes.executer(m, { ...c, source: 'ia' }) as never);
    const pp = (ecurie(m, vers).propositionsPersonnel ?? []).find((x) => x.suitPilote === pilote.id);
    expect(pp?.personne).toBe(ing.id);
    expect(pp?.poste).toBe('ingenieur_piste');
    const tp = teamPrincipal(m, vers)!;
    const r = moteur.commandes.executer(m, { type: 'personnel.proposition', auteur: tp.id, source: 'exterieur', parametres: { ecurie: vers, poste: 'ingenieur_piste', accepter: true } }) as { ok: boolean; motif?: string };
    expect(r.ok, r.motif).toBe(true);
    expect((Object.values(table(m, TABLES.offres)) as unknown as { personne: string; ecurie: string }[]).some((o) => o.personne === ing.id && o.ecurie === vers)).toBe(true);
  }, 60_000);
});
