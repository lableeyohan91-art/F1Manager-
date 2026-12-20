/**
 * D-258 B — changer d'architecture en cours d'ère : une écurie qui a raté le pari de concept peut, une fois par règlement, adopter
 * une famille qu'elle voit marcher chez les autres. Chantier long et cher ; à la fin, les pièces touchées sont reconçues et la
 * pénalité de l'ancienne famille disparaît (remplacée par celle de la nouvelle). Même commande pour le joueur et l'IA.
 */
import { CHANGEMENT_ARCHITECTURE as C, PAYSAGE, PIECES, type TypePiece } from '../../balance/monoplaces';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { table, type Monde } from '../../core/monde';
import { TABLES, type Ecurie, type Finances, type Personne, type Reglement } from '../../model/types';
import { reglementEnVigueur } from '../technique/acces';
import { paysage, pieceTouchee, reconcevoir } from './conception';
import { depenser, enveloppeRestante } from './depenses';
import { piecesInstallees } from './physique';

const r2 = (x: number) => Math.round(x * 100) / 100;
const ecuries = (monde: Monde) => (Object.values(table(monde, TABLES.ecuries)) as unknown as Ecurie[]).filter((e) => e.statut === 'active').sort((a, b) => (a.id < b.id ? -1 : 1));
const tresorerie = (monde: Monde, id: string) => (Object.values(table(monde, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id)?.tresorerieMEUR ?? 0;
const rang = (annee: number, semaine: number) => annee * 100 + semaine;

/** Efficacité moyenne des pièces montées touchées (ou, `touchee` = false, non touchées) par l'architecture du règlement. */
export function efficaciteTouchee(monde: Monde, idEcurie: string, r: Reglement, touchee = true): number | undefined {
  const ps = piecesInstallees(monde, idEcurie).filter((p) => p.type in PIECES && pieceTouchee(r, p.type as TypePiece) === touchee);
  return ps.length ? ps.reduce((a, p) => a + p.efficacite, 0) / ps.length : undefined;
}

/**
 * D-259 : avance d'une famille sur une écurie qui tient à l'ARCHITECTURE et non à la force des écuries : écart sur les pièces touchées
 * moins écart sur les pièces non touchées (témoin) ; sans pièce témoin, écart brut. Moyennes sur les écuries de la famille.
 */
function avanceArchitecture(monde: Monde, r: Reglement, famille: string, e: Ecurie): number | undefined {
  const autres = ecuries(monde).filter((x) => x.id !== e.id && x.architectures?.[r.id] === famille);
  const moy = (f: (id: string) => number | undefined, ids: string[]) => { const v = ids.map(f).filter((x): x is number => x !== undefined); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined; };
  const t = moy((id) => efficaciteTouchee(monde, id, r), autres.map((x) => x.id)), tMoi = efficaciteTouchee(monde, e.id, r);
  if (t === undefined || tMoi === undefined) return undefined;
  const n = moy((id) => efficaciteTouchee(monde, id, r, false), autres.map((x) => x.id)), nMoi = efficaciteTouchee(monde, e.id, r, false);
  return (t - tMoi) - (n !== undefined && nMoi !== undefined ? n - nMoi : 0);
}

/** Familles utilisées sous le règlement, avec l'efficacité moyenne observée des écuries qui les utilisent (hors l'écurie donnée). */
export function famillesObservees(monde: Monde, r: Reglement, sauf?: string): { famille: string; efficacite: number; ecuries: number }[] {
  const par = new Map<string, number[]>();
  for (const e of ecuries(monde)) {
    const f = e.architectures?.[r.id];
    const v = e.id === sauf || !f ? undefined : efficaciteTouchee(monde, e.id, r);
    if (f && v !== undefined) par.set(f, [...(par.get(f) ?? []), v]);
  }
  return [...par].map(([famille, v]) => ({ famille, efficacite: r2(v.reduce((a, b) => a + b, 0) / v.length), ecuries: v.length })).sort((a, b) => b.efficacite - a.efficacite || (a.famille < b.famille ? -1 : 1));
}

/** Pourquoi une écurie ne peut pas changer d'architecture vers cette famille (null si possible). */
export function motifRefusChangement(monde: Monde, idEcurie: string, famille: string): string | null {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  const r = reglementEnVigueur(monde);
  if (!e || !r || !paysage(monde, r).familles.length) return 'Pas de pari d’architecture sous le règlement en vigueur.';
  if (e.chantierArchitecture) return 'Un changement d’architecture est déjà en cours.';
  if (e.architecturesChangees?.includes(r.id)) return 'L’écurie a déjà changé d’architecture sous ce règlement.';
  if (e.architectures?.[r.id] === famille) return 'C’est déjà votre architecture.';
  if (!famillesObservees(monde, r, idEcurie).some((x) => x.famille === famille)) return 'Aucune autre écurie n’utilise cette architecture : impossible de la copier.';
  if (r.fin - monde.date.annee < C.saisonsRestantesMin) return 'Le règlement se termine trop tôt pour que le chantier serve.';
  if (tresorerie(monde, idEcurie) < C.coutMEUR) return `Trésorerie insuffisante (${C.coutMEUR} M€).`;
  // Audit v1.74 (3a) : le chantier se paie sur le budget de pièces de l'année (avant : seule la trésorerie était vérifiée, et le budget
  // de pièces pouvait finir à −20 M€).
  if (enveloppeRestante(monde, idEcurie) < C.coutMEUR) return `Budget de pièces insuffisant cette année (${C.coutMEUR} M€).`;
  return null;
}

export const commandeChangementArchitecture: DefinitionCommande = {
  type: 'conception.changement_architecture',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    const p = table(monde, TABLES.personnes)[c.auteur] as unknown as Personne | undefined;
    if (!p || p.statut !== 'actif' || p.ecurie !== id || (p.poste !== 'team_principal' && p.poste !== 'directeur_technique')) return 'Seuls le team principal et le directeur technique décident de l’architecture.';
    return motifRefusChangement(monde, id, String(c.parametres['famille'] ?? ''));
  },
  appliquer({ monde }, c) {
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'])] as unknown as Ecurie;
    const r = reglementEnVigueur(monde)!;
    const famille = String(c.parametres['famille']);
    const fin = monde.date.semaine + C.dureeSemaines;
    depenser(monde, e.id, C.coutMEUR);
    const ev = ajouterEvenement(monde, {
      type: 'conception.changement_architecture', acteurs: [{ id: e.id, role: 'ecurie' }, { id: c.auteur, role: 'decideur' }], importance: 3, visibilite: 'public', causes: [],
      contexte: { reglement: r.id, de: e.architectures?.[r.id] ?? null, vers: famille, coutMEUR: C.coutMEUR, observees: famillesObservees(monde, r, e.id) },
      texte: `${e.nom} lance un chantier pour abandonner son concept et copier l’architecture « ${famille} » qui réussit à ses rivaux (${C.dureeSemaines} semaines, ${C.coutMEUR} M€).`,
    });
    e.chantierArchitecture = { reglement: r.id, famille, finAnnee: monde.date.annee + Math.floor((fin - 1) / 52), finSemaine: ((fin - 1) % 52) + 1, evenement: ev.id };
  },
};

/** Chaque semaine : fin des chantiers (adoption de la famille, reconception des pièces touchées), puis décisions de l'IA. */
export function gererChangementsArchitecture(monde: Monde, iaDecide: (e: Ecurie) => boolean, auteurDe: (e: Ecurie) => string | undefined, executer: (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown): void {
  const r = reglementEnVigueur(monde);
  for (const e of ecuries(monde)) {
    const ch = e.chantierArchitecture;
    if (!ch) continue;
    if (!r || r.id !== ch.reglement) { delete e.chantierArchitecture; continue; }
    if (rang(monde.date.annee, monde.date.semaine) < rang(ch.finAnnee, ch.finSemaine)) continue;
    const avant = e.architectures?.[r.id] ?? null;
    (e.architectures ??= {})[r.id] = ch.famille;
    e.architecturesChangees = [...(e.architecturesChangees ?? []), r.id];
    reconcevoir(monde, [e], domainesTouches(r), r, `architecture-${r.id}`);
    delete e.chantierArchitecture;
    ajouterEvenement(monde, {
      type: 'conception.architecture_adoptee', acteurs: [{ id: e.id, role: 'ecurie' }], importance: 3, visibilite: 'public', causes: ch.evenement ? [ch.evenement] : [],
      contexte: { reglement: r.id, de: avant, vers: ch.famille },
      texte: `${e.nom} a terminé son changement d’architecture : la voiture adopte le concept « ${ch.famille} ». Les pièces concernées sont reconçues.`,
    });
  }
  if (!r) return;
  for (const e of ecuries(monde)) {
    if (!iaDecide(e)) continue;
    const meilleure = architectureConseillee(monde, e);
    if (!meilleure) continue;
    const auteur = auteurDe(e);
    if (auteur) executer({ type: 'conception.changement_architecture', auteur, parametres: { ecurie: e.id, famille: meilleure.famille } });
  }
}

/**
 * Règle de l'IA (D-259) pour changer d'architecture en cours d'ère, partagée avec le conseil affiché au joueur (D-344) : famille adoptée
 * par au moins `ecuriesMinIA` autres écuries, avance due à l'architecture d'au moins `ecartIA`, de quoi payer le chantier.
 */
export function architectureConseillee(monde: Monde, e: Ecurie): { famille: string; avance: number } | undefined {
  const r = reglementEnVigueur(monde);
  if (!r || !paysage(monde, r).familles.length) return undefined;
  const semainesSous = (monde.date.annee - r.debut) * 52 + monde.date.semaine;
  if (semainesSous < C.semainesMinIA) return undefined;
  if (e.chantierArchitecture || e.architecturesChangees?.includes(r.id)) return undefined;
  const mienne = e.architectures?.[r.id];
  if (!mienne || tresorerie(monde, e.id) < C.tresorerieParCout * C.coutMEUR || enveloppeRestante(monde, e.id) < C.coutMEUR) return undefined;
  const candidates = famillesObservees(monde, r, e.id).filter((x) => x.famille !== mienne && x.ecuries >= C.ecuriesMinIA)
    .map((x) => ({ famille: x.famille, avance: avanceArchitecture(monde, r, x.famille, e) }))
    .filter((x): x is { famille: string; avance: number } => x.avance !== undefined && x.avance >= C.ecartIA)
    .sort((a, b) => b.avance - a.avance || (a.famille < b.famille ? -1 : 1));
  return candidates[0];
}

/** Intensité de reconception par domaine : les domaines où le règlement touche l'architecture (toute pièce qui en dépend est touchée). */
function domainesTouches(r: Reglement): Record<string, number> {
  return Object.fromEntries(Object.entries(r.intensites).filter(([, v]) => v >= PAYSAGE.intensiteTouchee).map(([d]) => [d, C.intensite]));
}
