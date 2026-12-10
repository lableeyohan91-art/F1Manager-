/**
 * D-249 (porteur, 01/12 : « un onglet calendrier où on puisse voir nos échéances, et le programme des courses aussi ») : la saison semaine
 * par semaine (ou mois par mois) : Grands Prix (résultats de nos pilotes pour ceux courus), échéances des décisions, fin des projets et
 * des fabrications, fenêtre du marché. Un clic sur une ligne mène à l'écran concerné. Affichage seulement.
 */
import { useState } from 'preact/hooks';
import { decisionsEnAttente, fabrications, projets, type DecisionEnAttente } from '../../engine';
import { FENETRE } from '../../engine/balance/marche';
import { PIECES, type TypePiece } from '../../engine/balance/monoplaces';
import { ecurieJoueur, grandsPrix, nom, nomCircuit, personne, type Partie } from './partie';
import type { Ecran, Navigation } from './Jeu';
import { dateCourse, dateJeu, moisJeu } from './dates';

type Genre = 'course' | 'echeance' | 'technique' | 'marche';
interface Ligne { semaine: number; genre: Genre; titre: string; detail?: string; vers?: Ecran; passe?: boolean; urgente?: boolean }
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const LIB_GENRE: Record<Genre, string> = { course: 'Course', echeance: 'Échéance', technique: 'Technique', marche: 'Marché' };
/** Écran ouvert par une décision (mêmes destinations que le tableau de bord). */
const ECRAN_DECISION: Partial<Record<DecisionEnAttente['type'], Ecran>> = {
  baquet_libre: 'marche', fin_contrat: 'equipe', augmentation: 'equipe', depart: 'equipe', contre_offre: 'equipe', poste_vacant: 'marche', offre_marche: 'marche', rachat: 'marche',
  proposition_personnel: 'marche', vote_reglement: 'direction', election: 'direction', vote_federation: 'direction', conference: 'actualites',
  offre_sponsor: 'finances', operation_sponsor: 'finances', dilemme_technique: 'technique', a_fabriquer: 'technique', piece_abimee: 'technique', element_use: 'technique', preparation_moteur: 'technique',
  sans_ingenieur: 'equipe',
};
const JOURS_PAR_SEMAINE = 7;

export function EcranCalendrier({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const [vue, setVue] = useState<'semaines' | 'mois'>('semaines');
  const [passees, setPassees] = useState(false);
  const maintenant = m.date.semaine, annee = m.date.annee;
  const lignes: Ligne[] = [];
  for (const g of grandsPrix(m)) {
    const nous = g.termine ? g.resultats.filter((r) => r.ecurie === e.id).map((r) => `${personne(m, r.pilote)?.nom ?? r.pilote} ${r.position ? `${r.position}e` : 'abandon'}`).join(' · ') : '';
    lignes.push({ semaine: g.semaine, genre: 'course', titre: `GP ${nomCircuit(m, g.circuit)} (manche ${g.manche})`, detail: g.termine ? `Vainqueur : ${nom(personne(m, g.resultats.find((r) => r.position === 1)?.pilote ?? ''))}${nous ? ` · nos pilotes : ${nous}` : ''}` : undefined, vers: 'championnat', passe: g.termine });
  }
  for (const d of decisionsEnAttente(m, e.id)) {
    if (!d.echeance || d.echeance.annee !== annee) continue;
    lignes.push({ semaine: d.echeance.semaine, genre: 'echeance', titre: d.titre, detail: d.consequence, vers: ECRAN_DECISION[d.type] ?? 'tableau', urgente: d.urgente || d.bloquante });
  }
  for (const f of fabrications(m, e.id)) {
    const fin = maintenant + Math.ceil(f.joursRestants / JOURS_PAR_SEMAINE);
    if (fin <= 52) lignes.push({ semaine: fin, genre: 'technique', titre: `Fabrication : ${PIECES[f.type as TypePiece]?.libelle ?? f.type} (exemplaire suivant)`, detail: `${f.faits} / ${f.quantite} sortis`, vers: 'technique' });
  }
  for (const p of projets(m, e.id)) {
    const jours = p.fabricationJoursRestants ?? p.joursRestants;
    const fin = maintenant + Math.ceil(Math.max(0, jours) / JOURS_PAR_SEMAINE);
    if (fin <= 52) lignes.push({ semaine: fin, genre: 'technique', titre: `${p.recherche ? 'Recherche' : 'Conception'} : ${PIECES[p.type as TypePiece]?.libelle ?? p.type} terminée (estimation)`, vers: 'technique' });
  }
  lignes.push({ semaine: FENETRE.debut, genre: 'marche', titre: 'Ouverture du marché des transferts', detail: 'Les contrats signés prennent effet la saison suivante.', vers: 'marche', passe: maintenant > FENETRE.debut });
  lignes.push({ semaine: FENETRE.fin, genre: 'marche', titre: 'Fermeture du marché des transferts', vers: 'marche', passe: maintenant > FENETRE.fin });
  const visibles = lignes.filter((l) => passees || l.semaine >= maintenant || (l.genre === 'course' && l.semaine >= maintenant - 4)).sort((a, b) => a.semaine - b.semaine || a.genre.localeCompare(b.genre));
  const groupes = new Map<string, Ligne[]>();
  for (const l of visibles) {
    const cle = vue === 'mois' ? MOIS[moisJeu({ annee, semaine: l.semaine }) - 1]! : `Semaine du ${dateJeu({ annee, semaine: l.semaine }, false)}${l.semaine === maintenant ? ' (cette semaine)' : ''}`;
    groupes.set(cle, [...(groupes.get(cle) ?? []), l]);
  }
  return (
    <div class="carte pleine calendrier">
      <div class="cal-entete">
        <h3>Saison {annee}</h3>
        <div class="actions">
          <button class={`btn petit ${vue === 'semaines' ? 'actif' : ''}`} onClick={() => setVue('semaines')}>Par semaine</button>
          <button class={`btn petit ${vue === 'mois' ? 'actif' : ''}`} onClick={() => setVue('mois')}>Par mois</button>
          <label class="case petit"><input type="checkbox" checked={passees} onChange={() => setPassees(!passees)} /> Afficher le passé</label>
        </div>
      </div>
      <p class="muted petit">Légende : <span class="cal-puce course" /> course · <span class="cal-puce echeance" /> échéance · <span class="cal-puce technique" /> technique · <span class="cal-puce marche" /> marché. Touchez une ligne pour ouvrir l’écran concerné.</p>
      {[...groupes.entries()].map(([cle, ls]) => (
        <section key={cle} class="cal-groupe">
          <h4>{cle}</h4>
          <ul class="cal-liste">
            {ls.map((l, i) => (
              <li key={i} class={`cal-ligne ${l.genre} ${l.passe ? 'passe' : ''} ${l.urgente ? 'urgente' : ''}`} onClick={() => l.vers && nav.aller(l.vers)} role="button">
                <span class="cal-type">{LIB_GENRE[l.genre]}{` · ${(l.genre === 'course' ? dateCourse : dateJeu)({ annee, semaine: l.semaine }, false)}`}</span>
                <span class="cal-titre">{l.titre}</span>
                {l.detail && <span class="cal-detail muted petit">{l.detail}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!visibles.length && <p class="muted">Rien de prévu.</p>}
    </div>
  );
}
