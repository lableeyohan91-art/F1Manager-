/**
 * D-232 (fiche docs/systemes/fiche-interface-telephone.md) : affichage « téléphone » ou « PC ». Automatique selon la hauteur du jeu
 * (jeu tourné compris) ; un réglage peut forcer l'un ou l'autre (gardé dans le navigateur). La classe `telephone` est posée sur la
 * racine du document : les styles et les écrans s'y adaptent. Le moteur n'en sait rien.
 */
import { useEffect, useState } from 'preact/hooks';

/** Hauteur du jeu (points CSS) en dessous de laquelle l'affichage « téléphone » est choisi automatiquement. */
export const HAUTEUR_TELEPHONE_MAX = 560;
export type ChoixAffichage = 'auto' | 'telephone' | 'pc';
const CLE = 'apex-affichage';
const abonnes = new Set<() => void>();

export function lireChoixAffichage(): ChoixAffichage {
  try { const v = localStorage.getItem(CLE); return v === 'telephone' || v === 'pc' ? v : 'auto'; } catch { return 'auto'; }
}
export function ecrireChoixAffichage(c: ChoixAffichage) {
  try { localStorage.setItem(CLE, c); } catch { /* stockage indisponible : choix pour cette visite seulement */ }
  appliquer();
}

let hauteurJeu = typeof window !== 'undefined' ? window.innerHeight : 1000;
/** Appelé par la mesure d'écran (paysage.ts) avec la hauteur réelle du jeu, tourné ou non. */
export function noterHauteurJeu(h: number) { hauteurJeu = h; appliquer(); }

export function estTelephone(): boolean {
  const c = lireChoixAffichage();
  return c === 'telephone' || (c === 'auto' && hauteurJeu < HAUTEUR_TELEPHONE_MAX);
}

function appliquer() {
  const t = estTelephone();
  const cl = document.documentElement.classList;
  if (cl.contains('telephone') !== t) { cl.toggle('telephone', t); for (const f of abonnes) f(); }
}

/** Écrans : vrai si l'affichage « téléphone » est actif (se met à jour quand il change). */
export function useTelephone(): boolean {
  const [t, setT] = useState(estTelephone);
  useEffect(() => { const f = () => setT(estTelephone()); abonnes.add(f); f(); return () => { abonnes.delete(f); }; }, []);
  return t;
}

/**
 * Audit final (25/12) : racine des fenêtres posées hors de l'arbre (createPortal). Le conteneur du jeu (#app), qui tourne avec l'écran
 * sur un téléphone tenu droit ; avant, ces fenêtres étaient posées sur document.body : elles ne tournaient pas mais recevaient les règles
 * de l'écran tourné (fenêtre « Faire une offre » illisible, boutons recouverts, sur Pixel 7 tenu droit).
 */
export function racineJeu(): HTMLElement {
  return document.getElementById('app') ?? document.body;
}
