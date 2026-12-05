// D-272 point 5 : prévu (au lancement, projet retiré pour reproduire l'écran avant le clic) contre conçu (fin de conception), toutes écuries.
import { resolve } from 'node:path';
const racine = resolve(process.argv[2] ?? '.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const C = await import(`${racine}/src/engine/systems/monoplaces/conception.ts`);
const { PIECES } = await import(`${racine}/src/engine/balance/monoplaces.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const N = Number(process.argv[3] ?? 3), SEM = Number(process.argv[4] ?? 40);
const L: any[] = [];
for (let g = 1; g <= N; g++) {
  const m = sc.creerMonde(g), mo = sc.creerMoteur();
  const suivi = new Map<string, any>(); const vus = new Set(Object.keys(m.evenements));
  for (let k = 0; k < SEM; k++) {
    mo.avancerUneSemaine(m);
    const T = eng.table(m, eng.TABLES.projetsConception) as any;
    for (const p of Object.values(T) as any[]) {
      if (p.recherche !== undefined) continue;
      const s = suivi.get(p.id);
      if (s) { s.heures = p.heures ?? 0; s.cfd = p.cfd ?? 0; s.fg = p.facteurGain ?? 1; s.bonus = p.bonusEfficacite ?? 0; s.defaut = p.defaut?.type ?? ''; s.baseFin = eng.piecesInstallees(m, p.ecurie).find((x: any) => x.type === p.type)?.efficacite; continue; }
      const e = (eng.table(m, eng.TABLES.ecuries) as any)[p.ecurie];
      delete T[p.id];
      const prevue = C.efficaciteAttendue(m, e, p.type, p.concept);
      const hp = C.ressourcesPrevues ? C.ressourcesPrevues(m, e, p.type, p.ambitieux ? 2 : 1).heures : NaN;
      T[p.id] = p;
      const base = eng.piecesInstallees(m, p.ecurie).find((x: any) => x.type === p.type)?.efficacite;
      suivi.set(p.id, { type: p.type, aero: PIECES[p.type].pole === 'aero', amb: !!p.ambitieux, prevue, base, hp, heures: p.heures ?? 0 });
    }
    for (const id of Object.keys(m.evenements)) {
      if (vus.has(id)) continue; vus.add(id);
      const ev = m.evenements[id] as any;
      if (ev.type === 'conception.terminee' && ev.contexte.conception && suivi.has(ev.contexte.projet)) {
        const s = suivi.get(ev.contexte.projet); L.push({ ...s, obtenue: ev.contexte.efficacite }); suivi.delete(ev.contexte.projet);
      }
    }
  }
}
(await import("node:fs")).writeFileSync(process.env.SORTIE ?? "/dev/null", JSON.stringify(L));
const { SOUFFLERIE } = await import(`${racine}/src/engine/balance/monoplaces.ts`);
for (const x of L) x.n = Math.min(SOUFFLERIE.variantesMax, 1 + Math.floor((x.cfd ?? 0) / SOUFFLERIE.cfdParVariante));
const st = (l: any[]) => { const gp = l.map((x) => x.prevue - x.base), go = l.map((x) => x.obtenue - x.base); return `n=${l.length} prévu ${moy0(gp).toFixed(2)} obtenu ${moy0(go).toFixed(2)} ratio ${(moy0(go)/moy0(gp)).toFixed(2)}`; };
const nb = L.filter((x) => x.aero && !x.amb && (x.baseFin === undefined || x.baseFin === x.base));
console.log('aéro normal, base inchangée :', st(nb));
for (const n of [1,2,3,4,5,6]) { const l = nb.filter((x) => x.n === n); if (l.length) console.log('  variantes', n, st(l)); }
console.log('  sans facteurGain/bonus/défaut :', st(nb.filter((x) => x.fg === 1 && !x.bonus && !x.defaut)));
console.log('  facteurGain≠1 :', st(nb.filter((x) => x.fg !== 1)), ' bonus :', st(nb.filter((x) => x.bonus)), ' défaut :', st(nb.filter((x) => x.defaut)));
function moy0(v: number[]) { return v.reduce((a, b) => a + b, 0) / Math.max(1, v.length); }
const moy = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
for (const [nom, f] of [['aéro normal', (x: any) => x.aero && !x.amb], ['aéro ambitieux', (x: any) => x.aero && x.amb], ['méca normal', (x: any) => !x.aero && !x.amb], ['méca ambitieux', (x: any) => !x.aero && x.amb]] as const) {
  const l = L.filter(f);
  const gp = l.map((x) => x.prevue - x.base), go = l.map((x) => x.obtenue - (x.baseFin ?? x.base));
  console.log(`${nom}: n=${l.length} gain prévu ${moy(gp).toFixed(2)} gain obtenu ${moy(go).toFixed(2)} ratio ${(moy(go) / moy(gp)).toFixed(2)} heures prévues ${moy(l.map((x) => x.hp)).toFixed(1)} reçues ${moy(l.map((x) => x.heures)).toFixed(1)} base changée ${l.filter((x) => x.baseFin !== undefined && x.baseFin !== x.base).length}`);
}
