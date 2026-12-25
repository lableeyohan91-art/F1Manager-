/** Phase 10 — écrans Équipe, fiche d'une personne, Marché. Toutes les actions passent par les commandes du moteur. */
import { CarteStands } from './Gestion';
import { useTelephone } from '../affichage';
import { useEffect, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import { racineJeu } from '../affichage';
import { CONNAISSANCE_AFFICHEE } from '../../engine/balance/carriere';
import { TRAITS } from '../../engine/balance/personnages';
import {
  baquetAuJoueur, mentorDe, palierMentorat, numeroEvenement, resultatsReferencePrimes, connaissanceAffichee, noteVue, placesLibres, ingenieurDe, ingenieursPiste, palierSynergie, synergie, avisProlongation, enReperage, recruteur, clauseExigee, contratSigne, motifRefusStar, rangStar, disponibilite, domainePoste, iaDecide, indemniteExigee, indemniteRupture, contratEmploi, motifTitulaireFige, enFenetre, messagesMarche, niveauMetier, POSTES_MARCHE, potentielEstime, table, TABLE_NEGOCIATIONS, TABLES, valeurMarche, valeurTitulaire,
  type Contrat, type Monde, type NegociationEnCours, type OffreMarche, type Personne, type Poste,
} from '../../engine';
import { LIBELLES_POSTES } from '../diagnostic/outils';
import { commander, ecurieJoueur, meur, nom, nomEcurie, personne, verifier, type Partie } from './partie';

/** Bilan joueur du 29/11 : situation contractuelle à jour (avant : « libre » pour un pilote déjà signé ailleurs ou lié à une écurie). */
function situation(m: Partie['monde'], x: Personne): string {
  const signe = contratSigne(m, x.id);
  if (signe) return `a signé avec ${nomEcurie(m, signe.organisation)} pour ${signe.debut}`;
  const c = contratEmploi(m, x.id);
  if (x.statut === 'retraite') return 'retraité';
  if (!c) return 'libre';
  const e = ecurieJoueur(m);
  const lie = x.statut === 'actif' ? nomEcurie(m, x.ecurie) : `sous contrat avec ${nomEcurie(m, c.organisation)}`;
  // D-216 : plus de clause de rachat ; c'est l'indemnité que son écurie demanderait (elle peut refuser de le libérer).
  const indemnite = e && c.organisation !== e.id ? ` · indemnité demandée ≈ ${indemniteExigee(m, c, e, m.date.annee + 1)} M€` : '';
  return `${lie} jusqu’en ${c.fin}${indemnite}`;
}
import type { Navigation } from './Jeu';
import { Image } from './Medias';
import { LigneCasse } from './NoteCasse';
import { Portrait } from './Portrait';
import { Tuile, Tuiles } from './Tuiles';
import { baquetOuvert, CarteProfilsEtudies, FenetreRapport, profilsEtudies } from './RapportsPilotes';
import { FENETRE, NEGOCIATION_DIRECTE } from '../../engine/balance/marche';
import { PRIMES_PILOTES } from '../../engine/balance/contrats';
import { dateJeu } from './dates';
import { LIB_COMPETENCES, libellePoste } from './libelles';

const poste = libellePoste;
const age = (p: Partie, x: Personne) => p.monde.date.annee - x.anneeNaissance;

function Jauge({ libelle, v, max = 20 }: { libelle: string; v: number; max?: number }) {
  const pct = Math.max(0, Math.min(100, (v / max) * 100));
  const couleur = max === 20 ? (v >= 16 ? 'var(--purple)' : v >= 13 ? 'var(--green)' : v >= 9 ? 'var(--text)' : 'var(--yellow)') : pct >= 60 ? 'var(--green)' : pct >= 35 ? 'var(--yellow)' : '#ff8a80';
  return (
    <div class="jauge-fiche">
      <span>{libelle}</span>
      <span class="piste"><span style={{ width: `${pct}%`, background: couleur }} /></span>
      <span class="num">{Math.round(v)}</span>
    </div>
  );
}

/** Retour d'une action : motif de refus, ou ce qui s'est passé (dernier fait concernant la personne). */
function useRetour(): [string | null, (r: { ok: boolean; motif?: string }, succes?: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  return [msg, (r, succes) => setMsg(r.ok ? succes ?? 'C’est fait.' : `Impossible : ${(r as { motif: string }).motif}`)];
}

/* ------------------------------------------------------------------ Équipe */

/** 12/12/2026 : ce qui attend une décision sur un contrat (affiché en clair sur la carte de la personne). */
function alerteContrat(m: Partie['monde'], c: Contrat | undefined): string | null {
  if (!c) return null;
  if (c.demandeAugmentation !== undefined) return 'demande une augmentation';
  if (c.demandeDepart && !c.demandeDepart.refusee) return 'demande à partir';
  if (c.fin === m.date.annee) return `contrat qui se termine en ${c.fin}`;
  return null;
}

/** 12/12/2026 : une personne de l'effectif en carte (style des cartes du marché) : portrait, poste, contrat, niveau coloré, alerte. */
function CarteMembre({ partie, x, choisi, ouvrir }: { partie: Partie; x: Personne; choisi?: boolean; ouvrir: () => void }) {
  const m = partie.monde;
  const c = contratEmploi(m, x.id);
  const alerte = alerteContrat(m, c);
  const n = Math.round(niveauMetier(x));
  return (
    <li class={`membre ${choisi ? 'choisi' : ''} ${alerte ? 'avec-alerte' : ''}`} onClick={ouvrir}>
      <Portrait p={x} taille={36} />
      <div class="membre-identite">
        <strong>{nom(x)}{x.joueur && <span class="badge">vous</span>}</strong>
        <span class="muted petit">{poste(x.poste)} · {age(partie, x)} ans{c ? ` · ${meur(c.salaireMEUR)}/an` : ''}</span>
        {alerte && <span class="membre-alerte petit">● {alerte}</span>}
      </div>
      <div class="membre-droite">
        {!x.joueur && <span class={`cm-note ${classeNote(n)}`}>{n}</span>}
        {c && <span class="muted petit">→ {c.fin}</span>}
      </div>
    </li>
  );
}

/** Fins de contrat de la saison que le joueur doit décider (ni déléguées, ni déjà en négociation, ni retraite annoncée). */
function finsADecider(m: Partie['monde'], e: NonNullable<ReturnType<typeof ecurieJoueur>>): Contrat[] {
  const negos = table(m, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>;
  return (Object.values(table(m, TABLES.contrats)) as unknown as Contrat[])
    .filter((c) => c.organisation === e.id && c.type === 'emploi' && c.statut === 'actif' && c.fin === m.date.annee && !c.nonProlonge && !negos[c.id] && !personne(m, c.personne)?.joueur && personne(m, c.personne)?.retraiteAnnoncee === undefined && !iaDecide(e, domainePoste(c.poste)))
    .sort((a, b) => (a.poste < b.poste ? -1 : 1));
}

/** 12/12/2026 : chiffres clés de l'effectif (masse salariale, contrats à renouveler, demandes en attente, niveaux moyens). */
function ChiffresEquipe({ partie, gens }: { partie: Partie; gens: Personne[] }) {
  const m = partie.monde;
  const contrats = gens.map((x) => contratEmploi(m, x.id)).filter((c): c is Contrat => !!c);
  const masse = contrats.reduce((t, c) => t + c.salaireMEUR, 0);
  // Porteur (12/12) : la tuile compte les mêmes contrats que la carte « Fins de contrat » (ceux à décider), pas les contrats délégués.
  const fins = finsADecider(m, ecurieJoueur(m)!).length;
  const demandes = contrats.filter((c) => c.demandeAugmentation !== undefined || (c.demandeDepart && !c.demandeDepart.refusee)).length;
  const moyenne = (xs: Personne[]) => (xs.length ? xs.reduce((t, x) => t + niveauMetier(x), 0) / xs.length : 0);
  const pil = gens.filter((x) => x.poste === 'pilote_titulaire');
  const staff = gens.filter((x) => !x.poste.startsWith('pilote') && !x.joueur);
  const ton = (v: number) => (v >= 16 ? 'bon' : v >= 12 ? 'moyen' : 'mauvais');
  return (
    <Tuiles>
      <Tuile titre="Masse salariale" valeur={meur(masse)} sous={`${contrats.length} contrats, par an`} />
      <Tuile titre="Contrats à renouveler" valeur={fins} ton={fins ? 'moyen' : 'bon'} sous={fins ? `à décider avant fin ${m.date.annee}` : `rien à décider en ${m.date.annee}`} />
      <Tuile titre="Demandes en attente" valeur={demandes} ton={demandes ? 'mauvais' : 'bon'} sous={demandes ? 'augmentation ou départ' : 'rien à traiter'} />
      <Tuile titre="Niveau moyen" valeur={pil.length ? Math.round(moyenne(pil)) : '—'} ton={pil.length ? ton(moyenne(pil)) : 'neutre'} sous={`pilotes titulaires · staff ${staff.length ? Math.round(moyenne(staff)) : '—'}`} />
    </Tuiles>
  );
}

export function EcranEquipe({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const gens = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((x) => x.statut === 'actif' && x.ecurie === e.id);
  const ordre = Object.keys(LIBELLES_POSTES);
  gens.sort((a, b) => ordre.indexOf(a.poste) - ordre.indexOf(b.poste) || (a.nom < b.nom ? -1 : 1));
  const telephone = useTelephone();
  const [choisi, setChoisi] = useState<string | null>(null);
  const [tuile, setTuile] = useState<'pilotes' | 'staff'>('pilotes');
  const [comparer, setComparer] = useState<string | null>(null);
  const estPil = (x: Personne) => x.poste.startsWith('pilote');
  // D-249 (porteur, 01/12 : « une tuile pilotes, une tuile staff ; en cliquant, la fiche de présentation ; en cliquant sur l'individu, sa fiche
  // en grand ; un moyen de séparer l'écran pour comparer à un autre »). Sur téléphone : choix pilotes/staff, liste, carte de présentation à droite.
  // 12/12/2026 : les deux grandes tuiles deviennent deux onglets compacts (plus de place pour la liste), les personnes sont en cartes.
  if (telephone) {
    const groupe = gens.filter((x) => (tuile === 'pilotes') === estPil(x));
    const comparable = choisi && comparer ? personne(m, comparer) : undefined;
    return (
      <div class="tel-deux-colonnes tel-equipe">
        <div class="tel-liste" data-visite="effectif">
          <div class="onglets-equipe">
            {([['pilotes', 'Pilotes', '🏎'], ['staff', 'Staff', '👥']] as const).map(([k, l, ic]) => (
              <button key={k} class={`btn ${tuile === k ? 'actif' : ''}`} onClick={() => { setTuile(k); setChoisi(null); setComparer(null); }}>
                {ic} {l} <span class="muted">({gens.filter((x) => (k === 'pilotes') === estPil(x)).length})</span>
              </button>
            ))}
          </div>
          <ul class="liste-membres">
            {groupe.map((x) => <CarteMembre key={x.id} partie={partie} x={x} choisi={choisi === x.id} ouvrir={() => { setChoisi(x.id); setComparer(null); }} />)}
          </ul>
        </div>
        <div class="tel-detail">
          {choisi ? (
            comparable ? <Comparaison partie={partie} a={choisi} b={comparable.id} fermer={() => setComparer(null)} nav={nav} />
              : <CartePresentation partie={partie} id={choisi} nav={nav} comparer={setComparer} />
          ) : (
            <>
              <ChiffresEquipe partie={partie} gens={gens} />
              <CarteProlongations partie={partie} nav={nav} />
              {tuile === 'pilotes' && <CarteBinomes partie={partie} nav={nav} />}
              {tuile === 'staff' && <CarteStands partie={partie} nav={nav} />}
              <p class="muted petit">Touchez une personne pour voir sa carte ; touchez la carte pour ouvrir sa fiche complète.</p>
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <>
    <ChiffresEquipe partie={partie} gens={gens} />
    <CarteProlongations partie={partie} nav={nav} />
    <div class="carte" data-visite="effectif">
      <h3>Pilotes de {e.nom}</h3>
      <ul class="liste-membres grille-membres">
        {gens.filter(estPil).map((x) => <CarteMembre key={x.id} partie={partie} x={x} ouvrir={() => nav.ouvrirPersonne(x.id)} />)}
      </ul>
      <h3 style={{ marginTop: '14px' }}>Staff</h3>
      <ul class="liste-membres grille-membres">
        {gens.filter((x) => !estPil(x)).map((x) => <CarteMembre key={x.id} partie={partie} x={x} ouvrir={() => nav.ouvrirPersonne(x.id)} />)}
      </ul>
    </div>
    <CarteBinomes partie={partie} nav={nav} />
    <CarteStands partie={partie} nav={nav} />
    </>
  );
}

/* ------------------------------------------------------------------ Binômes (D-302) */

/** D-302 : chaque pilote titulaire et son ingénieur de piste (notes, synergie en barre et en palier) ; le joueur affecte lui-même. */
export function CarteBinomes({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, retour] = useRetour();
  const pilotes = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((x) => x.statut === 'actif' && x.ecurie === e.id && x.poste === 'pilote_titulaire').sort((a, b) => (a.id < b.id ? -1 : 1));
  const ings = ingenieursPiste(m, e.id);
  const note = (x: Personne, k: string) => Math.round(x.competences[k] ?? 10);
  return (
    <div class="carte">
      <h3>Binômes pilote – ingénieur de piste</h3>
      {msg && <p class="retour" role="status">{msg}</p>}
      {pilotes.map((p) => {
        const ing = ingenieurDe(m, p.id);
        const s = ing ? synergie(m, p.id, ing.id) : 0;
        return (
          <div key={p.id} class="binome">
            <div class="binome-tete">
              <strong onClick={() => nav.ouvrirPersonne(p.id)} style={{ cursor: 'pointer' }}>{nom(p)}</strong>
              <label class="champ">ingénieur <select value={ing?.id ?? ''} onChange={(v) => {
                const id = (v.target as HTMLSelectElement).value;
                if (id) retour(commander(partie, 'equipe.binome', { ecurie: e.id, pilote: p.id, ingenieur: id }), `${nom(personne(m, id)!)} suit désormais ${nom(p)}.`);
              }}>
                {!ing && <option value="">— aucun —</option>}
                {ings.map((x) => <option key={x.id} value={x.id}>{nom(x)} · rég. {note(x, 'reglages')} · ana. {note(x, 'analyse')}{synergie(m, p.id, x.id) > 0 ? ` · syn. ${Math.round(synergie(m, p.id, x.id))}` : ''}</option>)}
              </select></label>
            </div>
            {ing ? (
              <>
                <Jauge libelle={`Synergie : ${palierSynergie(s)}`} v={s} max={100} />
                <p class="muted petit">{nom(ing)} : réglages {note(ing, 'reglages')}, analyse {note(ing, 'analyse')}, communication {note(ing, 'communication')}, sang-froid {Math.round(ing.traits['sangFroid'] ?? 10)}.</p>
              </>
            ) : <p class="alerte-texte">Pas d’ingénieur : voiture moins bien réglée aux essais libres, usure des pneus moins bien estimée.</p>}
          </div>
        );
      })}
      {ings.length < 2 && <p class="muted petit">Il vous manque {2 - ings.length > 1 ? 'deux ingénieurs' : 'un ingénieur'} de piste : recrutez-en sur le Marché (personnel).</p>}
      <p class="muted petit">Réglages : un meilleur réglage trouvé aux essais libres. Analyse : une meilleure estimation de l’usure des pneus. La synergie monte à chaque Grand Prix couru ensemble, plus vite si les deux communiquent bien ; elle s’érode quand le binôme est séparé.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ Fiche */

/**
 * D-325 (porteur, 11/12, captures de FM à l'appui) : fiche d'une personne. En-tête (identité, situation, valeur) avec, à droite, les
 * raccourcis « Rapport » (profils étudiés par le directeur sportif), « Observer » (mission de repérage) et « Faire une offre » ; dessous,
 * les notes détaillées telles que l'écurie les connaît (« ? », fourchette ou valeur exacte, `noteVue`), le niveau général (public, solution
 * A) et la personnalité (au-delà d'une connaissance suffisante).
 */
export function FichePersonne({ partie, id, nav, retour, offreOuverte = false }: { partie: Partie; id: string; nav: Navigation; retour: () => void; offreOuverte?: boolean }) {
  const m = partie.monde;
  const x = personne(m, id);
  const e = ecurieJoueur(m)!;
  const [msg, noter] = useRetour();
  const [offre, setOffre] = useState(offreOuverte);
  const [rapportVu, setRapportVu] = useState(false);
  useEffect(() => { setOffre(offreOuverte); setRapportVu(false); }, [id, offreOuverte]);
  if (!x) return <div class="carte"><p>Personne introuvable.</p><button class="btn" onClick={retour}>← Retour</button></div>;
  const chezMoi = x.statut === 'actif' && x.ecurie === e.id;
  const c = contratEmploi(m, x.id);
  const est = potentielEstime(m, e.id, x);
  const k = connaissanceAffichee(m, e.id, x);
  const agir = (type: string, prm: Record<string, unknown>, succes?: string | (() => string)) => {
    const r = commander(partie, type, { personne: x.id, ...prm });
    noter(r, typeof succes === 'function' ? succes() : succes);
    nav.rafraichir();
  };
  const cible = !chezMoi && x.statut !== 'retraite' && !x.joueur;
  const avecRapport = profilsEtudies(partie).some((p) => p.id === x.id); // porteur (11/12) : tout profil étudié garde son rapport
  const observer = { ecurie: e.id, personne: x.id };
  const motifObs = cible ? verifier(partie, 'recrutement.mission', observer) : { ok: false as const, motif: '' };
  const valeur = x.poste.startsWith('pilote') ? Math.max(valeurMarche(m, x), valeurTitulaire(m, x)) : valeurMarche(m, x);
  const couleur = (table(m, TABLES.ecuries)[x.ecurie] as unknown as { livree?: { principale: string } } | undefined)?.livree?.principale;
  const K = CONNAISSANCE_AFFICHEE;
  return (
    <>
      <button class="btn" onClick={retour}>← Retour</button>
      {msg && <div class="carte retour" role="status">{msg}</div>}
      <div class="carte fiche-tete" data-visite="fiche">
        <Portrait p={x} taille={64} couleur={couleur} />
        <div class="fiche-identite">
          <h2>{nom(x)}</h2>
          <span class="muted petit">{poste(x.poste)} · {age(partie, x)} ans · {x.nationalite}</span>
        </div>
        <div class="fiche-case"><span class="muted petit">Situation</span><span>{situation(m, x)}</span>{c && <span class="petit">{c.salaireMEUR} M€ / an{c.clauses.statutN1 ? ' · pilote n°1' : c.clauses.statutN2 ? ' · pilote n°2' : ''}{c.nonProlonge ? ' · ne sera pas prolongé' : ''}</span>}</div>
        {!chezMoi && !x.joueur && <div class="fiche-case"><span class="muted petit">Valeur sur le marché</span><span>≈ {meur(valeur)} / an</span></div>}
        {cible && (
          <div class="fiche-raccourcis">
            {avecRapport && <button class="btn" onClick={() => setRapportVu(true)}>📋 Rapport</button>}
            {enReperage(m, e.id, x.id)
              ? <span class="petit muted">🔍 Observation en cours ({Math.round(100 * k)} %)</span>
              : <button class="btn" disabled={!motifObs.ok} title={motifObs.ok ? 'Votre recruteur l’observe pendant 26 semaines : ses notes seront mieux connues.' : (motifObs as { motif: string }).motif} onClick={() => agir('recrutement.mission', observer, 'Observation lancée : votre recruteur le suit pendant 26 semaines.')}>🔍 Observer</button>}
            <button class="btn principal" onClick={() => setOffre(true)}>Faire une offre ›</button>
          </div>
        )}
      </div>
      {ROLE_POSTE[x.poste] && <p class="role-poste">{ROLE_POSTE[x.poste]}</p>}
      {!x.joueur && (
        <div class="fiche-corps">
          <div class="carte">
            <h3>Notes{k < 1 ? <span class="muted petit"> · connaissance {Math.round(100 * k)} %</span> : null}</h3>
            <table class="fiche-notes"><tbody>
              {Object.entries(x.competences).map(([cle, v]) => {
                const n = chezMoi ? { min: Math.round(v), max: Math.round(v) } : noteVue(m, e.id, x, cle, v);
                const milieu = n ? (n.min + n.max) / 2 : 0;
                return <tr key={cle}><td>{LIB_COMPETENCES[cle] ?? cle}</td><td class={`num ${n ? classeNote(milieu) : 'muted'}`}>{n ? (n.min === n.max ? n.min : `${n.min}-${n.max}`) : '?'}</td></tr>;
              })}
            </tbody></table>
            {k < K.seuilInconnu && <p class="muted petit">Observation nécessaire : faites-le observer pour connaître ses notes.</p>}
          </div>
          <div class="carte">
            <h3>Profil</h3>
            <p>Niveau général <strong class={classeNote(niveauMetier(x))}>{Math.round(niveauMetier(x))}</strong>/20 <span class="muted petit">(connu de tout le paddock)</span></p>
            <p>Potentiel estimé <strong>{Math.round(est.centre)}</strong> ± {Math.round(est.demiLargeur)}</p>
            <LigneCasse partie={partie} x={x} chezMoi={chezMoi} />
            {x.poste === 'ingenieur_piste' && <BinomesPasses m={m} x={x} />}
            <Mentorat m={m} x={x} />
            <h4>Personnalité</h4>
            {chezMoi || k >= K.seuilPersonnalite ? <Personnalite x={x} /> : <p class="muted petit">Observation nécessaire.</p>}
            <p class="muted petit">Image publique : <Image v={x.image} /></p>
            {cible && <InfosReperage partie={partie} x={x} />}
          </div>
          {chezMoi && (
            <div class="carte">
              <h3>État</h3>
              <Jauge libelle="Moral" v={x.etat.moral} max={100} />
              <Jauge libelle="Motivation" v={x.etat.motivation} max={100} />
              <Jauge libelle="Confiance" v={x.etat.confiance} max={100} />
              <Jauge libelle="Stress" v={100 - x.etat.stress} max={100} />
              <p class="muted petit">Stress affiché à l’envers : une barre pleine = détendu.</p>
            </div>
          )}
        </div>
      )}
      {chezMoi && !x.joueur && c && <ActionsEmploye partie={partie} x={x} agir={agir} />}
      {rapportVu && <FenetreRapport partie={partie} ids={[x.id]} fermer={() => setRapportVu(false)} ouvrir={() => { setRapportVu(false); setOffre(true); }} />}
      {offre && cible && <FenetreOffre partie={partie} x={x} fermer={() => { setOffre(false); nav.rafraichir(); }} />}
    </>
  );
}

/** Porteur (11/12) : nombre de notes détaillées montrées sur une carte de la base de données (les premières de la fiche). */
const NOTES_CARTE = 4;

/** Carte compacte d'une personne dans la base de données du marché (porteur, 11/12). */
function CarteMarche({ partie, x, n, pilotes, ouvrir }: { partie: Partie; x: Personne; n: number; pilotes: boolean; ouvrir: () => void }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const est = potentielEstime(m, e.id, x);
  const c = contratEmploi(m, x.id);
  const signe = contratSigne(m, x.id);
  const star = pilotes ? rangStar(m, x) : 0;
  const refus = star > 0 ? motifRefusStar(m, x, e.id) : null;
  const notes = Object.entries(x.competences).slice(0, NOTES_CARTE);
  return (
    <li class="carte-marche" onClick={ouvrir}>
      <div class="cm-tete">
        <Portrait p={x} taille={40} />
        <div class="cm-identite">
          <strong>{nom(x)}</strong>
          <span class="muted petit">{age(partie, x)} ans · {x.nationalite}{pilotes ? ` · ${poste(x.poste)}` : ''}</span>
        </div>
        <div class="cm-niveau">
          <span class={`cm-note ${classeNote(Math.round(n))}`}>{Math.round(n)}</span>
          <span class="muted petit">pot. {Math.round(est.centre)}±{Math.round(est.demiLargeur)}</span>
        </div>
      </div>
      <div class="cm-situation petit">
        {signe ? <span class="cm-badge signe">signé : {nomEcurie(m, signe.organisation)} ({signe.debut})</span>
          : c ? <span class="cm-badge">{nomEcurie(m, c.organisation)} → {c.fin}</span>
          : <span class="cm-badge libre">Libre</span>}
        <span class="muted">≈ {meur(valeurMarche(m, x))} / an</span>
        {c && !signe && e && c.organisation !== e.id && <span class="muted">indemnité ≈ {meur(indemniteExigee(m, c, e, m.date.annee + 1))}</span>}
      </div>
      <div class="cm-notes">
        {notes.map(([cle, v]) => {
          const vue = noteVue(m, e.id, x, cle, v);
          return <span key={cle} class="cm-chip"><span class="muted">{LIB_COMPETENCES[cle] ?? cle}</span> <strong class={vue ? classeNote((vue.min + vue.max) / 2) : 'muted'}>{vue ? (vue.min === vue.max ? vue.min : `${vue.min}-${vue.max}`) : '?'}</strong></span>;
        })}
      </div>
      {star > 0 && <div class={`cm-star petit ${refus ? 'alerte' : ''}`}>★ Star n°{star}{refus ? ' · ne négocie pas avec vous' : ''}</div>}
    </li>
  );
}

const classeNote = (n: number) => (n >= 16 ? 'note-bon' : n >= 12 ? 'note-moyen' : 'note-mauvais');
const tonNote = (n: number): 'bon' | 'moyen' | 'mauvais' => (Math.round(n) >= 16 ? 'bon' : Math.round(n) >= 12 ? 'moyen' : 'mauvais');

/** D-325 : traits marqués (forts ou faibles) en mots ; les traits moyens ne sont pas listés. */
const SEUILS_TRAITS = { fort: 14, faible: 7 };
function Personnalite({ x }: { x: Personne }) {
  const marques = Object.entries(TRAITS).map(([cle, lib]) => ({ lib, v: x.traits[cle] ?? 10 })).filter((t) => t.v >= SEUILS_TRAITS.fort || t.v <= SEUILS_TRAITS.faible);
  if (!marques.length) return <p class="petit">Personnalité équilibrée : aucun trait marqué.</p>;
  return <ul class="fiche-traits">{marques.map((t) => <li key={t.lib} class="petit">{t.lib} : <strong>{t.v >= SEUILS_TRAITS.fort ? 'forte' : 'faible'}</strong></li>)}</ul>;
}

/** D-249 : informations de repérage (recruteur, tuyau) ; la mission se lance par « Observer » dans l'en-tête de la fiche (D-325). */
function InfosReperage({ partie, x }: { partie: Partie; x: Personne }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const k = table(m, TABLES.connaissances)[`${e.id}:${x.id}`] as unknown as { niveau: number; tuyau?: number } | undefined;
  const pilote = x.poste.startsWith('pilote');
  const r = recruteur(m, e.id, pilote ? 'recruteur_pilotes' : 'recruteur_staff');
  return (
    <>
      {k?.tuyau !== undefined && <p class="petit">💡 Tuyau de votre recruteur ({k.tuyau}) : son réseau pense que cette personne vaut mieux que sa réputation.</p>}
      <p class="muted petit">{r ? `Votre ${pilote ? 'recruteur pilotes' : 'recruteur staff'} : ${nom(r)} (détection ${Math.round(r.competences['detection'] ?? 10)}, réseau ${Math.round(r.competences['reseau'] ?? 10)}).` : `Vous n’avez pas de ${pilote ? 'recruteur pilotes' : 'recruteur staff'} : l’observation est plus lente (recrutez-en un dans le Marché).`}</p>
    </>
  );
}

function ActionsEmploye({ partie, x, agir }: { partie: Partie; x: Personne; agir: (type: string, prm: Record<string, unknown>, succes?: string | (() => string)) => void }) {
  const m = partie.monde;
  const c = contratEmploi(m, x.id)!;
  const nego = (table(m, TABLE_NEGOCIATIONS) as unknown as Record<string, NegociationEnCours>)[c.id];
  const [salaire, setSalaire] = useState(String(Math.round(valeurMarche(m, x) * 10) / 10));
  const [duree, setDuree] = useState('2');
  const [publique, setPublique] = useState(false);
  const [confirmer, setConfirmer] = useState(false);
  const prolonger = (s: number, d: number, tour: number) => agir('contrat.proposer_prolongation', { salaire: s, duree: d, tour }, () => {
    const ev = Object.values(m.evenements).reverse().find((v) => v.type.startsWith('negociation.') && v.acteurs.some((a) => a.id === x.id));
    if (ev?.type === 'negociation.accord') return `${nom(x)} accepte la prolongation.`;
    if (ev?.type === 'negociation.contre_offre') return `${nom(x)} fait une contre-proposition : ${String(ev.contexte['salaireDemande'])} M€ par an.`;
    if (ev?.type === 'negociation.refus') return `${nom(x)} refuse la prolongation.`;
    if (ev?.type === 'negociation.impossible') return `Impossible : ${String(ev.contexte['motif'])}`;
    return 'Proposition faite.';
  });
  // Phase 13a : consignes de course (commande commune `course.consignes`), pour les pilotes titulaires.
  const consignes = ecurieJoueur(m)?.consignesCourse?.[x.id] ?? { conduite: 'neutre', batterie: 'neutre', carburant: 'neutre', pneus: 'neutre' };
  const LEVIERS: [keyof typeof consignes, string][] = [['conduite', 'Conduite'], ['pneus', 'Pneus'], ['carburant', 'Carburant'], ['batterie', 'Batterie']];
  // Phase 13b+ : programmes d'essais libres (commande commune `essais.programmes`) ; sans choix, plan proposé par l'équipe.
  const programmes = ecurieJoueur(m)?.programmesEssais?.[x.id];
  const seances: string[] = programmes ?? ['reglages', 'reglages', 'simulationQualif'];
  const PROGRAMMES: [string, string][] = [['reglages', 'réglages'], ['longsRelais', 'longs relais'], ['simulationQualif', 'simulation de qualification'], ['apprentissage', 'apprentissage du circuit'], ['essaiPiece', 'essai d’une pièce'], ['jeunePilote', 'jeune pilote']];
  return (
    <>
      {x.poste === 'pilote_titulaire' && (
        <div class="carte">
          <h3>Consignes de course</h3>
          <label class="champ">Style de stratégie de l’écurie <select value={ecurieJoueur(m)?.styleStrategie ?? ''} onChange={(v) => agir('course.style', { ecurie: ecurieJoueur(m)!.id, style: (v.target as HTMLSelectElement).value }, 'Style de stratégie enregistré.')}>
            {!ecurieJoueur(m)?.styleStrategie && <option value="">selon votre directeur sportif</option>}
            <option value="prudent">prudent (répond aux arrêts des autres)</option><option value="equilibre">équilibré</option><option value="offensif">offensif (tente l’undercut)</option>
          </select></label>
          <p class="muted petit">Valables jusqu’à nouvel ordre. Agressive : plus rapide, mais pneus, carburant ou batterie s’épuisent plus vite (et plus d’incidents en conduite) ; conservatrice : l’inverse. Pour les pneus, l’effet dépend du circuit : ménager paie là où ils souffrent beaucoup, pousser là où ils souffrent peu (voir le briefing du stratège). Batterie : en course, le muret la gère lui-même (recharge hors lutte, dépense en fin de course) ; « conservatrice » n’agit que si vous pilotez la course en mode manuel.</p>
          <div class="ligne-champs">
            {LEVIERS.map(([k, lib]) => (
              <label key={k} class="champ">{lib} <select value={String(consignes[k] ?? "neutre")} onChange={(v) => agir('course.consignes', { ecurie: ecurieJoueur(m)!.id, pilote: x.id, [k]: (v.target as HTMLSelectElement).value }, 'Consigne enregistrée.')}>
                <option value="agressive">agressive</option><option value="neutre">neutre</option><option value="conservatrice">{k === 'batterie' ? 'conservatrice (seulement en mode manuel)' : 'conservatrice'}</option>
              </select></label>
            ))}
            <label class="champ">Carburant au départ <select value={consignes.charge ?? 'neutre'} onChange={(v) => agir('course.consignes', { ecurie: ecurieJoueur(m)!.id, pilote: x.id, charge: (v.target as HTMLSelectElement).value }, 'Charge enregistrée.')}>
              <option value="reduite">réduite (plus léger, risque d’économie ou de panne)</option><option value="neutre">neutre</option><option value="reserve">réserve (plus lourd, marge)</option>
            </select></label>
          </div>
        </div>
      )}
      {x.poste === 'pilote_titulaire' && (
        <div class="carte">
          <h3>Essais libres</h3>
          <p class="muted petit">Trois séances par Grand Prix, un programme par séance{programmes ? '' : ' (pour l’instant : plan proposé par l’équipe)'}. Réglages : plus de rythme tout le week-end (les deux premières séances rapportent le plus) ; longs relais : meilleure stratégie ; simulation de qualification : meilleur tour lancé ; apprentissage : utile sur un circuit inconnu ; essai d’une pièce : peut révéler une pièce fragile ; jeune pilote (EL1) : le jeune apprend le circuit, le titulaire perd la séance.</p>
          <div class="ligne-champs">
            {[0, 1, 2].map((i) => (
              <label key={i} class="champ">EL{i + 1} <select value={seances[i]} onChange={(v) => { const n = [...seances]; n[i] = (v.target as HTMLSelectElement).value; agir('essais.programmes', { ecurie: ecurieJoueur(m)!.id, pilote: x.id, el1: n[0], el2: n[1], el3: n[2] }, 'Programme enregistré.'); }}>
                {PROGRAMMES.filter(([k]) => i === 0 || k !== 'jeunePilote').map(([k, lib]) => <option key={k} value={k}>{lib}</option>)}
              </select></label>
            ))}
          </div>
        </div>
      )}
      {c.demandeAugmentation !== undefined && (
        <div class="carte attention">
          <h3>Demande d’augmentation : {c.demandeAugmentation} M€ par an</h3>
          <div class="actions">
            <button class="btn principal" onClick={() => agir('contrat.repondre_augmentation', { accepter: true }, 'Augmentation accordée.')}>Accorder</button>
            <button class="btn" onClick={() => agir('contrat.repondre_augmentation', { accepter: false, justification: true }, 'Refusée, en expliquant pourquoi.')}>Refuser en expliquant</button>
            <button class="btn" onClick={() => agir('contrat.repondre_augmentation', { accepter: false }, 'Refusée.')}>Refuser</button>
            <button class="btn" onClick={() => agir('demande.ignorer', { ecurie: c.organisation, demande: 'augmentation' }, 'Demande laissée sans réponse : elle la vit comme un refus.')}>Ne pas répondre</button>
          </div>
        </div>
      )}
      {c.demandeDepart && !c.demandeDepart.refusee && (
        <div class="carte attention">
          <h3>Demande de départ à l’amiable (indemnité {c.demandeDepart.indemnite} M€)</h3>
          <div class="actions">
            <button class="btn" onClick={() => agir('contrat.repondre_depart', { accepter: true }, 'Départ accepté.')}>Accepter</button>
            <button class="btn" onClick={() => agir('contrat.repondre_depart', { accepter: false }, 'Départ refusé.')}>Refuser</button>
            <button class="btn" onClick={() => agir('demande.ignorer', { ecurie: c.organisation, demande: 'depart' }, 'Demande laissée sans réponse : elle la vit comme un refus.')}>Ne pas répondre</button>
          </div>
          <p class="muted petit">Un refus peut mener à une démission si l’envie de partir est forte.</p>
        </div>
      )}
      <div class="carte">
        <h3>Contrat</h3>
        {nego && (
          <p>Contre-proposition : <strong>{nego.salaireDemande} M€</strong> par an sur {nego.dureeAnnees} an(s).{' '}
            <button class="btn principal" onClick={() => prolonger(nego.salaireDemande, nego.dureeAnnees, 1)}>Accepter sa demande</button>{' '}
            <button class="btn" onClick={() => agir('demande.ignorer', { ecurie: c.organisation, demande: 'contre_offre' }, 'Contre-proposition laissée sans réponse : le contrat ne sera pas prolongé.')}>Ne pas répondre</button></p>
        )}
        <div class="ligne-champs">
          <label class="champ">Salaire (M€/an) <input class="num" inputMode="decimal" value={salaire} onInput={(v) => setSalaire((v.target as HTMLInputElement).value)} /></label>
          <label class="champ">Durée (ans) <select value={duree} onChange={(v) => setDuree((v.target as HTMLSelectElement).value)}>{[1, 2, 3, 4, 5].map((d) => <option key={d}>{d}</option>)}</select></label>
        </div>
        <div class="actions">
          <button class="btn principal" onClick={() => prolonger(Number(salaire.replace(',', '.')), Number(duree), nego ? 1 : 0)}>Proposer une prolongation</button>
          {!c.nonProlonge && <button class="btn" onClick={() => agir('contrat.ne_pas_prolonger', {}, 'Le contrat ne sera pas prolongé.')}>Ne pas prolonger</button>}
          {/* Bilan joueur du 29/11 : le coût du licenciement est affiché avant de confirmer. */}
          {/* D-275 : pas de changement de pilote titulaire pendant la saison. */}
          {motifTitulaireFige(m, x) ? <p class="muted petit">Pilote titulaire : pas de séparation pendant la saison (seulement à l’intersaison, semaines 1 à 8).</p>
            : !confirmer ? <button class="btn danger" onClick={() => setConfirmer(true)}>Licencier…</button>
            : <button class="btn danger" onClick={() => { setConfirmer(false); agir('contrat.licencier', {}, `Licenciement prononcé (indemnité de ${indemniteRupture(c)} M€ versée).`); }}>Confirmer le licenciement (indemnité {indemniteRupture(c)} M€)</button>}
        </div>
      </div>
      <div class="carte">
        <h3>Relation</h3>
        <label class="case"><input type="checkbox" checked={publique} onChange={() => setPublique(!publique)} /> En public (devant la presse)</label>
        <div class="actions">
          <button class="btn" onClick={() => agir('personnel.soutenir', { publique }, 'Soutien exprimé.')}>Soutenir</button>
          <button class="btn" onClick={() => agir('personnel.feliciter', { publique }, 'Félicitations transmises.')}>Féliciter</button>
          <button class="btn" onClick={() => agir('personnel.critiquer', { publique }, 'Critique formulée.')}>Critiquer</button>
          <button class="btn" onClick={() => agir('personnel.discussion_privee', {}, 'Discussion en tête-à-tête.')}>Discussion privée</button>
          {x.poste === 'pilote_titulaire' && <button class="btn" onClick={() => agir('pilote.statut_n1', { accorder: !c.clauses.statutN1 }, c.clauses.statutN1 ? 'Statut de n°1 retiré.' : 'Statut de n°1 accordé.')}>{c.clauses.statutN1 ? 'Retirer le statut de n°1' : 'Accorder le statut de n°1'}</button>}
        </div>
        <p class="muted petit">Chacun s’en souviendra, à sa façon : sa personnalité, que vous ne voyez pas, décide de sa réaction.</p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ D-216 (E2) : prolongations de la saison */

/**
 * Une seule page pour toutes les fins de contrat de la saison (personnel et pilotes que vous gérez) : l'avis de l'équipe (même calcul que
 * la décision de l'IA, sans aléa), et un bouton pour le suivre, ou tous les suivre d'un coup. Les réponses viennent de la négociation.
 */
function CarteProlongations({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, noter] = useRetour();
  const fins = finsADecider(m, e);
  if (!fins.length) return null;
  const suivre = (c: Contrat) => {
    const a = avisProlongation(m, c);
    return a.garder ? commander(partie, 'contrat.proposer_prolongation', { personne: c.personne, salaire: a.salaire, duree: a.duree, tour: 0 }) : commander(partie, 'contrat.ne_pas_prolonger', { personne: c.personne, motif: 'avis de l’équipe suivi' });
  };
  return (
    <div class="carte pleine">
      <h3>Fins de contrat {m.date.annee} : {fins.length} à décider</h3>
      <p class="muted petit">L’avis de l’équipe compare chacun au meilleur remplaçant libre (niveau, continuité, relation, âge). Suivre un avis envoie l’offre proposée ; la personne peut accepter, refuser ou faire une contre-proposition.</p>
      <ul class="liste-personnes liste-fins">
        {fins.map((c) => {
          const p = personne(m, c.personne)!, a = avisProlongation(m, c);
          return (
            <li key={c.id}>
              <div onClick={() => nav.ouvrirPersonne(p.id)} style={{ cursor: 'pointer' }}>
                <strong>{nom(p)}</strong> <span class="muted petit">{poste(c.poste)} · {c.salaireMEUR} M€</span>
                <div class={`petit ${a.garder ? '' : 'alerte'}`}>{a.garder ? `Prolonger : ${a.salaire} M€ × ${a.duree} an(s)` : 'Laisser partir'} — {a.raison}</div>
              </div>
              <button class="btn" onClick={() => { noter(suivre(c), a.garder ? `Offre de prolongation envoyée à ${nom(p)}.` : `${nom(p)} ne sera pas prolongé.`); nav.rafraichir(); }}>Suivre l’avis</button>
            </li>
          );
        })}
      </ul>
      <div class="actions"><button class="btn principal" onClick={() => { let ok = 0; for (const c of fins) if (suivre(c).ok) ok++; noter({ ok: true }, `${ok} avis suivis sur ${fins.length}.`); nav.rafraichir(); }}>Suivre tous les avis</button></div>
      {msg && <p class="retour">{msg}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ Offre */

/**
 * D-325 : faire une offre, en fenêtre et par étapes (modèle FM, dans le thème du jeu) : 1) offre à son écurie s'il est sous contrat
 * (indemnité) ; 2) pour un pilote, son rôle (titulaire ou réserve) et son statut (n°1, pas de hiérarchie, n°2) ; 3) le contrat (salaire,
 * durée, clause de sortie, arrivée), avec ce que dit son agent. Une seule commande à la fin : `marche.offre`, comme l'IA.
 */
function FenetreOffre({ partie, x, fermer }: { partie: Partie; x: Personne; fermer: () => void }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const pilote = x.poste.startsWith('pilote');
  // Bilan joueur n°2 : pour un pilote, le joueur choisit le poste offert (titulaire ou réserve).
  const [postePilote, setPostePilote] = useState<'pilote_titulaire' | 'pilote_reserve'>('pilote_titulaire');
  const postesPossibles = pilote ? [postePilote] : POSTES_MARCHE.filter((q) => q === x.poste);
  const posteOffert = postesPossibles[0];
  const titulaire = posteOffert === 'pilote_titulaire';
  const valeur = pilote ? Math.max(valeurMarche(m, x), valeurTitulaire(m, x)) : valeurMarche(m, x);
  // 11/12 : un junior ou un réserviste à qui l'on offre un baquet de titulaire le juge comme un titulaire (moteur : `valeurOffre`).
  const [salaire, setSalaire] = useState(Math.round(valeur * 10) / 10);
  const [duree, setDuree] = useState(2);
  const [statut, setStatut] = useState<'n1' | 'egal' | 'n2'>('egal');
  // D-326 : primes par victoire et par podium (pilote titulaire).
  const [primeV, setPrimeV] = useState(0);
  const [primeP, setPrimeP] = useState(0);
  // D-216 (F) : une personne sans contrat peut arriver tout de suite (remplaçant d'urgence).
  const sansContrat = x.statut === 'libre' && !contratEmploi(m, x.id) && !contratSigne(m, x.id);
  // Contrôle de nuit (09/12) : pendant le choix du second pilote (D-300), l'offre vise la saison en cours par défaut.
  const [maintenant, setMaintenant] = useState(sansContrat && baquetAuJoueur(m, e.id) && placesLibres(m, e.id, 'pilote_titulaire', m.date.annee) > 0);
  const refusStar = titulaire ? motifRefusStar(m, x, e.id) : null;
  // D-219 bis : une star à la limite impose sa clause de sortie (présélectionnée ; on ne peut pas l'assouplir).
  const imposee = titulaire ? clauseExigee(m, x, e.id) : null;
  const [clause, setClause] = useState<string>(imposee ?? '');
  const occupants = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((q) => q.statut === 'actif' && q.ecurie === e.id && q.poste === posteOffert);
  const [remplace, setRemplace] = useState('');
  const [indemnite, setIndemnite] = useState<number | null>(null);
  const [etape, setEtape] = useState(0);
  // D-331 : « fini » (signé, rompu, ou réponse plus tard) ferme la négociation ; « demande » la laisse ouverte pour une nouvelle offre.
  const [envoi, setEnvoi] = useState<{ ok: boolean; texte: string; fini?: boolean } | null>(null);
  // D-226 : dernier refus de son employeur cette saison (prix annoncé).
  const refusPrec = (Object.values(table(m, TABLES.offres)) as unknown as { ecurie: string; personne: string; statut: string; refusEmployeur?: { indemniteMEUR: number; prixAnnonceMEUR: number | null } }[])
    .filter((o) => o.ecurie === e.id && o.personne === x.id && o.statut === 'refusee' && o.refusEmployeur).map((o) => o.refusEmployeur!).sort((a, b) => b.indemniteMEUR - a.indemniteMEUR)[0];
  // Contre-proposition en cours : le chiffre demandé.
  const contre = (Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[]).find((o) => o.ecurie === e.id && o.personne === x.id && o.statut === 'contre_offre');
  useEffect(() => {
    const touche = (ev: KeyboardEvent) => { if (ev.key === 'Escape') fermer(); };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, []);
  if (!posteOffert) return null;
  const debut = m.date.annee + (sansContrat && maintenant ? 0 : 1);
  const d = disponibilite(m, x, e, debut, undefined, posteOffert as Poste);
  const benef = typeof d !== 'string' && d.beneficiaire ? d : null;
  const ind = benef ? Math.max(benef.indemniteMEUR, indemnite ?? benef.indemniteMEUR) : 0;
  const prm = () => ({
    ecurie: e.id, personne: x.id, poste: posteOffert, salaire, duree, debut,
    ...(titulaire ? { statutN1: statut === 'n1', ...(statut === 'n2' ? { statutN2: true } : {}), ...(primeV > 0 ? { primeVictoire: primeV } : {}), ...(primeP > 0 ? { primePodium: primeP } : {}) } : {}), ...(remplace ? { remplace } : {}), ...(clause && titulaire ? { clauseSortie: clause } : {}),
    ...(benef && ind > benef.indemniteMEUR ? { indemnite: ind } : {}),
  });
  const v = verifier(partie, 'marche.offre', prm());
  const etapes: ('ecurie' | 'role' | 'contrat')[] = [...(benef ? ['ecurie' as const] : []), ...(pilote ? ['role' as const] : []), 'contrat'];
  const cur = etapes[Math.min(etape, etapes.length - 1)]!;
  const derniere = cur === 'contrat';
  const agent = x.agent ? table(m, TABLES.agents)[x.agent] as unknown as { prenom: string; nom: string } | undefined : undefined;
  const interlocuteur = agent ? `${agent.prenom} ${agent.nom}, son agent` : `${x.prenom} ${x.nom}`;
  const pas = (n: number, delta: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, n + delta)) * 10) / 10;
  const bas = salaire < valeur * SEUILS_OFFRE.bas, haut = salaire > valeur * SEUILS_OFFRE.haut;
  // D-326 : coût des primes au rythme de référence de l'écurie (saison passée, ou rang de la voiture avant toute saison courue) : repère d'affichage.
  const passe = resultatsReferencePrimes(m, e.id);
  const primesAuRythme = titulaire ? Math.round(((passe.victoires * primeV + passe.podiums * primeP) / PRIMES_PILOTES.pilotesParEcurie) * 10) / 10 : 0;
  const LIB_ETAPE = { ecurie: benef ? `Offre à ${nomEcurie(m, benef.beneficiaire!)}` : '', role: 'Rôle dans l’équipe', contrat: 'Contrat' };
  const envoyer = () => {
    const r = commander(partie, 'marche.offre', prm());
    if (!r.ok) { setEnvoi({ ok: false, texte: `Refusé : ${(r as { motif: string }).motif}` }); return; }
    // D-331 : l'agent répond tout de suite (sauf offres concurrentes ou accord de l'employeur à attendre).
    const o = (Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[]).filter((q) => q.ecurie === e.id && q.personne === x.id && q.annee === m.date.annee && q.semaine === m.date.semaine)
      .sort((a, b) => numeroEvenement(b.evenement ?? '') - numeroEvenement(a.evenement ?? ''))[0];
    const raisons = (o?.raisons ?? []).map((t) => t.replace(/^[−+]\s*/, '')).slice(0, 2).join(', ');
    if (o?.statut === 'acceptee') setEnvoi({ ok: true, fini: true, texte: `Accord ! ${nom(x)} signe : ${o.salaireMEUR.toLocaleString('fr-FR')} M€ par an jusqu’en ${o.debut + o.dureeAnnees - 1}.` });
    else if (o?.statut === 'refusee') setEnvoi({ ok: false, fini: true, texte: `Négociation rompue${raisons ? ` : ${raisons}` : ''}. Plus d’offre possible à ${nom(x)} cette saison.` });
    else if (o?.statut === 'contre_offre') setEnvoi({ ok: true, texte: o.salaireDemande ? `Pas assez : il demande ${o.salaireDemande.toLocaleString('fr-FR')} M€ par an. Vous pouvez faire une nouvelle offre.` : `Ce n’est pas une question d’argent${raisons ? ` : ${raisons}` : ''}. Changez les conditions ou renoncez.` });
    else setEnvoi({ ok: true, fini: true, texte: o?.accordEmployeur === 'en_attente' ? `Offre envoyée : ${nom(x)} attend l’accord de son écurie avant de répondre (Offres en cours).` : 'Offre envoyée : il a d’autres offres en cours, il répondra la semaine prochaine (Offres en cours).' });
  };
  const patience = contre?.patience;
  return createPortal(
    <div class="fenetre-fond jeu" onClick={fermer}>
      <div class="fenetre-rapport fenetre-offre" role="dialog" aria-label={`Offre à ${nom(x)}`} data-visite="formulaire-offre" onClick={(ev) => ev.stopPropagation()}>
        <div class="fenetre-barre">
          <strong>Offre à {nom(x)}</strong>
          <span class="muted petit">{enFenetre(m) ? `pour ${debut === m.date.annee ? `tout de suite (${debut})` : debut}` : 'marché fermé'}</span>
          <button class="btn fenetre-fermer" onClick={fermer}>Fermer ✕</button>
        </div>
        <ol class="offre-etapes">{etapes.map((s, i) => <li key={s} class={i === etapes.indexOf(cur) ? 'actif' : i < etapes.indexOf(cur) ? 'fait' : ''}>{i + 1}. {LIB_ETAPE[s]}</li>)}</ol>
        <div class="offre-corps">
          <div class="offre-resume">
            <Portrait p={x} taille={48} />
            <strong>{nom(x)}</strong>
            <span class="muted petit">{poste(x.poste)} · {age(partie, x)} ans</span>
            <span class="petit">{situation(m, x)}</span>
            <span class="petit">Valeur : ≈ {meur(valeur)} / an</span>
            {primesAuRythme > 0 && <span class="petit">Primes au rythme {passe.source === 'saison' ? `de ${m.date.annee - 1}` : 'attendu de la voiture'} : ≈ {meur(primesAuRythme)} / an</span>}
            <span class="petit">Coût total : <strong>{meur(Math.round(((salaire + primesAuRythme) * duree + ind) * 10) / 10)}</strong></span>
          </div>
          <div class="offre-lignes">
            {cur === 'ecurie' && benef && (
              <>
                <p class="petit">Sous contrat avec {nomEcurie(m, benef.beneficiaire!)} : votre offre propose une indemnité à son écurie. Elle accepte ou refuse de le libérer selon la somme, la valeur qu’il a pour elle, un remplaçant possible et ses besoins d’argent ; {x.prenom} {x.nom} ne répond qu’après son accord. L’indemnité n’est versée qu’à la signature.</p>
                <LigneOffre libelle="Indemnité" aide={`au moins ${meur(benef.indemniteMEUR)}`} valeur={meur(ind)} moins={() => setIndemnite(pas(ind, -0.5, benef.indemniteMEUR, 999))} plus={() => setIndemnite(pas(ind, 0.5, benef.indemniteMEUR, 999))} />
                <LigneOffre libelle="Arrivée" valeur={`saison ${debut}`} />
                {refusPrec && <p class="alerte">Son écurie a refusé {refusPrec.indemniteMEUR} M€ : {refusPrec.prixAnnonceMEUR !== null ? <>elle en veut environ <strong>{refusPrec.prixAnnonceMEUR} M€</strong>.</> : 'il n’est pas à vendre.'}</p>}
              </>
            )}
            {cur === 'role' && (
              <>
                <div class="offre-choix">
                  {(['pilote_titulaire', 'pilote_reserve'] as const).map((q) => (
                    <button key={q} class={`objectif-option ${postePilote === q ? 'actif' : ''}`} onClick={() => { setPostePilote(q); if (q === 'pilote_reserve') { setClause(''); setStatut('egal'); } else setClause(clauseExigee(m, x, e.id) ?? ''); }}>
                      <span>{q === 'pilote_titulaire' ? 'Pilote titulaire' : 'Pilote de réserve'}</span><small>{q === 'pilote_titulaire' ? 'un baquet de course' : 'une place par écurie'}</small>
                    </button>
                  ))}
                </div>
                {titulaire && <>
                  <h4>Son statut</h4>
                  <div class="offre-choix">
                    {([['n1', 'Pilote n°1', 'Promesse : il passe avant son coéquipier. Aide à convaincre un pilote ambitieux ; il faudra tenir parole.'],
                      ['egal', 'Pas de hiérarchie', 'Les deux pilotes ont le même statut. Rien n’est promis.'],
                      ['n2', 'Pilote n°2', 'Il accepte de s’effacer quand une consigne favorise son coéquipier (il désobéit 4 fois moins et en garde peu de rancune). Un pilote ambitieux refuse plus souvent.']] as const).map(([s, t, aide]) => (
                      <button key={s} class={`objectif-option ${statut === s ? 'actif' : ''}`} onClick={() => setStatut(s)}><span>{t}</span><small>{aide}</small></button>
                    ))}
                  </div>
                </>}
                {refusStar && <p class="alerte">⛔ {refusStar} Faites progresser l’écurie au championnat pour qu’il vous écoute.</p>}
              </>
            )}
            {cur === 'contrat' && (
              <>
                <LigneOffre libelle="Salaire" aide={bas ? '⚠ en dessous de sa valeur : risque de refus' : haut ? 'nettement au-dessus de ce qu’il demande' : undefined} alerte={bas} valeur={`${salaire.toLocaleString('fr-FR')} M€ / an`} moins={() => setSalaire(pas(salaire, -0.1, 0.1, 999))} plus={() => setSalaire(pas(salaire, 0.1, 0.1, 999))} moinsGros={() => setSalaire(pas(salaire, -1, 0.1, 999))} plusGros={() => setSalaire(pas(salaire, 1, 0.1, 999))} />
                <LigneOffre libelle="Durée" valeur={`${duree} an${duree > 1 ? 's' : ''} (${debut}-${debut + duree - 1})`} moins={() => setDuree(Math.max(1, duree - 1))} plus={() => setDuree(Math.min(5, duree + 1))} />
                {titulaire && <>
                  <LigneOffre libelle="Prime par victoire" valeur={primeV > 0 ? meur(primeV) : 'aucune'} moins={() => setPrimeV(pas(primeV, -PRIMES_PILOTES.pasMEUR, 0, PRIMES_PILOTES.victoireMaxMEUR))} plus={() => setPrimeV(pas(primeV, PRIMES_PILOTES.pasMEUR, 0, PRIMES_PILOTES.victoireMaxMEUR))} />
                  <LigneOffre libelle="Prime par podium" aide={primeP > 0 || primeV > 0 ? (passe.source === 'saison' ? `l’écurie en ${m.date.annee - 1} : ${passe.victoires} victoire${passe.victoires > 1 ? 's' : ''}, ${passe.podiums} podium${passe.podiums > 1 ? 's' : ''} (une victoire paie les deux primes)` : `pas encore de saison courue : il se fie à la voiture (${passe.rang ?? '?'}e), soit ≈ ${Math.round(passe.victoires)} victoire${Math.round(passe.victoires) > 1 ? 's' : ''} et ${Math.round(passe.podiums)} podium${Math.round(passe.podiums) > 1 ? 's' : ''} pour l’écurie`) : undefined} valeur={primeP > 0 ? meur(primeP) : 'aucune'} moins={() => setPrimeP(pas(primeP, -PRIMES_PILOTES.pasMEUR, 0, PRIMES_PILOTES.podiumMaxMEUR))} plus={() => setPrimeP(pas(primeP, PRIMES_PILOTES.pasMEUR, 0, PRIMES_PILOTES.podiumMaxMEUR))} />
                </>}
                {titulaire && (
                  <label class="offre-ligne"><span>Clause de sortie</span><select value={clause} onChange={(z) => setClause((z.target as HTMLSelectElement).value)}>
                    {!imposee && <option value="">aucune</option>}
                    <option value="podium_1">pas de podium la 1re saison : il peut partir</option>
                    {imposee !== 'podium_1' && <option value="podiums_2">pas 2 podiums en 2 saisons : il peut partir</option>}
                  </select></label>
                )}
                {imposee && <p class="alerte petit">★ Il impose une clause de sortie : s’il n’a pas {imposee === 'podium_1' ? 'un podium la 1re saison' : 'deux podiums sur les deux premières saisons'}, il pourra partir.</p>}
                {titulaire && <p class="petit muted">Statut : {statut === 'n1' ? 'pilote n°1 (promis)' : statut === 'n2' ? 'pilote n°2' : 'pas de hiérarchie'}{pilote ? ' · à changer à l’étape « Rôle ».' : ''}</p>}
                {sansContrat && <label class="case petit"><input type="checkbox" checked={maintenant} onChange={() => setMaintenant(!maintenant)} /> Sans contrat : le faire venir tout de suite (il faut une place libre cette saison)</label>}
                {!titulaire && occupants.length > 0 && (
                  <label class="offre-ligne"><span>Remplacer</span><select value={remplace} onChange={(z) => setRemplace((z.target as HTMLSelectElement).value)}>
                    <option value="">— (place libre)</option>{occupants.map((o) => <option key={o.id} value={o.id}>{nom(o)}</option>)}
                  </select></label>
                )}
              </>
            )}
          </div>
          <div class="offre-agent">
            <span class="muted petit">{interlocuteur}</span>
            {patience !== undefined && <span class="petit" title="Chaque offre ratée use la patience de l’agent. À zéro, il rompt pour la saison.">Patience : {'●'.repeat(patience)}{'○'.repeat(Math.max(0, NEGOCIATION_DIRECTE.patienceMax - patience))}</span>}
            <p class="bulle">{contre?.salaireDemande ? `${contre.salaireMEUR.toLocaleString('fr-FR')} M€, ce n’est pas assez. Il faut ${contre.salaireDemande.toLocaleString('fr-FR')} M€ par an, sur ${contre.dureeAnnees} an${contre.dureeAnnees > 1 ? 's' : ''}.`
              : contre ? `Ce n’est pas une question d’argent${contre.raisons?.length ? ` : ${contre.raisons.map((t) => t.replace(/^[−+]\s*/, '')).slice(0, 2).join(', ')}` : ''}.`
              : cur === 'role' && statut === 'n2' ? `Mon client vient pour courir. Le rôle de n°2, il faudra que le reste de l’offre le vaille.`
              : cur === 'role' && statut === 'n1' ? `Le statut de n°1 compte beaucoup pour lui. Il vous jugera sur parole.`
              : cur === 'contrat' && (primeV > 0 || primeP > 0) ? `Les primes, mon client les compte d’après ${passe.source === 'saison' ? 'vos résultats de la saison passée' : 'ce que vaut votre voiture'}, et selon la confiance qu’il a en lui.${primesAuRythme > 0 ? '' : ' Avec cette voiture, il n’y croit pas : elles ne le convaincront pas.'} Il attend environ ${meur(valeur)} par an en tout.`
              : `Voici ce que mon client attend : environ ${meur(valeur)} par an. Faites votre offre, je vous réponds tout de suite (s’il a d’autres offres en cours, la semaine prochaine).`}</p>
            {contre?.salaireDemande && !envoi?.fini && salaire !== contre.salaireDemande && <button class="btn" onClick={() => setSalaire(contre.salaireDemande!)}>Mettre {contre.salaireDemande.toLocaleString('fr-FR')} M€</button>}
          </div>
        </div>
        {!enFenetre(m) && <p class="muted petit">Le marché est fermé : il ouvre le {dateJeu({ annee: m.date.annee, semaine: FENETRE.debut }, false)}.</p>}
        {envoi && <p class={envoi.ok ? 'retour' : 'alerte'}>{envoi.texte}</p>}
        <div class="actions offre-actions">
          {envoi?.fini ? <button class="btn principal" onClick={fermer}>Terminé</button> : <>
            <button class="btn" onClick={etapes.indexOf(cur) > 0 ? () => setEtape(etapes.indexOf(cur) - 1) : fermer}>{etapes.indexOf(cur) > 0 ? '‹ Retour' : 'Annuler'}</button>
            {derniere
              ? <button class="btn principal" data-visite="envoyer-offre" disabled={!v.ok} onClick={envoyer}>{contre ? 'Nouvelle offre' : 'Proposer les conditions'}</button>
              : <button class="btn principal" disabled={cur === 'role' && !!refusStar} onClick={() => setEtape(etapes.indexOf(cur) + 1)}>Suivant ›</button>}
          </>}
        </div>
        {derniere && !v.ok && !envoi && <p class="muted petit">{(v as { motif: string }).motif}</p>}
      </div>
    </div>, racineJeu(),
  );
}

/** Repères du texte d'aide sur le salaire (fraction de la valeur sur le marché) : affichage seulement. */
const SEUILS_OFFRE = { bas: 0.9, haut: 1.3 };

function LigneOffre({ libelle, valeur, aide, alerte, moins, plus, moinsGros, plusGros }: { libelle: string; valeur: string; aide?: string | undefined; alerte?: boolean; moins?: () => void; plus?: () => void; moinsGros?: () => void; plusGros?: () => void }) {
  return (
    <div class={`offre-ligne ${alerte ? 'alerte-ligne' : ''}`}>
      <span>{libelle}{aide && <small class="petit">{aide}</small>}</span>
      <span class="offre-valeur">
        {moinsGros && <button class="btn" onClick={moinsGros} title="−1">−−</button>}
        {moins && <button class="btn" onClick={moins}>−</button>}
        <strong>{valeur}</strong>
        {plus && <button class="btn" onClick={plus}>+</button>}
        {plusGros && <button class="btn" onClick={plusGros} title="+1">++</button>}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ Marché */

const LIB_STATUT: Record<OffreMarche['statut'], string> = { en_attente: 'en attente', contre_offre: 'contre-proposition', acceptee: 'acceptée', refusee: 'refusée', retiree: 'retirée', expiree: 'expirée' };

export function EcranMarche({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [filtre, setFiltre] = useState<string>('pilote_titulaire');
  const [masquerSignes, setMasquerSignes] = useState(true);
  const [choisi, setChoisi] = useState<string | null>(null);
  // D-325 : venu d'un rapport par « Faire une offre » : la fiche s'ouvre avec la fenêtre d'offre.
  const [offreDirecte, setOffreDirecte] = useState(false);
  // D-324 (porteur, 11/12) : quatre onglets : « Mes rapports » (ouvert d'abord quand un baquet est à pourvoir), offres en cours,
  // historique, et « Base de données » (postes, filtres et liste de tout le marché).
  const [vueMarche, setVueMarche] = useState<'rapports' | 'base' | 'offres' | 'historique'>(() => (baquetOuvert(partie) ? 'rapports' : 'base'));
  const [libresSeuls, setLibresSeuls] = useState(false);
  const [tri, setTri] = useState<'niveau' | 'potentiel' | 'age'>('niveau');
  const telephone = useTelephone();
  const [msg, noter] = useRetour();
  const offres = Object.values(table(m, TABLES.offres)) as unknown as OffreMarche[];
  const mesOffres = offres.filter((o) => o.ecurie === e.id);
  // D-216 (B1) : offres de rachat de nos contrats, en attente de notre réponse (domaine non délégué : sinon l'équipe répond).
  const rachats = offres.filter((o) => o.beneficiaireIndemnite === e.id && o.accordEmployeur === 'en_attente' && o.statut === 'en_attente');
  const repondre = (o: OffreMarche, accepter: boolean) => {
    noter(commander(partie, 'marche.reponse_rachat', { offre: o.id, accepter }), accepter ? `Accord donné : ${nom(personne(m, o.personne))} peut maintenant répondre à ${nomEcurie(m, o.ecurie)}.` : `Refusé : ${nom(personne(m, o.personne))} reste chez vous.`);
    nav.rafraichir();
  };
  const messages = messagesMarche(m, e.id).filter((x) => x.date.annee === m.date.annee || (x.date.annee === m.date.annee - 1 && x.date.semaine > m.date.semaine)).reverse();
  const pilotes = filtre === 'pilote_titulaire';
  const candidats = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[])
    .filter((x) => !x.joueur && x.statut !== 'retraite' && x.ecurie !== e.id && !(masquerSignes && contratSigne(m, x.id)) && (pilotes ? x.poste.startsWith('pilote') && (x.statut === 'actif' || (x.carriere?.saisonsF1 ?? 0) > 0 || x.poste !== 'pilote_junior' || m.date.annee - x.anneeNaissance >= 18) : x.poste === filtre))
    .map((x) => ({ x, n: niveauMetier(x) }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 40);
  // D-232 : sur téléphone, liste des cibles à gauche (postes en onglets), fiche et offre à droite ; sans sélection, la droite montre
  // ce qui attend une réponse (rachats, propositions de l'équipe), mes offres et la boîte de réception.
  if (telephone) {
    // D-249 (porteur, 01/12 : « la colonne prend trop de place ; deux menus principaux : la base de données avec les catégories d'emploi
    // et les filtres ; un autre onglet pour les offres en cours ; un autre pour l'historique des offres »).
    const enCours = mesOffres.filter((o) => o.statut === 'en_attente');
    const historique = mesOffres.filter((o) => o.statut !== 'en_attente');
    const aTraiter = rachats.length + (e.propositionsPersonnel ?? []).length;
    const ligneOffre = (o: OffreMarche) => (
      <li key={o.id} onClick={() => nav.ouvrirPersonne(o.personne)}>
        <div><strong>{nom(personne(m, o.personne))}</strong><div class="muted petit">{poste(o.poste)} · {o.salaireMEUR} M€ × {o.dureeAnnees} an(s){o.debut ? ` · dès ${o.debut}` : ''}</div></div>
        <span class={`etat-offre ${o.statut}`}>{o.statut === 'en_attente' && o.accordEmployeur === 'en_attente' ? 'attend l’accord de son écurie' : LIB_STATUT[o.statut]}{o.salaireDemande ? ` (${o.salaireDemande} M€)` : ''}</span>
      </li>
    );
    return (
      <>
        <div class="onglets marche-onglets">
          {([['rapports', 'Mes rapports'], ['offres', `Offres en cours${enCours.length + aTraiter ? ` (${enCours.length + aTraiter})` : ''}`], ['historique', 'Historique'], ['base', 'Base de données']] as const).map(([v, l]) => (
            <button key={v} class={`btn ${vueMarche === v ? 'actif' : ''} ${v === 'offres' && aTraiter ? 'alerte-onglet' : ''}`} onClick={() => { setVueMarche(v); setChoisi(null); }}>{l}</button>
          ))}
          <span class="muted petit marche-etat">{enFenetre(m) ? 'Marché ouvert : effet la saison suivante.' : `Marché fermé (ouverture le ${dateJeu({ annee: m.date.annee, semaine: FENETRE.debut }, false)}).`}</span>
        </div>
        {msg && <div class="carte"><p class="retour">{msg}</p></div>}
        {vueMarche === 'rapports' && (profilsEtudies(partie).length
          ? <CarteProfilsEtudies partie={partie} ouvrir={(id) => { const p = personne(m, id); setVueMarche('base'); setFiltre(p && !p.poste.startsWith('pilote') ? p.poste : 'pilote_titulaire'); setChoisi(id); setOffreDirecte(!!p && !(p.ecurie === e.id && p.statut === 'actif')); }} />
          : <div class="carte"><p class="muted">Aucun rapport en cours : votre directeur sportif étudie des profils quand un baquet de titulaire est à pourvoir. Tout le marché (pilotes et personnel) est dans l’onglet « Base de données ».</p></div>)}
        {vueMarche === 'base' && (
          <div class="marche-pleine">
            {/* D-325 : la fiche prend toute la largeur (comme FM) ; « Retour » ramène à la liste. */}
            {!choisi && <div class="tel-liste" data-visite="cibles">
              <div class="onglets tel-onglets">
                {POSTES_MARCHE.map((q) => <button key={q} class={`btn ${filtre === q ? 'actif' : ''}`} onClick={() => { setFiltre(q); setChoisi(null); }}>{poste(q)}</button>)}
              </div>
              <div class="marche-filtres">
                <label class="case petit"><input type="checkbox" checked={masquerSignes} onChange={() => setMasquerSignes(!masquerSignes)} /> Masquer ceux qui ont signé ailleurs</label>
                <label class="case petit"><input type="checkbox" checked={libresSeuls} onChange={() => setLibresSeuls(!libresSeuls)} /> Libres seulement</label>
                <label class="petit">Trier : <select value={tri} onChange={(v) => setTri((v.target as HTMLSelectElement).value as typeof tri)}><option value="niveau">niveau</option><option value="potentiel">potentiel</option><option value="age">âge (jeunes d’abord)</option></select></label>
              </div>
              {/* Porteur (11/12) : la base de données en cartes compactes sur deux colonnes (plus de monde à l'écran, lisible d'un coup d'œil). */}
              <ul class="cartes-marche">
                {candidats.filter(({ x }) => !libresSeuls || !contratEmploi(m, x.id)).sort((a, b) => tri === 'niveau' ? b.n - a.n : tri === 'age' ? b.x.anneeNaissance - a.x.anneeNaissance : potentielEstime(m, e.id, b.x).centre - potentielEstime(m, e.id, a.x).centre).map(({ x, n }) => (
                  <CarteMarche key={x.id} partie={partie} x={x} n={n} pilotes={pilotes} ouvrir={() => { setChoisi(x.id); setOffreDirecte(false); }} />
                ))}
              </ul>
            </div>}
            {choisi && <FichePersonne partie={partie} id={choisi} nav={nav} offreOuverte={offreDirecte} retour={() => { setChoisi(null); setOffreDirecte(false); }} />}
          </div>
        )}
        {vueMarche === 'offres' && (
          <>
            {rachats.map((o) => {
              const p = personne(m, o.personne);
              return (
                <div key={o.id} class="carte alerte-carte">
                  <h3>❗ {nomEcurie(m, o.ecurie)} veut racheter {nom(p)}</h3>
                  <p>Indemnité proposée : <strong>{meur(o.indemniteMEUR)}</strong>. Contrat offert : {o.salaireMEUR} M€ par an sur {o.dureeAnnees} an(s), à partir de {o.debut}.</p>
                  <div class="actions">
                    <button class="btn principal" onClick={() => repondre(o, true)}>Accepter l’indemnité</button>
                    <button class="btn" onClick={() => repondre(o, false)}>Refuser</button>
                  </div>
                </div>
              );
            })}
            {(e.propositionsPersonnel ?? []).map((pp) => (
              <div key={pp.poste} class="carte">
                {pp.suitPilote ? <>
                  <h3>{nom(personne(m, pp.personne))} souhaite suivre {nom(personne(m, pp.suitPilote))} chez vous</h3>
                  <p>Ingénieur de piste : {pp.salaireMEUR} M€ × {pp.dureeAnnees} an(s){pp.remplace ? <>, à la place de <strong>{nom(personne(m, pp.remplace))}</strong></> : null}. Ils forment déjà un binôme soudé.</p>
                </> : <>
                  <h3>Votre équipe propose un remplacement</h3>
                  <p>Remplacer <strong>{nom(personne(m, pp.remplace ?? ''))}</strong> par <strong>{nom(personne(m, pp.personne))}</strong> ({poste(pp.poste)}) : {pp.salaireMEUR} M€ × {pp.dureeAnnees} an(s).</p>
                </>}
                <div class="actions">
                  <button class="btn principal" onClick={() => { noter(commander(partie, 'personnel.proposition', { ecurie: e.id, poste: pp.poste, accepter: true }), 'Offre envoyée.'); nav.rafraichir(); }}>{pp.suitPilote ? 'L’engager' : 'Faire l’offre'}</button>
                  <button class="btn" onClick={() => { noter(commander(partie, 'personnel.proposition', { ecurie: e.id, poste: pp.poste, accepter: false }), 'Proposition écartée.'); nav.rafraichir(); }}>{pp.suitPilote ? 'Refuser' : 'Garder'}</button>
                </div>
              </div>
            ))}
            <div class="carte">
              <h3>Mes offres en attente</h3>
              {enCours.length ? <ul class="liste-personnes">{enCours.map(ligneOffre)}</ul> : <p class="muted">Aucune offre en attente. Choisissez une cible dans la base de données pour lui faire une offre.</p>}
            </div>
          </>
        )}
        {vueMarche === 'historique' && (
          <>
            <div class="carte">
              <h3>Offres terminées</h3>
              {historique.length ? <ul class="liste-personnes">{historique.map(ligneOffre)}</ul> : <p class="muted">Aucune offre terminée pour l’instant.</p>}
            </div>
            {messages.length > 0 && (
              <div class="carte">
                <h3>📨 Messages du marché</h3>
                <ul class="liste-faits">{messages.slice(0, 40).map((f) => <li key={f.id}><span class="muted petit">{dateJeu(f.date)}</span> {f.texte}</li>)}</ul>
              </div>
            )}
          </>
        )}
      </>
    );
  }
  return (
    <>
      <CarteProfilsEtudies partie={partie} ouvrir={(id) => nav.ouvrirPersonne(id, true)} />
      <div class="carte">
        <p class="muted petit">{enFenetre(m) ? 'Le marché est ouvert toute l’année (les autres écuries surtout de fin juin à fin novembre). Les contrats signés prennent effet la saison suivante.' : 'Le marché est fermé (ouverture en semaine 26). Vous pouvez déjà repérer des cibles.'}</p>
        <div class="onglets">
          {POSTES_MARCHE.map((q) => <button key={q} class={`btn ${filtre === q ? 'actif' : ''}`} onClick={() => setFiltre(q)}>{poste(q)}</button>)}
        </div>
      </div>
      {rachats.map((o) => {
        const p = personne(m, o.personne);
        return (
          <div key={o.id} class="carte alerte-carte">
            <h3>❗ {nomEcurie(m, o.ecurie)} veut racheter {nom(p)}</h3>
            <p>Indemnité proposée : <strong>{meur(o.indemniteMEUR)}</strong>. Contrat offert à {p?.prenom} : {o.salaireMEUR} M€ par an sur {o.dureeAnnees} an(s), à partir de {o.debut}.</p>
            <p class="muted petit">Accepter : {p?.prenom} choisit ensuite entre rester et partir ; l’indemnité vous est versée s’il signe. Refuser : il reste, mais s’il voulait partir, il vous en voudra.</p>
            <div class="actions">
              <button class="btn principal" onClick={() => repondre(o, true)}>Accepter l’indemnité</button>
              <button class="btn" onClick={() => repondre(o, false)}>Refuser de le libérer</button>
              <button class="btn" onClick={() => nav.ouvrirPersonne(o.personne)}>Voir sa fiche</button>
            </div>
          </div>
        );
      })}
      {(e.propositionsPersonnel ?? []).map((pp) => (
        <div key={pp.poste} class="carte">
          {pp.suitPilote ? <>
            <h3>{nom(personne(m, pp.personne))} souhaite suivre {nom(personne(m, pp.suitPilote))} chez vous</h3>
            <p>Ingénieur de piste pour {pp.debut} : {pp.salaireMEUR} M€ par an sur {pp.dureeAnnees} an(s){pp.remplace ? <>, à la place de <strong>{nom(personne(m, pp.remplace))}</strong></> : null}. Ils forment déjà un binôme soudé.</p>
          </> : <>
            <h3>Votre équipe propose un remplacement</h3>
            <p>Remplacer <strong>{nom(personne(m, pp.remplace ?? ''))}</strong> ({poste(pp.poste)}) par <strong>{nom(personne(m, pp.personne))}</strong> pour {pp.debut} : {pp.salaireMEUR} M€ par an sur {pp.dureeAnnees} an(s).</p>
            <p class="muted petit">Le personnel est délégué : votre équipe ne remplace plus personne sans votre accord, et jamais une recrue que vous avez choisie vous-même.</p>
          </>}
          <div class="actions">
            <button class="btn principal" onClick={() => { noter(commander(partie, 'personnel.proposition', { ecurie: e.id, poste: pp.poste, accepter: true }), 'Offre envoyée.'); nav.rafraichir(); }}>{pp.suitPilote ? 'L’engager' : 'Faire l’offre'}</button>
            <button class="btn" onClick={() => { noter(commander(partie, 'personnel.proposition', { ecurie: e.id, poste: pp.poste, accepter: false }), 'Proposition écartée.'); nav.rafraichir(); }}>{pp.suitPilote ? 'Refuser' : 'Garder la personne en place'}</button>
            <button class="btn" onClick={() => nav.ouvrirPersonne(pp.personne)}>Voir le candidat</button>
          </div>
        </div>
      ))}
      {msg && <div class="carte"><p class="retour">{msg}</p></div>}
      {mesOffres.length > 0 && (
        <div class="carte">
          <h3>Mes offres</h3>
          <p class="muted petit">Y compris celles faites par votre équipe dans les domaines que vous lui déléguez.</p>
          <ul class="liste-personnes">
            {mesOffres.map((o) => (
              <li key={o.id} onClick={() => nav.ouvrirPersonne(o.personne)}>
                <div><strong>{nom(personne(m, o.personne))}</strong><div class="muted petit">{poste(o.poste)} · {o.salaireMEUR} M€ × {o.dureeAnnees} an(s)</div></div>
                <span class={`etat-offre ${o.statut}`}>{o.statut === 'en_attente' && o.accordEmployeur === 'en_attente' ? `attend l’accord de ${nomEcurie(m, o.beneficiaireIndemnite ?? '')}` : LIB_STATUT[o.statut]}{o.salaireDemande ? ` (${o.salaireDemande} M€)` : ''}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {messages.length > 0 && (
        <div class="carte">
          <h3>📨 Boîte de réception du marché</h3>
          <ul class="liste-faits">{messages.slice(0, 30).map((f) => <li key={f.id}><span class="muted petit">{dateJeu(f.date)}</span> {f.texte}</li>)}</ul>
        </div>
      )}
      <div class="carte" data-visite="cibles">
        <h3>Cibles possibles</h3>
        <label class="case"><input type="checkbox" checked={masquerSignes} onChange={() => setMasquerSignes(!masquerSignes)} /> Masquer ceux qui ont déjà signé ailleurs</label>
        <ul class="liste-personnes">
          {candidats.map(({ x, n }) => {
            const c = contratEmploi(m, x.id);
            const est = potentielEstime(m, e.id, x);
            return (
              <li key={x.id} onClick={() => nav.ouvrirPersonne(x.id)}>
                <div>
                  <strong>{nom(x)}</strong>
                  <div class="muted petit">{poste(x.poste)} · {m.date.annee - x.anneeNaissance} ans · {situation(m, x)}</div>
                  {pilotes && rangStar(m, x) > 0 && <div class={`petit ${motifRefusStar(m, x, e.id) ? 'alerte' : ''}`}>★ Star n°{rangStar(m, x)}{motifRefusStar(m, x, e.id) ? ' : ne négocie pas avec votre écurie' : clauseExigee(m, x, e.id) ? ' : négocie seulement avec une clause de sortie' : ' : prête à vous écouter'}</div>}
                </div>
                <div class="droite"><span class="num">{Math.round(n)}</span><span class="muted petit">pot. {Math.round(est.centre)}±{Math.round(est.demiLargeur)}</span></div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}

/**
 * D-249 (porteur, 01/12 : « ajoute sous chaque emploi son rôle dans le jeu ») : ce que fait chaque poste, d'après les formules du moteur
 * (rien d'inventé ; un poste sans effet chiffré le dit).
 */
export const ROLE_POSTE: Record<string, string> = {
  team_principal: 'Vous : vous décidez de tout ce qui n’est pas délégué. Vos relations avec le conseil et le personnel pèsent sur la confiance et la motivation.',
  directeur_technique: 'Lance et suit les projets quand la technique est déléguée. Sa vision technique rend les découvertes plus probables et son avis sur l’architecture d’un futur règlement plus juste ; ses compétences comptent dans le développement de la voiture.',
  directeur_sportif: 'Encadre l’équipe des stands avec le chef des stands (organisation des stands) et décide pour les stands quand ils sont délégués.',
  directeur_financier: 'Tenu informé des faits financiers de l’écurie. Pas encore d’effet chiffré sur les comptes dans le jeu.',
  responsable_aero: 'Dirige le pôle aérodynamique : sa compétence accélère et améliore les pièces aéro ; aérodynamique et corrélation rendent les heures de soufflerie plus efficaces et ses estimations plus justes.',
  responsable_conception: 'Dirige le pôle conception (châssis, suspensions…) : sa compétence accélère et améliore ces pièces ; sa corrélation rend ses estimations plus justes.',
  chef_stands: 'Dirige l’équipe des arrêts : organisation, leadership et rigueur font la vitesse et la fiabilité des arrêts au stand.',
  pilote_titulaire: 'Court les Grands Prix : son niveau, ses compétences selon le type de circuit et sa forme font son temps au tour ; la régularité limite les erreurs.',
  pilote_reserve: 'Roule aux essais libres (programmes de l’écurie) et remplace un titulaire absent ; peut être promu titulaire.',
  pilote_junior: 'Se forme dans les catégories de jeunes ; peut monter en F1.',
  ingenieur: 'Membre du personnel technique ; peut devenir responsable de pôle.',
  recruteur_pilotes: 'Repère les pilotes : pendant une mission de repérage sur un pilote, sa détection fait connaître plus vite son vrai potentiel (estimation plus juste) ; il ajoute une mission simultanée.',
  recruteur_staff: 'Repère le personnel : pendant une mission de repérage sur un ingénieur ou un directeur, sa détection fait connaître plus vite son vrai niveau ; il ajoute une mission simultanée.',
  ingenieur_piste: 'Suit un pilote titulaire tout le week-end : sa note de réglages trouve un meilleur réglage aux essais libres, son analyse estime mieux l’usure des pneus (stratégie). L’effet grandit avec la synergie du binôme, qui monte à chaque Grand Prix couru ensemble (plus vite s’ils communiquent bien).',
};

/** D-249 : carte de présentation (portrait, poste, rôle, contrat, niveau) ; un toucher ouvre la fiche complète. */
function CartePresentation({ partie, id, nav, comparer }: { partie: Partie; id: string; nav: Navigation; comparer: (id: string | null) => void }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const x = personne(m, id);
  const [cible, setCible] = useState('');
  if (!x) return null;
  const c = contratEmploi(m, x.id);
  const est = potentielEstime(m, e.id, x);
  const memes = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((y) => y.id !== x.id && !y.joueur && y.statut !== 'retraite' && (y.poste === x.poste || (x.poste.startsWith('pilote') && y.poste.startsWith('pilote')))).sort((a, b) => niveauMetier(b) - niveauMetier(a)).slice(0, 60);
  return (
    <div class="carte carte-presentation">
      <button class="presentation-tete" onClick={() => nav.ouvrirPersonne(x.id)} title="Ouvrir la fiche complète">
        <Portrait p={x} taille={64} couleur={(table(m, TABLES.ecuries)[x.ecurie] as unknown as { livree?: { principale: string } } | undefined)?.livree?.principale} />
        <div><h2>{nom(x)}</h2><span class="muted">{poste(x.poste)} · {age(partie, x)} ans · {x.nationalite}</span></div>
        <span class="presentation-ouvrir">Fiche complète ▸</span>
      </button>
      {/* 12/12/2026 : niveau, potentiel et contrat en tuiles ; notes en pastilles colorées (comme les cartes du marché). */}
      <Tuiles>
        {!x.joueur && <Tuile titre="Niveau" valeur={`${Math.round(niveauMetier(x))}/20`} ton={tonNote(niveauMetier(x))} />}
        {!x.joueur && <Tuile titre="Potentiel" valeur={`${Math.round(est.centre)}`} ton={tonNote(est.centre)} sous={`± ${Math.round(est.demiLargeur)}`} />}
        {c && <Tuile titre="Contrat" valeur={meur(c.salaireMEUR)} sous={`par an, jusqu’en ${c.fin}`} ton={c.fin === m.date.annee ? 'moyen' : 'neutre'} />}
      </Tuiles>
      {alerteContrat(m, c) && <p class="membre-alerte petit">● {alerteContrat(m, c)}</p>}
      {!x.joueur && (
        <div class="cm-notes">
          {Object.entries(x.competences).map(([cle, v]) => <span key={cle} class="cm-chip"><span class="muted">{LIB_COMPETENCES[cle] ?? cle}</span> <strong class={classeNote(Math.round(v))}>{Math.round(v)}</strong></span>)}
        </div>
      )}
      <p class="role-poste">{ROLE_POSTE[x.poste] ?? ''}</p>
      {!x.joueur && (
        <div class="actions">
          <select value={cible} onChange={(v) => setCible((v.target as HTMLSelectElement).value)}>
            <option value="">Comparer avec…</option>
            {memes.map((y) => <option key={y.id} value={y.id}>{nom(y)} ({Math.round(niveauMetier(y))}{y.ecurie ? ` · ${nomEcurie(m, y.ecurie)}` : ' · libre'})</option>)}
          </select>
          <button class="btn" disabled={!cible} onClick={() => comparer(cible)}>Comparer ▸</button>
        </div>
      )}
    </div>
  );
}

/** D-249 : deux personnes côte à côte (écran séparé en deux), compétences comparées ligne à ligne. */
function Comparaison({ partie, a, b, fermer, nav }: { partie: Partie; a: string; b: string; fermer: () => void; nav: Navigation }) {
  const m = partie.monde, e = ecurieJoueur(m)!;
  const xs = [personne(m, a), personne(m, b)].filter((x): x is Personne => !!x);
  if (xs.length < 2) return null;
  const comps = [...new Set(xs.flatMap((x) => Object.keys(x.competences)))];
  const val = (x: Personne, k: string) => x.competences[k];
  return (
    <div class="carte comparaison">
      <div class="actions"><button class="btn" onClick={fermer}>← Fermer la comparaison</button></div>
      <table class="compact comparaison-table">
        <thead><tr><th></th>{xs.map((x) => <th key={x.id}><button class="lien-nom" onClick={() => nav.ouvrirPersonne(x.id)}>{nom(x)}</button><div class="muted petit">{poste(x.poste)} · {age(partie, x)} ans · {x.ecurie ? nomEcurie(m, x.ecurie) : 'libre'}</div></th>)}</tr></thead>
        <tbody>
          <tr><td>Niveau</td>{xs.map((x) => <td key={x.id} class="num">{Math.round(niveauMetier(x))}</td>)}</tr>
          <tr><td>Potentiel estimé</td>{xs.map((x) => { const est = potentielEstime(m, e.id, x); return <td key={x.id} class="num">{Math.round(est.centre)} ± {Math.round(est.demiLargeur)}</td>; })}</tr>
          <tr><td>Contrat</td>{xs.map((x) => { const c = contratEmploi(m, x.id); return <td key={x.id} class="petit">{c ? `${c.salaireMEUR} M€ jusqu’en ${c.fin}` : 'libre'}</td>; })}</tr>
          {comps.map((k) => {
            const v0 = val(xs[0]!, k), v1 = val(xs[1]!, k);
            return <tr key={k}><td>{LIB_COMPETENCES[k] ?? k}</td>{[v0, v1].map((v, i) => <td key={i} class={`num ${v !== undefined && (i === 0 ? v1 : v0) !== undefined && v > (i === 0 ? v1! : v0!) ? 'meilleur' : ''}`}>{v === undefined ? '—' : Math.round(v)}</td>)}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

/** D-341 : pilotes avec qui cet ingénieur de piste a déjà travaillé (synergie acquise, connue du paddock). */
function BinomesPasses({ m, x }: { m: Monde; x: Personne }) {
  const liste = (Object.values(table(m, TABLES.binomes)) as unknown as { pilote: string; ingenieur: string; synergie: number }[])
    .filter((b) => b.ingenieur === x.id && b.synergie > 0)
    .sort((a, b) => b.synergie - a.synergie || (a.pilote < b.pilote ? -1 : 1))
    .slice(0, 3);
  if (!liste.length) return null;
  return <p class="petit">A déjà travaillé avec {liste.map((b, i) => <span key={b.pilote}>{i ? ', ' : ''}<strong>{nom(personne(m, b.pilote))}</strong> ({palierSynergie(b.synergie)})</span>)}.</p>;
}

/** D-342 : mentorat entre coéquipiers pilotes (« Encadré par X », « Encadre Y »), recalculé depuis l'état comme le fait le moteur. */
function Mentorat({ m, x }: { m: Monde; x: Personne }) {
  if (!x.poste.startsWith('pilote') || x.statut !== 'actif' || !x.ecurie) return null;
  const equipe = (Object.values(table(m, TABLES.personnes)) as unknown as Personne[]).filter((p) => p.statut === 'actif' && p.ecurie === x.ecurie);
  const mt = mentorDe(m, x, equipe);
  const eleves = equipe.filter((p) => p.id !== x.id && p.poste.startsWith('pilote')).map((p) => ({ p, mt: mentorDe(m, p, equipe) })).filter((y) => y.mt?.mentor.id === x.id);
  if (!mt && !eleves.length) return null;
  return (
    <p class="petit">
      {mt && <>Encadré par <strong>{nom(mt.mentor)}</strong> (mentorat {palierMentorat(mt.intensite)}{mt.rivaux ? ', freiné par leur rivalité' : ''}). </>}
      {eleves.map((y) => <span key={y.p.id}>Encadre <strong>{nom(y.p)}</strong> (mentorat {palierMentorat(y.mt!.intensite)}). </span>)}
    </p>
  );
}
