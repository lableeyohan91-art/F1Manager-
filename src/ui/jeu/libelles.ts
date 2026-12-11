/** Libellés partagés des écrans d'équipe et de marché (compétences, postes). Affichage seulement. */
import { LIBELLES_POSTES } from '../diagnostic/outils';

export const LIB_COMPETENCES: Record<string, string> = {
  freinage: 'Freinage', viragesLents: 'Virages lents', viragesRapides: 'Virages rapides', motricite: 'Motricité', depassement: 'Dépassement', defense: 'Défense',
  departs: 'Départs', pluie: 'Pluie', gestionPneus: 'Gestion des pneus', retourTechnique: 'Retour technique', condition: 'Condition physique', regularite: 'Régularité',
  intelligenceCourse: 'Intelligence de course', leadership: 'Leadership', communication: 'Communication', adaptabilite: 'Adaptabilité', gestionHumaine: 'Gestion humaine',
  negociation: 'Négociation', politique: 'Politique', relationConseil: 'Relation avec le conseil', visionTechnique: 'Vision technique', gestionProjet: 'Gestion de projet',
  organisationStands: 'Organisation des stands', strategie: 'Stratégie', reglement: 'Règlement', gestionPilotes: 'Gestion des pilotes', gestionBudgetaire: 'Gestion budgétaire',
  maitrisePlafond: 'Maîtrise du plafond', detection: 'Détection', reseau: 'Réseau', aerodynamique: 'Aérodynamique', rigueur: 'Rigueur', innovation: 'Innovation', correlation: 'Corrélation', conception: 'Conception', specialite: 'Spécialité',
  reglages: 'Réglages', analyse: 'Analyse des données',
};

/** Nom d'un poste en français. */
export const libellePoste = (x: string) => (x === 'chef_stands' ? 'Chef des stands' : LIBELLES_POSTES[x] ?? x.replace(/_/g, ' '));
