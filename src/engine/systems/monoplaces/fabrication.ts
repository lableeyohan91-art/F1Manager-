/**
 * D-237 (B) — fabrication, séparée de la conception (fiche docs/systemes/fiche-technique-v2.md ; porteur, 01/12/2026) : on choisit une
 * version déjà conçue, une quantité (voiture 1, voiture 2, rechanges) et une approche (normale, accélérée, urgente). Les exemplaires
 * sortent l'un après l'autre ; plus l'approche est rapide, plus elle coûte, plus elle fatigue l'atelier (département production) et plus
 * un exemplaire risque de sortir défectueux (mis au rebut). Un exemplaire réussi est monté par le responsable sur la première voiture à
 * laquelle il apporte un gain estimé (voiture 1 d'abord), sinon il part en réserve. Mêmes règles pour le joueur et l'IA.
 */

import { CASSE, FABRICATION, APPROCHES_FABRICATION, PIECES, RESERVE_CASSES, type ApprocheFabrication, type TypePiece } from '../../balance/monoplaces';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, table, type Entite, type Monde } from '../../core/monde';
import { tirageLocal } from '../../core/moteur';
import { rangSemaine } from '../../core/calendrier';
import { TABLES, type Departement, type Ecurie, type Fabrication, type Finances, type GrandPrix, type PieceVoiture, type Personne } from '../../model/types';
import { depenser, enveloppeRestante, reserveCasses, reserveCassesRestante, utiliserReserveCasses } from './depenses';
import { evoluerFatigue } from './fatigue';
import { noterFabrication, suiviDeveloppement, voitureDe } from './suivi-developpement';
import { invaliderVoitures, parametresVoiture, piecesInstallees } from './physique';
import { elaguer, monterSur, versions } from './pieces';
import { avecPiece, circuitsAVenir, ecartMoyen, facteurPaquet, facteurProduction } from './conception';

const r2 = (x: number) => Math.round(x * 100) / 100;
const ecurieDe = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined;

export const fabrications = (monde: Monde, idEcurie?: string) => idsTries(table(monde, TABLES.fabrications))
  .map((id) => table(monde, TABLES.fabrications)[id] as unknown as Fabrication).filter((f) => !idEcurie || f.ecurie === idEcurie);

function atelier(monde: Monde, idEcurie: string): Departement | undefined {
  return (Object.values(table(monde, TABLES.departements)) as unknown as Departement[]).find((d) => d.ecurie === idEcurie && d.type === 'production');
}
/** Fatigue de l'atelier (0 à 100). */
export const fatigueAtelier = (monde: Monde, idEcurie: string) => atelier(monde, idEcurie)?.fatigue ?? 0;

/** D-241 : risque qu'un exemplaire sorte défectueux (approche, fatigue de l'atelier, qualité du département production). */
export function risqueFabrication(monde: Monde, idEcurie: string, approche: ApprocheFabrication): number {
  const brut = FABRICATION.approches[approche].risque + (FABRICATION.risqueFatigue * fatigueAtelier(monde, idEcurie)) / 100;
  return Math.min(FABRICATION.risqueMax, brut / Math.max(0.1, facteurProduction(monde, idEcurie)));
}

/** Durée d'un exemplaire (jours, fixe selon l'approche, D-241) et coût total (M€) d'une commande. */
export function devisFabrication(monde: Monde, idEcurie: string, type: TypePiece, quantite: number, approche: ApprocheFabrication): { joursUnite: number; joursTotal: number; coutMEUR: number; risque: number } {
  const a = FABRICATION.approches[approche];
  return {
    joursUnite: a.jours, joursTotal: a.jours * quantite,
    coutMEUR: r2(quantite * PIECES[type].coutUnitaireMEUR * a.cout * facteurPaquet(monde)),
    risque: risqueFabrication(monde, idEcurie, approche),
  };
}

function auteurAutorise(monde: Monde, auteur: string, idEcurie: string): boolean {
  const p = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  return !!p && p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'team_principal' || p.poste === 'directeur_technique');
}

export function motifRefusFabrication(monde: Monde, auteur: string, prm: Record<string, unknown>): string | null {
  const e = ecurieDe(monde, String(prm['ecurie'] ?? ''));
  if (!e || e.statut !== 'active') return 'Écurie inconnue.';
  if (!auteurAutorise(monde, auteur, e.id)) return 'Seuls le team principal et le directeur technique lancent une fabrication.';
  const piece = table(monde, TABLES.pieces)[String(prm['piece'] ?? '')] as unknown as PieceVoiture | undefined;
  if (!piece || piece.ecurie !== e.id) return 'Version inconnue.';
  const q = prm['quantite'];
  if (typeof q !== 'number' || !Number.isInteger(q) || q < 1 || q > FABRICATION.quantiteMax) return `Quantité : de 1 à ${FABRICATION.quantiteMax}.`;
  const approche = String(prm['approche'] ?? 'normale') as ApprocheFabrication;
  if (!APPROCHES_FABRICATION.includes(approche)) return 'Approche : normale, accélérée ou urgente.';
  if (fabrications(monde, e.id).some((f) => f.type === piece.type)) return 'Une fabrication est déjà en cours sur cette pièce.';
  if (budgetFabrication(monde, e.id, piece.type as TypePiece, q, approche) < devisFabrication(monde, e.id, piece.type as TypePiece, q, approche).coutMEUR) return 'Le budget de développement de l’année ne couvre pas cette fabrication.';
  return null;
}

/**
 * D-274 : part d'une commande qui remplace des pièces cassées (au plus un exemplaire par voiture abîmée), seule autorisée à puiser dans
 * la réserve pour les casses.
 */
export function coutRemplacementCasse(monde: Monde, idEcurie: string, type: TypePiece, quantite: number, approche: ApprocheFabrication): number {
  const n = Math.min(quantite, voituresAbimees(monde, idEcurie, type).length);
  return n > 0 ? devisFabrication(monde, idEcurie, type, n, approche).coutMEUR : 0;
}

/** D-274 : argent disponible pour une commande : budget libre, plus la réserve pour les casses pour la part qui remplace une casse. */
export function budgetFabrication(monde: Monde, idEcurie: string, type: TypePiece, quantite: number, approche: ApprocheFabrication): number {
  return enveloppeRestante(monde, idEcurie) + Math.min(reserveCassesRestante(monde, idEcurie), coutRemplacementCasse(monde, idEcurie, type, quantite, approche));
}

/** Lance une fabrication : coût payé au lancement (tous les exemplaires). */
export function lancerFabrication(monde: Monde, auteur: string, prm: Record<string, unknown>): Fabrication {
  const idEcurie = String(prm['ecurie']);
  const piece = table(monde, TABLES.pieces)[String(prm['piece'])] as unknown as PieceVoiture;
  const type = piece.type as TypePiece;
  const quantite = Number(prm['quantite']);
  const approche = String(prm['approche'] ?? 'normale') as ApprocheFabrication;
  const d = devisFabrication(monde, idEcurie, type, quantite, approche);
  // D-274 : le remplacement d'une casse puise d'abord dans la réserve pour les casses.
  const deReserve = Math.min(reserveCassesRestante(monde, idEcurie), coutRemplacementCasse(monde, idEcurie, type, quantite, approche));
  const f: Fabrication = { id: `fab_${piece.id.replace(/^pce_/, '')}_${monde.date.annee}_${monde.date.semaine}`, ecurie: idEcurie, piece: piece.id, type, quantite, faits: 0, approche, joursRestants: d.joursUnite, joursUnite: d.joursUnite, debut: { ...monde.date }, coutMEUR: d.coutMEUR };
  depenser(monde, idEcurie, d.coutMEUR);
  utiliserReserveCasses(monde, idEcurie, deReserve);
  noterFabrication(monde, piece);
  const evt = ajouterEvenement(monde, {
    type: 'fabrication.lancement', acteurs: [{ id: auteur, role: 'auteur' }, { id: idEcurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
    contexte: { fabrication: f.id, piece: type, version: piece.version, quantite, approche, cout: d.coutMEUR, ...(deReserve > 0 ? { reserveCasses: Math.round(deReserve * 100) / 100 } : {}) },
    texte: `Fabrication lancée : ${PIECES[type].libelle.toLowerCase()} v${piece.version}, ${quantite} exemplaire${quantite > 1 ? 's' : ''} (approche ${approche === 'acceleree' ? 'accélérée' : approche}).`,
  });
  f.evenement = evt.id;
  table(monde, TABLES.fabrications)[f.id] = f as unknown as Entite;
  return f;
}

export const commandeLancerFabrication: DefinitionCommande = {
  type: 'fabrication.lancer',
  valider: (monde, c) => motifRefusFabrication(monde, c.auteur, c.parametres),
  appliquer: ({ monde }, c) => { lancerFabrication(monde, c.auteur, c.parametres); },
};

/** Gain estimé (% de temps au tour, positif = plus rapide) d'une version sur une voiture, d'après l'estimation du responsable. */
export function gainSurVoiture(monde: Monde, e: Ecurie, piece: PieceVoiture, voiture: number): number {
  const type = piece.type as TypePiece;
  const actuelle = piecesInstallees(monde, e.id, voiture).find((x) => x.type === type);
  if (actuelle?.id === piece.id) return 0;
  const circuits = circuitsAVenir(monde);
  const base = parametresVoiture(monde, e, voiture);
  // Audit v1.26 (h) : comparer ce que l'équipe CROIT de chaque version (estimation du responsable, ou valeur mesurée d'une version déjà
  // montée sans estimation) ; avant, la version montée comptait pour sa vraie valeur et la candidate pour son estimation.
  const percue = actuelle ? ecartMoyen(avecPiece(monde, e, type, actuelle.estimee ?? actuelle.efficacite, actuelle.concept, base, voiture), circuits) : ecartMoyen(base, circuits);
  return percue - ecartMoyen(avecPiece(monde, e, type, piece.estimee ?? piece.efficacite, piece.concept, base, voiture), circuits);
}

/** D-238 : voitures dont la pièce de ce type est cassée et réparée en urgence. */
export function voituresAbimees(monde: Monde, idEcurie: string, type: string): number[] {
  return [1, 2].filter((n) => piecesInstallees(monde, idEcurie, n).some((p) => p.type === type && p.abimeeSur?.includes(n)));
}

/**
 * Exemplaire sorti : d'abord une voiture dont la pièce est cassée (même version, ou version estimée meilleure), puis la première voiture
 * à laquelle il apporte un gain estimé, sinon en réserve.
 */
function sortirExemplaire(monde: Monde, f: Fabrication, e: Ecurie, piece: PieceVoiture): void {
  delete piece.conceptionSeule;
  const abimee = voituresAbimees(monde, e.id, piece.type).find((n) => piecesInstallees(monde, e.id, n).some((p) => p.type === piece.type && p.id === piece.id) || gainSurVoiture(monde, e, piece, n) > 0);
  const voiture = abimee ?? [1, 2].find((n) => gainSurVoiture(monde, e, piece, n) > 0);
  // D-334 : un paquet ambitieux pas encore jugé remplace une pièce que l'équipe garde en réserve (pour pouvoir revenir en arrière).
  const remplacee = voiture && piece.verdict ? piecesInstallees(monde, e.id, voiture).find((x) => x.type === piece.type && x.id !== piece.id && !x.abimeeSur?.includes(voiture)) : undefined;
  if (remplacee) remplacee.stock = (remplacee.stock ?? 0) + 1;
  if (voiture) monterSur(monde, piece, voiture);
  else { piece.stock = (piece.stock ?? 0) + 1; invaliderVoitures(monde); }
  ajouterEvenement(monde, {
    type: 'fabrication.montee', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive', causes: f.evenement ? [f.evenement] : [],
    contexte: { fabrication: f.id, piece: f.type, version: piece.version, voiture: voiture ?? null, installee: !!voiture },
    texte: voiture ? `${PIECES[f.type as TypePiece].libelle} v${piece.version} montée sur la voiture ${voiture}.` : `${PIECES[f.type as TypePiece].libelle} v${piece.version} : exemplaire mis en réserve.`,
  });
}

/**
 * D-238 — casses des accidents (Grands Prix de la saison courus et pas encore traités) : chaque pièce de la voiture accidentée casse selon
 * son type ; remplacée par la réserve (même version) s'il y en a, sinon réparée en urgence (efficacité réduite sur cette voiture).
 */
export function appliquerCasses(monde: Monde): void {
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && !g.cassesFaites && g.saison === monde.date.annee).sort((a, b) => a.manche - b.manche);
  for (const gp of gps) {
    gp.cassesFaites = true;
    // D-274 : départs pris avec une pièce abîmée (état au moment de la course, avant les casses de ce Grand Prix).
    for (const id of new Set(gp.resultats.map((x) => x.ecurie))) {
      const s = suiviDeveloppement(monde, id);
      if (s) s.departsAbimes += [1, 2].filter((n) => piecesInstallees(monde, id, n).some((p) => p.abimeeSur?.includes(n))).length;
    }
    // D-240 : ailerons avant changés pendant la course (réserves consommées) ou encore abîmés à l'arrivée (accrochage).
    for (const r of gp.resultats) {
      const ex = r.explication;
      if (!ex?.ailerons && !ex?.aileronAbime) continue;
      const coequipiers = gp.resultats.filter((x) => x.ecurie === r.ecurie).map((x) => x.pilote).sort();
      const n = Math.max(1, Math.min(2, coequipiers.indexOf(r.pilote) + 1));
      const aa = piecesInstallees(monde, r.ecurie, n).find((p) => p.type === 'aileron_avant');
      if (!aa) continue;
      if (ex.ailerons) aa.stock = Math.max(0, (aa.stock ?? 0) - ex.ailerons);
      if (ex.aileronAbime && r.abandon !== 'incident') {
        if ((aa.stock ?? 0) > 0) aa.stock = (aa.stock ?? 0) - 1;
        else if (!aa.abimeeSur?.includes(n)) aa.abimeeSur = [...(aa.abimeeSur ?? []), n].sort();
      }
      invaliderVoitures(monde);
    }
    for (const r of gp.resultats.filter((x) => x.abandon === 'incident')) {
      const e = ecurieDe(monde, r.ecurie);
      if (!e || e.statut !== 'active') continue;
      const coequipiers = gp.resultats.filter((x) => x.ecurie === r.ecurie).map((x) => x.pilote).sort();
      const n = Math.max(1, Math.min(2, coequipiers.indexOf(r.pilote) + 1));
      const t = tirageLocal(monde, 'casse', gp.id, r.pilote);
      const remplacees: string[] = [], reparees: string[] = [];
      for (const p of piecesInstallees(monde, e.id, n).sort((a, b) => (a.type < b.type ? -1 : 1))) {
        if (!t.chance(CASSE.probabilites[p.type] ?? 0)) continue;
        const lib = PIECES[p.type as TypePiece]?.libelle.toLowerCase() ?? p.type;
        if ((p.stock ?? 0) > 0) { p.stock = (p.stock ?? 0) - 1; remplacees.push(lib); continue; }
        // Audit v1.26 (i) : sans réserve de la même version, une réserve d'une AUTRE version est montée si elle vaut mieux que la pièce
        // réparée en urgence (estimation du responsable).
        const autre = versions(monde, e.id, p.type as TypePiece).filter((x) => x.id !== p.id && (x.stock ?? 0) > 0)
          .sort((a, b) => (b.estimee ?? b.efficacite) - (a.estimee ?? a.efficacite))[0];
        if (autre && (autre.estimee ?? autre.efficacite) >= (p.estimee ?? p.efficacite) - CASSE.penaliteEfficacite) {
          autre.stock = (autre.stock ?? 0) - 1;
          monterSur(monde, autre, n);
          remplacees.push(`${lib} (v${autre.version} de réserve)`);
        } else if (!p.abimeeSur?.includes(n)) { p.abimeeSur = [...(p.abimeeSur ?? []), n].sort(); reparees.push(lib); }
      }
      if (!remplacees.length && !reparees.length) continue;
      const suivi = suiviDeveloppement(monde, e.id);
      if (suivi) suivi.cassees += remplacees.length + reparees.length;
      invaliderVoitures(monde);
      ajouterEvenement(monde, {
        type: 'fabrication.casse', acteurs: [{ id: e.id, role: 'ecurie' }, { id: r.pilote, role: 'pilote' }], importance: e.pilotee ? 3 : 1, visibilite: 'prive',
        contexte: { grandPrix: gp.id, voiture: n, remplacees, reparees },
        texte: `Accident : pièces cassées sur la voiture ${n}${remplacees.length ? ` ; remplacées par la réserve : ${remplacees.join(', ')}` : ''}${reparees.length ? ` ; réparées en urgence, moins performantes jusqu'à une nouvelle pièce : ${reparees.join(', ')}` : ''}.`,
      });
    }
  }
}

/** Jours avant le prochain Grand Prix de la saison (Infinity s'il n'y en a plus). */
export function joursAvantGP(monde: Monde): number {
  const gp = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine && g.saison === monde.date.annee).sort((a, b) => a.semaine - b.semaine)[0];
  return gp ? Math.max(0, (gp.semaine - monde.date.semaine) * 7) : Infinity;
}

/** Avancement hebdomadaire des fabrications ; fatigue de l'atelier selon l'approche la plus exigeante en cours. */
export function avancerFabrications(monde: Monde): void {
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    if (e.statut === 'active') alerterBudgetPieces(monde, e);
    const liste = fabrications(monde, id);
    if (e.statut !== 'active') { for (const f of liste) delete table(monde, TABLES.fabrications)[f.id]; continue; }
    const d = atelier(monde, id);
    if (d) evoluerFatigue(d, liste.length ? Math.max(...liste.map((f) => FABRICATION.approches[f.approche].charge)) : 0);
    for (const f of liste) {
      const piece = table(monde, TABLES.pieces)[f.piece] as unknown as PieceVoiture | undefined;
      if (!piece) { delete table(monde, TABLES.fabrications)[f.id]; continue; }
      let jours = 7; // D-241 : délais fixes (jours de calendrier) ; la qualité de l'atelier agit sur le risque
      while (jours > 0 && f.faits < f.quantite) {
        const pris = Math.min(jours, f.joursRestants);
        f.joursRestants = r2(f.joursRestants - pris); jours -= pris;
        if (f.joursRestants > 0) break;
        f.faits++;
        f.joursRestants = f.joursUnite;
        const risque = risqueFabrication(monde, id, f.approche);
        if (tirageLocal(monde, 'fabrication.defaut', f.id, f.faits, rangSemaine(monde.date)).chance(risque)) {
          f.rebuts = (f.rebuts ?? 0) + 1;
          ajouterEvenement(monde, {
            type: 'fabrication.rebut', acteurs: [{ id: id, role: 'ecurie' }], importance: e.pilotee ? 2 : 1, visibilite: 'prive', causes: f.evenement ? [f.evenement] : [],
            contexte: { fabrication: f.id, piece: f.type, version: piece.version, approche: f.approche, fatigue: fatigueAtelier(monde, id) },
            texte: `${PIECES[f.type as TypePiece].libelle} v${piece.version} : un exemplaire sort défectueux, mis au rebut.`,
          });
        } else sortirExemplaire(monde, f, e, piece);
      }
      if (f.faits >= f.quantite) delete table(monde, TABLES.fabrications)[f.id];
    }
  }
}

/** Monter un exemplaire de réserve sur une voiture (la version qui y était repart en réserve). */
export const commandeMonterPiece: DefinitionCommande = {
  type: 'fabrication.monter',
  valider(monde, c) {
    const piece = table(monde, TABLES.pieces)[String(c.parametres['piece'] ?? '')] as unknown as PieceVoiture | undefined;
    if (!piece) return 'Version inconnue.';
    if (!auteurAutorise(monde, c.auteur, piece.ecurie)) return 'Seuls le team principal et le directeur technique décident du montage.';
    const n = c.parametres['voiture'];
    if (n !== 1 && n !== 2) return 'Voiture 1 ou 2.';
    if ((piece.stock ?? 0) < 1) return 'Aucun exemplaire de cette version en réserve.';
    if (piecesInstallees(monde, piece.ecurie, n).some((x) => x.id === piece.id)) return 'Cette version est déjà montée sur cette voiture.';
    return null;
  },
  appliquer({ monde }, c) {
    const piece = table(monde, TABLES.pieces)[String(c.parametres['piece'])] as unknown as PieceVoiture;
    const n = Number(c.parametres['voiture']);
    const ancienne = piecesInstallees(monde, piece.ecurie, n).find((x) => x.type === piece.type);
    piece.stock = (piece.stock ?? 0) - 1;
    monterSur(monde, piece, n);
    if (ancienne) ancienne.stock = (ancienne.stock ?? 0) + 1;
    ajouterEvenement(monde, {
      type: 'fabrication.montee', acteurs: [{ id: c.auteur, role: 'auteur' }, { id: piece.ecurie, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { piece: piece.type, version: piece.version, voiture: n, installee: true, manuel: true },
      texte: `${PIECES[piece.type as TypePiece].libelle} v${piece.version} montée sur la voiture ${n}.`,
    });
  },
};

/**
 * Décisions de l'IA (et du directeur technique délégué) : une version conçue qui apporte un gain estimé à la voiture 1 est fabriquée en
 * deux exemplaires (les deux voitures), en approche normale ; accélérée si le Grand Prix suivant est proche et l'atelier frais.
 */
export function decisionsFabrication(monde: Monde, commander: (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown): void {
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    if (e.statut !== 'active' || (e.pilotee && !e.delegationRecherche)) continue;
    const auteur = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && (p.poste === 'directeur_technique' || p.poste === 'team_principal'));
    if (!auteur) continue;
    const enCours = new Set(fabrications(monde, id).map((f) => f.type));
    const riche = (type: string) => enveloppeRestante(monde, id) > CASSE.reserveSiEnveloppe * (PIECES[type as TypePiece]?.coutUnitaireMEUR ?? 1);
    // D-238 : pièces cassées sans réserve : un exemplaire par voiture touchée (plus une réserve si l'enveloppe le permet).
    for (const type of new Set((Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.ecurie === id && p.abimeeSur?.length).map((p) => p.type))) {
      if (enCours.has(type)) continue;
      const n = voituresAbimees(monde, id, type);
      const p = n.length ? piecesInstallees(monde, id, n[0]!).find((x) => x.type === type) : undefined;
      if (!p) continue;
      // D-241 : approche selon le Grand Prix suivant (urgente s'il est dans moins de 10 jours, accélérée dans moins de 15).
      const j = joursAvantGP(monde);
      const approche = j < FABRICATION.approches.acceleree.jours ? 'urgente' : j < FABRICATION.approches.normale.jours ? 'acceleree' : 'normale';
      const prm = { ecurie: id, piece: p.id, quantite: n.length + (riche(type) ? 1 : 0), approche };
      if (!motifRefusFabrication(monde, auteur.id, prm)) { commander({ type: 'fabrication.lancer', auteur: auteur.id, parametres: prm }); enCours.add(type); }
    }
    const concues = (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.ecurie === id && p.conceptionSeule && !enCours.has(p.type));
    for (const p of concues) {
      if (gainSurVoiture(monde, e, p, 1) <= 0) { delete p.conceptionSeule; elaguer(monde, id, p.type as TypePiece); continue; }
      const prm = { ecurie: id, piece: p.id, quantite: riche(p.type) ? 3 : 2, approche: 'normale' };
      if (!motifRefusFabrication(monde, auteur.id, prm)) commander({ type: 'fabrication.lancer', auteur: auteur.id, parametres: prm });
    }
  }
}

/* ===================================================================== D-334 : verdict en piste */

/** Responsable des décisions techniques d'une écurie (directeur technique, sinon team principal). */
function decideurTechnique(monde: Monde, idEcurie: string): Personne | undefined {
  return (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'directeur_technique' || p.poste === 'team_principal'));
}

/** Meilleure autre version du même type (estimation du responsable), et si elle a un exemplaire en réserve. */
function meilleureAutreVersion(monde: Monde, piece: PieceVoiture): PieceVoiture | undefined {
  const est = (x: PieceVoiture) => x.estimee ?? x.efficacite;
  return versions(monde, piece.ecurie, piece.type as TypePiece).filter((x) => x.id !== piece.id && !x.verdict && !x.conceptionSeule && est(x) > est(piece))
    .sort((a, b) => est(b) - est(a) || b.version - a.version)[0];
}

/**
 * D-334 (porteur, 15/12 : verdict « dès les essais libres », retour « proposé par le DT ») — la semaine qui précède un Grand Prix, chaque
 * paquet ambitieux monté et pas encore jugé reçoit son verdict (essais libres du vendredi) : l'estimation du responsable devient celle du
 * résultat réel. En cas d'échec, l'IA et le directeur technique délégué remontent aussitôt la meilleure autre version (réserve, sinon
 * fabrication) ; pour le joueur, le directeur technique le propose (écran Fabrication). Mêmes informations pour tous.
 */
export function revelerVerdicts(monde: Monde, commander: (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown): void {
  const gp = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => !g.termine && g.saison === monde.date.annee).sort((a, b) => a.semaine - b.semaine)[0];
  if (!gp || gp.semaine !== monde.date.semaine + 1) return;
  const enAttente = (Object.values(table(monde, TABLES.pieces)) as unknown as PieceVoiture[]).filter((p) => p.verdict && (p.sur?.length || p.installee)).sort((a, b) => (a.id < b.id ? -1 : 1));
  for (const piece of enAttente) {
    const e = ecurieDe(monde, piece.ecurie);
    if (!e || e.statut !== 'active') continue;
    const { reussi, estimeeApres } = piece.verdict!;
    const avant = piece.estimee;
    piece.estimee = estimeeApres;
    delete piece.verdict;
    const libelle = `${PIECES[piece.type as TypePiece].libelle.toLowerCase()} v${piece.version}`;
    const autre = reussi ? undefined : meilleureAutreVersion(monde, piece);
    const auto = !e.pilotee || !!e.delegationRecherche;
    const proposition = reussi || !autre ? '' : auto ? ` Le directeur technique remonte la v${autre.version}.`
      : (autre.stock ?? 0) > 0 ? ` Je te propose de remonter la v${autre.version} (${autre.stock} en réserve) avant les qualifications : Technique → Fabrication.`
      : ` La v${autre.version} n'a plus d'exemplaire en réserve : il faut la refabriquer (Technique → Fabrication).`;
    ajouterEvenement(monde, {
      type: 'conception.verdict', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 2, visibilite: 'prive',
      contexte: { piece: piece.id, type: piece.type, version: piece.version, reussi, grandPrix: gp.id, estimeeAvant: avant ?? null, estimee: estimeeApres, retour: autre?.id ?? null },
      ...(e.pilotee ? { texte: reussi ? `Essais libres : le paquet ambitieux (${libelle}) fonctionne.` : `Essais libres : le paquet ambitieux (${libelle}) ne fonctionne pas, il est moins bon que prévu.${proposition}` } : {}),
    });
    if (reussi || !autre || !auto) continue;
    const auteur = decideurTechnique(monde, e.id);
    if (!auteur) continue;
    let manque = 0;
    for (const n of [1, 2]) {
      if (!piecesInstallees(monde, e.id, n).some((x) => x.id === piece.id)) continue;
      if ((autre.stock ?? 0) > 0) commander({ type: 'fabrication.monter', auteur: auteur.id, parametres: { piece: autre.id, voiture: n } });
      else manque++;
    }
    if (manque) {
      const j = joursAvantGP(monde);
      const prm = { ecurie: e.id, piece: autre.id, quantite: manque, approche: j < FABRICATION.approches.acceleree.jours ? 'urgente' : j < FABRICATION.approches.normale.jours ? 'acceleree' : 'normale' };
      if (!motifRefusFabrication(monde, auteur.id, prm)) commander({ type: 'fabrication.lancer', auteur: auteur.id, parametres: prm });
    }
  }
}

/* ===================================================================== D-274 : bilan du développement */

/** Gain (% du temps au tour, positif = plus rapide) de la pièce actuelle de la voiture 1 par rapport à celle du début de saison. */
function gainDepuisDebut(monde: Monde, e: Ecurie, type: TypePiece, debut: { efficacite: number; concept: number }): number {
  const actuelle = piecesInstallees(monde, e.id, 1).find((x) => x.type === type);
  if (!actuelle) return 0;
  const circuits = circuitsAVenir(monde);
  const base = parametresVoiture(monde, e, 1);
  return ecartMoyen(avecPiece(monde, e, type, debut.efficacite, debut.concept, base, 1), circuits) - ecartMoyen(avecPiece(monde, e, type, actuelle.estimee ?? actuelle.efficacite, actuelle.concept, base, 1), circuits);
}

/** Semaine 1, après la voiture de l'année : pièces de départ (voiture 1) gardées pour mesurer le gain de la saison. */
export function noterDebutDeveloppement(monde: Monde, ecuries: Ecurie[]): void {
  for (const e of ecuries) {
    const s = suiviDeveloppement(monde, e.id);
    if (!s) continue;
    for (const p of piecesInstallees(monde, e.id, 1)) s.debut[p.type] = { efficacite: p.estimee ?? p.efficacite, concept: p.concept };
  }
}

/**
 * Semaine 1, AVANT le règlement et la voiture de l'année : bilan du développement de la saison écoulée, pour chaque écurie (affiché pour
 * le joueur dans le bilan de saison, gardé pour la mesure pour l'IA). Versions encore « conçues seulement » = jamais fabriquées.
 */
export function emettreBilansDeveloppement(monde: Monde, ecuries: Ecurie[]): void {
  for (const e of ecuries) {
    const v = voitureDe(monde, e.id);
    const s = v?.devAnnee?.annee === monde.date.annee - 1 ? v.devAnnee : v?.devPrecedent?.annee === monde.date.annee - 1 ? v.devPrecedent : undefined;
    if (v) delete v.devPrecedent;
    if (!s) continue;
    const pieces: Record<string, { concues: number; fabriquees: number; perdues: number; coutPerduMEUR: number; gain: number }> = {};
    for (const type of Object.keys(PIECES) as TypePiece[]) {
      const concues = s.concues[type] ?? 0, fabriquees = s.fabriquees[type] ?? 0;
      const gain = s.debut[type] ? gainDepuisDebut(monde, e, type, s.debut[type]!) : 0;
      if (!concues && Math.abs(gain) < 1e-6) continue;
      pieces[type] = { concues, fabriquees, perdues: Math.max(0, concues - fabriquees), coutPerduMEUR: Math.round(Math.max(0, (s.coutConcues[type] ?? 0) - (s.coutFabriquees[type] ?? 0)) * 100) / 100, gain: Math.round(gain * 1000) / 1000 };
    }
    ajouterEvenement(monde, {
      type: 'developpement.bilan', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { annee: s.annee, pieces, departsAbimes: s.departsAbimes, cassees: s.cassees },
    });
  }
}

/* ===================================================================== D-274 : réserve pour les casses */

/** Réglage de la réserve pour les casses (M€ pour la saison) : même commande pour le joueur et l'IA. */
export const commandeReserveCasses: DefinitionCommande = {
  type: 'budget.reserve_casses',
  valider: (monde, c) => {
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || e.statut !== 'active') return 'Écurie inconnue.';
    if (!auteurAutorise(monde, c.auteur, e.id)) return 'Seuls le team principal et le directeur technique règlent la réserve pour les casses.';
    const x = c.parametres['montant'];
    if (typeof x !== 'number' || !Number.isFinite(x) || x < 0 || x > RESERVE_CASSES.maxMEUR) return `Réserve : de 0 à ${RESERVE_CASSES.maxMEUR} M€.`;
    return null;
  },
  appliquer: ({ monde }, c) => {
    const id = String(c.parametres['ecurie']);
    const fi = (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);
    if (!fi) return;
    const avant = reserveCasses(monde, id);
    fi.reserveCassesMEUR = Math.round(Number(c.parametres['montant']) * 100) / 100;
    ajouterEvenement(monde, {
      type: 'budget.reserve_casses', acteurs: [{ id: c.auteur, role: 'auteur' }, { id, role: 'ecurie' }], importance: 1, visibilite: 'prive',
      contexte: { avant, apres: fi.reserveCassesMEUR },
      texte: `Réserve pour les casses fixée à ${fi.reserveCassesMEUR.toFixed(2).replace('.', ',')} M€ par saison.`,
    });
  },
};

/** Alerte (une fois par saison, écurie du joueur) : le budget de pièces hors réserve ne couvre plus deux exemplaires de la pièce la plus chère. */
function alerterBudgetPieces(monde: Monde, e: Ecurie): void {
  if (!e.pilotee) return;
  const fi = (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === e.id);
  const d = fi?.depensesTechniques;
  if (!fi || !d || d.annee !== monde.date.annee || d.alerteBudget) return;
  const seuil = RESERVE_CASSES.alerteExemplaires * Math.max(...Object.values(PIECES).map((p) => p.coutUnitaireMEUR));
  const libre = enveloppeRestante(monde, e.id);
  if (libre >= seuil) return;
  d.alerteBudget = true;
  const reserve = reserveCassesRestante(monde, e.id);
  ajouterEvenement(monde, {
    type: 'budget.pieces_bas', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 3, visibilite: 'prive',
    contexte: { libre: Math.round(Math.max(0, libre) * 100) / 100, reserve },
    texte: `Il ne reste presque plus de budget de pièces cette année (${Math.max(0, libre).toFixed(2).replace('.', ',')} M€). La réserve pour les casses (${reserve.toFixed(2).replace('.', ',')} M€) reste disponible pour remplacer une pièce cassée.`,
  });
}
