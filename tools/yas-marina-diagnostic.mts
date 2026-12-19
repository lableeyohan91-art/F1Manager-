/**
 * Diagnostic D-284/D-285 (19/12/2026) : pourquoi le stratège perd-il des places à Yas Marinna ?
 * Pour chaque graine, la dernière manche est déplacée à Yas Marinna (comme `yas-marina-strategies.mts`). Pour chacun des deux pilotes de
 * l'écurie étudiée, on calcule ce que le stratège PRÉVOIT pour quatre plans (son choix, le meilleur 1 arrêt et le meilleur 2 arrêts selon
 * son propre calcul, le 1 arrêt « moyen puis dur » fixe), puis on rejoue la course avec chacun imposé (même graine) et on compare la
 * prévision à ce qui s'est passé : écart de temps prévu et écart de temps réel entre chaque plan et le meilleur 1 arrêt du stratège.
 * Le reste de la grille garde la stratégie de ses stratèges. Rien n'est changé au jeu. Usage :
 *   npx tsx tools/yas-marina-diagnostic.mts [graines=40] [écurie=eq_mclaren] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const ct = await import(`${racine}/src/engine/systems/saison/course-tours.ts`);
const tr = await import(`${racine}/src/engine/systems/saison/trains.ts`);
const { ARRETS } = await import(`${racine}/src/engine/balance/course.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ng = Number(process.argv[2] ?? 40), ecurie = process.argv[3] ?? 'eq_mclaren';
type Plan = { composes: string[]; relais: number[] };
const lignes: unknown[] = [];
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  const gps = (Object.values(m.tables['grandsprix']) as any[]).sort((a, b) => a.manche - b.manche);
  const der = gps[gps.length - 1]; der.circuit = process.env.CIRCUIT ?? 'cir_yasmarina';
  let a0: any = null;
  for (let s = 0; s < 80 && !a0; s++) { if (der.termine) break; a0 = eng.apercuGrandPrix(m, der.id, 0); if (!a0) mo.avancer(m, 1); }
  if (!a0) { process.stderr.write(`graine ${g} : course introuvable\n`); continue; }
  if (a0.pluie) { process.stderr.write(`graine ${g} : départ sous la pluie, écartée\n`); continue; }
  const tours = a0.tours as number, T = a0.tempsS as number, fac = a0.circuitPiste.facilite as number;
  const nos = (a0.partants as any[]).filter((p) => (a0.ecuries as Record<string, string>)[p.id] === ecurie);
  const tp = eng.teamPrincipal(m, ecurie)!.id;
  // Plans par pilote, et prévision du stratège (même calcul que le choix : temps pur + coût de la position en piste), en secondes.
  const plans: Record<string, Record<string, Plan | null>> = {}, prevu: Record<string, Record<string, number>> = {}, prevuReel: Record<string, Record<string, number>> = {};
  for (const p of nos) {
    const perte = (((a0.etat.perteVoieS ?? ARRETS.perteVoieS) + ct.arretEquipe(p.equipe).immobilisationS) / T) * 100;
    const cout = (s: Plan, f: number) => (ct.coutStrategie(s, f, perte, p.trains, T) / 100) * T + tr.coutPisteS(s, fac);
    const poss = ct.strategiesPossibles(tours, p.fEstime ?? p.fReel, perte, p.trains, T) as (Plan & { cout: number })[];
    const best = (n: number) => poss.filter((x) => x.relais.length === n).sort((a, b) => cout(a, p.fEstime) - cout(b, p.fEstime))[0]!;
    const l1 = Math.round(0.45 * tours);
    plans[p.id] = { stratege: null, meilleur1: best(2), meilleur2: best(3), moyenDur45: { composes: ['moyen', 'dur'], relais: [l1, tours - l1] } };
    const choix: Plan = { composes: [...p.strategie.composes], relais: [...p.strategie.relais] };
    prevu[p.id] = {}; prevuReel[p.id] = {};
    for (const [k, pl] of Object.entries(plans[p.id]!)) { const x = pl ?? choix; prevu[p.id]![k] = cout(x, p.fEstime ?? p.fReel); prevuReel[p.id]![k] = cout(x, p.fReel); }
    (plans[p.id] as any).choixDuStratege = choix;
  }
  const reel: Record<string, Record<string, any>> = {};
  let cas = '';
  for (const k of ['stratege', 'meilleur1', 'meilleur2', 'moyenDur45']) {
    for (const p of nos) {
      const pl = plans[p.id]![k] as Plan | null;
      const r = mo.commandes.executer(m, { type: 'course.strategie', auteur: tp, source: 'exterieur', parametres: { grandPrix: der.id, ecurie, pilote: p.id, composes: pl ? pl.composes : null, ...(pl ? { relais: pl.relais } : {}) } });
      if (!r.ok) throw new Error(`${k} : ${JSON.stringify(r)}`);
    }
    const fin = eng.apercuGrandPrix(m, der.id, tours)!;
    const ordre = (fin.etat.ordre as string[]).filter((id) => fin.etat.voitures[id].enCourse);
    cas = (fin.etat.changementsMeteo ?? []).length ? 'pluie' : (fin.etat.neutralisations ?? []).length ? 'neutralisation' : 'calme';
    for (const p of nos) {
      const v = fin.etat.voitures[p.id];
      (reel[p.id] ??= {})[k] = { place: ordre.includes(p.id) ? ordre.indexOf(p.id) + 1 : ordre.length + 1, enCourse: v.enCourse, temps: v.temps, arrets: (v.composes?.length ?? 1) - 1,
        composes: v.composes, plan: v.plan, depassements: v.depassements, positionsGagnees: v.positionsGagnees, erreurs: v.erreurs, erreursArret: v.erreursArret, grille: (a0.grille as string[] | undefined)?.indexOf(p.id) };
    }
  }
  for (const p of nos) lignes.push({ graine: g, pilote: p.id, cas, tours, tempsS: T, facilite: fac, fEstime: p.fEstime, fReel: p.fReel, choix: (plans[p.id] as any).choixDuStratege, raison: p.raisonStrategie ?? null,
    plans: plans[p.id], prevu: prevu[p.id], prevuReel: prevuReel[p.id], reel: reel[p.id] });
  process.stderr.write(`graine ${g} faite (${cas})\n`);
}
console.log(JSON.stringify(lignes));
