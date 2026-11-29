/**
 * Test de robustesse de la nuit du 30/11 : une partie de joueur (tout délégué) sur N saisons, plusieurs graines. Sans poste, le manager
 * accepte la première offre. Vérifie à chaque fin de saison : un team principal par écurie, deux titulaires, état du joueur cohérent,
 * pas d'exception. Usage : npx tsx tools/robustesse-joueur.mts <graines> <saisons>
 */
const N = Number(process.argv[2] ?? 4), S = Number(process.argv[3] ?? 10);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const anomalies: string[] = [];
let renvois = 0, changements = 0, sansPosteSemaines = 0, offresEnPoste = 0;
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(100 + g), mo = sc.creerMoteur();
  const cible = eng.ecuriesActives(m).sort((a: any, b: any) => eng.rangAttendu(m, b.id) - eng.rangAttendu(m, a.id))[0]!;
  eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: cible.id, prenom: 'Test', nom: 'Robuste' } });
  const moi = m.joueur!.personne;
  for (const d of ['pilotes', 'personnel', 'commercial', 'politique', 'communication']) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: moi, parametres: { ecurie: cible.id, domaine: d, actif: true } });
  let etatAvant = 'actif';
  for (let k = 0; k < 52 * S; k++) {
    try { mo.avancerUneSemaine(m); } catch (x) { anomalies.push(`graine ${g}, ${m.date.annee}-${m.date.semaine} : exception ${(x as Error).message}`); break; }
    const j = m.joueur!;
    if (j.etat === 'sans_poste') {
      sansPosteSemaines++;
      if (etatAvant === 'actif') renvois++;
      const o = (j.offres ?? [])[0];
      if (o) { const r = eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_poste', auteur: moi, parametres: { ecurie: o.ecurie } }); if (r.ok) changements++; else anomalies.push(`prise de poste refusée : ${(r as any).motif}`); }
    } else if ((j.offres ?? []).length) offresEnPoste++;
    etatAvant = j.etat;
    // Bloquant : une décision bloquante de l'écurie du joueur ne doit pas rester (tout est délégué).
    if (m.date.semaine === 1) {
      for (const e of eng.ecuriesActives(m)) {
        if (!eng.teamPrincipal(m, e.id)) anomalies.push(`graine ${g}, ${m.date.annee} : ${e.id} sans team principal`);
        const t = eng.titulairesPour(m, e.id, m.date.annee).length;
        if (t !== 2) anomalies.push(`graine ${g}, ${m.date.annee} : ${e.id} a ${t} titulaires`);
      }
      if (j.etat === 'actif') {
        const e = eng.table(m, eng.TABLES.ecuries)[j.ecurie] as any;
        if (!e.pilotee || eng.teamPrincipal(m, j.ecurie)?.id !== moi) anomalies.push(`graine ${g}, ${m.date.annee} : joueur actif mais l'écurie ${j.ecurie} n'est pas à lui`);
      }
      const pilotees = (Object.values(eng.table(m, eng.TABLES.ecuries)) as any[]).filter((x) => x.pilotee).length;
      if (pilotees > 1) anomalies.push(`graine ${g}, ${m.date.annee} : ${pilotees} écuries pilotées`);
    }
  }
  process.stderr.write(`graine ${g} : ${m.joueur!.etat}, carrière ${JSON.stringify(m.joueur!.carriere)}\n`);
}
console.log(`# Robustesse joueur — ${N} graines × ${S} saisons\n`);
console.log(`- Pertes de poste : ${renvois} ; nouveaux postes pris : ${changements} ; semaines sans poste : ${sansPosteSemaines} ; semaines avec une offre en poste : ${offresEnPoste}`);
console.log(`- Anomalies : ${anomalies.length}`);
for (const a of [...new Set(anomalies)].slice(0, 40)) console.log(`  - ${a}`);
