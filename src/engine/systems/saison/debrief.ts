/**
 * Lot 5 du mode autonome (D-356) — débrief du directeur sportif après un Grand Prix : quelques phrases tirées de ce que la course a
 * déjà enregistré (place de départ, dépassements, rang de la voiture sur le circuit, erreurs, panne et élément en cause (sans prétendre qu'il était usé : la panne est tirée au sort), perte de
 * réglage, usure mécanique, pénalité de grille). Ne compare jamais au plan automatique (D-260 C1, abandonné par le porteur). Lecture
 * seule. Lu par : la carte « Débrief » de l'accueil.
 */
import { DEBRIEF } from '../../balance/course';
import { MECANIQUE, type TypeMeca } from '../../balance/monoplaces';
import { table, type Monde } from '../../core/monde';
import { TABLES, type GrandPrix, type Personne } from '../../model/types';

export interface Debrief { auteur?: string; gp: string; circuit: string; manche: number; phrases: string[] }

const nomDe = (m: Monde, id: string) => { const p = table(m, TABLES.personnes)[id] as unknown as Personne | undefined; return p ? `${p.prenom} ${p.nom}` : id; };
const e1 = (n: number) => `${n}${n === 1 ? 're' : 'e'}`;

export function debriefCourse(monde: Monde, gp: GrandPrix, idEcurie: string): Debrief {
  const nos = gp.resultats.filter((r) => r.ecurie === idEcurie);
  const ds = (Object.values(table(monde, TABLES.personnes)) as unknown as Personne[]).find((p) => p.statut === 'actif' && p.ecurie === idEcurie && p.poste === 'directeur_sportif');
  const phrases: string[] = [];
  const rangVoiture = nos.length ? Math.min(...nos.map((r) => r.rangVoiture)) : 0;
  if (rangVoiture) phrases.push(rangVoiture === 1 ? 'Ici, notre voiture était la plus rapide du plateau.' : `Ici, notre voiture était la ${e1(rangVoiture)} plus rapide du plateau.`);
  for (const r of nos) {
    const n = nomDe(monde, r.pilote), x = r.explication;
    if (!r.position) {
      const el = x?.panneElement ? MECANIQUE.types[x.panneElement as TypeMeca]?.libelle.toLowerCase() : undefined;
      phrases.push(r.abandon === 'mecanique'
        ? `${n} abandonne sur panne${el ? ` (${el}) : regarde l’usure de cet élément dans Mécanique avant la prochaine course` : ''}.`
        : r.abandon === 'carburant' ? `${n} tombe en panne sèche : le carburant embarqué était trop juste.`
        : r.abandon === 'disqualification' ? `${n} est disqualifié : il a fini la course sur le sec sans utiliser deux types de pneus secs différents.` : `${n} abandonne après un incident.`);
      continue;
    }
    const morceaux: string[] = [];
    if (x?.grille) morceaux.push(x.grille > r.position ? `remonte de ${x.grille - r.position} place${x.grille - r.position > 1 ? 's' : ''} (${e1(x.grille)} → ${e1(r.position)})` : x.grille < r.position ? `recule de ${r.position - x.grille} place${r.position - x.grille > 1 ? 's' : ''} (${e1(x.grille)} → ${e1(r.position)})` : `finit à sa place de départ (${e1(r.position)})`);
    else morceaux.push(`finit ${r.position === 1 ? '1er' : `${r.position}e`}`);
    // Place que permettait la voiture : derrière les voitures classées plus rapides, au milieu de celles de même rang (abandons déduits).
    const classes = gp.resultats.filter((x) => x.position !== null && x.pilote !== r.pilote);
    const permise = 1 + classes.filter((x) => x.rangVoiture < r.rangVoiture).length + classes.filter((x) => x.rangVoiture === r.rangVoiture).length / 2;
    const d = permise - r.position;
    if (d >= DEBRIEF.ecartPlacesVoiture) morceaux.push('mieux que ce que permettait la voiture, abandons déduits');
    else if (-d >= DEBRIEF.ecartPlacesVoiture) morceaux.push('moins bien que ce que permettait la voiture, abandons déduits');
    if (x?.erreurs) morceaux.push(`${x.erreurs} petite${x.erreurs > 1 ? 's' : ''} erreur${x.erreurs > 1 ? 's' : ''}`);
    phrases.push(`${n} ${morceaux.join(', ')}.`);
    if ((x?.penaliteGrille ?? 0) > 0) phrases.push(`${n} partait avec ${x!.penaliteGrille} place${x!.penaliteGrille! > 1 ? 's' : ''} de pénalité (élément neuf hors quota).`);
    if ((x?.reglage ?? 0) >= DEBRIEF.reglagePct) phrases.push(`Le réglage trouvé aux essais libres a coûté à ${n} environ ${x!.reglage!.toFixed(2).replace('.', ',')} % au tour : plus de séances « réglages » aux essais libres (fiche du pilote, Équipe), ou un ingénieur de piste plus solide, réduiraient cette perte.`);
    if ((x?.usureMeca ?? 0) >= DEBRIEF.usureMecaPct) phrases.push(`L’usure mécanique a coûté à ${n} environ ${x!.usureMeca!.toFixed(2).replace('.', ',')} % au tour.`);
  }
  return { ...(ds ? { auteur: `${ds.prenom} ${ds.nom}` } : {}), gp: gp.id, circuit: gp.circuit, manche: gp.manche, phrases };
}

/** Le débrief à montrer à l'accueil : dernier Grand Prix de la saison, couru il y a au plus `DEBRIEF.semainesAffichage` semaines. */
export function debriefRecent(monde: Monde, idEcurie: string): Debrief | null {
  const gp = (Object.values(table(monde, TABLES.grandsPrix)) as unknown as GrandPrix[]).filter((g) => g.termine && g.saison === monde.date.annee).sort((a, b) => b.manche - a.manche)[0];
  if (!gp || monde.date.semaine - gp.semaine > DEBRIEF.semainesAffichage) return null;
  const d = debriefCourse(monde, gp, idEcurie);
  return d.phrases.length ? d : null;
}
