// Service worker da v2: app shell em cache (abre rápido e instala como app). API sempre na rede.
const VERSAO = 'vv2-1';
const SHELL = ['/v2/c', '/v2/c.html', '/v2/manifest.webmanifest', '/css/base.css', '/css/celular.css', '/css/v2/celular2.css', '/img/mapa-v2.svg',
  '/js/v2/celular2.js', '/js/v2/apps2.js', '/js/v2/gestos.js', '/js/v2/mapa-ui.js', '/js/v2/mapa2.js', '/js/v2/regras.js',
  '/js/v2/dados/tabuleiro2.js', '/js/v2/dados/conteudo2.js', '/js/v2/dados/cartas2.js', '/js/v2/dados/lojas2.js',
  '/v2/icones/icone-192.png', '/v2/icones/icone-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSAO).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  // rede primeiro (conteúdo sempre atualizado), cache como reserva offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('/v2/c'))));
});
