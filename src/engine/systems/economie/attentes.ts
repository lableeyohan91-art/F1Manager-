/**
 * Lot 1 du mode autonome (D-354) — « Ce qu'on attend de vous » : les trois exigences qui portent sur le classement constructeurs
 * (conseil, propriétaire, président), réunies en une seule lecture, avec leur enjeu et la raison de leur valeur. Lecture seule : aucune
 * règle n'est changée (D-179, D-215, D-220, D-314 restent telles quelles). Lu par : l'accueil, l'écran Direction et le bilan de saison.
 *
 * Pourquoi les cibles diffèrent (audit du testeur v1.99.15, § 5) : le propriétaire part du rang de la saison précédente (une place de
 * mieux, davantage si les moyens le permettent), le président fixe trois paliers une fois pour toutes à l'arrivée du team
 * principal, d'après les moyens d'alors, et seul le conseil peut renvoyer, après une saison d'avertissement.
 */
import { CONSEIL, OBJECTIF_PROPRIETAIRE, PLAN_PRESIDENT, SATISFACTION_SPONSOR } from '../../balance/finances';
import { CONFERENCES } from '../../balance/medias';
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

  // Conseil (D-215, D-220) : seul à pouvoir renvoyer, et jamais sans une saison d'avertissement. L'avertissement porte sur la saison
  // `annee` : donné en semaine 1 de cette saison, ou lors d'un rachat en cours d'année pour la saison suivante (crises.ts) ; jugé en
  // semaine 1 de la saison d'après.
  const Y = monde.date.annee;
  const n = Object.values(table(monde, TABLES.ecuries)).filter((x) => (x as unknown as Ecurie).statut === 'active').length;
  const av = e.avertissementConseil;
  // Même exigence que le jugement (`evaluerTeamPrincipal`) : « viser le titre » en conférence la relève pour la saison.
  const titre = e.objectifAnnonce?.annee === Y && e.objectifAnnonce.niveau === 'titre';
  const attenduConseil = titre ? Math.min(attendu, CONFERENCES.objectifTitreRangAttendu) : attendu;
  if (av && (av.annee === Y || av.annee === Y + 1) && av.personne === teamPrincipal(monde, idEcurie)?.id) {
    const plusTard = av.annee === Y + 1;
    res.push({ source: 'conseil', qui: 'Le conseil', place: av.objectif, annee: av.annee, grave: true, etat: etat(av.objectif, av.annee),
      enjeu: plusTard ? `Avertissement pour la saison ${av.annee} : si l'objectif est manqué, renvoi à la fin de cette saison-là ; tenu, il est levé.` : `Si manqué : renvoi en fin de saison. Si atteint : l'avertissement est levé.`,
      raison: plusTard ? `Le nouveau propriétaire veut juger lui-même le team principal sur la saison ${av.annee}.` : `Avertissement reçu après des résultats loin de ce qu'on attend de vos moyens (${rangTexte(attendu)}).` });
  } else {
    const g = attenduConseil + CONSEIL.ecartGrave, r = attenduConseil + CONSEIL.ecartRepete;
    const cas = [g <= n ? `finir ${rangTexte(g)} ou plus bas` : '', r <= n ? `finir ${rangTexte(r)} ou plus bas deux saisons de suite (sauf remontée d'au moins ${CONSEIL.progressionPlaces} places)` : ''].filter(Boolean);
    res.push({ source: 'conseil', qui: 'Le conseil', grave: false,
      enjeu: `Pas de menace cette saison : le conseil ne renvoie qu'après une saison d'avertissement.`,
      raison: `Il compare vos résultats à ce qu'on attend des moyens hérités à votre arrivée (revus périodiquement) : ${rangTexte(attenduConseil)}${titre ? ` (vous avez annoncé viser le titre)` : ''}. ` +
        (cas.length ? `Selon sa patience, il peut vous avertir si vous ${cas.join(', ou ')}. Une saison de nouveau règlement ne suffit pas seule.` : `Avec ces moyens, aucun classement ne peut vous valoir un avertissement.`) });
  }

  // Propriétaire (D-179, D-215) : objectif annuel ; prime seulement pour une progression, hors haut de grille (dynasties).
  const o = fi.objectifProprietaire;
  if (o && o.annee === monde.date.annee) {
    const prime = o.place < (o.depart ?? o.place + 1) && (o.depart ?? 0) >= OBJECTIF_PROPRIETAIRE.placeMinBonus;
    res.push({ source: 'proprietaire', qui: 'Le propriétaire', place: o.place, annee: o.annee, grave: false, etat: etat(o.place, o.annee),
      enjeu: prime ? `Si atteint : son apport augmente de ${Math.round(100 * OBJECTIF_PROPRIETAIRE.bonusApport)} % la saison suivante. Si manqué : aucune sanction.`
        : `Pas de prime possible (elle ne récompense qu'une progression hors des ${OBJECTIF_PROPRIETAIRE.placeMinBonus - 1} premières places). Si manqué : aucune sanction.`,
      raison: o.depart ? `Au moins une place de mieux que la saison dernière (${rangTexte(o.depart)}), et davantage si vos moyens le permettent (on en attend ${rangTexte(attendu)}).` : `Fixé d'après vos moyens.` });
  }

  // Président (D-314) : trois paliers fixés à l'arrivée du team principal, jugés à 3, 6 et 9 saisons.
  const plan = planPresident(monde, idEcurie);
  const palier = plan?.paliers.find((x) => !x.resultat);
  if (plan && palier) {
    const k = plan.paliers.indexOf(palier) + 1;
    const prime = palier.place < plan.attendu && plan.attendu >= OBJECTIF_PROPRIETAIRE.placeMinBonus;
    res.push({ source: 'president', qui: 'Le président', place: palier.place, annee: palier.annee, grave: false, etat: etat(palier.place, palier.annee),
      enjeu: prime ? `Si atteint : l'apport du propriétaire augmente de ${Math.round(100 * PLAN_PRESIDENT.bonusApport)} % la saison suivante. Si manqué : aucune sanction.` : `Si manqué : aucune sanction.`,
      raison: `Palier ${k} sur ${plan.paliers.length} de son plan commencé en ${plan.debut}, fixé d'après les moyens d'alors (on vous attendait ${rangTexte(plan.attendu)}) : ${place(palier.place)} en ${palier.annee}.` });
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
