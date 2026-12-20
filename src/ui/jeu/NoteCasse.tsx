/**
 * D-340 — note « casse » d'un pilote (fiche, rapport de recrutement) : lettre A à E, accidents attendus par saison et coût des pièces,
 * avec le brouillard de connaissance : la lettre suit la fourchette de régularité que l'écurie connaît (« ? » si elle ne sait rien), et le
 * goût du risque n'est compté que si la personnalité est connue (sinon valeur de référence), pour ne pas trahir une note cachée.
 */
import { accidentsReels, bilanCasse, connaissanceAffichee, noteVue, type Personne } from '../../engine';
import { CONNAISSANCE_AFFICHEE } from '../../engine/balance/carriere';
import { CASSE_RECRUTEMENT, RISQUE_PILOTE } from '../../engine/balance/course';
import { ecurieJoueur, meur, type Partie } from './partie';

const fr = (x: number) => x.toFixed(1).replace('.', ',');

export function LigneCasse({ partie, x, chezMoi }: { partie: Partie; x: Personne; chezMoi: boolean }) {
  const m = partie.monde, e = ecurieJoueur(m);
  if (!e || !x.poste.startsWith('pilote')) return null;
  const k = chezMoi ? 1 : connaissanceAffichee(m, e.id, x);
  const reg = x.competences['regularite'] ?? 10;
  const n = chezMoi ? { min: Math.round(reg), max: Math.round(reg) } : noteVue(m, e.id, x, 'regularite', reg);
  if (!n) return <p>Risque de casse <strong class="muted">?</strong> <span class="muted petit">(observation nécessaire)</span></p>;
  const traitsConnus = chezMoi || k >= CONNAISSANCE_AFFICHEE.seuilPersonnalite;
  const vu = (r: number): Personne => ({ ...x, competences: { ...x.competences, regularite: r }, traits: traitsConnus ? x.traits : { ...x.traits, risque: RISQUE_PILOTE.risqueReference } });
  const g = CASSE_RECRUTEMENT.gpSaison;
  const bas = bilanCasse(m, vu(n.max), g), haut = bilanCasse(m, vu(n.min), g);
  const lettre = bas.lettre === haut.lettre ? bas.lettre : `${bas.lettre} à ${haut.lettre}`;
  const accidents = bas.lettre === haut.lettre ? `≈ ${fr((bas.accidentsSaison + haut.accidentsSaison) / 2)}` : `${fr(bas.accidentsSaison)} à ${fr(haut.accidentsSaison)}`;
  const reels = accidentsReels(m, x.id, m.date.annee);
  return (
    <div class="note-casse">
      <p>Risque de casse <strong class={`casse-${bas.lettre}`}>{lettre}</strong> <span class="muted petit">({accidents} accident(s) par saison, ≈ {meur(((bas.coutSaisonMEUR + haut.coutSaisonMEUR) / 2))} de pièces)</span></p>
      {(bas.debutant || haut.debutant) && <p class="muted petit">Manque d’expérience : il casse plus pour l’instant, cela passera avec les courses.</p>}
      {x.statut === 'actif' && <p class="muted petit">Accidents cette saison : {reels}.</p>}
    </div>
  );
}
