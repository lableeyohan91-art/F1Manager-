import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import type { ComponentType } from 'preact';
import { Jeu } from './jeu/Jeu';
import { Secours } from './Secours';
import './style.css';
import { adapterAuPaysage, suivreTailleEcran } from './paysage';

/**
 * Phase 10 : l'écran de jeu par défaut ; le diagnostic (outil de conception) à l'adresse #diagnostic, **en développement seulement**
 * (D-271 : il montrait les caractéristiques cachées et modifiait l'état sans commande ; il n'est plus dans la version publiée).
 */
function Racine() {
  const [hash, setHash] = useState(location.hash);
  const [Diagnostic, setDiagnostic] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (import.meta.env.DEV && hash.startsWith('#diagnostic') && !Diagnostic) void import('./App').then((x) => setDiagnostic(() => x.App));
  }, [hash]);
  useEffect(() => {
    const f = () => setHash(location.hash);
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  // D-177 : le jeu se joue exclusivement en paysage ; en portrait, il est affiché tourné (jeu.css, porteur 30/11).
  return (
    <>
      <Secours>{import.meta.env.DEV && hash.startsWith('#diagnostic') && Diagnostic ? <Diagnostic /> : <Jeu />}</Secours>
    </>
  );
}

adapterAuPaysage();
suivreTailleEcran();
addEventListener('load', adapterAuPaysage); // feuilles de style chargées après le script
render(<Racine />, document.getElementById('app') as HTMLElement);

// Porteur (30/11) : application installable depuis Chrome (« Ajouter à l'écran d'accueil ») : service hors ligne, réseau d'abord.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => { void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined); });
}

// Porteur (30/11) : au premier toucher sur téléphone, plein écran verrouillé en paysage (si le navigateur l'accepte ; sinon le jeu reste
// affiché tourné, voir jeu.css).
// Porteur (30/11, v1.9) : plus jamais la barre d'état (heure, batterie, notifications). Le plein écran est demandé au premier toucher et
// redemandé à chaque toucher s'il a été perdu, téléphone tenu droit comme en paysage. Le verrouillage en paysage est tenté en plus ; s'il
// est refusé, on reste en plein écran (le jeu reste tourné). La coupure à moitié de l'écran tourné (v1.2) venait des dimensions périmées,
// corrigées depuis la v1.4 (le jeu remesure l'écran à chaque changement, plein écran compris).
const paysage = () => {
  if (matchMedia('(max-width: 1099px), (max-height: 1099px)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) {
    void document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape'))
      .catch(() => undefined);
  }
};
// Porteur (30/11, v1.12) : le plein écran ne s'activait qu'au hasard. Sur un écran tactile, « pointerdown » ne compte pas comme un
// geste qui autorise le plein écran : il faut le relâcher du doigt (pointerup / touchend) ou un « click ».
for (const ev of ['pointerup', 'touchend', 'click'] as const) addEventListener(ev, paysage, { passive: true });
