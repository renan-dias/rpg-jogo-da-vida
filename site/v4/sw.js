// Service worker da v4: app shell em cache (abre rápido e instala como app). API sempre na rede.
const VERSAO = 'vv4-2';
const SHELL = ['/v4/c', '/v4/c.html', '/v4/manifest.webmanifest', '/css/base.css', '/css/celular.css', '/css/v2/celular2.css', '/css/v3/celular3.css', '/css/v4/mapa4.css', '/css/v4/celular4.css',
  '/js/v4/celular4.js', '/js/v4/apps4.js', '/js/v4/mapa4.js', '/js/v4/mapa4-ui.js', '/js/v4/dados/tabuleiro4.js', '/js/v4/dados/bens4.js',
  '/js/v3/apps3.js', '/js/v3/mapa3.js', '/js/v3/mapa3-ui.js', '/js/v3/dados/tabuleiro3.js', '/js/v3/dados/carreiras3.js',
  '/js/v2/apps2.js', '/js/v2/gestos.js', '/js/v2/regras.js', '/js/v2/dados/conteudo2.js', '/js/v2/dados/lojas2.js', '/js/v2/dados/tabuleiro2.js', '/js/v2/mapa-ui.js', '/js/v2/mapa2.js',
  '/v2/icones/icone-192.png', '/v2/icones/icone-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k.startsWith('vv4')).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('/v4/c'))));
});
