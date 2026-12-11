/**
 * D-314 : plan du président (paliers à 3, 6 et 9 saisons), prime si un palier est atteint en progressant, nouveau plan ensuite,
 * migration du format 60, et objectif du nouveau propriétaire borné au nombre d'écuries (audit v1.74, 3b).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, ecuriesActives, executerCommandeJoueur, financesDe, paliersPlan, planPresident, serialiser, table, TABLES, teamPrincipal, VERSION_FORMAT, type Monde } from '../src/engine';
import { assurerPlanPresident, jugerPlanPresident } from '../src/engine/systems/economie/president';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const EQ = 'eq_audi';

function partie() {
  const m = sc.creerMonde(3), moteur = sc.creerMoteur();
  const d = sc.departs!.find((x) => x.ecurie === EQ)!;
  const r = executerCommandeJoueur(moteur, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: EQ, prenom: 'Camille', nom: 'Essai', pilotePart: d.pilotePart, listeCourte: d.listeCourte } });
  expect(r.ok).toBe(true);
  return { m, moteur };
}

/** Classe l'écurie `EQ` à la place `rang` du classement constructeurs de la saison en cours, puis passe à l'année suivante. */
function finirSaison(m: Monde, rang: number) {
  const autres = ecuriesActives(m).map((e) => e.id).filter((id) => id !== EQ);
  const ordre = [...autres.slice(0, rang - 1), EQ, ...autres.slice(rang - 1)];
  const id = `ssn_${m.date.annee}`;
  table(m, TABLES.saisons)[id] = { id, annee: m.date.annee, constructeurs: ordre.map((ecurie) => ({ ecurie, points: 0 })) } as never;
  m.date = { ...m.date, annee: m.date.annee + 1, semaine: 1 };
}

describe('D-314 : plan du président', () => {
  it('paliers proportionnels au rang attendu, bornés à la grille', () => {
    expect(paliersPlan(10, 11)).toEqual([8, 4, 3]);
    expect(paliersPlan(11, 11)).toEqual([9, 4, 3]);
    expect(paliersPlan(1, 11)).toEqual([1, 1, 1]);
    expect(paliersPlan(7, 11)).toEqual([6, 3, 2]);
  });

  it('le joueur reçoit son plan dès la prise de fonction (Audy : 8e en 2029, 4e en 2032, 3e en 2035), l’IA à la première semaine', () => {
    const { m, moteur } = partie();
    const plan = planPresident(m, EQ)!;
    expect(plan.personne).toBe(m.joueur!.personne);
    expect(plan.paliers.map((x) => [x.annee, x.place])).toEqual([[2029, 8], [2032, 4], [2035, 3]]);
    moteur.avancerUneSemaine(m);
    for (const e of ecuriesActives(m)) expect(planPresident(m, e.id)?.personne).toBe(teamPrincipal(m, e.id)!.id);
    expect(planPresident(m, EQ)).toBe(plan); // inchangé
  });

  it('palier atteint en progressant : apport majoré (et multiplié avec l’objectif annuel) ; manqué : rien', () => {
    const { m } = partie();
    const fi = financesDe(m, EQ)!;
    const plan = fi.planPresident!;
    plan.paliers[0]!.annee = m.date.annee;
    finirSaison(m, 7);
    fi.bonusApport = { annee: m.date.annee, facteur: 1.15 };
    jugerPlanPresident(m, table(m, TABLES.ecuries)[EQ] as never, fi);
    expect(plan.paliers[0]).toMatchObject({ resultat: 'atteint', rang: 7, prime: true });
    expect(fi.bonusApport.facteur).toBeCloseTo(1.15 * 1.15, 6);
    // Palier manqué.
    plan.paliers[1]!.annee = m.date.annee;
    finirSaison(m, 9);
    delete fi.bonusApport;
    jugerPlanPresident(m, table(m, TABLES.ecuries)[EQ] as never, fi);
    expect(plan.paliers[1]).toMatchObject({ resultat: 'manque', rang: 9, prime: false });
    expect(fi.bonusApport).toBeUndefined();
  });

  it('pas de prime pour une écurie attendue en tête (pas de progression demandée)', () => {
    const { m } = partie();
    const fi = financesDe(m, EQ)!;
    fi.planPresident = { personne: m.joueur!.personne, debut: m.date.annee, attendu: 3, paliers: [{ annee: m.date.annee, place: 3 }, { annee: m.date.annee + 3, place: 2 }, { annee: m.date.annee + 6, place: 1 }] };
    finirSaison(m, 2);
    jugerPlanPresident(m, table(m, TABLES.ecuries)[EQ] as never, fi);
    expect(fi.planPresident.paliers[0]).toMatchObject({ resultat: 'atteint', prime: false });
    expect(fi.bonusApport?.annee === m.date.annee).toBe(false);
  });

  it('nouveau plan après le troisième palier, et pour un nouveau team principal', () => {
    const { m } = partie();
    const e = table(m, TABLES.ecuries)[EQ] as never;
    const fi = financesDe(m, EQ)!;
    for (const p of fi.planPresident!.paliers) p.resultat = 'atteint';
    m.date = { ...m.date, annee: 2036, semaine: 1 };
    assurerPlanPresident(m, e);
    expect(fi.planPresident!.debut).toBe(2036);
    expect(fi.planPresident!.paliers.every((x) => !x.resultat)).toBe(true);
    // Un team principal arrivé en cours de saison commence à la saison suivante.
    fi.planPresident!.personne = 'autre';
    m.date = { ...m.date, semaine: 30 };
    assurerPlanPresident(m, e);
    expect(fi.planPresident!.personne).toBe(m.joueur!.personne);
    expect(fi.planPresident!.debut).toBe(2037);
    expect(fi.planPresident!.paliers[0]!.annee).toBe(2039);
  });

  it('sauvegarde au format 60 : chaque écurie reçoit son plan à la première semaine', () => {
    const { m, moteur } = partie();
    const f = JSON.parse(serialiser(m));
    for (const fi of Object.values(f.monde.tables.finances) as { planPresident?: unknown }[]) delete fi.planPresident;
    f.entete.versionFormat = 60; f.monde.versionFormat = 60;
    const v = deserialiser(JSON.stringify(f));
    expect(v.versionFormat).toBe(VERSION_FORMAT);
    expect(planPresident(v, EQ)).toBeUndefined();
    moteur.avancerUneSemaine(v);
    for (const e of ecuriesActives(v)) expect(planPresident(v, e.id)).toBeDefined();
  });
});
