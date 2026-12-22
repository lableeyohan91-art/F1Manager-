/**
 * Lot 1 du mode autonome (D-354) — « Ce qu'on attend de vous » : les trois exigences qui portent sur le classement constructeurs
 * (conseil, propriétaire, président), réunies en une seule lecture, avec leur enjeu et la raison de leur valeur. Lecture seule : aucune
 * règle n'est changée (D-179, D-215, D-220, D-314 restent telles quelles). Lu par : l'accueil, l'écran Direction et le bilan de saison.
 *
 * Pourquoi les cibles diffèrent (audit du testeur v1.99.15, § 5) : le propriétaire part du rang de la saison précédente (une place de
 * mieux, jamais au-dessus de ce que permettent les moyens), le président fixe trois paliers une fois pour toutes à l'arrivée du team
 * principal, d'après les moyens d'alors, et seul le conseil peut renvoyer, après une saison d'avertissement.
 */
import { CONSEIL, OBJECTIF_PROPRIETAIRE, PLAN_PRESIDENT, SATISFACTION_SPONSOR } from '../../balance/finances';
import { table, type Monde } from '../../core/monde';
import { TABLES, type ContratSponsoring, type Ecurie, type Finances, type Saison, type Sponsor } from '../../model/types';
import { rangAttenduMoyens } from './crises';
import { planPresident } from './president';
import { teamPrincipal } from '../humain/decision';

export type SourceAttente = 'conseil' | 'proprietaire' | 'president' | 'sponsor';

export interface Attente {
  source: SourceAttente;
  /** Qui juge (libellé). */
  qui: string;
  /** Place visée au championnat constructeurs (ou au-dessus), absente quand rien n'est exigé. */
  place?: number;
  /** Saison jugée. */
  annee?: number;
  /** Ce qui se passe si la cible est atteinte ou manquée. */
  enjeu: string;
  /** Pourquoi cette cible-là. */
  raison: string;
  /** Situation avec le rang actuel (absent tant que la saison n'a pas commencé ou pour une saison future). */
  etat?: 'atteint' | 'en retard';
  /** Gravité pour l'affichage : le renvoi possible passe avant le reste. */
  grave: boolean;
}

const financesDe = (m: Monde, id: string) => (Object.values(table(m, TABLES.finances)) as unknown as Finances[]).find((f) => f.ecurie === id);
const place = (p: number) => (p === 1 ? 'le titre' : `${p}e place ou mieux`);
/** Rang affichable (« 1er », « 2e »). */
export const rangTexte = (p: number) => `${p}${p === 1 ? 'er' : 'e'}`;

/** Rang constructeurs actuel de l'écurie (0 si la saison n'a pas commencé). */
export function rangActuel(monde: Monde, idEcurie: string): number {
  const s = table(monde, TABLES.saisons)[`ssn_${monde.date.annee}`] as unknown as Saison | undefined;
  if (!s || !s.constructeurs.some((c) => c.points > 0)) return 0;
  return s.constructeurs.findIndex((c) => c.ecurie === idEcurie) + 1;
}

/** Les exigences de la saison pour une écurie, dans l'ordre : conseil, propriétaire, président. */
export function attentesSaison(monde: Monde, idEcurie: string): Attente[] {
  const e = table(monde, TABLES.ecuries)[idEcurie] as unknown as Ecurie | undefined;
  const fi = financesDe(monde, idEcurie);
  if (!e || !fi) return [];
  const rang = rangActuel(monde, idEcurie);
  const etat = (cible: number, annee: number): Attente['etat'] => (rang && annee === monde.date.annee ? (rang <= cible ? 'atteint' : 'en retard') : undefined);
  const attendu = Math.round(rangAttenduMoyens(monde, idEcurie));
  const res: Attente[] = [];

  // Conseil (D-215, D-220) : seul à pouvoir renvoyer, et jamais sans une saison d'avertissement.
  const av = e.avertissementConseil;
  // L'avertissement est donné en semaine 1 de la saison qu'il juge (`annee`), et jugé en semaine 1 de la suivante.
  if (av && av.annee === monde.date.annee && av.personne === teamPrincipal(monde, idEcurie)?.id) {
    res.push({ source: 'conseil', qui: 'Le conseil', place: av.objectif, annee: av.annee, grave: true, etat: etat(av.objectif, av.annee),
      enjeu: `Si manqué : renvoi en fin de saison. Si atteint : l'avertissement est levé.`,
      raison: `Avertissement reçu après des résultats loin de vos moyens (avec vos moyens, on vous attend ${attendu}e).` });
  } else {
    const seuil = Math.min(attendu + CONSEIL.ecartGrave, 99);
    res.push({ source: 'conseil', qui: 'Le conseil', grave: false,
      enjeu: `Pas de menace cette saison : le conseil ne renvoie qu'après une saison d'avertissement.`,
      raison: `Il compare vos résultats à vos moyens (avec eux, on vous attend ${attendu}e). Un avertissement devient possible en finissant ${seuil}e ou plus bas, ou ${attendu + CONSEIL.ecartRepete}e ou plus bas deux saisons de suite (sauf progression d'au moins ${CONSEIL.progressionPlaces} places).` });
  }

  // Propriétaire (D-179, D-215) : objectif annuel ; prime seulement pour une progression, hors haut de grille (dynasties).
  const o = fi.objectifProprietaire;
  if (o && o.annee === monde.date.annee) {
    const prime = o.place < (o.depart ?? o.place + 1) && (o.depart ?? 0) >= OBJECTIF_PROPRIETAIRE.placeMinBonus;
    res.push({ source: 'proprietaire', qui: 'Le propriétaire', place: o.place, annee: o.annee, grave: false, etat: etat(o.place, o.annee),
      enjeu: prime ? `Si atteint : son apport augmente de ${Math.round(100 * OBJECTIF_PROPRIETAIRE.bonusApport)} % la saison suivante. Si manqué : aucune sanction.`
        : `Pas de prime possible (elle ne récompense qu'une progression hors des ${OBJECTIF_PROPRIETAIRE.placeMinBonus - 1} premières places). Si manqué : aucune sanction.`,
      raison: o.depart ? `Une place de mieux que la saison dernière (${o.depart}e), jamais au-delà de ce que permettent vos moyens (avec eux, on vous attend ${attendu}e).` : `Fixé d'après vos moyens.` });
  }

  // Président (D-314) : trois paliers fixés à l'arrivée du team principal, jugés à 3, 6 et 9 saisons.
  const plan = planPresident(monde, idEcurie);
  const palier = plan?.paliers.find((x) => !x.resultat);
  if (plan && palier) {
    const n = plan.paliers.indexOf(palier) + 1;
    const prime = palier.place < plan.attendu && plan.attendu >= OBJECTIF_PROPRIETAIRE.placeMinBonus;
    res.push({ source: 'president', qui: 'Le président', place: palier.place, annee: palier.annee, grave: false, etat: etat(palier.place, palier.annee),
      enjeu: prime ? `Si atteint : l'apport du propriétaire augmente de ${Math.round(100 * PLAN_PRESIDENT.bonusApport)} % la saison suivante. Si manqué : aucune sanction.` : `Si manqué : aucune sanction.`,
      raison: `Palier ${n} sur ${plan.paliers.length} de son plan, fixé à votre arrivée d'après les moyens d'alors (on vous attendait ${plan.attendu}e) : ${place(palier.place)} en ${palier.annee}.` });
  }

  // Sponsor titre (phase 11c) : clauses annuelles avec prime ; une clause manquée baisse sa satisfaction, et avec une clause de sortie il
  // peut partir. Seule la clause de rang porte sur le classement constructeurs ; les autres sont décrites telles quelles.
  const ct = (Object.values(table(monde, TABLES.contratsSponsoring)) as unknown as ContratSponsoring[]).find((c) => c.ecurie === idEcurie && c.statut === 'actif' && c.rang === 'titre' && c.debut <= monde.date.annee && c.fin >= monde.date.annee);
  if (ct && ct.clauses.length) {
    const sp = table(monde, TABLES.sponsors)[ct.sponsor] as unknown as Sponsor | undefined;
    const lib = (c: ContratSponsoring['clauses'][number]) => c.type === 'rang' || c.type === 'progression' ? place(c.seuil) : c.type === 'podium' ? 'au moins un podium' : c.type === 'victoire' ? 'au moins une victoire' : `${c.seuil} arrivées dans les points`;
    const rangCl = ct.clauses.find((c) => c.type === 'rang' || c.type === 'progression');
    const risque = ct.clauseSortie && ct.fin > monde.date.annee && ct.satisfaction < SATISFACTION_SPONSOR.seuilRupture + SATISFACTION_SPONSOR.perteBase;
    res.push({ source: 'sponsor', qui: `Le sponsor titre${sp ? ` (${sp.nom})` : ''}`, ...(rangCl ? { place: rangCl.seuil, etat: etat(rangCl.seuil, monde.date.annee) } : {}), annee: monde.date.annee, grave: false,
      enjeu: `Clauses : ${ct.clauses.map((c) => `${lib(c)} (prime ${c.primeMEUR.toLocaleString('fr-FR')} M€)`).join(', ')}. Si manquées : pas de prime et sa satisfaction baisse${ct.clauseSortie ? ' ; trop basse, il peut partir avant la fin du contrat' : ''}.${risque ? ' Il est déjà peu satisfait.' : ''}`,
      raison: `Fixées à la signature du contrat (variante ${ct.variante}).` });
  }
  return res;
}
