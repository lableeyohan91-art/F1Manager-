/**
 * D-335, point ouvert « trop d'égalité » — d'où viennent les victoires ? Monde tout IA, une graine, N saisons, réglages de laboratoire.
 * Relevés par Grand Prix : rang de la voiture gagnante sur le circuit (1 = meilleure voiture), son retard sur la meilleure (% du tour),
 * place de départ du vainqueur, pluie, nombre de neutralisations, écart de la dernière voiture (% du tour), abandons des voitures classées
 * 1re et 2e. Relevés par saison : écuries victorieuses, indices de fin de saison, règlement neuf.
 * Usage : npx tsx tools/etude-egalite.mts <graine> <saisons> [réglages clé=valeur,…] → JSON sur la sortie standard.
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { reglementEnVigueur } = await import(`${racine}/src/engine/systems/technique/acces.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [G, S] = [Number(process.argv[2]), Number(process.argv[3] ?? 10)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[4] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const m = sc.creerMonde(G), mo = sc.creerMoteur();
m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
const saisons: any[] = [];
const gpVus = new Set<string>();
for (let s = 0; s < S; s++) {
  let neuf = false;
  const gps: any[] = [];
  for (let w = 0; w < 52; w++) {
    mo.avancer(m, 1);
    const r = reglementEnVigueur(m);
    if (r && r.debut === m.date.annee) neuf = true;
    for (const [id, g] of Object.entries(m.tables['grandsprix'] ?? {}) as [string, any][]) {
      if (gpVus.has(id) || !g.termine) continue;
      gpVus.add(id);
      const res = g.resultats as any[];
      const v = res.find((x) => x.position === 1);
      if (!v) continue;
      const meilleures = res.filter((x) => x.rangVoiture <= 2);
      gps.push({
        manche: g.manche, circuit: g.circuit, pluie: !!g.pluie, changements: (g.changementsMeteo ?? []).length, neutralisations: (g.neutralisations ?? []).length,
        ecurie: v.ecurie, rang: v.rangVoiture, retard: v.retardVoiturePct, grille: v.explication?.grille ?? null,
        ecartDerniere: Math.max(...res.map((x) => x.retardVoiturePct ?? 0)),
        abandonsTop2: meilleures.filter((x) => x.position === null).length,
      });
    }
  }
  const ss = (Object.values(m.tables['saisons']) as any[]).filter((x) => x.termine).sort((a, b) => b.annee - a.annee)[0];
  if (!ss) continue;
  saisons.push({
    annee: ss.annee, reglementNeuf: neuf, champion: ss.constructeurs[0].ecurie,
    ecuriesVictorieuses: ss.constructeurs.filter((c: any) => c.victoires > 0).length, victoiresChampion: ss.constructeurs[0].victoires,
    ordre: ss.constructeurs.map((c: any) => c.ecurie), indiceFin: ss.indiceFin, gps,
  });
}
console.log(JSON.stringify({ graine: G, reglages: PARAMS, saisons }));
