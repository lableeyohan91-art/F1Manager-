/**
 * D-253 — réforme moteur (fiche docs/systemes/fiche-moteur-maison.md §5). Une réforme d'orientation motorisation ou refonte rebat les
 * cartes entre motoristes à son entrée en vigueur ; entre son adoption et son entrée en vigueur, chaque motoriste prépare le nouveau
 * moteur (effort choisi par son usine, payé hors plafond ; par l'IA pour un motoriste sans usine). Commande commune
 * `moteur.preparation` (joueur et IA). Paramètre `moteur.reforme` (1 par défaut ; 0 = les réformes ne touchent pas les moteurs).
 */

import { REFORME_MOTEUR, type EffortMoteur } from '../../balance/monoplaces';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, parametre, table, type Monde } from '../../core/monde';
import { tirageLocal } from '../../core/moteur';
import { TABLES, type Ecurie, type Finances, type Motoriste, type Personne, type Reglement } from '../../model/types';

const r3 = (x: number) => Math.round(x * 1000) / 1000;
const EFFORTS: EffortMoteur[] = ['aucun', 'prudent', 'soutenu', 'maximal'];
const LIB: Record<EffortMoteur, string> = { aucun: 'aucun effort', prudent: 'un effort prudent', soutenu: 'un effort soutenu', maximal: 'un effort maximal' };

export const reformeMoteurActive = (monde: Monde) => parametre(monde, 'moteur.reforme', 1) > 0;
export const estReformeMoteur = (r: Reglement) => REFORME_MOTEUR.orientations.includes(r.orientation);
const motoristes = (monde: Monde) => idsTries(table(monde, TABLES.motoristes)).map((id) => table(monde, TABLES.motoristes)[id] as unknown as Motoriste);

/** Réforme moteur adoptée, pas encore en vigueur (période de préparation). */
export function reformeMoteurAnnoncee(monde: Monde): Reglement | undefined {
  if (!reformeMoteurActive(monde)) return undefined;
  return (Object.values(table(monde, TABLES.reglements)) as unknown as Reglement[]).find((r) => r.statut === 'annonce' && estReformeMoteur(r));
}

/** Usine d'un motoriste : écurie active qui utilise ce moteur et le fabrique (philosophie technique) ; aucune pour un motoriste partenaire. */
export function usineDe(monde: Monde, idMotoriste: string): Ecurie | undefined {
  return idsTries(table(monde, TABLES.ecuries)).map((id) => table(monde, TABLES.ecuries)[id] as unknown as Ecurie)
    .find((e) => e.statut === 'active' && e.motoriste === idMotoriste && REFORME_MOTEUR.motifUsine.test(e.philosophieTechnique ?? ''));
}

/** Motoriste dont cette écurie est l'usine. */
export function motoristeDeUsine(monde: Monde, idEcurie: string): Motoriste | undefined {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  if (!e) return undefined;
  const m = table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined;
  return m && usineDe(monde, m.id)?.id === idEcurie ? m : undefined;
}

/** Préparation en cours d'un motoriste pour la réforme annoncée (créée au besoin). */
function preparation(m: Motoriste, r: Reglement): NonNullable<Motoriste['preparation']> {
  if (!m.preparation || m.preparation.reglement !== r.id) m.preparation = { reglement: r.id, effort: 'aucun', choisi: false, points: 0, semaines: 0, semainesMax: 0 };
  return m.preparation;
}

/** Coût annuel (M€, hors plafond) de la préparation moteur payée par cette écurie (0 si elle n'est pas une usine ou sans réforme). */
export function coutPreparationMoteur(monde: Monde, idEcurie: string): number {
  const r = reformeMoteurAnnoncee(monde);
  const m = r ? motoristeDeUsine(monde, idEcurie) : undefined;
  if (!r || !m || m.preparation?.reglement !== r.id) return 0;
  return REFORME_MOTEUR.efforts[m.preparation.effort].coutMEUR;
}

/** Ce que l'écran montre à l'usine : réforme, effort, points accumulés, coût, risque. */
export function etatPreparationMoteur(monde: Monde, idEcurie: string): { reglement: Reglement; motoriste: Motoriste; effort: EffortMoteur; choisi: boolean; points: number; coutMEUR: number; risqueEchec: number } | null {
  const r = reformeMoteurAnnoncee(monde), m = motoristeDeUsine(monde, idEcurie);
  if (!r || !m) return null;
  const p = m.preparation?.reglement === r.id ? m.preparation : undefined;
  const effort = p?.effort ?? 'aucun';
  return { reglement: r, motoriste: m, effort, choisi: !!p?.choisi, points: r3(p?.points ?? 0), coutMEUR: REFORME_MOTEUR.efforts[effort].coutMEUR, risqueEchec: p && p.semaines ? REFORME_MOTEUR.echecMaximal * (p.semainesMax / p.semaines) : 0 };
}

function auteurAutorise(monde: Monde, auteur: string, idEcurie: string): boolean {
  const p = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  return !!p && p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'team_principal' || p.poste === 'directeur_technique');
}

/** `moteur.preparation` : { ecurie, effort } ; l'usine d'un motoriste choisit l'effort de préparation du moteur de la réforme annoncée. */
export const commandePreparationMoteur: DefinitionCommande = {
  type: 'moteur.preparation',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    if (!auteurAutorise(monde, c.auteur, id)) return 'Seuls le team principal et le directeur technique décident du programme moteur.';
    if (!reformeMoteurAnnoncee(monde)) return 'Aucune réforme moteur n’est annoncée.';
    if (!motoristeDeUsine(monde, id)) return 'Seule l’usine d’un motoriste prépare le nouveau moteur (les clientes reçoivent celui de leur fournisseur).';
    return EFFORTS.includes(String(c.parametres['effort']) as EffortMoteur) ? null : 'Effort : aucun, prudent, soutenu ou maximal.';
  },
  appliquer({ monde }, c) {
    const id = String(c.parametres['ecurie']), effort = String(c.parametres['effort']) as EffortMoteur;
    const r = reformeMoteurAnnoncee(monde)!, m = motoristeDeUsine(monde, id)!;
    const p = preparation(m, r);
    const avant = p.effort;
    p.effort = effort; p.choisi = true;
    ajouterEvenement(monde, {
      type: 'moteur.preparation', acteurs: [{ id, role: 'ecurie' }, { id: m.id, role: 'motoriste' }, { id: c.auteur, role: 'decideur' }], importance: effort === 'maximal' ? 2 : 1, visibilite: 'prive',
      causes: [], contexte: { reglement: r.id, effort, avant, coutMEUR: REFORME_MOTEUR.efforts[effort].coutMEUR },
      texte: `${m.nom} prépare le moteur de la réforme de ${r.debut} avec ${LIB[effort]} (${REFORME_MOTEUR.efforts[effort].coutMEUR} M€ par an, hors plafond).`,
    });
  },
};

/** Choix de l'IA (même commande pour une usine ; directement pour un motoriste sans usine) : selon l'argent, puis un tirage propre. */
export function effortIA(monde: Monde, m: Motoriste, r: Reglement, tresorerieMEUR: number | null): EffortMoteur {
  const u = tirageLocal(monde, 'moteur.preparation', r.id, m.id).suivant();
  const voulu: EffortMoteur = u < REFORME_MOTEUR.partsIA.maximal ? 'maximal' : u < REFORME_MOTEUR.partsIA.maximal + REFORME_MOTEUR.partsIA.soutenu ? 'soutenu' : 'prudent';
  if (tresorerieMEUR === null) return voulu;
  for (const e of (['maximal', 'soutenu', 'prudent'] as EffortMoteur[]).slice((['maximal', 'soutenu', 'prudent'] as EffortMoteur[]).indexOf(voulu))) {
    if (tresorerieMEUR >= REFORME_MOTEUR.tresorerieParCout * REFORME_MOTEUR.efforts[e].coutMEUR) return e;
  }
  return 'aucun';
}

/**
 * Chaque semaine pendant la préparation : décisions de l'IA (au premier passage, puis chaque semaine 1), points de préparation.
 * `executer` passe la commande commune pour une usine dirigée par l'IA ; `auteurDe` : team principal de l'usine.
 */
export function preparerMoteurs(monde: Monde, iaDecide: (e: Ecurie) => boolean, auteurDe: (e: Ecurie) => string | undefined, executer: (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown): void {
  const r = reformeMoteurAnnoncee(monde);
  if (!r) return;
  for (const m of motoristes(monde)) {
    const p = preparation(m, r);
    const usine = usineDe(monde, m.id);
    const revoir = !p.choisi || monde.date.semaine === 1;
    if (revoir && (!usine || iaDecide(usine))) {
      const fi = usine ? (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === usine.id) : undefined;
      const effort = effortIA(monde, m, r, usine ? fi?.tresorerieMEUR ?? 0 : null);
      const auteur = usine ? auteurDe(usine) : undefined;
      if (usine && auteur) { if (effort !== p.effort || !p.choisi) executer({ type: 'moteur.preparation', auteur, parametres: { ecurie: usine.id, effort } }); }
      else if (!usine) { p.effort = effort; p.choisi = true; }
    }
    const g = REFORME_MOTEUR.efforts[p.effort].gainParAn;
    p.points = r3(p.points + g / 52);
    if (p.effort !== 'aucun') p.semaines++;
    if (p.effort === 'maximal') p.semainesMax++;
  }
}

/** Entrée en vigueur d'une réforme moteur : chaque motoriste repart d'une base commune, plus sa préparation et un aléa (pari technique). */
export function appliquerReformeMoteur(monde: Monde, r: Reglement, bornes: { min: number; max: number }): void {
  if (!reformeMoteurActive(monde) || !estReformeMoteur(r)) return;
  const ms = motoristes(monde);
  if (!ms.length) return;
  const i = Math.max(0, Math.min(1, r.intensites[REFORME_MOTEUR.domaine] ?? 0));
  if (i <= 0) return;
  const base = ms.reduce((a, m) => a + m.niveau, 0) / ms.length;
  for (const m of ms) {
    const f = tirageLocal(monde, 'moteur.reforme', r.id, m.id);
    const p = m.preparation?.reglement === r.id ? m.preparation : undefined;
    let prepa = p?.points ?? 0;
    const pEchec = p && p.semaines ? REFORME_MOTEUR.echecMaximal * (p.semainesMax / p.semaines) : 0;
    const echec = f.chance(pEchec);
    if (echec) prepa *= 1 - REFORME_MOTEUR.perteEchec;
    const alea = f.normale(0, REFORME_MOTEUR.aleaSigma);
    const avant = m.niveau;
    m.niveau = r3(Math.max(bornes.min, Math.min(bornes.max, (1 - i) * avant + i * (base + prepa + alea))));
    delete m.preparation;
    delete m.aduoReport;
    const usine = usineDe(monde, m.id);
    ajouterEvenement(monde, {
      type: 'moteur.reforme', acteurs: [{ id: m.id, role: 'motoriste' }, ...(usine ? [{ id: usine.id, role: 'ecurie' }] : [])], importance: Math.abs(m.niveau - avant) >= 1.5 ? 4 : 2, visibilite: 'public',
      causes: [], contexte: { reglement: r.id, avant: r3(avant), apres: m.niveau, intensite: i, preparation: r3(prepa), echec, alea: r3(alea) },
      texte: `Nouveau moteur ${m.nom} (réforme ${r.debut}) : ${echec ? 'le programme le plus ambitieux a mal tourné, ' : ''}niveau ${avant.toFixed(1).replace('.', ',')} → ${m.niveau.toFixed(1).replace('.', ',')}${m.niveau - avant >= 1 ? ' : un vrai coup d’avance' : m.niveau - avant <= -1 ? ' : un départ raté' : ''}.`,
    });
  }
}
