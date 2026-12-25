/** Phase 11 — écrans Actualités (articles, rumeurs, conférence de presse) et Archives (records, palmarès). */
import { ordF } from './libelles';
import { useEffect, useState } from 'preact/hooks';
import {
  decisionsEnAttente, type Ecurie, type Monde, type Personne,
  articles, calculerRecords, table, TABLES, chronologie, conferences, LIBELLES_QUESTIONS, LIBELLES_REPONSES, medias, nomArchive, texteArticle,
  type Article, type Media, type Palmares, type Saison,
} from '../../engine';
import { IMAGE_PAR_REPONSE } from '../../engine/balance/medias';
import { commander, ecurieJoueur, faitsVisibles, membres, nom, nomEcurie, personne, type Partie } from './partie';
import { ListeFaits, type Ecran, type Navigation } from './Jeu';
import { CATEGORIES_JUNIORS } from '../../engine/balance/juniors';
import { CarteBilan } from './Bilan';
import { dateJeu } from './dates';
import { useTelephone } from '../affichage';
import { Tuile, Tuiles } from './Tuiles';

/** Libellé d'une image publique (−100 à 100). */
export function libelleImage(v: number | undefined): string {
  const x = v ?? 0;
  if (x >= 25) return 'très appréciée';
  if (x >= 8) return 'appréciée';
  if (x > -8) return 'neutre';
  if (x > -25) return 'mal vue';
  return 'très mal vue';
}
export function Image({ v }: { v: number | undefined }) {
  const x = Math.round(v ?? 0);
  const c = x >= 8 ? 'var(--green)' : x <= -8 ? '#ff8a80' : 'var(--muted)';
  return <span style={{ color: c }}>{libelleImage(v)} ({x > 0 ? '+' : ''}{x})</span>;
}

/**
 * Porteur (02/12) : « ça devrait devenir gris une fois qu'on a lu le message ». Messages lus, propres à cette partie : retenus dans le
 * navigateur (confort d'affichage, aucun effet sur le jeu), bornés aux `LUS_MAX` derniers.
 */
const LUS_MAX = 600;
const cleLus = (p: Partie) => `apex-messages-lus|${p.emplacement ?? '1'}|${p.monde.joueur?.ecurie ?? ''}|${p.monde.joueur?.depuis.annee ?? ''}`;
function lireLus(p: Partie): string[] {
  try { const v = JSON.parse(localStorage.getItem(cleLus(p)) ?? '[]'); return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { return []; }
}
function ecrireLus(p: Partie, ids: string[]): void {
  try { localStorage.setItem(cleLus(p), JSON.stringify(ids.slice(-LUS_MAX))); } catch { /* stockage indisponible : valable pour cette visite */ }
}

const etoiles = (fiabilite: number) => '★'.repeat(Math.max(1, Math.round(fiabilite * 5))) + '☆'.repeat(5 - Math.max(1, Math.round(fiabilite * 5)));

/** Ce que chaque réponse risque (affiché avant de répondre). */
const RISQUES: Record<string, string> = {
  soutenir: 'Le pilote s’en souviendra ; vous vous engagez publiquement.',
  mettre_pression: 'Critique publique : le pilote s’en souviendra, votre image en pâtit.',
  viser_titre: 'Le conseil attendra au moins la 2e place du championnat cette saison.',
  prudence: 'Aucun engagement ; le conseil garde ses attentes habituelles.',
  assumer: 'Votre image se redresse un peu.',
  nier: 'Démentir abîme toujours un peu votre image.',
  attaquer_rival: 'Son team principal s’en souviendra.',
  respecter: 'Son team principal apprécie le geste.',
  critiquer_federation: 'Le président de la fédération s’en souviendra.',
  soutenir_federation: 'Le président de la fédération apprécie.',
  esquiver: 'Rien ne bouge.',
};

function ConferenceEnAttente({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [msg, setMsg] = useState<string | null>(null);
  const c = conferences(m, e.id)[0];
  if (!c) return msg ? <div class="carte retour" role="status">{msg}</div> : null;
  const sujet = c.sujet ? (personne(m, c.sujet) ? nom(personne(m, c.sujet)) : nomEcurie(m, c.sujet)) : null;
  return (
    <div class="carte attention">
      <h3>La presse vous interroge</h3>
      <p><strong>« {LIBELLES_QUESTIONS[c.question]} »</strong>{sujet ? <span class="muted"> ({sujet})</span> : null}</p>
      <p class="muted petit">Réponse attendue avant le {dateJeu(c.echeance)} ; sinon, le service de communication esquivera.</p>
      <ul class="liste-decisions">
        {c.options.map((o) => {
          const [ip] = IMAGE_PAR_REPONSE[o] ?? [0, 0];
          return (
            <li key={o} onClick={() => { const r = commander(partie, 'media.declaration', { conference: c.id, reponse: o }); setMsg(r.ok ? 'Déclaration faite : elle sera dans les journaux.' : `Impossible : ${(r as { motif: string }).motif}`); nav.rafraichir(); }}>
              <span class="etiquette">{ip > 0 ? 'image +' : ip < 0 ? 'image −' : 'neutre'}</span>
              <div><strong>{LIBELLES_REPONSES[o]}</strong><div class="muted petit">{RISQUES[o]}</div></div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * Un même fait repris par plusieurs médias n'apparaît qu'une fois, avec la liste des médias qui en parlent. Refonte du 29/11 : boîte de
 * messages, la liste à gauche, l'article choisi à droite (le premier par défaut).
 */
function ListeArticles({ liste, mediasParId }: { liste: Article[]; mediasParId: Map<string, Media> }) {
  const [choisi, setChoisi] = useState<string | null>(null);
  if (!liste.length) return <p class="muted">Aucun article pour l’instant.</p>;
  const groupes = new Map<string, Article[]>();
  for (const a of liste) (groupes.get(a.source) ?? groupes.set(a.source, []).get(a.source)!).push(a);
  const g = [...groupes.values()];
  const actif = g.find((x) => x[0]!.id === choisi) ?? g[0]!;
  const a = actif[0]!;
  const sources = actif.map((x) => mediasParId.get(x.media)).filter((x): x is Media => !!x);
  const principal = sources[0];
  const sigle = (n: string) => n.split(/\s+/).filter((x) => x.length > 2 || /^[A-Z]/.test(x)).map((x) => x[0]!.toUpperCase()).join('').slice(0, 4);
  const genre = (x: Article) => (x.genre === 'rumeur' ? 'Rumeur' : x.genre === 'scandale' ? 'Scandale' : x.genre === 'declaration' ? 'Déclaration' : x.genre === 'record' ? 'Record' : 'Fait');
  return (
    <div class="boite-messages">
      <ul class="boite-liste">
        {g.map((x) => {
          const y = x[0]!, md = mediasParId.get(y.media);
          return (
            <li key={y.id} class={`${y.id === a.id ? 'actif' : ''} ${y.importance >= 4 ? 'fort' : ''}`} onClick={() => setChoisi(y.id)}>
              <span class="boite-titre">{y.titre}</span>
              <span class="boite-meta"><span class="muted">De : {md?.nom ?? 'Presse'}{x.length > 1 ? ` (+${x.length - 1})` : ''}</span><span class={`boite-genre g-${y.genre}`}>{genre(y)}</span></span>
              <span class="muted petit">{dateJeu(y.date)}</span>
            </li>
          );
        })}
      </ul>
      <article class="boite-detail">
        <header class={`boite-source depeche ${principal?.type ?? 'reference'}`}>
          <span class="depeche-source"><span class="depeche-logo">{sigle(principal?.nom ?? 'Presse')}</span></span>
          <div><strong>{principal?.nom ?? 'Presse'}</strong><span class="muted petit"> · {genre(a)} · {dateJeu(a.date)}</span>
            <div class="petit">{sources.map((md, i) => <span key={md.id}>{i ? ', ' : ''}{md.nom} <span title="Fiabilité du média">{etoiles(md.fiabilite)}</span></span>)}</div></div>
        </header>
        <h3>{a.titre}</h3>
        {a.texte && texteArticle(a) !== a.titre && <p>{texteArticle(a)}</p>}
        {a.genre === 'rumeur' && <p class="muted petit">Une rumeur peut être vraie, exagérée ou fausse : fiez-vous à la fiabilité du média.</p>}
      </article>
    </div>
  );
}

/**
 * D-249 (porteur, 01/12 : « l'écran actualité est trop complexe : plutôt une boîte mail, avec une couleur et un affichage selon le type de
 * message ; une bande à gauche : rouge pour le bloquant, jaune pour les rumeurs, une autre pour l'interne, une autre pour l'actualité ;
 * les noms doivent être cliquables ») : une seule boîte, quatre types de messages, filtres en haut.
 */
type TypeMessage = 'bloquant' | 'interne' | 'rumeur' | 'monde';
interface Message { id: string; type: TypeMessage; titre: string; texte?: string; de: string; date: { annee: number; semaine: number }; sujets: string[]; importance: number; fiabilite?: number; vers?: Ecran; reprisPar?: string[] }
const LIB_TYPE: Record<TypeMessage, string> = { bloquant: 'À traiter', interne: 'Interne', rumeur: 'Rumeur', monde: 'Actualité' };
const rangDate = (d: { annee: number; semaine: number }) => d.annee * 100 + d.semaine;

/**
 * Messages de la boîte de réception, du plus récent au plus ancien (demandes à traiter en tête).
 * Porteur (02/12) : « un seul média doit envoyer le bilan de la course ». Plusieurs médias couvrent souvent le même fait (ce qui compte
 * dans le moteur pour l'exposition) ; dans la boîte, un fait n'apparaît qu'une fois, envoyé par le média le plus fiable, et les autres
 * sont cités en « Également repris par ».
 */
export function messagesBoite(m: Monde, ecurie: string): Message[] {
  const mediasParId = new Map(medias(m).map((x) => [x.id, x]));
  const msgs: Message[] = [];
  for (const d of decisionsEnAttente(m, ecurie).filter((x) => x.bloquante || x.urgente)) {
    msgs.push({ id: `dec-${d.type}-${d.titre}`, type: 'bloquant', titre: d.titre, texte: [d.detail, d.consequence].filter(Boolean).join(' '), de: 'Votre écurie', date: m.date, sujets: [d.personne].filter((x): x is string => !!x), importance: 5 });
  }
  for (const f of faitsVisibles(m, 'ecurie', 120)) {
    msgs.push({ id: f.id, type: 'interne', titre: f.texte ?? f.type, de: 'Votre écurie', date: f.date, sujets: f.acteurs.map((a) => a.id), importance: f.importance });
  }
  const parSource = new Map<string, Message>();
  for (const a of articles(m)) {
    const md = mediasParId.get(a.media);
    const x: Message = { id: a.id, type: a.genre === 'rumeur' ? 'rumeur' : 'monde', titre: a.titre, texte: a.texte ? texteArticle(a) : undefined, de: md?.nom ?? 'Presse', date: a.date, sujets: a.sujets, importance: a.importance, fiabilite: md?.fiabilite };
    const deja = a.source ? parSource.get(a.source) : undefined;
    if (!deja) { if (a.source) parSource.set(a.source, x); msgs.push(x); continue; }
    // Même fait : on garde le média le plus fiable (à égalité, le premier) ; les autres deviennent « également repris par ».
    if ((x.fiabilite ?? 0) > (deja.fiabilite ?? 0)) { const ancien = deja.de; Object.assign(deja, { id: x.id, de: x.de, fiabilite: x.fiabilite, texte: x.texte ?? deja.texte, reprisPar: [...(deja.reprisPar ?? []), ancien] }); }
    else deja.reprisPar = [...(deja.reprisPar ?? []), x.de];
  }
  return msgs.sort((a, b) => (a.type === 'bloquant' ? -1 : 0) - (b.type === 'bloquant' ? -1 : 0) || rangDate(b.date) - rangDate(a.date));
}

/** Nombre de messages non lus (pastille rouge de l'onglet Messages) ; les demandes « à traiter » comptent tant qu'elles ne sont pas traitées. */
export function nombreNonLus(p: Partie): number {
  const e = p.monde.joueur?.ecurie;
  if (!e) return 0;
  const lu = new Set(lireLus(p));
  return messagesBoite(p.monde, e).filter((x) => x.type === 'bloquant' || !lu.has(x.id)).length;
}

/** Texte dont les noms des personnes, écuries et championnats cités sont cliquables. */
export function TexteLie({ m, texte, sujets, nav }: { m: Monde; texte: string; sujets: string[]; nav: Navigation }) {
  const cibles: { mot: string; agir: () => void }[] = [];
  const ajouter = (id: string) => {
    const p = table(m, TABLES.personnes)[id] as unknown as Personne | undefined;
    if (p) { cibles.push({ mot: `${p.prenom} ${p.nom}`, agir: () => nav.ouvrirPersonne(p.id) }); cibles.push({ mot: p.nom, agir: () => nav.ouvrirPersonne(p.id) }); return; }
    const e = table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined;
    if (e) { const vers = () => nav.aller(e.id === m.joueur?.ecurie ? 'equipe' : 'championnat'); cibles.push({ mot: e.nom, agir: vers }); if (e.nomCourt !== e.nom) cibles.push({ mot: e.nomCourt, agir: vers }); }
  };
  for (const id of sujets) ajouter(id);
  // Championnats cités (catégories juniors, F1) : vers l'écran Championnat.
  for (const c of [...Object.values(CATEGORIES_JUNIORS).map((x) => x.libelle), 'Formule 1', 'championnat du monde']) if (texte.includes(c)) cibles.push({ mot: c, agir: () => nav.aller('championnat') });
  const tries = cibles.filter((c) => c.mot.length > 2).sort((a, b) => b.mot.length - a.mot.length);
  const morceaux: (string | { mot: string; agir: () => void })[] = [texte];
  for (const c of tries) {
    for (let i = 0; i < morceaux.length; i++) {
      const x = morceaux[i];
      if (typeof x !== 'string') continue;
      const k = x.indexOf(c.mot);
      if (k < 0) continue;
      morceaux.splice(i, 1, x.slice(0, k), { mot: c.mot, agir: c.agir }, x.slice(k + c.mot.length));
      i++;
    }
  }
  return <>{morceaux.map((x, i) => (typeof x === 'string' ? x : <button key={i} class="lien-nom" onClick={(ev) => { ev.stopPropagation(); x.agir(); }}>{x.mot}</button>))}</>;
}

export function EcranActualites({ partie, nav }: { partie: Partie; nav: Navigation }) {
  const m = partie.monde;
  const e = ecurieJoueur(m)!;
  const [filtre, setFiltre] = useState<TypeMessage | 'tous'>('tous');
  const [choisi, setChoisi] = useState<string | null>(null);
  const [lus, setLus] = useState<string[]>(() => lireLus(partie));
  // La pastille de l'onglet Messages (Jeu.tsx) relit les messages lus : on rafraîchit l'écran après chaque lecture.
  const marquer = (ids: string[]) => { setLus((l) => { const n = [...l.filter((x) => !ids.includes(x)), ...ids]; ecrireLus(partie, n); return n; }); nav.rafraichir(); };
  const tous = messagesBoite(m, e.id);
  const liste = (filtre === 'tous' ? tous : tous.filter((x) => x.type === filtre)).slice(0, 150);
  const actif = liste.find((x) => x.id === choisi) ?? liste[0];
  const compte = (t: TypeMessage) => tous.filter((x) => x.type === t).length;
  const lu = new Set(lus);
  const nonLus = liste.filter((x) => x.type !== 'bloquant' && !lu.has(x.id));
  // Le message ouvert est lu ; un message « à traiter » reste rouge tant qu'il n'est pas traité.
  useEffect(() => { if (actif && actif.type !== 'bloquant' && !lu.has(actif.id)) marquer([actif.id]); }, [actif?.id]);
  return (
    <>
      <ConferenceEnAttente partie={partie} nav={nav} />
      <div class="onglets">
        {([['tous', 'Tous'], ['bloquant', 'À traiter'], ['interne', 'Interne'], ['monde', 'Actualité'], ['rumeur', 'Rumeurs']] as const).map(([v, l]) => (
          <button key={v} class={`btn mail-filtre ${v} ${filtre === v ? 'actif' : ''}`} onClick={() => { setFiltre(v); setChoisi(null); }}>{l}{v !== 'tous' && compte(v) ? ` (${compte(v)})` : ''}</button>
        ))}
        {nonLus.length > 0 && <button class="btn petit" onClick={() => marquer(nonLus.map((x) => x.id))}>Tout marquer comme lu ({nonLus.length})</button>}
      </div>
      <div class="carte pleine">
        {!liste.length ? <p class="muted">Aucun message.</p> : (
          <div class="boite-messages">
            <ul class="boite-liste">
              {liste.map((x) => (
                <li key={x.id} class={`mail ${x.type} ${x.id === actif?.id ? 'actif' : ''} ${x.importance >= 4 ? 'fort' : ''} ${x.type !== 'bloquant' && lu.has(x.id) ? 'lu' : ''}`} onClick={() => setChoisi(x.id)} title={x.titre}>
                  {/* Porteur (11/12) : retour à la présentation d'avant, en plus grand : thème, expéditeur et date ; titre sur deux lignes ; début du message. */}
                  <span class="mail-tete"><span class={`mail-type ${x.type}`}>{LIB_TYPE[x.type]}</span><span class="mail-de">{x.de}</span><span class="mail-date">{dateJeu(x.date, false)}</span></span>
                  <span class="boite-titre">{x.titre}</span>
                  {x.texte && x.texte !== x.titre && <span class="mail-apercu">{x.texte}</span>}
                </li>
              ))}
            </ul>
            {actif && (
              <article class={`boite-detail mail-detail ${actif.type}`}>
                <p class="muted petit"><span class={`mail-type ${actif.type}`}>{LIB_TYPE[actif.type]}</span> · De : {actif.de}{actif.fiabilite ? <> · fiabilité {etoiles(actif.fiabilite)}</> : null} · {dateJeu(actif.date)}</p>
                <h3><TexteLie m={m} texte={actif.titre} sujets={actif.sujets} nav={nav} /></h3>
                {actif.texte && actif.texte !== actif.titre && <p><TexteLie m={m} texte={actif.texte} sujets={actif.sujets} nav={nav} /></p>}
                {actif.reprisPar?.length ? <p class="muted petit">Également repris par : {[...new Set(actif.reprisPar)].join(', ')}.</p> : null}
                {actif.type === 'rumeur' && <p class="muted petit">Une rumeur peut être vraie, exagérée ou fausse : fiez-vous à la fiabilité du média.</p>}
                {actif.type === 'bloquant' && <button class="btn principal" onClick={() => nav.aller('tableau')}>Traiter (tableau de bord) ▸</button>}
                {actif.sujets.length > 0 && <p class="petit muted">Cités : {actif.sujets.map((id, i) => <span key={id}>{i ? ', ' : ''}<TexteLie m={m} texte={nomSujet(m, id)} sujets={[id]} nav={nav} /></span>)}</p>}
              </article>
            )}
          </div>
        )}
      </div>
    </>
  );
}

function nomSujet(m: Monde, id: string): string {
  const p = table(m, TABLES.personnes)[id] as unknown as Personne | undefined;
  if (p) return `${p.prenom} ${p.nom}`;
  return (table(m, TABLES.ecuries)[id] as unknown as Ecurie | undefined)?.nom ?? id;
}

export function EcranArchives({ partie }: { partie: Partie }) {
  const m = partie.monde;
  const e = ecurieJoueur(m);
  const telephone = useTelephone();
  const [vue, setVue] = useState<'palmares' | 'records' | 'image' | 'bilans'>('palmares');
  const records = calculerRecords(m);
  // 12/12/2026 : chiffres clés en tuiles, palmarès en lignes aux couleurs des écuries, records en cartes, image en barres.
  const palm = (Object.values(table(m, TABLES.palmares)) as unknown as Palmares[]).sort((a, b) => b.saison - a.saison);
  const couleur = (id: string) => (table(m, TABLES.ecuries)[id] as unknown as { livree?: { principale: string } } | undefined)?.livree?.principale ?? 'var(--line)';
  const saisonsFinies = (Object.values(table(m, TABLES.saisons)) as unknown as Saison[]).filter((s) => s.termine);
  const anneesJoueur = saisonsFinies.filter((s) => m.joueur && s.annee >= m.joueur.depuis.annee).sort((a, b) => b.annee - a.annee);
  const ecuriesActives = (Object.values(table(m, TABLES.ecuries)) as unknown as Ecurie[]).filter((x) => x.statut === 'active');

  const blocChiffres = (() => {
    const dernier = palm[0];
    const titresC = e ? palm.filter((x) => x.championConstructeurs === e.id).length : 0;
    const titresP = e ? palm.filter((x) => x.ecurieChampionPilote === e.id).length : 0;
    const rangs = e ? anneesJoueur.map((s) => s.constructeurs.findIndex((c) => c.ecurie === e.id) + 1).filter((r) => r > 0) : [];
    const meilleur = rangs.length ? Math.min(...rangs) : 0;
    const parImage = [...ecuriesActives].sort((a, b) => (b.image ?? 0) - (a.image ?? 0));
    const rangImage = e ? 1 + parImage.filter((x) => Math.round(x.image ?? 0) > Math.round(e.image ?? 0)).length : 0; // à égalité, même rang
    const img = Math.round(e?.image ?? 0);
    return (
      <Tuiles>
        <Tuile titre="Champion en titre" valeur={dernier ? nomArchive(m, dernier.championPilote) : '—'} ton="neutre" sous={dernier ? `${nomArchive(m, dernier.ecurieChampionPilote)}, ${dernier.saison}` : ''} onClick={() => setVue('palmares')} />
        <Tuile titre="Nos titres" valeur={`${titresC} constr. · ${titresP} pil.`} ton={titresC + titresP > 0 ? 'bon' : 'neutre'} sous={`depuis ${palm.at(-1)?.saison ?? 2010}`} onClick={() => setVue('palmares')} />
        <Tuile titre="Saisons à la tête" valeur={String(anneesJoueur.length)} ton="neutre" sous={meilleur ? `meilleur classement : ${meilleur === 1 ? '1re' : `${meilleur}e`}` : 'aucune terminée'} onClick={() => setVue('bilans')} />
        <Tuile titre="Notre image" valeur={rangImage ? `${ordF(rangImage)} / ${parImage.length}` : '—'} ton={img >= 8 ? 'bon' : img <= -8 ? 'mauvais' : 'neutre'} sous={libelleImage(e?.image)} onClick={() => setVue('image')} />
      </Tuiles>
    );
  })();

  const blocTitres = (() => {
    const compte = new Map<string, number>();
    for (const x of palm) compte.set(x.championConstructeurs, (compte.get(x.championConstructeurs) ?? 0) + 1);
    const liste = [...compte.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, 6);
    const max = Math.max(1, ...liste.map((x) => x[1]));
    if (!liste.length) return null;
    return (
      <div class="carte">
        <h3>Titres constructeurs par écurie</h3>
        <ul class="classement">
          {liste.map(([id, n]) => (
            <li key={id} class={id === e?.id ? 'moi' : ''} style={{ borderLeftColor: couleur(id) }}>
              <div class="cl-corps">
                <div class="cl-ligne"><strong>{nomArchive(m, id)}</strong><span>{n} {n > 1 ? 'titres' : 'titre'}</span></div>
                <div class="cl-barre"><span style={{ width: `${(100 * n) / max}%`, background: couleur(id) }} /></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    );
  })();

  const blocPalmares = (
    <div class="carte">
      <h3>Palmarès</h3>
      {!palm.length ? <p class="muted">Pas encore de palmarès.</p> : (
        <ul class="classement">
          {palm.map((x) => (
            <li key={x.saison} class={x.championConstructeurs === e?.id || x.ecurieChampionPilote === e?.id ? 'moi' : ''} style={{ borderLeftColor: couleur(x.championConstructeurs) }}>
              <span class="cl-rang cl-annee">{x.saison}</span>
              <div class="cl-corps">
                <div class="cl-ligne"><strong>{nomArchive(m, x.championPilote)}</strong><span class="muted petit">{nomArchive(m, x.ecurieChampionPilote)}</span></div>
                <div class="cl-ligne petit"><span>Constructeurs : <strong>{nomArchive(m, x.championConstructeurs)}</strong></span></div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const unite = (id: string) => (id === 'rec_jeune_champion' ? ' ans' : '');
  const blocRecords = (
    <div class="carte">
      <h3>Records</h3>
      <p class="muted petit">Titres depuis 2010 (données réelles altérées) ; victoires et podiums depuis 2027 (les données n’en ont pas avant).</p>
      <div class="grille-records">
        {records.map((r) => (
          <div key={r.id} class={`record ${r.detenteur === e?.id ? 'moi' : ''}`}>
            <div class="record-valeur">{r.valeur}{unite(r.id)}</div>
            <div class="record-libelle">{r.libelle}</div>
            <div class="petit"><strong>{nomArchive(m, r.detenteur)}</strong>{r.depuis ? <span class="muted"> · depuis {r.depuis}</span> : null}</div>
          </div>
        ))}
      </div>
    </div>
  );

  const blocImage = (() => {
    const liste = [...ecuriesActives].sort((a, b) => (b.image ?? 0) - (a.image ?? 0));
    const max = Math.max(1, ...liste.map((x) => Math.abs(x.image ?? 0)));
    return (
      <div class="carte">
        <h3>Image publique des écuries</h3>
        <p class="muted petit">De −100 à +100. L’image pèse sur les sponsors, la patience du conseil, l’attrait pour les candidats et la valeur commerciale des pilotes.</p>
        <ul class="classement">
          {liste.map((x, i) => {
            const v = Math.round(x.image ?? 0);
            return (
              <li key={x.id} class={x.id === e?.id ? 'moi' : ''} style={{ borderLeftColor: couleur(x.id) }}>
                <span class="cl-rang">{i + 1}</span>
                <div class="cl-corps">
                  <div class="cl-ligne"><strong>{x.nom}</strong><Image v={x.image} /></div>
                  <div class="image-barre"><span class={v >= 0 ? 'positif' : 'negatif'} style={{ width: `${(50 * Math.abs(v)) / max}%` }} /></div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  })();

  const blocBilans = e && anneesJoueur.length
    ? <>{anneesJoueur.map((s) => <CarteBilan key={s.annee} m={m} annee={s.annee} ecurie={e} />)}</>
    : <div class="carte"><p class="muted">Aucune saison terminée à la tête de l’écurie pour l’instant.</p></div>;

  const onglets = (
    <div class="onglets">
      {([['palmares', 'Palmarès'], ['records', 'Records'], ['image', 'Image'], ['bilans', 'Nos saisons']] as const).map(([v, l]) => (
        <button key={v} class={`btn ${vue === v ? 'actif' : ''}`} onClick={() => setVue(v)}>{l}</button>
      ))}
    </div>
  );
  const blocVue = vue === 'palmares' ? blocPalmares : vue === 'records' ? blocRecords : vue === 'image' ? blocImage : blocBilans;
  if (telephone) return (
    <div class="tel-deux-colonnes">
      <div class="tel-liste">{onglets}{blocVue}</div>
      <div class="tel-detail">{blocChiffres}{blocTitres}</div>
    </div>
  );
  return (
    <>
      {blocChiffres}
      {onglets}
      {vue === 'bilans' ? blocBilans : <div class="grille" style={{ alignItems: 'start' }}>{blocVue}{vue === 'palmares' && blocTitres}</div>}
    </>
  );
}
