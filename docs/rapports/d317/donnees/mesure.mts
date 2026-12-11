// Pour chaque projet de conception de l'IA : effet annoncé au lancement (écran) contre effet obtenu à la fin de la conception.
// Arguments : graine de départ, nombre de graines, nombre de saisons, racine du dépôt, fichier JSON de sortie.
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const r = resolve(process.argv[5] ?? '.');
const eng = await import(`${r}/src/engine/index.ts`);
const C = await import(`${r}/src/engine/systems/monoplaces/conception.ts`);
const P = await import(`${r}/src/engine/systems/monoplaces/physique.ts`);
const B = await import(`${r}/src/engine/balance/monoplaces.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const [g0, ng, ns] = process.argv.slice(2).map(Number);
const lignes: any[] = [];
const temps = (m: any, e: any, type: string, eff: number, concept: number, circ: any[]) => C.ecartMoyen(C.avecPiece(m, e, type, eff, concept), circ);
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const suivis = new Map<string, any>(); const finis = new Set<string>();
  const fin = m.date.annee + ns;
  while (m.date.annee < fin) {
    const circ = C.circuitsAVenir(m);
    for (const p of Object.values(eng.table(m, eng.TABLES.projetsConception)) as any[]) {
      if (p.recherche || !p.id.startsWith('prj_')) continue;
      const e = eng.table(m, eng.TABLES.ecuries)[p.ecurie] as any;
      const inst = P.piecesInstallees(m, e.id).find((x: any) => x.type === p.type);
      const b = inst?.efficacite ?? B.EFFICACITE_REFERENCE, cible = C.cibleProjet(m, e, p.type);
      if (!suivis.has(p.id)) {
        const pole = B.PIECES[p.type].pole;
        const reg = (Object.values(eng.table(m, eng.TABLES.reglements)) as any[]).find((x) => x.statut === 'en_vigueur');
        const t0 = C.ecartMoyen(P.parametresVoiture(m, e), circ);
        const aA = C.efficaciteAttendue(m, e, p.type, p.concept, !!p.ambitieux), aN = C.efficaciteAttendue(m, e, p.type, p.concept, false);
        suivis.set(p.id, { id: p.id, graine: g, ecurie: e.id, amb: !!p.ambitieux, type: p.type, annee: m.date.annee, semaine: m.date.semaine, age: reg ? m.date.annee - reg.debut : null,
          concept: p.concept, base0: b, cible0: cible, annonce: aA - b, annonceNormale: aN - b, esperance: C.esperancePari(m, e.id, pole), chance: C.chancePari(m, e.id, pole), multReussite: C.gainReussitePari(m),
          jours: p.joursTotal, cout: p.coutMEUR, tAnnonce: temps(m, e, p.type, aA, p.concept, circ) - t0, tAnnonceNormale: temps(m, e, p.type, aN, p.concept, circ) - t0 });
      }
      Object.assign(suivis.get(p.id), { base1: b, cible1: cible });
    }
    mo.avancerUneSemaine(m);
    for (const ev of eng.evenementsDeType(m, 'conception.pari_resultat') as any[]) { const s = suivis.get(ev.contexte.projet); if (s) s.reussi = ev.contexte.reussi; }
    for (const ev of eng.evenementsDeType(m, 'conception.terminee') as any[]) {
      const id = ev.contexte.projet; if (finis.has(id) || !suivis.has(id) || !ev.contexte.conception) continue;
      finis.add(id); const s = suivis.get(id); suivis.delete(id);
      const e = eng.table(m, eng.TABLES.ecuries)[s.ecurie] as any;
      const circ2 = C.circuitsAVenir(m); const t0 = C.ecartMoyen(P.parametresVoiture(m, e), circ2);
      s.gain = ev.contexte.efficacite - s.base1; s.tReel = temps(m, e, s.type, ev.contexte.efficacite, s.concept, circ2) - t0;
      // Même état (fin) et mêmes circuits pour l'annonce et le résultat : seule l'efficacité diffère.
      s.tAnnonceFin = temps(m, e, s.type, s.base1 + s.annonce, s.concept, circ2) - t0; s.tAnnonceNormaleFin = temps(m, e, s.type, s.base1 + s.annonceNormale, s.concept, circ2) - t0;
      s.semainesReelles = (m.date.annee - s.annee) * 52 + m.date.semaine - s.semaine;
      lignes.push(s);
    }
  }
}
writeFileSync(process.argv[6], JSON.stringify(lignes));
console.log(lignes.length, 'projets');
