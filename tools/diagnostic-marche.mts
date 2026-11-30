/**
 * D-216 — indicateurs du marché des transferts : signatures, débauchages (rachats de contrats en cours), indemnités, refus des
 * employeurs, contre-attaques, stars qui rejoignent le fond de grille. Lancer sur deux copies du dépôt (avant / après), mêmes graines.
 * Usage : npx tsx tools/diagnostic-marche.mts <racine> <graines> <saisons>
 */
import { resolve } from 'node:path';
const racine = resolve(process.argv[2] ?? '.');
const N = Number(process.argv[3] ?? 6), S = Number(process.argv[4] ?? 8);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const t = { saisons: 0, signPilotes: 0, signPersonnel: 0, debPilotes: 0, debPersonnel: 0, indemnites: 0, refusEmployeur: 0, accordEmployeur: 0, contreAttaques: 0, stars: 0, starsFond: 0, starsMoinsPaye: 0, salaireMoyen: 0, avecClause: 0, clausesDeclenchees: 0, departsClause: 0 };
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g);
  const mo = sc.creerMoteur();
  const vus = new Set<string>();
  for (let k = 0; k < 52 * S; k++) {
    // Rang des pilotes titulaires et classement de la saison précédente, avant la semaine (pour juger « star » et « fond de grille »).
    mo.avancerUneSemaine(m);
    const nouveaux = Object.values(m.evenements).filter((e: any) => !vus.has(e.id)) as any[];
    if (!nouveaux.length) continue;
    const pilotes = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire');
    const classes = pilotes.map((p) => ({ id: p.id, n: eng.niveauMetier(p) })).sort((a, b) => b.n - a.n);
    const top5 = new Set(classes.slice(0, 5).map((x) => x.id));
    const prec = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
    const rangPrec = (id: string) => (prec ? prec.constructeurs.findIndex((c: any) => c.ecurie === id) + 1 : 0);
    for (const e of nouveaux) {
      vus.add(e.id);
      if (e.type === 'marche.signature') {
        const pilote = String(e.texte ?? '').includes('pilote titulaire');
        const pers = e.acteurs.find((a: any) => a.role === 'personne')?.id;
        const org = e.acteurs.find((a: any) => a.role === 'organisation')?.id;
        if (pilote) { t.signPilotes++; t.salaireMoyen += Number(e.contexte.salaire ?? 0); } else t.signPersonnel++;
        if (e.contexte.debauchage) { if (pilote) t.debPilotes++; else t.debPersonnel++; t.indemnites += Number(e.contexte.indemnite ?? 0); }
        const ct = (eng.table(m, eng.TABLES.contrats) as any)[e.contexte.contrat];
        if (pilote && ct?.clauses?.sortieResultats) t.avecClause++;
        if (pilote && e.contexte.indemnite === 0) {
          const ancien = (Object.values(eng.table(m, eng.TABLES.contrats)) as any[]).find((x) => x.personne === pers && x.type === 'emploi' && x.statut === 'actif' && x.organisation !== org && x.clauses?.sortieLibreJusqua);
          if (ancien) t.departsClause++;
        }
        if (pilote && top5.has(pers)) {
          t.stars++;
          if (rangPrec(org) >= 7) t.starsFond++;
          const c = (Object.values(eng.table(m, eng.TABLES.contrats)) as any[]).find((x) => x.personne === pers && x.type === 'emploi' && x.statut === 'actif');
          if (c && Number(e.contexte.salaire) < c.salaireMEUR) t.starsMoinsPaye++;
        }
      }
      if (e.type === 'marche.rachat_refuse') t.refusEmployeur++;
      if (e.type === 'marche.rachat_accepte') t.accordEmployeur++;
      if (e.type === 'marche.contre_attaque') t.contreAttaques++;
      if (e.type === 'marche.clause_sortie') t.clausesDeclenchees++;
    }
  }
  t.saisons += S;
  process.stderr.write(`graine ${g} faite\n`);
}
const parS = (x: number) => (x / t.saisons).toFixed(2);
console.log(`# Marché — ${N} graines × ${S} saisons (${racine})\n`);
console.log('| Indicateur | Valeur |\n|---|---|');
console.log(`| Signatures de pilotes titulaires par saison | ${parS(t.signPilotes)} |`);
console.log(`| Signatures de personnel par saison | ${parS(t.signPersonnel)} |`);
console.log(`| Pilotes rachetés sous contrat par saison | ${parS(t.debPilotes)} |`);
console.log(`| Personnel racheté sous contrat par saison | ${parS(t.debPersonnel)} |`);
console.log(`| Indemnités versées par saison (M€) | ${parS(t.indemnites)} |`);
console.log(`| Rachats refusés par l'employeur par saison | ${parS(t.refusEmployeur)} |`);
console.log(`| Rachats acceptés par l'employeur par saison | ${parS(t.accordEmployeur)} |`);
console.log(`| Contre-attaques (prolongation + augmentation) par saison | ${parS(t.contreAttaques)} |`);
console.log(`| Signatures d'une star (top 5 en niveau) par saison | ${parS(t.stars)} |`);
console.log(`| … dont avec une écurie classée 7e ou plus loin | ${parS(t.starsFond)} |`);
console.log(`| … dont pour un salaire inférieur à l'actuel | ${parS(t.starsMoinsPaye)} |`);
console.log(`| Signatures avec clause de sortie imposée | ${parS(t.avecClause)} |`);
console.log(`| Clauses déclenchées (pas les podiums) | ${parS(t.clausesDeclenchees)} |`);
console.log(`| Départs grâce à une clause | ${parS(t.departsClause)} |`);
console.log(`| Salaire moyen signé, pilotes (M€) | ${t.signPilotes ? (t.salaireMoyen / t.signPilotes).toFixed(1) : '—'} |`);
