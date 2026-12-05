/**
 * D-215 (fiche docs/systemes/fiche-carriere-manager.md, § 3) — bilan de saison du manager : classement et objectif du propriétaire,
 * évolution de la voiture, décisions et leurs effets connus, finances, avis du conseil, reculs expliqués. Affichage seulement : tout vient
 * de chiffres et d'événements que le moteur garde déjà.
 */
import { table, TABLES, totalDepenses, totalRecettes, type ComptesAnnee, type Ecurie, type Evenement, type Monde, type Saison } from '../../engine';
import { dixiemesComprehension, financesDe } from '../../engine';
import { meur } from './partie';

export interface BilanSaison {
  annee: number;
  rang: number; points: number; nEcuries: number;
  objectif: number | null; objectifAtteint: boolean | null;
  voiture: { debut: number; fin: number } | null;
  pieces: number; piecesRatees: number;
  sponsorsSignes: number; recrutements: number;
  finances: { recettes: number; depenses: number; dividendes: number; tresorerie: number | null } | null;
  conseil: { texte: string; ton: 'bien' | 'reserve' | 'mal' }[];
  reculs: string[];
  /** D-273 : compréhension de la voiture (estimations de l'ingénieur en chef, en dixièmes au tour) et semaines de programme. */
  comprehension: { debut: number; reforme: boolean; programmes: number } | null;
}

const rangDans = (valeurs: Record<string, number>, id: string) => Object.entries(valeurs).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).findIndex(([x]) => x === id) + 1;

/** Le bilan de la saison `annee` pour l'écurie `id` (null si la saison n'existe pas). */
export function bilanSaison(m: Monde, annee: number, id: string): BilanSaison | null {
  const s = table(m, TABLES.saisons)[`ssn_${annee}`] as unknown as Saison | undefined;
  if (!s) return null;
  const evts = (Object.values(m.evenements) as Evenement[]).filter((x) => x.acteurs.some((a) => a.id === id));
  const de = (type: string, an = annee) => evts.filter((x) => x.type === type && x.date.annee === an);
  const rang = s.constructeurs.findIndex((c) => c.ecurie === id) + 1;
  // Objectif du propriétaire : jugé au début de la saison suivante (événement de bilan), sinon objectif en cours.
  const bilanObj = de('proprietaire.objectif_bilan', annee + 1)[0];
  const fi = financesDe(m, id);
  const objectif = bilanObj ? Number(bilanObj.contexte['objectif']) : fi?.objectifProprietaire?.annee === annee ? fi.objectifProprietaire.place : null;
  const c: ComptesAnnee | undefined = fi?.historique.find((h) => h.annee === annee) ?? (fi?.comptes.annee === annee ? fi.comptes : undefined);
  const hist = fi?.historique.find((h) => h.annee === annee) as (ComptesAnnee & { tresorerieFin?: number }) | undefined;
  const conseil: BilanSaison['conseil'] = [];
  for (const x of evts.filter((x) => x.date.annee === annee + 1 && x.date.semaine <= 1)) {
    if (x.type === 'conseil.avertissement') conseil.push({ texte: x.texte ?? 'Avertissement du conseil.', ton: 'mal' });
    if (x.type === 'conseil.avertissement_leve') conseil.push({ texte: x.texte ?? 'Avertissement levé.', ton: 'bien' });
    if (x.type === 'conseil.licenciement_joueur') conseil.push({ texte: x.texte ?? 'Renvoyé par le conseil.', ton: 'mal' });
  }
  if (!conseil.length && bilanObj) conseil.push(bilanObj.contexte['atteint'] ? { texte: 'Le conseil est satisfait : l’objectif du propriétaire est atteint.', ton: 'bien' } : { texte: 'Le conseil reste réservé : l’objectif du propriétaire est manqué.', ton: 'reserve' });
  return {
    annee, rang, points: s.constructeurs[rang - 1]?.points ?? 0, nEcuries: s.constructeurs.length,
    objectif, objectifAtteint: objectif !== null && rang > 0 ? rang <= objectif : null,
    voiture: s.indiceDebut[id] !== undefined && s.indiceFin[id] !== undefined ? { debut: rangDans(s.indiceDebut, id), fin: rangDans(s.indiceFin, id) } : null,
    pieces: de('conception.terminee').filter((x) => x.contexte['installee']).length, piecesRatees: de('conception.echec').length,
    sponsorsSignes: de('sponsor.offre_signee').length,
    recrutements: evts.filter((x) => (x.type === 'marche.signature' || (x.type === 'recrutement' && x.contexte['ancienneEcurie'] !== id)) && x.date.annee === annee && x.acteurs.some((a) => a.id === id && a.role === 'organisation')).length,
    finances: c ? { recettes: totalRecettes(c), depenses: totalDepenses(c), dividendes: c.dividendes, tresorerie: hist?.tresorerieFin ?? null } : null,
    conseil, reculs: de('voiture.recul').map((x) => x.texte ?? ''),
    comprehension: (() => {
      const t = de('voiture.comprehension')[0];
      if (!t) return null;
      return { debut: dixiemesComprehension(Number(t.contexte['estime'] ?? 0)), reforme: !!t.contexte['reforme'], programmes: de('comprehension.programme').filter((x) => x.contexte['actif'] === true).length };
    })(),
  };
}

export function CarteBilan({ m, annee, ecurie }: { m: Monde; annee: number; ecurie: Ecurie }) {
  const b = bilanSaison(m, annee, ecurie.id);
  if (!b) return null;
  const place = (n: number) => (n === 1 ? '1re' : `${n}e`);
  return (
    <div class="carte bilan-saison">
      <h3>Bilan de la saison {annee} — {ecurie.nom}</h3>
      <ul class="liste-faits">
        <li><strong>{place(b.rang)}</strong> au championnat constructeurs ({b.points} points){b.objectif !== null && <> · objectif du propriétaire : {place(b.objectif)} {b.objectifAtteint ? '✔ atteint' : '✘ manqué'}</>}</li>
        {b.voiture && <li>Voiture : {place(b.voiture.debut)} au début de la saison, {place(b.voiture.fin)} à la fin {b.voiture.fin < b.voiture.debut ? '(progrès)' : b.voiture.fin > b.voiture.debut ? '(recul)' : ''}</li>}
        {b.comprehension && <li>Compréhension de la voiture : {b.comprehension.debut >= 1 ? `environ ${b.comprehension.debut} dixième${b.comprehension.debut > 1 ? 's' : ''} au tour à récupérer au début de la saison${b.comprehension.reforme ? ' (nouveau règlement)' : ''}, rattrapés au fil des courses` : 'voiture bien comprise dès le début de la saison'}{b.comprehension.programmes ? ` · programme de compréhension lancé ${b.comprehension.programmes} fois` : ''}</li>}
        <li>Pièces montées : {b.pieces}{b.piecesRatees ? ` · projets ratés : ${b.piecesRatees}` : ''}</li>
        <li>Sponsors signés : {b.sponsorsSignes} · recrutements : {b.recrutements}</li>
        {b.finances && <li>Recettes {meur(b.finances.recettes)} · dépenses {meur(b.finances.depenses)}{b.finances.dividendes > 0 ? ` · dividendes pris par le propriétaire ${meur(b.finances.dividendes)}` : ''}{b.finances.tresorerie !== null ? ` · trésorerie en fin d’année ${meur(b.finances.tresorerie)}` : ''}</li>}
      </ul>
      {b.conseil.length > 0 && <><h4>Avis du conseil</h4><ul class="liste-faits">{b.conseil.map((x, i) => <li key={i} class={x.ton === 'mal' ? 'alerte' : ''}>{x.texte}</li>)}</ul></>}
      {b.reculs.length > 0 && <><h4>Quand la voiture a reculé</h4><ul class="liste-faits">{b.reculs.map((x, i) => <li key={i}>{x}</li>)}</ul></>}
    </div>
  );
}
