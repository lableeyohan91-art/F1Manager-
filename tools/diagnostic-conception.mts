/**
 * Nuit du 30/11 (porteur : « teste son fonctionnement et son efficacité, ensuite en course ») — la conception tient-elle ses promesses ?
 * 1. Prévu / obtenu : pour chaque projet d'une écurie (lancé par la règle commune), l'efficacité attendue au lancement (estimation de
 *    l'équipe, celle affichée au joueur) contre l'efficacité obtenue à l'installation, et le gain de temps au tour estimé contre le gain
 *    réel sur les circuits à venir.
 * 2. Effet en course : même graine, la même écurie avec ses projets, puis sans aucun projet (contrefactuel) : place moyenne à l'arrivée,
 *    points, rang constructeurs, temps au tour moyen de la voiture.
 * Usage : npx tsx tools/diagnostic-conception.mts <graines> <écurie> [semaines]
 */
const N = Number(process.argv[2] ?? 4), ID = process.argv[3] ?? 'eq_alpine', SEM = Number(process.argv[4] ?? 50);
const eng = await import('../src/engine/index.ts');
const { lireDonneesGrille2026 } = await import('../src/platform/node/donnees.ts');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026());
const moy = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN);
type Suivi = { type: string; prevue: number; gainPrevu: number; base: number; ecart0: number; circuits: any[]; params: any; ancienne: any; concept: number };
const lignes: { type: string; prevue: number; obtenue: number; gainPrevu: number; gainReel: number }[] = [];
const avec: number[][] = [], sans: number[][] = [];
for (let g = 1; g <= N; g++) {
  for (const bloquer of [false, true]) {
    const m = sc.creerMonde(g), mo = sc.creerMoteur();
    const suivis = new Map<string, Suivi>();
    for (let k = 0; k < SEM; k++) {
      mo.avancerUneSemaine(m);
      const e = (eng.table(m, eng.TABLES.ecuries) as any)[ID];
      const T = eng.table(m, eng.TABLES.projetsConception) as any;
      if (bloquer) { for (const [id, p] of Object.entries(T) as any) if (p.ecurie === ID) delete T[id]; delete e.fileProjets; continue; }
      for (const p of Object.values(T) as any[]) {
        if (p.ecurie !== ID || suivis.has(p.id)) continue;
        const circuits = eng.circuitsAVenir(m);
        const base = eng.parametresVoiture(m, e);
        const ancienne = eng.piecesInstallees(m, ID).find((x: any) => x.type === p.type);
        // Gain prévu du projet RÉEL (son concept), celui que l'écran affiche pour ce choix.
        const prevue = eng.efficaciteAttendue(m, e, p.type, p.concept);
        const gainPrevu = eng.ecartMoyen(base, circuits) - eng.ecartMoyen(eng.avecPiece(m, e, p.type, prevue, p.concept, base), circuits);
        suivis.set(p.id, { type: p.type, prevue, gainPrevu, base: ancienne?.efficacite ?? 0, ecart0: eng.ecartMoyen(base, circuits), circuits, params: base, ancienne: ancienne ? { ...ancienne } : null, concept: p.concept });
      }
      for (const [id, s] of suivis) {
        if (T[id]) continue;
        const piece = eng.piecesInstallees(m, ID).find((x: any) => x.type === s.type);
        if (piece && piece.efficacite !== s.base) {
          // Gain réel de CETTE pièce seule : paramètres au lancement, ancienne pièce retirée, nouvelle pièce (efficacité obtenue) ajoutée.
          const q = { ...s.params };
          const ajouter = (eff: Record<string, number>, sg: number) => { for (const [k, x] of Object.entries(eff)) q[k] = (q[k] ?? 0) + sg * (x as number); };
          if (s.ancienne) ajouter(eng.effetPiece(s.type, s.ancienne.efficacite, s.ancienne.concept), -1);
          ajouter(eng.effetPiece(s.type, piece.efficacite, piece.concept), 1);
          lignes.push({ type: s.type, prevue: s.prevue, obtenue: piece.efficacite, gainPrevu: s.gainPrevu, gainReel: s.ecart0 - eng.ecartMoyen(q, s.circuits) });
        }
        suivis.delete(id);
      }
    }
    const gps = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => x.termine && x.saison === 2027);
    const rs = gps.flatMap((x) => x.resultats.filter((r: any) => r.ecurie === ID));
    const s = (eng.table(m, eng.TABLES.saisons) as any).ssn_2027;
    const rang = s ? s.constructeurs.findIndex((x: any) => x.ecurie === ID) + 1 : 0;
    const e = (eng.table(m, eng.TABLES.ecuries) as any)[ID];
    const ecart = eng.ecartMoyen(eng.parametresVoiture(m, e), Object.values(eng.table(m, eng.TABLES.circuits)).filter((c: any) => c.vivier) as any);
    (bloquer ? sans : avec).push([moy(rs.filter((r: any) => r.position).map((r: any) => r.position)), rs.reduce((a: number, r: any) => a + r.points, 0), rang, ecart]);
  }
  process.stderr.write(`graine ${g}\n`);
}
const f = (x: number, n = 2) => x.toLocaleString('fr-FR', { maximumFractionDigits: n, minimumFractionDigits: n });
console.log(`# Conception : prévu / obtenu, effet en course — écurie ${ID}, ${N} graines, ${SEM} semaines\n`);
console.log(`## 1. Projets (${lignes.length})\n`);
console.log('| Pièce | Projets | Efficacité prévue | Obtenue | Gain prévu (% du tour) | Gain réel (% du tour) |\n|---|---|---|---|---|---|');
for (const t of [...new Set(lignes.map((x) => x.type))]) { const l = lignes.filter((x) => x.type === t); console.log(`| ${t} | ${l.length} | ${f(moy(l.map((x) => x.prevue)))} | ${f(moy(l.map((x) => x.obtenue)))} | ${f(moy(l.map((x) => x.gainPrevu)), 3)} | ${f(moy(l.map((x) => x.gainReel)), 3)} |`); }
const dif = lignes.map((x) => x.obtenue - x.prevue);
console.log(`\nÉcart obtenue − prévue : moyenne ${f(moy(dif))}, ${Math.round((100 * dif.filter((x) => x >= -0.05).length) / Math.max(1, dif.length))} % des projets au moins conformes ; gain réel / gain prévu : ${f(moy(lignes.map((x) => x.gainReel)) / moy(lignes.map((x) => x.gainPrevu)))}.\n`);
console.log('## 2. Effet en course (saison 2027, même graine)\n');
console.log('| | Place moyenne à l\'arrivée | Points | Rang constructeurs | Écart de temps au tour de la voiture (% ; + = plus lent) |\n|---|---|---|---|---|');
for (const [nom, l] of [['Avec ses projets', avec], ['Sans aucun projet', sans]] as const) console.log(`| ${nom} | ${f(moy(l.map((x) => x[0]!)))} | ${f(moy(l.map((x) => x[1]!)), 1)} | ${f(moy(l.map((x) => x[2]!)), 1)} | ${f(moy(l.map((x) => x[3]!)), 3)} |`);
