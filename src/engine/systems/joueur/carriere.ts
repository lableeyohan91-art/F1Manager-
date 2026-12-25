/**
 * Phase 14 (D-217, fiche docs/systemes/phase-14-carriere-joueur.md) — carrière du manager joueur : bilan de chaque saison dirigée,
 * réputation (calculée), offres de poste (sans poste, ou approché en poste après la saison), prise d'un nouveau poste, refus, retraite.
 * Les écuries jugent le manager avec ce que leur conseil lit déjà : classement obtenu contre classement attendu (D-215).
 */
import { deNom } from '../../core/textes';
import { CARRIERE_MANAGER, DELEGATION_RECHERCHE_DEFAUT, DELEGATION_STANDS_DEFAUT, DELEGATIONS_DEFAUT } from '../../balance/joueur';
import { ajouterSemaines, rangSemaine, type DateJeu } from '../../core/calendrier';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { table, type Monde, type OffreManager } from '../../core/monde';
import type { Systeme } from '../../core/moteur';
import { TABLES, type Ecurie, type Personne, type Saison } from '../../model/types';
import { contratEmploi, creerContrat, liberer, pourvoirPostes } from '../humain/contrats';
import { teamPrincipal, valeurMarche } from '../humain/decision';
import { financesDe, rangAttendu } from '../economie';
import { ecuriesActives } from '../saison/performance';
import { equipeStands } from '../stands';

const ecurieDe = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined;
const personneDe = (m: Monde, id: string) => table(m, TABLES.personnes)[id] as unknown as Personne | undefined;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Réputation du manager (points) : places gagnées sur le rang attendu, titres, moins les renvois. */
export function reputationManager(monde: Monde): number {
  const j = monde.joueur;
  if (!j) return 0;
  const C = CARRIERE_MANAGER;
  const s = (j.saisons ?? []).reduce((t, x) => t + (x.attendu - x.rang) * C.parPlace + (x.titre ? C.parTitre : 0), 0);
  const renvois = (j.carriere ?? []).filter((x) => x.motif === 'renvoi').length;
  return r1(s - renvois * C.parRenvoi);
}

/** Réputation exigée par une écurie pour confier son poste de team principal au manager. */
export function exigenceEcurie(monde: Monde, idEcurie: string): number {
  const n = ecuriesActives(monde).length, C = CARRIERE_MANAGER;
  const attendu = rangAttendu(monde, idEcurie);
  return r1(C.seuilMin + ((n - attendu) / Math.max(1, n - 1)) * (C.seuilMax - C.seuilMin));
}

function rangDerniereSaison(monde: Monde, idEcurie: string): { rang: number; annee: number } | null {
  const s = (Object.values(table(monde, TABLES.saisons)) as unknown as Saison[]).filter((x) => x.termine).sort((a, b) => b.annee - a.annee)[0];
  if (!s) return null;
  const r = s.constructeurs.findIndex((c) => c.ecurie === idEcurie) + 1;
  return r ? { rang: r, annee: s.annee } : null;
}

/** Pourquoi une écurie de l'IA cherche un nouveau team principal (null : elle ne cherche pas). */
function raisonDeChercher(monde: Monde, e: Ecurie): string | null {
  const tp = teamPrincipal(monde, e.id);
  if (!tp) return 'le poste est vacant';
  if (e.avertissementConseil?.personne === tp.id) return `le conseil a averti ${tp.prenom} ${tp.nom}`;
  const d = rangDerniereSaison(monde, e.id);
  if (d && d.rang - rangAttendu(monde, e.id) >= CARRIERE_MANAGER.ecartInteret) return `${d.rang}e la saison dernière, loin de ses moyens`;
  return null;
}

function creerOffre(monde: Monde, e: Ecurie, raison: string): OffreManager {
  const tp = teamPrincipal(monde, e.id), j = monde.joueur!;
  const c = tp ? contratEmploi(monde, tp.id) : undefined;
  const p = personneDe(monde, j.personne)!;
  const o: OffreManager = {
    ecurie: e.id, salaireMEUR: r1(c?.salaireMEUR ?? valeurMarche(monde, { ...p, poste: 'team_principal' })), dureeAnnees: CARRIERE_MANAGER.dureeContratAnnees,
    expire: ajouterSemaines(monde.date, CARRIERE_MANAGER.dureeOffreSemaines), raison, exigence: exigenceEcurie(monde, e.id),
  };
  (j.offres ??= []).push(o);
  ajouterEvenement(monde, {
    type: 'joueur.offre_poste', acteurs: [{ id: j.personne, role: 'personne' }, { id: e.id, role: 'organisation' }], importance: 4, visibilite: 'prive',
    contexte: { salaire: o.salaireMEUR, raison, exigence: o.exigence, reputation: reputationManager(monde) },
    texte: `${e.nom} vous propose de devenir son team principal (${o.salaireMEUR} M€ par an sur ${o.dureeAnnees} ans) : ${raison}.`,
  });
  return o;
}

/** Bilan de la saison dirigée (après la dernière semaine des contrats) ; offres au manager. */
export const systemeCarriereJoueur: Systeme = {
  nom: 'joueur.carriere',
  executer({ monde, date }) {
    const j = monde.joueur;
    if (!j || j.etat === 'retraite') return;
    const C = CARRIERE_MANAGER;
    // 1. Bilan de la saison dirigée.
    if (j.etat === 'actif' && date.semaine === 51) {
      const d = rangDerniereSaison(monde, j.ecurie);
      if (d && d.annee === date.annee && !(j.saisons ?? []).some((x) => x.annee === d.annee)) {
        (j.saisons ??= []).push({ annee: d.annee, ecurie: j.ecurie, rang: d.rang, attendu: rangAttendu(monde, j.ecurie), titre: d.rang === 1 });
        j.saisons = j.saisons.slice(-C.saisonsGardees);
      }
    }
    // 2. Offres expirées.
    const maintenant = rangSemaine(date);
    j.offres = (j.offres ?? []).filter((o) => rangSemaine(o.expire) > maintenant && ecurieDe(monde, o.ecurie)?.statut === 'active');
    if (date.semaine % C.pasSemaines !== 0) return;
    const enPoste = j.etat === 'actif';
    if (enPoste && date.semaine < C.semaineOffresEnPoste) return;
    // 3. Nouvelles offres : écuries de l'IA qui cherchent, accessibles à la réputation du manager.
    const rep = reputationManager(monde);
    const refusee = (id: string) => (j.refus ?? []).some((x) => x.ecurie === id && x.annee === date.annee);
    const dejaOfferte = (id: string) => (j.offres ?? []).some((o) => o.ecurie === id);
    const candidates = ecuriesActives(monde)
      .filter((e) => !e.pilotee && e.id !== (enPoste ? j.ecurie : '') && !refusee(e.id) && !dejaOfferte(e.id) && exigenceEcurie(monde, e.id) <= rep)
      .filter((e) => !enPoste || rangAttendu(monde, e.id) <= rangAttendu(monde, j.ecurie) - C.ecartMieuxDotee)
      .sort((a, b) => rangAttendu(monde, a.id) - rangAttendu(monde, b.id) || (a.id < b.id ? -1 : 1));
    for (const e of candidates) {
      if ((j.offres ?? []).length >= C.offresMax) break;
      const raison = raisonDeChercher(monde, e);
      if (raison) creerOffre(monde, e, raison);
    }
    // 4. Filet : sans poste et sans offre depuis longtemps, l'écurie accessible la moins exigeante fait une offre.
    if (!enPoste && !(j.offres ?? []).length && j.sansPosteDepuis && maintenant - rangSemaine(j.sansPosteDepuis) >= C.semainesFilet) {
      const filet = ecuriesActives(monde).filter((e) => !e.pilotee && !refusee(e.id)).sort((a, b) => exigenceEcurie(monde, a.id) - exigenceEcurie(monde, b.id) || (a.id < b.id ? -1 : 1))[0];
      if (filet) { creerOffre(monde, filet, 'son conseil veut un nouvel élan'); j.sansPosteDepuis = { ...date }; }
    }
  },
};

/** Le manager quitte son poste (départ volontaire pour une autre écurie) : l'IA reprend l'écurie et nomme un successeur. */
function quitterPoste(monde: Monde, motif: 'depart' | 'retraite'): void {
  const j = monde.joueur!, e = ecurieDe(monde, j.ecurie), p = personneDe(monde, j.personne)!;
  const c = contratEmploi(monde, p.id);
  if (c) liberer(monde, p, c, 'demission');
  if (e) { e.pilotee = false; delete e.delegations; e.delegationRecherche = false; delete e.consignesCourse; delete e.styleStrategie; delete e.programmesEssais; const fj = financesDe(monde, e.id); if (fj) delete fj.reserveCassesMEUR; /* réglages du joueur non laissés à l'IA (23/12, réserve des casses : audit final 25/12) */ const eq = equipeStands(monde, e.id); if (eq) eq.delegation = false; }
  const der = (j.carriere ?? []).at(-1);
  if (der && der.fin === undefined) { der.fin = monde.date.annee; der.motif = motif; }
  if (e && !teamPrincipal(monde, e.id)) pourvoirPostes(monde, true);
}

export const commandePrendrePoste: DefinitionCommande = {
  type: 'joueur.prendre_poste',
  valider(monde, c) {
    const j = monde.joueur;
    if (!j || j.etat === 'retraite') return 'Aucun manager en activité.';
    if (c.auteur !== j.personne) return 'Seul le manager peut accepter une offre.';
    const o = (j.offres ?? []).find((x) => x.ecurie === c.parametres['ecurie']);
    if (!o) return 'Aucune offre de cette écurie.';
    const e = ecurieDe(monde, o.ecurie);
    if (!e || e.statut !== 'active') return 'Cette écurie n’existe plus.';
    if (e.pilotee) return 'Cette écurie est déjà dirigée par un joueur.';
    return null;
  },
  appliquer({ monde }, c) {
    const j = monde.joueur!, o = j.offres!.find((x) => x.ecurie === c.parametres['ecurie'])!;
    const e = ecurieDe(monde, o.ecurie)!, p = personneDe(monde, j.personne)!;
    const ancienneEcurie = j.etat === 'actif' ? j.ecurie : null;
    if (ancienneEcurie) quitterPoste(monde, 'depart');
    const ancien = teamPrincipal(monde, e.id), ancienContrat = ancien ? contratEmploi(monde, ancien.id) : undefined;
    const evt = ajouterEvenement(monde, {
      type: 'joueur.prise_de_fonction', acteurs: [{ id: p.id, role: 'personne' }, { id: e.id, role: 'organisation' }, ...(ancien ? [{ id: ancien.id, role: 'remplace' }] : []), ...(ancienneEcurie ? [{ id: ancienneEcurie, role: 'ancienne' }] : [])],
      importance: 4, visibilite: 'public', contexte: { ancien: ancien?.id ?? null, salaire: o.salaireMEUR, ancienneEcurie },
      texte: `${p.prenom} ${p.nom} prend la tête ${deNom(e.nom)}${ancien ? `, à la place ${deNom(ancien.prenom)} ${ancien.nom}` : ''}${ancienneEcurie ? ` (il quitte ${ecurieDe(monde, ancienneEcurie)?.nom ?? ancienneEcurie})` : ''}.`,
    });
    if (ancien && ancienContrat) liberer(monde, ancien, ancienContrat, 'rupture_employeur', [evt.id]);
    p.statut = 'actif';
    p.ecurie = e.id;
    creerContrat(monde, p, e.id, 'team_principal', monde.date.annee, o.dureeAnnees, o.salaireMEUR, false);
    e.pilotee = true;
    e.delegations = { ...DELEGATIONS_DEFAUT, stands: DELEGATION_STANDS_DEFAUT };
    e.delegationRecherche = DELEGATION_RECHERCHE_DEFAUT;
    const eq = equipeStands(monde, e.id);
    if (eq) eq.delegation = DELEGATION_STANDS_DEFAUT;
    delete e.avertissementConseil; // D-215 : l'avertissement ne suit pas le nouveau team principal
    j.ecurie = e.id; j.etat = 'actif'; j.depuis = { ...monde.date }; j.offres = []; delete j.sansPosteDepuis;
    (j.carriere ??= []).push({ ecurie: e.id, debut: monde.date.annee });
  },
};

export const commandeRefuserOffre: DefinitionCommande = {
  type: 'joueur.refuser_offre',
  valider(monde, c) {
    const j = monde.joueur;
    if (!j || c.auteur !== j.personne) return 'Seul le manager peut refuser une offre.';
    return (j.offres ?? []).some((x) => x.ecurie === c.parametres['ecurie']) ? null : 'Aucune offre de cette écurie.';
  },
  appliquer({ monde }, c) {
    const j = monde.joueur!, id = String(c.parametres['ecurie']);
    j.offres = j.offres!.filter((x) => x.ecurie !== id);
    (j.refus ??= []).push({ ecurie: id, annee: monde.date.annee });
    j.refus = j.refus.filter((x) => x.annee >= monde.date.annee - 1);
    ajouterEvenement(monde, { type: 'joueur.offre_refusee', acteurs: [{ id: j.personne, role: 'personne' }, { id, role: 'organisation' }], importance: 1, visibilite: 'prive', contexte: {}, texte: `Vous déclinez l'offre ${deNom(ecurieDe(monde, id)?.nom ?? id)}.` });
  },
};

export const commandeRetraiteManager: DefinitionCommande = {
  type: 'joueur.retraite',
  valider(monde, c) {
    const j = monde.joueur;
    if (!j || j.etat === 'retraite') return 'Aucun manager en activité.';
    return c.auteur === j.personne ? null : 'Seul le manager décide de sa retraite.';
  },
  appliquer({ monde }) {
    const j = monde.joueur!, p = personneDe(monde, j.personne)!;
    if (j.etat === 'actif') quitterPoste(monde, 'retraite');
    p.statut = 'retraite'; p.ecurie = ''; p.retraiteDepuis = monde.date.annee;
    j.etat = 'retraite'; j.offres = [];
    j.evenementFin = ajouterEvenement(monde, { type: 'joueur.retraite', acteurs: [{ id: p.id, role: 'personne' }], importance: 4, visibilite: 'public', contexte: { reputation: reputationManager(monde) }, texte: `${p.prenom} ${p.nom} met fin à sa carrière de team principal.` }).id;
  },
};

/** Date du jeu utilisée par l'écran : semaines restantes d'une offre. */
export const semainesRestantes = (monde: Monde, d: DateJeu) => rangSemaine(d) - rangSemaine(monde.date);
