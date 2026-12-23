/**
 * D-206 — graphique météo de la course regardée : humidité de la piste tour par tour (déjà connue jusqu'au tour en cours), prévision du
 * radar de l'équipe pour les tours suivants (imparfaite), et plages où chaque famille de pneus est la meilleure. Affichage seul : les
 * valeurs viennent du moteur (`humidite`, `radar`, `plagesPneus`), jamais la vraie météo à venir.
 */
import { humidite, plagesPneus, type ApercuCourse } from '../../engine';

const COULEUR: Record<string, string> = { sec: 'transparent', intermediaire: 'rgba(34,197,94,.16)', pluie: 'rgba(74,144,217,.2)' };
const NOM: Record<string, string> = { sec: 'pneus secs', intermediaire: 'intermédiaires', pluie: 'pluie' };
/** `prevision` : la lecture du radar de l'écurie (`radarEcurie`), la même que l'en-tête et les propositions du stratège. */
export function MeteoDirect({ a, prevision }: { a: ApercuCourse; prevision: number[] }) {
  const L = 300, H = 90, g = 26, d = 4; // largeur et hauteur du dessin, marges gauche et droite (unités du SVG)
  const x = (t: number) => g + ((L - g - d) * t) / Math.max(1, a.tours);
  const y = (h: number) => 13 + (H - 29) * (1 - h); // marge haute de 13 pour le numéro du tour en cours, au-dessus du dessin
  const passe: string[] = [];
  for (let t = 0; t <= a.tour; t++) passe.push(`${x(t).toFixed(1)},${y(humidite(a.etat, t)).toFixed(1)}`);
  const futur = [`${x(a.tour).toFixed(1)},${y(humidite(a.etat, a.tour)).toFixed(1)}`, ...prevision.map((h, j) => `${x(Math.min(a.tours, a.tour + j + 1)).toFixed(1)},${y(h).toFixed(1)}`)];
  const plages = plagesPneus(Math.max(1, a.tours - a.tour));
  return (
    <figure class="meteo-direct">
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label="Humidité de la piste et prévision du radar">
        {plages.map((p) => <rect key={p.famille} x={g} width={L - g - d} y={y(p.a)} height={Math.max(0, y(p.de) - y(p.a))} fill={COULEUR[p.famille]} />)}
        {plages.filter((p) => p.famille !== 'sec').map((p) => <text key={`t${p.famille}`} x={L - d - 2} y={y(p.a) + 9} font-size="7" text-anchor="end" fill="var(--muted)">{NOM[p.famille]}</text>)}
        <line x1={g} x2={L - d} y1={y(0)} y2={y(0)} stroke="var(--line)" />
        <text x={g - 3} y={y(1) + 3} font-size="7" text-anchor="end" fill="var(--muted)">100 %</text>
        <text x={g - 3} y={y(0) + 3} font-size="7" text-anchor="end" fill="var(--muted)">0 %</text>
        <line x1={x(a.tour)} x2={x(a.tour)} y1={y(1) - 3} y2={y(0)} stroke="var(--muted)" stroke-dasharray="2 2" />
        {/* Numéro du tour en cours au-dessus du trait (retouche ui-ux, lot 4). */}
        <text x={x(a.tour) + (a.tour / Math.max(1, a.tours) > 0.85 ? -3 : 3)} y={8} font-size="7" text-anchor={a.tour / Math.max(1, a.tours) > 0.85 ? 'end' : 'start'} fill="var(--text)">tour {a.tour}</text>
        <polyline points={passe.join(' ')} fill="none" stroke="#4a90d9" stroke-width="1.6" />
        <polyline points={futur.join(' ')} fill="none" stroke="#4a90d9" stroke-width="1.2" stroke-dasharray="3 2" />
        <text x={g} y={H - 3} font-size="7" fill="var(--muted)">départ</text>
        <text x={L - d} y={H - 3} font-size="7" text-anchor="end" fill="var(--muted)">arrivée (tour {a.tours})</text>
      </svg>
      <figcaption class="muted petit">Humidité de la piste : trait plein = mesurée ; pointillés = radar de l’équipe ({prevision.length} tours, prévision imparfaite). Zones colorées : où les intermédiaires et les pneus pluie sont les meilleurs.</figcaption>
    </figure>
  );
}
