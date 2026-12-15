/**
 * D-209 — qualifications avec chronomètre (fiche docs/systemes/fiche-qualifications-jouables.md).
 */
import { describe, expect, it } from 'vitest';
import { apercuGrandPrix, apercuQualifications, creerScenarioGrille2026, table, TABLES, teamPrincipal, type GrandPrix, type Personne } from '../src/engine';
import { QUALIF_CHRONO } from '../src/engine/balance/course';
import { debutSeanceS, qualifierChrono } from '../src/engine/systems/saison/qualif-chrono';
import { Flux, etatInitialFlux } from '../src/engine/core/hasard';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const prochainGp = (m: ReturnType<typeof sc.creerMonde>) => (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0]!;
const titulaires = (m: ReturnType<typeof sc.creerMonde>, ec: string) => (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === ec && p.poste === 'pilote_titulaire').map((p) => p.id).sort();
const tir = (g: string) => (cle: string) => new Flux(etatInitialFlux(0, `${g}|${cle}`));
const sec = new Array(200).fill(0);
const pilotes = Array.from({ length: 20 }, (_, i) => ({ id: `p${String(i).padStart(2, '0')}`, ecurie: `e${Math.floor(i / 2)}`, rythme: 2 - i * 0.1, regularite: 14 }));

describe('D-209 — qualifications avec chronomètre', () => {
  it('la grille regardée à la fin des qualifications est celle de la course (même calcul, mêmes tirages)', () => {
    const m = sc.creerMonde(5), mo = sc.creerMoteur();
    mo.avancer(m, 14);
    const gp = prochainGp(m);
    const q = apercuQualifications(m, gp.id, 1e9)!;
    expect(q.resultat.grille).toEqual(apercuGrandPrix(m, gp.id, 0)!.grille);
    expect(q.resultat.grille).toHaveLength(new Set(q.resultat.grille).size);
  });

  it('la hiérarchie est respectée sur le sec : le plus rapide part le plus souvent devant', () => {
    let devant = 0, polePlusRapide = 0;
    for (let g = 0; g < 40; g++) {
      const r = qualifierChrono(pilotes, 90, sec, {}, [], 0, 0.12, tir(`h${g}`));
      if (r.grille.indexOf('p00') < r.grille.indexOf('p19')) devant++;
      if (r.grille[0] === 'p00') polePlusRapide++;
    }
    expect(devant).toBe(40);
    expect(polePlusRapide).toBeGreaterThan(10);
  });

  it('D-333 : plan vide = le pilote reste au garage ; seul un ordre « envoyer » le fait sortir', () => {
    const vide = { p05: [[], null, null] };
    const r = qualifierChrono(pilotes, 90, sec, vide, [], 0, 0.12, tir('v'));
    expect(r.seances[0]!.sorties.filter((x) => x.pilote === 'p05')).toHaveLength(0);
    const e = qualifierChrono(pilotes, 90, sec, vide, [{ seance: 1, tempsS: 300, pilote: 'p05', action: 'envoyer' }], 0, 0.12, tir('v'));
    expect(e.seances[0]!.sorties.filter((x) => x.pilote === 'p05')).toHaveLength(1);
  });

  it('rappeler au garage annule le tour lancé en cours ; envoyer ajoute une sortie', () => {
    const plan = { p05: [[{ departS: 400, tours: 1 as const }], null, null] };
    const base = qualifierChrono(pilotes, 90, sec, plan, [], 0, 0.12, tir('o'));
    const s0 = base.seances[0]!.sorties.filter((x) => x.pilote === 'p05');
    expect(s0).toHaveLength(1);
    const lance = s0[0]!.tours[0]!;
    const rappel = qualifierChrono(pilotes, 90, sec, plan, [{ seance: 1, tempsS: Math.round((lance.debutS + lance.finS) / 2), pilote: 'p05', action: 'rappeler' }], 0, 0.12, tir('o'));
    expect(rappel.seances[0]!.sorties.filter((x) => x.pilote === 'p05')[0]!.tours).toHaveLength(0);
    const envoi = qualifierChrono(pilotes, 90, sec, plan, [{ seance: 1, tempsS: 900, pilote: 'p05', action: 'envoyer' }], 0, 0.12, tir('o'));
    expect(envoi.seances[0]!.sorties.filter((x) => x.pilote === 'p05')).toHaveLength(2);
  });

  it('la piste s’améliore : sans trafic, un tour lancé en fin de séance est en moyenne plus rapide', () => {
    let tot = 0;
    for (let g = 0; g < 30; g++) {
      const seul = pilotes.slice(0, 1).map((p) => ({ ...p, id: 'p10' }));
      const tot0 = qualifierChrono(seul, 90, sec, { p10: [[{ departS: 60, tours: 1 }], null, null] }, [], 0, 0.12, tir(`e${g}`)).seances[0]!.sorties.find((x) => x.pilote === 'p10')!.tours[0]!.tempsPct!;
      const tot1 = qualifierChrono(seul, 90, sec, { p10: [[{ departS: QUALIF_CHRONO.dureesMin[0] * 60 - 400, tours: 1 }], null, null] }, [], 0, 0.12, tir(`e${g}`)).seances[0]!.sorties.find((x) => x.pilote === 'p10')!.tours[0]!.tempsPct!;
      tot += tot0 - tot1;
    }
    expect(tot / 30).toBeGreaterThan(0);
  });

  it('drapeau rouge : aucun tour lancé ne compte s’il était en cours au moment du drapeau', () => {
    let vus = 0;
    for (let g = 0; g < 60 && vus < 3; g++) {
      const r = qualifierChrono(pilotes, 90, sec, {}, [], 30, 0.12, tir(`r${g}`)); // risque très élevé : drapeaux rouges fréquents
      for (const s of r.seances) if (s.rougeS !== null) {
        vus++;
        for (const x of s.sorties) for (const t of x.tours) expect(t.debutS < s.rougeS && t.finS > s.rougeS).toBe(false);
      }
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('commande commune : plan refusé s’il est invalide, accepté sinon ; vu à l’instant donné', () => {
    const m = sc.creerMonde(3), mo = sc.creerMoteur();
    mo.avancer(m, 2);
    const gp = prochainGp(m), tp = teamPrincipal(m, 'eq_alpine')!, id = titulaires(m, 'eq_alpine')[0]!;
    const plan = (sorties: unknown) => mo.commandes.executer(m, { type: 'qualif.plan', auteur: tp.id, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie: 'eq_alpine', pilote: id, seance: 1, sorties } });
    expect(plan([{ departS: 99999, tours: 1 }]).ok).toBe(false);
    expect(plan([{ departS: 100, tours: 3 }]).ok).toBe(false);
    expect(plan([{ departS: 100, tours: 2 }]).ok).toBe(true);
    const q = apercuQualifications(m, gp.id, debutSeanceS(0) + 100 + 1)!;
    expect(q.resultat.seances[0]!.sorties.some((x) => x.pilote === id && x.departS === 100)).toBe(true);
  });
});
