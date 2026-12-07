/**
 * Comparaison de stratégies d'arrêt à Yas Marinna (06/12/2026, à la demande du porteur, après le GP réel d'Abou Dabi).
 * Le circuit n'est pas au calendrier 2026 (rotation) : la dernière manche de la saison est déplacée à Yas Marinna dans ce banc seulement.
 * Pour chaque graine, la même course est rejouée avec la même stratégie imposée aux deux pilotes d'une écurie (par la commande
 * `course.strategie`, comme le joueur), les autres écuries gardant celle de leur stratège. Usage :
 *   npx tsx tools/yas-marina-strategies.mts [graines=8] [écurie=eq_mclaren]
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const balC = await import(`${racine}/src/engine/balance/course.ts`);
// Variantes de diagnostic : STRAT_<clé>=valeur modifie STRATEGIES_VARIEES (ex. STRAT_parArretOffensif=0).
for (const [k, v] of Object.entries(process.env)) if (k.startsWith('STRAT_')) (balC.STRATEGIES_VARIEES as Record<string, unknown>)[k.slice(6)] = Number(v);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const ng = Number(process.argv[2] ?? 8), ecurie = process.argv[3] ?? 'eq_mclaren';
const fr = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
type Strat = { composes: string[]; parts: number[] } | null;
// Longueur des relais en part de la course (arrondie au tour, le dernier relais prend le reste).
const STRATS: Record<string, Strat> = {
  'stratège de l\'équipe': null,
  '1 arrêt tôt (tendre puis dur)': { composes: ['tendre', 'dur'], parts: [0.33] },
  '1 arrêt classique (moyen puis dur)': { composes: ['moyen', 'dur'], parts: [0.45] },
  '1 arrêt décalé (dur long puis moyen)': { composes: ['dur', 'moyen'], parts: [0.65] },
  '2 arrêts (tendre, moyen, tendre)': { composes: ['tendre', 'moyen', 'tendre'], parts: [0.27, 0.36] },
};
// PLANS='{"nom": {"composes": [...], "parts": [...]}, ...}' remplace les plans imposés (le stratège de l'équipe reste en tête).
if (process.env.PLANS) { for (const k of Object.keys(STRATS)) if (STRATS[k]) delete STRATS[k]; Object.assign(STRATS, JSON.parse(process.env.PLANS)); }
const res: Record<string, { place: number[]; ecartS: number[] }> = {};
const parCas: Record<string, Record<string, number[]>> = {};
const nCas: Record<string, number> = {};
const vuEquipe: Record<string, number> = {};
for (let g = 1; g <= ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  mo.avancer(m, 2);
  const gps = (Object.values(m.tables['grandsprix']) as any[]).sort((a, b) => a.manche - b.manche);
  const der = gps[gps.length - 1]; der.circuit = process.env.CIRCUIT ?? 'cir_yasmarina';
  let a0: any = null;
  for (let s = 0; s < 80 && !a0; s++) { if (der.termine) break; a0 = eng.apercuGrandPrix(m, der.id, 0); if (!a0) mo.avancer(m, 1); }
  if (!a0) { process.stderr.write(`graine ${g} : course introuvable\n`); continue; }
  const tours = a0.tours as number;
  const nos = (a0.partants as { id: string }[]).map((p) => p.id).filter((id) => (a0.ecuries as Record<string, string>)[id] === ecurie);
  const tp = eng.teamPrincipal(m, ecurie)!.id;
  for (const [nom, st] of Object.entries(STRATS)) {
    for (const id of nos) {
      let parametres: Record<string, unknown> = { grandPrix: der.id, ecurie, pilote: id, composes: null };
      if (st) { const relais = st.parts.map((p) => Math.round(p * tours)); relais.push(tours - relais.reduce((x, y) => x + y, 0)); parametres = { ...parametres, composes: st.composes, relais }; }
      const r = mo.commandes.executer(m, { type: 'course.strategie', auteur: tp, source: 'exterieur', parametres });
      if (!r.ok) throw new Error(`${nom} : ${JSON.stringify(r)}`);
    }
    const fin = eng.apercuGrandPrix(m, der.id, tours)!;
    const ordre = (fin.etat.ordre as string[]).filter((id) => fin.etat.voitures[id].enCourse);
    const tete = fin.etat.voitures[ordre[0]!].temps as number;
    const x = (res[nom] ??= { place: [], ecartS: [] });
    const sec = !(fin.etat.departPluie || (fin.etat.changementsMeteo ?? []).length);
    const cas = !sec ? 'pluie' : (fin.etat.neutralisations ?? []).length ? 'sec, avec voiture de sécurité ou VSC' : 'sec, sans neutralisation';
    if (!st) nCas[cas] = (nCas[cas] ?? 0) + 1;
    const y = ((parCas[cas] ??= {})[nom] ??= []);
    for (const id of nos) { const ov = ordre.includes(id) ? ordre.indexOf(id) + 1 : ordre.length + 1; y.push(ov); }
    for (const id of nos) {
      const v = fin.etat.voitures[id];
      x.place.push(ordre.includes(id) ? ordre.indexOf(id) + 1 : ordre.length + 1);
      if (v.enCourse) x.ecartS.push(v.temps - tete);
      if (!st) { const k = (v.composes ?? []).join(' → '); vuEquipe[k] = (vuEquipe[k] ?? 0) + 1; }
    }
  }
  process.stderr.write(`graine ${g} faite (${tours} tours)\n`);
}
const moy = (x: number[]) => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length);
const out = [`# Stratégies à Yas Marinna — ${ng} graines, écurie ${ecurie} (ses deux pilotes)`, '', '| Stratégie | Place moyenne | Écart au vainqueur (s) |', '| --- | --- | --- |'];
for (const [nom, x] of Object.entries(res)) out.push(`| ${nom} | ${fr(moy(x.place))} | ${fr(moy(x.ecartS), 1)} |`);
out.push('', '## Place moyenne selon la course', '', `| Stratégie | ${Object.keys(parCas).map((c) => `${c} (${nCas[c] ?? 0} courses)`).join(' | ')} |`, `| --- |${Object.keys(parCas).map(() => ' --- |').join('')}`);
for (const nom of Object.keys(STRATS)) out.push(`| ${nom} | ${Object.keys(parCas).map((c) => fr(moy(parCas[c]![nom] ?? []))).join(' | ')} |`);
out.push('', 'Pneus choisis par le stratège de l\'équipe (nombre de pilotes) :', ...Object.entries(vuEquipe).sort((a, b) => b[1] - a[1]).map(([k, n]) => `- ${k} : ${n}`));
console.log(out.join('\n'));
