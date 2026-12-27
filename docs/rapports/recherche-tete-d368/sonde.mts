/**
 * D-368 : sonde de mesure avant / après (lecture seule, aucun réglage). Parties sans joueur.
 * Usage (depuis la racine de la copie mesurée) : npx tsx sonde.mts <racine> <graine> <saisons> <fichier de sortie>
 */
import { writeFileSync, renameSync } from 'node:fs';
const [racine, gS, sS, sortie] = process.argv.slice(2) as [string, string, string, string];
const G = Number(gS), S = Number(sS), t0 = Date.now();
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const m = sc.creerMonde(G), mo = sc.creerMoteur();
const T = (n: string) => Object.values(m.tables[n] ?? {}) as any[];

// Projets lancés (commandes acceptées), par écurie.
let lances: Record<string, { recherche: number; conception: number }> = {};
const exec = mo.commandes.executer.bind(mo.commandes);
mo.commandes.executer = (monde: any, c: any) => {
  const r = exec(monde, c);
  if (r.ok && c.type === 'conception.lancer') {
    const l = (lances[c.parametres.ecurie] ??= { recherche: 0, conception: 0 });
    l[c.parametres.recherche !== undefined ? 'recherche' : 'conception']++;
  }
  return r;
};

const vusEv = new Set<string>(); let evs: Record<string, Record<string, number>> = {};
const saisons: any[] = [];
for (let i = 0; i < S; i++) {
  const an = m.date.annee;
  while (m.date.annee === an) {
    mo.avancerUneSemaine(m);
    for (const id in m.evenements) if (!vusEv.has(id)) {
      vusEv.add(id);
      const ev = (m.evenements as any)[id];
      const eq = ev.acteurs?.map((a: any) => a.id).find((x: string) => x.startsWith('eq_')) ?? '-';
      const t = (evs[ev.type] ??= {}); t[eq] = (t[eq] ?? 0) + 1;
    }
  }
  const s = eng.saisonDe(m, an);
  if (!s?.termine) throw new Error(`saison ${an} inachevée`);
  const finances = T('finances').map((f) => {
    const h = f.historique[f.historique.length - 1] ?? {};
    return { e: f.ecurie, treso: f.tresorerieMEUR, dette: f.detteMEUR, crise: f.etatCrise, annee: h.annee,
      recettes: h.annee ? eng.totalRecettes(h) : 0, depenses: h.annee ? eng.totalDepenses(h) : 0,
      depassement: h.depassement ?? 0, amendes: h.amendes ?? 0, exceptionnels: h.apportsExceptionnels ?? 0 };
  });
  saisons.push({
    an, ind: eng.indicateursSaison(m, s),
    constructeurs: s.constructeurs.map((c: any) => ({ e: c.ecurie, pts: c.points, v: c.victoires })),
    champion: s.pilotes[0].pilote, championEcurie: s.pilotes[0].ecurie,
    gp: T('grandsprix').filter((g) => g.saison === an && g.termine).map((g) => { const r = g.resultats.find((x: any) => x.position === 1); return r ? [r.pilote, r.ecurie] : null; }),
    lances, evs, finances,
  });
  lances = {}; evs = {};
}
const { saisons: _, ...serie } = eng.indicateursSerie(m);
writeFileSync(`${sortie}.tmp`, JSON.stringify({ G, saisons, serie, duree: (Date.now() - t0) / 1000, fini: true }));
renameSync(`${sortie}.tmp`, sortie);
console.log(`g${G} fini en ${(Date.now() - t0) / 1000} s`);
