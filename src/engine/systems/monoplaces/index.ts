/** Phase 12a — monoplaces : physique, pièces, conception (D-170). */

import type { Moteur, Systeme } from '../../core/moteur';
import { avancerProjetsConception, commandeAnnulerProjet, commandeFileProjets, lancerFileProjets, commandeArchitecture, commandeDilemme, commandeLancerProjet, commandeProgrammeComprehension, commandePriorite, commandeRythme, commandeSoufflerie, commandeSouffleriePiece, decisionsConception } from './conception';

export * from './physique';
export * from './pieces';
export * from './conception';
export * from './soufflerie';
export * from './fatigue';
export * from './dilemmes';
export * from './evenements';
export * from './depenses';
export * from './qualites';
export * from './fabrication';
export * from './mecanique';
export * from './moteur-reforme';
export * from './conseils-dt';
export * from './rendement';
export * from './architecture';
import { commandeFournisseurMoteur, commandePreparationMoteur, gererGenerationsMoteur } from './moteur-reforme';
import { commandeChangementArchitecture, gererChangementsArchitecture } from './architecture';
import type { Ecurie } from '../../model/types';
import { appliquerUsure, commandeMonterMeca, decisionsMecanique } from './mecanique';
import { numeroVoiture } from '../saison/performance';
import { facteurAbandon } from '../economie/capacites';
import { table } from '../../core/monde';
import { TABLES, type Personne } from '../../model/types';
import { noterBudgetUtile } from './depenses';
import { appliquerCasses, avancerFabrications, commandeLancerFabrication, commandeMonterPiece, commandeReserveCasses, decisionsFabrication } from './fabrication';

/** Chaque semaine : avancement des projets (conception, fabrication, installation), puis décisions de l'IA et des DT délégués. */
export const systemeMonoplaces: Systeme = {
  nom: 'monoplaces.conception',
  executer({ monde, commanderIA }) {
    // Audit des lots autonomes (22/12) : relevé hebdomadaire du budget utile retenu (les lectures ne l'écrivent plus).
    for (const id of Object.keys(table(monde, TABLES.ecuries)).sort()) noterBudgetUtile(monde, id);
    avancerProjetsConception(monde);
    appliquerCasses(monde);
    avancerFabrications(monde);
    lancerFileProjets(monde);
    decisionsConception(monde, (c) => commanderIA(c));
    decisionsFabrication(monde, (c) => commanderIA(c));
    // D-245 : usure des Grands Prix courus, puis remplacements (IA, ingénieur délégué, élément cassé).
    appliquerUsure(monde, (id) => facteurAbandon(monde, id), (e, p) => numeroVoiture(monde, e, p));
    decisionsMecanique(monde, (e) => !!e.delegationRecherche,
      (e) => (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && (p.poste === 'directeur_technique' || p.poste === 'team_principal'))?.id,
      (c) => commanderIA(c));
    // D-258 : changements d'architecture en cours d'ère (fin des chantiers, décisions de l'IA et des DT délégués).
    gererChangementsArchitecture(monde, (e: Ecurie) => !e.pilotee || !!e.delegationRecherche,
      (e: Ecurie) => (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && (p.poste === 'directeur_technique' || p.poste === 'team_principal'))?.id,
      (c) => commanderIA(c));
    // D-253 / D-254 : générations de moteurs (calendrier, préparation, choix des fournisseurs, entrée en vigueur).
    gererGenerationsMoteur(monde, (e: Ecurie) => !e.pilotee || !!e.delegationRecherche,
      (e: Ecurie) => (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === e.id && p.poste === 'team_principal')?.id,
      (c) => commanderIA(c));
  },
};

import { systemeReculVoiture } from './recul';

export function installerMonoplaces(moteur: Moteur): Moteur {
  moteur.ajouterSysteme(systemeMonoplaces);
  moteur.ajouterSysteme(systemeReculVoiture);
  moteur.commandes.enregistrer(commandeLancerProjet).enregistrer(commandeAnnulerProjet).enregistrer(commandeArchitecture).enregistrer(commandeSoufflerie).enregistrer(commandeSouffleriePiece).enregistrer(commandeRythme).enregistrer(commandeDilemme).enregistrer(commandePriorite).enregistrer(commandeFileProjets).enregistrer(commandeLancerFabrication).enregistrer(commandeMonterPiece).enregistrer(commandeMonterMeca).enregistrer(commandePreparationMoteur).enregistrer(commandeFournisseurMoteur).enregistrer(commandeChangementArchitecture).enregistrer(commandeProgrammeComprehension).enregistrer(commandeReserveCasses);
  return moteur;
}

export * from './recul';
