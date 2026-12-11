/**
 * D-280 (lot 3 des duels) — joueur simulé qui se sert du panneau de duel. Usage :
 *   npx tsx tools/banc-joueur-duel.mts [graines=4] [courses=8] [écurie=eq_alpine]
 * Pour chaque course, la même course est jouée trois fois par l'écurie choisie (mêmes graines, même monde) :
 *  - « pilote » : aucun choix, le pilote décide (référence) ;
 *  - « lecteur » : à chaque tour de duel, le joueur regarde ce que l'adversaire a joué au tour d'avant et choisit ce qui le contre
 *    (table DUEL2.face), par la commande du panneau (`course.ordre`, `duelTour`) ;
 *  - « hasard » : un choix au hasard à chaque tour de duel (flux déterministe propre au banc) ;
 *  - « attaque » / « defense » (variable STYLES) : le lecteur, mais dans un seul rôle, pour isoler l'attaque et la défense.
 * La course est rejouée tour par tour (aperçu) pour décider comme un joueur qui regarde : rien n'est écrit dans le monde, seuls les
 * ordres le sont ; le résultat est lu dans l'aperçu du dernier tour.
 */
import { resolve } from 'node:path';
const racine = resolve(process.env.RACINE ?? '.');
const eng = await import(`${racine}/src/engine/index.ts`);
const piste = await import(`${racine}/src/engine/systems/saison/course-piste.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const bal = await import(`${racine}/src/engine/balance/course.ts`);
if (process.env.HABITUDE !== undefined) bal.DUEL2.habitude = Number(process.env.HABITUDE);
// Variantes de calage : DUEL2_<clé>=valeur (ex. DUEL2_bonusGagnant=0.5).
for (const [k, v] of Object.entries(process.env)) if (k.startsWith('DUEL2_')) (bal.DUEL2 as Record<string, unknown>)[k.slice(6)] = Number(v);
const variante = Object.entries(process.env).filter(([k]) => k.startsWith('DUEL2_')).map(([k, v]) => `${k.slice(6)} ${v}`).join(', ');
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ng = Number(process.argv[2] ?? 4), nc = Number(process.argv[3] ?? 8), ecurie = process.argv[4] ?? 'eq_alpine';
// STYLES=pilote,lecteur,attaque,defense : « attaque » et « defense » lisent l'adversaire dans un seul rôle (l'autre est laissé au pilote).
const STYLES = (process.env.STYLES ?? 'pilote,lecteur,hasard').split(',') as Style[];
const fr = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
const PLANS = ['freinage', 'croisement', 'pression', 'tout_donner'] as const, REPS = ['couvrir', 'sortie', 'rythme', 'batterie'] as const;
type Style = 'pilote' | 'lecteur' | 'hasard' | 'attaque' | 'defense' | 'unefois' | 'garde';
type Gp = { id: string; termine: boolean; manche: number; direct?: { ordres: unknown[] } };

/** Petit générateur déterministe pour le joueur « hasard » (hors moteur). */
const hasard = (cle: string) => { let h = 2166136261; for (const c of cle) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000; };

function jouer(m: any, mo: any, gp: Gp, nos: string[], tp: string, style: Style, tours: number) {
  const sauve = gp.direct ? JSON.parse(JSON.stringify(gp.direct)) : undefined;
  let choix = 0, clics = 0; const garde = new Map<string, string>();
  const envoyer = (id: string, t: number, duelTour: Record<string, unknown>) => {
    const r = mo.commandes.executer(m, { type: 'course.ordre', auteur: tp, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie, pilote: id, tour: t + 1, duelTour } });
    if (r.ok) choix++; else throw new Error(r.motif);
  };
  if (style !== 'pilote') for (let t = 1; t < tours; t++) {
    const a = eng.apercuGrandPrix(m, gp.id, t)!;
    const ordre = a.etat.ordre as string[];
    for (const id of nos) {
      const v = a.etat.voitures[id], i = ordre.indexOf(id);
      if (!v?.enCourse) continue;
      const duelTour: Record<string, string> = {};
      if (i > 0 && eng.enDuelDe(v) && style !== 'defense') {
        const adv = a.etat.voitures[ordre[i - 1]!];
        if (style === 'hasard') duelTour['plan'] = PLANS[Math.floor(hasard(`${gp.id}|${id}|P${t}`) * 4)]!;
        else {
          const k = `${id}|A|${ordre[i - 1]}`, g0 = garde.get(k);
          let c: string | undefined = adv.derniereReponse ? (['freinage', 'croisement', 'tout_donner'] as const).filter((p) => p !== 'tout_donner' || v.reserve >= 2)
            .sort((x, y) => piste.effetFaceAFace(y, adv.derniereReponse) - piste.effetFaceAFace(x, adv.derniereReponse))[0]! : undefined;
          if (style === 'unefois' && g0) c = g0 === 'tout_donner' && v.reserve < 2 ? undefined : g0;
          if (c && style === 'garde') { if (c !== g0) { clics++; garde.set(k, c); envoyer(id, t, { plan: c, garder: true, adversaire: ordre[i - 1] }); } }
          else if (c) { duelTour['plan'] = c; if (c !== g0) clics++; garde.set(k, c); }
        }
      }
      const derriere = ordre[i + 1], vd = derriere ? a.etat.voitures[derriere] : undefined;
      if (vd?.enCourse && eng.enDuelDe(vd) && style !== 'attaque') {
        if (style === 'hasard') duelTour['reponse'] = REPS[Math.floor(hasard(`${gp.id}|${id}|R${t}`) * 4)]!;
        else {
          const k = `${id}|D|${derriere}`, g0 = garde.get(k);
          let c: string | undefined = vd.dernierPlan && vd.dernierPlan !== 'pression' ? [...REPS].sort((x, y) => piste.effetFaceAFace(vd.dernierPlan, x) - piste.effetFaceAFace(vd.dernierPlan, y))[0]! : undefined;
          if (style === 'unefois' && g0) c = g0;
          if (c && style === 'garde') { if (c !== g0) { clics++; garde.set(k, c); envoyer(id, t, { reponse: c, garder: true, adversaire: derriere }); } }
          else if (c) { duelTour['reponse'] = c; if (c !== g0) clics++; garde.set(k, c); }
        }
      }
      if (Object.keys(duelTour).length) {
        const r = mo.commandes.executer(m, { type: 'course.ordre', auteur: tp, source: 'exterieur', parametres: { grandPrix: gp.id, ecurie, pilote: id, tour: t + 1, duelTour } });
        if (r.ok) choix++;
      }
    }
  }
  const fin = eng.apercuGrandPrix(m, gp.id, tours)!;
  const ordre = (fin.etat.ordre as string[]).filter((id) => fin.etat.voitures[id].enCourse);
  const places = nos.map((id) => (ordre.includes(id) ? ordre.indexOf(id) + 1 : ordre.length + 1));
  const PTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
  // On remet les ordres comme avant : la variante suivante rejoue la même course.
  if (sauve) gp.direct = sauve; else delete gp.direct;
  return { place: places.reduce((x, y) => x + y, 0) / places.length, pts: places.reduce((x, p) => x + (PTS[p - 1] ?? 0), 0), choix, clics };
}

const res: Record<string, { place: number[]; pts: number[]; choix: number[]; clics: number[] }> = {};
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  for (let k = 0; k < nc; k++) {
    let gp: Gp | undefined;
    for (let s = 0; s < 60 && !gp; s++) {
      gp = (Object.values(m.tables['grandsprix']) as Gp[]).filter((x) => !x.termine).sort((a, b) => a.manche - b.manche)[0];
      if (!gp || !eng.apercuGrandPrix(m, gp.id, 0)) { gp = undefined; mo.avancer(m, 1); }
    }
    if (!gp) break;
    const tours = eng.apercuGrandPrix(m, gp.id, 0)!.tours;
    const nos = (eng.apercuGrandPrix(m, gp.id, 0)!.partants as { id: string }[]).map((p) => p.id).filter((id) => (eng.apercuGrandPrix(m, gp!.id, 0)!.ecuries as Record<string, string>)[id] === ecurie);
    const tp = eng.teamPrincipal(m, ecurie)!.id;
    for (const style of STYLES) {
      const r = jouer(m, mo, gp, nos, tp, style, tours);
      const x = (res[style] ??= { place: [], pts: [], choix: [], clics: [] }); x.place.push(r.place); x.pts.push(r.pts); x.choix.push(r.choix); x.clics.push(r.clics);
    }
    mo.avancer(m, 1);
    process.stderr.write(`graine ${g}, course ${k + 1}\n`);
  }
}
const moy = (x: number[]) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
const ecartType = (x: number[]) => { const mu = moy(x); return Math.sqrt(moy(x.map((v) => (v - mu) ** 2))); };
const out = [`# Joueur simulé avec le panneau de duel — ${ng} graines × ${nc} courses, écurie ${ecurie}, habitude ${bal.DUEL2.habitude}${variante ? `, ${variante}` : ''}`, '',
  'Place moyenne des deux pilotes à l\'arrivée (plus petit = mieux ; un abandon compte comme une place après la dernière). Points : barème 25-18-15… des deux pilotes.', '',
  '| Joueur | Choix donnés par course | Clics si le choix est gardé | Place moyenne | Écart contre « pilote » | Points par course | Écart de points |', '| --- | --- | --- | --- | --- | --- | --- |'];
const ref = res['pilote']!;
for (const [nom, x] of Object.entries(res)) {
  const d = x.place.map((p, i) => p - ref.place[i]!);
  out.push(`| ${nom} | ${fr(moy(x.choix), 1)} | ${fr(moy(x.clics), 1)} | ${fr(moy(x.place))} | ${moy(d) >= 0 ? '+' : ''}${fr(moy(d))} (± ${fr(ecartType(d) / Math.sqrt(d.length))}) | ${fr(moy(x.pts), 1)} | ${moy(x.pts) - moy(ref.pts) >= 0 ? '+' : ''}${fr(moy(x.pts) - moy(ref.pts), 1)} |`);
}
out.push('', '« ± » : erreur type de l\'écart moyen (course par course, mêmes graines).');
console.log(out.join('\n'));
