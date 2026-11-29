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
  '#f9a825', '#ef6c00', '#212121', '#9e9e9e', '#ffffff'];
/** Couleurs de secours des écuries sans livrée (palette neutre, dans l'ordre des identifiants). */
const SECOURS = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff'];
export const LIBELLES_MOTIF: Record<MotifLivree, string> = {
  aucun: 'Uni', centrale: 'Bande centrale', laterales: 'Filets latéraux', chevron: 'Chevrons', deuxTons: 'Deux tons',
  vague: 'Vague', diagonale: 'Ventre sombre', pointe: 'Pointes',
};
/** Préréglages (inventés, aucune livrée réelle). */
export const PREREGLAGES: { nom: string; l: Omit<Livree, 'numeros' | 'casque'> }[] = [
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

/* ------------------------------------------------------------------ Vue de côté (silhouette 2022+) */

const CORPS = 'M70,238 C120,228 200,214 300,200 L400,186 L430,170 L540,166 C560,150 575,118 590,112 L640,112 C660,116 690,126 760,150 L860,176 L872,196 L860,214 L740,222 C700,228 640,236 600,238 L360,240 C300,242 200,244 70,244 Z';
const PONTON = 'M462,206 C478,186 560,178 640,182 C700,186 752,198 792,212 L772,228 C700,232 600,234 520,236 C490,236 468,228 462,216 Z';

/** Motifs de la vue de côté, en coordonnées du dessin (découpés à la carrosserie). */
function motifCote(m: MotifLivree, S: string, T: string) {
  switch (m) {
    case 'centrale': return <><path d="M0,206 L1000,178 L1000,194 L0,222 Z" fill={S} /><path d="M0,222 L1000,194 L1000,198 L0,226 Z" fill={T} /></>;
    case 'laterales': return <><path d="M0,198 L1000,170 L1000,176 L0,204 Z" fill={S} /><path d="M0,212 L1000,184 L1000,188 L0,216 Z" fill={T} /></>;
    case 'chevron': return <><path d="M110,262 L300,150 L345,150 L160,262 Z" fill={S} /><path d="M175,262 L360,150 L380,150 L198,262 Z" fill={T} /><path d="M640,262 L820,140 L862,140 L690,262 Z" fill={S} /></>;
    case 'deuxTons': return <><path d="M560,300 L640,90 L1000,90 L1000,300 Z" fill={S} /><path d="M548,300 L628,90 L640,90 L560,300 Z" fill={T} /></>;
    case 'vague': return <><path d="M330,300 C430,236 540,186 720,120 L1000,100 L1000,150 C800,168 640,214 470,300 Z" fill={S} /><path d="M470,300 C640,214 800,168 1000,150 L1000,160 C800,178 650,222 492,300 Z" fill={T} /></>;
    case 'diagonale': return <><path d="M0,236 L1000,200 L1000,300 L0,300 Z" fill={S} /><path d="M0,232 L1000,196 L1000,201 L0,237 Z" fill={T} /></>;
    case 'pointe': return <><path d="M0,190 L250,190 L320,300 L0,300 Z" fill={S} /><path d="M250,190 L262,190 L332,300 L320,300 Z" fill={T} /><path d="M790,90 L1000,90 L1000,300 L850,300 Z" fill={S} /></>;
    default: return null;
  }
}

function Roue({ cx, cy, r, id }: { cx: number; cy: number; r: number; id: string }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#16181c" />
      <circle cx={cx} cy={cy} r={r * 0.97} fill="none" stroke="#2b2e34" stroke-width={r * 0.06} />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke="#3a3e45" stroke-width={1.5} />
      <circle cx={cx} cy={cy} r={r * 0.86} fill="none" stroke="#d8dadd" stroke-width={2} stroke-dasharray={`${r * 0.9} ${r * 0.5}`} opacity={0.75} />
      <circle cx={cx} cy={cy} r={r * 0.62} fill={`url(#jante-${id})`} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => { const a = (k * Math.PI) / 5; return <line key={k} x1={cx + Math.cos(a) * r * 0.18} y1={cy + Math.sin(a) * r * 0.18} x2={cx + Math.cos(a) * r * 0.58} y2={cy + Math.sin(a) * r * 0.58} stroke="#4a4f57" stroke-width={2} />; })}
      <circle cx={cx} cy={cy} r={r * 0.16} fill="#0c0d10" stroke="#5a5f68" stroke-width={2} />
    </g>
  );
}

function VueCote({ livree, n, id, largeur }: { livree: Livree; n?: number; id: string; largeur: number }) {
  const { principale: P, secondaire: S, ailerons: G, casque: C, motif } = livree;
  const T = livree.tertiaire ?? S;
  return (
    <svg viewBox="20 84 920 200" width={largeur} role="img" aria-label="Voiture vue de côté" class="voiture-livree">
      <defs>
        <clipPath id={`corps-${id}`}><path d={CORPS} /><path d={PONTON} /></clipPath>
        <linearGradient id={`volume-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".45" /><stop offset=".38" stop-color="#fff" stop-opacity=".05" />
          <stop offset=".62" stop-color="#000" stop-opacity=".05" /><stop offset="1" stop-color="#000" stop-opacity=".45" />
        </linearGradient>
        <radialGradient id={`jante-${id}`}><stop offset="0" stop-color="#2a2d33" /><stop offset="1" stop-color="#111316" /></radialGradient>
        <radialGradient id={`ombre-${id}`} cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".45" /><stop offset="1" stop-color="#000" stop-opacity="0" /></radialGradient>
      </defs>
      <ellipse cx={500} cy={274} rx={470} ry={16} fill={`url(#ombre-${id})`} />
      {/* Aileron arrière, poutre et support */}
      <path d="M868,112 L878,112 L872,178 L864,178 Z" fill="#1c1e22" />
      <path d="M856,182 L914,178 L916,190 L858,194 Z" fill={G} />
      <path d="M862,92 L912,88 L918,208 L868,212 Z" fill={G} opacity={0.92} />
      <path d="M848,96 L922,90 L924,110 L850,114 Z" fill={G} /><path d="M848,96 L922,90 L922,95 L848,101 Z" fill="#fff" opacity={0.25} />
      {/* Fond plat */}
      <path d="M290,246 L884,234 L888,244 L292,254 Z" fill="#111316" /><path d="M290,246 L884,234 L884,236 L290,248 Z" fill="#555" opacity={0.6} />
      {/* Carrosserie, ponton, livrée, volume */}
      <path d={CORPS} fill={P} /><path d={PONTON} fill={P} />
      <g clip-path={`url(#corps-${id})`}>
        {motifCote(motif, S, T)}
        <rect x={0} y={80} width={1000} height={200} fill={`url(#volume-${id})`} />
        <path d="M462,206 C478,186 560,178 640,182 C700,186 752,198 792,212" fill="none" stroke="#000" stroke-opacity=".35" stroke-width={2} />
        <path d="M590,112 L640,112 C660,116 690,126 760,150 L860,176" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width={2} />
      </g>
      {/* Entrée du ponton, prise d'air, aileron de requin */}
      <path d="M466,204 C474,194 488,190 500,191 L498,216 C484,216 470,212 466,204 Z" fill="#0d0f12" />
      <ellipse cx={593} cy={122} rx={6} ry={9} fill="#0d0f12" />
      <path d="M642,112 L652,112 C700,128 780,150 852,174 L846,177 C780,158 700,138 642,120 Z" fill={P} /><path d="M642,112 L652,112 C700,128 780,150 852,174 L846,177 C780,158 700,138 642,120 Z" fill="#000" opacity={0.12} />
      {n !== undefined && <text x={720} y={168} font-size={26} font-weight={800} font-style="italic" fill={T} stroke="#000" stroke-opacity=".4" stroke-width={1} text-anchor="middle" transform="rotate(14 720 160)">{n}</text>}
      {/* Pilote, halo, rétroviseur */}
      <circle cx={498} cy={150} r={17} fill={C} /><path d="M498,140 A12,8 0 0 1 515,146 L515,155 A14,6 0 0 1 500,156 Z" fill="#0d0f12" /><circle cx={492} cy={144} r={5} fill="#fff" opacity={0.35} />
      <path d="M428,170 C444,138 474,126 520,128 C540,129 549,140 553,164" fill="none" stroke="#17191d" stroke-width={8} stroke-linecap="round" />
      <path d="M452,168 L447,148" stroke="#17191d" stroke-width={6} stroke-linecap="round" />
      <path d="M418,166 L436,162 L436,170 L420,172 Z" fill="#17191d" />
      {/* Aileron avant */}
      <path d="M40,252 L208,244 L214,256 L46,264 Z" fill={G} /><path d="M58,242 L192,236 L196,243 L60,249 Z" fill={G} opacity={0.85} />
      <path d="M34,232 L52,232 L58,266 L38,268 Z" fill="#17191d" />
      <Roue cx={800} cy={222} r={50} id={id} />
      <Roue cx={245} cy={226} r={46} id={id} />
    </svg>
  );
}

/* ------------------------------------------------------------------ Vue de dessus */

function motifDessus(m: MotifLivree, S: string, T: string) {
  switch (m) {
    case 'centrale': return <><rect x={0} y={72} width={400} height={16} fill={S} /><rect x={0} y={88} width={400} height={2} fill={T} /></>;
    case 'laterales': return <><rect x={0} y={60} width={400} height={5} fill={S} /><rect x={0} y={95} width={400} height={5} fill={S} /></>;
    case 'chevron': case 'pointe': return <><path d="M30,80 L150,40 L175,40 L70,80 L175,120 L150,120 Z" fill={S} /><path d="M300,40 L400,40 L400,120 L300,120 L340,80 Z" fill={m === 'pointe' ? S : T} /></>;
    case 'deuxTons': case 'diagonale': return <><rect x={210} y={0} width={200} height={160} fill={S} /><rect x={206} y={0} width={4} height={160} fill={T} /></>;
    case 'vague': return <><path d="M140,160 C200,100 250,60 400,40 L400,70 C280,80 230,120 190,160 Z" fill={S} /><path d="M140,0 C200,60 250,100 400,120 L400,90 C280,80 230,40 190,0 Z" fill={S} /></>;
    default: return null;
  }
}

function VueDessus({ livree, n, id, largeur }: { livree: Livree; n?: number; id: string; largeur: number }) {
  const { principale: P, secondaire: S, ailerons: G, casque: C, motif } = livree;
  const T = livree.tertiaire ?? S;
  const corps = 'M30,80 C40,70 70,68 110,66 L150,60 C170,44 200,42 230,46 L300,56 C330,60 352,66 360,80 C352,94 330,100 300,104 L230,114 C200,118 170,116 150,100 L110,94 C70,92 40,90 30,80 Z';
  return (
    <svg viewBox="0 0 400 160" width={largeur} role="img" aria-label="Voiture vue de dessus" class="voiture-livree">
      <defs>
        <clipPath id={`dessus-${id}`}><path d={corps} /></clipPath>
        <linearGradient id={`vd-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".3" /><stop offset=".5" stop-color="#fff" stop-opacity=".25" /><stop offset="1" stop-color="#000" stop-opacity=".3" /></linearGradient>
      </defs>
      {[[96, 22], [96, 112], [296, 18], [296, 112]].map(([x, y], i) => <rect key={i} x={x} y={y} width={44} height={i < 2 ? 26 : 30} rx={6} fill="#16181c" stroke="#3a3e45" stroke-width={1.5} />)}
      <rect x={8} y={34} width={22} height={92} rx={4} fill={G} />
      <rect x={360} y={42} width={30} height={76} rx={4} fill={G} />
      <path d={corps} fill={P} />
      <g clip-path={`url(#dessus-${id})`}>{motifDessus(motif, S, T)}<rect x={0} y={0} width={400} height={160} fill={`url(#vd-${id})`} /></g>
      <ellipse cx={205} cy={80} rx={26} ry={12} fill="#0d0f12" />
      <circle cx={203} cy={80} r={9} fill={C} />
      <path d="M185,80 C190,66 220,66 228,80 C220,94 190,94 185,80" fill="none" stroke="#17191d" stroke-width={4} />
      {n !== undefined && <text x={118} y={86} font-size={16} font-weight={800} fill={T} text-anchor="middle">{n}</text>}
    </svg>
  );
}

/** La monoplace dessinée : `vue` côté ou dessus ; `numero` : numéro affiché (le premier de la livrée par défaut). */
export function VoitureLivree({ livree, vue = 'cote', numero, largeur = 640 }: { livree: Livree; vue?: 'cote' | 'dessus'; numero?: number; largeur?: number }) {
  const id = `l${(compteur = (compteur + 1) % 1e6)}`;
  const n = numero ?? livree.numeros?.[0];
  return vue === 'dessus' ? <VueDessus livree={livree} n={n} id={id} largeur={largeur} /> : <VueCote livree={livree} n={n} id={id} largeur={largeur} />;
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

/** Éditeur de livrée : studio (aperçu en direct), styles à faire défiler, préréglages, 4 couleurs, casque, numéros, aléatoire. */
export function EditeurLivree({ livree, changer, vue, changerVue }: { livree: Livree; changer: (l: Livree) => void; vue: 'cote' | 'dessus'; changerVue: (v: 'cote' | 'dessus') => void }) {
  const maj = (x: Partial<Livree>) => changer({ ...livree, ...x });
  const num = livree.numeros ?? [21, 22];
  const i = MOTIFS_LIVREE.indexOf(livree.motif);
  const style = (d: number) => maj({ motif: MOTIFS_LIVREE[(i + d + MOTIFS_LIVREE.length) % MOTIFS_LIVREE.length]! });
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
      <div class="couleurs-livree">
        <CarteCouleur libelle="Primaire" valeur={livree.principale} changer={(c) => maj({ principale: c })} />
        <CarteCouleur libelle="Secondaire" valeur={livree.secondaire} changer={(c) => maj({ secondaire: c })} />
        <CarteCouleur libelle="Tertiaire" valeur={livree.tertiaire ?? livree.secondaire} changer={(c) => maj({ tertiaire: c })} />
        <CarteCouleur libelle="Garniture (ailerons)" valeur={livree.ailerons} changer={(c) => maj({ ailerons: c })} />
        <CarteCouleur libelle="Casque" valeur={livree.casque} changer={(c) => maj({ casque: c })} />
        <div class="carte-couleur">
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
