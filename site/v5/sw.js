// Service worker da v5: app shell em cache (abre rápido e instala como app). API sempre na rede; rede primeiro, cache se offline.
const VERSAO = 'vv5-1';
const SHELL = ['/v5/c', '/v5/c.html', '/v5/manifest.webmanifest', '/css/base.css', '/css/celular.css', '/css/v2/celular2.css', '/css/v3/celular3.css', '/css/v4/mapa4.css', '/css/v4/celular4.css', '/css/v5/mapa5.css', '/css/v5/celular5.css',
  '/js/v5/celular5.js', '/js/v5/apps5.js', '/js/v5/mapa5.js', '/js/v5/mapa5-ui.js', '/js/v5/mapa5-comum.js', '/js/v5/mapa5-cidade.js', '/js/v5/mapa5-mundo.js', '/js/v5/mapa5-estrada.js', '/js/v5/peoes5.js', '/js/v5/desenho5.js', '/js/v5/blocos5-ui.js',
  '/js/v5/dados/tabs5.js', '/js/v5/dados/construir5.js', '/js/v5/dados/vida5.js', '/js/v5/dados/primeiro5.js', '/js/v5/dados/dev5.js', '/js/v5/dados/log5.js', '/js/v5/dados/jobs5.js', '/js/v5/dados/blocos5.js',
  '/js/v4/apps4.js', '/js/v4/mapa4.js', '/js/v4/mapa4-ui.js', '/js/v4/dados/tabuleiro4.js', '/js/v4/dados/bens4.js',
  '/js/v3/apps3.js', '/js/v2/apps2.js', '/js/v2/gestos.js', '/js/v2/regras.js', '/v2/icones/icone-192.png', '/v2/icones/icone-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k.startsWith('vv5')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('/v5/c'))));
});
