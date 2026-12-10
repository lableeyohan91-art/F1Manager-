/**
 * Nuit du 02/12 (porteur : « teste la différence pour Audy et Alpine entre les arrivées où un joueur humain joue et où c'est l'IA ;
 * je veux que le joueur sente que ses actions ont une importance »). Même monde, mêmes graines ; l'écurie est menée par :
 *   IA      : l'IA (pas de joueur) ;
 *   DELEGUE : un joueur qui délègue tout (doit rester proche de l'IA) ;
 *   AVERTI  : un joueur attentif : tout délégué sauf ce qu'un humain fait mieux, (1) les courses en mode assisté en suivant les conseils
 *             recommandés (au plus 4 décisions au choix) et en gérant la batterie au contact (profil C de la campagne gameplay),
 *             (2) le moteur : effort imposé (usine) ou meilleur fournisseur visible (cliente) ;
 *   MOTEUR  : comme AVERTI, sans les courses (seulement le moteur) ;
 *   CONSEILS: comme AVERTI, sans la gestion de la batterie (lot 5, 10/12 : la recharge hors contact coûte du temps depuis D-268) ;
 *   PASSIF  : un joueur qui ne délègue rien et ne fait rien (borne basse) ;
 *   ATTENTIF: D-309 (option A) : comme CONSEILS, et il décide lui-même (1) le développement, en suivant ce que l'écran Voiture conseille
 *             (pièce « conseillée » au meilleur gain par million, concept marqué ●, `meilleurProjet`) : c'est le choix du personnel sans ses
 *             erreurs de compétence (D-260 B), d'où l'exemption de l'écurie ; (2) la stratégie d'avant-course : la carte du stratège la
 *             mieux estimée (`strategiesProposees`, écart 0 s), envoyée par la même commande que le joueur (`course.strategie`) ;
 *   ATT_DEV : comme ATTENTIF, sans la stratégie d'avant-course (part du développement seul).
 * Réglages d'expérience facultatifs (ex. « ia.erreurs=1 ») : l'écurie suivie est alors exemptée des erreurs de l'IA (laboratoire).
 * Usage : npx tsx tools/joueur-contre-ia.mts <écurie> <variante> <graine> <nb graines> <saisons> [réglages] [effort usine 0–3] > sortie.json
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const bal = await import(`${racine}/src/engine/balance/monoplaces.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, V, g0, ng, S] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4] ?? 1), Number(process.argv[5] ?? 1), Number(process.argv[6] ?? 8)];
const PARAMS: Record<string, number> = Object.fromEntries((process.argv[7] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const EFFORT = Number(process.argv[8] ?? 3);
if (PARAMS['ia.erreurs'] && PARAMS['labo.exempter'] !== 0) (bal.IA_ERREURS as any).ecurieExemptee = ID;
const DOMAINES: string[] = [...eng.DOMAINES_DELEGATION];
const auChoix = (t: string) => t === 'undercut' || t === 'couverture' || t === 'overcut';
const ASSISTE = ['AVERTI', 'MOTEUR', 'CONSEILS', 'ATTENTIF', 'ATT_DEV'].includes(V);
// D-309 : le joueur qui suit l'écran Voiture ne subit pas les erreurs de compétence de son personnel (il décide lui-même).
if (V === 'ATTENTIF' || V === 'ATT_DEV') (bal.IA_ERREURS as any).ecurieExemptee = ID;
let cartesChangees = 0, cartesVues = 0;

/** Course en mode assisté, profil C : conseils recommandés (≤ 4 au choix), batterie dépensée au contact, rechargée sinon. */
function courseAssistee(m: any, gp: any, batterieGeree = true, mo?: any, cartes = false): number {
  const ordres: any[] = [];
  gp.direct = { ordres, assistees: [ID] };
  const a0 = eng.apercuGrandPrix(m, gp.id, 0);
  if (!a0) { delete gp.direct; return 0; }
  const ids = Object.entries(a0.ecuries).filter(([, e]) => e === ID).map(([id]) => id);
  // D-309 : stratégie d'avant-course, la carte la mieux estimée (écart 0 s ; à égalité, la recommandée, première de la liste).
  if (cartes && mo) for (const id of ids) {
    const liste = eng.strategiesProposees(a0, id) as any[];
    if (!liste.length) continue;
    cartesVues++;
    const best = liste.reduce((a, b) => (b.ecartS < a.ecartS ? b : a));
    if (best === liste[0]) continue;
    const tp = eng.teamPrincipal(m, ID)?.id;
    if (!tp) continue;
    const r = eng.executerCommandeJoueur(mo, m, { type: 'course.strategie', auteur: tp, parametres: { ecurie: ID, grandPrix: gp.id, pilote: id, composes: best.composes, relais: best.relais } });
    if (r.ok) cartesChangees++; else console.error(`carte refusée : ${(r as any).motif ?? JSON.stringify(r)}`);
  }
  const vues = new Set<string>(); let acceptees = 0; const batterie = new Map<string, string>();
  for (let k = 0; k < a0.tours - 1; k++) {
    const a = eng.apercuGrandPrix(m, gp.id, k)!;
    for (const p of eng.propositionsCourse(a, ID)) {
      if (vues.has(p.cle)) continue;
      if (auChoix(p.type) && acceptees >= 4) continue;
      vues.add(p.cle);
      if (!p.recommande) continue;
      ordres.push({ tour: k + 1, pilote: p.pilote, ...p.ordre }); if (auChoix(p.type)) acceptees++;
    }
    if (batterieGeree) for (const id of ids) {
      const v = a.etat.voitures[id]; if (!v.enCourse) continue;
      const o = a.etat.ordre.filter((x: string) => a.etat.voitures[x].enCourse), i = o.indexOf(id);
      const av = i > 0 ? v.temps - a.etat.voitures[o[i - 1]].temps : Infinity, ar = o[i + 1] ? a.etat.voitures[o[i + 1]].temps - v.temps : Infinity;
      const voulu = av < 1 || ar < 1 ? 'agressive' : 'conservatrice';
      if (batterie.get(id) !== voulu) { ordres.push({ tour: k + 1, pilote: id, consignes: { batterie: voulu } }); batterie.set(id, voulu); }
    }
  }
  return ordres.length; // gp.direct reste : la vraie course (semaine du Grand Prix) applique ces ordres.
}

const sortie: unknown[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
  const usine = eng.motoristeDeUsine(m, ID)?.id;
  if (ASSISTE && usine) m.parametres[`moteur.effortImpose.${usine}`] = EFFORT;
  if (V !== 'IA') {
    eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: V } });
    const tp = eng.teamPrincipal(m, ID).id;
    for (const d of DOMAINES) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: V !== 'PASSIF' } });
  }
  const saisons: any[] = [];
  const vus = new Set<string>(); const courses2: any[] = []; const propVues = new Set<string>();
  let ordresTotal = 0, courses = 0;
  const debut = m.date.annee;
  while (m.date.annee < debut + S) {
    if (ASSISTE) {
      const gp = V === 'MOTEUR' ? undefined : (Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]).find((x) => !x.termine && x.saison === m.date.annee && x.semaine === m.date.semaine);
      if (gp) { ordresTotal += courseAssistee(m, gp, V === 'AVERTI', mo, V === 'ATTENTIF'); courses++; }
      // Cliente : signe tôt avec le meilleur moteur visible (niveau + rumeur de préparation), avant l'IA.
      if (!usine) {
        const offres = eng.offresMoteur(m, ID).filter((o: any) => o.places > 0);
        const gen = eng.generationAnnoncee(m);
        if (gen && offres.length && m.tables['ecuries'][ID].motoristeFutur?.generation !== gen.id && m.date.annee >= gen.annee - 2 && m.date.semaine >= 10) {
          const best = offres.sort((a: any, b: any) => (b.motoriste.niveau + b.rumeur) - (a.motoriste.niveau + a.rumeur))[0];
          const tp = eng.teamPrincipal(m, ID)?.id;
          if (tp) eng.executerCommandeJoueur(mo, m, { type: 'moteur.fournisseur', auteur: tp, parametres: { ecurie: ID, motoriste: best.motoriste.id } });
        }
      }
    }
    // 10/12 (1.77, D-302) : le joueur affecte lui-même ses ingénieurs de piste (l'IA ne le fait pas à sa place). Un joueur qui délègue
    // ou qui est attentif répond à la décision « pilote sans ingénieur » en prenant le meilleur ingénieur libre ; le joueur passif non.
    if (V !== 'IA' && V !== 'PASSIF') for (const p of eng.pilotesSansIngenieur(m, ID)) {
      const pris = new Set(eng.pilotesTitulaires(m).filter((t: any) => t.ecurie === ID).map((t: any) => eng.ingenieurDe(m, t.id)?.id).filter(Boolean));
      const choix = (eng.ingenieursPiste(m, ID) as any[]).filter((x) => !pris.has(x.id))
        .sort((a, b) => (b.competences.reglages + b.competences.analyse) - (a.competences.reglages + a.competences.analyse))[0];
      const tp = eng.teamPrincipal(m, ID)?.id;
      if (choix && tp) eng.executerCommandeJoueur(mo, m, { type: 'equipe.binome', auteur: tp, parametres: { ecurie: ID, pilote: p.id, ingenieur: choix.id } });
    }
    // D-304 (enquête délégation) : propositions de remplacement du personnel (D-216 B2) laissées par l'équipe déléguée. DELEGUE n'y
    // répond jamais (« sans réponse, rien ne change ») ; DELEGUE_OUI les accepte toutes, chaque semaine.
    const ecJ = m.tables['ecuries'][ID] as any;
    for (const pp of [...(ecJ?.propositionsPersonnel ?? [])]) {
      const cle = `${pp.annee}:${pp.poste}:${pp.personne}`;
      if (!propVues.has(cle)) propVues.add(cle);
      const tp = eng.teamPrincipal(m, ID)?.id;
      if (V === 'DELEGUE_OUI' && tp) eng.executerCommandeJoueur(mo, m, { type: 'personnel.proposition', auteur: tp, parametres: { ecurie: ID, poste: pp.poste, accepter: true } });
    }
    mo.avancerUneSemaine(m);
    // 03/12 (porteur : progression course par course) : chaque Grand Prix couru, places des deux pilotes, rang constructeurs après la
    // course et rang de la voiture sur le circuit.
    for (const gp of Object.values(eng.table(m, eng.TABLES.grandsPrix)) as any[]) {
      if (!gp.termine || vus.has(gp.id)) continue;
      vus.add(gp.id);
      const rs = gp.resultats.filter((r: any) => r.ecurie === ID);
      const s = eng.table(m, eng.TABLES.saisons)[`ssn_${gp.saison}`] as any;
      const cl = s ? [...s.constructeurs].sort((a: any, b: any) => b.points - a.points) : [];
      courses2.push({ saison: gp.saison, manche: gp.manche, positions: rs.map((r: any) => r.position), points: rs.reduce((a: number, r: any) => a + r.points, 0),
        rangVoiture: rs.length ? Math.min(...rs.map((r: any) => r.rangVoiture)) : null, rangConstructeurs: cl.findIndex((x: any) => x.ecurie === ID) + 1 });
    }
    if (m.date.semaine === 1) {
      const s = eng.table(m, eng.TABLES.saisons)[`ssn_${m.date.annee - 1}`] as any;
      if (s) {
        const i = s.constructeurs.findIndex((x: any) => x.ecurie === ID);
        const lp = s.pilotes.filter((x: any) => x.ecurie === ID);
        saisons.push({ annee: m.date.annee - 1, rang: i + 1, points: s.constructeurs[i]?.points ?? 0, podiums: lp.reduce((a: number, x: any) => a + (x.podiums ?? 0), 0), victoires: lp.reduce((a: number, x: any) => a + (x.victoires ?? 0), 0),
          treso: Math.round(eng.financesDe(m, ID)?.tresorerieMEUR ?? 0), joueur: m.joueur?.etat ?? null });
      }
    }
  }
  sortie.push({ graine: g, ecurie: ID, variante: V, saisons, ordresParCourse: courses ? ordresTotal / courses : 0, propositionsPersonnel: propVues.size, cartesVues, cartesChangees, courses: courses2, joueur: m.joueur?.etat ?? null });
  console.error(`graine ${g} terminée`);
}
console.log(JSON.stringify(sortie));
