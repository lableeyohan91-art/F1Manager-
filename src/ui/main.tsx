import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { App } from './App';
import { Jeu } from './jeu/Jeu';
import './style.css';
import { adapterAuPaysage, suivreTailleEcran } from './paysage';

/** Phase 10 : l'écran de jeu par défaut ; le diagnostic (outil de conception) à l'adresse #diagnostic. */
function Racine() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const f = () => setHash(location.hash);
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  // D-177 : le jeu se joue exclusivement en paysage ; en portrait, il est affiché tourné (jeu.css, porteur 30/11).
  return (
    <>
      {hash.startsWith('#diagnostic') ? <App /> : <Jeu />}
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
const paysage = () => {
  removeEventListener('pointerdown', paysage);
  if (matchMedia('(max-width: 1099px), (max-height: 1099px)').matches && document.documentElement.requestFullscreen && !document.fullscreenElement) {
    // Si le verrouillage en paysage échoue, on quitte le plein écran : Chrome sur Android n'affichait alors que la moitié du jeu tourné
    // (porteur, 30/11, v1.2).
    void document.documentElement.requestFullscreen()
      .then(() => (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.('landscape') ?? Promise.reject(new Error('verrouillage absent')))
      .catch(() => { if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined); });
  }
};
addEventListener('pointerdown', paysage);
