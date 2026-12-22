/** Phase 10 — écrans Technique, Finances, Championnat, Direction et Réglages. */
import { useState } from 'preact/hooks';
import { CarteAttentes } from './Attentes';
import {
  projets,
  budgetMaxJoueur, budgetDeveloppementUtile, detailBudgetPieces, reserveConseillee, candidatsPresidence, previsionFinances, coutChantier, economieReduction, coutImmediat, coutParPersonne, departementDe, DEPARTEMENTS_REGLABLES, niveauRecrues, type Installation, copierMonde, ecuriesActives, profilTechnique, DOMAINES_DELEGATION, equipeStands, estDelegue, federation, financesDe, plafond, programmes,
  planPresident, propositions, reglementAnnonce, positionPiece, enveloppeRestante, versions, totalDepenses, totalPlafonne, totalRecettes, reglementEnVigueur, serialiser, table, TABLES, type DomaineJoueur, type Monde, type Saison,
} from '../../engine';
import { DOMAINES, LISTE_DOMAINES, ORIENTATIONS, PROGRAMMES } from '../../engine/balance/technique';
import { ORIENTATIONS_STANDS } from '../../engine/balance/stands';
import { COUT_INFRASTRUCTURE, DEVELOPPEMENT_MINIMUM, INVESTISSEMENT_ANNUEL_MAX, OBJECTIF_PROPRIETAIRE, PLAN_PRESIDENT } from '../../engine/balance/finances';
import { INSTALLATIONS_COUT, RECRUTEMENT_DEPARTEMENT } from '../../engine/balance/capacites';
import { RESERVE_CASSES, TYPES_PIECES } from '../../engine/balance/monoplaces';
import { exporter, importer } from '../../platform/navigateur/stockage';
import { commander, ecrireModeContinuer, ecurieJoueur, lireModeContinuer, mesurerAppareil, type ModeContinuer, grandsPrix, meur, nom, nomCircuit, nomEcurie, personne, saisonCourante, type Partie } from './partie';
import type { Navigation } from './Jeu';
import { sauvegarderPartie } from './emplacements';
import { Sponsors } from './Sponsors';
import { BarresMontants, JaugePlafond, Tuile, Tuiles } from './Tuiles';
import { AvenirVoiture, CarteCircuits, DilemmesTechniques, NouveauProjet, ProjetsEnCours } from './Voiture';
import type { TypePiece } from '../../engine/balance/monoplaces';
import { couleurRang, Garage, rangMoyenVoiture } from './Garage';
import { AtelierFabrication, ProjetsRecherche } from './Fabrication';
import { CarteMoteurs } from './MoteurReforme';
import { CartePersonnalisation } from './Livree';
import { VERSION } from '../version';
import { dateCourse, dateJeu } from './dates';
import { useTelephone } from '../affichage';
import { Portrait } from './Portrait';
import { libelleImage } from './Medias';

const pct = (x: number) => `${Math.round(x * 100)} %`;

function useRetour(): [string | null, (r: { ok: boolean; motif?: string }, succes?: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  return [msg, (r, succes) => setMsg(r.ok ? succes ?? 'C’est fait.' : `Impossible : ${(r as { motif: string }).motif}`)];
}

const LIB_DELEGATION: Record<DomaineJoueur, [string, string]> = {
  pilotes: ['Pilotes', 'Prolongations, marché des pilotes, réponses à leurs demandes'],
  personnel: ['Personnel', 'Recrutements, prolongations, demandes d’augmentation et de départ'],
  recherche: ['Recherche et conception', 'Programmes de recherche, projets de pièces, architecture (directeur technique)'],
  stands: ['Équipe des stands', 'Entraînement et recrutement (directeur sportif)'],
  academie: ['Académie', 'Places et missions de repérage'],
  politique: ['Politique', 'Votes du règlement et de la fédération, lobbying'],
  communication: ['Communication', 'Réponses aux questions de la presse (service de communication)'],
  commercial: ['Commercial', 'Contrats de sponsoring, objectifs de course, opérations publicitaires (directeur commercial)'],
};

function Delegation({ partie, domaine, nav }: { partie: Partie; domaine: DomaineJoueur; nav: Navigation }) {
  const e = ecurieJoueur(partie.monde)!;
  const actif = estDelegue(partie.monde, e, domaine);
  return (
    <label class="interrupteur">
      <input type="checkbox" checked={actif} disabled={domaine === 'academie' && actif} onChange={() => { commander(partie, 'joueur.deleguer', { ecurie: e.id, domaine, actif: !actif }); nav.rafraichir(); }} />
      <span><strong>{LIB_DELEGATION[domaine][0]}</strong> : {actif ? 'délégué à votre équipe' : 'vous décidez'}<br /><span class="muted petit">{LIB_DELEGATION[domaine][1]}</span></span>
    </label>
  );
}

/* ------------------------------------------------------------------ Technique */

/** D-181, levier A : effectifs des départements réglables et chantiers d'installations (commandes communes au joueur et à l'IA). */
const LIB_DEP: Record<string, string> = { aero: 'Aérodynamique', conception: 'Conception', production: 'Production', fiabilite: 'Fiabilité' };
const ROLE_DEP: Record<string, string> = { aero: 'vitesse des projets aéro', conception: 'vitesse des projets châssis et suspensions', production: 'vitesse de fabrication des pièces', fiabilite: 'pannes en course, erreurs détectées' };
const LIB_INST: Record<string, string> = { soufflerie: 'Soufflerie', cfd: 'Centre de calcul (CFD)', simulateur: 'Simulateur', bureau_etudes: 'Bureau d’études', usine: 'Usine', centre_recherche: 'Centre de recherche', centre_formation: 'Centre de formation', installations_personnel: 'Installations du personnel' };
/** Seules les installations techniques peuvent être agrandies (les autres : rénover ou réduire). */
const TECHNIQUES = new Set(['soufflerie', 'cfd', 'simulateur', 'bureau_etudes']);
function CarteCapacites({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, noter] = useRetour();
  const [dep, setDep] = useState('aero');
  const [nombre, setNombre] = useState('10');
  const [profil, setProfil] = useState('standard');
  const personnelDelegue = estDelegue(m, e, 'personnel');
  const rechercheDeleguee = estDelegue(m, e, 'recherche');
  const fi = financesDe(m, e.id);
  const insts = (Object.values(table(m, TABLES.installations)) as unknown as Installation[]).filter((i) => i.ecurie === e.id && i.type in LIB_INST);
  const chantier = fi?.projets[0];
  const agir = (t: string, prm: Record<string, unknown>, ok: string) => { noter(commander(partie, t, prm), ok); nav.rafraichir(); };
  const d = departementDe(m, e.id, dep);
  const n = Math.trunc(Number(nombre));
  return (
    <div class="carte pleine">
      <h3>Effectifs et installations</h3>
      {msg && <p class="retour">{msg}</p>}
      <div class="defile"><table class="compact">
        <thead><tr><th>Département</th><th>Effectif</th><th>Niveau</th><th>Cohésion</th><th>Agit sur</th><th>En cours</th></tr></thead>
        <tbody>{DEPARTEMENTS_REGLABLES.map((t) => {
          const x = departementDe(m, e.id, t);
          if (!x) return null;
          return <tr key={t}><td>{LIB_DEP[t]}</td><td class="num">{x.effectif}</td><td class="num">{x.niveauMoyen}</td>
            <td class="num">{x.cohesion}{x.cohesionHabituelle !== undefined && x.cohesion < x.cohesionHabituelle ? ` (habituelle ${x.cohesionHabituelle})` : ''}</td>
            <td class="muted petit">{ROLE_DEP[t]}</td>
            <td class="petit">{x.mouvement ? `${x.mouvement.nombre > 0 ? '+' : ''}${x.mouvement.nombre} le ${dateJeu(x.mouvement.effet)}` : '—'}</td></tr>;
        })}</tbody>
      </table></div>
      <Delegation partie={partie} domaine="personnel" nav={nav} />
      {!personnelDelegue && d && (
        <>
          <div class="ligne-champs">
            <label class="champ">Département <select value={dep} onChange={(v) => setDep((v.target as HTMLSelectElement).value)}>{DEPARTEMENTS_REGLABLES.map((t) => <option key={t} value={t}>{LIB_DEP[t]}</option>)}</select></label>
            <label class="champ">Personnes (négatif pour réduire) <input class="num" inputMode="numeric" value={nombre} onInput={(v) => setNombre((v.target as HTMLInputElement).value)} /></label>
            <label class="champ">Profils <select value={profil} onChange={(v) => setProfil((v.target as HTMLSelectElement).value)}><option value="standard">standard</option><option value="confirmes">confirmés (frais × {RECRUTEMENT_DEPARTEMENT.fraisConfirmes}, meilleur niveau)</option></select></label>
          </div>
          {Number.isFinite(n) && n !== 0 && <p class="muted petit">{n > 0
            ? `Arrivée dans ${RECRUTEMENT_DEPARTEMENT.delaiArriveeSemaines} semaines, niveau ${niveauRecrues(m, d, profil === 'confirmes')} ; frais ${meur(coutImmediat(d, n, profil === 'confirmes'))} puis ${meur(n * coutParPersonne(d))} de salaires par an, sous le plafond. L’intégration fait baisser la cohésion quelques mois.`
            : `Départ dans ${RECRUTEMENT_DEPARTEMENT.preavisSemaines} semaines ; indemnités ${meur(coutImmediat(d, n, false))}, sous le plafond ; la cohésion baisse.`}</p>}
          <div class="actions"><button class="btn principal" onClick={() => agir('departement.effectif', { ecurie: e.id, departement: dep, nombre: n, profil }, n > 0 ? 'Recrutement lancé.' : 'Réduction décidée.')}>{n < 0 ? 'Réduire' : 'Recruter'}</button></div>
        </>
      )}
      <h3>Installations</h3>
      <p class="muted petit">Enveloppe commune de {INVESTISSEMENT_ANNUEL_MAX} M€ par an hors plafond, un chantier à la fois. L’entretien, payé avec l’argent de l’écurie (hors plafond), croît avec le carré du niveau et avec l’âge (une rénovation le fait baisser), et les niveaux au-delà de {INSTALLATIONS_COUT.seuilRendement} rapportent moins.</p>
      {chantier && <p>Chantier en cours : {meur(chantier.depenseMEUR)} payés sur {meur(chantier.coutPrevuMEUR)} annoncés.</p>}
      <ul class="liste-faits">{insts.map((i) => (
        <li key={i.id}><strong>{LIB_INST[i.type]}</strong> : niveau {i.niveau}, {i.ageAnnees} ans, état {Math.round(i.etat)} %
          {!rechercheDeleguee && !chantier && <>
            {i.niveau < 10 && TECHNIQUES.has(i.type) && <> <button class="btn" onClick={() => agir('infrastructure.lancer', { ecurie: e.id, installation: i.id, nature: 'amelioration' }, 'Chantier lancé.')}>Agrandir ({meur(coutChantier(i, 'amelioration'))})</button></>}
            {i.ageAnnees >= COUT_INFRASTRUCTURE.ageMinRenovation && <> <button class="btn" onClick={() => agir('infrastructure.lancer', { ecurie: e.id, installation: i.id, nature: 'renovation' }, 'Chantier lancé.')}>Rénover ({meur(coutChantier(i, 'renovation'))})</button></>}
            {i.niveau > 1 && <> <button class="btn" title="Désaffecter le niveau le plus haut : moins de performance, moins d'entretien à payer (une fois par saison)" onClick={() => agir('infrastructure.reduire', { ecurie: e.id, installation: i.id }, 'Installation réduite.')}>Réduire (−{meur(economieReduction(i))}/an)</button></>}
          </>}</li>
      ))}</ul>
      {rechercheDeleguee && <p class="muted petit">Recherche déléguée : votre directeur technique choisit aussi les chantiers.</p>}
    </div>
  );
}

/** 12/12/2026 : chiffres clés de la voiture (style des cartes du marché), cliquables vers le sous-onglet concerné. */
function ChiffresTechnique({ partie, aller }: { partie: Partie; aller: (v: 'projets' | 'nouveau' | 'fabrication' | 'avenir') => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const n = ecuriesActives(m).length;
  const { rang, circuits } = rangMoyenVoiture(m, e);
  const pos = TYPES_PIECES.map((t) => positionPiece(m, e.id, t)).filter((x): x is NonNullable<typeof x> => !!x);
  const retard = pos.filter((x) => x.mot === 'en retard').length, avance = pos.filter((x) => x.mot === 'en avance').length;
  const enCours = projets(m, e.id).length;
  const aFabriquer = TYPES_PIECES.filter((t) => versions(m, e.id, t).some((p) => p.conceptionSeule)).length;
  const budget = Math.max(0, enveloppeRestante(m, e.id));
  // Audit v1.74 (3a) : le budget de l'année n'est fixé qu'à la première écriture comptable ; avant, l'enveloppe vaut 0.
  const pasFixe = financesDe(m, e.id)?.budget.annee !== m.date.annee;
  const tonRang = (r: number): 'bon' | 'moyen' | 'mauvais' => (r <= Math.ceil(n / 3) ? 'bon' : r > n - Math.ceil(n / 3) ? 'mauvais' : 'moyen');
  return (
    <Tuiles>
      <Tuile titre="Voiture" valeur={rang ? `${rang.toFixed(1).replace('.', ',')}e` : '—'} ton={rang ? tonRang(Math.round(rang)) : 'neutre'} sous={rang ? `rang moyen sur ${circuits} circuits, sur ${n}` : 'calendrier pas encore publié'} />
      <Tuile titre="Pièces en retard" valeur={`${retard} / ${pos.length}`} ton={retard === 0 ? 'bon' : retard >= pos.length / 2 ? 'mauvais' : 'moyen'} sous={`${avance} en avance sur la grille`} onClick={() => aller('nouveau')} />
      <Tuile titre="Projets" valeur={enCours} ton={enCours ? 'bon' : 'moyen'} sous={aFabriquer ? `${aFabriquer} pièce${aFabriquer > 1 ? 's' : ''} conçue${aFabriquer > 1 ? 's' : ''} à fabriquer` : enCours ? 'en conception ou en fabrication' : 'aucun en cours'} onClick={() => aller(aFabriquer ? 'fabrication' : 'projets')} />
      <Tuile titre="Budget pièces" valeur={pasFixe ? '—' : meur(budget)} ton={pasFixe || budget > 0 ? 'neutre' : 'mauvais'} sous={pasFixe ? 'fixé à la première écriture comptable' : 'encore disponible cette année'} onClick={() => aller('fabrication')} />
    </Tuiles>
  );
}

export function EcranTechnique({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, noter] = useRetour();
  const actuel = reglementEnVigueur(m);
  const profil = profilTechnique(m, e.id); // lecture seule
  const nbEcuries = ecuriesActives(m).length;
  const progs = programmes(m, e.id);
  const eq = equipeStands(m, e.id);
  const deleguee = estDelegue(m, e, 'recherche');
  const [emplacement, setEmplacement] = useState(1);
  const [domaine, setDomaine] = useState<string>(LISTE_DOMAINES[0]!);
  const [horizon, setHorizon] = useState('actuelle');
  const [part, setPart] = useState('0.2');
  const [vue, setVue] = useState<'voiture' | 'projets' | 'nouveau' | 'fabrication' | 'avenir'>('voiture');
  const [piece, setPiece] = useState<TypePiece | undefined>(undefined);
  // Porteur (15/12) : « Nouveau projet » s'ouvre sur deux portes, conception (cette saison) ou recherche (l'avenir).
  const [porte, setPorte] = useState<'conception' | 'recherche' | null>(null);
  const futurs = (Object.values(table(m, TABLES.reglements)) as unknown as { id: string; statut: string; orientation: string; debut: number; connuPar?: string[] }[])
    .filter((r) => r.statut === 'propose' || r.statut === 'annonce' || (r.statut === 'brouillon' && (r.connuPar ?? []).includes(e.id)));
  // Refonte du 30/11 (fiche-onglet-technique.md) : 4 sous-onglets ; la livrée passe dans Réglages, l'équipe des stands dans Équipe,
  // les installations et effectifs dans Finances.
  const ouvrirPiece = (t: TypePiece) => { setPiece(t); setPorte('conception'); setVue('nouveau'); };
  return (
    <>
      {msg && <div class="carte retour" role="status">{msg}</div>}
      <DilemmesTechniques partie={partie} nav={nav} />
      <div class="onglets tech-onglets">
        {([['voiture', '🏎️ Voiture'], ['projets', `🔧 Projets en cours (${projets(m, e.id).length})`], ['nouveau', '＋ Nouveau projet'], ['fabrication', '🏭 Fabrication'], ['avenir', '🔭 Avenir']] as const).map(([v, l]) => (
          <button key={v} data-visite={`tech-${v}`} class={`btn ${vue === v ? 'actif' : ''}`} onClick={() => { setVue(v); if (v === 'nouveau') { setPiece(undefined); setPorte(null); } }}>{l}</button>
        ))}
      </div>
      {vue === 'voiture' && (
        <>
          <ChiffresTechnique partie={partie} aller={(v) => setVue(v)} />
          <Garage partie={partie} choisir={ouvrirPiece} />
          <p class="muted petit">Touchez une pièce pour lancer une nouvelle version.</p>
          <CarteCircuits partie={partie} />
        </>
      )}
      {vue === 'projets' && <ProjetsEnCours partie={partie} nav={nav} nouveau={() => { setPiece(undefined); setPorte(null); setVue('nouveau'); }} />}
      {vue === 'nouveau' && porte === null && (
        <div class="portes-projet">
          <button class="carte porte-projet" data-visite="porte-conception" onClick={() => setPorte('conception')}>
            <strong>🔧 Concevoir une pièce</strong>
            <span>Pour cette saison : nos ingénieurs redessinent une pièce de la voiture actuelle, puis on la fabrique.</span>
          </button>
          <button class="carte porte-projet" data-visite="porte-recherche" onClick={() => setPorte('recherche')}>
            <strong>🔬 Rechercher</strong>
            <span>Pour l'avenir : relever notre plafond dès la saison prochaine, ou préparer un nouveau règlement quand il est annoncé. Rien ne change sur la voiture actuelle.</span>
          </button>
        </div>
      )}
      {vue === 'nouveau' && porte === 'conception' && <NouveauProjet key={piece ?? 'aucune'} partie={partie} nav={nav} pieceInitiale={piece} fini={() => setVue('projets')} />}
      {vue === 'nouveau' && porte === 'recherche' && <ProjetsRecherche partie={partie} nav={nav} />}
      {vue === 'fabrication' && <AtelierFabrication partie={partie} nav={nav} />}
      {vue === 'avenir' && (
        <>
          <AvenirVoiture partie={partie} nav={nav} />
          <CarteMoteurs partie={partie} />
          <div class="carte">
        <h3>Savoir technique</h3>
        <p class="muted petit">Règlement en vigueur : {actuel ? `${ORIENTATIONS[actuel.orientation as keyof typeof ORIENTATIONS]?.libelle ?? 'règlement de départ'}, jusqu’en ${actuel.fin}` : 'règlement de départ'}.</p>
        <p class="muted petit">Votre rang parmi les {nbEcuries} écuries, domaine par domaine (savoir utile au règlement en vigueur ou annoncé). Plus la barre est longue, mieux vous êtes placé.</p>
        {/* 12/12/2026 : rangs en barres colorées (vert : premier tiers, orange : milieu, rouge : dernier tiers). */}
        <ul class="barres-montants">
          {profil.map((d) => (
            <li key={d.domaine}>
              <span class="bm-lib">{d.libelle}</span>
              <span class="bm-barre"><span class="bm-rempli" style={{ width: `${(100 * (nbEcuries + 1 - d.rang)) / nbEcuries}%`, background: couleurRang(d.rang, nbEcuries) }} /></span>
              <span class="bm-val num" style={{ color: couleurRang(d.rang, nbEcuries) }}>{d.rang}<sup>{d.rang === 1 ? 'er' : 'e'}</sup></span>
            </li>
          ))}
        </ul>
      </div>
          <p class="muted petit">Pour lancer une recherche : « Nouveau projet » → « Rechercher ».</p>
        </>
      )}
    </>
  );
}

/** Équipe des stands (déplacée de l'onglet Technique vers Équipe le 30/11). */
export function CarteStands({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, noter] = useRetour();
  const eq = equipeStands(m, e.id);
  return (
    <>
      {msg && <div class="carte retour" role="status">{msg}</div>}
      <div class="carte">
        <h3>Équipe des stands</h3>
        <Delegation partie={partie} domaine="stands" nav={nav} />
        {eq ? (
          <>
            <p>Rapidité <strong>{Math.round(eq.rapidite)}</strong>/{Math.round(eq.rapiditeMax)} · précision <strong>{Math.round(eq.precision)}</strong>/{Math.round(eq.precisionMax)} · cohésion {Math.round(eq.cohesion)} · fatigue {Math.round(eq.fatigue)}</p>
            <p class="muted petit">Plan : {eq.plan.orientation}, intensité {eq.plan.intensite}. La rapidité et la précision règlent la durée des arrêts en course et le risque d’erreur au changement de pneus.</p>
            {!estDelegue(m, e, 'stands') && (
              <div class="actions">
                {ORIENTATIONS_STANDS.map((o) => (['legere', 'normale', 'intensive'] as const).map((i) => (
                  <button key={o + i} class={`btn ${eq.plan.orientation === o && eq.plan.intensite === i ? 'actif' : ''}`} onClick={() => { noter(commander(partie, 'stands.plan', { ecurie: e.id, orientation: o, intensite: i }), 'Plan d’entraînement modifié.'); nav.rafraichir(); }}>{o} · {i}</button>
                )))}
              </div>
            )}
          </>
        ) : <p class="muted">L’équipe des stands sera constituée dans les prochaines semaines.</p>}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Finances */

/** D-180, levier B : tableau de bord prévisionnel (fonction pure du moteur ; imprévus non compris). */
const NOMS_PROPRIETAIRES: Record<string, string> = { constructeur: 'le constructeur', milliardaire: 'le milliardaire', fonds: "le fonds d'investissement", famille: 'la famille propriétaire', consortium: 'le consortium' };
function Previsions({ m, ecurie }: { m: Monde; ecurie: string }) {
  const p = previsionFinances(m, ecurie);
  if (!p || p.periodesRestantes === 0) return <div class="carte"><h3>Prévisions</h3><p class="muted">Les prévisions s’affichent dès que le budget de l’année est établi (après la première semaine).</p></div>;
  const t = p.tresorerie, s = p.saisonSuivante;
  return (
    <div class={`carte pleine ${p.alertes.length ? 'attention' : ''}`}>
      <h3>Prévisions {p.annee} · trésorerie</h3>
      {p.alertes.length > 0 && <ul>{p.alertes.map((a) => <li key={a}>{a}</li>)}</ul>}
      <Tuiles>
        {([['Maintenant', t.maintenant], ['Dans 4 semaines', t.dansQuatreSemaines], ['Fin de saison', t.finAvantDividendes], ['Après dividendes', t.finApresDividendes]] as const).map(([lib, v]) => (
          <Tuile key={lib} titre={lib} valeur={meur(v)} ton={v < 0 ? 'mauvais' : v < t.maintenant ? 'moyen' : 'bon'} />
        ))}
      </Tuiles>
      <p><strong>Recettes restantes</strong> {meur(p.recettes.garanties)} garanties (primes {meur(p.recettes.primes)}, droits {meur(p.recettes.droits)}, sponsors {meur(p.recettes.sponsors)}, propriétaire {meur(p.recettes.apport)})
        {' '}+ {meur(p.recettes.primesSponsorsProbables)} de primes de sponsors probables<span class="muted"> (jusqu'à {meur(p.recettes.conditionnelles)} de plus si tout réussit)</span></p>
      <p><strong>Dépenses restantes</strong> {meur(p.depenses.total)} : sous le plafond {meur(p.depenses.plafonneesFixes)} de frais fixes et {meur(p.depenses.developpement)} de développement ; hors plafond {meur(p.depenses.horsPlafond)}{p.depenses.chantiers > 0 ? `, chantiers ${meur(p.depenses.chantiers)}` : ''}{p.depenses.interets > 0 ? `, intérêts ${meur(p.depenses.interets)}` : ''}</p>
      <p><strong>Plafond</strong> {meur(p.plafond.montant)} : déjà dépensé {meur(p.plafond.depense)}, à venir {meur(p.plafond.aVenir)}, <strong>marge {meur(p.plafond.marge)}</strong></p>
      <p><strong>Développement</strong> budget {meur(p.developpement.budget)}, dépense prévue sur l'année {meur(p.developpement.payePrevu)}
        {p.developpement.fiable && p.developpement.nonDepensable > 0 ? <span> · <strong>{meur(p.developpement.nonDepensable)} non dépensés</strong> au rythme actuel des projets</span> : null}</p>
      {p.dividendes.montant > 0 && <p><strong>Dividendes</strong> au bilan, {NOMS_PROPRIETAIRES[p.dividendes.typeProprietaire] ?? 'le propriétaire'} prélèvera environ {meur(p.dividendes.montant)} ({Math.round(100 * p.dividendes.part)} % de ce qui dépasse {meur(p.dividendes.seuil)})</p>}
      <p><strong>Saison suivante</strong> primes du championnat à la {s.placeActuelle}e place : {meur(s.primesALaPlace)}{s.gainUnePlace > 0 ? ` (une place de mieux : + ${meur(s.gainUnePlace)})` : ''}
        {s.sponsorsQuiFinissent > 0 ? ` · ${s.sponsorsQuiFinissent} contrat${s.sponsorsQuiFinissent > 1 ? 's' : ''} de sponsor se termine${s.sponsorsQuiFinissent > 1 ? 'nt' : ''} (${meur(s.sponsorsMontantPerdu)} par an)` : ''}
        {s.contratsQuiFinissent > 0 ? ` · ${s.contratsQuiFinissent} contrat${s.contratsQuiFinissent > 1 ? 's' : ''} de personnel à renouveler (${meur(s.salairesLiberes)} de salaires)` : ''}</p>
      <p class="muted petit">Au niveau actuel des recettes et des dépenses, selon les règles du jeu. Non compris : un retrait du propriétaire non annoncé, un emprunt, les imprévus de course et de chantier.</p>
    </div>
  );
}

export function EcranFinances({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const fi = financesDe(m, e.id);
  const [msg, noter] = useRetour();
  const [montant, setMontant] = useState(fi ? String(Math.round(fi.budget.developpementMEUR)) : '');
  const [reserve, setReserve] = useState(String(detailBudgetPieces(m, e.id).reserveChoisie).replace('.', ','));
  if (!fi) return <div class="carte">Comptes indisponibles.</div>;
  const dp = detailBudgetPieces(m, e.id);
  const c = fi.comptes;
  const recettes = totalRecettes(c);
  const depenses = totalDepenses(c);
  const solde = recettes - depenses;
  const plafonnees = totalPlafonne(c);
  const prev = previsionFinances(m, e.id);
  const marge = prev && prev.periodesRestantes > 0 ? prev.plafond.marge : plafond(m) - plafonnees;
  const obj = fi.objectifProprietaire?.annee === m.date.annee ? fi.objectifProprietaire : undefined;
  // Bilan joueur du 29/11 : l'objectif n'est jugé qu'en fin de saison ; la place actuelle n'existe qu'après la première course.
  const sc = saisonCourante(m);
  const rangObj = sc && grandsPrix(m).some((g) => g.saison === m.date.annee && g.termine) ? sc.constructeurs.findIndex((x) => x.ecurie === e.id) + 1 : 0;
  return (
    <>
      {msg && <div class="carte retour" role="status">{msg}</div>}
      {/* 30/11 : installations et effectifs déplacés de l'onglet Technique (ce sont des investissements). */}
      {/* 11/12/2026 : chiffres clés en tuiles et recettes/dépenses en barres (style des cartes du marché). */}
      <Tuiles>
        <Tuile titre="Trésorerie" valeur={meur(fi.tresorerieMEUR)} ton={fi.tresorerieMEUR < 0 ? 'mauvais' : 'bon'} sous={fi.detteMEUR > 0 ? `dette ${meur(fi.detteMEUR)}` : 'aucune dette'} />
        <Tuile titre="Solde depuis janvier" valeur={`${solde >= 0 ? '+' : ''}${meur(solde)}`} ton={solde >= 0 ? 'bon' : 'mauvais'} sous={`${meur(recettes)} reçus, ${meur(depenses)} payés`} />
        <Tuile titre="Marge sous le plafond" valeur={meur(marge)} ton={marge < 0 ? 'mauvais' : 'bon'} sous={`plafond ${meur(plafond(m))}`} />
        <Tuile titre="État" valeur={fi.etatCrise === 'sain' ? 'Sain' : fi.etatCrise} ton={fi.etatCrise === 'sain' ? 'bon' : 'mauvais'} sous={obj ? `objectif : ${obj.place === 1 ? 'le titre' : `${obj.place}e place`}${rangObj ? ` · ${rangObj}e, ${rangObj <= obj.place ? 'en bonne voie' : 'en retard'}` : ''}` : 'pas d’objectif fixé'} />
      </Tuiles>
      <div class="carte">
        <h3>Depuis janvier</h3>
        <div class="fin-deux">
          <div>
            <h4><span>Recettes</span><span class="note-bon num">{meur(recettes)}</span></h4>
            <BarresMontants ton="recette" lignes={[
              { libelle: 'Primes du championnat', montant: c.primes }, { libelle: 'Commercial', montant: c.commercial }, { libelle: 'Sponsors', montant: c.sponsors ?? 0 },
              { libelle: 'Propriétaire', montant: c.apport }, { libelle: 'Transferts reçus', montant: c.transfertsRecus ?? 0 },
            ]} />
          </div>
          <div>
            <h4><span>Dépenses</span><span class="num" style={{ color: '#e08a5a' }}>{meur(depenses)}</span></h4>
            <BarresMontants ton="depense" lignes={[
              { libelle: 'Personnel (plafonné)', montant: c.personnelPlafonne }, { libelle: 'Départements', montant: c.departements }, { libelle: 'Opérations', montant: c.operations },
              { libelle: 'Entretien', montant: c.entretien + (c.entretienHorsPlafond ?? 0) }, { libelle: 'Développement', montant: c.developpement }, { libelle: 'Moteur', montant: (c.moteurPlafonne ?? 0) + (c.programmeMoteur ?? 0) + (c.moteurClient ?? 0) },
              { libelle: 'Salaires hors plafond', montant: c.salairesHorsPlafond }, { libelle: 'Primes des pilotes', montant: c.primesPilotes ?? 0 }, { libelle: 'Marketing', montant: c.marketing },
              { libelle: 'Indemnités', montant: c.indemnites }, { libelle: 'Amendes', montant: c.amendes }, { libelle: 'Dividendes', montant: c.dividendes ?? 0 },
              { libelle: 'Intérêts', montant: c.interets ?? 0 }, { libelle: 'Installations', montant: c.investissements ?? 0 }, { libelle: 'Académie', montant: c.academie ?? 0 },
            ]} />
          </div>
        </div>
        <h4 style={{ marginTop: '12px' }}>Plafond budgétaire {meur(plafond(m))}</h4>
        <JaugePlafond montant={plafond(m)} depense={plafonnees} aVenir={prev?.plafond.aVenir ?? 0} />
        {fi.bonusApport?.annee === m.date.annee && <p class="retour">Objectif atteint l'an dernier : apport du propriétaire majoré de {Math.round(100 * (fi.bonusApport.facteur - 1))} % cette saison.</p>}
        {obj && <p class="muted petit">Si l'objectif du propriétaire est atteint en fin de saison, il augmente son apport de {Math.round(100 * OBJECTIF_PROPRIETAIRE.bonusApport)} % la saison suivante.</p>}
      </div>
      <Previsions m={m} ecurie={e.id} />
      <Sponsors partie={partie} nav={nav} />
      <div class="carte">
        <h3>Budget de développement {m.date.annee}</h3>
        <p>Actuel : <strong>{meur(fi.budget.developpementMEUR)}</strong> ({fi.budget.strategie === 'choix_du_team_principal' ? 'fixé par vous' : 'proposé par la direction financière'})</p>
        {/* Rapport de joueur externe : ce qui dépasse la place sous le plafond ne peut pas être dépensé ; on le dit. */}
        {(() => { const utile = budgetDeveloppementUtile(m, e.id); return utile < fi.budget.developpementMEUR - 0.05
          ? <p class="attention">Seuls <strong>{meur(utile)}</strong> peuvent être dépensés cette année sous le plafond, une fois les frais fixes payés : le reste ({meur(fi.budget.developpementMEUR - utile)}) ne fait rien. Pour développer plus, il faut réduire les frais plafonnés (personnel, départements) ou viser un dépassement du plafond.</p>
          : <p class="muted petit">Entièrement dépensable sous le plafond.</p>; })()}
        <label class="champ">Nouveau montant (M€/an, {DEVELOPPEMENT_MINIMUM} à {budgetMaxJoueur(m)})
          <input class="num" inputMode="decimal" value={montant} onInput={(v) => setMontant((v.target as HTMLInputElement).value)} />
        </label>
        <div class="actions"><button class="btn principal" onClick={() => { noter(commander(partie, 'budget.developpement', { ecurie: e.id, montant: Number(montant.replace(',', '.')) }), 'Budget modifié pour le reste de l’année.'); nav.rafraichir(); }}>Appliquer</button></div>
        <p class="muted petit">Plus de développement = une voiture qui progresse plus vite, mais une trésorerie qui baisse. La voiture progresse selon l’argent réellement payé : un changement agit dès l’écriture comptable suivante (toutes les 4 semaines), et vous pouvez le modifier à tout moment. Si la trésorerie de fin d’année devient négative, la direction financière coupe le développement (même règle que pour l’IA). Dépasser le plafond expose aux sanctions. Le budget est reproposé chaque mois de janvier.</p>
      </div>
      {/* D-274 : réserve pour les casses (seul le remplacement d'une pièce cassée peut y puiser). */}
      <div class="carte">
        <h3>Réserve pour les casses</h3>
        <p>Budget de pièces libre : <strong>{meur(Math.max(0, dp.libre))}</strong> · réserve pour les casses : <strong>{meur(dp.reserve)}</strong> restants sur {meur(dp.reserveChoisie)}</p>
        <p class="muted petit">Les projets, les nouvelles versions, la recherche et le programme de compréhension n’y touchent pas : elle sert seulement à fabriquer une pièce qui remplace une pièce cassée. Ce qui n’est pas utilisé en fin de saison est perdu, comme le reste du budget de l’année. Valeur conseillée : {meur(reserveConseillee(m))} (un aileron avant, des suspensions et un aileron arrière en approche accélérée).</p>
        {dp.limiteParPlafond && <p class="attention">Le budget de pièces est limité par la place qui reste sous le plafond de dépenses : il baisse quand les frais fixes augmentent (embauches, salaires).</p>}
        <label class="champ">Réserve (M€ par saison, 0 à {RESERVE_CASSES.maxMEUR})
          <input class="num" inputMode="decimal" value={reserve} onInput={(v) => setReserve((v.target as HTMLInputElement).value)} />
        </label>
        <div class="actions">
          <button class="btn principal" onClick={() => { noter(commander(partie, 'budget.reserve_casses', { ecurie: e.id, montant: Number(reserve.replace(',', '.')) }), 'Réserve pour les casses modifiée.'); nav.rafraichir(); }}>Appliquer</button>
          <button class="btn" onClick={() => { setReserve(String(reserveConseillee(m)).replace('.', ',')); noter(commander(partie, 'budget.reserve_casses', { ecurie: e.id, montant: reserveConseillee(m) }), 'Réserve remise à la valeur conseillée.'); nav.rafraichir(); }}>Valeur conseillée</button>
        </div>
      </div>
      {/* 11/12/2026 : effectifs et installations après les comptes (les chiffres clés d'abord). */}
      <CarteCapacites partie={partie} nav={nav} />
      <div class="carte">
        <h3>Années précédentes</h3>
        {/* Bilan joueur du 29/11 : le bilan annuel s'établit à la clôture des comptes, en janvier (avant : « Aucun bilan » sans explication). */}
        {fi.historique.length === 0 ? <p class="muted">Le premier bilan annuel sera établi à la clôture des comptes, la première semaine de janvier. Les chiffres de l’année en cours sont dans « Depuis janvier » en haut de la page.</p> : (
          <div class="defile"><table class="compact"><thead><tr><th>Année</th><th>Trésorerie fin</th><th>Plafonnées</th><th>Dépassement</th></tr></thead>
            <tbody>{fi.historique.slice(-5).reverse().map((h) => <tr key={h.annee}><td>{h.annee}</td><td class="num">{meur(h.tresorerieFin)}</td><td class="num">{meur(h.plafonnees)}</td><td class="num">{h.depassement > 0 ? meur(h.depassement) : '—'}</td></tr>)}</tbody>
          </table></div>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Championnat */

export function EcranChampionnat({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const telephone = useTelephone();
  const [vue, setVue] = useState<'pilotes' | 'constructeurs' | 'courses'>('constructeurs');
  const s: Saison | undefined = saisonCourante(m) ?? (table(m, TABLES.saisons)[`ssn_${m.date.annee - 1}`] as unknown as Saison | undefined);
  const gps = grandsPrix(m, s?.annee ?? m.date.annee);
  const courus = gps.filter((g) => g.termine);
  const couleur = (id: string) => (table(m, TABLES.ecuries)[id] as unknown as { livree?: { principale: string } } | undefined)?.livree?.principale ?? 'var(--line)';
  // 12/12/2026 : classements en lignes à barres (style des cartes du marché), chiffres clés en tuiles, courses avec nos places en couleur.
  const tonRang = (r: number, n: number): 'bon' | 'moyen' | 'mauvais' => (r <= Math.ceil(n / 3) ? 'bon' : r <= Math.ceil((2 * n) / 3) ? 'moyen' : 'mauvais');
  const classePlace = (p?: number | null) => (!p ? 'note-mauvais' : p <= 3 ? 'note-bon' : p <= 10 ? 'note-moyen' : 'note-mauvais');
  const ecart = (pts: number, ref: number) => (pts === ref ? 'à égalité' : pts > ref ? `+${pts - ref} pts` : `${pts - ref} pts`);

  const blocChiffres = (() => {
    if (!s || courus.length === 0) return <Tuiles><Tuile titre={`Saison ${s?.annee ?? m.date.annee}`} valeur={`0 / ${gps.length}`} ton="neutre" sous="aucune manche courue" /></Tuiles>;
    const nc = s.constructeurs.length;
    const rc = s.constructeurs.findIndex((x) => x.ecurie === e.id);
    const nous = rc >= 0 ? s.constructeurs[rc] : undefined;
    const devant = rc > 0 ? s.constructeurs[rc - 1] : undefined;
    const derriere = rc >= 0 ? s.constructeurs[rc + 1] : undefined;
    const meilleur = s.pilotes.map((l, i) => ({ l, r: i + 1 })).find((x) => x.l.ecurie === e.id);
    const premier = s.pilotes[0];
    return (
      <Tuiles>
        <Tuile titre="Constructeurs" valeur={nous ? `${rc + 1}e` : '—'} ton={nous ? tonRang(rc + 1, nc) : 'neutre'} sous={nous ? `${nous.points} pts` : ''} onClick={() => setVue('constructeurs')} />
        <Tuile titre={devant ? 'Écart avec l’écurie devant' : 'Avance sur la 2e'} valeur={nous && devant ? ecart(nous.points, devant.points) : nous && derriere ? ecart(nous.points, derriere.points) : '—'} ton={devant ? (nous && nous.points === devant.points ? 'neutre' : 'moyen') : 'bon'} sous={devant ? `${nomEcurie(m, devant.ecurie)}, ${rc}e` : derriere ? nomEcurie(m, derriere.ecurie) : ''} />
        <Tuile titre="Notre meilleur pilote" valeur={meilleur ? `${meilleur.r}e` : '—'} ton={meilleur ? tonRang(meilleur.r, s.pilotes.length) : 'neutre'} sous={meilleur ? `${nom(personne(m, meilleur.l.pilote))} · ${meilleur.l.points} pts` : ''} onClick={() => setVue('pilotes')} />
        <Tuile titre="Manches" valeur={`${courus.length} / ${gps.length}`} ton="neutre" sous={s.termine ? 'saison terminée' : premier ? `en tête : ${nom(personne(m, premier.pilote))}` : ''} onClick={() => setVue('courses')} />
      </Tuiles>
    );
  })();

  const max = (xs: { points: number }[]) => Math.max(1, ...xs.map((x) => x.points));
  const blocConstructeurs = s && (
    <ul class="classement">
      {s.constructeurs.map((l, i) => (
        <li key={l.ecurie} class={l.ecurie === e.id ? 'moi' : ''} style={{ borderLeftColor: couleur(l.ecurie) }}>
          <span class="cl-rang">{i + 1}</span>
          <div class="cl-corps">
            <div class="cl-ligne"><strong>{nomEcurie(m, l.ecurie)}</strong><span class="num"><strong>{l.points}</strong> {l.points > 1 ? 'pts' : 'pt'}</span></div>
            <div class="cl-barre"><span style={{ width: `${(100 * l.points) / max(s.constructeurs)}%`, background: couleur(l.ecurie) }} /></div>
            <div class="muted petit">{l.victoires ? `${l.victoires} victoire${l.victoires > 1 ? 's' : ''} · ` : ''}{!courus.length ? 'saison pas commencée' : i === 0 || l.points === (s.constructeurs[0]?.points ?? 0) ? 'en tête' : `${l.points - (s.constructeurs[0]?.points ?? 0)} pts du leader`}</div>
          </div>
        </li>
      ))}
    </ul>
  );
  const blocPilotes = s && (
    <ul class="classement">
      {s.pilotes.map((l, i) => {
        const p = personne(m, l.pilote);
        return (
          <li key={l.pilote} class={`cliquable ${l.ecurie === e.id ? 'moi' : ''}`} style={{ borderLeftColor: couleur(l.ecurie) }} onClick={() => nav.ouvrirPersonne(l.pilote)}>
            <span class="cl-rang">{i + 1}</span>
            <Portrait p={p} taille={30} couleur={couleur(l.ecurie)} />
            <div class="cl-corps">
              <div class="cl-ligne"><strong>{nom(p)}</strong><span class="num"><strong>{l.points}</strong> {l.points > 1 ? 'pts' : 'pt'}</span></div>
              <div class="cl-barre"><span style={{ width: `${(100 * l.points) / max(s.pilotes)}%`, background: couleur(l.ecurie) }} /></div>
              <div class="muted petit">{nomEcurie(m, l.ecurie)}{l.victoires ? ` · ${l.victoires} V.` : ''}{l.podiums ? ` · ${l.podiums} pod.` : ''}{l.abandons ? ` · ${l.abandons} ab.` : ''}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
  const blocCourses = (
    <ul class="classement">
      {gps.map((g) => {
        const v = g.resultats.find((r) => r.position === 1);
        const miens = g.resultats.filter((r) => r.ecurie === e.id);
        const pts = miens.reduce((t, r) => t + r.points, 0);
        return (
          <li key={g.id} class={g.termine ? '' : 'a-venir'}>
            <span class="cl-rang">{g.manche}</span>
            <div class="cl-corps">
              <div class="cl-ligne"><strong>{nomCircuit(m, g.circuit)}</strong><span class="muted petit">{dateCourse({ annee: g.saison, semaine: g.semaine }, false)}{g.pluie ? ' · pluie' : ''}</span></div>
              {g.termine ? (
                <div class="cl-ligne petit">
                  <span class="muted">Vainqueur : {nom(personne(m, v?.pilote ?? ''))}</span>
                  <span class="nos-resultats">{miens.map((r) => <strong key={r.pilote} class={classePlace(r.position)} title={nom(personne(m, r.pilote))}>{r.position ? `${r.position}e` : 'ab.'}</strong>)}<span class="num">{pts ? `+${pts} pts` : '0 pt'}</span></span>
                </div>
              ) : <div class="muted petit">À courir</div>}
            </div>
          </li>
        );
      })}
    </ul>
  );
  // Points marqués par notre écurie à chaque manche courue.
  const blocEvolution = courus.length > 0 && (() => {
    const pts = courus.map((g) => g.resultats.filter((r) => r.ecurie === e.id).reduce((t, r) => t + r.points, 0));
    const haut = Math.max(1, ...pts);
    return (
      <div class="carte">
        <h3>Nos points, course par course</h3>
        <div class="evolution-points">
          {pts.map((p, i) => (
            <div key={i} class="ep-col" title={`${nomCircuit(m, courus[i]!.circuit)} : ${p} pts`}>
              <span class="num petit">{p}</span>
              <div class="ep-barre" style={{ height: `${Math.max(2, (60 * p) / haut)}px`, background: p ? couleur(e.id) : 'var(--line)' }} />
              <span class="muted petit">{courus[i]!.manche}</span>
            </div>
          ))}
        </div>
        <p class="muted petit">Total : {pts.reduce((a, b) => a + b, 0)} pts en {pts.length} manche{pts.length > 1 ? 's' : ''}.</p>
      </div>
    );
  })();
  const onglets = (
    <div class="onglets">
      {(['constructeurs', 'pilotes', 'courses'] as const).map((v) => <button key={v} class={`btn ${vue === v ? 'actif' : ''}`} onClick={() => setVue(v)}>{v === 'courses' ? 'Courses' : v === 'pilotes' ? 'Pilotes' : 'Constructeurs'}</button>)}
    </div>
  );
  const blocClassement = (
    <div class="carte">
      {s && <h3>Saison {s.annee}{s.termine ? ' (terminée)' : ''}</h3>}
      {!s ? <p class="muted">Pas encore de classement.</p> : vue === 'constructeurs' ? blocConstructeurs : vue === 'pilotes' ? blocPilotes : blocCourses}
    </div>
  );
  const blocChronique = s?.termine && s.chronique.length > 0 && <div class="carte"><h3>Chronique {s.annee}</h3><ul>{s.chronique.map((l) => <li key={l}>{l}</li>)}</ul></div>;
  if (telephone) return (
    <div class="tel-deux-colonnes">
      <div class="tel-liste">{onglets}{blocClassement}</div>
      <div class="tel-detail">{blocChiffres}{blocEvolution}{blocChronique}</div>
    </div>
  );
  return (
    <>
      {blocChiffres}
      {onglets}
      <div class="grille">{blocClassement}{blocEvolution}</div>
      {blocChronique}
    </>
  );
}

/* ------------------------------------------------------------------ Direction */

/** D-314 : objectifs du président (paliers à 3, 6 et 9 saisons). 12/12/2026 : paliers en lignes, état en pastille de couleur. */
function PlanPresident({ m, ecurie }: { m: Monde; ecurie: string }) {
  const plan = planPresident(m, ecurie);
  const sc = saisonCourante(m);
  const commencee = grandsPrix(m).some((g) => g.saison === m.date.annee && g.termine);
  const rang = sc && commencee ? sc.constructeurs.findIndex((x) => x.ecurie === ecurie) + 1 : 0;
  const place = (x: number) => (x === 1 ? 'champion' : `${x}e ou mieux`);
  const prochain = plan?.paliers.find((x) => !x.resultat);
  const sansPrime = plan && plan.attendu < OBJECTIF_PROPRIETAIRE.placeMinBonus;
  return (
    <div class="carte" data-visite="plan-president">
      <h3>Objectifs du président</h3>
      {!plan ? <p class="muted">Le président fixera son plan à la fin de la semaine.</p> : (
        <>
          <p class="muted petit">Plan fixé à votre arrivée, d'après les moyens de l'écurie (attendue {plan.attendu}e). Classement des constructeurs en fin de saison.</p>
          <ul class="classement">
            {plan.paliers.map((x, i) => {
              const [etat, classe] = x.resultat === 'atteint' ? [`atteint (${x.rang}e)${x.prime ? ', prime versée' : ''}`, 'note-bon']
                : x.resultat === 'manque' ? [`manqué (${x.rang}e)`, 'note-mauvais']
                  : x === prochain ? (m.date.annee < plan.debut ? [`à partir de ${plan.debut}`, '']
                    : rang ? [`actuellement ${rang}e, ${rang <= x.place ? 'en bonne voie' : 'en retard'}`, rang <= x.place ? 'note-bon' : x.annee === m.date.annee ? 'note-mauvais' : 'note-moyen']
                      : ['saison pas encore commencée', ''])
                    : ['à venir', ''];
              return (
                <li key={i} class={x === prochain ? 'moi' : x.resultat ? '' : 'a-venir'}>
                  <span class="cl-rang">{i + 1}</span>
                  <div class="cl-corps">
                    <div class="cl-ligne"><strong>Fin {x.annee}</strong><span>{place(x.place)}</span></div>
                    <div class="cl-ligne petit"><span class={classe || 'muted'}>{etat}</span></div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p class="muted petit">{sansPrime
            ? 'Votre écurie est attendue en haut de la grille : le président attend que vous teniez ce rang, sans prime.'
            : `Chaque palier atteint augmente l'apport du propriétaire de ${Math.round(100 * PLAN_PRESIDENT.bonusApport)} % la saison suivante.`} Un palier manqué n'entraîne pas de sanction : c'est le conseil qui juge vos résultats chaque saison. Après le dernier palier, le président fixe un nouveau plan.</p>
        </>
      )}
    </div>
  );
}

const SUJETS_VOTE: Record<string, string> = { plafondMEUR: 'plafond budgétaire', grandsPrix: 'nombre de Grands Prix' };
const libOrientation = (o: string) => (o === 'initial' ? 'règlement de départ' : ORIENTATIONS[o as keyof typeof ORIENTATIONS]?.libelle ?? o);

export function EcranDirection({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const telephone = useTelephone();
  const [vue, setVue] = useState<'president' | 'delegations' | 'federation'>('president');
  const [msg, noter] = useRetour();
  const props = propositions(m);
  const f = federation(m);
  const politiqueMoi = !estDelegue(m, e, 'politique');
  const election = f && m.date.annee === f.finMandat ? candidatsPresidence(m) : [];
  const [orientation, setOrientation] = useState<string>('aero');
  const [montant, setMontant] = useState('1');
  // 12/12/2026 : chiffres clés en tuiles, trois vues (président, délégations, fédération), votes à rendre signalés.
  const voteReglement = props.length > 0 ? props[0]!.votes?.[e.id] : undefined;
  const voteElection = election.length > 1 ? f?.election?.votes[e.id] : undefined;
  const voteFede = f?.vote && f.vote.annee === m.date.annee ? f.vote : undefined;
  const aVoter = !politiqueMoi ? 0 : (props.length > 0 && !voteReglement ? 1 : 0) + (election.length > 1 && !voteElection ? 1 : 0) + (voteFede && voteFede.votes[e.id] === undefined ? 1 : 0);
  const nbDelegues = DOMAINES_DELEGATION.filter((d) => estDelegue(m, e, d)).length;

  const blocChiffres = (() => {
    const plan = planPresident(m, e.id);
    const prochain = plan?.paliers.find((x) => !x.resultat);
    const sc = saisonCourante(m);
    const commencee = grandsPrix(m).some((g) => g.saison === m.date.annee && g.termine);
    const rang = sc && commencee ? sc.constructeurs.findIndex((x) => x.ecurie === e.id) + 1 : 0;
    const av = e.avertissementConseil;
    const img = Math.round(e.image ?? 0);
    return (
      <Tuiles>
        <Tuile titre="Prochain objectif" valeur={prochain ? (prochain.place === 1 ? 'Titre' : `${prochain.place}e`) : '—'}
          ton={!prochain || !rang ? 'neutre' : rang <= prochain.place ? 'bon' : prochain.annee === m.date.annee ? 'mauvais' : 'moyen'}
          sous={prochain ? `fin ${prochain.annee}${rang ? `, actuellement ${rang}e` : ''}` : 'pas encore fixé'} onClick={() => setVue('president')} />
        <Tuile titre="Conseil" valeur={av ? 'Averti' : 'Pas averti'} ton={av ? 'mauvais' : 'bon'}
          sous={av ? `finir ${av.objectif}e ou mieux en ${av.annee}` : 'il juge chaque fin de saison'} />
        <Tuile titre="Image" valeur={`${img > 0 ? '+' : ''}${img}`} ton={img >= 8 ? 'bon' : img <= -8 ? 'mauvais' : 'neutre'} sous={libelleImage(e.image)} onClick={() => nav.aller('actualites')} />
        <Tuile titre="Délégations" valeur={`${nbDelegues} / ${DOMAINES_DELEGATION.length}`} ton="neutre" sous="domaines confiés à l’équipe" onClick={() => setVue('delegations')} />
        <Tuile titre="Votes à rendre" valeur={politiqueMoi ? String(aVoter) : '—'} ton={aVoter > 0 ? 'mauvais' : 'neutre'}
          sous={!politiqueMoi ? 'politique déléguée' : aVoter > 0 ? 'à la fédération' : 'rien en attente'} onClick={() => setVue('federation')} />
      </Tuiles>
    );
  })();

  const blocDelegations = (
    <div class="carte pleine">
      <h3>Délégations</h3>
      <p class="muted petit">Un domaine délégué est décidé par votre équipe, avec exactement les règles des écuries de l’IA. Vous pouvez reprendre la main à tout moment.</p>
      <div class="grille-delegations">{DOMAINES_DELEGATION.map((d) => <Delegation key={d} partie={partie} domaine={d} nav={nav} />)}</div>
    </div>
  );

  const bouton = (actif: boolean, libelle: string, cmd: string, args: Record<string, unknown>) => (
    <button class={`btn ${actif ? 'actif' : ''}`} onClick={() => { noter(commander(partie, cmd, args), 'Vote enregistré.'); nav.rafraichir(); }}>{libelle}</button>
  );
  const etatVote = (fait: boolean) => <span class={`${fait ? 'note-bon' : 'note-mauvais'} petit`}>{fait ? 'voté' : 'à voter'}</span>;
  const enVigueur = reglementEnVigueur(m);
  const annonce = reglementAnnonce(m);
  const blocFederation = (
    <>
      <div class="carte">
        <h3>Fédération</h3>
        <p>Président : <strong>{f?.nomPresident ?? '—'}</strong>{f ? `, mandat jusqu’en ${f.finMandat}` : ''}</p>
        {enVigueur && <p class="petit">Règlement en vigueur : {libOrientation(enVigueur.orientation)} ({enVigueur.debut}–{enVigueur.fin})</p>}
        {annonce && <p class="petit">Prochain règlement : {libOrientation(annonce.orientation)}, dès {annonce.debut}</p>}
        {!politiqueMoi && <p class="muted petit">Politique déléguée : votre écurie vote selon ses intérêts. Reprenez la main dans « Délégations » pour voter vous-même.</p>}
        {politiqueMoi && aVoter === 0 && props.length === 0 && election.length <= 1 && !voteFede && <p class="muted petit">Aucun vote en cours.</p>}
      </div>
      {politiqueMoi && props.length > 0 && (
        <div class="carte">
          <h3>Vote sur le prochain règlement {etatVote(!!voteReglement)}</h3>
          <div class="actions">
            {bouton(voteReglement === 'prolongation', 'Prolonger le règlement actuel', 'reglement.vote', { ecurie: e.id, option: 'prolongation' })}
            {props.map((r) => <span key={r.id}>{bouton(voteReglement === r.id, `${libOrientation(r.orientation)} (${r.debut})`, 'reglement.vote', { ecurie: e.id, option: r.id })}</span>)}
          </div>
        </div>
      )}
      {politiqueMoi && election.length > 1 && (
        <div class="carte">
          <h3>Élection à la présidence {etatVote(!!voteElection)}</h3>
          <div class="actions">{election.map((c) => <span key={c.id}>{bouton(voteElection === c.id, nom(c), 'federation.vote', { ecurie: e.id, candidat: c.id })}</span>)}</div>
        </div>
      )}
      {politiqueMoi && voteFede && (
        <div class="carte">
          <h3>Vote : {SUJETS_VOTE[voteFede.sujet] ?? 'restrictions aérodynamiques'} → {voteFede.valeur} {etatVote(voteFede.votes[e.id] !== undefined)}</h3>
          <div class="actions">
            {bouton(voteFede.votes[e.id] === true, 'Pour', 'federation.vote', { ecurie: e.id, pour: true })}
            {bouton(voteFede.votes[e.id] === false, 'Contre', 'federation.vote', { ecurie: e.id, pour: false })}
          </div>
        </div>
      )}
      {politiqueMoi && (
        <div class="carte">
          <h3>Lobbying</h3>
          <div class="ligne-champs">
            <label class="champ">Orientation <select value={orientation} onChange={(v) => setOrientation((v.target as HTMLSelectElement).value)}>{Object.entries(ORIENTATIONS).map(([k, o]) => <option key={k} value={k}>{o.libelle}</option>)}</select></label>
            <label class="champ">Montant (M€) <input class="num" inputMode="decimal" value={montant} onInput={(v) => setMontant((v.target as HTMLInputElement).value)} /></label>
          </div>
          <div class="actions"><button class="btn" onClick={() => { noter(commander(partie, 'politique.lobbying', { ecurie: e.id, orientation, montant: Number(montant.replace(',', '.')) }), 'Pression exercée auprès de la fédération.'); nav.rafraichir(); }}>Faire pression</button></div>
          <p class="muted petit">Le lobbying rend une orientation plus probable parmi les prochaines propositions ; il ne change jamais le décompte des voix.</p>
        </div>
      )}
      {f && f.historique.length > 0 && (
        <div class="carte">
          <h3>Derniers votes</h3>
          <ul class="liste petit">{[...f.historique].reverse().slice(0, 5).map((h, i) => <li key={i}><strong>{h.annee}</strong> · {h.type === 'election' ? 'élection' : SUJETS_VOTE[h.type] ?? h.type} : {h.resultat}</li>)}</ul>
        </div>
      )}
    </>
  );

  const onglets = (
    <div class="onglets">
      {(['president', 'delegations', 'federation'] as const).map((v) => (
        <button key={v} class={`btn ${vue === v ? 'actif' : ''}`} onClick={() => setVue(v)}>
          {v === 'president' ? 'Président' : v === 'delegations' ? 'Délégations' : `Fédération${aVoter > 0 ? ` (${aVoter})` : ''}`}
        </button>
      ))}
    </div>
  );
  const blocVue = vue === 'president' ? <PlanPresident m={m} ecurie={e.id} /> : vue === 'delegations' ? blocDelegations : blocFederation;
  const retour = msg && <div class="carte retour" role="status">{msg}</div>;
  if (telephone) return (
    <div class="tel-deux-colonnes">
      <div class="tel-liste">{onglets}{retour}{blocVue}</div>
      <div class="tel-detail">{blocChiffres}<CarteAttentes m={m} ecurie={e.id} /></div>
    </div>
  );
  return (
    <>
      {retour}
      {blocChiffres}
      <CarteAttentes m={m} ecurie={e.id} />
      {onglets}
      {blocVue}
    </>
  );
}

/* ------------------------------------------------------------------ Réglages et mesure */

export function EcranReglages({ partie, nav, quitter, remplacer, revoirVisite }: { partie: Partie; nav: Navigation; quitter: () => void; remplacer: (m: Monde) => void; revoirVisite?: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  const [importe, setImporte] = useState<Monde | null>(null);
  /** Audit de la phase 10 : import d'une sauvegarde téléchargée (format vérifié et migré par le moteur), avec confirmation. */
  const lireFichier = async (f: File | undefined) => {
    setImporte(null);
    if (!f) return;
    try {
      const m = await importer(f);
      if (!m.joueur) { setMsg('Ce fichier ne contient pas de partie de joueur.'); return; }
      setImporte(m);
      setMsg(null);
    } catch (x) {
      setMsg(`Fichier refusé : ${x instanceof Error ? x.message : String(x)}`);
    }
  };
  const [mesure, setMesure] = useState<string | null>(null);
  const [modeContinuer, setModeContinuer] = useState<ModeContinuer>(lireModeContinuer());
  const sauver = async () => {
    try { const o = await sauvegarderPartie(partie); setMsg(`Partie sauvegardée (${Math.round(o / 1024)} Ko compressés).`); } catch (x) { setMsg(`Échec de la sauvegarde : ${String(x)}`); }
  };
  const telecharger = async () => {
    const blob = await exporter(partie.monde);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `partie-${partie.monde.date.annee}-s${partie.monde.date.semaine}.sav`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  /** Page de mesure (D-110) : temps de calcul sur une copie du monde, sans toucher à la partie. */
  const mesurer = async (semaines: number) => { setMesure('Mesure en cours…'); setMesure(await mesurerAppareil(partie, semaines)); };
  return (
    <>
      {/* 30/11 : la livrée passe de l'onglet Technique aux Réglages (elle ne touche pas à la performance). */}
      <CartePersonnalisation ecurie={ecurieJoueur(partie.monde)!} envoyer={(prm) => { const r = commander(partie, 'ecurie.personnaliser', prm); nav.rafraichir(); return r; }} />
      <div class="carte">
        <h3>Partie</h3>
        <p class="muted petit">Sauvegarde automatique après chaque Grand Prix, chaque fin de saison et au moins toutes les 4 semaines de jeu. Graine {partie.monde.graine}.</p>
        <div class="actions">
          <button class="btn principal" onClick={sauver}>Sauvegarder</button>
          <button class="btn" onClick={telecharger}>Télécharger la sauvegarde</button>
          {revoirVisite && <button class="btn" onClick={revoirVisite}>Revoir la présentation</button>}
          <button class="btn" onClick={quitter}>Quitter vers l’accueil</button>
          {import.meta.env.DEV && <a class="btn" href="#diagnostic">Diagnostic</a>}
        </div>
        {msg && <p class="retour">{msg}</p>}
      </div>
      <div class="carte">
        <h3>Avance du temps</h3>
        <label class="petit">Le bouton « Continuer » avance :{' '}
          <select value={modeContinuer} onChange={(v) => { const x = (v.target as HTMLSelectElement).value as ModeContinuer; setModeContinuer(x); ecrireModeContinuer(x); nav.rafraichir(); }}>
            <option value="semaine">de 7 jours (conseillé)</option>
            <option value="evenement">jusqu’au prochain événement important</option>
            <option value="grand_prix">jusqu’au prochain Grand Prix</option>
          </select>
        </label>
        <p class="muted petit">Quel que soit le choix, le jeu s’arrête dès qu’une décision vous attend, qu’un message du marché arrive, qu’une pièce ou une recherche est terminée, qu’une pièce est montée ou casse, et la semaine de chaque Grand Prix. Réglage propre à cet appareil.</p>
      </div>
      <div class="carte">
        <h3>Importer une sauvegarde</h3>
        <p class="muted petit">Un fichier .sav téléchargé depuis ce jeu. Il est vérifié (et mis au format actuel) avant tout remplacement.</p>
        <input type="file" accept=".sav" aria-label="Fichier de sauvegarde" onChange={(e) => void lireFichier((e.target as HTMLInputElement).files?.[0])} />
        {importe && (
          <div class="carte attention">
            <p>Partie trouvée : <strong>{nomEcurie(importe, importe.joueur!.ecurie)}</strong>, {dateJeu(importe.date)}.</p>
            <p class="muted petit">La partie en cours sera remplacée à l’écran. Sa dernière sauvegarde reste en place tant que vous ne sauvegardez pas.</p>
            <div class="actions">
              <button class="btn principal" onClick={() => { remplacer(importe); setImporte(null); }}>Remplacer la partie en cours</button>
              <button class="btn" onClick={() => setImporte(null)}>Annuler</button>
            </div>
          </div>
        )}
      </div>
      <div class="carte">
        <h3>Mesure des performances</h3>
        <p class="muted petit">Simule des semaines sur une copie du monde (la partie n’avance pas) et mesure le temps de calcul de cet appareil.</p>
        <div class="actions">
          <button class="btn" onClick={() => mesurer(8)}>8 semaines</button>
          <button class="btn" onClick={() => mesurer(52)}>Une saison</button>
        </div>
        {mesure && <p class="num petit">{mesure}</p>}
      </div>
      <div class="carte">
        <h3>À propos</h3>
        <p class="muted petit">APEX Manager, version {VERSION}. Écurie dirigée : {nomEcurie(partie.monde, partie.monde.joueur!.ecurie)}.</p>
        <button class="btn" onClick={() => nav.aller('tableau')}>Retour à l’accueil</button>
      </div>
    </>
  );
}
