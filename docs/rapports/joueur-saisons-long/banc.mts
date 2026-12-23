/**
 * Joueur appliqué sur saisons complètes (dérivé de tools/joueur-contre-ia.mts). Variantes : IA (pas de joueur), DELEGUE (tout délégué,
 * courses non regardées), ASSISTE (tout délégué + courses en mode assisté, conseils recommandés, au plus 4 au choix),
 * APPLIQUE (ASSISTE + consigne de pneus selon le briefing avant chaque course, commande course.consignes).
 * Usage : npx tsx banc.mts <écurie[,écurie]> <variante> <graine> <saisons> <dossier de sortie>
 */
import { writeFileSync } from 'node:fs';
const racine = '/tmp/claude-0/s/001481905409/scratchpad/long/code';
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { PNEUS_SELON_CIRCUIT: K } = await import(`${racine}/src/engine/balance/course.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
// En IA, le monde ne dépend pas de l'écurie observée : une seule partie peut relever plusieurs écuries (liste séparée par des virgules).
const [ECURIES, V] = [process.argv[2]!.split(','), process.argv[3]!];
const ID = ECURIES[0]!;
const [G, S] = [Number(process.argv[4]), Number(process.argv[5])];
const dossier = process.argv[6]!;
if (V !== 'IA' && ECURIES.length > 1) throw new Error('plusieurs écuries : IA seulement');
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
const releves = new Map<string, { saisons: any[]; courses: any[] }>(ECURIES.map((e) => [e, { saisons: [], courses: [] }]));
const vus = new Set<string>();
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
  // Même résultat que « un aperçu par tour » (un aperçu à chaque tour avec les ordres déjà donnés), mais sans resimuler tant que les
  // ordres ne changent pas : le crochet voit l'état après chaque tour ; dès qu'un ordre s'ajoute, on relance avec le nouveau jeu d'ordres
  // (les projections des stratèges de l'IA lisent les ordres des tours à venir : le passé simulé peut changer).
  let fait = -1;
  const Relance = Symbol('relance');
  for (;;) {
    (globalThis as any).__crochetTour = (e: any, parId: Map<string, any>, grille: string[]) => {
      const k = e.tour;
      if (k >= a0.tours - 1 || k <= fait) return;
      fait = k;
      const a = structuredClone({ ...a0, partants: [...parId.values()], etat: e, tour: k });
      for (const id of grille) { const pos = a.etat.ordre.indexOf(id); if (pos >= 0) a.etat.voitures[id].positionsGagnees = grille.indexOf(id) - pos; }
      const avant = nb;
      for (const p of eng.propositionsCourse(a, ID)) {
        if (vues.has(p.cle) || (auChoix(p.type) && acceptees >= 4)) continue;
        vues.add(p.cle);
        if (!p.recommande) continue;
        ordres.push({ tour: k + 1, pilote: p.pilote, ...p.ordre }); nb++; if (auChoix(p.type)) acceptees++;
      }
      if (nb > avant) throw Relance;
    };
    gp.direct = { ordres: [...ordres], assistees: [ID] };
    try { eng.apercuGrandPrix(m, gp.id, a0.tours - 2); break; } catch (x) { if (x !== Relance) throw x; }
  }
  (globalThis as any).__crochetTour = undefined;
  gp.direct = { ordres, assistees: [ID] };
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
    for (const [e, r] of releves) {
      const rs = gp.resultats.filter((x: any) => x.ecurie === e);
      r.courses.push({ saison: gp.saison, manche: gp.manche, positions: rs.map((x: any) => x.position), points: rs.reduce((t: number, x: any) => t + x.points, 0), ...(infos.get(gp.id) ?? {}) });
    }
  }
  if (m.date.semaine === 1) {
    const s = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
    if (s) for (const [ID, { saisons, courses }] of releves) {
      const i = s.constructeurs.findIndex((x: any) => x.ecurie === ID);
      const lp = s.pilotes.map((x: any, k: number) => ({ ...x, rang: k + 1 })).filter((x: any) => x.ecurie === ID);
      saisons.push({ annee: m.date.annee - 1, rang: i + 1, points: s.constructeurs[i]?.points ?? 0, victoires: s.constructeurs[i]?.victoires ?? 0,
        podiums: lp.reduce((a: number, x: any) => a + (x.podiums ?? 0), 0),
        pilotes: lp.map((x: any) => ({ rang: x.rang, points: x.points, pilote: x.pilote })),
        champion: s.constructeurs[0].ecurie, piloteChampion: s.pilotes[0].pilote, ecuriePiloteChampion: s.pilotes[0].ecurie,
        ecartConstructeurs: s.constructeurs[0].points - s.constructeurs[1].points, ecartPilotes: s.pilotes[0].points - s.pilotes[1].points,
        ecuriesVictorieuses: s.constructeurs.filter((c: any) => c.victoires > 0).length, victoiresChampion: s.constructeurs[0].victoires,
        treso: Math.round(eng.financesDe(m, ID)?.tresorerieMEUR ?? 0), actif: V === 'IA' ? null : actif(),
        consignesFin: structuredClone((m.tables['ecuries'][ID] as any).consignesCourse ?? null) });
      // Écriture à chaque fin de saison : une partie interrompue reste exploitable.
      writeFileSync(`${dossier}/${ID}-${V}-${G}.json`, JSON.stringify({ ecurie: ID, variante: V, graine: G, saisons, courses, renvoi }));
    }
  }
}
console.error(`${ID} ${V} g${G} : ${((performance.now() - t0) / 1000).toFixed(0)} s`);
