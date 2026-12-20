/**
 * D-342 — mentorat gradué et visible (intensité, rivalité, bonus au plus 15 %, faits de début et de fin) et pilote de référence
 * (l'erreur d'estimation des pièces neuves suit ses retours techniques ; la performance réelle des pièces ne change pas).
 */
import { describe, expect, it } from 'vitest';
import { creerScenarioGrille2026, deserialiser, faireProgresser, intensiteMentorat, mentorDe, palierMentorat, piloteReference, relationBrute, serialiser, table, TABLES, VERSION_FORMAT, type Monde, type Personne } from '../src/engine';
import { lireDonneesGrille2026 } from '../src/platform/node/donnees';
import { MENTOR } from '../src/engine/balance/carriere';
import { PILOTE_REFERENCE as R } from '../src/engine/balance/monoplaces';

const sc = creerScenarioGrille2026(lireDonneesGrille2026());
const personnes = (m: Monde) => Object.values(table(m, TABLES.personnes)) as unknown as Personne[];
const titulaires = (m: Monde, e: string) => personnes(m).filter((p) => p.statut === 'actif' && p.ecurie === e && p.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1));
const equipe = (m: Monde, e: string) => personnes(m).filter((p) => p.statut === 'actif' && p.ecurie === e);

/** Fabrique un couple maître–élève dans une écurie : le premier titulaire devient l'aîné expérimenté, le second le jeune. */
function couple(m: Monde, e = 'eq_williams') {
  const [a, b] = titulaires(m, e);
  const mentor = a!, eleve = b!;
  mentor.anneeNaissance = m.date.annee - 34; eleve.anneeNaissance = m.date.annee - 20;
  for (const c of Object.keys(mentor.competences)) mentor.competences[c] = 17;
  for (const c of Object.keys(eleve.competences)) eleve.competences[c] = 11;
  mentor.carriere!.saisonsF1 = 10; mentor.traits['sociabilite'] = 16; mentor.competences['leadership'] = 16;
  eleve.carriere!.saisonsF1 = 0;
  const r = relationBrute(m, eleve.id, mentor.id, true)!;
  r.familiarite = 0.9; r.base.affinite = 0.8;
  return { mentor, eleve };
}

describe('D-342 — mentorat gradué', () => {
  it('intensité : moyenne expérience, envie de transmettre et affinité ; bonus au plus 15 %', () => {
    const m = sc.creerMonde(1);
    const { mentor, eleve } = couple(m);
    const mt = mentorDe(m, eleve, equipe(m, 'eq_williams'))!;
    expect(mt.mentor.id).toBe(mentor.id);
    expect(mt.intensite).toBeCloseTo(intensiteMentorat(m, eleve, mentor), 9);
    expect(mt.intensite).toBeGreaterThan(0.6);
    expect(mt.intensite).toBeLessThanOrEqual(1);
    expect(MENTOR.bonusMax * mt.intensite).toBeLessThanOrEqual(0.15);
    expect(palierMentorat(0.9)).toBe('fort');
    expect(palierMentorat(0.2)).toBe('faible');
  });

  it('pas de mentor sans 4 saisons en F1 ; la rivalité divise l’intensité par deux', () => {
    const m = sc.creerMonde(1);
    const { mentor, eleve } = couple(m);
    const avant = mentorDe(m, eleve, equipe(m, 'eq_williams'))!.intensite;
    mentor.carriere!.saisonsF1 = MENTOR.saisonsMin - 1;
    expect(mentorDe(m, eleve, equipe(m, 'eq_williams'))).toBeUndefined();
    mentor.carriere!.saisonsF1 = 10;
    // L'élève devant le maître au dernier championnat : rivalité.
    const s = { id: `ssn_${m.date.annee - 1}`, annee: m.date.annee - 1, calendrier: [], bareme: [], leaders: [], ecartsTete: [], constructeurs: [],
      pilotes: [{ pilote: eleve.id, ecurie: 'eq_williams', points: 50, victoires: 0, podiums: 0, abandons: 0 }, { pilote: mentor.id, ecurie: 'eq_williams', points: 10, victoires: 0, podiums: 0, abandons: 0 }] };
    table(m, TABLES.saisons)[s.id] = s as never;
    const r = mentorDe(m, eleve, equipe(m, 'eq_williams'))!;
    expect(r.rivaux).toBe(true);
    expect(r.intensite).toBeCloseTo(avant * MENTOR.facteurRivalite, 9);
  });

  it('progression : début du mentorat signalé une fois, souvenir « soutien », puis fin au départ du mentor', () => {
    const m = sc.creerMonde(1);
    const { mentor, eleve } = couple(m);
    faireProgresser(m, eleve, equipe(m, 'eq_williams'));
    faireProgresser(m, eleve, equipe(m, 'eq_williams'));
    const debuts = Object.values(m.evenements).filter((ev) => ev.type === 'carriere.mentorat_debut' && ev.acteurs.some((a) => a.id === eleve.id));
    expect(debuts.length).toBe(1);
    expect(eleve.carriere!.mentor).toBe(mentor.id);
    mentor.ecurie = 'eq_haas';
    faireProgresser(m, eleve, equipe(m, 'eq_williams'));
    const fin = Object.values(m.evenements).find((ev) => ev.type === 'carriere.mentorat_fin' && ev.acteurs.some((a) => a.id === eleve.id));
    expect(fin?.contexte['motif']).toBe('depart');
    expect(eleve.carriere!.mentor).toBeUndefined();
  });

  it('le mentor fait progresser plus vite (contrefactuel, mêmes tirages)', () => {
    const avec = sc.creerMonde(1), sans = sc.creerMonde(1);
    const a = couple(avec), b = couple(sans);
    relationBrute(sans, b.eleve.id, b.mentor.id, true)!.base.affinite = -0.5; // plus de mentor
    expect(mentorDe(sans, b.eleve, equipe(sans, 'eq_williams'))).toBeUndefined();
    const somme = (p: Personne) => Object.values(p.competences).reduce((x, y) => x + y, 0);
    for (let i = 0; i < 6; i++) { faireProgresser(avec, a.eleve, equipe(avec, 'eq_williams')); faireProgresser(sans, b.eleve, equipe(sans, 'eq_williams')); }
    expect(somme(a.eleve)).toBeGreaterThan(somme(b.eleve));
  });

  it('sauvegarde : format 66, une sauvegarde 65 se charge (mentor recalculé ensuite)', () => {
    const m = sc.creerMonde(1);
    expect(VERSION_FORMAT).toBeGreaterThanOrEqual(66);
    const migre = deserialiser(serialiser(m).replaceAll(`"versionFormat":${VERSION_FORMAT}`, '"versionFormat":65'));
    expect(migre.versionFormat).toBe(VERSION_FORMAT);
  });
});

describe('D-342 — pilote de référence', () => {
  it('bons retours et expérience : estimation plus sûre ; débutant aux retours faibles : moins sûre ; bornes', () => {
    const m = sc.creerMonde(1);
    const [a, b] = titulaires(m, 'eq_williams');
    a!.competences['retourTechnique'] = 18; a!.carriere!.saisonsF1 = 8;
    b!.competences['retourTechnique'] = 9; b!.carriere!.saisonsF1 = 0;
    const r = piloteReference(m, 'eq_williams');
    expect(r.pilote?.id).toBe(a!.id);
    expect(r.facteur).toBeCloseTo(Math.max(R.min, 1 - R.parPoint * 6), 9);
    a!.competences['retourTechnique'] = 8; b!.competences['retourTechnique'] = 7; a!.carriere!.saisonsF1 = 5;
    const faible = piloteReference(m, 'eq_williams');
    expect(faible.facteur).toBeGreaterThan(1);
    expect(faible.facteur).toBeLessThanOrEqual(R.max);
    a!.competences['retourTechnique'] = 20; a!.carriere!.saisonsF1 = 20;
    expect(piloteReference(m, 'eq_williams').facteur).toBe(R.min);
    m.parametres = { ...(m.parametres ?? {}), 'pilote.reference': 0 };
    expect(piloteReference(m, 'eq_williams').facteur).toBe(1);
  });

  it('la performance réelle des pièces ne dépend pas du pilote de référence (seule l’estimation change)', () => {
    const moteur = sc.creerMoteur();
    const avec = sc.creerMonde(3), sans = sc.creerMonde(3);
    sans.parametres = { ...(sans.parametres ?? {}), 'pilote.reference': 0 };
    for (const mm of [avec, sans]) for (const p of titulaires(mm, 'eq_williams')) { p.competences['retourTechnique'] = 19; p.carriere!.saisonsF1 = 10; }
    moteur.avancer(avec, 12); moteur.avancer(sans, 12);
    const pieces = (mm: Monde) => (Object.values(table(mm, TABLES.pieces)) as unknown as { id: string; ecurie: string; efficacite: number; estimee?: number }[])
      .filter((p) => p.ecurie === 'eq_williams' && p.estimee !== undefined).sort((x, y) => (x.id < y.id ? -1 : 1));
    const pa = pieces(avec), ps = pieces(sans);
    expect(pa.length).toBeGreaterThan(0);
    const communes = pa.filter((p) => ps.some((q) => q.id === p.id));
    expect(communes.length).toBeGreaterThan(0);
    const ecart = (l: typeof pa) => l.reduce((s, p) => s + Math.abs((p.estimee ?? p.efficacite) - p.efficacite), 0) / l.length;
    for (const p of communes) expect(ps.find((q) => q.id === p.id)!.efficacite).toBe(p.efficacite);
    expect(ecart(communes)).toBeLessThan(ecart(communes.map((p) => ps.find((q) => q.id === p.id)!)));
  }, 120_000);
});
