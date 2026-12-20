/**
 * D-343 — diagnostic : l'écurie Audy, tout délégué, en retirant au directeur technique délégué une de ses décisions à la fois
 * (interrupteurs `diag.*`, présents seulement dans cette copie jetable du dépôt). Mesure indicative (D-120).
 * Usage : npx tsx tools/diagnostic-d343.mts <graines> <saisons> <sortie.json> <variante,...>
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const racine = resolve('.');
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const [gArg, sArg, sortie, vArg] = process.argv.slice(2);
const NG = Number(gArg ?? 6), NS = Number(sArg ?? 10);
const ID = process.env.ECURIE ?? 'eq_audi';
const VARIANTES: Record<string, Record<string, number>> = {
  D: {},
  choixAssistant: { 'diag.assistant': 1 },
  sansRecherche: { 'diag.sansRecherche': 1 },
  sansRythme: { 'diag.sansRythme': 1 },
  sansInstallations: { 'diag.sansInstallations': 1 },
  sansArchitecture: { 'diag.sansArchitecture': 1 },
  sansReserve: { 'diag.sansReserve': 1 },
  sansMoteur: { 'diag.sansMoteur': 1 },
  sansArchiSeule: { 'diag.sansArchiSeule': 1 },
  // D-344 : joueur qui suit l'assistant corrigé (conseil de recherche) et ne répond pas aux décisions moteur (choix du DT après le délai).
  suitAssistant: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1 },
  suitAssistantSansArchi: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1, 'diag.sansArchiSeule': 1 },
  sA_rythme: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1 },
  sA_moteurIA: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1 },
  sA_installations: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1 },
  sA_reserve: { 'diag.assistant': 1, 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansMoteur': 1 },
  sA_rechercheDT: { 'diag.assistant': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1 },
  sA_piecesDT: { 'diag.rechercheAssistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansReserve': 1, 'diag.sansMoteur': 1 },
  commeAssistant: { 'diag.assistant': 1, 'diag.sansRecherche': 1, 'diag.sansRythme': 1, 'diag.sansInstallations': 1, 'diag.sansArchitecture': 1, 'diag.sansReserve': 1 },
};
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const res: Record<string, any[]> = {};
for (const v of vArg!.split(',')) {
  res[v] = [];
  for (let g = 1; g <= NG; g++) {
    const m = sc.creerMonde(g), mo = sc.creerMoteur();
    eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: 'Diag' } });
    const tp = eng.teamPrincipal(m, ID).id;
    for (const d of eng.DOMAINES_DELEGATION) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: true } });
    m.parametres = { ...(m.parametres ?? {}), ...VARIANTES[v] };
    const vus = new Map<string, { type: string; recherche: boolean }>();
    const saisons: any[] = [];
    let nEv = Object.keys(m.evenements).length;
    let licencie = 0, depense = 0, installations = 0, fabrications = 0;
    for (let s = 0; s < NS; s++) {
      const annee = m.date.annee;
      while (m.date.annee === annee) {
        mo.avancerUneSemaine(m);
        for (const p of eng.projets(m, ID) as any[]) if (!vus.has(p.id)) vus.set(p.id, { type: p.type, recherche: !!p.recherche });
        const evs = Object.values(m.evenements).slice(nEv) as any[];
        nEv = Object.keys(m.evenements).length;
        for (const e of evs) {
          const lie = (e.acteurs ?? []).some((a: any) => a.id === ID);
          if (!lie) continue;
          if (e.type === 'conseil.licenciement_joueur') licencie++;
          if (e.type === 'conception.lancement') depense += Number(e.contexte?.cout ?? 0);
          if (e.type === 'infrastructure.lancement') installations++;
          if (/^fabrication\.(lancement|commande)/.test(e.type)) fabrications++;
        }
      }
      const sai = eng.table(m, eng.TABLES.saisons)[`ssn_${annee}`] as any;
      const ligne = sai?.constructeurs?.find((c: any) => c.ecurie === ID);
      const fi = (Object.values(eng.table(m, eng.TABLES.finances)) as any[]).find((x) => x.ecurie === ID);
      saisons.push({ annee, points: ligne?.points ?? 0, rang: ligne ? sai.constructeurs.indexOf(ligne) + 1 : null, tresorerie: Math.round(fi?.tresorerieMEUR ?? fi?.tresorerie ?? 0) });
    }
    const liste = [...vus.values()];
    res[v].push({
      graine: g, points: saisons.reduce((a, x) => a + x.points, 0), saisons,
      conception: liste.filter((x) => !x.recherche).length, recherche: liste.filter((x) => x.recherche).length,
      depenseConceptionMEUR: Math.round(depense), installations, fabrications, licencie,
    });
    process.stderr.write(`${v} graine ${g} faite\n`);
    writeFileSync(sortie!, JSON.stringify(res, null, 1));
  }
}
writeFileSync(sortie!, JSON.stringify(res, null, 1));
process.stderr.write('fini\n');
