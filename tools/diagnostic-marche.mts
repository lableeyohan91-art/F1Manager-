/**
 * D-216 — indicateurs du marché des transferts : signatures, débauchages (rachats de contrats en cours), indemnités, refus des
 * employeurs, contre-attaques, stars qui rejoignent le fond de grille. Lancer sur deux copies du dépôt (avant / après), mêmes graines.
 * D-331 : réponses des personnes (refus, ruptures, demandes de l'agent), semaine des signatures de pilotes, stars vers le top 3.
 * Usage : npx tsx tools/diagnostic-marche.mts <racine> <graines> <saisons>
 */
import { resolve } from 'node:path';
const racine = resolve(process.argv[2] ?? '.');
const N = Number(process.argv[3] ?? 6), S = Number(process.argv[4] ?? 8);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const t = { saisons: 0, signPilotes: 0, signPersonnel: 0, debPilotes: 0, debPersonnel: 0, indemnites: 0, refusEmployeur: 0, accordEmployeur: 0, contreAttaques: 0, stars: 0, starsFond: 0, starsMoinsPaye: 0, salaireMoyen: 0, avecClause: 0, clausesDeclenchees: 0, departsClause: 0 };
const n = { refusPersonne: 0, ruptures: 0, demandes: 0, semaineSign: 0, starsTop3: 0, expirees: 0 };
const x = { debutants: 0, salDebutants: 0, veterans: 0, salVeterans: 0, masse: 0, treso: 0, negatives: 0, parties: 0 };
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
        if (pilote) { t.signPilotes++; t.salaireMoyen += Number(e.contexte.salaire ?? 0); n.semaineSign += m.date.semaine; } else t.signPersonnel++;
        // D-311 : débutants (jamais en F1) et pilotes de grande expérience (7 saisons ou plus) signés, et leur salaire.
        if (pilote) {
          const sf1 = (eng.table(m, eng.TABLES.personnes) as any)[pers]?.carriere?.saisonsF1 ?? 0;
          if (sf1 === 0) { x.debutants++; x.salDebutants += Number(e.contexte.salaire ?? 0); }
          if (sf1 >= 7) { x.veterans++; x.salVeterans += Number(e.contexte.salaire ?? 0); }
        }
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
          if (rangPrec(org) >= 1 && rangPrec(org) <= 3) n.starsTop3++;
          const c = (Object.values(eng.table(m, eng.TABLES.contrats)) as any[]).find((x) => x.personne === pers && x.type === 'emploi' && x.statut === 'actif');
          if (c && Number(e.contexte.salaire) < c.salaireMEUR) t.starsMoinsPaye++;
        }
      }
      if (e.type === 'marche.offre_refusee') { n.refusPersonne++; if ((e.contexte.raisons ?? []).some((r: string) => /rompt/.test(r))) n.ruptures++; }
      if (e.type === 'marche.demande_agent') n.demandes++;
      if (e.type === 'marche.offre_expiree') n.expirees++;
      if (e.type === 'marche.rachat_refuse') t.refusEmployeur++;
      if (e.type === 'marche.rachat_accepte') t.accordEmployeur++;
      if (e.type === 'marche.contre_attaque') t.contreAttaques++;
      if (e.type === 'marche.clause_sortie') t.clausesDeclenchees++;
    }
  }
  // D-311 : fin de partie : masse salariale des titulaires par écurie, trésorerie des écuries.
  const ecs = (Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]).filter((e) => e.statut === 'active');
  const titul = (Object.values(eng.table(m, eng.TABLES.contrats)) as any[]).filter((c) => c.type === 'emploi' && c.statut === 'actif' && c.poste === 'pilote_titulaire');
  x.masse += titul.reduce((a, c) => a + c.salaireMEUR, 0) / Math.max(1, ecs.length);
  const tr = ecs.map((e) => eng.financesDe(m, e.id)?.tresorerieMEUR ?? 0);
  x.treso += tr.reduce((a, b) => a + b, 0) / Math.max(1, tr.length); x.negatives += tr.filter((v) => v < 0).length; x.parties++;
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
console.log(`| Signatures de débutants (jamais en F1) par saison | ${parS(x.debutants)} |`);
console.log(`| Salaire moyen signé, débutants (M€) | ${x.debutants ? (x.salDebutants / x.debutants).toFixed(1) : '—'} |`);
console.log(`| Signatures de pilotes de grande expérience (7 saisons ou plus) par saison | ${parS(x.veterans)} |`);
console.log(`| Salaire moyen signé, grande expérience (M€) | ${x.veterans ? (x.salVeterans / x.veterans).toFixed(1) : '—'} |`);
console.log(`| Offres refusées par la personne, par saison | ${parS(n.refusPersonne)} |`);
console.log(`| … dont ruptures de l'agent (patience épuisée, D-331) | ${parS(n.ruptures)} |`);
console.log(`| Demandes chiffrées de l'agent (D-331), par saison | ${parS(n.demandes)} |`);
console.log(`| Offres expirées sans accord, par saison | ${parS(n.expirees)} |`);
console.log(`| Semaine moyenne des signatures de pilotes titulaires | ${t.signPilotes ? (n.semaineSign / t.signPilotes).toFixed(1) : '—'} |`);
console.log(`| Signatures d'une star avec une écurie du top 3 (saison précédente), par saison | ${parS(n.starsTop3)} |`);
console.log(`| Salaires des titulaires par écurie en fin de partie (M€/an) | ${(x.masse / x.parties).toFixed(1)} |`);
console.log(`| Trésorerie moyenne des écuries en fin de partie (M€) | ${(x.treso / x.parties).toFixed(1)} |`);
console.log(`| Écuries en trésorerie négative en fin de partie (par partie) | ${(x.negatives / x.parties).toFixed(2)} |`);
