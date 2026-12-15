/**
 * D-330 (audit v1.99.3, point 3a) — pourquoi « tout en ambitieuse » gagne-t-il ? Banc projet par projet.
 * Une écurie étudiée joue TOUJOURS ambitieux, JAMAIS ambitieux, ou laisse la politique de l'IA (mode « ia ») ; les autres écuries
 * gardent la politique de l'IA. Même mécanisme que `banc-ambitieuse.mts` (le projet neuf est retouché juste après son lancement :
 * durée et coût doublés ou divisés par deux), sans toucher au moteur.
 * Relevés : par saison (rang, points, indice, budget de pièces restant en semaine 50) et par projet terminé (pièce, ambitieux, réussi,
 * efficacité de la pièce montée au lancement, cible au lancement, efficacité obtenue, jours de conception, coût de conception).
 * Usage : npx tsx tools/banc-ambitieuse-projets.mts <écurie> <mode jamais|toujours|ia> <graine> <saisons> [réglages clé=valeur,…]
 *         → JSON sur la sortie standard. Réglages : paramètres de laboratoire du monde (ex. `pari.gainReussite=2.5`).
 */
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { depenser, enveloppeRestante } = await import(`${racine}/src/engine/systems/monoplaces/depenses.ts`);
const { piecesInstallees } = await import(`${racine}/src/engine/systems/monoplaces/physique.ts`);
const { PARI_EVOLUTION } = await import(`${racine}/src/engine/balance/monoplaces.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const [ID, MODE, G, S] = [process.argv[2]!, process.argv[3]!, Number(process.argv[4]), Number(process.argv[5] ?? 10)];

const PARAMS: Record<string, number> = Object.fromEntries((process.argv[6] ?? '').split(',').filter(Boolean).map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));
const m = sc.creerMonde(G), mo = sc.creerMoteur();
m.parametres = { ...(m.parametres ?? {}), ...PARAMS };
const e = m.tables['ecuries'][ID];
const vus = new Set<string>(Object.keys(m.tables['projetsConception'] ?? {}));
const vusEv = new Set<string>(Object.keys(m.evenements));
const suivis: Record<string, any> = {};
const projets: any[] = [];
const verdicts: any[] = []; // D-334 : verdicts en piste de l'écurie suivie
const saisons: any[] = [];
let budget50 = NaN, debutIndice = eng.indiceMoyen(m, e), fabrications = 0;
for (let w = 0; w < 52 * S + 1; w++) {
  mo.avancer(m, 1);
  for (const p of Object.values(m.tables['projetsConception'] ?? {}) as any[]) {
    if (vus.has(p.id)) continue;
    vus.add(p.id);
    if (p.ecurie !== ID) continue;
    if (p.fabricationJoursRestants !== undefined) { fabrications++; continue; }
    if (p.recherche !== undefined) continue;
    const k = PARI_EVOLUTION.facteurDuree;
    if (MODE === 'toujours' && !p.ambitieux) {
      p.ambitieux = true; p.joursRestants *= k; p.joursTotal *= k; depenser(m, ID, p.coutMEUR * (k - 1)); p.coutMEUR *= k;
    } else if (MODE === 'jamais' && p.ambitieux) {
      delete p.ambitieux; p.joursRestants /= k; p.joursTotal /= k; depenser(m, ID, -p.coutMEUR * (1 - 1 / k)); p.coutMEUR /= k;
    }
    const montee = (piecesInstallees(m, ID) as any[]).find((x) => x.type === p.type);
    suivis[p.id] = { type: p.type, ambitieux: !!p.ambitieux, annee: m.date.annee, semaine: m.date.semaine, base: montee?.efficacite ?? null,
      cible: p.cibleLancement ?? null, jours: p.joursTotal, cout: p.coutMEUR };
  }
  for (const id of Object.keys(m.evenements)) {
    if (vusEv.has(id)) continue; vusEv.add(id);
    const ev = m.evenements[id] as any;
    if (ev.type === 'conception.verdict' && ev.acteurs?.some((x: { id: string }) => x.id === ID)) verdicts.push({ annee: m.date.annee, semaine: m.date.semaine, type: ev.contexte.type, reussi: ev.contexte.reussi, retour: ev.contexte.retour });
    const pid = ev.contexte?.projet;
    if (!pid || !suivis[pid]) continue;
    if (ev.type === 'conception.pari_resultat') suivis[pid].reussi = !!ev.contexte.reussi;
    if (ev.type === 'conception.terminee') { projets.push({ ...suivis[pid], efficacite: ev.contexte.efficacite, fin: [m.date.annee, m.date.semaine] }); delete suivis[pid]; }
  }
  if (m.date.semaine === 50) budget50 = enveloppeRestante(m, ID);
  if (m.date.semaine === 1 && w > 0) {
    const sa = eng.saisonDe(m, m.date.annee - 1);
    if (sa) {
      const i = sa.constructeurs.findIndex((c: { ecurie: string }) => c.ecurie === ID);
      const fin = eng.indiceMoyen(m, e);
      saisons.push({ annee: m.date.annee - 1, rang: i + 1, points: sa.constructeurs[i]?.points ?? 0, indice: fin, gainIndice: fin - debutIndice, budget50, fabrications });
      debutIndice = fin; fabrications = 0;
    }
  }
}
console.log(JSON.stringify({ ecurie: ID, mode: MODE, graine: G, reglages: PARAMS, saisons, projets, verdicts }));
