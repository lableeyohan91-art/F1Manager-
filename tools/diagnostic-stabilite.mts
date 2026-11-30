/**
 * Porteur (30/11) : « 1 à 3 changements de pilote par saison, 4 voire 5 exceptionnellement ». Mesure (D-095, sans réglage) : d'où
 * viennent les changements de titulaires d'une saison à l'autre (relevé semaine 3), et combien arrivent en pleine saison.
 * Usage : npx tsx tools/diagnostic-stabilite.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 12);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const motifs: Record<string, number> = {};
const entrees: Record<string, number> = {};
let saisons = 0, total = 0, enSaison = 0;
const parSaison: number[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const P = () => eng.table(m, eng.TABLES.personnes) as any;
  const C = () => Object.values(eng.table(m, eng.TABLES.contrats)) as any[];
  type Siege = { ecurie: string; id: string; fin: number; contrat: string };
  let prec: Siege[] | null = null;
  let semainePrec: Set<string> | null = null;
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    const { annee, semaine } = m.date;
    const tit = C().filter((c) => c.type === 'emploi' && c.statut === 'actif' && c.poste === 'pilote_titulaire' && P()[c.personne]?.statut === 'actif');
    const cle = new Set(tit.map((c) => `${c.organisation}|${c.personne}`));
    // Changements en pleine saison (semaines 4 à 48 : après le début de saison, avant la fin) : nouveau titulaire apparu d'une semaine à l'autre.
    if (semainePrec && semaine >= 4 && semaine <= 48) enSaison += [...cle].filter((x) => !semainePrec!.has(x)).length;
    semainePrec = cle;
    if (semaine !== 3) continue;
    const actuel: Siege[] = tit.map((c) => ({ ecurie: c.organisation, id: c.personne, fin: c.fin, contrat: c.id }));
    if (prec) {
      saisons++;
      let n = 0;
      for (const s of prec) {
        if (cle.has(`${s.ecurie}|${s.id}`)) continue;
        n++;
        const p = P()[s.id], ancien = (eng.table(m, eng.TABLES.contrats) as any)[s.contrat];
        const finie = s.fin <= annee - 1;
        const ailleurs = tit.find((c) => c.personne === s.id);
        let motif: string;
        if (!p || p.statut === 'retraite') motif = 'retraite';
        else if (!String(p.poste).startsWith('pilote')) motif = 'reconversion (autre métier)';
        else if (ailleurs) motif = finie ? `parti ailleurs en fin de contrat${ancien?.nonProlonge ? ' (non prolongé par l\'écurie)' : ''}` : 'parti ailleurs en cours de contrat (rachat, clause, pré-accord)';
        else motif = finie ? 'écarté en fin de contrat (réserve, libre)' : 'écarté en cours de contrat';
        motifs[motif] = (motifs[motif] ?? 0) + 1;
      }
      for (const c of actuel) {
        if (prec.some((s) => s.ecurie === c.ecurie && s.id === c.id)) continue;
        const venu = prec.find((s) => s.id === c.id) ? 'titulaire d\'une autre écurie' : (P()[c.id]?.poste === 'pilote_titulaire' ? 'nouveau (réserve, junior, libre)' : 'autre');
        entrees[venu] = (entrees[venu] ?? 0) + 1;
      }
      parSaison.push(n); total += n;
    }
    prec = actuel;
  }
  process.stderr.write(`graine ${g}\n`);
}
const ligne = (o: Record<string, number>) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `| ${k} | ${v} | ${(v / saisons).toFixed(2)} | ${((100 * v) / total).toFixed(0)} % |`).join('\n');
console.log(`# Stabilité de la grille — ${N} graines × ${S} saisons (${saisons} intersaisons)\n`);
console.log(`Changements de titulaires d'une saison à l'autre : **${(total / saisons).toFixed(1)} par saison** (min ${Math.min(...parSaison)}, max ${Math.max(...parSaison)}).`);
console.log(`Répartition : ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((x) => `${x} → ${parSaison.filter((y) => (x === 8 ? y >= 8 : y === x)).length}`).join(', ')} (8 = 8 ou plus).`);
console.log(`Nouveaux titulaires apparus en pleine saison (semaines 4 à 48) : ${(enSaison / (N * S)).toFixed(2)} par saison.\n`);
console.log('## Pourquoi le titulaire est parti\n\n| Motif | Total | Par saison | Part |\n|---|---|---|---|\n' + ligne(motifs));
console.log('\n## D\'où vient le remplaçant\n\n| Origine | Total | Par saison | Part |\n|---|---|---|---|\n' + ligne(entrees));
