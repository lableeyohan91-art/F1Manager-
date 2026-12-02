/**
 * D-253 — mesure des moteurs : niveau des motoristes chaque saison, réformes, classement constructeurs, trésorerie des usines.
 * Usage : npx tsx tools/mesure-moteurs.mts <graine de départ> <nombre de graines> <saisons> [réglages « nom=valeur,… »] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [g0, ng, S] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 20)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[5] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const saisons: unknown[] = [];
  for (let s = 0; s < S; s++) {
    mo.avancer(m, s === 0 ? 1 : 52);
    const annee = m.date.annee;
    const mots = Object.fromEntries((Object.values(m.tables['motoristes']) as any[]).map((x) => [x.id, Math.round(x.niveau * 100) / 100]));
    const reg = (Object.values(m.tables['reglements']) as any[]).find((r) => r.statut === 'en_vigueur');
    const prec = (Object.values(m.tables['saisons']) as any[]).find((x) => x.annee === annee - 1);
    const fins = Object.fromEntries((Object.values(m.tables['finances']) as any[]).map((f) => [f.ecurie, Math.round(f.tresorerieMEUR)]));
    const dettes = Object.fromEntries((Object.values(m.tables['finances']) as any[]).map((f) => [f.ecurie, Math.round(f.detteMEUR ?? 0)]));
    const fournisseurs = Object.fromEntries((Object.values(m.tables['ecuries']) as any[]).filter((e) => e.statut === 'active').map((e) => [e.id, e.motoriste]));
    const evts = (Object.values(m.evenements) as any[]).filter((e) => e.type.startsWith('moteur.') && e.date?.annee >= annee - 1).map((e) => ({ type: e.type, annee: e.date?.annee, acteurs: e.acteurs.map((a: any) => a.id), contexte: e.contexte }));
    saisons.push({ annee, motoristes: mots, reglement: reg ? { id: reg.id, orientation: reg.orientation, debut: reg.debut, intensite: reg.intensites?.groupe_propulseur ?? 0 } : null,
      classementPrecedent: prec ? prec.constructeurs.map((l: any) => l.ecurie) : null, tresorerie: fins, dettes, fournisseurs, evenements: evts });
  }
  sortie.push({ graine: g, saisons, ecuries: Object.fromEntries((Object.values(m.tables['ecuries']) as any[]).map((e) => [e.id, e.motoriste])) });
  console.error(`graine ${g} terminée`);
}
console.log(JSON.stringify(sortie));
