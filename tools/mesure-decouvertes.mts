/**
 * D-258 — mesure des découvertes et des changements d'architecture : événements, règlements, classement constructeurs chaque saison.
 * Usage : npx tsx tools/mesure-decouvertes.mts <graine de départ> <nombre de graines> <saisons> [réglages « nom=valeur,… »] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [g0, ng, S] = [Number(process.argv[2] ?? 1), Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 20)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[5] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const TYPES = ['recherche.decouverte', 'recherche.decouverte_reportee', 'conception.changement_architecture', 'conception.architecture_adoptee', 'reglement.annonce'];
const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const vus = new Set<string>();
  const evenements: unknown[] = [];
  const saisons: unknown[] = [];
  for (let s = 0; s < S; s++) {
    for (let w = 0; w < (s === 0 ? 1 : 52); w += 4) {
      mo.avancer(m, Math.min(4, (s === 0 ? 1 : 52) - w));
      for (const e of Object.values(m.evenements) as any[]) {
        if (vus.has(e.id) || !TYPES.includes(e.type)) continue;
        vus.add(e.id);
        evenements.push({ type: e.type, annee: e.date?.annee, acteurs: e.acteurs.map((a: any) => a.id), contexte: e.contexte });
      }
    }
    const annee = m.date.annee;
    const reg = (Object.values(m.tables['reglements']) as any[]).find((r) => r.statut === 'en_vigueur');
    const prec = (Object.values(m.tables['saisons']) as any[]).find((x) => x.annee === annee - 1);
    const archis = Object.fromEntries((Object.values(m.tables['ecuries']) as any[]).filter((e) => e.statut === 'active').map((e) => [e.id, reg ? e.architectures?.[reg.id] ?? null : null]));
    saisons.push({ annee, reglement: reg ? { id: reg.id, orientation: reg.orientation, debut: reg.debut } : null, classementPrecedent: prec ? prec.constructeurs.map((l: any) => l.ecurie) : null, architectures: archis });
  }
  sortie.push({ graine: g, saisons, evenements });
  console.error(`graine ${g} terminée`);
}
console.log(JSON.stringify(sortie));
