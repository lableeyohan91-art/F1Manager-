/**
 * Outil de mesure (D-266) : nombre d'alertes de duel (retour en ×1) par course pour l'écurie du joueur, avec la règle actuelle et avec
 * des délais minimaux entre deux alertes (même paire de voitures, même pilote). Usage : npx tsx tools/compter-duels.mts <écurie> <graine> <nbGP>
 */
import { apercuGrandPrix, creerScenarioGrille2026, enDuelDe, table, TABLES, type GrandPrix, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';

const [ecurie = 'eq_audi', graine = '3', nb = '4'] = process.argv.slice(2);
const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const m = sc.creerMonde(Number(graine)), mo = sc.creerMoteur();
const regles = [{ nom: 'actuelle', paire: 0, pilote: 0 }, { nom: 'paire 10 t', paire: 10, pilote: 0 }, { nom: 'paire 10 t + pilote 5 t', paire: 10, pilote: 5 }, { nom: 'paire 15 t + pilote 8 t', paire: 15, pilote: 8 }, { nom: 'paire 10 t + pilote 5 t + écart qui se resserre', paire: 10, pilote: 5, serre: true }];
const totaux = regles.map(() => 0); let courses = 0;
for (let k = 0; k < Number(nb); k++) {
  let gp: GrandPrix | undefined;
  for (let s = 0; s < 60 && !gp; s++) {
    gp = (Object.values(table(m, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine).sort((a, b) => a.manche - b.manche)[0];
    const a0 = gp && apercuGrandPrix(m, gp.id, 0);
    if (!a0) { gp = undefined; mo.avancer(m, 1); }
  }
  if (!gp) break;
  const nos = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === ecurie && p.poste === 'pilote_titulaire').map((p) => p.id);
  const ouvertures: { t: number; paire: string; pilote: string; serre: boolean }[] = [];
  const hist: Record<string, number>[] = [];
  let avant = apercuGrandPrix(m, gp.id, 0)!;
  // L'écart se resserre : l'attaquant a repris du temps au défenseur sur les 2 derniers tours.
  const serre = (att: string, def: string, x: typeof avant, t: number) => { const h = hist[t - 2]; if (!x.etat.voitures[att] || !x.etat.voitures[def]) return false; if (!h) return true; return (x.etat.voitures[att]!.temps - x.etat.voitures[def]!.temps) < (h[att]! - h[def]!) - 0.05; };
  for (let t = 1; t <= avant.tours; t++) {
    const apres = apercuGrandPrix(m, gp.id, t)!;
    hist[t] = Object.fromEntries(Object.entries(apres.etat.voitures).map(([i, v]) => [i, v.temps]));
    for (const id of nos) {
      const a = avant.etat.voitures[id], b = apres.etat.voitures[id];
      if (!a || !b || !b.enCourse) continue;
      const pb = apres.etat.ordre.indexOf(id) + 1;
      if (enDuelDe(b) && !enDuelDe(a)) ouvertures.push({ t, paire: `${id}>${apres.etat.ordre[pb - 2]}`, pilote: id, serre: serre(id, apres.etat.ordre[pb - 2]!, apres, t) });
      const pours = apres.etat.ordre[pb];
      if (pours && !nos.includes(pours) && enDuelDe(apres.etat.voitures[pours]!) && !enDuelDe(avant.etat.voitures[pours] ?? apres.etat.voitures[pours]!)) ouvertures.push({ t, paire: `${pours}>${id}`, pilote: id, serre: serre(pours, id, apres, t) });
    }
    avant = apres;
  }
  regles.forEach((r, i) => {
    const derPaire = new Map<string, number>(), derPilote = new Map<string, number>();
    for (const o of ouvertures) {
      if ((r as { serre?: boolean }).serre && !o.serre) continue;
      if (r.paire && (o.t - (derPaire.get(o.paire) ?? -99)) < r.paire) continue;
      if (r.pilote && (o.t - (derPilote.get(o.pilote) ?? -99)) < r.pilote) continue;
      derPaire.set(o.paire, o.t); derPilote.set(o.pilote, o.t); totaux[i]! += 1;
    }
  });
  courses++;
  gp.termine = true as never; mo.avancer(m, 1);
}
console.log(JSON.stringify({ ecurie, graine, courses, parCourse: Object.fromEntries(regles.map((r, i) => [r.nom, +(totaux[i]! / Math.max(1, courses)).toFixed(1)])) }));
