/**
 * Joueur appliqué sur saisons complètes (dérivé de tools/joueur-contre-ia.mts). Variantes : IA (pas de joueur), DELEGUE (tout délégué,
 * courses non regardées), ASSISTE (tout délégué + courses en mode assisté, conseils recommandés, au plus 4 au choix),
 * APPLIQUE (ASSISTE + consigne de pneus selon le briefing avant chaque course, commande course.consignes).
 * Usage : npx tsx banc.mts <écurie> <variante> <graine> <saisons> <sortie.json>
 */
import { writeFileSync } from 'node:fs';
const racine = '/tmp/claude-0/s/001481905409/scratchpad/js/code';
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { PNEUS_SELON_CIRCUIT: K } = await import(`${racine}/src/engine/balance/course.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, V] = [process.argv[2]!, process.argv[3]!];
const [G, S] = [Number(process.argv[4]), Number(process.argv[5])];
const sortie = process.argv[6]!;
const ASSISTE = V === 'ASSISTE' || V === 'APPLIQUE';
const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
const t0 = performance.now();
const m = sc.creerMonde(G), mo = sc.creerMoteur();
if (V !== 'IA') {
  const r0 = eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: V } });
  if (!r0.ok) throw new Error(JSON.stringify(r0));
  const tp = eng.teamPrincipal(m, ID).id;
  for (const d of eng.DOMAINES_DELEGATION) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: true } });
}
const actif = () => m.joueur?.etat === 'actif' && m.joueur.ecurie === ID;
const saisons: any[] = [], courses: any[] = []; const vus = new Set<string>();
let renvoi: string | null = null;
const infos = new Map<string, any>();

function preparer(gp: any) {
  const ids = (eng.pilotesTitulaires(m) as any[]).filter((p) => p.ecurie === ID).map((p) => p.id);
  const ordres: any[] = [];
  let charge: number | null = null, niveau = 'neutre', acceptees = 0, nb = 0;
  if (V === 'APPLIQUE') {
    gp.direct = { ordres, assistees: [ID] };
    const a = eng.apercuGrandPrix(m, gp.id, 0);
    if (a) {
      charge = a.partants[0]?.chargeCircuit ?? K.chargeReference;
      niveau = charge! >= K.briefingChargeForte ? 'conservatrice' : charge! <= K.briefingChargeFaible ? 'agressive' : 'neutre';
      const tp = eng.teamPrincipal(m, ID).id;
      for (const id of ids) {
        const r = eng.executerCommandeJoueur(mo, m, { type: 'course.consignes', auteur: tp, parametres: { ecurie: ID, pilote: id, pneus: niveau } });
        if (!r.ok) throw new Error(`consigne refusée ${JSON.stringify(r)}`);
      }
    }
  }
  gp.direct = { ordres, assistees: [ID] };
  const a0 = eng.apercuGrandPrix(m, gp.id, 0);
  if (!a0) { delete gp.direct; return; }
  const vues = new Set<string>();
  for (let k = 0; k < a0.tours - 1; k++) {
    const a = eng.apercuGrandPrix(m, gp.id, k); if (!a) break;
    for (const p of eng.propositionsCourse(a, ID)) {
      if (vues.has(p.cle) || (auChoix(p.type) && acceptees >= 4)) continue;
      vues.add(p.cle);
      if (!p.recommande) continue;
      ordres.push({ tour: k + 1, pilote: p.pilote, ...p.ordre }); nb++; if (auChoix(p.type)) acceptees++;
    }
  }
  infos.set(gp.id, { charge, niveau, ordres: nb });
  // gp.direct reste : la vraie course (semaine du Grand Prix) applique ces ordres.
}

const debut = m.date.annee;
while (m.date.annee < debut + S) {
  if (ASSISTE && actif()) {
    const gp = (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine);
    if (gp) preparer(gp);
  }
  // Ingénieurs de piste : pas de délégation, le joueur prend le meilleur libre (comme tools/joueur-contre-ia.mts).
  if (V !== 'IA' && actif()) for (const p of eng.pilotesSansIngenieur(m, ID)) {
    const pris = new Set(eng.pilotesTitulaires(m).filter((t: any) => t.ecurie === ID).map((t: any) => eng.ingenieurDe(m, t.id)?.id).filter(Boolean));
    const choix = (eng.ingenieursPiste(m, ID) as any[]).filter((x) => !pris.has(x.id)).sort((a, b) => (b.competences.reglages + b.competences.analyse) - (a.competences.reglages + a.competences.analyse))[0];
    const tp = eng.teamPrincipal(m, ID)?.id;
    if (choix && tp) eng.executerCommandeJoueur(mo, m, { type: 'equipe.binome', auteur: tp, parametres: { ecurie: ID, pilote: p.id, ingenieur: choix.id } });
  }
  mo.avancerUneSemaine(m);
  if (V !== 'IA' && !renvoi && !actif()) renvoi = `${m.date.annee}-${m.date.semaine}`;
  for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
    if (!gp.termine || vus.has(gp.id)) continue;
    vus.add(gp.id);
    const rs = gp.resultats.filter((r: any) => r.ecurie === ID);
    courses.push({ saison: gp.saison, manche: gp.manche, positions: rs.map((r: any) => r.position), points: rs.reduce((a: number, r: any) => a + r.points, 0), ...(infos.get(gp.id) ?? {}) });
  }
  if (m.date.semaine === 1) {
    const s = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
    if (s) {
      const i = s.constructeurs.findIndex((x: any) => x.ecurie === ID);
      const lp = s.pilotes.map((x: any, k: number) => ({ ...x, rang: k + 1 })).filter((x: any) => x.ecurie === ID);
      saisons.push({ annee: m.date.annee - 1, rang: i + 1, points: s.constructeurs[i]?.points ?? 0, victoires: s.constructeurs[i]?.victoires ?? 0,
        podiums: lp.reduce((a: number, x: any) => a + (x.podiums ?? 0), 0),
        pilotes: lp.map((x: any) => ({ rang: x.rang, points: x.points, pilote: x.pilote })),
        champion: s.constructeurs[0].ecurie, piloteChampion: s.pilotes[0].pilote, ecuriePiloteChampion: s.pilotes[0].ecurie,
        ecartConstructeurs: s.constructeurs[0].points - s.constructeurs[1].points, ecartPilotes: s.pilotes[0].points - s.pilotes[1].points,
        ecuriesVictorieuses: s.constructeurs.filter((c: any) => c.victoires > 0).length, victoiresChampion: s.constructeurs[0].victoires,
        treso: Math.round(eng.financesDe(m, ID)?.tresorerieMEUR ?? 0), actif: V === 'IA' ? null : actif(),
        consignesFin: (m.tables['ecuries'][ID] as any).consignesCourse ?? null });
    }
  }
}
writeFileSync(sortie, JSON.stringify({ ecurie: ID, variante: V, graine: G, saisons, courses, renvoi }));
console.error(`${ID} ${V} g${G} : ${((performance.now() - t0) / 1000).toFixed(0)} s`);
