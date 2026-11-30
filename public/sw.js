/*
 * Service de l'application installée (porteur, 30/11 : « un raccourci application via Chrome »). Réseau d'abord : on charge toujours la
 * dernière version publiée ; la copie gardée ne sert que hors connexion. Aucune donnée de partie ici (les sauvegardes restent dans le
 * stockage du navigateur).
 */
const CACHE = 'apex-v3';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    // La page elle-même est toujours redemandée au site (sans la copie de 10 minutes du navigateur) : la nouvelle version apparaît
    // dès sa mise en ligne. Les autres fichiers changent de nom à chaque version : leur copie peut servir.
    fetch(r.mode === 'navigate' ? new Request(r, { cache: 'no-cache' }) : r).then((res) => {
      if (res.ok) { const copie = res.clone(); caches.open(CACHE).then((c) => c.put(r, copie)); }
      return res;
    }).catch(() => caches.match(r).then((x) => x || caches.match('./'))),
  );
});
