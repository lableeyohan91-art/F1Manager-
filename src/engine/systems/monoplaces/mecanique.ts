/**
 * D-245 — usure du moteur, de la partie électrique et de la boîte de vitesses (fiche docs/systemes/fiche-usure-moteur.md).
 * Chaque voiture d'une écurie a, pour la saison, la liste des éléments utilisés (vie restante 1 → 0) et l'élément monté de chaque type.
 * - Usure après chaque Grand Prix : circuit, écurie (motoriste ou département fiabilité, ± 8 %), choc d'un accident.
 * - En course : perte de temps sous 40 % de vie, risque de panne sous 20 % ; à 0 %, l'élément est cassé.
 * - Monter un élément neuf au-delà du quota : places de pénalité sur la grille du Grand Prix suivant, et un coût (le quota est
 *   payé par un forfait compté dans les frais d'exploitation, le plafond étant relevé d'autant).
 * - Commande commune `mecanique.monter` (joueur et IA) ; l'IA et l'ingénieur délégué changent sous `seuilIA`.
 * Paramètre `mecanique.usure` (1 par défaut ; 0 = ancien fonctionnement, pannes au hasard seulement).
 */

import { MECANIQUE, TYPES_MECA, type TypeMeca } from '../../balance/monoplaces';
import type { DefinitionCommande } from '../../core/commandes';
import { ajouterEvenement } from '../../core/evenements';
import { idsTries, parametre, table, type Monde } from '../../core/monde';
import { TABLES, type Circuit, type Ecurie, type EtatMecaVoiture, type GrandPrix, type Motoriste, type Personne } from '../../model/types';
import { depenser, enveloppeRestante } from './depenses';

const r3 = (x: number) => Math.round(x * 1000) / 1000;
const ecurieDe = (m: Monde, id: string) => table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined;

/** L'usure est-elle active (paramètre `mecanique.usure`) ? */
export const usureActive = (monde: Monde) => parametre(monde, 'mecanique.usure', 1) > 0;

/** Forfait annuel des éléments du quota (deux voitures), compté dans les frais d'exploitation ; le plafond est relevé d'autant. */
export function forfaitMecanique(monde: Monde): number {
  if (!usureActive(monde)) return 0;
  return MECANIQUE.voitures * TYPES_MECA.reduce((a, t) => a + MECANIQUE.types[t].quota * MECANIQUE.types[t].prixMEUR, 0);
}

/** État d'une voiture (créé, ou remis à neuf en début de saison : un élément neuf de chaque type). */
export function etatMeca(monde: Monde, e: Ecurie, voiture: number): EtatMecaVoiture {
  if (!e.mecanique || e.mecanique.saison !== monde.date.annee) e.mecanique = { saison: monde.date.annee, voitures: {} };
  const v = (e.mecanique.voitures[String(voiture)] ??= { elements: {}, monte: {} });
  for (const t of TYPES_MECA) if (!v.elements[t]?.length) { v.elements[t] = [1]; v.monte[t] = 0; }
  return v;
}

/** État d'une voiture en lecture seule (sans le créer) : absent tant que la saison n'a pas commencé pour elle (tout est neuf). */
export function lireMeca(monde: Monde, e: Ecurie, voiture: number): EtatMecaVoiture | undefined {
  return e.mecanique?.saison === monde.date.annee ? e.mecanique.voitures[String(voiture)] : undefined;
}

/** Vie restante de l'élément monté (1 si l'usure est inactive ou l'élément neuf). Lecture seule. */
export function vieMontee(monde: Monde, e: Ecurie, voiture: number, t: TypeMeca): number {
  if (!usureActive(monde)) return 1;
  const v = lireMeca(monde, e, voiture);
  return v?.elements[t]?.[v.monte[t] ?? 0] ?? 1;
}

/** Perte de temps due à l'usure (% du tour) d'une voiture. */
export function perteMecaPct(monde: Monde, e: Ecurie, voiture: number): number {
  if (!usureActive(monde)) return 0;
  return r3(TYPES_MECA.reduce((a, t) => a + MECANIQUE.types[t].pertePct * Math.max(0, (MECANIQUE.seuilPerte - vieMontee(monde, e, voiture, t)) / MECANIQUE.seuilPerte), 0));
}

/** Probabilité de panne d'un élément pendant un Grand Prix, selon sa vie restante. */
export function probaPanneElement(vie: number): number {
  if (vie <= 0) return 1;
  const sous = Math.max(0, (MECANIQUE.seuilRisque - vie) / MECANIQUE.seuilRisque);
  return MECANIQUE.panneBase + MECANIQUE.panneUsure * sous * sous;
}

/** Probabilités de panne des trois éléments montés d'une voiture (vide si l'usure est inactive). */
export function pannesElements(monde: Monde, e: Ecurie, voiture: number): { type: TypeMeca; p: number }[] {
  if (!usureActive(monde)) return [];
  return TYPES_MECA.map((t) => ({ type: t, p: probaPanneElement(vieMontee(monde, e, voiture, t)) }));
}

/** Facteur d'usure propre à l'écurie (± `ecartEcurie`) : motoriste (moteur, électrique) ou département fiabilité (boîte). */
export function facteurEcurieMeca(monde: Monde, e: Ecurie, t: TypeMeca, facteurFiabilite: number): number {
  const K = MECANIQUE;
  if (K.types[t].motoriste) {
    const mot = table(monde, TABLES.motoristes)[e.motoriste] as unknown as Motoriste | undefined;
    const x = Math.max(-1, Math.min(1, ((mot?.niveau ?? K.niveauReference) - K.niveauReference) / K.niveauEtendue));
    return 1 - K.ecartEcurie * x;
  }
  // Facteur d'abandon du département fiabilité (1 = référence) ramené à ± `ecartEcurie`.
  return 1 + K.ecartEcurie * Math.max(-1, Math.min(1, facteurFiabilite - 1));
}

/** Usure d'un Grand Prix pour un élément (avant choc). */
export function usureGP(monde: Monde, e: Ecurie, t: TypeMeca, circuit: Circuit | undefined, facteurFiabilite: number): number {
  const K = MECANIQUE, d = K.types[t];
  const fc = d.circuit ? K.circuitMin + K.circuitParPoint * ((circuit?.exigences.lignesDroites ?? 3) - 1) : 1;
  return (fc * facteurEcurieMeca(monde, e, t, facteurFiabilite)) / d.vieGP;
}

/** Nombre d'éléments neufs utilisés cette saison (quota compris) ; places de pénalité qu'un nouvel élément coûterait. */
export function utilises(monde: Monde, e: Ecurie, voiture: number, t: TypeMeca): number {
  return lireMeca(monde, e, voiture)?.elements[t]?.length ?? 1;
}
export function penaliteSiNeuf(monde: Monde, e: Ecurie, voiture: number, t: TypeMeca): number {
  const n = utilises(monde, e, voiture, t) + 1, q = MECANIQUE.types[t].quota;
  return n <= q ? 0 : n === q + 1 ? MECANIQUE.penalitePremiere : MECANIQUE.penaliteSuivante;
}

/** Monte un élément (neuf, ou un ancien de la saison) : pénalité et coût au-delà du quota, événement avec ses causes. */
function monter(monde: Monde, e: Ecurie, voiture: number, t: TypeMeca, unite: number | 'neuf', auteur: string, cause: string): void {
  const v = etatMeca(monde, e, voiture);
  const d = MECANIQUE.types[t];
  let penalite = 0, cout = 0;
  if (unite === 'neuf') {
    penalite = penaliteSiNeuf(monde, e, voiture, t);
    if (v.elements[t]!.length >= d.quota) { cout = d.prixMEUR; depenser(monde, e.id, cout); }
    v.elements[t]!.push(1);
    v.monte[t] = v.elements[t]!.length - 1;
    if (penalite) v.penalite = (v.penalite ?? 0) + penalite;
  } else v.monte[t] = unite;
  // Sauvegarde bornée : un changement courant de l'IA (sans pénalité, sans casse) n'est pas consigné ; ceux du joueur, les pénalités
  // et les casses le sont.
  if (!penalite && cause !== 'casse' && !e.pilotee) return;
  ajouterEvenement(monde, {
    type: 'mecanique.monte', acteurs: [{ id: auteur, role: 'auteur' }, { id: e.id, role: 'ecurie' }], importance: penalite ? 2 : 1, visibilite: penalite ? 'public' : 'prive',
    contexte: { voiture, element: t, unite: unite === 'neuf' ? v.elements[t]!.length : unite + 1, neuf: unite === 'neuf', penalite, coutMEUR: cout, cause },
    texte: `${e.nomCourt} : ${d.libelle.toLowerCase()} ${unite === 'neuf' ? `neuf n° ${v.elements[t]!.length}` : `n° ${unite + 1} remonté`} sur la voiture ${voiture}${penalite ? ` (${penalite} places de pénalité sur la grille)` : ''}.`,
  });
}

function auteurAutorise(monde: Monde, auteur: string, idEcurie: string): boolean {
  const p = table(monde, TABLES.personnes)[auteur] as unknown as Personne | undefined;
  return !!p && p.statut === 'actif' && p.ecurie === idEcurie && (p.poste === 'team_principal' || p.poste === 'directeur_technique');
}

/** `mecanique.monter` : { ecurie, voiture (1 ou 2), element, unite (numéro de 1 à n, ou « neuf ») } ; même commande pour le joueur et l'IA. */
export const commandeMonterMeca: DefinitionCommande = {
  type: 'mecanique.monter',
  valider(monde, c) {
    if (!usureActive(monde)) return 'L’usure mécanique est désactivée.';
    const e = ecurieDe(monde, String(c.parametres['ecurie'] ?? ''));
    if (!e || !auteurAutorise(monde, c.auteur, e.id)) return 'Seuls le team principal et le directeur technique changent un élément.';
    const voiture = Number(c.parametres['voiture']);
    if (voiture !== 1 && voiture !== 2) return 'Voiture 1 ou 2.';
    const t = String(c.parametres['element']) as TypeMeca;
    if (!TYPES_MECA.includes(t)) return 'Élément : moteur, electrique ou boite.';
    const u = c.parametres['unite'];
    if (u === 'neuf') return null;
    const v = lireMeca(monde, e, voiture);
    const liste = v?.elements[t] ?? [1];
    const i = Number(u) - 1;
    if (!Number.isInteger(i) || i < 0 || i >= liste.length) return 'Élément inconnu.';
    if (i === (v?.monte[t] ?? 0)) return 'Cet élément est déjà monté.';
    return liste[i]! > 0 ? null : 'Cet élément est cassé.';
  },
  appliquer({ monde }, c) {
    const e = ecurieDe(monde, String(c.parametres['ecurie']))!;
    const u = c.parametres['unite'];
    monter(monde, e, Number(c.parametres['voiture']), String(c.parametres['element']) as TypeMeca, u === 'neuf' ? 'neuf' : Number(u) - 1, c.auteur, 'choix');
  },
};

/** Meilleur ancien élément remontable (vie au-dessus de `vieRemontable`), sinon null. */
export function meilleurAncien(v: EtatMecaVoiture, t: TypeMeca): number | null {
  let best: number | null = null;
  v.elements[t]!.forEach((x, i) => { if (i !== v.monte[t] && x > MECANIQUE.vieRemontable && (best === null || x > v.elements[t]![best]!)) best = i; });
  return best;
}

/**
 * Après chaque Grand Prix couru (saison courante, pas encore traité) : usure des éléments montés, choc des accidents, élément cassé
 * par une panne ; la pénalité de grille est purgée.
 */
export function appliquerUsure(monde: Monde, facteurFiabilite: (idEcurie: string) => number, numero: (idEcurie: string, idPilote: string) => number): void {
  if (!usureActive(monde)) return;
  const gps = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && !g.usureFaite && g.saison === monde.date.annee).sort((a, b) => a.manche - b.manche);
  for (const gp of gps) {
    gp.usureFaite = true;
    const circuit = table(monde, TABLES.circuits)[gp.circuit] as unknown as Circuit | undefined;
    for (const r of gp.resultats) {
      const e = ecurieDe(monde, r.ecurie);
      if (!e || e.statut !== 'active') continue;
      const n = numero(e.id, r.pilote), v = etatMeca(monde, e, n);
      delete v.penalite;
      const ff = facteurFiabilite(e.id);
      for (const t of TYPES_MECA) {
        const i = v.monte[t] ?? 0;
        const choc = r.abandon === 'incident' ? MECANIQUE.types[t].choc : 0;
        let vie = Math.max(0, v.elements[t]![i]! - usureGP(monde, e, t, circuit, ff) - choc);
        if (r.explication?.panneElement === t) vie = 0;
        v.elements[t]![i] = r3(vie);
      }
    }
  }
}

/**
 * Avant un Grand Prix : élément cassé (0 %) remplacé d'office (le meilleur ancien, sinon un neuf, ou faute de budget le moins usé ; D-352) ; l'IA et l'ingénieur délégué
 * changent aussi un élément sous `seuilIA`. Le joueur qui dirige la technique décide lui-même (décision « élément usé »).
 */
export function decisionsMecanique(monde: Monde, delegue: (e: Ecurie) => boolean, auteurDe: (e: Ecurie) => string | undefined, executer: (c: { type: string; auteur: string; parametres: Record<string, unknown> }) => unknown): void {
  if (!usureActive(monde)) return;
  for (const id of idsTries(table(monde, TABLES.ecuries))) {
    const e = ecurieDe(monde, id)!;
    if (e.statut !== 'active') continue;
    const auteur = auteurDe(e);
    if (!auteur) continue;
    const ia = !e.pilotee || delegue(e);
    for (const n of [1, 2]) {
      const v = etatMeca(monde, e, n);
      for (const t of TYPES_MECA) {
        const vie = v.elements[t]![v.monte[t] ?? 0] ?? 1;
        if (vie > 0 && !(ia && vie < MECANIQUE.seuilIA)) continue;
        const ancien = meilleurAncien(v, t);
        // Un élément hors quota n'est acheté que si le budget pièces le permet : sinon on roule avec l'usé ; après une casse, on remonte
        // le moins usé des anciens éléments s'il tient encore au moins une course (`coursesMinUse`), pour ne pas dépasser le plafond. D-352 (porteur 22/12 : « au pire
        // tu fais 2 courses avec un moteur usé ») : même règle pour le joueur et l'IA ; avant, le joueur recevait d'office un neuf payé
        // même budget vide. Le neuf reste obligatoire (payé même sans budget) quand il ne reste aucun élément qui tienne une course : on ne court pas
        // sans moteur.
        const sansArgent = v.elements[t]!.length >= MECANIQUE.types[t].quota && enveloppeRestante(monde, e.id) < MECANIQUE.types[t].prixMEUR;
        let unite: number | null = ancien;
        if (unite === null && sansArgent) {
          if (vie > 0) continue;
          const vieMin = MECANIQUE.coursesMinUse / MECANIQUE.types[t].vieGP; // D-352 : l'usé doit tenir au moins une course
          v.elements[t]!.forEach((x, i) => { if (i !== v.monte[t] && x >= vieMin && (unite === null || x > v.elements[t]![unite]!)) unite = i; });
        }
        if (vie <= 0 && !ia) {
          // Élément cassé chez le joueur : remplacement d'office, annoncé par un événement.
          monter(monde, e, n, t, unite ?? 'neuf', auteur, 'casse');
          continue;
        }
        executer({ type: 'mecanique.monter', auteur, parametres: { ecurie: e.id, voiture: n, element: t, unite: unite === null ? 'neuf' : unite + 1 } });
      }
    }
  }
}

/** Places de pénalité en attente pour une voiture (appliquées à la grille du prochain Grand Prix). */
export function penaliteEnAttente(monde: Monde, e: Ecurie, voiture: number): number {
  if (!usureActive(monde) || e.mecanique?.saison !== monde.date.annee) return 0;
  return e.mecanique.voitures[String(voiture)]?.penalite ?? 0;
}

/** Recule les pilotes pénalisés sur la grille (de leurs places de pénalité, au plus en fond de grille ; ordre d'origine conservé). */
export function appliquerPenalites(grille: string[], penalites: Map<string, number>): string[] {
  const cles = grille.map((id, i) => ({ id, cle: i + (penalites.get(id) ?? 0) + (penalites.get(id) ? 0.5 : 0) }));
  return cles.sort((a, b) => a.cle - b.cle).map((x) => x.id);
}

/**
 * D-320 (audit v1.74, point 2 : dépenses obligatoires de fin de saison) — estimation, pour l'écran du joueur, des éléments hors quota
 * (moteur, électrique, boîte) qu'il faudra encore acheter d'ici la fin de la saison, et de leur coût. Lecture seule, sans hasard :
 * usure moyenne (1 ÷ `vieGP` par Grand Prix, sans circuit ni choc) ; un élément est changé sous `seuilRisque` ; les anciens éléments
 * sont remontés avant d'en acheter un neuf. C'est une estimation : un accident ou un circuit exigeant peut en demander davantage.
 */
export function besoinMecaFinSaison(monde: Monde, e: Ecurie, grandsPrixRestants: number): { elements: number; coutMEUR: number } {
  if (!usureActive(monde) || grandsPrixRestants <= 0) return { elements: 0, coutMEUR: 0 };
  const K = MECANIQUE;
  let elements = 0, cout = 0;
  for (const n of [1, 2]) for (const t of TYPES_MECA) {
    const d = K.types[t];
    const vies = lireMeca(monde, e, n)?.elements[t] ?? [1];
    const disponible = vies.reduce((a, v) => a + Math.max(0, v - K.seuilRisque), 0);
    const neufs = Math.max(0, Math.ceil((grandsPrixRestants / d.vieGP - disponible) / (1 - K.seuilRisque) - 1e-9));
    const horsQuota = Math.min(neufs, Math.max(0, vies.length + neufs - d.quota));
    elements += horsQuota; cout += horsQuota * d.prixMEUR;
  }
  return { elements, coutMEUR: Math.round(cout * 10) / 10 };
}
