/**
 * Bilan de joueur du 29/11 — phrase lisible d'un fait révélé par la presse quand l'événement n'a pas de texte (avant : son type brut,
 * « (marche : offre) »). Les noms viennent des acteurs de l'événement, selon leur rôle.
 */
import { table, type Monde } from '../../core/monde';
import type { Evenement } from '../../core/evenements';
import { TABLES } from '../../model/types';

/** Modèle de phrase par type de fait ; {qui} : la personne concernée, {ou} : l'écurie, {cible} : l'autre personne. */
const MODELES: Record<string, string> = {
  'promesse.rompue': '{qui} n’a pas tenu une promesse faite à {cible}',
  'promesse.tenue': '{qui} a tenu sa promesse envers {cible}',
  'recherche.decouverte': '{ou} a fait une découverte technique',
  'contrat.licenciement': '{ou} s’est séparé de {qui}',
  'finances.tension': '{ou} traverse des difficultés financières',
  'finances.coupe_budget': '{ou} coupe dans son budget',
  'finances.emprunt': '{ou} a contracté un emprunt',
  'marche.offre': '{ou} a fait une offre à {qui}',
  'marche.candidature': '{qui} s’est proposé à {ou}',
  'negociation.refus': '{qui} a refusé une proposition de {ou}',
  'personnel.critique': '{qui} a critiqué {cible}',
  'personnel.soutien': '{qui} a pris la défense de {cible}',
  'personnel.besoin_defi': '{qui} cherche un nouveau défi',
  'augmentation.demandee': '{qui} réclame une augmentation à {ou}',
  'contrat.demande_depart': '{qui} a demandé à quitter {ou}',
  'contrat.depart_refuse': '{ou} a refusé de laisser partir {qui}',
  'contrat.rupture_refusee': '{ou} a refusé une rupture de contrat avec {qui}',
  'groupe.forme': 'un clan s’est formé autour de {qui}',
  'groupe.suit_leader': 'des membres du personnel suivent {qui}',
  'politique.lobbying': '{qui} fait pression en coulisses auprès de la fédération',
};
const ROLES_QUI = ['personne', 'auteur', 'leader', 'vainqueur', 'decideur'];
const ROLES_OU = ['organisation', 'ecurie', 'ancienne'];

function nomActeur(monde: Monde, id: string): string | null {
  const p = table(monde, TABLES.personnes)[id] as unknown as { prenom?: string; nom?: string } | undefined;
  if (p?.nom) return `${p.prenom ?? ''} ${p.nom}`.trim();
  const e = table(monde, TABLES.ecuries)[id] as unknown as { nom?: string } | undefined;
  return e?.nom ?? null;
}

/** Phrase d'un fait : son texte s'il en a un, sinon le modèle de son type rempli avec les noms ; sinon une formule générale. */
export function phraseFait(monde: Monde, e: Evenement): string {
  if (e.texte) return e.texte.replace(/\.$/, '');
  const modele = MODELES[e.type];
  const par = (roles: string[]) => { for (const r of roles) { const a = e.acteurs.find((x) => x.role === r); const n = a && nomActeur(monde, a.id); if (n) return n; } return null; };
  const valeurs: Record<string, string | null> = { qui: par(ROLES_QUI), ou: par(ROLES_OU), cible: par(['cible']) };
  if (modele) {
    const phrase = modele.replace(/\{(\w+)\}/g, (_, k: string) => valeurs[k] ?? '?');
    if (!phrase.includes('?')) return phrase.charAt(0).toUpperCase() + phrase.slice(1);
  }
  return valeurs.ou ? `Une affaire interne de ${valeurs.ou}` : 'Une affaire interne d’une écurie';
}
