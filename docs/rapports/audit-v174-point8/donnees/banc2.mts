// Point 8 de l'audit v1.74 : que rapporte le programme de compréhension à une écurie ?
// Monde de base : personne ne lance le programme (seuil IA relevé). Pour chaque écurie, deux suites identiques à partir de la semaine 1
// (après le tirage du déficit) : sans programme, et avec le programme lancé dès la semaine 1 (comme un joueur). On compare ses points
// constructeurs et son rang en fin de saison. Arguments : racine, graine, annéeDécalage (0 = 2026 réforme, 1 = 2027), sortie.
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const r = resolve(process.argv[2]);
const eng: any = await import(`${r}/src/engine/index.ts`);
const C: any = await import(`${r}/src/engine/systems/monoplaces/conception.ts`);
const B: any = await import(`${r}/src/engine/balance/monoplaces.ts`);
const J: any = await import(`${r}/src/engine/systems/joueur/index.ts`);
const H: any = await import(`${r}/src/engine/systems/humain/decision.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const g = Number(process.argv[3]), dec = Number(process.argv[4]);
B.PROGRAMME_COMPREHENSION.seuilIA = 99; // personne ne le lance seul
const m0 = sc.creerMonde(g), mo0 = sc.creerMoteur();
const an = m0.date.annee + dec;
while (!(m0.date.annee === an && m0.date.semaine >= 2)) mo0.avancerUneSemaine(m0);
const base = eng.serialiser(m0);
const voit = (m: any, id: string) => (Object.values(eng.table(m, eng.TABLES.voitures)) as any[]).find((v) => v.ecurie === id);
const fin = (m: any, id: string, mo: any) => {
  let s: any; let semaines = 0, defMoy = 0;
  while (m.date.annee === an) { defMoy += voit(m, id)?.deficitComprehension ?? 0; semaines++; mo.avancerUneSemaine(m); }
  s = eng.table(m, eng.TABLES.saisons)['ssn_' + an];
  const i = s.constructeurs.findIndex((x: any) => x.ecurie === id);
  // Saison suivante : effet différé (soufflerie et argent retirés aux évolutions).
  while (m.date.annee === an + 1) mo.avancerUneSemaine(m);
  const s2 = eng.table(m, eng.TABLES.saisons)['ssn_' + (an + 1)];
  const i2 = s2.constructeurs.findIndex((x: any) => x.ecurie === id);
  return { points: s.constructeurs[i].points, rang: i + 1, defMoy: defMoy / semaines, points2: s2.constructeurs[i2]?.points ?? 0, rang2: i2 + 1 };
};
const L: any[] = [];
for (const e of eng.ecuriesActives(m0) as any[]) {
  const d0 = voit(m0, e.id)?.deficitComprehension ?? 0, est = voit(m0, e.id)?.deficitEstime ?? 0;
  const mA = eng.deserialiser(base), moA = sc.creerMoteur();
  const sans = fin(mA, e.id, moA);
  const mB = eng.deserialiser(base), moB = sc.creerMoteur();
  const tp = H.teamPrincipal(mB, e.id);
  const res = J.executerCommandeJoueur(moB, mB, { type: 'comprehension.programme', auteur: tp.id, parametres: { ecurie: e.id, actif: true } });
  const avec = res.ok ? fin(mB, e.id, moB) : null;
  // semaines payées
  L.push({ g, an, ecurie: e.id, d0, est, ok: res.ok, raison: res.ok ? '' : res.motif, sans, avec });
  console.error(g, an, e.id, d0, res.ok, sans.points, avec?.points);
}
writeFileSync(process.argv[5], JSON.stringify(L));
