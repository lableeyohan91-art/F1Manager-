// Point 9 de l'audit v1.74 : effet annoncé (écran, au lancement) contre effet conçu (fin de conception) et effet monté (gain sur la
// pièce que la voiture 1 portait au moment du montage), toutes écuries, par pôle. Arguments : graine de départ, nb graines, saisons, racine, sortie.
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';
const r = resolve(process.argv[5] ?? '.');
const eng: any = await import(`${r}/src/engine/index.ts`);
const C: any = await import(`${r}/src/engine/systems/monoplaces/conception.ts`);
const P: any = await import(`${r}/src/engine/systems/monoplaces/physique.ts`);
const B: any = await import(`${r}/src/engine/balance/monoplaces.ts`);
const { lireDonneesGrille2026 } = await import(`${r}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(r));
const [g0, ng, ns] = process.argv.slice(2).map(Number);
const L: any[] = [];
for (let g = g0; g < g0 + ng; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const suivi = new Map<string, any>(), parVersion = new Map<string, any>();
  const fin = m.date.annee + ns;
  let vus = new Set(Object.keys(m.evenements));
  while (m.date.annee < fin) {
    const T = eng.table(m, eng.TABLES.projetsConception) as any;
    for (const p of Object.values(T) as any[]) {
      if (p.recherche !== undefined || suivi.has(p.id) || !p.id.startsWith('prj_')) continue;
      const e = eng.table(m, eng.TABLES.ecuries)[p.ecurie];
      delete T[p.id]; // l'écran avant le clic : le projet n'existe pas encore
      const base = P.piecesInstallees(m, e.id).find((x: any) => x.type === p.type)?.efficacite ?? B.EFFICACITE_REFERENCE;
      const att = C.efficaciteAttendue(m, e, p.type, p.concept, !!p.ambitieux);
      const ref = C.referenceProjet ? C.referenceProjet(m, e, p.type).efficacite : base;
      const route = C.versionEnRoute ? !!C.versionEnRoute(m, e.id, p.type) : null;
      const res = B.PIECES[p.type].pole === 'aero' ? C.ressourcesPrevues(m, e, p.type) : { heures: 0, cfd: 0 };
      T[p.id] = p;
      suivi.set(p.id, { g, ecurie: e.id, type: p.type, pole: B.PIECES[p.type].pole, amb: !!p.ambitieux, joueur: !!e.pilotee, base0: base, annonce: att - ref, annonceMontee: att - base, route, hPrev: res.heures, cfdPrev: res.cfd });
    }
    // Efficacité portée par la voiture 1, par écurie et type, avant la semaine.
    const avant = new Map<string, number>();
    for (const e of eng.ecuriesActives(m)) for (const x of P.piecesInstallees(m, e.id, 1)) avant.set(e.id + '|' + x.type, x.efficacite);
    for (const p of Object.values(T) as any[]) { const s = suivi.get(p.id); if (s) { s.h = p.heures ?? 0; s.cfd = p.cfd ?? 0; } }
    mo.avancerUneSemaine(m);
    for (const [id, ev] of Object.entries(m.evenements) as any[]) {
      if (vus.has(id)) continue;
      if (ev.type === 'conception.terminee' && ev.contexte.conception) {
        const s = suivi.get(ev.contexte.projet); if (!s) continue;
        s.version = ev.contexte.version; s.eff = ev.contexte.efficacite; s.concu = ev.contexte.efficacite - s.base0;
        parVersion.set(s.ecurie + '|' + s.type + '|' + s.version, s); L.push(s);
      }
      if (ev.type === 'fabrication.montee' && ev.contexte.voiture === 1) {
        const ec = ev.acteurs.find((a: any) => a.role === 'ecurie')?.id;
        const s = parVersion.get(ec + '|' + ev.contexte.piece + '|' + ev.contexte.version);
        if (s && s.monte === undefined) { const prec = avant.get(ec + '|' + ev.contexte.piece); s.monte = prec === undefined ? null : s.eff - prec; s.ecartBase = prec === undefined ? null : prec - s.base0; }
      }
    }
    vus = new Set(Object.keys(m.evenements));
  }
}
writeFileSync(process.argv[6], JSON.stringify(L));
console.log(L.length, 'projets conçus');
