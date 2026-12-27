/**
 * Phase 10 — interface du joueur (docs/systemes/phase-10-joueur.md) : mobile d'abord, utilisable sur ordinateur.
 * Le diagnostic est accessible à l'adresse #diagnostic en développement seulement (D-271).
 */
import { ordM } from './libelles';
import { VERSION } from '../version';
import { CarteAttentes, CarteDebrief, CarteDuel, CarteMiSaison } from './Attentes';
import { dateCourse, dateJeu } from './dates';
import { BulleReponse, Visite, type EtatVisite } from './Visite';
import { useTelephone } from '../affichage';
import { useEffect, useRef, useState } from 'preact/hooks';
import { creerScenarioGrille2026, decisionsEnAttente, pilotesTitulaires, ecuriesActives, financesDe, messagesMarche, motifLivree, motifPersonnalisation, plafond, table, TABLES, type DecisionEnAttente, type Ecurie, type Livree, type Monde, type Scenario } from '../../engine';
import { fichiersGrille2026 } from '../donnees';
import { MANAGER_JOUEUR } from '../../engine/balance/joueur';
import { chargerAvecSecours, demanderStockagePersistant } from '../../platform/navigateur/stockage';
import { EMPLACEMENTS, lireEmplacements, reprendreAnciennesSauvegardes, sauvegarderPartie, supprimerEmplacement, type Emplacement, type InfosEmplacement } from './emplacements';
import { EditeurLivree, livreeAccueil, VoitureLivree } from './Livree';
import { CarteBilan } from './Bilan';
import { BilanCarriere, CarteOffresManager, EcranSansPoste } from './Carriere';
import { BandeauEcran, Chargement, fondPour, FondEcran, imageFond } from './Fonds';
/** D-215 : semaines de la nouvelle saison pendant lesquelles le bilan de la précédente reste en tête de l'accueil. */
const SEMAINES_BILAN = 8;
import { avancer, commander, lireModeContinuer, coursesDecidees, mesurerAppareil, ecurieJoueur, faitsVisibles, grandsPrix, meur, nom, nomCircuit, nomEcurie, personne, prochainGP, saisonCourante, type ArretAvance, type Partie } from './partie';
import { EcranEquipe, EcranMarche, FichePersonne } from './Equipe';
import { EcranActualites, EcranArchives, libelleImage, nombreNonLus } from './Medias';
import { Tuile, Tuiles } from './Tuiles';
import { EcranChampionnat, EcranDirection, EcranFinances, EcranReglages, EcranTechnique } from './Gestion';
import { EcranCircuits } from './Circuits';
import { CourseDirect } from './CourseDirect';
import { TraceStatique } from './PisteDirect';
import { QualifDirect } from './QualifDirect';
import { EcranCalendrier } from './Calendrier';
import './jeu.css';
import './theme.css';
import { Depeches, nouvellesDepeches, reactionsSupporters, resultatGrandPrix, type Depeche } from './Depeches';
import { NB_VISAGES_MANAGER, imageManager, Portrait } from './Portrait';

export type Ecran = 'tableau' | 'actualites' | 'equipe' | 'marche' | 'technique' | 'calendrier' | 'finances' | 'championnat' | 'circuits' | 'archives' | 'direction' | 'reglages';
/**
 * Sur téléphone, les `PRINCIPAUX` premiers écrans sont toujours dans la barre ; les autres derrière « Plus », en bas (porteur, 01/12 :
 * « remplis-la d'un max de raccourcis ; l'onglet Technique est important ; laisse Plus en bas pour les trucs moins utilisés »).
 */
const PRINCIPAUX = 7;
const NAV: [Ecran, string, string][] = [
  ['tableau', 'Accueil', '◉'], ['actualites', 'Messages', '✉'], ['equipe', 'Équipe', '☰'], ['marche', 'Marché', '⇄'], ['technique', 'Technique', '⚙'],
  ['calendrier', 'Calendrier', '▦'], ['finances', 'Finances', '€'],
  ['championnat', 'Championnat', '🏁'], ['circuits', 'Circuits', '◎'], ['archives', 'Archives', '★'], ['direction', 'Direction', '⚖'], ['reglages', 'Réglages', '⋯'],
];

let scenario: Scenario | null = null;
const sc = () => (scenario ??= creerScenarioGrille2026(fichiersGrille2026()));

export interface Navigation {
  aller: (e: Ecran) => void;
  /** D-325 : `offre` ouvre directement la fenêtre « Faire une offre » de la fiche. */
  ouvrirPersonne: (id: string, offre?: boolean) => void;
  rafraichir: () => void;
}

export function Jeu() {
  const partie = useRef<Partie | null>(null);
  const derniereSauvegarde = useRef<number | null>(null);
  const nonLusRef = useRef(0);
  const [, setVersion] = useState(0);
  const [ecran, setEcran] = useState<Ecran>('tableau');
  const [fiche, setFiche] = useState<string | null>(null);
  const [ficheOffre, setFicheOffre] = useState(false);
  const [calcul, setCalcul] = useState<string | null>(null);
  const [depeches, setDepeches] = useState<Depeche[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [plus, setPlus] = useState(false);
  // D-300 : visite guidée par le directeur sportif, au début d'une nouvelle partie (ou relancée depuis les Réglages).
  const [visite, setVisiteEtat] = useState(false);
  // D-313 : étape de la visite gardée ici (la visite survit au « Continuer » qu'elle demande) ; « Continuer » permis par la visite.
  const etatVisite = useRef<EtatVisite>({ i: 0 });
  const [continuerVisite, setContinuerVisite] = useState(false);
  const setVisite = (oui: boolean) => { if (oui) etatVisite.current = { i: 0 }; setVisiteEtat(oui); };
  const [courseDirect, setCourseDirect] = useState<string | null>(null);
  // D-209 : d'abord les qualifications regardées (ou passées), puis la course.
  const [qualifVue, setQualifVue] = useState(false);
  const rafraichir = () => setVersion((v) => v + 1);
  const nav: Navigation = {
    aller: (e) => { setFiche(null); setEcran(e); setPlus(false); window.scrollTo(0, 0); },
    ouvrirPersonne: (id, offre) => { setFiche(id); setFicheOffre(!!offre); window.scrollTo(0, 0); },
    rafraichir,
  };

  const p = partie.current;
  if (!p || !p.monde.joueur) {
    return <Accueil demarrer={(x, msg, nouvelle) => { setVisite(!!nouvelle); coursesDecidees.clear(); /* audit 04/12 : l'ensemble ne doit pas passer d'une partie à l'autre */ partie.current = x; setEcran('tableau'); setMessage(msg ?? null); rafraichir(); window.scrollTo(0, 0); }} />;
  }

  const lancer = async (mode: 'semaine' | 'grand_prix' | 'decision') => {
    setMessage(null);
    setCalcul(dateJeu(p.monde.date));
    const debut = performance.now();
    // Laisser l'écran afficher le sablier avant le premier calcul (sinon rien ne bouge pendant la première semaine).
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    const articlesAvant = new Set(Object.keys(table(p.monde, TABLES.articles)));
    const gpAvant = new Set((Object.values(table(p.monde, TABLES.grandsPrix)) as unknown as { id: string; termine?: boolean }[]).filter((g) => g.termine).map((g) => g.id));
    const r = await avancer(p, mode, (n) => setCalcul(`${dateJeu(p.monde.date)} — ${n} semaine${n > 1 ? 's' : ''} simulée${n > 1 ? 's' : ''}`), 52, PAUSE_SEMAINE_MS);
    // Une avance très courte reste visible un instant (sinon l'écran semble ne pas réagir).
    const reste = DUREE_MIN_AVANCE_MS - (performance.now() - debut);
    if (reste > 0) await new Promise((r2) => setTimeout(r2, reste));
    setCalcul(null);
    // Habillage : les dépêches marquantes de la période s'affichent une à une (comme un fil d'actualité).
    const reactions = reactionsSupporters(p.monde, gpAvant);
    const resultat = resultatGrandPrix(p.monde, gpAvant);
    setDepeches([...(resultat ? [resultat] : []), ...nouvellesDepeches(p.monde, articlesAvant), ...(reactions ? [reactions] : [])]);
    const textes: Record<ArretAvance, string> = {
      course: '🏁 C’est la semaine du Grand Prix : regardez la course en direct ou laissez-la se simuler (tableau de bord).',
      bloquante: '❗ Une demande attend votre réponse : répondez-y (ou choisissez « ne pas répondre ») pour continuer.', decision: 'Arrêt : une décision vous attend.', urgence: 'Arrêt : l’échéance d’une décision approche.', derniere_chance: 'Arrêt : dernière semaine pour répondre à une décision.', marche: 'Le marché des transferts est ouvert.', message_marche: '📨 Nouveau message du marché des transferts (voir la boîte de réception).', technique: '🔧 Du nouveau à l’usine : pièce ou recherche terminée, pièce montée, incident ou casse (voir Actualités et Technique).',
      grand_prix: 'Grand Prix couru.', fin_de_saison: 'Fin de saison.',
      fin_de_partie: 'Vous avez quitté votre poste : vous êtes sans poste et attendez des offres.', limite: 'Une saison s’est écoulée.', semaine: '',
    };
    // Contrôle de nuit (09/12) : le choix du second pilote (D-300) n'a pas de « ne pas répondre » ; le bandeau dit ce qui bloque.
    const baquet = r.arret === 'bloquante' ? decisionsEnAttente(p.monde).find((d) => d.bloquante && d.type === 'baquet_libre') : undefined;
    setMessage(baquet ? `❗ ${baquet.titre} : ${baquet.detail}` : textes[r.arret] || null);
    // Audit 10.10 : un échec de la sauvegarde automatique est signalé (avant : ignoré en silence).
    // Bilan joueur n°2 (30/11 : « 41 semaines perdues à la fermeture du navigateur ») : sauvegarde automatique après chaque Grand Prix
    // couru et au moins toutes les AUTOSAUVEGARDE_SEMAINES semaines, en plus de la fin de saison (avant : seulement une fois par an).
    const gpCouru = (Object.values(table(p.monde, TABLES.grandsPrix)) as unknown as { id: string; termine?: boolean }[]).some((g) => g.termine && !gpAvant.has(g.id));
    const depuis = derniereSauvegarde.current === null ? Infinity : rangDate(p.monde.date) - derniereSauvegarde.current;
    if (r.arret === 'fin_de_saison' || r.arret === 'fin_de_partie' || gpCouru || depuis >= AUTOSAUVEGARDE_SEMAINES) void sauvegarderPartie(p).then(() => { derniereSauvegarde.current = rangDate(p.monde.date); }).catch((x) => setMessage(`Sauvegarde automatique impossible : ${x instanceof Error ? x.message : String(x)}. Libérez de l’espace puis sauvegardez dans Réglages.`));
    rafraichir();
  };

  if (p.monde.joueur.etat === 'retraite') return <FinDePartie partie={p} recommencer={() => { partie.current = null; rafraichir(); }} />;
  // Phase 14 : sans poste, la simulation continue ; on attend des offres (arrêt dès qu'une arrive, ou après 8 semaines).
  if (p.monde.joueur.etat === 'sans_poste') return <EcranSansPoste partie={p} rafraichir={rafraichir} occupe={!!calcul} attendre={async () => {
    setCalcul('Le paddock continue sans vous…');
    const m = p.monde;
    for (let i = 0; i < 8 && !(m.joueur!.offres ?? []).length && m.joueur!.etat === 'sans_poste'; i++) { p.moteur.avancerUneSemaine(m); await new Promise((r) => setTimeout(r, 0)); }
    setCalcul(null); rafraichir();
  }} />;

  const e = ecurieJoueur(p.monde)!;
  // Habillage : image d'ambiance de l'écran (change chaque semaine de jeu), bandeau d'en-tête, écran de chargement.
  const rangS = p.monde.date.annee * 52 + p.monde.date.semaine;
  const cleFond = courseDirect ? (qualifVue ? 'course' : 'qualif') : fiche ? 'equipe' : ecran;
  const fond = fondPour(cleFond, rangS);
  // Porteur (02/12) : pastille rouge avec le nombre de nouveaux messages sur l'onglet Messages (pas recalculée pendant l'avance).
  if (!calcul) nonLusRef.current = nombreNonLus(p);
  const nonLus = nonLusRef.current;
  const titreEcran = NAV.find(([id]) => id === ecran)?.[1] ?? '';
  return (
    <div class="jeu">
      <FondEcran nom={fond} />
      {calcul && <Chargement texte={calcul} />}
      {!calcul && depeches.length > 0 && <Depeches liste={depeches} fermer={() => setDepeches([])} />}
      {!calcul && visite && !courseDirect && <Visite partie={p} nav={nav} etat={etatVisite.current} permettreContinuer={setContinuerVisite} fermer={() => { setVisite(false); setContinuerVisite(false); nav.aller('tableau'); }} />}
      {/* D-303 : le directeur sportif revient à la première réponse d'un pilote pour le baquet à pourvoir. */}
      {!calcul && !visite && !courseDirect && <BulleReponse partie={p} nav={nav} />}
      <header class="jeu-entete">
        <span class="marque" />
        <div class="jeu-titre">
          <strong>{e.nom}</strong>
          <span class="muted">{dateJeu(p.monde.date)} · v{VERSION}</span>
        </div>
        <Indicateurs partie={p} />
        <div class="jeu-avance">
          <button class="btn reglages" onClick={() => nav.aller('reglages')} title="Réglages : sauvegarde, import, mesure des performances" aria-label="Réglages">⚙</button>
          {/* D-301 : « Continuer » avance de 7 jours, sauf réglage contraire (Réglages : jusqu'au prochain événement, ou au Grand Prix). */}
          <button class="btn principal" data-visite="continuer" disabled={!!calcul || (visite && !continuerVisite)} onClick={() => { if (visite) { lancer('semaine'); return; } const mc = lireModeContinuer(); lancer(mc === 'evenement' ? 'decision' : mc); }} title={lireModeContinuer() === 'semaine' ? 'Avancer de 7 jours' : lireModeContinuer() === 'grand_prix' ? 'Avancer jusqu’au prochain Grand Prix' : 'Avancer jusqu’au prochain événement important'}>{calcul ? <span class="sablier">⏳</span> : 'Continuer ▸'}</button>
        </div>
      </header>
      {(calcul || message) && <div class={`jeu-bandeau ${calcul ? 'calcul' : ''}`} role={calcul ? 'status' : undefined}>{calcul ? <><span class="sablier" aria-hidden="true">⏳</span> {calcul}</> : message}</div>}
      <nav class={`jeu-nav ${plus ? 'ouvert' : ''}`}>
        {NAV.map(([id, lib, ic], i) => (
          <button key={id} class={`${ecran === id && !fiche ? 'actif' : ''} ${i >= PRINCIPAUX ? 'secondaire' : ''}`} onClick={() => nav.aller(id)}>
            <span class="ic">{ic}{id === 'actualites' && nonLus > 0 && <span class="pastille" aria-label={`${nonLus} nouveau(x) message(s)`}>{nonLus > 99 ? '99+' : nonLus}</span>}</span><span class="lib">{lib}</span>
          </button>
        ))}
        <button class={`plus ${NAV.slice(PRINCIPAUX).some(([id]) => id === ecran) && !fiche ? 'actif' : ''}`} onClick={() => setPlus(!plus)}>
          <span class="ic">⋯</span><span class="lib">Plus</span>
        </button>
      </nav>
      <main class="jeu-page">
        {!fiche && !courseDirect && <BandeauEcran nom={fond} titre={ecran === 'tableau' ? e.nom : titreEcran} sous={ecran === 'tableau' ? `${dateJeu(p.monde.date)} · ${nom(personne(p.monde, p.monde.joueur.personne))}, team principal` : `${e.nom} · ${dateJeu(p.monde.date)}`} />}
        {fiche ? <FichePersonne partie={p} id={fiche} nav={nav} offreOuverte={ficheOffre} retour={() => setFiche(null)} /> : (
          <>
            {courseDirect && !qualifVue && <QualifDirect partie={p} gpId={courseDirect} terminer={() => { setQualifVue(true); window.scrollTo(0, 0); }} />}
            {courseDirect && qualifVue && <CourseDirect partie={p} gpId={courseDirect} terminer={() => { coursesDecidees.add(courseDirect); setCourseDirect(null); setQualifVue(false); void lancer('grand_prix'); }} />}
            {!courseDirect && ecran === 'tableau' && <TableauDeBord partie={p} nav={nav} lancer={lancer} occupe={!!calcul} regarder={(id, sansQualif) => { setQualifVue(!!sansQualif); setCourseDirect(id); window.scrollTo(0, 0); }} />}
            {!courseDirect && ecran === 'actualites' && <EcranActualites partie={p} nav={nav} />}
            {!courseDirect && ecran === 'archives' && <EcranArchives partie={p} />}
            {!courseDirect && ecran === 'equipe' && <EcranEquipe partie={p} nav={nav} />}
            {!courseDirect && ecran === 'marche' && <EcranMarche partie={p} nav={nav} />}
            {!courseDirect && ecran === 'technique' && <EcranTechnique partie={p} nav={nav} />}
            {!courseDirect && ecran === 'calendrier' && <EcranCalendrier partie={p} nav={nav} />}
            {!courseDirect && ecran === 'finances' && <EcranFinances partie={p} nav={nav} />}
            {!courseDirect && ecran === 'championnat' && <EcranChampionnat partie={p} nav={nav} />}
            {!courseDirect && ecran === 'circuits' && <EcranCircuits partie={p} />}
            {!courseDirect && ecran === 'direction' && <EcranDirection partie={p} nav={nav} />}
            {!courseDirect && ecran === 'reglages' && <EcranReglages partie={p} nav={nav} quitter={() => { partie.current = null; rafraichir(); }} remplacer={(m) => { partie.current = { monde: m, moteur: sc().creerMoteur() }; setMessage('Partie importée. Sauvegardez-la dans Réglages pour la garder.'); nav.aller('tableau'); }} revoirVisite={() => setVisite(true)} />}
          </>
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ Accueil (D-214 : écran titre, nouvelle partie en 4 étapes) */

/** Nationalités proposées au manager : code du jeu, code du drapeau, nom. */
const NATIONS: [string, string, string][] = [
  ['FRA', 'FR', 'France'], ['BEL', 'BE', 'Belgique'], ['SUI', 'CH', 'Suisse'], ['MON', 'MC', 'Monaco'], ['GBR', 'GB', 'Royaume-Uni'], ['GER', 'DE', 'Allemagne'],
  ['ITA', 'IT', 'Italie'], ['ESP', 'ES', 'Espagne'], ['NED', 'NL', 'Pays-Bas'], ['AUT', 'AT', 'Autriche'], ['FIN', 'FI', 'Finlande'], ['DEN', 'DK', 'Danemark'],
  ['SWE', 'SE', 'Suède'], ['POL', 'PL', 'Pologne'], ['POR', 'PT', 'Portugal'], ['USA', 'US', 'États-Unis'], ['CAN', 'CA', 'Canada'], ['MEX', 'MX', 'Mexique'],
  ['BRA', 'BR', 'Brésil'], ['ARG', 'AR', 'Argentine'], ['AUS', 'AU', 'Australie'], ['NZL', 'NZ', 'Nouvelle-Zélande'], ['JPN', 'JP', 'Japon'], ['CHN', 'CN', 'Chine'],
  ['THA', 'TH', 'Thaïlande'], ['MAR', 'MA', 'Maroc'], ['ALG', 'DZ', 'Algérie'], ['SEN', 'SN', 'Sénégal'], ['RSA', 'ZA', 'Afrique du Sud'],
];
const drapeau = (code: string) => { const iso = NATIONS.find((x) => x[0] === code)?.[1]; return iso ? String.fromCodePoint(...[...iso].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65)) : ''; };

type EtapeAccueil = 'titre' | 'charger' | 'preparation' | 'manager' | 'depart' | 'ecurie' | 'voiture' | 'recap';
/** Nom proposé par défaut pour l'écurie du joueur à la création d'une partie (porteur, 15/12). */
const NOM_ECURIE_DEFAUT = { nom: 'Apex', nomCourt: 'APX' };
const ETAPES_CREATION: EtapeAccueil[] = ['manager', 'depart', 'ecurie', 'voiture', 'recap'];
const LIB_ETAPE: Partial<Record<EtapeAccueil, string>> = { manager: 'Votre manager', depart: 'Votre départ', ecurie: 'Votre écurie', voiture: 'Votre voiture', recap: 'C’est parti' };
// Refonte du 09/12 (porteur) : écran de création sur l'image du garage, étapes reliées par un fil, titre en deux tons, panneau vitré.
const TITRE_ETAPE: Partial<Record<EtapeAccueil, [string, string, string]>> = {
  manager: ['Créez votre', 'manager', 'Incarnez le team principal d’une écurie de Formule 1 et écrivez votre propre légende.'],
  depart: ['Choisissez votre', 'départ', 'Fond de grille ou milieu de grille : l’écurie est imposée par le départ choisi.'],
  ecurie: ['Votre', 'écurie', 'Vous reprenez l’écurie avec son usine, son budget et son personnel. Donnez-lui le nom de votre choix.'],
  voiture: ['Votre', 'voiture', 'Choisissez les couleurs, le motif et les numéros de vos deux monoplaces.'],
  recap: ['C’est', 'parti', 'Vérifiez votre équipe, choisissez où sauvegarder la partie, puis lancez la saison.'],
};
const PANNEAU_ETAPE: Partial<Record<EtapeAccueil, [string, string]>> = {
  manager: ['Votre identité', 'Définissez votre identité de team principal.'],
  depart: ['Mode de départ', 'Choisissez le niveau de votre écurie.'],
  ecurie: ['Identité de l’écurie', 'Le nom affiché partout dans le jeu.'],
  voiture: ['Livrée', 'Couleurs, motif et numéros.'],
  recap: ['Sauvegarde', 'Où enregistrer la partie ?'],
};
const svg = (d: string) => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={d} /></svg>;
const ICONE_ETAPE: Partial<Record<EtapeAccueil, preact.JSX.Element>> = {
  manager: svg('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'),
  depart: svg('M5 6l6 6-6 6M13 6l6 6-6 6'),
  ecurie: svg('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'),
  voiture: svg('M2 15h3l2-4h7l4 2h4v2M2 15v2h3M19 17h3M7 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0M15 17a2 2 0 1 0 4 0 2 2 0 0 0-4 0'),
  recap: svg('M5 21V4M5 4h13l-2 4 2 4H5'),
};
const ICONE_FAIT = svg('M5 12.5l4.5 4.5L19 7');

function Accueil({ demarrer }: { demarrer: (p: Partie, message?: string, nouvelle?: boolean) => void }) {
  const [etape, setEtape] = useState<EtapeAccueil>('titre');
  const [graine, setGraine] = useState(String(1 + Math.floor(Math.random() * 99999)));
  const [prenom, setPrenom] = useState('');
  const [nomManager, setNomManager] = useState('');
  const [nationalite, setNationalite] = useState('FRA');
  const [age, setAge] = useState(MANAGER_JOUEUR.age);
  const [visage, setVisage] = useState(1);
  const portrait = `manager-${String(visage).padStart(2, '0')}`;
  const changerVisage = (d: number) => setVisage((v) => ((v - 1 + d + NB_VISAGES_MANAGER) % NB_VISAGES_MANAGER) + 1);
  const [choix, setChoix] = useState<string | null>(null);
  const [nomEcurieSaisi, setNomEcurieSaisi] = useState('');
  const [nomCourtSaisi, setNomCourtSaisi] = useState('');
  const [livree, setLivree] = useState<Livree | null>(null);
  const [vue, setVue] = useState<'cote' | 'dessus'>('cote');
  const [editionLivree, setEditionLivree] = useState(false);
  const [emplacement, setEmplacement] = useState<Emplacement | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [mesure, setMesure] = useState<string | null>(null);
  const [slots, setSlots] = useState<Record<Emplacement, InfosEmplacement | null> | null>(null);
  const [aSupprimer, setASupprimer] = useState<Emplacement | null>(null);
  const [ecraser, setEcraser] = useState(false);
  const apercu = useRef<Partie | null>(null);
  const relire = () => void lireEmplacements().then(setSlots).catch(() => setSlots(null));
  useEffect(() => { void reprendreAnciennesSauvegardes().catch(() => undefined).then(relire); }, []);

  const m = apercu.current?.monde;
  const ecurieChoisie = m && choix ? (table(m, TABLES.ecuries)[choix] as unknown as Ecurie) : undefined;
  const occupes = slots ? EMPLACEMENTS.filter((e) => slots[e]) : [];
  const derniere = slots ? [...occupes].sort((a, b) => (slots[b]!.enregistreLe ?? 0) - (slots[a]!.enregistreLe ?? 0))[0] : undefined;

  const mesurerIci = async () => {
    setMesure('Mesure en cours… (préparation du monde, puis 8 semaines)');
    await new Promise((r) => setTimeout(r, 30));
    const g = Number.parseInt(graine, 10);
    setMesure(await mesurerAppareil({ monde: sc().creerMonde(Number.isInteger(g) ? g : 1), moteur: sc().creerMoteur() }, 8));
  };
  const nouvellePartie = () => {
    setErreur(null);
    setEtape('preparation');
    setTimeout(() => {
      try {
        const g = Number.parseInt(graine, 10);
        apercu.current = { monde: sc().creerMonde(Number.isInteger(g) ? g : 1), moteur: sc().creerMoteur() };
        setChoix(null); setLivree(null);
        const unique = sc().departs?.length === 1 ? sc().departs![0]!.ecurie : null;
        if (unique) choisirDepart(unique);
        setEmplacement(slots ? (EMPLACEMENTS.find((e) => !slots[e]) ?? null) : EMPLACEMENTS[0]);
        setEtape('manager');
      } catch (x) { setErreur(String(x)); setEtape('titre'); }
    }, 20);
  };
  const charger = async (e: Emplacement) => {
    setErreur(null);
    try {
      const r = await chargerAvecSecours(e);
      if (!r) { setErreur('Emplacement vide.'); return; }
      demarrer({ monde: r.monde, moteur: sc().creerMoteur(), emplacement: e }, r.depuisSecours
        ? `Partie récupérée depuis la sauvegarde de secours : la sauvegarde principale était illisible (${r.erreur ?? 'erreur inconnue'}). Vérifiez la partie, puis sauvegardez-la dans Réglages.`
        : undefined);
    } catch (x) { setErreur(`Sauvegardes illisibles (principale et secours) : ${x instanceof Error ? x.message : String(x)}`); }
  };
  const choisirDepart = (id: string) => {
    setChoix(id);
    const e = table(apercu.current!.monde, TABLES.ecuries)[id] as unknown as Ecurie;
    // Porteur (15/12) : le nom proposé par défaut est « Apex » (APX), quelle que soit l'écurie reprise ; le joueur peut le changer.
    setNomEcurieSaisi(NOM_ECURIE_DEFAUT.nom); setNomCourtSaisi(NOM_ECURIE_DEFAUT.nomCourt); setLivree(livreeAccueil(e));
  };
  // Vérification par le moteur (mêmes règles que la commande) : nom, nom court, livrée.
  const motifEcurie = m && choix ? motifPersonnalisation(Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[], choix, { nom: nomEcurieSaisi, nomCourt: nomCourtSaisi }) : 'Choisissez un départ.';
  const motifVoiture = livree ? motifLivree(livree) : 'Livrée manquante.';
  const peutAvancer: Partial<Record<EtapeAccueil, string | null>> = {
    manager: !prenom.trim() || !nomManager.trim() ? 'Indiquez votre prénom et votre nom.' : age < MANAGER_JOUEUR.ageMin || age > MANAGER_JOUEUR.ageMax ? `Âge : de ${MANAGER_JOUEUR.ageMin} à ${MANAGER_JOUEUR.ageMax} ans.` : null,
    depart: choix ? null : 'Choisissez un départ.',
    ecurie: motifEcurie, voiture: motifVoiture,
    recap: !emplacement ? 'Choisissez un emplacement de sauvegarde.' : null,
  };
  // Porteur (09/12) : un seul départ proposé (departs.csv) = choisi d'office, l'étape « Votre départ » disparaît.
  const departUnique = sc().departs?.length === 1 ? sc().departs![0]!.ecurie : null;
  const etapes = ETAPES_CREATION.filter((x) => x !== 'depart' || !departUnique);
  const i = etapes.indexOf(etape);
  const suivante = () => { setErreur(null); setEtape(etapes[i + 1]!); };
  const precedente = () => { setErreur(null); setEtape(i > 0 ? etapes[i - 1]! : 'titre'); };

  const commencer = async (confirme = false) => {
    const p = apercu.current;
    if (!p || !choix || !livree || !emplacement) return;
    if (!confirme && slots?.[emplacement]) { setEcraser(true); return; }
    // D-300 : pilote lié à l'ancien team principal et profils étudiés par le directeur sportif (departs.csv).
    const dep = sc().departs?.find((x) => x.ecurie === choix);
    const r = commander(p, 'joueur.prendre_ecurie', { ecurie: choix, prenom, nom: nomManager, nationalite, age, portrait, ...(dep?.pilotePart ? { pilotePart: dep.pilotePart } : {}), ...(dep?.listeCourte ? { listeCourte: dep.listeCourte } : {}) });
    if (!r.ok) { setErreur(r.motif); return; }
    const e = ecurieJoueur(p.monde)!;
    const prm: Record<string, unknown> = { ecurie: choix, livree };
    if (nomEcurieSaisi.trim() !== e.nom) prm['nom'] = nomEcurieSaisi;
    if (nomCourtSaisi.trim() !== e.nomCourt) prm['nomCourt'] = nomCourtSaisi;
    const r2 = commander(p, 'ecurie.personnaliser', prm);
    if (!r2.ok) { setErreur(r2.motif); return; }
    p.emplacement = emplacement;
    void demanderStockagePersistant();
    const ok = await sauvegarderPartie(p).then(() => true, () => false);
    demarrer(p, ok ? undefined : 'Attention : la nouvelle partie n’a pas pu être sauvegardée (espace de stockage ?).', true);
  };

  const date = (x: InfosEmplacement) => (x.enregistreLe ? new Date(x.enregistreLe).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '');
  const ligneSlot = (e: Emplacement, k: number, action: (e: Emplacement) => void, libelle: string) => {
    const x = slots?.[e];
    return (
      <div key={e} class={`emplacement ${x ? '' : 'libre'} ${emplacement === e && etape === 'recap' ? 'actif' : ''}`}>
        <span class="pastille-ecurie" style={{ background: x?.couleur ?? 'transparent' }} />
        <div class="emplacement-texte">
          <strong>Emplacement {k + 1}</strong>
          {x ? <span class="muted petit">{x.manager} · {x.ecurie} · {x.date}{x.enregistreLe ? ` · sauvegardée le ${date(x)}` : ''}</span> : <span class="muted petit">Libre</span>}
        </div>
        {(x || etape === 'recap') && <button class="btn petit" onClick={() => action(e)}>{libelle}</button>}
        {x && etape === 'charger' && <button class="btn petit" onClick={() => setASupprimer(e)}>Supprimer</button>}
      </div>
    );
  };

  return (
    <div class="jeu accueil">
      {/* Porteur (30/11) : pas de bandeau en haut de l'accueil ; la version est à côté du grand titre. */}
      <main class="jeu-page">
        {etape === 'titre' && (
          <div class="fond-titre" style={{ backgroundImage: `linear-gradient(90deg, rgba(11,11,12,.8) 0%, rgba(11,11,12,.5) 32%, rgba(11,11,12,0) 58%), url(${import.meta.env.BASE_URL}images/titre.webp)` }}>
          <div class="ecran-titre">
            <h1>APEX Manager <span class="version-titre">v{VERSION}</span></h1>
            <p class="muted">Prenez la tête d’une écurie de Formule 1. Départ en 2027, avec une grille inspirée de 2026. Noms altérés, personnalités fictives.</p>
            <div class="menu-titre">
              {derniere && <button class="btn principal" onClick={() => void charger(derniere)}>Continuer <span class="petit">({slots![derniere]!.ecurie}, {slots![derniere]!.date})</span></button>}
              <button class={`btn ${derniere ? '' : 'principal'}`} onClick={nouvellePartie}>Nouvelle partie</button>
              <button class="btn" disabled={!occupes.length} onClick={() => setEtape('charger')}>Charger une partie</button>
            </div>
            <details class="options-avancees">
              <summary class="muted petit">Options avancées</summary>
              <label class="champ">Graine du monde <input class="num" value={graine} onInput={(x) => setGraine((x.target as HTMLInputElement).value)} /></label>
              <div class="actions">
                {import.meta.env.DEV && <a class="btn petit" href="#diagnostic">Diagnostic</a>}
                <button class="btn petit" disabled={!!mesure && mesure.startsWith('Mesure en cours')} onClick={mesurerIci}>Mesurer les performances de cet appareil</button>
              </div>
              {mesure && <p class="num petit" role="status">{mesure}</p>}
            </details>
            {erreur && <p class="erreur">{erreur}</p>}
          </div>
          </div>
        )}
        {etape === 'charger' && (
          <div class="carte">
            <h2 style={{ marginTop: 0 }}>Charger une partie</h2>
            {EMPLACEMENTS.map((e, k) => ligneSlot(e, k, (x) => void charger(x), 'Charger'))}
            {aSupprimer && (
              <div class="carte attention" role="alertdialog">
                <p><strong>Supprimer l’emplacement {EMPLACEMENTS.indexOf(aSupprimer) + 1} ?</strong> La partie sera perdue (sauvegarde de secours comprise).</p>
                <div class="actions">
                  <button class="btn principal" onClick={() => { const e = aSupprimer; setASupprimer(null); void supprimerEmplacement(e).then(relire); }}>Supprimer</button>
                  <button class="btn" onClick={() => setASupprimer(null)}>Annuler</button>
                </div>
              </div>
            )}
            <div class="actions"><button class="btn" onClick={() => setEtape('titre')}>Retour</button></div>
            {erreur && <p class="erreur">{erreur}</p>}
          </div>
        )}
        {etape === 'preparation' && <div class="carte">Préparation du monde (histoire 2010–2026)…</div>}
        {i >= 0 && m && (() => {
          const [t1, t2, sousTitre] = TITRE_ETAPE[etape]!;
          const [p1, p2] = PANNEAU_ETAPE[etape]!;
          return (
          <div class="creation" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,9,10,.82) 0%, rgba(8,9,10,.45) 40%, rgba(8,9,10,.7) 70%, rgba(8,9,10,.88) 100%), linear-gradient(0deg, rgba(8,9,10,.6), rgba(8,9,10,0) 40%), url(${import.meta.env.BASE_URL}images/creation.webp)` }}>
            <header class="creation-entete">
              <span class="creation-marque">APEX <i>/</i> <small>Manager</small></span>
              <span class="creation-partie">Nouvelle partie <i>///</i></span>
            </header>
            {/* Fil conducteur : les étapes faites et l'étape en cours sont reliées par un trait allumé ; la suite reste en pointillé. */}
            <ol class="fil-etapes">
              {etapes.map((x, k) => (
                <li key={x} class={`${k === i ? 'actif' : k < i ? 'fait' : ''}`} aria-current={k === i ? 'step' : undefined}>
                  {k > 0 && <span class="fil-trait" aria-hidden="true" />}
                  <span class="fil-pastille">{k < i ? ICONE_FAIT : ICONE_ETAPE[x]}<span class="fil-lib">{LIB_ETAPE[x]}</span></span>
                </li>
              ))}
            </ol>
            <div class={`creation-grille ${etape === 'voiture' ? 'large' : ''}`}>
              <div class="creation-gauche">
                <div class="creation-titre">
                  <h1>{t1} <em>{t2}</em></h1>
                  <p>{sousTitre}</p>
                </div>
                {etape !== 'voiture' && (
                  <div class="carte-manager avec-visage">
                    {/* D-297 (porteur, 09/12) : visage du manager à choisir (remet en cause le « sans portrait » du 29/11). */}
                    <img class="visage-manager" src={imageManager(portrait)} alt="" />
                    {etape === 'manager' && (
                      <div class="choix-visage">
                        <button class="rond" aria-label="Visage précédent" onClick={() => changerVisage(-1)}>‹</button>
                        <span>{visage}/{NB_VISAGES_MANAGER}</span>
                        <button class="rond" aria-label="Visage suivant" onClick={() => changerVisage(1)}>›</button>
                      </div>
                    )}
                    <span class="poste-manager">Team principal <i>///</i></span>
                    <strong class="nom-manager">{prenom.trim() || 'Prénom'} {nomManager.trim() || 'Nom'}</strong>
                    <span class="drapeau-manager">{drapeau(nationalite)} {NATIONS.find((x) => x[0] === nationalite)?.[2] ?? nationalite}</span>
                    <span class="muted">Âge : {age}</span>
                    {/* Porteur (09/12) : pas d'écurie sur la carte à l'étape du manager (son nom n'est pas encore choisi). */}
                    {ecurieChoisie && etape !== 'manager' && <span class="ecurie-manager">{livree && <span class="pastille-ecurie" style={{ background: livree.principale }} />}{nomEcurieSaisi.trim() || ecurieChoisie.nom}</span>}
                  </div>
                )}
              </div>
              <section class="panneau-creation">
                <div class="panneau-tete">
                  <span class="panneau-icone">{ICONE_ETAPE[etape]}</span>
                  <div><h2>{p1}</h2><p><i>/</i> {p2}</p></div>
                </div>
                {etape === 'manager' && (
                  <div class="panneau-champs">
                    <div class="ligne-champs">
                      <label class="champ">Prénom <input value={prenom} maxLength={30} placeholder="Prénom…" onInput={(x) => setPrenom((x.target as HTMLInputElement).value)} /></label>
                      <label class="champ">Nom <input value={nomManager} maxLength={30} placeholder="Nom…" onInput={(x) => setNomManager((x.target as HTMLInputElement).value)} /></label>
                    </div>
                    <div class="ligne-champs">
                      <label class="champ">Nationalité <select value={nationalite} onChange={(x) => setNationalite((x.target as HTMLSelectElement).value)}>{NATIONS.map(([c, , n]) => <option key={c} value={c}>{drapeau(c)} {n}</option>)}</select></label>
                      <label class="champ">Âge <input class="num" type="number" min={MANAGER_JOUEUR.ageMin} max={MANAGER_JOUEUR.ageMax} value={age} onInput={(x) => setAge(Math.round(Number((x.target as HTMLInputElement).value) || MANAGER_JOUEUR.age))} />
                        <span class="muted petit">de {MANAGER_JOUEUR.ageMin} à {MANAGER_JOUEUR.ageMax} ans</span></label>
                    </div>
                  </div>
                )}
                {etape === 'depart' && (
                  <div class="liste-cartes">
                    {/* D-185 : le joueur choisit un mode de départ (données : departs.csv) ; l'écurie est imposée par ce mode. */}
                    {(sc().departs ?? ecuriesActives(m).map((e) => ({ mode: e.id, ecurie: e.id, libelle: `Prestige ${e.prestige}/20`, description: '' }))).map((d) => {
                      const e = ecuriesActives(m).find((x) => x.id === d.ecurie);
                      if (!e) return null;
                      const fi = financesDe(m, e.id);
                      return (
                        <button key={d.mode} class={`carte-choix ${choix === e.id ? 'actif' : ''}`} onClick={() => choisirDepart(e.id)}>
                          <strong>{d.libelle} : {e.nom}</strong>
                          {d.description && <span class="muted">{d.description}</span>}
                          <span class="muted">Budget {meur(e.budgetMEUR)}{fi ? ` · trésorerie ${meur(fi.tresorerieMEUR)}` : ''}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
                {etape === 'ecurie' && ecurieChoisie && (
                  <div class="panneau-champs">
                    <div class="ligne-champs">
                      <label class="champ">Nom de l’écurie <input value={nomEcurieSaisi} maxLength={30} onInput={(x) => setNomEcurieSaisi((x.target as HTMLInputElement).value)} /></label>
                      <label class="champ">Nom court <input value={nomCourtSaisi} maxLength={12} onInput={(x) => setNomCourtSaisi((x.target as HTMLInputElement).value)} /></label>
                    </div>
                    <p class="muted petit">Vous reprenez {ecurieChoisie.nom}. Budget {meur(ecurieChoisie.budgetMEUR)}{financesDe(m, ecurieChoisie.id) ? ` · trésorerie ${meur(financesDe(m, ecurieChoisie.id)!.tresorerieMEUR)}` : ''}.</p>
                    {motifEcurie && <p class="erreur petit">{motifEcurie}</p>}
                  </div>
                )}
                {etape === 'voiture' && livree && (
                  <>
                    {/* Porteur (09/12) : par défaut, la voiture de l'accueil ; l'éditeur ne s'ouvre qu'avec « Modifier ». */}
                    {editionLivree
                      ? <EditeurLivree livree={livree} changer={setLivree} vue={vue} changerVue={setVue} />
                      : (
                        <div class="apercu-livree">
                          <div class="studio"><VoitureLivree livree={livree} vue="cote" /></div>
                          <div class="apercu-livree-pied">
                            <span class="muted petit">Numéros {livree.numeros?.[0]} et {livree.numeros?.[1]}</span>
                            <button class="btn" onClick={() => setEditionLivree(true)}>✎ Modifier la livrée</button>
                          </div>
                        </div>
                      )}
                    {motifVoiture && <p class="erreur petit">{motifVoiture}</p>}
                  </>
                )}
                {etape === 'recap' && livree && ecurieChoisie && (
                  <div class="panneau-champs recap-creation">
                    {/* Porteur (09/12) : tout tient sur l'écran du téléphone : voiture et résumé côte à côte, emplacements en tuiles. */}
                    <div class="recap-tete">
                      <VoitureLivree livree={livree} vue="cote" />
                      <div>
                        <h3 class="recap-ecurie">{nomEcurieSaisi}</h3>
                        <p class="muted petit">Manager : <strong>{prenom} {nomManager}</strong><br />Départ : {sc().departs?.find((d) => d.ecurie === choix)?.libelle ?? ecurieChoisie.nom}</p>
                      </div>
                    </div>
                    <div class="tuiles-emplacements" role="radiogroup" aria-label="Emplacement de sauvegarde">
                      {EMPLACEMENTS.map((e, k) => {
                        const x = slots?.[e];
                        return (
                          <button key={e} type="button" role="radio" aria-checked={emplacement === e} class={`tuile-emplacement ${emplacement === e ? 'actif' : ''}`} onClick={() => { setEmplacement(e); setEcraser(false); }}>
                            <strong>Emplacement {k + 1}</strong>
                            <span class="muted petit">{x ? `${x.manager} · ${x.date}` : 'Libre'}</span>
                            {x && <span class="petit occupe">sera remplacée</span>}
                          </button>
                        );
                      })}
                    </div>
                    {ecraser && emplacement && (
                      <div class="carte attention" role="alertdialog">
                        <p><strong>L’emplacement {EMPLACEMENTS.indexOf(emplacement) + 1} contient déjà une partie.</strong> Elle sera remplacée par la nouvelle.</p>
                        <div class="actions">
                          <button class="btn principal" onClick={() => { setEcraser(false); void commencer(true); }}>Remplacer et commencer</button>
                          <button class="btn" onClick={() => setEcraser(false)}>Annuler</button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <div class="actions-creation">
                  <button class="btn" onClick={precedente}>‹ {i === 0 ? 'Retour au menu' : 'Précédent'}</button>
                  {etape !== 'recap'
                    ? <button class="btn principal" disabled={!!peutAvancer[etape]} title={peutAvancer[etape] ?? ''} onClick={suivante}>Suivant ›</button>
                    : <button class="btn principal" disabled={!!peutAvancer.recap} onClick={() => void commencer()}>Commencer la partie ›</button>}
                </div>
                {erreur && <p class="erreur">{erreur}</p>}
              </section>
            </div>
          </div>
          );
        })()}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ Tableau de bord */

const LIB_DECISION: Record<DecisionEnAttente['type'], string> = {
  baquet_libre: 'Pilote', rachat: 'Rachat', proposition_personnel: 'Personnel', contre_offre: 'Négociation', augmentation: 'Augmentation', depart: 'Départ', fin_contrat: 'Contrat',
  poste_vacant: 'Recrutement', offre_marche: 'Marché', vote_reglement: 'Règlement', election: 'Fédération', vote_federation: 'Fédération', conference: 'Presse',
  offre_sponsor: 'Sponsor', operation_sponsor: 'Sponsor', dilemme_technique: 'Technique', a_fabriquer: 'Fabrication', piece_abimee: 'Casse', element_use: 'Mécanique', preparation_moteur: 'Moteur', sans_ingenieur: 'Ingénieur', budget_pieces: 'Budget', budget_mecanique: 'Budget', architecture: 'Architecture',
};

function cibleDecision(d: DecisionEnAttente, nav: Navigation) {
  if (d.type === 'offre_sponsor' || d.type === 'operation_sponsor' || d.type === 'budget_mecanique' || d.type === 'budget_pieces') return () => nav.aller('finances');
  if (d.type === 'dilemme_technique' || d.type === 'a_fabriquer' || d.type === 'piece_abimee' || d.type === 'element_use' || d.type === 'preparation_moteur' || d.type === 'architecture') return () => nav.aller('technique');
  if (d.type === 'rachat' || d.type === 'proposition_personnel' || d.type === 'baquet_libre') return () => nav.aller('marche');
  if (d.type === 'sans_ingenieur') return () => nav.aller('equipe');
  if (d.personne && d.type !== 'offre_marche' && d.type !== 'conference') return () => nav.ouvrirPersonne(d.personne!);
  if (d.type === 'poste_vacant' || d.type === 'offre_marche') return () => nav.aller('marche');
  if (d.type === 'conference') return () => nav.aller('actualites');
  return () => nav.aller('direction');
}

function TableauDeBord({ partie, nav, lancer, occupe, regarder }: { partie: Partie; nav: Navigation; lancer: (m: 'semaine' | 'grand_prix' | 'decision') => void; occupe: boolean; regarder: (gp: string, sansQualif?: boolean) => void }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const decisions = decisionsEnAttente(m);
  const s = saisonCourante(m);
  // Bilan joueur du 29/11 : pas de classement affiché avant la première course de la saison.
  const courue = grandsPrix(m).some((g) => g.saison === m.date.annee && g.termine);
  const rangC = s && courue ? s.constructeurs.findIndex((x) => x.ecurie === e.id) + 1 : 0;
  // Audit final (25/12) : pas de rang des pilotes non plus avant la première course (« — »).
  const lignesPilotes = s ? s.pilotes.map((l, i) => ({ ...l, rang: i + 1 })).filter((l) => l.ecurie === e.id).map((l) => (courue ? l : { ...l, rang: 0 })) : [];
  const fi = financesDe(m, e.id);
  const gp = prochainGP(m);
  const derniers = grandsPrix(m).filter((g) => g.termine).slice(-1)[0];
  // Habillage : un de nos pilotes sur le podium du dernier Grand Prix (pendant les 2 semaines qui suivent).
  const podium = derniers && m.date.annee === derniers.saison && m.date.semaine - derniers.semaine <= 2 ? derniers.resultats.filter((r) => r.ecurie === e.id && r.position && r.position <= 3).sort((a, b) => a.position! - b.position!)[0] : undefined;
  // D-215 : bilan de la saison écoulée affiché en tête de l'accueil pendant les premières semaines de la nouvelle saison.
  const telephone = useTelephone();
  const saisonFinie = (table(m, TABLES.saisons)[`ssn_${m.date.annee}`] as unknown as { termine?: boolean } | undefined)?.termine ? m.date.annee
    : m.date.semaine <= SEMAINES_BILAN ? m.date.annee - 1 : null;
  const blocPodium = (
      podium && (
        <div class="carte pleine vignette-podium" style={{ backgroundImage: `linear-gradient(90deg, rgba(8,10,14,.85), rgba(8,10,14,.2) 60%), url(${imageFond(podium.position === 1 ? 'podium' : 'podium-dos')})` }}>
          <h2>{podium.position === 1 ? '🏆 Victoire !' : `🍾 Podium : ${podium.position}e place`}</h2>
          <p>{nom(personne(m, podium.pilote))} · {nomCircuit(m, derniers!.circuit)}</p>
        </div>
      )
  );
  // 11/12/2026 : chiffres clés en tuiles (style des cartes du marché) et pilotes en cartes.
  const ptsC = s?.constructeurs.find((x) => x.ecurie === e.id)?.points ?? 0;
  const obj = fi?.objectifProprietaire?.annee === m.date.annee ? fi.objectifProprietaire : undefined;
  const nosPilotes = pilotesTitulaires(m).filter((p) => p.ecurie === e.id);
  const blocChiffres = (
    <Tuiles>
      <Tuile titre="Constructeurs" valeur={rangC ? `${rangC}${rangC === 1 ? 're' : 'e'}` : '—'} ton={!rangC || !obj ? 'neutre' : rangC <= obj.place ? 'bon' : 'mauvais'}
        sous={rangC ? `${ptsC} pts` : 'saison pas commencée'} onClick={() => nav.aller('championnat')} />
      <Tuile titre="Objectif" valeur={obj ? (obj.place === 1 ? 'Titre' : `${obj.place}e`) : '—'} ton={obj && rangC ? (rangC <= obj.place ? 'bon' : 'mauvais') : 'neutre'}
        sous={obj ? (rangC ? (rangC <= obj.place ? 'en bonne voie' : 'en retard') : 'du propriétaire') : 'pas encore fixé'} onClick={() => nav.aller('direction')} />
      {fi && <Tuile titre="Trésorerie" valeur={meur(fi.tresorerieMEUR)} ton={fi.tresorerieMEUR < 0 || fi.etatCrise !== 'sain' ? 'mauvais' : 'bon'}
        sous={`${fi.detteMEUR > 0 ? `dette ${meur(fi.detteMEUR)} · ` : ''}dév. ${meur(fi.budget.developpementMEUR)}`} onClick={() => nav.aller('finances')} />}
      <Tuile titre="Image" valeur={`${Math.round(e.image ?? 0) > 0 ? '+' : ''}${Math.round(e.image ?? 0)}`} ton={(e.image ?? 0) >= 8 ? 'bon' : (e.image ?? 0) <= -8 ? 'mauvais' : 'neutre'}
        sous={libelleImage(e.image)} onClick={() => nav.aller('actualites')} />
    </Tuiles>
  );
  const blocChampionnat = (
        <div class="carte">
          <h3>Nos pilotes</h3>
          {nosPilotes.length === 0 ? <p class="muted">Aucun pilote titulaire sous contrat.</p> : (
            <ul class="pilotes-accueil">
              {nosPilotes.map((p) => {
                const l = lignesPilotes.find((x) => x.pilote === p.id);
                const r = derniers?.saison === m.date.annee ? derniers.resultats.find((x) => x.pilote === p.id) : undefined;
                return (
                  <li key={p.id} onClick={() => nav.ouvrirPersonne(p.id)}>
                    <Portrait p={p} taille={36} />
                    <div class="pa-identite">
                      <strong>{nom(p)}</strong>
                      <span class="muted petit">{r ? `Dernier GP : ${r.position ? `${r.position}e` : 'abandon'}` : 'Pas encore couru cette saison'}</span>
                    </div>
                    <div class="pa-rang">
                      <strong class={l && l.rang ? (l.rang <= 3 ? 'note-bon' : l.rang <= 10 ? 'note-moyen' : 'note-mauvais') : 'muted'}>{l && l.rang ? ordM(l.rang) : '—'}</strong>
                      <span class="muted petit">{l ? `${l.points} pts` : 'pilotes'}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {!courue && e.avertissementConseil?.annee === m.date.annee - 1 && <p class="alerte petit">Le conseil vous a averti : objectif {e.avertissementConseil.objectif}e, sinon vous serez remplacé.</p>}
        </div>
  );
  const blocGP = (
        <div class="carte">
          <h3>Prochain Grand Prix</h3>
          {gp && gp.semaine === m.date.semaine && !coursesDecidees.has(gp.id) && (
            <div class="actions">
              {/* D-244 (porteur) : un seul bouton ; simuler ou jouer se choisit sur les pages de préparation (qualifications, puis course). */}
              <button class="btn principal" disabled={occupe} onClick={() => regarder(gp.id)}>🏁 Week-end de course ▸</button>
            </div>
          )}
          {gp ? <div class="gp-tete"><strong>{nomCircuit(m, gp.circuit)}</strong><span class={`gp-compte ${gp.semaine === m.date.semaine ? 'maintenant' : ''}`}>{gp.semaine === m.date.semaine ? 'cette semaine' : `dans ${gp.semaine - m.date.semaine} sem.`}</span></div> : <p class="muted">{grandsPrix(m).length ? 'Aucun d’ici la fin de saison.' : 'Le calendrier de la saison sera publié la semaine prochaine.'}</p>}
          {gp && <p class="muted petit">Manche {gp.manche} · {dateCourse({ annee: gp.saison, semaine: gp.semaine })}</p>}
          {gp && <div class="mini-trace"><TraceStatique circuit={gp.circuit} /></div>}
          {derniers && <p class="muted">Dernier : {nomCircuit(m, derniers.circuit)}, vainqueur {nom(personne(m, derniers.resultats.find((r) => r.position === 1)?.pilote ?? ''))}</p>}
          {derniers?.changementsMeteo?.length ? <p class="muted petit">Météo : départ {derniers.pluie ? 'sous la pluie' : 'au sec'}, puis {derniers.changementsMeteo.map((t, i) => `${(derniers.pluie ? i % 2 === 0 : i % 2 === 1) ? 'piste qui sèche' : 'pluie'} au tour ${t}`).join(', ')}.</p> : null}
          {derniers?.neutralisations?.length ? <p class="muted petit">Neutralisations : {derniers.neutralisations.map((n) => `${({ sc: 'voiture de sécurité', vsc: 'VSC', rouge: 'drapeau rouge' })[n.type]} au tour ${n.tour} (${n.cause === 'debris' ? 'débris' : `${n.cause === 'incident' ? 'accident' : 'panne'} de ${nom(personne(m, n.pilote ?? ''))}`})`).join(' ; ')}</p> : null}
          {/* Phase 13a : la course de vos pilotes (place, stratégie, arrêts). */}
          {derniers && derniers.resultats.filter((r) => r.ecurie === e.id).map((r) => (
            <p key={r.pilote} class="muted petit">{nom(personne(m, r.pilote))} : {r.position ? `${r.position}e` : r.abandon === 'disqualification' ? 'disqualifié (un seul type de pneus secs)' : `abandon (${r.abandon === 'mecanique' ? 'panne' : r.abandon === 'carburant' ? 'panne sèche' : 'incident'})`}
              {r.explication?.erreurs ? ` · ${r.explication.erreurs} petite${r.explication.erreurs > 1 ? 's' : ''} erreur${r.explication.erreurs > 1 ? 's' : ''}` : ''}
              {r.explication?.grille ? ` · parti ${r.explication.grille}e${r.explication.depassements ? `, ${r.explication.depassements} dépassement${r.explication.depassements > 1 ? 's' : ''}` : ''}` : ''}
              {r.explication?.strategie ? ` · ${r.explication.strategie.split('-').map((x) => ({ T: 'tendre', M: 'moyen', D: 'dur', P: 'pluie' })[x] ?? x).join(' → ')} (${r.explication.strategie.split('-').length - 1} arrêt${r.explication.strategie.split('-').length > 2 ? 's' : ''})` : ''}</p>
          ))}
          <button class="btn" disabled={occupe || !gp} onClick={() => lancer('grand_prix')}>Jusqu’au Grand Prix ▸</button>
        </div>
  );
  const blocDecisions = (
      <div class="carte">
        <h3>Décisions en attente {decisions.length > 0 && <span class="badge">{decisions.length}</span>}</h3>
        {decisions.length === 0 ? <p class="muted">Rien ne vous attend. Les domaines délégués sont gérés par votre équipe.</p> : (
          <ul class="liste-decisions">
            {decisions.map((d, i) => (
              <li key={i} class={d.bloquante ? 'bloquante' : d.urgente ? 'urgente' : ''} onClick={cibleDecision(d, nav)}>
                <span class="etiquette">{d.bloquante ? '❗ ' : ''}{LIB_DECISION[d.type] ?? d.type}</span>
                <div>
                  <strong>{d.titre}</strong>
                  <div class="muted">{d.detail}</div>
                  <div class="muted petit">{d.echeance ? `Avant le ${dateJeu(d.echeance)}. ` : ''}{d.consequence}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
  );
  const blocNouvelles = (
      <div class="carte">
        <h3>Dernières nouvelles de l’écurie</h3>
        <ListeFaits faits={faitsVisibles(m, 'ecurie', 6)} />
        <button class="btn" onClick={() => nav.aller('actualites')}>Actualités</button>
      </div>
  );
  // D-232 : sur téléphone, l'accueil tient dans la hauteur de l'écran : décisions et messages à gauche (la liste défile), prochain
  // Grand Prix, championnat et finances à droite.
  if (telephone) return (
    <div class="tel-deux-colonnes tel-accueil">
      <div class="tel-liste">
        {blocPodium}
        <CarteOffresManager partie={partie} rafraichir={nav.rafraichir} />
        {saisonFinie !== null && <CarteBilan m={m} annee={saisonFinie} ecurie={e} />}
        {blocDecisions}
        <CarteDebrief m={m} ecurie={e.id} />
        <CarteMiSaison m={m} ecurie={e.id} />
        <BoiteMarche m={m} idEcurie={e.id} semaines={8} max={6} />
        {blocNouvelles}
      </div>
      <div class="tel-detail">
        {blocChiffres}
        {blocGP}
        <CarteDuel m={m} ecurie={e.id} />
        <CarteAttentes m={m} ecurie={e.id} />
        {blocChampionnat}
      </div>
    </div>
  );
  return (
    <>
      {blocPodium}
      <CarteOffresManager partie={partie} rafraichir={nav.rafraichir} />
      {saisonFinie !== null && <CarteBilan m={m} annee={saisonFinie} ecurie={e} />}
      {blocChiffres}
      <CarteDebrief m={m} ecurie={e.id} />
      <div class="grille">
        {blocGP}
        <CarteDuel m={m} ecurie={e.id} />
        {blocChampionnat}
      </div>
      {blocDecisions}
      <CarteAttentes m={m} ecurie={e.id} />
      <CarteMiSaison m={m} ecurie={e.id} />
      <BoiteMarche m={m} idEcurie={e.id} semaines={8} max={6} />
      {blocNouvelles}
    </>
  );
}

/** D-216 (A) : boîte de réception du marché (faits récents de l'écurie : offres, approches, rachats, contrats signés qui tombent). */
export function BoiteMarche({ m, idEcurie, semaines, max }: { m: Monde; idEcurie: string; semaines: number; max: number }) {
  const depuis = m.date.annee * 52 + m.date.semaine - semaines;
  const msgs = messagesMarche(m, idEcurie).filter((x) => x.date.annee * 52 + x.date.semaine > depuis).reverse().slice(0, max);
  if (!msgs.length) return null;
  return (
    <div class="carte">
      <h3>📨 Boîte de réception du marché</h3>
      <ListeFaits faits={msgs} />
    </div>
  );
}

/** Barre du haut : trésorerie et classement constructeurs (après la première course). */
function Indicateurs({ partie }: { partie: Partie }) {
  const m = partie.monde, e = ecurieJoueur(m)!, fi = financesDe(m, e.id), s = saisonCourante(m);
  const courue = grandsPrix(m).some((g) => g.saison === m.date.annee && g.termine);
  const rang = s && courue ? s.constructeurs.findIndex((x) => x.ecurie === e.id) + 1 : 0;
  return (
    <div class="indicateurs">
      {fi && <span class="indicateur" title="Trésorerie"><span class="ico">€</span><strong class={fi.tresorerieMEUR >= 0 ? 'ok' : 'ko'}>{meur(fi.tresorerieMEUR)}</strong></span>}
      {rang > 0 && <span class="indicateur secondaire" title="Classement constructeurs"><span class="ico">🏁</span><strong>{rang}{rang === 1 ? 'er' : 'e'}</strong></span>}
    </div>
  );
}

export function ListeFaits({ faits }: { faits: { id: string; date: { annee: number; semaine: number }; texte?: string; importance: number }[] }) {
  if (!faits.length) return <p class="muted">Aucun fait pour l’instant.</p>;
  return (
    <ul class="liste-faits">
      {faits.map((f) => <li key={f.id} class={f.importance >= 4 ? 'fort' : ''}><span class="muted petit">{dateJeu(f.date)}</span> {f.texte}</li>)}
    </ul>
  );
}

function FinDePartie({ partie, recommencer }: { partie: Partie; recommencer: () => void }) {
  const m = partie.monde;
  const j = m.joueur!;
  const fin = j.evenementFin ? m.evenements[j.evenementFin] : undefined;
  const causes = fin?.causes.map((c) => m.evenements[c]).filter(Boolean) ?? [];
  return (
    <div class="jeu">
      <FondEcran nom="conseil" />
      <header class="jeu-entete"><span class="marque" /><div class="jeu-titre"><strong>Fin de carrière</strong><span class="muted">{dateJeu(m.date)}</span></div></header>
      <main class="jeu-page">
        <div class="carte">
          <h2 style={{ marginTop: 0 }}>{fin?.texte ?? 'Vous avez quitté la tête de l’écurie.'}</h2>
          {causes.map((c) => <p key={c!.id} class="muted">Pourquoi : {c!.texte ?? c!.type}</p>)}
          <button class="btn principal" onClick={recommencer}>Nouvelle partie</button>
        </div>
        <BilanCarriere partie={partie} />
      </main>
    </div>
  );
}

/** Sauvegarde automatique au moins toutes les N semaines de jeu (interface ; le moteur n'en sait rien). */
const AUTOSAUVEGARDE_SEMAINES = 4;
/** Porteur (02/12) : durée minimale d'affichage de chaque semaine simulée (ms) : la date défile, on voit le jeu avancer. Interface seule. */
const PAUSE_SEMAINE_MS = 120;
/** Durée minimale d'une avance, même d'une seule semaine (ms) : le sablier reste visible. */
const DUREE_MIN_AVANCE_MS = 450;
/** Rang d'une semaine de jeu (52 par an), pour compter les semaines écoulées depuis la dernière sauvegarde. */
const rangDate = (d: { annee: number; semaine: number }) => d.annee * 52 + d.semaine;
