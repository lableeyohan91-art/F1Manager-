/**
 * Audit final : sonde de santé des parties longues (mesure seulement, aucun réglage).
 * Usage : npx tsx sonde.mts <racine du code> <IA|DELEGUE> <graine> <saisons> <dossier de sortie> [écurie]
 */
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
const [racine, V, gS, sS, dossier, ID] = process.argv.slice(2) as string[];
const G = Number(gS), S = Number(sS);
const eng = await import(`${racine}/src/engine/index.ts`);
const { lireDonneesGrille2026 } = await import(`${racine}/src/platform/node/donnees.ts`);
const sc = eng.creerScenarioGrille2026(lireDonneesGrille2026(racine));
const m = sc.creerMonde(G), mo = sc.creerMoteur();
const T = (n: string) => Object.values(m.tables[n] ?? {}) as any[];
const anomalies: any[] = [];
const vuesA = new Map<string, any>();
function anomalie(type: string, cle: string, detail: any) {
  const k = `${type}|${cle}`;
  const a = vuesA.get(k);
  if (a) { a.fois++; a.dernier = `${m.date.annee}-${m.date.semaine}`; return; }
  const n = { type, cle, detail, premier: `${m.date.annee}-${m.date.semaine}`, dernier: `${m.date.annee}-${m.date.semaine}`, fois: 1 };
  vuesA.set(k, n); anomalies.push(n);
}
// Refus de commandes (IA et joueur).
const refus: Record<string, number> = {};
const exec = mo.commandes.executer.bind(mo.commandes);
mo.commandes.executer = (monde: any, c: any) => { const r = exec(monde, c); if (!r.ok) { const k = `${c.source}|${c.type}|${String(r.motif).replace(/[0-9]+/g, 'N').slice(0, 90)}`; refus[k] = (refus[k] ?? 0) + 1; } return r; };

if (V === 'DELEGUE') {
  const r = eng.executerCommandeJoueur(mo, m, { type: 'joueur.prendre_ecurie', auteur: 'joueur', parametres: { ecurie: ID, prenom: 'Joueur', nom: 'Delegue' } });
  if (!r.ok) throw new Error(JSON.stringify(r));
  const tp = eng.teamPrincipal(m, ID).id;
  for (const d of eng.DOMAINES_DELEGATION) eng.executerCommandeJoueur(mo, m, { type: 'joueur.deleguer', auteur: tp, parametres: { ecurie: ID, domaine: d, actif: true } });
}
const actif = () => m.joueur?.etat === 'actif';
let renvoi: string | null = null;

/** Nombres non finis et plus grandes collections, sur tout le monde. */
function parcourir(x: any, chemin: string, gabarit: string, max: Map<string, number>) {
  if (typeof x === 'number') { if (!Number.isFinite(x)) anomalie('non_fini', gabarit, { chemin, valeur: String(x) }); return; }
  if (!x || typeof x !== 'object') return;
  const arr = Array.isArray(x);
  const ks = Object.keys(x);
  if (ks.length > (max.get(gabarit) ?? 0)) max.set(gabarit, ks.length);
  const generique = !arr && ks.length > 25;
  for (const k of ks) parcourir(x[k], `${chemin}.${k}`, `${gabarit}.${arr || generique || /[_0-9]/.test(k) ? '*' : k}`, max);
}

const saisons: any[] = [];
const vusGP = new Set<string>();
const debut = m.date.annee;
let dureeSaison = 0, maxSemaine = 0;
const vusEv = new Set<string>(); let typesEv: Record<string, number> = {};
try {
  while (m.date.annee < debut + S) {
    if (V === 'DELEGUE' && actif()) for (const p of eng.pilotesSansIngenieur(m, ID)) {
      const pris = new Set(eng.pilotesTitulaires(m).filter((t: any) => t.ecurie === ID).map((t: any) => eng.ingenieurDe(m, t.id)?.id).filter(Boolean));
      const choix = (eng.ingenieursPiste(m, ID) as any[]).filter((x) => !pris.has(x.id)).sort((a, b) => (b.competences.reglages + b.competences.analyse) - (a.competences.reglages + a.competences.analyse))[0];
      const tp = eng.teamPrincipal(m, ID)?.id;
      if (choix && tp) eng.executerCommandeJoueur(mo, m, { type: 'equipe.binome', auteur: tp, parametres: { ecurie: ID, pilote: p.id, ingenieur: choix.id } });
    }
    const t0 = performance.now();
    mo.avancerUneSemaine(m);
    const d = performance.now() - t0; dureeSaison += d; maxSemaine = Math.max(maxSemaine, d);
    if (V === 'DELEGUE' && !renvoi && !actif()) renvoi = `${m.date.annee}-${m.date.semaine}`;
    for (const id in m.evenements) if (!vusEv.has(id)) { vusEv.add(id); const t = (m.evenements as any)[id].type; typesEv[t] = (typesEv[t] ?? 0) + 1; }
    for (const gp of T('grandsprix')) {
      if (!gp.termine || vusGP.has(gp.id)) continue;
      vusGP.add(gp.id);
      const parEq: Record<string, number> = {}, pil = new Set<string>(), pos: number[] = [];
      for (const r of gp.resultats) { parEq[r.ecurie] = (parEq[r.ecurie] ?? 0) + 1; if (pil.has(r.pilote)) anomalie('pilote_en_double_gp', gp.id, r.pilote); pil.add(r.pilote); if (r.position != null) pos.push(r.position); }
      for (const e of T('ecuries')) if (e.statut === 'active' && parEq[e.id] !== 2) anomalie('gp_ecurie_sans_2_voitures', `${e.id}|${gp.saison}`, { gp: gp.id, n: parEq[e.id] ?? 0 });
      if (new Set(pos).size !== pos.length) anomalie('positions_en_double', gp.id, pos);
    }
    if (m.date.semaine === 1) finSaison(m.date.annee - 1);
    else if (m.date.semaine === 27) { for (const p of eng.verifierCoherence(m)) anomalie('coherence_mi_saison', p, p); }
  }
} catch (x: any) {
  anomalie('exception', String(x?.message).slice(0, 200), String(x?.stack).slice(0, 2000));
}

function finSaison(an: number) {
  for (const p of eng.verifierCoherence(m)) anomalie('coherence', p, p);
  const max = new Map<string, number>();
  parcourir(m, 'm', 'm', max);
  const gps = T('grandsprix').filter((g) => g.saison === an);
  const nonFinis = gps.filter((g) => !g.termine);
  if (nonFinis.length || !gps.length) anomalie('saison_inachevee', String(an), { total: gps.length, nonFinis: nonFinis.length });
  const sa = (m.tables['saisons'] as any)?.[`ssn_${an}`];
  if (!sa) anomalie('saison_sans_classement', String(an), null);
  const texte = eng.serialiser(m);
  const tailleTables: Record<string, number> = {}, nbTables: Record<string, number> = {};
  for (const [n, t] of Object.entries(m.tables)) { tailleTables[n] = JSON.stringify(t).length; nbTables[n] = Object.keys(t as any).length; }
  const personnes = T('personnes');
  const contrats = T('contrats').filter((c) => c.statut === 'actif' && c.type === 'emploi');
  const sal: Record<string, any> = {};
  for (const c of contrats) (sal[c.poste] ??= []).push(c.salaireMEUR);
  for (const k in sal) { const v = sal[k].sort((a: number, b: number) => a - b); sal[k] = { n: v.length, min: v[0], med: v[v.length >> 1], max: v[v.length - 1] }; }
  const noms = new Map<string, any[]>();
  for (const p of personnes) { const k = `${p.prenom} ${p.nom}`; (noms.get(k) ?? noms.set(k, []).get(k)!).push(p); }
  const homonymes = [...noms].filter(([, l]) => l.filter((p) => p.statut !== 'retraite').length > 1);
  for (const [k, l] of homonymes) {
    const vifs = l.filter((p) => p.statut !== 'retraite');
    const memes = new Set(vifs.map((p) => p.anneeNaissance)).size < vifs.length;
    anomalie(memes ? 'doublon_probable' : 'homonymes', k, vifs.map((p) => `${p.id} ${p.anneeNaissance} ${p.poste}/${p.statut} ${p.ecurie}`));
  }
  const viviers: Record<string, number> = {};
  for (const p of personnes) if (p.statut !== 'retraite') viviers[`${p.poste}/${p.statut}`] = (viviers[`${p.poste}/${p.statut}`] ?? 0) + 1;
  const ages = { piloteTitulaireMax: 0, piloteTitulaireMin: 99, personnelMax: 0, saisonsF1Max: 0, titulairesMoyen: 0 };
  let nt = 0;
  for (const p of personnes) {
    const age = m.date.annee - p.anneeNaissance;
    if (p.statut === 'retraite') continue;
    if (p.poste === 'pilote_titulaire' && p.statut === 'actif') { ages.piloteTitulaireMax = Math.max(ages.piloteTitulaireMax, age); ages.piloteTitulaireMin = Math.min(ages.piloteTitulaireMin, age); ages.titulairesMoyen += age; nt++; }
    else if (!p.poste.startsWith('pilote')) ages.personnelMax = Math.max(ages.personnelMax, age);
    const s = p.carriere?.saisonsF1 ?? 0; ages.saisonsF1Max = Math.max(ages.saisonsF1Max, s);
    if (p.poste.startsWith('pilote') && s > 0 && s > age - 16) anomalie('carriere_impossible', p.id, { age, saisonsF1: s });
    if (p.etat) for (const [k, v] of Object.entries(p.etat)) if ((v as number) < 0 || (v as number) > 100) anomalie('etat_hors_bornes', `${k}`, { p: p.id, v });
    for (const [k, v] of Object.entries(p.competences)) if ((v as number) < 0 || (v as number) > 20.001) anomalie('competence_hors_bornes', k, { p: p.id, v });
  }
  ages.titulairesMoyen = +(ages.titulairesMoyen / nt).toFixed(1);
  const finances = T('finances').map((f) => {
    const h = f.historique[f.historique.length - 1] ?? {};
    return { e: f.ecurie, treso: Math.round(f.tresorerieMEUR), dette: Math.round(f.detteMEUR), crise: f.etatCrise, periodesCrise: f.periodesEnCrise,
      annee: h.annee, recettes: h.annee ? Math.round(eng.totalRecettes(h)) : 0, depenses: h.annee ? Math.round(eng.totalDepenses(h)) : 0,
      plafonnees: Math.round(h.plafonnees ?? 0), depassement: h.depassement ?? 0, amendes: h.amendes ?? 0, dividendes: Math.round(h.dividendes ?? 0),
      exceptionnels: Math.round(h.apportsExceptionnels ?? 0), dev: Math.round(f.budget.developpementMEUR), aPayer: Math.round(f.depensesTechniques?.aPayerMEUR ?? 0), projets: f.projets.length };
  });
  for (const f of T('finances')) for (const [k, v] of Object.entries(f.historique[f.historique.length - 1] ?? {})) if (typeof v === 'number' && v < -0.01 && !['tresorerieFin', 'depassement'].includes(k)) anomalie('ligne_comptable_negative', `${f.ecurie}|${k}`, { an, v });
  const ecuries = T('ecuries').map((e) => ({ id: e.id, statut: e.statut, moteur: e.motoriste, niveau: e.niveauVoiture, ingenieurs: Object.keys(e.binomes ?? {}).length, pieces: T('pieces').filter((p) => p.ecurie === e.id).length, projets: T('projetsConception').filter((p) => p.ecurie === e.id).length, file: e.fileProjets?.length ?? 0 }));
  const inst = T('installations').map((i) => i.niveau);
  for (const i of T('installations')) if (i.niveau < 1 || i.niveau > 10 || i.etat < 0 || i.etat > 100) anomalie('installation_hors_bornes', i.id, i);
  for (const d of T('departements')) if (d.effectif <= 0 || d.effectif > 2000 || d.niveauMoyen < 1 || d.niveauMoyen > 20) anomalie('departement_hors_bornes', d.id, { effectif: d.effectif, niveau: d.niveauMoyen });
  const rdvPasses = m.agenda.filter((r: any) => r.date.annee < m.date.annee).length;
  if (rdvPasses) anomalie('rendez_vous_passes', String(an), rdvPasses);
  const sj = T('saisonsJuniors').filter((s) => s.annee === an).map((s) => ({ c: s.categorie, pilotes: s.classement.length, termine: s.termine }));
  for (const j of sj) if (!j.termine || j.pilotes < 10) anomalie('junior_anormal', `${j.c}|${an}`, j);
  saisons.push({
    an, duree: +(dureeSaison / 1000).toFixed(2), maxSemaine: Math.round(maxSemaine),
    octets: texte.length, gz: gzipSync(texte).length, tailleTables, nbTables,
    ev: Object.keys(m.evenements).length, chronique: m.chronique.length, agenda: m.agenda.length, journal: m.journalCommandes.length, compteurs: Object.keys(m.compteurs).length, flux: Object.keys(m.flux).length,
    octetsEv: JSON.stringify(m.evenements).length, octetsChro: JSON.stringify(m.chronique).length,
    collections: Object.fromEntries([...max].filter(([, n]) => n >= 15)),
    evCrees: typesEv,
    champion: sa?.pilotes[0]?.pilote, champEcurie: sa?.pilotes[0]?.ecurie, constructeur: sa?.constructeurs[0]?.ecurie,
    pointsConstructeurs: sa?.constructeurs.map((c: any) => c.points), vainqueurs: sa?.constructeurs.filter((c: any) => c.victoires > 0).length, nbGP: gps.length,
    finances, ecuries, sal, viviers, ages, sj, installations: { min: Math.min(...inst), max: Math.max(...inst), moy: +(inst.reduce((a, b) => a + b, 0) / inst.length).toFixed(2) },
    reglements: T('reglements').map((r) => `${r.id}:${r.statut}:${r.annee ?? r.application ?? ''}`), moteurs: T('generationsMoteur').map((g) => `${g.annee}:${g.statut}`),
    nbEcuries: T('ecuries').filter((e) => e.statut === 'active').length,
    attente: V === 'DELEGUE' && actif() && eng.decisionsEnAttente ? eng.decisionsEnAttente(m).length : null,
  });
  dureeSaison = 0; maxSemaine = 0; typesEv = {};
  // Aller-retour de sauvegarde (saisons 6 et 12) : la partie relue doit évoluer exactement comme l'originale.
  if (saisons.length % 6 === 0) {
    try {
      const a = eng.copierMonde(m), b = eng.deserialiser(texte);
      const mo2 = sc.creerMoteur();
      for (let i = 0; i < 20; i++) { mo2.avancerUneSemaine(a); mo2.avancerUneSemaine(b); }
      if (eng.empreinte(a) !== eng.empreinte(b)) anomalie('divergence_apres_rechargement', String(an), null);
    } catch (x: any) { anomalie('rechargement_impossible', String(an), String(x.message).slice(0, 1500)); }
  }
  writeFileSync(`${dossier}/${V}-${G}.json`, JSON.stringify({ V, G, ecurie: ID, renvoi, joueur: m.joueur?.etat, saisons, anomalies, refus }));
}
writeFileSync(`${dossier}/${V}-${G}.json`, JSON.stringify({ V, G, ecurie: ID, renvoi, joueur: m.joueur?.etat, saisons, anomalies, refus, fini: true }));
console.log(`${V} g${G} fini`);
