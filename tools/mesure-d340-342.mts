/**
 * Mesure spécifique D-340 (note casse), D-341 (ingénieurs lot 3) et D-342 (mentor, pilote de référence).
 * Usage : npx tsx tools/mesure-d340-342.mts <racine du dépôt> <graines> <saisons> <sortie.json> [param=valeur ...]
 * La même commande tourne sur l'ancienne version (référence) : les indicateurs absents y valent 0.
 */
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

const [racineArg, gArg, sArg, sortie, ...prm] = process.argv.slice(2);
const racine = resolve(racineArg ?? '.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const { niveauCarriere } = await import(`${racine}/src/engine/systems/carriere/profil.ts`);
const parametres: Record<string, number> = Object.fromEntries(prm.map((x) => { const [k, v] = x.split('='); return [k!, Number(v)]; }));

type P = { id: string; statut: string; poste: string; ecurie?: string; anneeNaissance: number; competences: Record<string, number>; carriere?: { experience?: { gp: number }; mentor?: string; saisonsF1: number } };
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const nG = Number(gArg ?? 4), nS = Number(sArg ?? 5);

const acc = {
  gpPilotes: { debutant: 0, apprenti: 0, confirme: 0 }, accidents: { debutant: 0, apprenti: 0, confirme: 0 },
  recruesRiches: [] as number[], recruesPauvres: [] as number[], ageRecruesRiches: [] as number[], ageRecruesPauvres: [] as number[],
  debutantsRiches: 0, debutantsPauvres: 0,
  signaturesDS: 0, suitPilote: 0, suitRefuse: 0, suitReussi: 0, propositionsJoueur: 0, promotions: 0,
  mentoratsDebut: 0, mentoratsFin: 0, mentoratsActifs: [] as number[],
  progJeunesAvec: [] as number[], progJeunesSans: [] as number[],
  erreurEstimation: [] as number[], incidentsSaison: [] as number[],
  champions: [] as string[],
};

const pers = (m: any) => Object.values(m.tables['personnes']) as P[];
for (let g = 1; g <= nG; g++) {
  const m = sc.creerMonde(g);
  m.parametres = { ...(m.parametres ?? {}), ...parametres };
  const mo = sc.creerMoteur();
  for (let s = 0; s < nS; s++) {
    const annee = m.date.annee;
    // Début de saison : expérience, écuries, postes, binômes, niveau des jeunes.
    const exp = new Map(pers(m).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire').map((p) => [p.id, p.carriere?.experience?.gp ?? 0]));
    const postes = new Map(pers(m).map((p) => [p.id, p.poste]));
    const ecuries = new Map(pers(m).map((p) => [p.id, p.ecurie]));
    const binomes = Object.values(m.tables['ecuries']).flatMap((e: any) => Object.entries(e.binomes ?? {}).map(([pi, ing]) => ({ pi, ing: ing as string, e: e.id })));
    const jeunes = new Map(pers(m).filter((p) => p.statut === 'actif' && p.poste === 'pilote_titulaire' && annee - p.anneeNaissance <= 24).map((p) => [p.id, niveauCarriere(p)]));
    const nEv0 = Object.keys(m.evenements).length;
    while (m.date.annee === annee) mo.avancerUneSemaine(m);
    // Fin de saison : accidents par expérience (au début de saison).
    let inc = 0;
    for (const gp of Object.values(m.tables['grandsprix']) as any[]) {
      if (gp.saison !== annee || !gp.termine) continue;
      for (const r of gp.resultats ?? []) {
        const e = exp.get(r.pilote); if (e === undefined) continue;
        const cl = e < 20 ? 'debutant' : e < 66 ? 'apprenti' : 'confirme';
        acc.gpPilotes[cl]++;
        if (r.abandon === 'incident') { acc.accidents[cl]++; inc++; }
      }
    }
    acc.incidentsSaison.push(inc);
    // Recrues de la nouvelle saison (titulaires arrivés dans une écurie), par budget.
    const ecs = (Object.values(m.tables['ecuries']) as any[]).filter((e) => e.statut === 'active').sort((a, b) => b.budgetMEUR - a.budgetMEUR);
    const riches = new Set(ecs.slice(0, 3).map((e) => e.id)), pauvres = new Set(ecs.slice(-3).map((e) => e.id));
    for (const p of pers(m)) {
      if (p.statut !== 'actif' || p.poste !== 'pilote_titulaire' || !p.ecurie) continue;
      if (postes.get(p.id) === 'pilote_titulaire' && ecuries.get(p.id) === p.ecurie) continue;
      const reg = p.competences['regularite'] ?? 10, age = m.date.annee - p.anneeNaissance, deb = (p.carriere?.experience?.gp ?? 0) < 20;
      if (riches.has(p.ecurie)) { acc.recruesRiches.push(reg); acc.ageRecruesRiches.push(age); if (deb) acc.debutantsRiches++; }
      if (pauvres.has(p.ecurie)) { acc.recruesPauvres.push(reg); acc.ageRecruesPauvres.push(age); if (deb) acc.debutantsPauvres++; }
    }
    // Événements de la saison.
    const evs = Object.entries(m.evenements).slice(nEv0).map(([, ev]) => ev as any);
    acc.signaturesDS += evs.filter((e) => e.type === 'marche.signature' && String(e.texte ?? '').includes('comme directeur sportif')).length;
    acc.suitPilote += evs.filter((e) => e.type === 'ingenieur.suit_pilote').length;
    acc.suitRefuse += evs.filter((e) => e.type === 'ingenieur.suit_pilote_refuse').length;
    acc.propositionsJoueur += evs.filter((e) => e.type === 'personnel.proposition' && e.contexte?.suitPilote).length;
    acc.mentoratsDebut += evs.filter((e) => e.type === 'carriere.mentorat_debut').length;
    acc.mentoratsFin += evs.filter((e) => e.type === 'carriere.mentorat_fin').length;
    // Ingénieur qui a vraiment suivi : ancien binôme réuni dans une autre écurie.
    const parId = new Map(pers(m).map((p) => [p.id, p]));
    for (const b of binomes) { const pi = parId.get(b.pi), ing = parId.get(b.ing); if (pi?.ecurie && pi.ecurie !== b.e && ing?.ecurie === pi.ecurie && ing.poste === 'ingenieur_piste') acc.suitReussi++; }
    acc.promotions += pers(m).filter((p) => p.poste === 'directeur_sportif' && postes.get(p.id) === 'ingenieur_piste').length;
    acc.mentoratsActifs.push(pers(m).filter((p) => p.statut === 'actif' && p.poste.startsWith('pilote') && p.carriere?.mentor).length);
    for (const [id, n0] of jeunes) { const p = parId.get(id); if (!p) continue; (p.carriere?.mentor ? acc.progJeunesAvec : acc.progJeunesSans).push(niveauCarriere(p) - n0); }
    for (const pc of Object.values(m.tables['pieces'] ?? {}) as any[]) if (pc.saison === annee && pc.estimee !== undefined) acc.erreurEstimation.push(Math.abs(pc.estimee - pc.efficacite));
    const sai = eng.saisonDe(m, annee); if (sai?.pilotes?.[0]) acc.champions.push(`${g}:${annee}:${sai.pilotes[0].ecurie}`);
  }
  process.stderr.write(`graine ${g} faite\n`);
}
const moy = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const res = {
  graines: nG, saisons: nS, parametres,
  tauxAccidentParGP: Object.fromEntries((['debutant', 'apprenti', 'confirme'] as const).map((k) => [k, r3(acc.accidents[k] / Math.max(1, acc.gpPilotes[k]))])),
  departsParClasse: acc.gpPilotes, accidentsParSaison: r3(moy(acc.incidentsSaison)),
  recrues: { regulariteRiches: r3(moy(acc.recruesRiches)), regularitePauvres: r3(moy(acc.recruesPauvres)), ageRiches: r3(moy(acc.ageRecruesRiches)), agePauvres: r3(moy(acc.ageRecruesPauvres)), nRiches: acc.recruesRiches.length, nPauvres: acc.recruesPauvres.length, debutantsRiches: acc.debutantsRiches, debutantsPauvres: acc.debutantsPauvres },
  ingenieurs: { veulentSuivre: acc.suitPilote, refusIA: acc.suitRefuse, propositionsJoueur: acc.propositionsJoueur, binomesReunis: acc.suitReussi, signaturesDirecteurSportif: acc.signaturesDS, promotionsDirecteurSportif: acc.promotions },
  mentorat: { debuts: acc.mentoratsDebut, fins: acc.mentoratsFin, actifsParSaison: r3(moy(acc.mentoratsActifs)), progressionJeunesAvecMentor: r3(moy(acc.progJeunesAvec)), nAvec: acc.progJeunesAvec.length, progressionJeunesSans: r3(moy(acc.progJeunesSans)), nSans: acc.progJeunesSans.length },
  erreurEstimationMoyenne: r3(moy(acc.erreurEstimation)), piecesEstimees: acc.erreurEstimation.length,
  champions: acc.champions,
};
writeFileSync(sortie!, JSON.stringify(res, null, 2));
console.log(JSON.stringify(res, null, 2));
