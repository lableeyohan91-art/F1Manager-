/**
 * D-219 — une star ne négocie pas avec une écurie trop mal classée ; clause de sortie sur résultats (podiums).
 */
import { describe, expect, it } from 'vitest';
import {
  clauseExigee, contratEmploi, creerScenarioGrille2026, deserialiser, disponibilite, ecuriesActives, evaluerOffre, motifRefusStar, rangReference, rangStar, serialiser,
  sortieLibre, table, TABLES, teamPrincipal, valeurTitulaire, VERSION_FORMAT, type Ecurie, type Personne,
} from '../src/engine';
import { STAR_NEGOCIATION } from '../src/engine/balance/contrats';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const pilotes = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire');

describe('D-219 — stars et clause de sortie', () => {
  it('la meilleure star ne parle qu’aux 3 premières écuries ; un pilote hors top 5 parle à tout le monde', () => {
    const m = sc.creerMonde(2), moteur = sc.creerMoteur();
    m.date.semaine = 30;
    const star = pilotes(m).find((p) => rangStar(m, p) === 1)!;
    const autres = ecuriesActives(m).filter((e) => e.id !== star.ecurie).sort((a, b) => rangReference(m, a.id) - rangReference(m, b.id));
    const loin = autres.find((e) => rangReference(m, e.id) > STAR_NEGOCIATION.seuils[0]!)!;
    const proche = autres.find((e) => rangReference(m, e.id) <= STAR_NEGOCIATION.seuils[0]!);
    const offre = (e: Ecurie, p: Personne) => moteur.commandes.verifier(m, { type: 'marche.offre', auteur: teamPrincipal(m, e.id)!.id, source: 'ia', parametres: { ecurie: e.id, personne: p.id, salaire: valeurTitulaire(m, p) * 2, duree: 2, debut: m.date.annee + 1 } });
    const r = offre(loin, star);
    expect(r.ok).toBe(false);
    expect((r as { motif: string }).motif).toMatch(/ne souhaite pas négocier/);
    if (proche) expect(motifRefusStar(m, star, proche.id)).toBeNull();
    const normal = pilotes(m).find((p) => rangStar(m, p) === 0)!;
    expect(motifRefusStar(m, normal, loin.id)).toBeNull();
  });

  it('à la limite, la star impose sa clause : sans elle, pas de négociation ; avec elle, l’offre passe (IA comprise)', () => {
    const m = sc.creerMonde(2), moteur = sc.creerMoteur();
    m.date.semaine = 30;
    let cas: { p: Personne; e: Ecurie; ex: string } | undefined;
    for (const p of pilotes(m).filter((x) => rangStar(m, x) > 0)) for (const e of ecuriesActives(m)) {
      const ex = clauseExigee(m, p, e.id);
      if (ex === 'podium_1' && !cas) cas = { p, e, ex };
    }
    expect(cas).toBeDefined();
    const { p, e } = cas!;
    expect(rangReference(m, e.id)).toBe(STAR_NEGOCIATION.seuils[rangStar(m, p) - 1]);
    const offre = (clause?: string) => moteur.commandes.verifier(m, { type: 'marche.offre', auteur: teamPrincipal(m, e.id)!.id, source: 'ia', parametres: { ecurie: e.id, personne: p.id, salaire: valeurTitulaire(m, p) * 2, duree: 2, debut: m.date.annee + 1, ...(clause ? { clauseSortie: clause } : {}) } });
    const sans = offre();
    if (!sans.ok) expect((sans as { motif: string }).motif).toMatch(/qu’avec une clause de sortie/);
    expect(offre('podiums_2').ok).toBe(false); // trop souple : il exige un podium la 1re saison
    const avec = offre('podium_1');
    if (!avec.ok) expect((avec as { motif: string }).motif).not.toMatch(/clause de sortie|ne souhaite pas/);
    expect(sans.ok).toBe(false);
  });

  it('une clause de sortie rassure la star (utilité plus haute), la clause courte davantage', () => {
    const m = sc.creerMonde(2);
    const star = pilotes(m).find((p) => rangStar(m, p) === 4)!;
    const e = ecuriesActives(m).filter((x) => x.id !== star.ecurie).sort((a, b) => rangReference(m, b.id) - rangReference(m, a.id)).find((x) => !motifRefusStar(m, star, x.id))!;
    const base = { organisation: e.id, decideur: teamPrincipal(m, e.id)!.id, poste: 'pilote_titulaire' as const, salaireMEUR: valeurTitulaire(m, star), dureeAnnees: 3, promesses: [], prolongation: false };
    const u0 = evaluerOffre(m, star, base).utilite, u2 = evaluerOffre(m, star, { ...base, clauseSortie: 'podiums_2' }).utilite, u1 = evaluerOffre(m, star, { ...base, clauseSortie: 'podium_1' }).utilite;
    expect(u2).toBeGreaterThanOrEqual(u0);
    expect(u1).toBeGreaterThanOrEqual(u2);
  });

  it('sans podium la 1re saison, la clause se déclenche : libre de partir sans indemnité jusqu’au premier Grand Prix suivant', () => {
    const m = sc.creerMonde(5), moteur = sc.creerMoteur();
    // Un pilote d'une des dernières écuries, contrat long, clause « un podium la 1re saison » sur la saison en cours.
    const derniere = ecuriesActives(m).sort((a, b) => rangReference(m, b.id) - rangReference(m, a.id))[0]!;
    // Les deux pilotes reçoivent la clause (l'un d'eux peut quitter l'écurie en cours de saison, rupture ou démission) ; on suit celui
    // dont le contrat déclenche la clause.
    const paires = pilotes(m).filter((x) => x.ecurie === derniere.id).map((x) => ({ p: x, c: contratEmploi(m, x.id)! }));
    for (const { c: cc } of paires) { cc.fin = Math.max(cc.fin, m.date.annee + 2); cc.clauses.sortieResultats = { type: 'podium_1', debut: m.date.annee }; }
    const annee = m.date.annee;
    for (let k = 0; k < 53 && !paires.some((x) => x.c.clauses.sortieLibreJusqua); k++) moteur.avancer(m, 1);
    const { p, c } = paires.find((x) => x.c.clauses.sortieLibreJusqua) ?? paires[0]!;
    expect(c.clauses.sortieLibreJusqua).toEqual({ annee: annee + 1, semaine: 0 });
    expect(sortieLibre(m, c)).toBe(true);
    const acheteur = ecuriesActives(m).find((x) => x.id !== derniere.id)!;
    const d = disponibilite(m, p, acheteur, annee + 1);
    expect(d).toMatchObject({ indemniteMEUR: 0, debauchage: false });
    expect(Object.values(m.evenements).some((x) => x.type === 'marche.clause_sortie')).toBe(true);
    // Après le premier Grand Prix de la saison suivante : la fenêtre est fermée.
    for (let k = 0; k < 30 && c.clauses.sortieLibreJusqua; k++) moteur.avancer(m, 1);
    if (contratEmploi(m, p.id)?.id === c.id) expect(sortieLibre(m, c)).toBe(false);
  }, 300_000);

  it('une sauvegarde au format 44 est migrée', () => {
    const m = sc.creerMonde(2);
    const brut = JSON.parse(serialiser(m));
    brut.entete.versionFormat = 44; brut.monde.versionFormat = 44;
    expect(deserialiser(JSON.stringify(brut)).versionFormat).toBe(VERSION_FORMAT);
  });
});
