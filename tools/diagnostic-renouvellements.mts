/**
 * Fin de contrat des pilotes titulaires de l'IA (porteur, 30/11 : « est-ce que l'IA renouvelle toujours ? Ocon ne performe pas, Haas ne
 * renouvelle pas et prend un jeune ») et courbes de niveau de deux pilotes suivis (Verstapen, Hadjard).
 * Lecture de l'état chaque semaine (aucun événement compté : archivage). Usage : npx tsx tools/diagnostic-renouvellements.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 6), S = Number(process.argv[3] ?? 12);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
type Cas = { gardé: boolean; moinsBon: boolean; ecartPoints: number; age: number; remplacantAge?: number };
const cas: Cas[] = [];
const courbes: Record<string, Record<number, number[]>> = {};
const SUIVIS = ['Verstapen', 'Hadjard'];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const P = () => eng.table(m, eng.TABLES.personnes) as any;
  const C = () => Object.values(eng.table(m, eng.TABLES.contrats)) as any[];
  let fins: { personne: string; ecurie: string; annee: number; age: number }[] = [];
  for (let k = 0; k < 52 * S; k++) {
    mo.avancerUneSemaine(m);
    const { annee, semaine } = m.date;
    if (semaine === 3) {
      // Titulaires dont le contrat se termine cette saison, relevés en début d'année (avant toute prolongation).
      fins = C().filter((c) => c.type === 'emploi' && c.statut === 'actif' && c.poste === 'pilote_titulaire' && c.fin === annee)
        .map((c) => ({ personne: c.personne, ecurie: c.organisation, annee, age: annee - (P()[c.personne]?.anneeNaissance ?? annee) }));
      for (const p of Object.values(P()) as any[]) if (SUIVIS.includes(p.nom) && p.statut !== 'retraite') ((courbes[p.nom] ??= {})[annee] ??= []).push(eng.niveauMetier(p));
    }
    if (semaine === 2 && fins.length && fins[0]!.annee === annee - 1) {
      const prec = eng.table(m, eng.TABLES.saisons)[`ssn_${annee - 1}`] as any;
      for (const f of fins) {
        const e = eng.table(m, eng.TABLES.ecuries)[f.ecurie] as any;
        if (!e || e.pilotee) continue;
        const pts = (id: string) => prec?.pilotes.find((x: any) => x.pilote === id)?.points ?? 0;
        const coeq = prec?.pilotes.map((x: any) => x.pilote).find((id: string) => id !== f.personne && P()[id] && (prec.pilotes.find((y: any) => y.pilote === id)?.ecurie ?? P()[id].ecurie) === f.ecurie);
        const c = C().find((x) => x.type === 'emploi' && x.statut === 'actif' && x.personne === f.personne);
        const gardé = !!c && c.organisation === f.ecurie && c.poste === 'pilote_titulaire';
        const ecart = coeq ? pts(f.personne) - pts(coeq) : 0;
        let remplacantAge: number | undefined;
        if (!gardé) {
          const nouveau = C().filter((x) => x.type === 'emploi' && x.statut === 'actif' && x.organisation === f.ecurie && x.poste === 'pilote_titulaire' && x.debut === annee);
          if (nouveau[0]) remplacantAge = annee - (P()[nouveau[0].personne]?.anneeNaissance ?? annee);
        }
        cas.push({ gardé, moinsBon: ecart < 0, ecartPoints: ecart, age: f.age, ...(remplacantAge !== undefined ? { remplacantAge } : {}) });
      }
      fins = [];
    }
  }
  process.stderr.write(`graine ${g}\n`);
}
const part = (l: Cas[]) => (l.length ? `${Math.round((100 * l.filter((x) => x.gardé).length) / l.length)} % gardés (${l.length})` : '—');
console.log(`# Fins de contrat des titulaires (IA) — ${N} graines × ${S} saisons\n`);
console.log('| Cas | Résultat |\n|---|---|');
console.log(`| Tous | ${part(cas)} |`);
console.log(`| Moins de points que son coéquipier | ${part(cas.filter((x) => x.moinsBon))} |`);
console.log(`| … nettement (au moins 30 points de moins) | ${part(cas.filter((x) => x.ecartPoints <= -30))} |`);
console.log(`| Plus de points que son coéquipier | ${part(cas.filter((x) => !x.moinsBon))} |`);
console.log(`| 33 ans ou plus | ${part(cas.filter((x) => x.age >= 33))} |`);
const r = cas.filter((x) => x.remplacantAge !== undefined);
console.log(`| Âge moyen du remplaçant (non gardés) | ${r.length ? (r.reduce((s, x) => s + x.remplacantAge!, 0) / r.length).toFixed(1) : '—'} ans (${r.length}) |`);
console.log(`| Remplaçant de 23 ans ou moins | ${r.filter((x) => x.remplacantAge! <= 23).length} sur ${r.length} |`);
console.log('\n# Niveau moyen (fin de saison) des pilotes suivis\n\n| Année | ' + SUIVIS.join(' | ') + ' |\n|---|' + SUIVIS.map(() => '---').join('|') + '|');
const annees = [...new Set(SUIVIS.flatMap((n) => Object.keys(courbes[n] ?? {}).map(Number)))].sort();
for (const a of annees) console.log(`| ${a} | ${SUIVIS.map((n) => { const l = courbes[n]?.[a]; return l?.length ? `${(l.reduce((s, x) => s + x, 0) / l.length).toFixed(1)} (${l.length})` : '—'; }).join(' | ')} |`);
