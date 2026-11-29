/**
 * D-214 (fiche docs/systemes/fiche-menu-personnalisation.md) — nom et livrée de l'écurie du joueur. Données d'AFFICHAGE : aucune formule
 * du moteur ne les lit (exception assumée par le porteur, 29/11). Commande commune `ecurie.personnaliser`, réservée au team principal.
 */
import { PERSONNALISATION } from '../../balance/joueur';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { table } from '../../core/monde';
import { TABLES, type Ecurie, type Livree, type MotifLivree } from '../../model/types';

export const MOTIFS_LIVREE: readonly MotifLivree[] = ['aucun', 'centrale', 'laterales', 'chevron', 'deuxTons', 'vague', 'diagonale', 'pointe'];

/** Couleur au format « #rrggbb ». */
export function estCouleur(x: unknown): x is string {
  return typeof x === 'string' && /^#[0-9a-fA-F]{6}$/.test(x);
}

const texte = (x: unknown) => (typeof x === 'string' ? x.trim() : '');

/** Motif du refus d'une livrée, ou null. */
export function motifLivree(l: unknown): string | null {
  if (!l || typeof l !== 'object') return 'Livrée manquante.';
  const x = l as Partial<Record<keyof Livree, unknown>>;
  for (const k of ['principale', 'secondaire', 'ailerons', 'casque'] as const) if (!estCouleur(x[k])) return `Couleur invalide (${k}) : attendu #rrggbb.`;
  if (x.tertiaire !== undefined && !estCouleur(x.tertiaire)) return 'Couleur invalide (tertiaire) : attendu #rrggbb.';
  if (!MOTIFS_LIVREE.includes(x.motif as MotifLivree)) return `Motif inconnu (${MOTIFS_LIVREE.join(', ')}).`;
  if (x.numeros !== undefined) {
    const n = x.numeros as unknown[];
    const P = PERSONNALISATION;
    if (!Array.isArray(n) || n.length !== 2 || !n.every((v) => Number.isInteger(v) && (v as number) >= P.numeroMin && (v as number) <= P.numeroMax)) return `Numéros : deux nombres entiers de ${P.numeroMin} à ${P.numeroMax}.`;
    if (n[0] === n[1]) return 'Les deux voitures doivent avoir des numéros différents.';
  }
  return null;
}

/** Motif du refus d'une personnalisation (nom, nom court, livrée ; chacun facultatif), ou null. */
export function motifPersonnalisation(ecuries: readonly Ecurie[], idEcurie: string, prm: Record<string, unknown>): string | null {
  const P = PERSONNALISATION;
  if (prm['nom'] !== undefined) {
    const n = texte(prm['nom']);
    if (n.length < P.nomMin || n.length > P.nomMax) return `Nom de l'écurie : de ${P.nomMin} à ${P.nomMax} caractères.`;
    if (ecuries.some((e) => e.id !== idEcurie && e.nom.toLowerCase() === n.toLowerCase())) return 'Ce nom est déjà porté par une autre écurie.';
  }
  if (prm['nomCourt'] !== undefined) {
    const n = texte(prm['nomCourt']);
    if (n.length < P.nomCourtMin || n.length > P.nomCourtMax) return `Nom court : de ${P.nomCourtMin} à ${P.nomCourtMax} caractères.`;
    if (ecuries.some((e) => e.id !== idEcurie && e.nomCourt.toLowerCase() === n.toLowerCase())) return 'Ce nom court est déjà porté par une autre écurie.';
  }
  if (prm['livree'] !== undefined) return motifLivree(prm['livree']);
  if (prm['nom'] === undefined && prm['nomCourt'] === undefined) return 'Rien à modifier.';
  return null;
}

export const commandePersonnaliserEcurie: DefinitionCommande = {
  type: 'ecurie.personnaliser',
  valider(monde, c) {
    const id = String(c.parametres['ecurie'] ?? '');
    if (!monde.joueur || monde.joueur.etat !== 'actif' || monde.joueur.ecurie !== id) return 'Seule l’écurie dirigée par le joueur se personnalise.';
    if (monde.joueur.personne !== c.auteur) return 'Seul le team principal de l’écurie peut faire cela.';
    return motifPersonnalisation(Object.values(table(monde, TABLES.ecuries)) as unknown as Ecurie[], id, c.parametres);
  },
  appliquer({ monde }, c) {
    const e = table(monde, TABLES.ecuries)[String(c.parametres['ecurie'])] as unknown as Ecurie;
    const ancien = e.nom;
    if (c.parametres['nom'] !== undefined) e.nom = texte(c.parametres['nom']);
    if (c.parametres['nomCourt'] !== undefined) e.nomCourt = texte(c.parametres['nomCourt']);
    if (c.parametres['livree'] !== undefined) {
      const l = c.parametres['livree'] as Livree;
      e.livree = { principale: l.principale, secondaire: l.secondaire, ailerons: l.ailerons, motif: l.motif, casque: l.casque, ...(l.tertiaire ? { tertiaire: l.tertiaire } : {}), ...(l.numeros ? { numeros: [l.numeros[0], l.numeros[1]] as [number, number] } : {}) };
    }
    if (e.nom !== ancien) {
      e.anneeNomActuel = monde.date.annee;
      ajouterEvenement(monde, {
        type: 'ecurie.renommee', acteurs: [{ id: e.id, role: 'organisation' }, { id: c.auteur, role: 'decideur' }], importance: 2, visibilite: 'public',
        contexte: { ancienNom: ancien, nouveauNom: e.nom }, texte: `${ancien} devient ${e.nom}.`,
      });
    }
  },
};
