/**
 * D-272 (point 2, porteur 05/12 : « approfondi, ça doit être mieux seulement circonstanciellement ») — banc de l'évolution ambitieuse.
 * Une écurie étudiée (la meilleure, une du milieu, la dernière à l'indice de départ) joue TOUJOURS ambitieux ou JAMAIS ambitieux ;
 * les autres écuries gardent la politique de l'IA. Mêmes graines pour les deux modes. Le choix est imposé en retouchant chaque projet
 * neuf de l'écurie étudiée juste après son lancement (durée doublée ou divisée par deux, surcoût payé ou remboursé) : mêmes effets
 * que la commande, sans toucher au moteur.
 * Mesures par saison : rang constructeurs, gain d'indice de la saison, année dans l'ère (0 = année de réforme), paris tentés et réussis.
 * Usage : npx tsx tools/banc-ambitieuse.mts [graines=6] [saisons=6] [première graine=1]
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { depenser } = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const { PARI_EVOLUTION } = await import(`${racine}/src/engine/balance/monoplaces.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 6), G0 = Number(process.argv[4] ?? 1);
type Mode = 'jamais' | 'toujours';

function cibles(graine: number): string[] {
  const m = sc.creerMonde(graine);
  const eq = (Object.values(m.tables['ecuries']) as { id: string }[]).map((e) => ({ id: e.id, i: eng.indiceMoyen(m, e) })).sort((a, b) => b.i - a.i);
  return [eq[0]!.id, eq[Math.floor(eq.length / 2)]!.id, eq.at(-1)!.id];
}

function jouer(graine: number, ID: string, mode: Mode) {
  const m = sc.creerMonde(graine), mo = sc.creerMoteur();
  const e = m.tables['ecuries'][ID];
  const vus = new Set<string>(Object.keys(m.tables['projetsConception'] ?? {}));
  const vusEv = new Set<string>(Object.keys(m.evenements));
  const lignes: { annee: number; rang: number; gain: number; ere: number; paris: number; reussis: number }[] = [];
  let debut = eng.indiceMoyen(m, e), paris = 0, reussis = 0, anneeReforme = 2026;
  for (let w = 0; w < 52 * S + 1; w++) {
    mo.avancer(m, 1);
    for (const p of Object.values(m.tables['projetsConception'] ?? {}) as any[]) {
      if (vus.has(p.id)) continue;
      vus.add(p.id);
      if (p.ecurie !== ID || p.recherche !== undefined) continue;
      const k = PARI_EVOLUTION.facteurDuree;
      if (mode === 'toujours' && !p.ambitieux) {
        p.ambitieux = true; p.joursRestants *= k; p.joursTotal *= k; depenser(m, ID, p.coutMEUR * (k - 1)); p.coutMEUR *= k;
      } else if (mode === 'jamais' && p.ambitieux) {
        delete p.ambitieux; p.joursRestants /= k; p.joursTotal /= k; depenser(m, ID, -p.coutMEUR * (1 - 1 / k)); p.coutMEUR /= k;
      }
    }
    for (const id of Object.keys(m.evenements)) {
      if (vusEv.has(id)) continue; vusEv.add(id);
      const ev = m.evenements[id] as any;
      if (ev.type === 'conception.pari_resultat' && ev.acteurs.some((a: any) => a.id === ID)) { paris++; if (ev.contexte.reussi) reussis++; }
      if (ev.type === 'reglement.entree_en_vigueur' || ev.type === 'reglement.nouvelle_ere') anneeReforme = m.date.annee;
    }
    if (m.date.semaine === 1 && w > 0) {
      const sa = eng.saisonDe(m, m.date.annee - 1);
      if (sa) {
        const fin = eng.indiceMoyen(m, e);
        lignes.push({ annee: m.date.annee - 1, rang: sa.constructeurs.findIndex((c: { ecurie: string }) => c.ecurie === ID) + 1, gain: fin - debut, ere: 0, paris, reussis });
        debut = fin; paris = 0; reussis = 0;
      }
    }
  }
  return lignes;
}

const moy = (v: number[]) => v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
const f = (x: number, d = 2) => Number.isFinite(x) ? x.toFixed(d).replace('.', ',') : '—';
const res: { tier: string; mode: Mode; graine: number; l: ReturnType<typeof jouer> }[] = [];
const TIERS = ['tête', 'milieu', 'queue'];
for (let g = G0; g < G0 + N; g++) {
  const c = cibles(g);
  for (let t = 0; t < 3; t++) for (const mode of ['jamais', 'toujours'] as Mode[]) {
    res.push({ tier: TIERS[t]!, mode, graine: g, l: jouer(g, c[t]!, mode) });
    process.stderr.write(`g${g} ${TIERS[t]} ${mode}\n`);
  }
}
console.log(`# Banc de l'évolution ambitieuse — ${N} graines × ${S} saisons\n`);
console.log('Différence « toujours ambitieux » − « jamais ambitieux », même graine, même écurie. Rang : négatif = mieux classé.\n');
console.log('| Écurie | Année | Rang (jamais) | Rang (toujours) | Écart de rang | Gain d’indice (jamais) | Gain d’indice (toujours) | Paris réussis / tentés |');
console.log('|---|---|---|---|---|---|---|---|');
for (const tier of TIERS) {
  for (let s = 0; s < S; s++) {
    const J = res.filter((r) => r.tier === tier && r.mode === 'jamais').map((r) => r.l[s]).filter(Boolean) as any[];
    const T = res.filter((r) => r.tier === tier && r.mode === 'toujours').map((r) => r.l[s]).filter(Boolean) as any[];
    if (!J.length) continue;
    console.log(`| ${tier} | ${J[0].annee} | ${f(moy(J.map((x) => x.rang)), 1)} | ${f(moy(T.map((x) => x.rang)), 1)} | ${f(moy(T.map((x) => x.rang)) - moy(J.map((x) => x.rang)), 1)} | ${f(moy(J.map((x) => x.gain)))} | ${f(moy(T.map((x) => x.gain)))} | ${T.reduce((a, x) => a + x.reussis, 0)} / ${T.reduce((a, x) => a + x.paris, 0)} |`);
  }
}
console.log('\n## Données brutes (JSON)\n');
console.log('```json\n' + JSON.stringify(res) + '\n```');
