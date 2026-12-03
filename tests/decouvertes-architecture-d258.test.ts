/**
 * D-258 — découvertes pendant toute recherche, report des découvertes d'un règlement rejeté, changement d'architecture en cours d'ère.
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, executerCommandeJoueur, gererChangementsArchitecture, paysage, table, TABLES, teamPrincipal, type Decouverte, type Ecurie, type Reglement } from '../src/engine';
import { CHANGEMENT_ARCHITECTURE as C, PAYSAGE } from '../src/engine/balance/monoplaces';
import { DECOUVERTES, LISTE_DOMAINES } from '../src/engine/balance/technique';
import { reporterDecouvertes } from '../src/engine/systems/technique';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const reglements = (m: ReturnType<typeof sc.creerMonde>) => Object.values(table(m, TABLES.reglements)) as unknown as Reglement[];
const ec = (m: ReturnType<typeof sc.creerMonde>, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;

describe('D-258 — découvertes', () => {
  it('possibles pendant une recherche sur la voiture actuelle ou la saison suivante', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    m.parametres = { ...(m.parametres ?? {}), 'recherche.decouverteBase': 1 };
    mo.avancer(m, 30);
    const dec = Object.values(m.evenements).filter((e) => e.type === 'recherche.decouverte');
    expect(dec.length).toBeGreaterThan(0);
    expect(dec.some((e) => e.contexte?.['futur'] === false)).toBe(true);
    expect(dec.every((e) => e.visibilite === 'public')).toBe(true);
  }, 60000);

  it('une découverte faite pour un règlement rejeté est reportée en partie sur le règlement adopté', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    mo.avancer(m, 1);
    const actuel = reglements(m).find((r) => r.statut === 'en_vigueur')!;
    const tr = table(m, TABLES.reglements);
    tr['reg_rejete'] = { ...actuel, id: 'reg_rejete', statut: 'rejete' } as never;
    tr['reg_adopte'] = { ...actuel, id: 'reg_adopte', statut: 'annonce' } as never;
    const d: Decouverte = { id: 'dec_test', ecurie: 'eq_williams', domaine: LISTE_DOMAINES[0]!, reglement: 'reg_rejete', saison: m.date.annee, ampleur: DECOUVERTES.ampleur, diffusee: 0 };
    table(m, TABLES.decouvertes)[d.id] = d as never;
    reporterDecouvertes(m, tr['reg_adopte'] as unknown as Reglement);
    const apres = table(m, TABLES.decouvertes)['dec_test'] as unknown as Decouverte;
    expect(apres.reglement).toBe('reg_adopte');
    expect(apres.reportee).toBe(true);
    expect(apres.ampleur).toBeCloseTo(DECOUVERTES.ampleur * DECOUVERTES.partReport, 2);
    // Une seule fois.
    reporterDecouvertes(m, tr['reg_adopte'] as unknown as Reglement);
    expect((table(m, TABLES.decouvertes)['dec_test'] as unknown as Decouverte).ampleur).toBeCloseTo(DECOUVERTES.ampleur * DECOUVERTES.partReport, 2);
  });
});

describe('D-258 — changer d’architecture en cours d’ère', () => {
  it('copier une famille utilisée ailleurs : chantier payé, adoption à la fin, une seule fois par règlement', () => {
    const m = sc.creerMonde(1), mo = sc.creerMoteur();
    mo.avancer(m, 1);
    const r = reglements(m).find((x) => x.statut === 'en_vigueur')!;
    r.orientation = 'aero';
    for (const d of Object.keys(r.intensites)) r.intensites[d] = PAYSAGE.intensiteTouchee + 0.2;
    r.fin = m.date.annee + 3;
    const [a, b] = paysage(m, r).familles as [string, string];
    for (const e of Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]) (e.architectures ??= {})[r.id] = b;
    ec(m, 'eq_williams').architectures![r.id] = a;
    const tp = teamPrincipal(m, 'eq_williams')!.id;
    // Famille que personne d'autre n'utilise : refus.
    ec(m, 'eq_haas').architectures![r.id] = b;
    expect(executerCommandeJoueur(mo, m, { type: 'conception.changement_architecture', auteur: tp, parametres: { ecurie: 'eq_williams', famille: a } }).ok).toBe(false);
    expect(executerCommandeJoueur(mo, m, { type: 'conception.changement_architecture', auteur: tp, parametres: { ecurie: 'eq_williams', famille: b } }).ok).toBe(true);
    const e = ec(m, 'eq_williams');
    expect(e.chantierArchitecture?.famille).toBe(b);
    expect(e.architectures![r.id]).toBe(a);
    // Fin du chantier.
    e.chantierArchitecture!.finAnnee = m.date.annee; e.chantierArchitecture!.finSemaine = m.date.semaine;
    gererChangementsArchitecture(m, () => false, () => undefined, () => undefined);
    expect(e.architectures![r.id]).toBe(b);
    expect(e.chantierArchitecture).toBeUndefined();
    expect(Object.values(m.evenements).some((x) => x.type === 'conception.architecture_adoptee')).toBe(true);
    expect(C.dureeSemaines).toBeGreaterThan(0);
    // Une seule fois par règlement.
    ec(m, 'eq_haas').architectures![r.id] = a;
    expect(executerCommandeJoueur(mo, m, { type: 'conception.changement_architecture', auteur: tp, parametres: { ecurie: 'eq_williams', famille: a } }).ok).toBe(false);
  });

  it('format 53 : une sauvegarde au format 52 se charge', async () => {
    const { serialiser, deserialiser, VERSION_FORMAT } = await import('../src/engine');
    const m = sc.creerMonde(1);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(53);
    expect(deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":52')).versionFormat).toBe(VERSION_FORMAT);
  });
});
