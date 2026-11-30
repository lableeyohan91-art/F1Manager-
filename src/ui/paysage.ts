/**
 * Porteur (30/11) : téléphone tenu droit, le jeu est affiché tourné en paysage (jeu.css). Le navigateur, lui, voit toujours un écran
 * étroit et haut : les règles « selon la taille de l'écran » (@media) se trompaient de dimension et la mise en page était coupée.
 * Ici, chaque règle @media qui lit la largeur ou la hauteur est dédoublée :
 *  - écran non tourné : la règle d'origine, inchangée ;
 *  - écran tourné : la même règle, largeur et hauteur échangées (la largeur du jeu = la hauteur de l'écran).
 * Les tailles en vh / vw passent par les variables --vh / --vw, échangées elles aussi (jeu.css).
 */
import { noterHauteurJeu } from './affichage';

const TOURNE = '(orientation: portrait) and (max-width: 1099px)';
const NON_TOURNE = ['(orientation: landscape)', '(min-width: 1100px)'];
const faits = new WeakSet<CSSRule>();

// Échange largeur et hauteur, aussi dans l'écriture compacte produite à la construction (« (width<=640px) »).
const echanger = (q: string) => q.replace(/\b(width|height)\b/g, (d: string) => (d === 'width' ? 'height' : 'width'));

function traiter(regles: CSSRuleList, parent: CSSStyleSheet | CSSGroupingRule) {
  for (let i = 0; i < regles.length; i++) {
    const r = regles[i]!;
    if (faits.has(r)) continue;
    if (r instanceof CSSMediaRule) {
      const q = r.media.mediaText;
      if (!/(width|height)/.test(q) || /orientation/.test(q) || q.includes(',')) { traiter(r.cssRules, r); continue; }
      // Copie pour l'écran tourné, insérée juste après la règle d'origine (même priorité).
      const texte = r.cssText.replace(/^@media[^{]+/, `@media ${TOURNE} and ${echanger(q)} `);
      r.media.mediaText = NON_TOURNE.map((n) => `${n} and ${q}`).join(', ');
      faits.add(r);
      try { parent.insertRule(texte, i + 1); faits.add(parent.cssRules[i + 1]!); i++; } catch { /* règle illisible : laissée telle quelle */ }
    } else if (r instanceof CSSGroupingRule) traiter(r.cssRules, r);
  }
}

export function adapterAuPaysage() {
  for (const f of Array.from(document.styleSheets)) {
    try { traiter(f.cssRules, f); } catch { /* feuille d'un autre site : ignorée */ }
  }
}

/**
 * Porteur (30/11, v1.3) : au lancement sur Android, l'écran tourné était coupé à moitié ; un simple rafraîchissement le corrigeait. Le
 * navigateur garde au démarrage des dimensions d'écran provisoires. Le jeu mesure donc lui-même l'écran (en pixels) au lancement, puis à
 * chaque changement de taille, et en déduit la taille du jeu tourné (--vw / --vh : 1 % de la largeur / hauteur du jeu).
 */
export function suivreTailleEcran() {
  const racine = document.documentElement.style;
  const mesurer = () => {
    const l = window.innerWidth, h = window.innerHeight;
    const tourne = matchMedia(TOURNE).matches;
    racine.setProperty('--vw', `${(tourne ? h : l) / 100}px`);
    racine.setProperty('--vh', `${(tourne ? l : h) / 100}px`);
    noterHauteurJeu(tourne ? l : h); // D-232 : affichage « téléphone » selon la hauteur du jeu
  };
  mesurer();
  addEventListener('resize', mesurer);
  addEventListener('orientationchange', mesurer);
  addEventListener('pageshow', mesurer);
  document.addEventListener('fullscreenchange', () => { mesurer(); for (const ms of [100, 400, 1000]) setTimeout(mesurer, ms); });
  window.visualViewport?.addEventListener('resize', mesurer);
  // Les premières dimensions données au lancement peuvent être fausses : on remesure quelques fois.
  for (const ms of [50, 250, 600, 1200, 2500]) setTimeout(mesurer, ms);
}
