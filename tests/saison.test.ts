import { describe, expect, it } from 'vitest';
import {
  copierMonde, creerScenarioGrille2026, deserialiser, empreinte, serialiser, verifierCoherence,
  type GrandPrix, type Palmares, type Saison,
} from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const S = 52;
const saisons = (m: ReturnType<typeof sc.creerMonde>) => Object.values(m.tables['saisons'] ?? {}) as unknown as Saison[];
const gps = (m: ReturnType<typeof sc.creerMonde>) => Object.values(m.tables['grandsprix'] ?? {}) as unknown as GrandPrix[];

describe('Phase 3 — saison abstraite', () => {
  it('une saison : 20 Grands Prix (phase 11b : vivier, D-145), 22 partants, points cohérents', () => {
    const m = sc.creerMonde(42);
    sc.creerMoteur().avancer(m, S);
    const [s] = saisons(m);
    expect(s!.termine).toBe(true);
    expect(s!.calendrier).toHaveLength(20);
    for (const gp of gps(m)) {
      expect(gp.termine).toBe(true);
      expect(gp.resultats).toHaveLength(22);
      const positions = gp.resultats.filter((r) => r.position !== null).map((r) => r.position);
      expect(positions).toEqual(positions.map((_, i) => i + 1));
    }
    const totalPilotes = s!.pilotes.reduce((a, l) => a + l.points, 0);
    const totalConstructeurs = s!.constructeurs.reduce((a, l) => a + l.points, 0);
    expect(totalPilotes).toBe(totalConstructeurs);
    // Au plus 101 points par course (25+18+…+1), moins s'il y a moins de 10 arrivants.
    expect(totalPilotes).toBeLessThanOrEqual(s!.calendrier.length * 101);
  });

  it('palmarès, titres et chronique à la fin de la saison', () => {
    const m = sc.creerMonde(42);
    sc.creerMoteur().avancer(m, S);
    const pal = m.tables['palmares']!['pal_2027'] as unknown as Palmares;
    expect(pal).toBeDefined();
    expect(pal.championPilote).toBe(saisons(m)[0]!.pilotes[0]!.pilote);
    expect(saisons(m)[0]!.chronique.length).toBeGreaterThan(0);
    expect(m.chronique.some((c) => c.type === 'titre.pilotes')).toBe(true);
  });

  it('déterministe sur 3 saisons, et sauvegarde/reprise transparente', () => {
    const a = sc.creerMonde(5);
    sc.creerMoteur().avancer(a, 3 * S);
    const b = sc.creerMonde(5);
    const mb = sc.creerMoteur();
    mb.avancer(b, 2 * S);
    const recharge = deserialiser(serialiser(b));
    mb.avancer(recharge, S);
    expect(empreinte(recharge)).toBe(empreinte(a));
  }, 90_000); // référence locale ≈ 4 à 7 s

  it('10 saisons : cohérent (hors âges, phase 6) et sauvegarde bornée', () => {
    const m = sc.creerMonde(3);
    sc.creerMoteur().avancer(m, 10 * S);
    expect(saisons(m).filter((s) => s.termine)).toHaveLength(10);
    expect(verifierCoherence(m, { ages: false })).toEqual([]);
    // Explications détaillées conservées seulement sur les 2 dernières saisons.
    const vieux = gps(m).filter((g) => g.saison <= 2034);
    expect(vieux.every((g) => g.resultats.every((r) => r.explication === undefined))).toBe(true);
    // Phase 6b : +≈ 0,2 Mo (juniors). Le plus lourd reste le détail des Grands Prix de F1 (≈ 1 Mo), optimisation à prévoir avant la version mobile.
    // Phase 6b-2 : relations et souvenirs nés des académies. Limite à 30 saisons inchangée (12 Mo, test humain).
    // Phase 8 : règlements, savoir, historique de recherche, faits suivis, équipes des stands (≈ 0,15 Mo) et relations des 11 chefs
    // d'équipe des stands : limite relevée de 4 à 4,5 Mo (mesuré : 4,17 Mo).
    // Phase 11 : articles (≈ 0,17 Mo, bornés à la saison en cours et la précédente, puis 20 importants par saison) et déclarations de presse :
    // limite relevée de 4,5 à 5 Mo (mesuré : 4,62 Mo ; 4,30 Mo avant la phase 11). Critère compressé à 50 saisons vérifié à part.
    // Chantier gameplay (D-203) : 5,002 Mo mesurés (personnes 0,95 ; Grands Prix 0,87 ; relations 0,87). Les données de course ajoutées
    // (neutralisations, météo, explications) restent petites : la variation vient du déroulé de la partie. Limite relevée à 5,25 Mo.
    // D-242 : projets de recherche de l'IA (≈ 20 par écurie et par saison, événements bornés comme les autres) : 5,252 Mo mesurés ; limite
    // relevée à 5,3 Mo.
    // Audit v1.26 (3-a) et D-245 : l'IA développe de nouveau toute la saison (deux fois plus de versions et d'événements de conception,
    // bornés par l'élagage), usure mécanique (état par voiture, pénalités publiques) : 5,358 Mo mesurés ; limite relevée à 5,4 Mo.
    // D-249 : deux recruteurs par écurie et leur réservoir (personnes, contrats, relations avec leurs collègues, bornées comme les autres) :
    // 5,67 Mo mesurés ; limite relevée à 5,8 Mo.
    // D-302 : 22 ingénieurs de piste et leur vivier (personnes, contrats, relations, souvenirs, bornés comme les autres) et la table des
    // binômes : 6,22 Mo mesurés ; limite relevée à 6,3 Mo (hausse signalée dans docs/rapports/2026-12-10-ingenieurs-piste-lot1.md).
    // D-304 (batterie pleine gratuite) : aucune donnée ajoutée, mais le déroulé de la partie change (relations surtout : +0,07 Mo) :
    // 6,36 Mo mesurés contre 6,22 Mo sur le même monde avant la correction ; limite relevée à 6,45 Mo (rapport campagne-p13/d304).
    // D-335 (retrait de l'évolution ambitieuse) : aucune donnée ajoutée, mais le déroulé change (vraisemblablement : projets normaux deux fois plus courts, donc plus
    // de versions et d'événements de conception, bornés par l'élagage) : 6,49 Mo mesurés ; limite relevée à 6,6 Mo.
    // D-331 (négociation en direct) : demandes de l'agent et signatures de personnel en plus (6,63 Mo mesurés) ; limite relevée à 6,8 Mo.
    expect(serialiser(m).length).toBeLessThan(6_800_000);
    // 04/12 : la simulation de 10 saisons prend désormais ≈ 80 s seule (course tour par tour, projections du muret) ; avec 90 s, le test
    // dépassait quand toute la suite tourne en parallèle. Limite relevée à 180 s (pas de ralentissement mesuré : +3 % avec le correctif
    // des projections).
  }, 180_000);

  it('tirages locaux : changer la météo d’une course ne change pas l’aléa des autres courses', () => {
    const a = sc.creerMonde(11);
    const ma = sc.creerMoteur();
    ma.avancer(a, 14); // avant le 2e Grand Prix
    const b = copierMonde(a);
    // Contrefactuel : on modifie un pilote du 2e GP (confiance) ; le résultat du 3e GP d'un autre pilote garde le même aléa.
    (b.tables['personnes']!['per_leclerq'] as unknown as { etat: { confiance: number } }).etat.confiance = 20;
    const mb = sc.creerMoteur();
    ma.avancer(a, 6);
    mb.avancer(b, 6);
    const r = (m: typeof a) => (m.tables['grandsprix']!['gp_2027_03'] as unknown as GrandPrix).resultats.find((x) => x.pilote === 'per_verstapen')!.explication!.alea;
    expect(r(a)).toBe(r(b));
  });
});
