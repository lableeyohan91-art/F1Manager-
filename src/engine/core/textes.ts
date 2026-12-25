/**
 * Audit final (25/12) : élision devant un nom propre dans les textes du jeu (« de Haass », mais « d'Audy », « d'Apex »). Les noms qui
 * commencent par un h sont traités comme des h aspirés (« de Haass ») : choix le plus sûr pour des noms d'écuries et de marques.
 */
export function deNom(nom: string): string {
  return /^[aeiouyàâäéèêëîïôöûüœæ]/i.test(nom) ? `d'${nom}` : `de ${nom}`;
}

/** Audit final (25/12) : nom d'un poste en minuscules, accentué, dans une phrase (« pilote de réserve », pas « pilote reserve »). */
const POSTES_EN_MOTS: Record<string, string> = {
  team_principal: 'team principal', directeur_technique: 'directeur technique', directeur_sportif: 'directeur sportif',
  directeur_financier: 'directeur financier', responsable_aero: 'responsable aérodynamique', responsable_conception: 'responsable conception',
  pilote_titulaire: 'pilote titulaire', pilote_reserve: 'pilote de réserve', pilote_junior: 'pilote junior', ingenieur: 'ingénieur',
  chef_stands: 'chef des stands', recruteur_pilotes: 'recruteur pilotes', recruteur_staff: 'recruteur staff',
  ingenieur_piste: 'ingénieur de piste', ancien_pilote: 'ancien pilote',
};
export function posteEnMots(poste: string): string {
  return POSTES_EN_MOTS[poste] ?? poste.replace(/_/g, ' ');
}
