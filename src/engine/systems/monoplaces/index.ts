/** Phase 12a — monoplaces : physique, pièces, conception (D-170). */

import type { Moteur, Systeme } from '../../core/moteur';
import { avancerProjetsConception, commandeAnnulerProjet, commandeFileProjets, lancerFileProjets, commandeArchitecture, commandeDilemme, commandeLancerProjet, commandePriorite, commandeRythme, commandeSoufflerie, decisionsConception } from './conception';

export * from './physique';
export * from './pieces';
export * from './conception';
export * from './soufflerie';
export * from './fatigue';
export * from './dilemmes';
export * from './evenements';
export * from './depenses';
export * from './qualites';

/** Chaque semaine : avancement des projets (conception, fabrication, installation), puis décisions de l'IA et des DT délégués. */
export const systemeMonoplaces: Systeme = {
  nom: 'monoplaces.conception',
  executer({ monde, commanderIA }) {
    avancerProjetsConception(monde);
    lancerFileProjets(monde);
    decisionsConception(monde, (c) => commanderIA(c));
  },
};

import { systemeReculVoiture } from './recul';

export function installerMonoplaces(moteur: Moteur): Moteur {
  moteur.ajouterSysteme(systemeMonoplaces);
  moteur.ajouterSysteme(systemeReculVoiture);
  moteur.commandes.enregistrer(commandeLancerProjet).enregistrer(commandeAnnulerProjet).enregistrer(commandeArchitecture).enregistrer(commandeSoufflerie).enregistrer(commandeRythme).enregistrer(commandeDilemme).enregistrer(commandePriorite).enregistrer(commandeFileProjets);
  return moteur;
}

export * from './recul';
