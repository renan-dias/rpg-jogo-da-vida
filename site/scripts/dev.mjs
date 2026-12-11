// Servidor local de desenvolvimento (estático + /api) — node scripts/dev.mjs
import http from 'http'; import fs from 'fs'; import path from 'path';
for (const l of fs.readFileSync('.env.local','utf8').split('\n')) { const m=l.match(/^([A-Z_]+)="?(.*?)"?$/); if(m) process.env[m[1]]??=m[2]; }
const TIPOS = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.mp3':'audio/mpeg', '.json':'application/json', '.woff2':'font/woff2', '.ttf':'font/ttf', '.webmanifest':'application/manifest+json' };
const apis = {};
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname.startsWith('/api/')) { const n = u.pathname.slice(5); apis[n] ??= (await import(`../api/${n}.js`)).default; return apis[n](req, res); }
  const ALIAS = { '/c': '/v5/c.html', '/mestre': '/v5/mestre.html', '/v5/c': '/v5/c.html', '/v5/mestre': '/v5/mestre.html', '/v5/relatorio': '/v5/relatorio.html', '/v1/c': '/celular.html', '/v1/mestre': '/mestre.html', '/v2/c': '/v2/c.html', '/v2/mestre': '/v2/mestre.html', '/v2/relatorio': '/v2/relatorio.html', '/v3/c': '/v3/c.html', '/v3/mestre': '/v3/mestre.html', '/v3/relatorio': '/v3/relatorio.html', '/v3/estat': '/v3/estat.html', '/v4/c': '/v4/c.html', '/v4/mestre': '/v4/mestre.html', '/v4/relatorio': '/v4/relatorio.html' };
  let f = path.join(process.cwd(), decodeURIComponent(ALIAS[u.pathname] || u.pathname)); if (f.endsWith('/')) f += 'index.html';
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('404'); }
  res.setHeader('Content-Type', TIPOS[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
}).listen(+process.env.PORTA || 4321, () => console.log('dev em http://localhost:' + (process.env.PORTA || 4321)));
