/**
 * Phase 13f — vue 2D schématique de la course en direct : le vrai tracé du circuit (fiche 11b) et un point par voiture. Elle ne fait
 * qu'afficher l'aperçu du moteur : la place de chaque voiture sur le tracé vient de son retard sur le leader (en tours), et le point
 * glisse d'un aperçu au suivant. Aucune règle propre.
 */
import { useEffect, useRef, useState } from 'preact/hooks';
import { humidite, motHumidite, type ApercuCourse } from '../../engine';
import { chargerFiches, type Fiche } from './Circuits';
import { imageDecor } from './Fonds';

// Couleurs d'écurie : palette neutre attribuée dans l'ordre des identifiants (pas de couleurs de marques réelles).
export const PALETTE = ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#46f0f0', '#f032e6', '#bcf60c', '#fabebe', '#008080', '#e6beff'];

/** Avancement de chaque voiture en tours, au moment où le leader boucle le tour de l'aperçu. */
export function avancements(a: ApercuCourse): Map<string, number> {
  const tete = a.etat.ordre[0]!;
  const L = a.etat.voitures[tete]!.temps;
  const T = a.tour > 0 ? L / a.tour : a.tempsS;
  return new Map(a.etat.ordre.filter((id) => a.etat.voitures[id]!.enCourse).map((id) => [id, a.tour - (a.etat.voitures[id]!.temps - L) / T]));
}

/**
 * `depart` : avancement déjà fait du glissement (0 à 1) ; `dureeMs` : temps pour finir le glissement (0 : arrêté, en pause). Aux vitesses
 * lentes, les points glissent pendant tout le tour (D-205).
 */
export function PisteDirect({ a, depart: departAlpha = 0, dureeMs, nous, court, couleurs }: { a: ApercuCourse; depart?: number; dureeMs: number; nous: string[]; court: (id: string) => string; /** D-214 : couleur de chaque écurie (livrée) */ couleurs?: Record<string, string> }) {
  const [fiche, setFiche] = useState<Fiche | null>(null);
  const [alpha, setAlpha] = useState(1);
  const anim = useRef(0);
  // Aperçu affiché juste avant : départ du glissement quand on passe au tour suivant.
  const dernier = useRef<ApercuCourse | null>(null);
  const depart = useRef<ApercuCourse | null>(null);
  if (dernier.current && dernier.current.tour !== a.tour) depart.current = dernier.current.tour === a.tour - 1 ? dernier.current : null;
  dernier.current = a;
  const precedent = depart.current && depart.current.tour === a.tour - 1 ? depart.current : null;
  useEffect(() => { void chargerFiches().then((f) => setFiche(f[a.circuit] ?? null)); }, [a.circuit]);
  // Glissement d'un aperçu au suivant (seulement d'un tour au suivant).
  useEffect(() => {
    if (!precedent || a.tour !== precedent.tour + 1) { setAlpha(1); return; }
    if (dureeMs <= 0) { setAlpha(departAlpha); return; } // pause : les voitures restent où elles sont
    const t0 = performance.now();
    const pas = () => { const x = Math.min(1, departAlpha + (1 - departAlpha) * ((performance.now() - t0) / dureeMs)); setAlpha(x); if (x < 1) anim.current = requestAnimationFrame(pas); };
    setAlpha(departAlpha); anim.current = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(anim.current);
  }, [a.tour, departAlpha, dureeMs]);
  if (!fiche) return null;
  const pts = fiche.A.carte.map(([x, y]) => [x, -y] as [number, number]);
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) { const p = pts[i - 1]!, q = pts[i % pts.length]!; cum.push(cum[i - 1]! + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const total = cum[cum.length - 1]!;
  const point = (f: number): [number, number] => {
    const d = (((f % 1) + 1) % 1) * total;
    let i = 1; while (i < cum.length - 1 && cum[i]! < d) i++;
    const p = pts[i - 1]!, q = pts[i % pts.length]!, k = (d - cum[i - 1]!) / Math.max(1e-9, cum[i]! - cum[i - 1]!);
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  };
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // Cadrage 16:9 identique aux plans de circuits donnés pour les décors (docs/echanges/traces-circuits) : le tracé occupe 70 % de la
  // largeur ou 80 % de la hauteur d'un cadre 1600 × 900, centré. Le décor peint par-dessus le plan tombe donc sur le tracé.
  const k = Math.min((0.7 * 1600) / (x1 - x0), (0.8 * 900) / (y1 - y0));
  const lw = 1600 / k, lh = 900 / k, vx = (x0 + x1) / 2 - lw / 2, vy = (y0 + y1) / 2 - lh / 2;
  const e = lh / 100; // unité de dessin : 1 % de la hauteur du cadre
  const maintenant = avancements(a), avant = precedent ? avancements(precedent) : null;
  const ecuries = [...new Set(Object.values(a.ecuries))].sort();
  const couleur = (id: string) => couleurs?.[a.ecuries[id]!] ?? PALETTE[ecuries.indexOf(a.ecuries[id]!) % PALETTE.length]!;
  const h = humidite(a.etat, a.tour), mot = motHumidite(h), mouille = mot === 'mouillée' || mot === 'détrempée';
  const ordre = [...maintenant.keys()].reverse(); // le leader dessiné en dernier (au-dessus)
  const trace = pts.map((p) => `${p[0]},${p[1]}`).join(' ');
  const decor = imageDecor(a.circuit);
  const nz = a.etat.neutralisation;
  return (
    <svg class="piste-direct" viewBox={`${vx} ${vy} ${lw} ${lh}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Vue de la course sur le tracé">
      {decor ? <image href={decor} x={vx} y={vy} width={lw} height={lh} preserveAspectRatio="none" /> : (
        <>
          <defs><radialGradient id="herbe" cx="50%" cy="50%" r="75%"><stop offset="0%" stop-color="#3f6b35" /><stop offset="100%" stop-color="#1c3019" /></radialGradient></defs>
          <rect x={vx} y={vy} width={lw} height={lh} fill="url(#herbe)" />
          <polygon points={trace} fill="none" stroke="#e9e9e9" stroke-width={e * 3.6} stroke-linejoin="round" />
          <polygon points={trace} fill="none" stroke="#2b2e33" stroke-width={e * 3} stroke-linejoin="round" />
        </>
      )}
      {/* Piste mouillée ou neutralisée : un voile coloré sur le tracé. */}
      {(mouille || mot === 'humide') && <polygon points={trace} fill="none" stroke="#4a90d9" stroke-opacity={mouille ? 0.55 : 0.3} stroke-width={e * 2.4} stroke-linejoin="round" />}
      {nz && <polygon points={trace} fill="none" stroke="#f5c518" stroke-opacity={0.5} stroke-width={e * 0.8} stroke-dasharray={`${e * 2} ${e * 2}`} stroke-linejoin="round" />}
      <line x1={pts[0]![0]} y1={pts[0]![1] - e * 2.2} x2={pts[0]![0]} y2={pts[0]![1] + e * 2.2} stroke="#fff" stroke-width={e * 0.9} stroke-dasharray={`${e * 0.6} ${e * 0.6}`} />
      {ordre.map((id) => {
        const f1 = maintenant.get(id)!, f0 = avant?.get(id) ?? f1;
        const [x, y] = point(f0 + (f1 - f0) * alpha);
        const n = nous.includes(id), r = e * (n ? 2.4 : 1.9), place = (a.tour === 0 ? a.grille : a.etat.ordre).indexOf(id) + 1;
        return (
          <g key={id}>
            <circle cx={x} cy={y} r={r} fill={couleur(id)} stroke={n ? '#fff' : '#111'} stroke-width={e * (n ? 0.6 : 0.3)}><title>{court(id)}</title></circle>
            <text x={x} y={y + r * 0.38} font-size={r * 1.05} text-anchor="middle" fill={clair(couleur(id)) ? '#111' : '#fff'} font-weight="800">{place}</text>
            {n && (
              <g transform={`translate(${x + r * 1.4} ${nous.indexOf(id) === 0 ? y - r * 2.6 : y + r * 1.2})`}>
                <rect width={e * (court(id).length * 2.3 + 6)} height={e * 4.4} rx={e} fill="rgba(10,12,16,.85)" stroke="#fff" stroke-opacity=".25" stroke-width={e * 0.2} />
                <text x={e * 1.5} y={e * 3.1} font-size={e * 3} fill="#fff" font-weight="700">{place} · {court(id)}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Couleur claire (texte foncé par-dessus) ? */
function clair(c: string): boolean {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c);
  if (!m) return false;
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => parseInt(x!, 16));
  return 0.299 * r! + 0.587 * g! + 0.114 * b! > 160;
}

/** Qualifications (refonte du 29/11) : le tracé seul, au même cadrage que la course (décor du circuit s'il existe), sans voitures. */
/** Voiture à dessiner en qualifications : part du tour parcourue (0 à 1), lente (tour de sortie ou de rentrée), à nous ou non. */
export interface VoitureQualif { id: string; x: number; lente: boolean; couleur: string; nous: boolean; nom: string }

export function TraceStatique({ circuit, mouille, voitures = [], stands }: { circuit: string; mouille?: boolean; /** Porteur (30/11) : « je veux voir les voitures tourner sur la piste » */ voitures?: VoitureQualif[]; /** D-250 : repère des stands (voitures prêtes à sortir dans la minute) */ stands?: { prets: number } }) {
  const [fiche, setFiche] = useState<Fiche | null>(null);
  useEffect(() => { void chargerFiches().then((f) => setFiche(f[circuit] ?? null)); }, [circuit]);
  if (!fiche) return null;
  const pts = fiche.A.carte.map(([x, y]) => [x, -y] as [number, number]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min((0.7 * 1600) / (x1 - x0), (0.8 * 900) / (y1 - y0));
  const lw = 1600 / k, lh = 900 / k, vx = (x0 + x1) / 2 - lw / 2, vy = (y0 + y1) / 2 - lh / 2, e = lh / 100;
  const trace = pts.map((p) => `${p[0]},${p[1]}`).join(' ');
  const decor = imageDecor(circuit);
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) { const p = pts[i - 1]!, q = pts[i % pts.length]!; cum.push(cum[i - 1]! + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const total = cum[cum.length - 1]!;
  const point = (f: number): [number, number] => {
    const d = (((f % 1) + 1) % 1) * total;
    let i = 1; while (i < cum.length - 1 && cum[i]! < d) i++;
    const p = pts[i - 1]!, q = pts[i % pts.length]!, k = (d - cum[i - 1]!) / Math.max(1e-9, cum[i]! - cum[i - 1]!);
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  };
  const dessin = [...voitures].sort((u, v) => Number(u.nous) - Number(v.nous)); // les nôtres au-dessus
  // D-250 : voie des stands SCHÉMATIQUE (les fiches n'ont pas son tracé) : le long de la ligne droite de départ, de part et d'autre de
  // la ligne, décalée vers l'intérieur du circuit.
  const cx = xs.reduce((u, v) => u + v, 0) / xs.length, cy = ys.reduce((u, v) => u + v, 0) / ys.length;
  const voieStands = (() => {
    if (!stands) return null;
    const pas = 12, de = -0.035, a = 0.025, ptsV: [number, number][] = [];
    for (let i = 0; i <= pas; i++) {
      const f = de + ((a - de) * i) / pas, [x, y] = point(f), [x2, y2] = point(f + 0.002);
      let nx = -(y2 - y), ny = x2 - x; const n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
      if (nx * (cx - x) + ny * (cy - y) < 0) { nx = -nx; ny = -ny; }
      ptsV.push([x + nx * e * 4.2, y + ny * e * 4.2]);
    }
    return ptsV;
  })();
  return (
    <svg class="piste-direct" viewBox={`${vx} ${vy} ${lw} ${lh}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Le circuit">
      {decor ? <image href={decor} x={vx} y={vy} width={lw} height={lh} preserveAspectRatio="none" /> : (
        <>
          <defs><radialGradient id="herbe-q" cx="50%" cy="50%" r="75%"><stop offset="0%" stop-color="#3f6b35" /><stop offset="100%" stop-color="#1c3019" /></radialGradient></defs>
          <rect x={vx} y={vy} width={lw} height={lh} fill="url(#herbe-q)" />
          <polygon points={trace} fill="none" stroke="#e9e9e9" stroke-width={e * 3.6} stroke-linejoin="round" />
          <polygon points={trace} fill="none" stroke="#2b2e33" stroke-width={e * 3} stroke-linejoin="round" />
        </>
      )}
      {mouille && <polygon points={trace} fill="none" stroke="#4a90d9" stroke-opacity={0.5} stroke-width={e * 2.4} stroke-linejoin="round" />}
      <line x1={pts[0]![0]} y1={pts[0]![1] - e * 2.2} x2={pts[0]![0]} y2={pts[0]![1] + e * 2.2} stroke="#fff" stroke-width={e * 0.9} stroke-dasharray={`${e * 0.6} ${e * 0.6}`} />
      {voieStands && (() => {
        const m = voieStands[Math.floor(voieStands.length / 2)]!;
        return (
          <g class="voie-stands">
            <polyline points={voieStands.map((p) => `${p[0]},${p[1]}`).join(' ')} fill="none" stroke="#f5c518" stroke-opacity={0.85} stroke-width={e * 0.9} stroke-dasharray={`${e * 1.6} ${e * 0.9}`} stroke-linecap="round" />
            <g transform={`translate(${m[0] + (m[0] - cx > 0 ? -e * 18 : e * 2)} ${m[1] + (m[1] - cy > 0 ? -e * 7 : e * 2)})`}>
              <rect width={e * 16} height={e * 4.6} rx={e} fill="rgba(10,12,16,.85)" stroke="#f5c518" stroke-opacity=".6" stroke-width={e * 0.2} />
              <text x={e * 1.2} y={e * 3.2} font-size={e * 2.8} fill="#f5c518" font-weight="700">STANDS{stands!.prets ? ` · ${stands!.prets} prête${stands!.prets > 1 ? 's' : ''}` : ''}</text>
            </g>
          </g>
        );
      })()}
      {dessin.map((v) => {
        const [x, y] = point(v.x), r = e * (v.nous ? 2.4 : 1.8);
        return (
          <g key={v.id} opacity={v.lente ? 0.55 : 1}>
            <circle cx={x} cy={y} r={r} fill={v.couleur} stroke={v.nous ? '#fff' : '#111'} stroke-width={e * (v.nous ? 0.6 : 0.3)}><title>{v.nom}{v.lente ? ' (tour lent)' : ' (tour lancé)'}</title></circle>
            {v.nous && (
              <g transform={`translate(${x + r * 1.4} ${y - r * 2.4})`}>
                <rect width={e * (v.nom.length * 2.3 + 4)} height={e * 4.4} rx={e} fill="rgba(10,12,16,.85)" stroke="#fff" stroke-opacity=".25" stroke-width={e * 0.2} />
                <text x={e * 1.5} y={e * 3.1} font-size={e * 3} fill="#fff" font-weight="700">{v.nom}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
