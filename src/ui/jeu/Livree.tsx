/**
 * D-214 (fiche docs/systemes/fiche-menu-personnalisation.md), refonte du 29/11 (porteur : « un truc comme les jeux de gestion du genre ») —
 * livrée de la voiture : monoplace moderne dessinée en vectoriel (SVG) avec volumes (dégradés), roues détaillées, fond « studio » ;
 * 8 styles de livrée à faire défiler, 4 couleurs (primaire, secondaire, tertiaire, garniture), préréglages, peinture aléatoire.
 * Affichage seulement : aucune formule du moteur ne lit la livrée.
 */
import { useState } from 'preact/hooks';
import type { Ecurie, Livree, MotifLivree } from '../../engine';
import { MOTIFS_LIVREE } from '../../engine';

/** Palette rapide (12 couleurs) ; le sélecteur libre permet toutes les autres. */
export const PALETTE_LIVREE = ['#c62828', '#e8505b', '#ad1457', '#6a1b9a', '#283593', '#1565c0', '#00acc1', '#6fd3c0', '#2e7d32',
  '#f9a825', '#ef6c00', '#c6f432', '#212121', '#9e9e9e', '#ffffff'];
/** Couleurs de secours des écuries sans livrée (palette neutre, dans l'ordre des identifiants). */
const SECOURS = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff'];
export const LIBELLES_MOTIF: Record<MotifLivree, string> = {
  aucun: 'Uni', centrale: 'Bande centrale', laterales: 'Filets latéraux', chevron: 'Chevrons', deuxTons: 'Deux tons',
  vague: 'Vague', diagonale: 'Ventre sombre', pointe: 'Pointes',
};
/** Préréglages (inventés, aucune livrée réelle). */
export const PREREGLAGES: { nom: string; l: Omit<Livree, 'numeros' | 'casque'> }[] = [
  { nom: 'APEX', l: { principale: '#f2f3f4', secondaire: '#c6f432', tertiaire: '#111214', ailerons: '#111214', motif: 'laterales' } },
  { nom: 'Rouge course', l: { principale: '#c62828', secondaire: '#ffffff', tertiaire: '#212121', ailerons: '#212121', motif: 'vague' } },
  { nom: 'Nuit', l: { principale: '#14213d', secondaire: '#00acc1', tertiaire: '#ffffff', ailerons: '#0b0f1a', motif: 'diagonale' } },
  { nom: 'Menthe', l: { principale: '#6fd3c0', secondaire: '#212121', tertiaire: '#ffffff', ailerons: '#6fd3c0', motif: 'deuxTons' } },
  { nom: 'Corail', l: { principale: '#e8505b', secondaire: '#6a1b9a', tertiaire: '#212121', ailerons: '#2e7d32', motif: 'vague' } },
  { nom: 'Argent', l: { principale: '#9e9e9e', secondaire: '#212121', tertiaire: '#00acc1', ailerons: '#212121', motif: 'pointe' } },
  { nom: 'Soleil', l: { principale: '#f9a825', secondaire: '#1565c0', tertiaire: '#ffffff', ailerons: '#1565c0', motif: 'centrale' } },
  { nom: 'Forêt', l: { principale: '#2e7d32', secondaire: '#ffffff', tertiaire: '#f9a825', ailerons: '#1b1b1b', motif: 'chevron' } },
  { nom: 'Orange', l: { principale: '#ef6c00', secondaire: '#283593', tertiaire: '#ffffff', ailerons: '#283593', motif: 'laterales' } },
];

export function livreeDefaut(e?: Ecurie): Livree {
  const l = e?.livree;
  return { principale: l?.principale ?? '#1565c0', secondaire: l?.secondaire ?? '#ffffff', tertiaire: l?.tertiaire ?? '#212121', ailerons: l?.ailerons ?? l?.secondaire ?? '#212121', motif: l?.motif ?? 'vague', casque: l?.casque ?? '#f9a825', numeros: l?.numeros ?? [21, 22] };
}

/**
 * Porteur (01/12, puis 09/12) : par défaut, la voiture créée en début de partie ressemble à celle de l'écran d'accueil (aujourd'hui
 * blanche, vert citron et noire) ; on peut toujours la personnaliser.
 */
export function livreeAccueil(e?: Ecurie): Livree {
  // Porteur (09/12) : la voiture de l'accueil, blanche, vert citron et noire (préréglage « APEX »).
  return { ...PREREGLAGES[0]!.l, casque: '#c6f432', numeros: e?.livree?.numeros ?? [21, 22] };
}

/** Couleur principale d'une écurie (sa livrée, ou une couleur neutre stable). */
export function couleurEcurie(e: Ecurie, rang = 0): string {
  return e.livree?.principale ?? SECOURS[Math.abs(rang) % SECOURS.length]!;
}

/** Peinture aléatoire (interface seulement : le hasard du navigateur n'entre pas dans le moteur). */
export function livreeAleatoire(l: Livree): Livree {
  const pioche = () => PALETTE_LIVREE[Math.floor(Math.random() * PALETTE_LIVREE.length)]!;
  let p = pioche(), s = pioche();
  while (tropProches(p, s)) s = pioche();
  return { ...l, principale: p, secondaire: s, tertiaire: pioche(), ailerons: Math.random() < 0.5 ? s : '#212121', motif: MOTIFS_LIVREE[Math.floor(Math.random() * MOTIFS_LIVREE.length)]! };
}

let compteur = 0;

/* ------------------------------------------------------------------ Rendu à partir des images (29/11)
 * Voiture blanche rendue en 3D (images générées par le porteur, sans logo) : la carrosserie blanche est coloriée en « multiplication »
 * (les reflets et les ombres restent), les ailerons en carbone sont teintés par la garniture (« écran »), les pièces sombres restent sombres.
 * Masques (`*-masque.png` : carrosserie blanche ; `*-garniture.png` : ailerons) calculés une fois depuis les images. */

const IMAGES = {
  cote: { base: 'profil', l: 1400, h: 368 },
  dessus: { base: 'dessus', l: 560, h: 1419 },
} as const;
const url = (f: string) => `${import.meta.env.BASE_URL}images/voiture/${f}`;

/** Motifs, en coordonnées de chaque image (calés sur la forme de la voiture). */
function motif(vue: 'cote' | 'dessus', m: MotifLivree, S: string, T: string) {
  if (vue === 'cote') switch (m) {
    case 'centrale': return <><path d="M0,250 L600,186 L1400,156 L1400,186 L600,216 L0,280 Z" fill={S} /><path d="M0,280 L600,216 L1400,186 L1400,194 L600,224 L0,288 Z" fill={T} /></>;
    case 'laterales': return <><path d="M0,226 L600,162 L1400,132 L1400,140 L600,170 L0,234 Z" fill={S} /><path d="M0,262 L600,198 L1400,168 L1400,174 L600,204 L0,268 Z" fill={T} /></>;
    case 'chevron': return <><path d="M120,368 L380,100 L440,100 L180,368 Z" fill={S} /><path d="M196,368 L456,100 L478,100 L218,368 Z" fill={T} /><path d="M880,368 L1060,30 L1120,30 L940,368 Z" fill={S} /></>;
    case 'deuxTons': return <><path d="M760,368 L880,0 L1400,0 L1400,368 Z" fill={S} /><path d="M744,368 L864,0 L880,0 L760,368 Z" fill={T} /></>;
    case 'vague': return <><path d="M380,368 C560,250 760,150 1150,80 L1400,80 L1400,170 C1060,190 860,260 660,368 Z" fill={S} /><path d="M660,368 C860,260 1060,190 1400,170 L1400,184 C1060,204 870,274 684,368 Z" fill={T} /></>;
    case 'diagonale': return <><path d="M0,282 L600,236 L1400,214 L1400,368 L0,368 Z" fill={S} /><path d="M0,274 L600,228 L1400,206 L1400,214 L600,236 L0,282 Z" fill={T} /></>;
    case 'pointe': return <><path d="M0,120 L300,120 L380,368 L0,368 Z" fill={S} /><path d="M300,120 L316,120 L396,368 L380,368 Z" fill={T} /><path d="M1020,0 L1400,0 L1400,368 L1100,368 Z" fill={S} /></>;
    default: return null;
  }
  switch (m) {
    case 'centrale': return <><rect x={258} y={0} width={44} height={1419} fill={S} /><rect x={252} y={0} width={6} height={1419} fill={T} /><rect x={302} y={0} width={6} height={1419} fill={T} /></>;
    case 'laterales': return <><rect x={222} y={0} width={10} height={1419} fill={S} /><rect x={328} y={0} width={10} height={1419} fill={S} /></>;
    case 'chevron': return <><path d="M280,260 L110,560 L170,560 L280,360 L390,560 L450,560 Z" fill={S} /><path d="M280,760 L110,1060 L170,1060 L280,860 L390,1060 L450,1060 Z" fill={T} /></>;
    case 'deuxTons': return <><rect x={0} y={800} width={560} height={619} fill={S} /><rect x={0} y={790} width={560} height={10} fill={T} /></>;
    case 'vague': return <><path d="M0,700 C200,640 380,560 560,420 L560,560 C380,700 200,780 0,840 Z" fill={S} /><path d="M0,840 C200,780 380,700 560,560 L560,580 C380,720 200,800 0,860 Z" fill={T} /></>;
    case 'diagonale': return <><rect x={0} y={0} width={228} height={1419} fill={S} /><rect x={332} y={0} width={228} height={1419} fill={S} /></>;
    case 'pointe': return <><rect x={0} y={0} width={560} height={420} fill={S} /><rect x={0} y={420} width={560} height={10} fill={T} /><rect x={0} y={1120} width={560} height={299} fill={S} /></>;
    default: return null;
  }
}

/** La monoplace : `vue` côté ou dessus ; `numero` : numéro affiché (le premier de la livrée par défaut). */
export function VoitureLivree({ livree, vue = 'cote', numero, largeur = 640, imbrique }: { livree: Livree; vue?: 'cote' | 'dessus'; numero?: number; largeur?: number; /** Dans un autre dessin : position et taille dans ses coordonnées. */ imbrique?: { x: number; y: number; l: number; h: number } }) {
  const id = `l${(compteur = (compteur + 1) % 1e6)}`;
  const n = numero ?? livree.numeros?.[0];
  const I = IMAGES[vue];
  const { principale: P, secondaire: S, ailerons: G } = livree;
  const T = livree.tertiaire ?? S;
  return (
    <svg viewBox={`0 0 ${I.l} ${I.h}`} {...(imbrique ? { x: imbrique.x, y: imbrique.y, width: imbrique.l, height: imbrique.h } : { width: largeur })} role="img" aria-label={vue === 'cote' ? 'Voiture vue de côté' : 'Voiture vue de dessus'} class={`voiture-livree vue-${vue}`}>
      <defs>
        <mask id={`m-${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={I.l} height={I.h}><image href={url(`${I.base}-masque.png`)} width={I.l} height={I.h} /></mask>
        <mask id={`g-${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={I.l} height={I.h}><image href={url(`${I.base}-garniture.png`)} width={I.l} height={I.h} /></mask>
      </defs>
      {vue === 'cote' && <ellipse cx={I.l / 2} cy={I.h - 12} rx={I.l * 0.46} ry={14} fill="#000" opacity={0.22} />}
      <image href={url(`${I.base}.webp`)} width={I.l} height={I.h} />
      <g mask={`url(#m-${id})`} style={{ mixBlendMode: 'multiply' }}>
        <rect width={I.l} height={I.h} fill={P} />
        {motif(vue, livree.motif, S, T)}
      </g>
      <g mask={`url(#g-${id})`} style={{ mixBlendMode: 'screen' }}><rect width={I.l} height={I.h} fill={G} opacity={0.85} /></g>
      {n !== undefined && (vue === 'cote'
        ? <g mask={`url(#m-${id})`}><text x={985} y={232} font-size={64} font-weight={800} font-style="italic" fill={T} opacity={0.92} text-anchor="middle">{n}</text></g>
        : <g mask={`url(#m-${id})`}><text x={280} y={1180} font-size={70} font-weight={800} fill={T} opacity={0.92} text-anchor="middle">{n}</text></g>)}
    </svg>
  );
}

/** Deux couleurs trop proches : le motif ne se verra pas (distance simple dans l'espace rouge-vert-bleu). */
export function tropProches(a: string, b: string): boolean {
  const c = (h: string) => [1, 3, 5].map((i) => Number.parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!) < SEUIL_PROCHES;
}
const SEUIL_PROCHES = 60;

/** Une couleur : grande pastille (ouvre le sélecteur libre) et palette rapide. */
function CarteCouleur({ libelle, valeur, changer }: { libelle: string; valeur: string; changer: (c: string) => void }) {
  return (
    <div class="carte-couleur">
      <span class="petit">{libelle}</span>
      <label class="grande-pastille" style={{ background: valeur }}>
        <input type="color" value={valeur} aria-label={`${libelle} : choisir une couleur`} onInput={(x) => changer((x.target as HTMLInputElement).value)} />
        <span aria-hidden="true">✎</span>
      </label>
      <div class="pastilles">{PALETTE_LIVREE.map((c) => <button key={c} type="button" class={`pastille ${valeur.toLowerCase() === c ? 'actif' : ''}`} style={{ background: c }} aria-label={`${libelle} ${c}`} onClick={() => changer(c)} />)}</div>
    </div>
  );
}

type PartieLivree = 'principale' | 'secondaire' | 'tertiaire' | 'ailerons' | 'casque';
const PARTIES: { cle: PartieLivree; lib: string }[] = [
  { cle: 'principale', lib: 'Primaire' }, { cle: 'secondaire', lib: 'Secondaire' }, { cle: 'tertiaire', lib: 'Tertiaire' },
  { cle: 'ailerons', lib: 'Garniture' }, { cle: 'casque', lib: 'Casque' },
];

/** Éditeur de livrée : studio (aperçu en direct), styles à faire défiler, préréglages, 4 couleurs, casque, numéros, aléatoire. */
export function EditeurLivree({ livree, changer, vue, changerVue }: { livree: Livree; changer: (l: Livree) => void; vue: 'cote' | 'dessus'; changerVue: (v: 'cote' | 'dessus') => void }) {
  const maj = (x: Partial<Livree>) => changer({ ...livree, ...x });
  const num = livree.numeros ?? [21, 22];
  const i = MOTIFS_LIVREE.indexOf(livree.motif);
  const style = (d: number) => maj({ motif: MOTIFS_LIVREE[(i + d + MOTIFS_LIVREE.length) % MOTIFS_LIVREE.length]! });
  const [partie, setPartie] = useState<PartieLivree>('principale');
  const couleurDe = (k: PartieLivree) => (k === 'tertiaire' ? livree.tertiaire ?? livree.secondaire : livree[k]);
  return (
    <div class="editeur-livree">
      <div class="colonne-studio">
      <div class="studio">
        <VoitureLivree livree={livree} vue={vue} />
        <div class="barre-studio">
          <div class="defileur" role="group" aria-label="Style de livrée">
            <span class="petit">Style</span>
            <button type="button" class="rond" aria-label="Style précédent" onClick={() => style(-1)}>‹</button>
            <strong>{LIBELLES_MOTIF[livree.motif]}</strong> <span class="muted petit">{i + 1}/{MOTIFS_LIVREE.length}</span>
            <button type="button" class="rond" aria-label="Style suivant" onClick={() => style(1)}>›</button>
          </div>
          <div class="defileur">
            <button type="button" class={`btn petit ${vue === 'cote' ? 'principal' : ''}`} onClick={() => changerVue('cote')}>Côté</button>
            <button type="button" class={`btn petit ${vue === 'dessus' ? 'principal' : ''}`} onClick={() => changerVue('dessus')}>Dessus</button>
            <button type="button" class="btn petit principal" onClick={() => changer(livreeAleatoire(livree))}>Aléatoire</button>
          </div>
        </div>
        {livree.motif !== 'aucun' && tropProches(livree.principale, livree.secondaire) && <p class="petit avertissement-studio">Primaire et secondaire très proches : le style se verra à peine.</p>}
      </div>
      <div class="prereglages" role="group" aria-label="Préréglages">
        <span class="petit">Préréglages</span>
        {PREREGLAGES.map((p) => <button key={p.nom} type="button" class="prereglage" title={p.nom} onClick={() => maj({ ...p.l })}><span style={{ background: p.l.principale }} /><span style={{ background: p.l.secondaire }} /><span style={{ background: p.l.tertiaire }} /></button>)}
      </div>
      </div>
      {/* Porteur (09/12) : une seule palette à la fois (on choisit la partie à peindre), pour que l'éditeur tienne sur un écran de
          téléphone sans faire défiler. */}
      <div class="couleurs-livree">
        <div class="choix-partie" role="tablist" aria-label="Partie à peindre">
          {PARTIES.map((x) => (
            <button key={x.cle} type="button" role="tab" aria-selected={partie === x.cle} class={`puce-partie ${partie === x.cle ? 'actif' : ''}`} onClick={() => setPartie(x.cle)}>
              <span class="pastille" style={{ background: couleurDe(x.cle) }} />{x.lib}
            </button>
          ))}
        </div>
        <CarteCouleur libelle={PARTIES.find((x) => x.cle === partie)!.lib} valeur={couleurDe(partie)} changer={(c) => maj({ [partie]: c })} />
        <div class="carte-couleur numeros-livree">
          <span class="petit">Numéros</span>
          <div class="numeros">
            {[0, 1].map((k) => <input key={k} class="num" type="number" min={2} max={99} aria-label={`Numéro de la voiture ${k + 1}`} value={num[k]} onInput={(x) => { const v = Math.round(Number((x.target as HTMLInputElement).value) || 0); const nn: [number, number] = [num[0], num[1]]; nn[k] = v; maj({ numeros: nn }); }} />)}
          </div>
        </div>
      </div>
    </div>
  );
}

/** D-214 : modifier le nom et la livrée en cours de partie (même commande commune que la création). */
export function CartePersonnalisation({ ecurie, envoyer }: { ecurie: Ecurie; envoyer: (prm: Record<string, unknown>) => { ok: boolean; motif?: string } }) {
  const [ouvert, setOuvert] = useState(false);
  const [livree, setLivree] = useState<Livree>(() => livreeDefaut(ecurie));
  const [vue, setVue] = useState<'cote' | 'dessus'>('cote');
  const [nomE, setNomE] = useState(ecurie.nom);
  const [court, setCourt] = useState(ecurie.nomCourt);
  const [msg, setMsg] = useState<string | null>(null);
  const valider = () => {
    const prm: Record<string, unknown> = { ecurie: ecurie.id, livree };
    if (nomE.trim() !== ecurie.nom) prm['nom'] = nomE;
    if (court.trim() !== ecurie.nomCourt) prm['nomCourt'] = court;
    const r = envoyer(prm);
    setMsg(r.ok ? 'Écurie mise à jour.' : `Refusé : ${r.motif}`);
  };
  return (
    <div class="carte">
      <h3>Nom et livrée</h3>
      <VoitureLivree livree={ecurie.livree ?? livree} vue="cote" largeur={300} />
      {!ouvert && <button class="btn" onClick={() => setOuvert(true)}>Modifier</button>}
      {ouvert && (
        <>
          <div class="ligne-champs">
            <label class="champ">Nom de l’écurie <input value={nomE} maxLength={30} onInput={(x) => setNomE((x.target as HTMLInputElement).value)} /></label>
            <label class="champ">Nom court <input value={court} maxLength={12} onInput={(x) => setCourt((x.target as HTMLInputElement).value)} /></label>
          </div>
          <EditeurLivree livree={livree} changer={setLivree} vue={vue} changerVue={setVue} />
          <div class="actions"><button class="btn principal" onClick={valider}>Enregistrer</button><button class="btn" onClick={() => setOuvert(false)}>Fermer</button></div>
        </>
      )}
      {msg && <p class="petit" role="status">{msg}</p>}
    </div>
  );
}
