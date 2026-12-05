/**
 * D-274 — mesure des casses et des versions jamais fabriquées (toutes les écuries, menées par l'IA).
 *
 *   npx tsx tools/mesure-casses.mts [graines=10] [saisons=5] [racine=.]
 *
 * Mesure de l'extérieur, sans rien changer au moteur (même outil avant et après une modification) :
 * - départs de Grand Prix avec au moins une pièce abîmée (réparée en urgence) ;
 * - semaines où une pièce abîmée n'a aucune fabrication en cours (remplacement non lancé, en pratique faute d'argent) ;
 * - versions conçues jamais fabriquées (retirées ou encore « conçues seulement » en fin de saison) ;
 * - budget de pièces restant en fin de saison.
 */
import { resolve } from 'node:path';

const [N, S] = [Number(process.argv[2] ?? 10), Number(process.argv[3] ?? 5)];
const racine = resolve(process.argv[4] ?? '.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const dep = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));

type Ligne = { graine: number; annee: number; ecurie: string; departs: number; departsAbimes: number; semainesBloquees: number; concues: number; jamais: number; enveloppeFin: number; casses: number };
const lignes: Ligne[] = [];
const t0 = Date.now();
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const debut = m.date.annee;
  const stats = new Map<string, Ligne>();
  const cle = (a: number, e: string) => `${a}|${e}`;
  const ligne = (a: number, e: string) => { let l = stats.get(cle(a, e)); if (!l) { l = { graine: g, annee: a, ecurie: e, departs: 0, departsAbimes: 0, semainesBloquees: 0, concues: 0, jamais: 0, enveloppeFin: 0, casses: 0 }; stats.set(cle(a, e), l); } return l; };
  // Versions conçues : id → { annee, ecurie, fabriquee }
  const suivies = new Map<string, { annee: number; ecurie: string; fabriquee: boolean }>();
  const cassesVues = new Set<string>();
  while (m.date.annee < debut + S) {
    const annee = m.date.annee;
    const ecs = (Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]).filter((x) => x.statut === 'active');
    const pieces = Object.values(eng.table(m, eng.TABLES.pieces)) as any[];
    const fabs = Object.values(eng.table(m, eng.TABLES.fabrications)) as any[];
    const gpSemaine = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).some((x) => x.saison === annee && !x.termine && x.semaine === m.date.semaine);
    for (const e of ecs) {
      const l = ligne(annee, e.id);
      const abimees = pieces.filter((p) => p.ecurie === e.id && p.abimeeSur?.length);
      if (gpSemaine) for (const n of [1, 2]) { l.departs++; if (abimees.some((p) => p.abimeeSur.includes(n))) l.departsAbimes++; }
      const enCours = new Set(fabs.filter((f) => f.ecurie === e.id).map((f) => f.type));
      if (abimees.some((p) => !enCours.has(p.type))) l.semainesBloquees++;
      l.enveloppeFin = dep.enveloppeRestante(m, e.id);
    }
    for (const p of pieces) {
      if (p.conceptionSeule && !suivies.has(p.id)) suivies.set(p.id, { annee: p.saison, ecurie: p.ecurie, fabriquee: false });
      const s = suivies.get(p.id);
      if (s && (!p.conceptionSeule || fabs.some((f) => f.piece === p.id))) s.fabriquee = true;
    }
    for (const x of Object.values(m.evenements) as any[]) {
      if (x.type !== 'fabrication.casse' || cassesVues.has(x.id)) continue;
      cassesVues.add(x.id);
      const ec = x.acteurs.find((a: any) => a.role === 'ecurie')?.id;
      if (ec) ligne(x.date.annee, ec).casses += (x.contexte.reparees?.length ?? 0) + (x.contexte.remplacees?.length ?? 0);
    }
    mo.avancerUneSemaine(m);
  }
  for (const s of suivies.values()) { const l = ligne(s.annee, s.ecurie); l.concues++; if (!s.fabriquee) l.jamais++; }
  lignes.push(...[...stats.values()].filter((l) => l.departs > 0));
  process.stderr.write(`graine ${g} faite (${Math.round((Date.now() - t0) / 1000)} s)\n`);
}

const somme = (f: (l: Ligne) => number) => lignes.reduce((a, l) => a + f(l), 0);
const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',');
const pct = (a: number, b: number) => (b ? `${fr((100 * a) / b)} %` : '—');
const saisons = lignes.length;
const out: string[] = [];
out.push(`# Casses et versions jamais fabriquées — ${N} graines × ${S} saisons (${saisons} saisons-écuries)`, '');
out.push('| Indicateur | Valeur |', '| --- | --- |');
out.push(`| Départs avec au moins une pièce abîmée | ${pct(somme((l) => l.departsAbimes), somme((l) => l.departs))} (${somme((l) => l.departsAbimes)} sur ${somme((l) => l.departs)}) |`);
out.push(`| Semaines avec une pièce abîmée sans remplacement en cours, par saison et par écurie | ${fr(somme((l) => l.semainesBloquees) / saisons, 2)} |`);
out.push(`| Saisons-écuries avec au moins 3 semaines bloquées | ${pct(lignes.filter((l) => l.semainesBloquees >= 3).length, saisons)} |`);
out.push(`| Pièces cassées par saison et par écurie | ${fr(somme((l) => l.casses) / saisons, 2)} |`);
out.push(`| Versions conçues par saison et par écurie | ${fr(somme((l) => l.concues) / saisons, 2)} |`);
out.push(`| Versions jamais fabriquées | ${pct(somme((l) => l.jamais), somme((l) => l.concues))} |`);
out.push(`| Budget de pièces restant en fin de saison (moyenne, M€) | ${fr(somme((l) => l.enveloppeFin) / saisons, 2)} |`);
out.push(`| Saisons-écuries finissant sous 0,5 M€ de budget de pièces | ${pct(lignes.filter((l) => l.enveloppeFin < 0.5).length, saisons)} |`);
out.push('', '## Données brutes (JSON)', '', '```json', JSON.stringify(lignes), '```');
console.log(out.join('\n'));
