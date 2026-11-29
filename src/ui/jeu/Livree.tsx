/**
 * D-214 (fiche docs/systemes/fiche-menu-personnalisation.md) — livrée de la voiture : monoplace dessinée en vectoriel (SVG), zones
 * coloriées en direct (carrosserie, motif, ailerons, numéro, casque), vue de côté ou de dessus ; éditeur de livrée. Affichage seulement.
 */
import { useState } from 'preact/hooks';
import type { Ecurie, Livree, MotifLivree } from '../../engine';
import { MOTIFS_LIVREE } from '../../engine';

/** Palette proposée (16 couleurs) ; le sélecteur libre permet toutes les autres. */
export const PALETTE_LIVREE = ['#c62828', '#ad1457', '#6a1b9a', '#283593', '#1565c0', '#0097a7', '#00897b', '#2e7d32',
  '#9e9d24', '#f9a825', '#ef6c00', '#4e342e', '#212121', '#757575', '#eceff1', '#ffffff'];
/** Couleurs de secours des écuries sans livrée (palette neutre, dans l'ordre des identifiants). */
const SECOURS = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff'];
export const LIBELLES_MOTIF: Record<MotifLivree, string> = { aucun: 'Aucun', centrale: 'Bande centrale', laterales: 'Bandes latérales', chevron: 'Chevron', deuxTons: 'Deux tons' };

export function livreeDefaut(e?: Ecurie): Livree {
  const l = e?.livree;
  return { principale: l?.principale ?? '#1565c0', secondaire: l?.secondaire ?? '#ffffff', ailerons: l?.ailerons ?? l?.secondaire ?? '#212121', motif: l?.motif ?? 'centrale', casque: l?.casque ?? '#f9a825', numeros: l?.numeros ?? [21, 22] };
}

/** Couleur principale d'une écurie (sa livrée, ou une couleur neutre stable). */
export function couleurEcurie(e: Ecurie, rang = 0): string {
  return e.livree?.principale ?? SECOURS[Math.abs(rang) % SECOURS.length]!;
}

let compteur = 0;

/** La monoplace dessinée : `vue` côté ou dessus ; `numero` : numéro affiché (le premier de la livrée par défaut). */
export function VoitureLivree({ livree, vue = 'cote', numero, largeur = 480 }: { livree: Livree; vue?: 'cote' | 'dessus'; numero?: number; largeur?: number }) {
  const id = `clip-livree-${(compteur = (compteur + 1) % 1e6)}`;
  const n = numero ?? livree.numeros?.[0];
  const { principale: P, secondaire: S, ailerons: A, casque: C, motif } = livree;
  if (vue === 'dessus') {
    const corps = 'M30,80 C40,70 70,68 110,66 L150,60 C170,44 200,42 230,46 L300,56 C330,60 352,66 360,80 C352,94 330,100 300,104 L230,114 C200,118 170,116 150,100 L110,94 C70,92 40,90 30,80 Z';
    return (
      <svg viewBox="0 0 400 160" width={largeur} role="img" aria-label="Voiture vue de dessus" class="voiture-livree">
        <defs><clipPath id={id}><path d={corps} /></clipPath></defs>
        <rect x={0} y={0} width={400} height={160} rx={10} fill="#3a404a" />
        {[[96, 24], [96, 112], [296, 20], [296, 112]].map(([x, y], i) => <rect key={i} x={x} y={y} width={44} height={i < 2 ? 24 : 28} rx={6} fill="#151515" stroke="#888" stroke-width={1} />)}
        <rect x={8} y={36} width={22} height={88} rx={4} fill={A} stroke="#000" stroke-width={1} />
        <rect x={360} y={44} width={30} height={72} rx={4} fill={A} stroke="#000" stroke-width={1} />
        <path d={corps} fill={P} stroke="#000" stroke-width={1.5} />
        <g clip-path={`url(#${id})`}>
          {motif === 'centrale' && <rect x={0} y={73} width={400} height={14} fill={S} />}
          {motif === 'laterales' && <><rect x={0} y={58} width={400} height={6} fill={S} /><rect x={0} y={96} width={400} height={6} fill={S} /></>}
          {motif === 'chevron' && <path d="M30,80 L150,40 L175,40 L70,80 L175,120 L150,120 Z" fill={S} />}
          {motif === 'deuxTons' && <rect x={210} y={0} width={200} height={160} fill={S} />}
        </g>
        <ellipse cx={205} cy={80} rx={26} ry={12} fill="#0d0d0d" />
        <circle cx={203} cy={80} r={9} fill={C} stroke="#000" stroke-width={1} />
        {n !== undefined && <text x={120} y={86} font-size={16} font-weight={700} fill={S} stroke="#000" stroke-width={0.6} text-anchor="middle">{n}</text>}
      </svg>
    );
  }
  const corps = 'M14,84 L64,78 L118,74 L150,62 L200,56 L228,44 L268,44 L290,56 L332,60 L360,64 L366,84 L14,90 Z';
  return (
    <svg viewBox="0 0 400 120" width={largeur} role="img" aria-label="Voiture vue de côté" class="voiture-livree">
      <defs><clipPath id={id}><path d={corps} /></clipPath></defs>
      <rect x={0} y={0} width={400} height={120} rx={10} fill="#3a404a" />
      <rect x={0} y={112} width={400} height={8} fill="#2b3038" />
      <rect x={348} y={20} width={44} height={10} rx={2} fill={A} stroke="#000" stroke-width={1} />
      <rect x={352} y={34} width={36} height={6} rx={2} fill={A} stroke="#000" stroke-width={1} />
      <rect x={364} y={28} width={6} height={40} fill="#222" />
      <path d={corps} fill={P} stroke="#000" stroke-width={1.5} />
      <g clip-path={`url(#${id})`}>
        {motif === 'centrale' && <rect x={0} y={68} width={400} height={8} fill={S} />}
        {motif === 'laterales' && <><rect x={0} y={63} width={400} height={3} fill={S} /><rect x={0} y={80} width={400} height={3} fill={S} /></>}
        {motif === 'chevron' && <path d="M60,90 L130,50 L150,50 L90,90 Z M110,90 L170,50 L190,50 L140,90 Z" fill={S} />}
        {motif === 'deuxTons' && <rect x={215} y={0} width={200} height={120} fill={S} />}
      </g>
      <path d="M200,56 C214,40 250,38 268,44" fill="none" stroke="#111" stroke-width={4} />
      <circle cx={232} cy={48} r={10} fill={C} stroke="#000" stroke-width={1} />
      <rect x={226} y={44} width={12} height={4} fill="#111" />
      <rect x={4} y={88} width={52} height={7} rx={2} fill={A} stroke="#000" stroke-width={1} />
      {[[86, 26], [314, 28]].map(([x, r], i) => <g key={i}><circle cx={x} cy={92} r={r} fill="#151515" stroke="#888" stroke-width={1.5} /><circle cx={x} cy={92} r={r! * 0.45} fill="#555" /></g>)}
      {n !== undefined && <text x={170} y={82} font-size={18} font-weight={700} fill={S} stroke="#000" stroke-width={0.6} text-anchor="middle">{n}</text>}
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

function ChoixCouleur({ libelle, valeur, changer }: { libelle: string; valeur: string; changer: (c: string) => void }) {
  return (
    <div class="choix-couleur">
      <span class="petit">{libelle}</span>
      <div class="pastilles">
        {PALETTE_LIVREE.map((c) => <button key={c} type="button" class={`pastille ${valeur.toLowerCase() === c ? 'actif' : ''}`} style={{ background: c }} aria-label={`${libelle} ${c}`} onClick={() => changer(c)} />)}
        <input type="color" value={valeur} aria-label={`${libelle} : autre couleur`} onInput={(x) => changer((x.target as HTMLInputElement).value)} />
      </div>
    </div>
  );
}

/** Éditeur de livrée : aperçu en direct (côté / dessus), couleurs, motif, numéros, casque. */
export function EditeurLivree({ livree, changer, vue, changerVue }: { livree: Livree; changer: (l: Livree) => void; vue: 'cote' | 'dessus'; changerVue: (v: 'cote' | 'dessus') => void }) {
  const maj = (x: Partial<Livree>) => changer({ ...livree, ...x });
  const num = livree.numeros ?? [21, 22];
  return (
    <div class="editeur-livree">
      <div class="apercu-livree">
        <VoitureLivree livree={livree} vue={vue} />
        <div class="actions">
          <button type="button" class={`btn petit ${vue === 'cote' ? 'principal' : ''}`} onClick={() => changerVue('cote')}>Vue de côté</button>
          <button type="button" class={`btn petit ${vue === 'dessus' ? 'principal' : ''}`} onClick={() => changerVue('dessus')}>Vue de dessus</button>
        </div>
        {livree.motif !== 'aucun' && tropProches(livree.principale, livree.secondaire) && <p class="muted petit">Couleurs principale et secondaire très proches : le motif se verra à peine.</p>}
      </div>
      <div class="reglages-livree">
        <ChoixCouleur libelle="Couleur principale" valeur={livree.principale} changer={(c) => maj({ principale: c })} />
        <ChoixCouleur libelle="Couleur secondaire" valeur={livree.secondaire} changer={(c) => maj({ secondaire: c })} />
        <ChoixCouleur libelle="Ailerons" valeur={livree.ailerons} changer={(c) => maj({ ailerons: c })} />
        <ChoixCouleur libelle="Casque des pilotes" valeur={livree.casque} changer={(c) => maj({ casque: c })} />
        <div class="choix-couleur">
          <span class="petit">Motif</span>
          <div class="actions">{MOTIFS_LIVREE.map((m) => <button key={m} type="button" class={`btn petit ${livree.motif === m ? 'principal' : ''}`} onClick={() => maj({ motif: m })}>{LIBELLES_MOTIF[m]}</button>)}</div>
        </div>
        <div class="ligne-champs">
          {[0, 1].map((i) => (
            <label key={i} class="champ">Voiture {i + 1} — numéro
              <input class="num" type="number" min={2} max={99} value={num[i]} onInput={(x) => { const v = Math.round(Number((x.target as HTMLInputElement).value) || 0); const n: [number, number] = [num[0], num[1]]; n[i] = v; maj({ numeros: n }); }} />
            </label>
          ))}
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
