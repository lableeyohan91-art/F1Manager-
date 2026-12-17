/**
 * D-334 ter — l'évolution ambitieuse protège-t-elle des dynasties ? Monde tout IA, une graine, N saisons, réglages de laboratoire.
 * Relevés par saison : champion constructeurs et pilotes, écarts de points 1er–2e, ordre des constructeurs, indices de voiture en fin de
 * saison, nombre d'écuries victorieuses (cible D-081 : 4 à 6), règlement neuf ou non (année de début du règlement en vigueur), part des projets ambitieux lancés.
 * D-332 : aussi le nombre de projets de recherche, le budget de développement non dépensé (semaine 51) et la trésorerie moyenne.
 * Usage : npx tsx tools/banc-dynasties.mts <graine> <saisons> [réglages clé=valeur,…] → JSON sur la sortie standard.
 * Exemples de réglages : `pari.verdict=0` (ambitieuse d'avant D-334), `projets.parPole=2` (D-332).
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { reglementEnVigueur } = await import(`${racine}/src/engine/systems/technique/acces.ts`);
const { enveloppeRestante } = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [G, S] = [Number(process.argv[2]), Number(process.argv[3] ?? 10)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[4] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const m = sc.creerMonde(G), mo = sc.creerMoteur();
m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
const saisons: any[] = [];
const vus = new Set<string>();
for (let s = 0; s < S; s++) {
  let projets = 0, ambitieux = 0, recherche = 0, neuf = false, nonDepense = 0;
  const ids = Object.keys(m.tables['ecuries']);
  for (let w = 0; w < 52; w++) {
    mo.avancer(m, 1);
    const r = reglementEnVigueur(m);
    if (r && r.debut === m.date.annee) neuf = true;
    for (const [id, p] of Object.entries(m.tables['projetsConception'] ?? {}) as [string, any][]) {
      if (vus.has(id)) continue;
      vus.add(id); projets++; if (p.ambitieux) ambitieux++; if (p.recherche !== undefined) recherche++;
    }
    // D-332 : budget de développement non dépensé à la veille de la fin de saison (moyenne des écuries, M€).
    if (w === 50) nonDepense = ids.reduce((a: number, id: string) => a + enveloppeRestante(m, id), 0) / ids.length;
  }
  const finances = Object.values(m.tables['finances']) as any[];
  const tresorerie = finances.reduce((a, f) => a + f.tresorerieMEUR, 0) / finances.length;
  const ss = (Object.values(m.tables['saisons']) as any[]).filter((x) => x.termine).sort((a, b) => b.annee - a.annee)[0];
  if (!ss) continue;
  saisons.push({
    annee: ss.annee, reglementNeuf: neuf,
    champion: ss.constructeurs[0].ecurie, piloteChampion: ss.pilotes[0].pilote, ecuriePiloteChampion: ss.pilotes[0].ecurie,
    ecartConstructeurs: ss.constructeurs[0].points - ss.constructeurs[1].points, ecartPilotes: ss.pilotes[0].points - ss.pilotes[1].points,
    ecuriesVictorieuses: ss.constructeurs.filter((c: any) => c.victoires > 0).length, victoiresChampion: ss.constructeurs[0].victoires,
    ordre: ss.constructeurs.map((c: any) => c.ecurie), indiceFin: ss.indiceFin, projets, ambitieux, recherche, nonDepense, tresorerie,
  });
}
console.log(JSON.stringify({ graine: G, reglages: PARAMS, saisons }));
