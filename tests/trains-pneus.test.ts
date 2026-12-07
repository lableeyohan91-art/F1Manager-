/**
 * D-213 — trains de pneus comptés, choix des pneus en qualifications, stratégies variées (fiche docs/systemes/fiche-trains-pneus-strategies.md).
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, apercuQualifications, creerScenarioGrille2026, strategiesProposees, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { TRAINS } from '../src/engine/balance/course';
import { strategiesPossibles, type Train } from '../src/engine/systems/saison/course-tours';
import { qualifierChrono } from '../src/engine/systems/saison/qualif-chrono';
import { apresEssais, choisirStrategie, dotation, objectifChampionnat } from '../src/engine/systems/saison/trains';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const flux = (g: string) => new Flux(etatInitialFlux(0, g));
const tir = (g: string) => (cle: string) => flux(`${g}|${cle}`);
const compter = (t: readonly Train[], c: string) => t.filter((x) => x.compose === c).length;
const pilotes = Array.from({ length: 20 }, (_, i) => ({ id: `p${String(i).padStart(2, '0')}`, ecurie: `e${Math.floor(i / 2)}`, rythme: 2 - i * 0.1, regularite: 14 }));
const sec = new Array(200).fill(0);

describe('D-213 — trains de pneus du week-end', () => {
  it('dotation : 13 trains secs, 4 intermédiaires, 3 pluie ; un dur de plus sur un circuit très dur pour les pneus', () => {
    const normal = dotation({ exigences: { degradationPneus: 3 } } as never);
    expect(compter(normal, 'tendre') + compter(normal, 'moyen') + compter(normal, 'dur')).toBe(13);
    expect(compter(normal, 'intermediaire')).toBe(4);
    expect(compter(normal, 'pluie')).toBe(3);
    const dur = dotation({ exigences: { degradationPneus: TRAINS.degradationForte } } as never);
    expect(compter(dur, 'dur')).toBe(compter(normal, 'dur') + 1);
    expect(compter(dur, 'tendre')).toBe(compter(normal, 'tendre') - 1);
  });

  it('les essais libres usent des trains, qui restent usés', () => {
    const t = apresEssais(dotation({ exigences: { degradationPneus: 3 } } as never), ['longsRelais', 'simulationQualif', 'reglages']);
    expect(t.filter((x) => x.compose === 'dur' && x.usure === TRAINS.essais.longsRelais!.usure)).toHaveLength(1);
    expect(t.filter((x) => x.compose === 'tendre' && x.usure > 0)).toHaveLength(1);
    expect(t.filter((x) => x.usure > 0)).toHaveLength(3);
  });

  it('les stratégies possibles n’utilisent que les trains disponibles', () => {
    const trains: Train[] = [{ compose: 'tendre', usure: 0 }, { compose: 'moyen', usure: 0 }, { compose: 'dur', usure: 0 }];
    const s = strategiesPossibles(57, 1, 25, trains);
    expect(s.length).toBeGreaterThan(0);
    for (const x of s) for (const c of ['tendre', 'moyen', 'dur']) expect(x.composes.filter((y) => y === c).length).toBeLessThanOrEqual(1);
    // Un train usé coûte plus cher qu'un neuf.
    const neuf = strategiesPossibles(57, 1, 25, [{ compose: 'moyen', usure: 0 }, { compose: 'dur', usure: 0 }])[0]!;
    const use = strategiesPossibles(57, 1, 25, [{ compose: 'moyen', usure: 10 }, { compose: 'dur', usure: 0 }])[0]!;
    expect(use.cout).toBeGreaterThan(neuf.cout);
  });

  it('choix de stratégie : déterministe, proche de la meilleure ; une écurie offensive s’arrête plus souvent', () => {
    const possibles = strategiesPossibles(57, 1.2, 22);
    // D-283 : circuit où l'on double facilement (la place perdue à l'arrêt y coûte peu), pour que plusieurs plans restent candidats.
    const ctx = { philosophie: 0, place: 5, facilite: 0.9, erreur: 1, tempsTourS: 90 };
    const a = choisirStrategie(possibles, ctx, flux('x')), b = choisirStrategie(possibles, ctx, flux('x'));
    expect(a).toEqual(b);
    expect(((a!.cout - possibles[0]!.cout) / 100) * 90).toBeLessThan(20);
    let arretsOff = 0, arretsPru = 0;
    for (let g = 0; g < 60; g++) {
      arretsOff += choisirStrategie(possibles, { ...ctx, philosophie: 1.5 }, flux(`o${g}`))!.relais.length;
      arretsPru += choisirStrategie(possibles, { ...ctx, philosophie: -1.5 }, flux(`o${g}`))!.relais.length;
    }
    expect(arretsOff).toBeGreaterThan(arretsPru);
  });

  it('D-283 : là où l’on double mal, le stratège s’arrête moins souvent (place perdue à chaque arrêt)', () => {
    const possibles = strategiesPossibles(57, 1.2, 22);
    let facile = 0, difficile = 0;
    for (let g = 0; g < 60; g++) {
      facile += choisirStrategie(possibles, { philosophie: 0, place: 5, facilite: 0.9, erreur: 1, tempsTourS: 90 }, flux(`d${g}`))!.relais.length;
      difficile += choisirStrategie(possibles, { philosophie: 0, place: 5, facilite: 0.07, erreur: 1, tempsTourS: 90 }, flux(`d${g}`))!.relais.length;
    }
    expect(difficile).toBeLessThan(facile);
  });

  it('objectif au championnat : place à prendre, à défendre, ou aucun', () => {
    const cl = [{ ecurie: 'a', points: 200 }, { ecurie: 'b', points: 190 }, { ecurie: 'c', points: 100 }, { ecurie: 'd', points: 95 }, { ecurie: 'e', points: 20 }];
    expect(objectifChampionnat(cl, 'b')).toBe('attaque');
    expect(objectifChampionnat(cl, 'a')).toBe('defense');
    expect(objectifChampionnat(cl, 'e')).toBe(null);
  });
});

describe('D-213 — trains en qualifications', () => {
  const trains = Object.fromEntries(pilotes.map((p) => [p.id, dotation({ exigences: { degradationPneus: 3 } } as never)]));

  it('chaque sortie use un train ; la grille et les sorties restent cohérentes', () => {
    const r = qualifierChrono(pilotes, 90, sec, {}, [], 0, 0.12, tir('q'), Infinity, trains);
    for (const p of pilotes) {
      const sorties = r.seances.flatMap((s) => s.sorties.filter((x) => x.pilote === p.id));
      const uses = r.trains[p.id]!.filter((t) => t.usure > 0).length;
      expect(uses).toBeGreaterThan(0);
      expect(uses).toBeLessThanOrEqual(sorties.length);
      expect(sorties.every((x) => x.compose === 'tendre')).toBe(true);
    }
    // Les trains d'avant les qualifications ne sont pas modifiés.
    expect(trains['p00']!.every((t) => t.usure === 0)).toBe(true);
  });

  it('un train déjà utilisé est plus lent qu’un neuf (même tour, mêmes tirages)', () => {
    const seul = [{ ...pilotes[0]!, id: 'p10' }];
    let ecart = 0;
    for (let g = 0; g < 20; g++) {
      const plan = (train: 'neuf' | 'use') => ({ p10: [[{ departS: 300, tours: 1 as const, compose: 'tendre' as const, train }], null, null] });
      const t = { p10: [{ compose: 'tendre' as const, usure: 8 }, { compose: 'tendre' as const, usure: 0 }] };
      const neuf = qualifierChrono(seul, 90, sec, plan('neuf'), [], 0, 0.12, tir(`u${g}`), Infinity, t).seances[0]!.sorties[0]!;
      const use = qualifierChrono(seul, 90, sec, plan('use'), [], 0, 0.12, tir(`u${g}`), Infinity, t).seances[0]!.sorties[0]!;
      expect(neuf.neuf).toBe(true);
      expect(use.neuf).toBe(false);
      ecart += use.tours[0]!.tempsPct! - neuf.tours[0]!.tempsPct!;
    }
    expect(ecart / 20).toBeGreaterThan(0);
  });

  it('commande commune : un composé inconnu est refusé, un choix valide est enregistré', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = prochainGp(m);
    const ec = 'eq_williams', tp = teamPrincipal(m, ec)!;
    const pil = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === ec && p.poste === 'pilote_titulaire')!;
    const base = { grandPrix: gp.id, ecurie: ec, pilote: pil.id, seance: 1, tempsS: 300, action: 'envoyer' };
    expect(mo.commandes.executer(m, { type: 'qualif.ordre', auteur: tp.id, source: 'exterieur', parametres: { ...base, compose: 'slick' } }).ok).toBe(false);
    expect(mo.commandes.executer(m, { type: 'qualif.ordre', auteur: tp.id, source: 'exterieur', parametres: { ...base, compose: 'moyen', train: 'use' } }).ok).toBe(true);
    const q = apercuQualifications(m, gp.id, 1e9)!;
    const s = q.resultat.seances[0]!.sorties.find((x) => x.pilote === pil.id && x.departS === 300)!;
    expect(s.compose).toBe('moyen');
  });
});

describe('D-213 — trains et stratégies en course', () => {
  it('la course part avec les trains restants, les arrêts les usent ; les propositions respectent les trains ; même résultat deux fois', () => {
    const m = sc.creerMonde(7), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = prochainGp(m);
    const a = apercuGrandPrix(m, gp.id, 9999)!;
    const b = apercuGrandPrix(m, gp.id, 9999)!;
    expect(a.etat.ordre).toEqual(b.etat.ordre);
    for (const p of a.partants) {
      expect(p.trains).toBeDefined();
      const v = a.etat.voitures[p.id]!;
      // Usure totale des trains de la voiture ≥ celle du départ (les trains démontés gardent leur usure).
      const avant = p.trains!.reduce((s, t) => s + t.usure, 0), apres = v.trains!.reduce((s, t) => s + t.usure, 0);
      expect(apres).toBeGreaterThanOrEqual(avant);
    }
    if (!a.pluie) {
      const id = a.partants[0]!.id;
      const cartes = strategiesProposees(a, id);
      expect(cartes.length).toBeGreaterThan(0);
      expect(Math.min(...cartes.map((c) => c.ecartS))).toBeCloseTo(0, 5);
    }
  });

  it('sur une saison, les pneus de départ varient (plusieurs stratégies par course)', () => {
    const m = sc.creerMonde(2), mo = sc.creerMoteur();
    // D-284 : le stratège évite désormais les premiers relais courts là où l'on double mal, ce qui resserre un peu les choix
    // (Albert Park, Shanghai : 2 stratégies bien réparties). On regarde donc 8 courses : jamais une seule stratégie, au moins 3 dans 5 d'entre elles.
    let courses = 0, variees = 0, uniques = 0;
    while (courses < 8) {
      mo.avancerUneSemaine(m);
      const gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).find((x) => x.saison === m.date.annee && x.semaine === m.date.semaine && !x.termine);
      if (!gp) continue;
      const a = apercuGrandPrix(m, gp.id, 0);
      if (!a || a.pluie) continue;
      courses++;
      const n = new Set(a.etat.ordre.map((id) => a.etat.voitures[id]!.composes.join('-'))).size;
      if (n >= 3) variees++;
      if (n < 2) uniques++;
    }
    expect(uniques).toBe(0);
    expect(variees).toBeGreaterThanOrEqual(5);
  });
});
