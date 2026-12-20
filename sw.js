'use strict';
// Cache limité aux ressources publiques locales. Aucune donnée client ou Supabase.
const CACHE = 'mvp-market-pwa-v7-2-logo';
const PREFIX = 'mvp-market-pwa-';
const publicAssets = [
  './offline.html', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './icon-192.png?v=logo-20261220', './icon-512.png?v=logo-20261220', './apple-touch-icon.png?v=logo-20261220',
  './9AF6DD14-81F9-4DCD-BBF1-B599AC448D48.png', './9AF6DD14-81F9-4DCD-BBF1-B599AC448D48.png?v=logo-20261220'
].map(path => new URL(path, self.registration.scope).href);
const offline = publicAssets[0];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(publicAssets)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))
  )));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('authorization')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (req.mode === 'navigate') {
    // Réseau en priorité : aucune page de commande ou session n'est enregistrée.
    event.respondWith(fetch(req, {cache:'no-store'}).catch(async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(offline)) || new Response('Connexion Internet requise.', {
        status:503, headers:{'Content-Type':'text/plain; charset=utf-8'}
      });
    }));
  } else if (publicAssets.includes(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(req)) || fetch(req)));
  }
  // Aucun autre fichier, appel API, compte ou commande n'est mis en cache.
});
