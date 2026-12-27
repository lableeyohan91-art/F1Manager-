/**
 * D-368 : analyse des parties de sonde.mts. Usage (racine du dépôt) : npx tsx docs/rapports/recherche-tete-d368/analyse.mts
 * Écrit chiffres/tableaux.md. L'unité statistique est la partie (graine) ; « ± » = intervalle à 95 %.
 * Les indicateurs d'équilibrage reprennent tels quels le code de src/cli/equilibrage.ts (extrait à l'exécution).
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const D = new URL('.', import.meta.url).pathname;
const R = join(D, '../../..');
const V = ['avant', 'apres'] as const;
type Partie = any;
const lire = (v: string): Partie[] => readdirSync(join(D, 'brut', v)).filter((n) => /\.json(\.gz)?$/.test(n))
  .map((n) => { const b = readFileSync(join(D, 'brut', v, n)); return JSON.parse((n.endsWith('.gz') ? gunzipSync(b) : b).toString()); })
  .sort((a, b) => a.G - b.G);
const P = { avant: lire('avant'), apres: lire('apres') };
const graines = P.avant.map((p) => p.G).filter((g) => P.apres.some((q) => q.G === g));
for (const v of V) P[v] = P[v].filter((p) => graines.includes(p.G));
const N = graines.length, S = P.avant[0].saisons.length;

// Indicateurs du dépôt.
const src = readFileSync(join(R, 'src/cli/equilibrage.ts'), 'utf8');
const bloc = src.slice(src.indexOf('const finis ='), src.indexOf('type Reference ='));
const tmp = join(tmpdir(), `lignes-${process.pid}.mts`);
writeFileSync(tmp, `const nSaisons = ${S};\n${bloc}\nexport { lignes };\n`);
const { lignes } = await import(tmp);
const campagne = (l: Partie[]) => ({ saisons: l.flatMap((p) => p.saisons.map((s: any) => s.ind)), series: l.map((p) => p.serie) });

const moy = (v: number[]) => { const t = v.filter(Number.isFinite); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };
const ic = (v: number[]) => { const t = v.filter(Number.isFinite), m = moy(t); return 1.96 * Math.sqrt(t.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, t.length - 1) / t.length); };
const f = (x: number, d = 1) => x.toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: d });
const sg = (x: number, d = 1) => `${x > 0 ? '+' : ''}${f(x, d)}`;
const wilson = (k: number, n: number) => { const z = 1.96, p = k / n, c = (p + z * z / (2 * n)) / (1 + z * z / n), h = (z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n))) / (1 + z * z / n); return `${f(100 * Math.max(0, c - h), 0)}–${f(100 * Math.min(1, c + h), 0)} %`; };
const out: string[] = [];
const titre = (t: string, ...cols: string[]) => out.push('', `## ${t}`, '', `| ${cols.join(' | ')} |`, `|${cols.map(() => ' --- ').join('|')}|`);
const rang = (nom: string, fn: (p: Partie) => number, d = 2) => {
  const a = P.avant.map(fn), b = P.apres.map(fn), ec = a.map((x, i) => b[i]! - x);
  out.push(`| ${nom} | ${f(moy(a), d)} ± ${f(ic(a), d)} | ${f(moy(b), d)} ± ${f(ic(b), d)} | ${sg(moy(ec), d)} ± ${f(ic(ec), d)} | ${Math.abs(moy(ec)) > ic(ec) ? 'oui' : 'non'} |`);
};
const part = (nom: string, fn: (p: Partie) => boolean) => {
  const a = P.avant.map(fn), b = P.apres.map(fn), ec = a.map((x, i) => 100 * (Number(b[i]) - Number(x)));
  const ka = a.filter(Boolean).length, kb = b.filter(Boolean).length;
  const seulA = a.filter((x, i) => x && !b[i]).length, seulB = b.filter((x, i) => x && !a[i]).length;
  out.push(`| ${nom} | ${f(100 * ka / N, 0)} % (${ka}/${N} ; ${wilson(ka, N)}) | ${f(100 * kb / N, 0)} % (${kb}/${N} ; ${wilson(kb, N)}) | ${sg(moy(ec), 0)} ± ${f(ic(ec), 0)} pts (avant seul ${seulA}, après seul ${seulB}) | ${Math.abs(moy(ec)) > ic(ec) ? 'oui' : 'non'} |`);
};
const COLS = ['Indicateur', 'Avant', 'Après', 'Écart après − avant (mêmes graines)', 'Écart au-delà du hasard ?'];

const suite = (l: string[]) => { let max = 0, n = 0, prec = ''; for (const x of l) { n = x === prec ? n + 1 : 1; prec = x; max = Math.max(max, n); } return max; };
const sC = (p: Partie) => suite(p.saisons.map((s: any) => s.constructeurs[0].e));
const sP = (p: Partie) => suite(p.saisons.map((s: any) => s.champion));
titre('1. Dynasties', ...COLS);
rang('Plus longue série de titres constructeurs (moyenne)', sC);
rang('Plus longue série de titres pilotes (moyenne)', sP);
for (const k of [3, 4, 5, 6, 7]) part(`Parties avec une série constructeurs ≥ ${k}`, (p) => sC(p) >= k);
for (const k of [3, 4, 5, 6, 7]) part(`Parties avec une série pilotes ≥ ${k}`, (p) => sP(p) >= k);

const NOMS: Record<string, string> = { eq_mercedes: 'Mercédes', eq_ferrari: 'Ferrary', eq_mclaren: 'McLarren', eq_redbull: 'Red Bul', eq_aston: 'Aston Martyn', eq_williams: 'Wiliams', eq_racingbulls: 'Racing Buls', eq_alpine: 'Alpyne', eq_haas: 'Haass', eq_audi: 'Audy', eq_cadillac: 'Cadilac' };
const IDS = Object.keys(NOMS);
const GR: Record<string, string[]> = { grandes: IDS.slice(0, 4), moyennes: IDS.slice(4, 7), petites: IDS.slice(7) };
titre('Détail : séries de 5 titres constructeurs ou plus, par écurie', 'Écurie', 'Avant (parties)', 'Après (parties)');
const serieDe = (p: Partie, id: string) => suite(p.saisons.map((s: any, i: number) => (s.constructeurs[0].e === id ? id : `x${i}`))) * Number(p.saisons.some((s: any) => s.constructeurs[0].e === id));
for (const id of IDS) out.push(`| ${NOMS[id]} | ${P.avant.filter((p) => serieDe(p, id) >= 5).length} | ${P.apres.filter((p) => serieDe(p, id) >= 5).length} |`);
titre('Détail : plus longue série de chaque partie (nombre de parties)', 'Longueur', 'Constructeurs avant', 'Constructeurs après', 'Pilotes avant', 'Pilotes après');
for (let k = 1; k <= S; k++) out.push(`| ${k} | ${[sC, sP].flatMap((fn) => V.map((v) => P[v].filter((p) => fn(p) === k).length)).join(' | ')} |`);

const pos = (s: any, id: string) => s.constructeurs.findIndex((c: any) => c.e === id) + 1;
const moyGr = (p: Partie, ids: string[], a: number, b: number, fn: (s: any, id: string) => number) => moy(p.saisons.slice(a, b).flatMap((s: any) => ids.map((id) => fn(s, id))));
for (const [g, ids] of Object.entries(GR)) {
  titre(`2. Rang moyen des écuries ${g} par saison`, ...COLS);
  for (let i = 0; i < S; i++) rang(`${2027 + i}`, (p) => moyGr(p, ids, i, i + 1, pos));
  rang('10 saisons', (p) => moyGr(p, ids, 0, S, pos));
  rang('2034–2036', (p) => moyGr(p, ids, 7, S, pos));
}
titre('2 bis. Rang par écurie', 'Écurie', ...V.flatMap((v) => [2027, 2030, 2033, 2036].map((a) => `${v} ${a}`)), 'avant 10 s.', 'après 10 s.');
for (const id of IDS) out.push(`| ${NOMS[id]} | ${V.flatMap((v) => [0, 3, 6, 9].map((i) => f(moy(P[v].map((p) => pos(p.saisons[i], id)))))).join(' | ')} | ${V.map((v) => f(moy(P[v].map((p) => moyGr(p, [id], 0, S, pos))))).join(' | ')} |`);
titre('2 ter. Points et victoires', ...COLS);
for (const [g, ids] of Object.entries(GR)) for (const [lib, a, b] of [['2027–2029', 0, 3], ['2030–2033', 3, 7], ['2034–2036', 7, S]] as const) {
  rang(`Points par saison et par écurie, ${g}, ${lib}`, (p) => moyGr(p, ids, a, b, (s, id) => s.constructeurs[pos(s, id) - 1].pts), 0);
  rang(`Victoires par saison et par écurie, ${g}, ${lib}`, (p) => moyGr(p, ids, a, b, (s, id) => s.constructeurs[pos(s, id) - 1].v), 2);
}

titre('2 quater. « Grandes condamnées ? » (critères fixés avant lecture)', ...COLS);
rang('Grandes (sur 4) classées 7e ou pire en moyenne 2034–2036', (p) => GR.grandes!.filter((id) => moyGr(p, [id], 7, S, pos) >= 7).length);
rang('Grandes (sur 4) dans le top 4 en moyenne 2034–2036', (p) => GR.grandes!.filter((id) => moyGr(p, [id], 7, S, pos) <= 4).length);
part('Au moins une grande dans le top 3 en 2036', (p) => GR.grandes!.some((id) => pos(p.saisons[S - 1], id) <= 3));
part('Au moins un titre constructeurs d’une grande en 2032–2036', (p) => p.saisons.slice(5).some((s: any) => GR.grandes!.includes(s.constructeurs[0].e)));
rang('Titres constructeurs des grandes sur 10 saisons', (p) => p.saisons.filter((s: any) => GR.grandes!.includes(s.constructeurs[0].e)).length);
titre('2 quinquies. Part des titres constructeurs par saison', 'Saison', 'Grandes avant', 'Grandes après', 'Petites avant', 'Petites après');
for (let i = 0; i < S; i++) out.push(`| ${2027 + i} | ${[GR.grandes!, GR.petites!].flatMap((ids) => V.map((v) => `${f(100 * P[v].filter((p) => ids.includes(p.saisons[i].constructeurs[0].e)).length / N, 0)} %`)).join(' | ')} |`);
titre('2 sexies. Titres constructeurs par écurie (sur toutes les saisons)', 'Écurie', 'Avant', 'Après');
for (const id of IDS) out.push(`| ${NOMS[id]} | ${V.map((v) => P[v].flatMap((p) => p.saisons).filter((s: any) => s.constructeurs[0].e === id).length).join(' | ')} |`);

const spearman = (a: any, b: any) => 1 - (6 * IDS.reduce((t, id) => t + (pos(a, id) - pos(b, id)) ** 2, 0)) / (IDS.length * (IDS.length ** 2 - 1));
titre('3 et 4. Corrélation de rang, champions, victoires', ...COLS);
for (let i = 1; i < S; i++) rang(`Corrélation de rang 2027 ↔ ${2027 + i}`, (p) => spearman(p.saisons[0], p.saisons[i]));
rang('Champions constructeurs différents sur 10 saisons', (p) => new Set(p.saisons.map((s: any) => s.constructeurs[0].e)).size);
rang('Champions pilotes différents sur 10 saisons', (p) => new Set(p.saisons.map((s: any) => s.champion)).size);
rang('Écuries victorieuses en Grand Prix par an', (p) => moy(p.saisons.map((s: any) => new Set(s.gp.filter(Boolean).map((x: any) => x[1])).size)));
rang('Vainqueurs (pilotes) différents par an', (p) => moy(p.saisons.map((s: any) => new Set(s.gp.filter(Boolean).map((x: any) => x[0])).size)));
rang('Grands Prix gagnés par les grandes (%)', (p) => 100 * moy(p.saisons.flatMap((s: any) => s.gp.filter(Boolean).map((x: any) => Number(GR.grandes!.includes(x[1]))))), 1);
for (const [a, b] of [[2, 5], [4, 6]]) rang(`Saisons avec ${a} à ${b} écuries victorieuses (%)`, (p) => 100 * moy(p.saisons.map((s: any) => { const n = new Set(s.gp.filter(Boolean).map((x: any) => x[1])).size; return Number(n >= a! && n <= b!); })), 0);

const nb = (s: any, id: string, k: string) => s.lances[id]?.[k] ?? 0;
for (const [k, lib] of [['recherche', 'Projets de recherche'], ['conception', 'Projets de conception de pièces']] as const) {
  titre(`5. ${lib} lancés par écurie et par an`, ...COLS);
  for (const [g, ids] of Object.entries(GR)) {
    rang(`${g}, 10 saisons`, (p) => moyGr(p, ids, 0, S, (s, id) => nb(s, id, k)));
    for (let i = 0; i < S; i++) rang(`${g}, ${2027 + i}`, (p) => moyGr(p, ids, i, i + 1, (s, id) => nb(s, id, k)), 1);
  }
}

const fin = (s: any, id: string) => s.finances.find((x: any) => x.e === id);
titre('6. Finances (M€) et incidents, par écurie et par saison', ...COLS);
for (const [g, ids] of Object.entries(GR)) {
  const F = (lib: string, fn: (x: any) => number, d = 1) => rang(`${lib}, ${g}`, (p) => moyGr(p, ids, 0, S, (s, id) => fn(fin(s, id))), d);
  F('Trésorerie de fin de saison', (x) => x.treso); F('Dette', (x) => x.dette); F('Recettes', (x) => x.recettes); F('Dépenses', (x) => x.depenses);
  F('Apports exceptionnels', (x) => x.exceptionnels, 2); F('Amendes', (x) => x.amendes, 3); F('Dépassement du plafond', (x) => x.depassement, 3);
  F('Part des saisons en état de crise ou de tension (%)', (x) => 100 * Number(!!x.crise && x.crise !== 'saine' && x.crise !== 'aucune'));
  rang(`Trésorerie 2036, ${g}`, (p) => moyGr(p, ids, S - 1, S, (s, id) => fin(s, id).treso), 0);
}
const types = [...new Set(V.flatMap((v) => P[v].flatMap((p) => p.saisons.flatMap((s: any) => Object.keys(s.evs)))))].sort();
const interet = types.filter((t) => /crise|tension|licenci|rachat|retrait|coupe_budget|emprunt|echec|casse|rebut|incident|depart|abandon|decouverte|erreur_concept|reglement|reduction|scandale/.test(t));
titre('6 bis. Événements du monde, par partie (10 saisons)', ...COLS);
for (const t of interet) for (const [g, ids] of [['grandes', GR.grandes!], ['petites', GR.petites!], ['toutes', null]] as const)
  rang(`${t}, ${g}`, (p) => p.saisons.reduce((a: number, s: any) => a + Object.entries(s.evs[t] ?? {}).reduce((x, [e, n]) => x + (!ids || ids.includes(e) ? (n as number) : 0), 0), 0), 1);
out.push('', `Valeurs distinctes de l’état de crise relevées : ${[...new Set(V.flatMap((v) => P[v].flatMap((p) => p.saisons.flatMap((s: any) => s.finances.map((x: any) => String(x.crise))))))].join(', ')}.`);

const L = { avant: lignes(campagne(P.avant)), apres: lignes(campagne(P.apres)) };
const lp = { avant: P.avant.map((p) => lignes(campagne([p]))), apres: P.apres.map((p) => lignes(campagne([p]))) };
for (const [sec, lib] of [['saison', 'Par saison'], ['serie', `Par série de ${S} saisons`], ['proportions', 'Proportions, luttes et coéquipiers'], ['positions', 'Compétitivité à toutes les positions']] as const) {
  titre(`7. Indicateurs du dépôt (equilibrage.ts) : ${lib}`, 'Indicateur', 'Avant', 'Après', 'Écart (mêmes graines)', 'Au-delà du hasard ?', 'Objectif', 'Atteint avant / après (moyenne)');
  L.avant[sec].forEach((l: any, i: number) => {
    const b = L.apres[sec][i];
    const ec = graines.map((_, j) => moy(lp.apres[j][sec][i].valeurs) - moy(lp.avant[j][sec][i].valeurs));
    const fm = (x: number) => l.format(x);
    const dans = (x: number) => (x >= l.cible[0] && x <= l.cible[1] ? 'oui' : 'NON');
    out.push(`| ${l.nom} | ${fm(moy(l.valeurs))} | ${fm(moy(b.valeurs))} | ${moy(ec) > 0 ? '+' : ''}${fm(moy(ec))} ± ${fm(ic(ec))} | ${Math.abs(moy(ec)) > ic(ec) ? 'oui' : 'non'} | ${l.cible ? `${fm(l.cible[0])} – ${fm(l.cible[1])}` : '—'} | ${l.cible ? `${dans(moy(l.valeurs))} / ${dans(moy(b.valeurs))}` : '—'} |`);
  });
}
mkdirSync(join(D, 'chiffres'), { recursive: true });
writeFileSync(join(D, 'chiffres/tableaux.md'), `# Tableaux bruts D-368 — ${N} graines (${graines[0]} à ${graines[N - 1]}) × ${S} saisons, avant / après\n${out.join('\n')}\n`);
console.log(`${N} graines, ${out.length} lignes`);
