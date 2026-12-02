/**
 * D-253 / D-254 — générations de moteurs : calendrier (2031, rumeur, annonce), préparation, choix des fournisseurs, prix, entrée en
 * vigueur, format 52.
 */
import { describe, expect, it } from 'vitest';
import { pointFort, profilMoteur, coutMoteurClient, coutPreparationMoteur, creerScenarioGrille2026, deserialiser, executerCommandeJoueur, generationAnnoncee, motoristeDeUsine, placesMoteur, prochaineGeneration, serialiser, table, TABLES, teamPrincipal, usineDe, VERSION_FORMAT, type Ecurie, type Motoriste } from '../src/engine';
import { GENERATIONS_MOTEUR as G } from '../src/engine/balance/monoplaces';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const ec = (m: ReturnType<typeof sc.creerMonde>, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie;
const mots = (m: ReturnType<typeof sc.creerMonde>) => Object.values(table(m, TABLES.motoristes)) as unknown as Motoriste[];

describe('D-253 / D-254 — générations de moteurs', () => {
  it('usines et clientes ; prix du moteur payé par les clientes seulement', () => {
    const m = sc.creerMonde(1);
    expect(usineDe(m, 'mot_audi')?.id).toBe('eq_audi');
    expect(usineDe(m, 'mot_honda')).toBeUndefined();
    expect(motoristeDeUsine(m, 'eq_haas')).toBeUndefined();
    expect(coutMoteurClient(m, 'eq_mercedes')).toBe(0);
    expect(coutMoteurClient(m, 'eq_haas')).toBeGreaterThanOrEqual(G.prix.min);
    m.parametres = { ...(m.parametres ?? {}), 'moteur.reforme': 0 };
    expect(coutMoteurClient(m, 'eq_haas')).toBe(0);
  });

  it('calendrier : génération 2031 en rumeur dès le départ, annoncée en 2028 ; préparation, signature, limite des places', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    mo.avancer(m, 2);
    expect(prochaineGeneration(m)?.annee).toBe(G.premiere);
    expect(prochaineGeneration(m)?.statut).toBe('rumeur');
    expect(Object.values(m.evenements).some((e) => e.type === 'moteur.rumeur')).toBe(true);
    while (!generationAnnoncee(m)) mo.avancer(m, 4);
    const g = generationAnnoncee(m)!;
    expect(m.date.annee).toBe(G.premiere - G.annonceAvant);
    const tp = (id: string) => teamPrincipal(m, id)!.id;
    expect(executerCommandeJoueur(mo, m, { type: 'moteur.preparation', auteur: tp('eq_haas'), parametres: { ecurie: 'eq_haas', effort: 'maximal' } }).ok).toBe(false);
    expect(executerCommandeJoueur(mo, m, { type: 'moteur.preparation', auteur: tp('eq_audi'), parametres: { ecurie: 'eq_audi', effort: 'maximal', orientation: 'energie' } }).ok).toBe(true);
    expect(coutPreparationMoteur(m, 'eq_audi')).toBe(G.efforts.maximal.coutMEUR);
    expect(executerCommandeJoueur(mo, m, { type: 'moteur.fournisseur', auteur: tp('eq_haas'), parametres: { ecurie: 'eq_haas', motoriste: 'mot_audi' } }).ok).toBe(true);
    expect(ec(m, 'eq_haas').motoristeFutur?.motoriste).toBe('mot_audi');
    expect(placesMoteur(m, 'mot_audi', g)).toBe(G.maxEcuries - 2);
    // Entrée en vigueur : chaque cliente a un fournisseur, aucun motoriste n'en a plus que la limite.
    while (m.date.annee < g.annee || m.date.semaine < 3) mo.avancer(m, 4);
    expect(ec(m, 'eq_haas').motoriste).toBe('mot_audi');
    const parMot = new Map<string, number>();
    for (const e of Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]) if (e.statut === 'active') parMot.set(e.motoriste, (parMot.get(e.motoriste) ?? 0) + 1);
    for (const n of parMot.values()) expect(n).toBeLessThanOrEqual(G.maxEcuries);
    expect(Object.values(m.evenements).filter((e) => e.type === 'moteur.reforme')).toHaveLength(mots(m).length);
    // D-256 : le point fort du nouveau moteur Audy est celui choisi pendant la préparation ; profil de somme nulle, fixe.
    const audi = table(m, TABLES.motoristes)['mot_audi'] as unknown as Motoriste;
    expect(pointFort(profilMoteur(m, audi))).toBe('energie');
    expect(Object.values(audi.profil!).reduce((a, b) => a + b, 0)).toBeCloseTo(0, 2);
  }, 300000);

  it('profil de départ : un point fort par moteur, somme nulle ; sans la règle, profil neutre', () => {
    const m = sc.creerMonde(1);
    for (const x of mots(m)) expect(Object.values(profilMoteur(m, x)).reduce((a, b) => a + b, 0)).toBeCloseTo(0, 2);
    m.parametres = { ...(m.parametres ?? {}), 'moteur.reforme': 0 };
    expect(Object.values(profilMoteur(m, mots(m)[0]!)).every((v) => v === 0)).toBe(true);
  });

  it('format 52 : une sauvegarde au format 51 se charge', () => {
    const m = sc.creerMonde(1);
    const migre = deserialiser(serialiser(m).replace(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":51'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
  });
});
