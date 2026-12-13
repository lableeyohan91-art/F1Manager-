// Étude de la grille trop serrée : décomposition de l'écart entre voitures, saison par saison.
// Usage : tsx decomp.mts <racine du dépôt> <graines> <saisons> [paramètres JSON] > sortie.json
// Pour chaque graine et chaque saison, au 1er Grand Prix (semaine du premier GP) puis en fin de saison :
//  - indice de chaque écurie (moyenne des circuits) ;
//  - contribution de chaque composant (6 pièces, moteur, pneus, compréhension) à l'écart-type de l'indice :
//    écart-type obtenu en remplaçant ce composant par la moyenne de la grille ;
//  - par pièce : efficacité, frontière, savoir ; cadres techniques ; productivité des pôles ; effectifs.
const racine = process.argv[2], N = Number(process.argv[3] ?? 6), S = Number(process.argv[4] ?? 10);
const prm = process.argv[5] ? JSON.parse(process.argv[5]) : {};
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const phy = await import(`${racine}/src/engine/systems/monoplaces/physique.ts`);
const con = await import(`${racine}/src/engine/systems/monoplaces/conception.ts`);
const mot = await import(`${racine}/src/engine/systems/monoplaces/moteur-reforme.ts`);
const bal = await import(`${racine}/src/engine/balance/monoplaces.ts`);
const { ECART_VOITURE_PAR_POINT } = await import(`${racine}/src/engine/balance/course.ts`);
const perf = await import(`${racine}/src/engine/systems/saison/performance.ts`);
const { PIECES, INDICE_PHYSIQUE, MOTORISTE_PUISSANCE, PROFIL_MOTEUR, REFROIDISSEMENT, PARAMETRES_SENSIBILITE } = bal;
const TYPES = Object.keys(PIECES) as string[];
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));

const moy = (a: number[]) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const et = (a: number[]) => { const m = moy(a); return Math.sqrt(moy(a.map((x) => (x - m) ** 2))); };

function circuitsVivier(m: any) {
  const all = Object.values(eng.table(m, eng.TABLES.circuits)) as any[];
  const viv = all.filter((c) => c.vivier);
  return viv.length ? viv : all;
}

/** Vecteurs de paramètres par composant (comme calculerParametres), pour une écurie. */
function composants(m: any, e: any) {
  const res: Record<string, Record<string, number>> = {};
  for (const t of TYPES) res[t] = {};
  for (const p of phy.piecesInstallees(m, e.id, 1)) {
    if (!(p.type in PIECES)) continue;
    const eff = p.efficacite - (p.abimeeSur?.includes(1) ? bal.CASSE.penaliteEfficacite : 0);
    res[p.type] = phy.effetPiece(p.type, eff, p.concept) as Record<string, number>;
  }
  const motr: Record<string, number> = {};
  const moto = eng.table(m, eng.TABLES.motoristes)[e.motoriste] as any;
  const niveau = moto?.niveau ?? MOTORISTE_PUISSANCE.niveauReference;
  motr['puissance'] = MOTORISTE_PUISSANCE.pourcentParPoint * (niveau - MOTORISTE_PUISSANCE.niveauReference);
  if (moto) {
    const pr = mot.profilMoteur(m, moto);
    motr['puissance'] += MOTORISTE_PUISSANCE.pourcentParPoint * pr.puissance;
    motr['muMotricite'] = PROFIL_MOTEUR.motriciteParPoint * pr.reprise;
    motr['masseKg'] = PROFIL_MOTEUR.masseParPoint * pr.sobriete;
  }
  res['moteur'] = motr;
  return res;
}

function assembler(comp: Record<string, Record<string, number>>) {
  const p: Record<string, number> = Object.fromEntries(PARAMETRES_SENSIBILITE.map((k: string) => [k, 0]));
  p['refroidissement'] = REFROIDISSEMENT.margeReference;
  for (const c of Object.values(comp)) for (const [k, x] of Object.entries(c)) p[k] = (p[k] ?? 0) + x;
  return p;
}

function indice(m: any, circuits: any[], p: Record<string, number>, pneus: number, deficit: number) {
  let s = 0;
  for (const c of circuits) s += INDICE_PHYSIQUE.base - (phy.ecartTempsPct(p, c) * bal.COURSE_PHYSIQUE.echelle) / ECART_VOITURE_PAR_POINT
    + INDICE_PHYSIQUE.poidsPneusDirect * perf.poidsVoiture(c).gestionPneus * (pneus - INDICE_PHYSIQUE.notePneusReference);
  return s / circuits.length - deficit;
}

function competenceCadres(m: any, id: string) {
  const ps = (Object.values(eng.table(m, eng.TABLES.personnes)) as any[]).filter((p) => p.statut === 'actif' && p.ecurie === id && ['directeur_technique', 'responsable_aero', 'responsable_conception'].includes(p.poste));
  return ps.length ? moy(ps.map((p) => ((p.competences['aerodynamique'] ?? 10) + (p.competences['conception'] ?? 10)) / 2)) : 10;
}

function releve(m: any) {
  const ecuries = perf.ecuriesActives(m) as any[];
  const circuits = circuitsVivier(m);
  const r = eng.reglementEnVigueur(m);
  const data = ecuries.map((e) => {
    const v = perf.voitureDe(m, e.id);
    const comp = composants(m, e);
    const deps = (Object.values(eng.table(m, eng.TABLES.departements)) as any[]).filter((d) => d.ecurie === e.id);
    return {
      id: e.id, comp, pneus: v.gestionPneus, deficit: v.deficitComprehension ?? 0,
      indiceJeu: perf.indiceMoyen(m, e),
      eff: Object.fromEntries(TYPES.map((t) => [t, (phy.piecesInstallees(m, e.id, 1).find((p: any) => p.type === t)?.efficacite) ?? null])),
      front: Object.fromEntries(TYPES.map((t) => [t, con.frontiere(m, e, t, r)])),
      savoir: Object.fromEntries(TYPES.map((t) => [t, con.savoirPiece(m, e.id, t, r)])),
      cadres: competenceCadres(m, e.id),
      prodAero: con.productivite(m, e.id, 'aero'), prodConc: con.productivite(m, e.id, 'conception'),
      effectifs: Object.fromEntries(deps.map((d) => [d.type, d.effectif])),
      moteurNiveau: (eng.table(m, eng.TABLES.motoristes)[e.motoriste] as any)?.niveau ?? null,
    };
  });
  const idx = data.map((d) => indice(m, circuits, assembler(d.comp), d.pneus, d.deficit));
  const sdRef = et(idx);
  // Contribution de chaque composant : écart-type quand ce composant est remplacé par la moyenne de la grille.
  const contributions: Record<string, number> = {};
  for (const k of [...TYPES, 'moteur']) {
    const moyenne: Record<string, number> = {};
    for (const d of data) for (const [p, x] of Object.entries(d.comp[k]!)) moyenne[p] = (moyenne[p] ?? 0) + x / data.length;
    const alt = data.map((d) => indice(m, circuits, assembler({ ...d.comp, [k]: moyenne }), d.pneus, d.deficit));
    contributions[k] = sdRef - et(alt);
  }
  const pm = moy(data.map((d) => d.pneus)), dm = moy(data.map((d) => d.deficit));
  contributions['pneus'] = sdRef - et(data.map((d) => indice(m, circuits, assembler(d.comp), pm, d.deficit)));
  contributions['comprehension'] = sdRef - et(data.map((d) => indice(m, circuits, assembler(d.comp), d.pneus, dm)));
  return {
    annee: m.date.annee, semaine: m.date.semaine, reglement: r?.id, debutReglement: r?.debut,
    ecartPct: (Math.max(...idx) - Math.min(...idx)) * ECART_VOITURE_PAR_POINT, sd: sdRef * ECART_VOITURE_PAR_POINT,
    contributions: Object.fromEntries(Object.entries(contributions).map(([k, x]) => [k, x * ECART_VOITURE_PAR_POINT])),
    ecuries: data.map((d, i) => ({ ...d, comp: undefined, indice: idx[i] })),
  };
}

const sortie: any[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g); m.parametres = { ...(m.parametres ?? {}), ...prm }; const mo = sc.creerMoteur();
  for (let s = 0; s < S; s++) {
    const annee = m.date.annee;
    const gps = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).filter((x) => x.saison === annee).sort((a, b) => a.semaine - b.semaine);
    const premiere = gps[0]?.semaine ?? 10;
    while (m.date.annee === annee && m.date.semaine < premiere) mo.avancerUneSemaine(m);
    sortie.push({ graine: g, moment: 'debut', ...releve(m) });
    while (m.date.annee === annee && m.date.semaine < 49) mo.avancerUneSemaine(m);
    sortie.push({ graine: g, moment: 'fin', ...releve(m) });
    while (m.date.annee === annee) mo.avancerUneSemaine(m);
  }
  process.stderr.write(`graine ${g} faite\n`);
}
console.log(JSON.stringify(sortie));
