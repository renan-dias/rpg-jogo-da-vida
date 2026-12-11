// Mapa "mundo" do Dev Life: mapa-múndi tech estilizado (oceano escuro, continentes pontilhados), hubs das cidades,
// rotas de voo tracejadas, sedes das empresas (paródias, sem logos reais) desenhadas em SVG ao lado das casas.
import { esc, rnd, pathDe, ligacoes, pinosCasas, placasForks, marcosCapitulo } from './mapa5-comum.js';
const MONO = `font-family="'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace"`;
// contornos aproximados (lon, lat) e a caixa onde cada continente é encaixado no tabuleiro (estilizado, não é escala real)
const NA = [[-168, 66], [-162, 70], [-141, 70], [-128, 70], [-115, 68], [-95, 72], [-82, 73], [-78, 63], [-90, 58], [-82, 52], [-72, 60], [-62, 58], [-56, 52], [-66, 45], [-70, 42], [-76, 37], [-81, 31], [-80, 25], [-83, 29], [-90, 30], [-97, 27], [-97, 21], [-92, 18], [-88, 16], [-83, 10], [-78, 8], [-80, 7], [-86, 11], [-92, 15], [-98, 16], [-105, 20], [-110, 23], [-114, 30], [-118, 34], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-152, 60], [-158, 57], [-165, 61]];
const GROEN = [[-73, 78], [-60, 82], [-30, 83], [-20, 78], [-22, 70], [-42, 60], [-50, 64], [-56, 72]];
const SA = [[-80, 9], [-75, 11], [-62, 10], [-52, 4], [-50, 0], [-44, -2], [-35, -6], [-38, -13], [-40, -21], [-44, -23], [-48, -26], [-53, -33], [-58, -38], [-62, -40], [-65, -46], [-68, -52], [-70, -55], [-74, -52], [-75, -45], [-73, -37], [-71, -28], [-70, -18], [-76, -14], [-81, -5], [-80, 1], [-77, 4]];
const EU = [[-10, 36], [-9, 39], [-9, 43], [-2, 44], [-2, 47], [-5, 48], [2, 51], [5, 53], [8, 54], [9, 57], [5, 59], [5, 62], [12, 66], [18, 70], [26, 71], [30, 70], [40, 67], [42, 60], [40, 50], [40, 45], [36, 45], [30, 46], [28, 42], [26, 40], [22, 37], [20, 40], [18, 42], [14, 45], [12, 44], [16, 40], [16, 38], [12, 38], [10, 44], [6, 43], [3, 43], [0, 39], [-2, 37], [-6, 36]];
const UK = [[-5, 50], [1, 51], [2, 53], [0, 54], [-2, 56], [-3, 58], [-6, 58], [-5, 55], [-3, 54], [-4, 52]];
const IE = [[-10, 52], [-6, 52], [-6, 55], [-8, 55], [-10, 54]];
const AF = [[-17, 21], [-13, 28], [-9, 32], [-5, 36], [10, 37], [11, 33], [20, 32], [25, 32], [32, 31], [35, 28], [39, 20], [43, 12], [51, 12], [51, 10], [42, 0], [40, -10], [40, -15], [35, -24], [32, -29], [26, -34], [20, -35], [17, -29], [12, -17], [13, -9], [9, -1], [9, 4], [4, 6], [-4, 5], [-8, 4], [-13, 8], [-17, 14]];
const AS = [[26, 40], [30, 46], [36, 45], [40, 45], [40, 50], [42, 60], [40, 67], [55, 70], [70, 73], [80, 73], [100, 78], [115, 74], [130, 72], [142, 72], [160, 70], [180, 68], [178, 64], [170, 60], [163, 58], [156, 51], [156, 58], [142, 59], [135, 54], [141, 48], [135, 43], [130, 42], [127, 40], [122, 40], [121, 37], [122, 31], [120, 26], [114, 22], [109, 21], [106, 17], [109, 12], [105, 9], [103, 1], [100, 3], [98, 8], [98, 15], [94, 17], [92, 22], [88, 22], [86, 20], [80, 15], [80, 8], [77, 8], [73, 16], [72, 21], [67, 24], [62, 25], [57, 26], [56, 23], [59, 22], [55, 17], [52, 16], [45, 13], [43, 14], [39, 22], [35, 28], [35, 32], [36, 35], [30, 36], [27, 37]];
const KR = [[126, 35], [129, 35], [129.5, 37.5], [128, 38.5], [126, 38]];
const JP = [[130, 31], [133, 33], [136, 34], [140, 35], [141, 38], [142, 40], [141, 42], [145, 44], [142, 46], [140, 42], [139, 39], [137, 37], [134, 35], [130, 34]];
const ID = [[95, 5], [104, -6], [115, -8], [120, -9], [125, -9], [122, -6], [118, -3], [110, -2], [105, 0], [100, 3]];
const AU = [[114, -22], [122, -18], [130, -12], [136, -12], [138, -16], [142, -11], [146, -19], [153, -27], [151, -34], [146, -39], [140, -38], [135, -34], [129, -32], [115, -34], [114, -28]];
const tNA = ([lo, la]) => [-150 + (lo + 168) / 116 * 3350, 300 + (73 - la) / 53 * 3000];
const tSA = ([lo, la]) => [2200 + (lo + 82) / 48 * 2400, 3200 + (12 - la) / 68 * 2800];
const tEU = ([lo, la]) => [4800 + (lo + 10) / 50 * 2800, 500 + (71 - la) / 35 * 2200];
const tAF = ([lo, la]) => [4600 + (lo + 18) / 70 * 2700, 2750 + (37 - la) / 72 * 3150];
const tAS = ([lo, la]) => [6900 + (lo - 26) / 154 * 5400, 200 + (77 - la) / 85 * 4100];
function suave(pts) { // contorno suavizado (curvas quadráticas pelos pontos médios)
  const P = pts.map(p => p.map(Math.round)); let d = `M${(P[0][0] + P[1][0]) / 2} ${(P[0][1] + P[1][1]) / 2}`;
  for (let i = 1; i <= P.length; i++) { const a = P[i % P.length], b = P[(i + 1) % P.length]; d += ` Q${a[0]} ${a[1]} ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}`; }
  return d + 'Z'; }
export const CONTINENTES = [[NA, tNA], [GROEN, tNA], [SA, tSA], [EU, tEU], [UK, tEU], [IE, tEU], [AF, tAF], [AS, tAS], [KR, tAS], [JP, tAS], [ID, tAS], [AU, tAS]].map(([p, t]) => p.map(t));

// ---------- sedes das empresas (desenho próprio por estilo; base em y=0, ~300 de largura) ----------
const clarear = (h, f) => { const n = parseInt(h.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * f); g = Math.round(g + (255 - g) * f); b = Math.round(b + (255 - b) * f); return `rgb(${r},${g},${b})`; };
const janelas = (x, y, w, h, cols, lins, cor, op = .9) => { let s = ''; const dx = w / cols, dy = h / lins; for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) s += `<rect x="${(x + i * dx + dx * .2).toFixed(0)}" y="${(y + j * dy + dy * .25).toFixed(0)}" width="${(dx * .6).toFixed(0)}" height="${(dy * .5).toFixed(0)}" fill="${cor}" opacity="${((i * 7 + j * 3) % 5 === 0 ? op * .4 : op).toFixed(2)}"/>`; return s; };
export function sedeSVG(hq, cor, nome) {
  const c1 = cor, c2 = clarear(cor, .45), vid = '#9be7ff'; let s = `<ellipse cx="0" cy="6" rx="170" ry="26" fill="#000" opacity=".35"/>`;
  switch (hq) {
    case 'garagem': s += `<rect x="-110" y="-120" width="220" height="120" fill="#d7ccc8"/><path d="M-130 -116 L0 -200 L130 -116Z" fill="${c1}"/><rect x="-80" y="-84" width="110" height="84" fill="#8d6e63"/>${[0, 1, 2, 3].map(k => `<line x1="-80" y1="${-70 + k * 18}" x2="30" y2="${-70 + k * 18}" stroke="#6d4c41" stroke-width="4"/>`).join('')}<rect x="50" y="-90" width="40" height="40" fill="${vid}"/><circle cx="-25" cy="-150" r="14" fill="${vid}"/>`; break;
    case 'predio': s += `<rect x="-90" y="-260" width="180" height="260" fill="${c1}"/><rect x="-90" y="-260" width="40" height="260" fill="#000" opacity=".18"/>${janelas(-80, -250, 160, 230, 5, 8, vid)}<rect x="-30" y="-40" width="60" height="40" fill="#263238"/>`; break;
    case 'torre': s += `<path d="M-70 0 L-70 -330 L0 -380 L70 -330 L70 0Z" fill="${c1}"/><path d="M0 -380 L70 -330 L70 0 L0 0Z" fill="#000" opacity=".2"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => `<line x1="-70" y1="${-30 - k * 28}" x2="70" y2="${-30 - k * 28}" stroke="${vid}" stroke-width="6" opacity=".75"/>`).join('')}<line x1="0" y1="-380" x2="0" y2="-440" stroke="#cfd8dc" stroke-width="6"/><circle cx="0" cy="-444" r="8" fill="#ff5252"/>`; break;
    case 'campus': s += `<rect x="-160" y="-90" width="120" height="90" rx="10" fill="${c2}"/><rect x="-30" y="-140" width="130" height="140" rx="10" fill="${c1}"/><rect x="110" y="-70" width="60" height="70" rx="8" fill="${c2}"/>${janelas(-150, -80, 100, 70, 4, 3, vid)}${janelas(-20, -130, 110, 120, 4, 5, vid)}${[-185, 185, -60, 80].map((x, k) => `<circle cx="${x}" cy="${k > 1 ? 20 : -20}" r="24" fill="#2e7d32"/>`).join('')}<rect x="-6" y="-176" width="12" height="40" fill="#cfd8dc"/><path d="M6 -176 L46 -166 L6 -156Z" fill="${c1}"/>`; break;
    case 'galpao': s += `<path d="M-170 0 L-170 -100 Q0 -190 170 -100 L170 0Z" fill="${c2}"/><path d="M-170 -100 Q0 -190 170 -100" fill="none" stroke="${c1}" stroke-width="16"/>${[-120, -60, 0, 60, 120].map(x => `<rect x="${x - 22}" y="-56" width="44" height="56" fill="#455a64"/><line x1="${x - 22}" y1="-40" x2="${x + 22}" y2="-40" stroke="#607d8b" stroke-width="4"/>`).join('')}`; break;
    case 'cubo': s += `<path d="M-110 -40 L0 -100 L110 -40 L110 -220 L0 -280 L-110 -220Z" fill="${vid}" opacity=".85"/><path d="M-110 -220 L0 -160 L110 -220 L0 -280Z" fill="#fff" opacity=".55"/><path d="M0 -160 L0 -100 M-110 -220 L-110 -40 L0 20 L110 -40 L110 -220 M0 -160 L0 20" stroke="${c1}" stroke-width="10" fill="none"/><path d="M-110 -40 L0 20 L0 -160 L-110 -220Z" fill="${c1}" opacity=".35"/>`; break;
    case 'domo': s += `<path d="M-160 0 A160 150 0 0 1 160 0Z" fill="${c1}"/>${[-110, -55, 0, 55, 110].map(x => `<path d="M${x} 0 Q${x * .6} -110 0 -150" stroke="${vid}" stroke-width="5" fill="none" opacity=".7"/>`).join('')}<path d="M-150 -50 Q0 -70 150 -50" stroke="${vid}" stroke-width="5" fill="none" opacity=".7"/><path d="M-120 -100 Q0 -120 120 -100" stroke="${vid}" stroke-width="5" fill="none" opacity=".7"/>`; break;
    case 'esfera': s += [[-90, -80, 80], [60, -110, 110], [150, -50, 50]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${vid}" opacity=".55" stroke="${c1}" stroke-width="8"/><path d="M${x - r} ${y} Q${x} ${y + r * .5} ${x + r} ${y} M${x} ${y - r} Q${x + r * .5} ${y} ${x} ${y + r}" stroke="${c1}" stroke-width="4" fill="none"/>`).join('') + `<circle cx="-30" cy="-30" r="18" fill="#2e7d32"/>`; break;
    case 'anel': s += `<ellipse cx="0" cy="-60" rx="170" ry="80" fill="${c1}"/><ellipse cx="0" cy="-60" rx="110" ry="46" fill="#2e7d32"/><ellipse cx="0" cy="-80" rx="170" ry="80" fill="none" stroke="${vid}" stroke-width="10" opacity=".8"/>${[-60, 0, 60].map(x => `<circle cx="${x}" cy="-62" r="14" fill="#43a047"/>`).join('')}`; break;
    case 'pagode': s += [0, 1, 2, 3].map(k => { const w = 150 - k * 28, y = -k * 75; return `<rect x="${-w * .7}" y="${y - 62}" width="${w * 1.4}" height="62" fill="${c2}"/><path d="M${-w - 20} ${y - 56} Q0 ${y - 100} ${w + 20} ${y - 56} L${w - 10} ${y - 76} Q0 ${y - 110} ${-w + 10} ${y - 76}Z" fill="${c1}"/>`; }).join('') + `<line x1="0" y1="-330" x2="0" y2="-380" stroke="${c1}" stroke-width="8"/>`; break;
    default: s += `<rect x="-90" y="-160" width="180" height="160" fill="${c1}"/>`;
  }
  const t = esc(nome); const w = Math.max(150, nome.length * 21 + 50);
  s += `<g transform="translate(0 50)"><rect x="${-w / 2}" y="-30" width="${w}" height="56" rx="12" fill="#0a1328" stroke="${c1}" stroke-width="6"/><circle cx="${-w / 2 + 28}" cy="-2" r="14" fill="${c1}"/><text x="${-w / 2 + 28}" y="5" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${t[0]}</text><text x="${-w / 2 + 52}" y="8" font-size="27" font-weight="700" fill="#e8f6ff" ${MONO}>${t}</text></g>`;
  return s;
}
// posição de cada sede: ao lado da casa que a cita (do lado de fora da curva), ou em volta do hub da região
export function posSedes(B) { const out = {}; const usados = {};
  for (const c of B.CASAS) { if (!c.ref || !B.EMPRESAS[c.ref] || out[c.ref]) continue; const lado = (Object.keys(out).length % 2) ? 1 : -1; const tr = B.TRACOS[c.seg]; const a = tr[Math.max(0, c.fi - 2)], b = tr[Math.min(tr.length - 1, c.fi + 2)]; const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    out[c.ref] = { x: Math.round(c.x - dy / n * 330 * lado), y: Math.round(c.y + dx / n * 330 * lado + (lado > 0 ? 260 : 0)), casa: c.n }; }
  for (const [id, E] of Object.entries(B.EMPRESAS)) { if (out[id]) continue; const R = B.REGIOES[E.reg]; if (!R) continue; const k = (usados[E.reg] = (usados[E.reg] || 0) + 1); const ang = -Math.PI / 2 + k * 1.3; out[id] = { x: Math.round(R.x + Math.cos(ang) * 600), y: Math.round(R.y + Math.sin(ang) * 420), casa: null }; }
  return out; }

export function svgMundo5(B) {
  const W = B.W, H = B.H; const r = rnd(42);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter,Roboto,'Segoe UI',Arial,sans-serif">`;
  s += `<defs><radialGradient id="oc5" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#0f2147"/><stop offset="1" stop-color="#060d1f"/></radialGradient>
    <pattern id="pt5" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="6" fill="#2c5d93"/></pattern>
    ${Object.entries(B.REGIOES).map(([id, R]) => `<radialGradient id="hub-${id}"><stop offset="0" stop-color="${R.cor}" stop-opacity=".55"/><stop offset=".6" stop-color="${R.cor}" stop-opacity=".16"/><stop offset="1" stop-color="${R.cor}" stop-opacity="0"/></radialGradient>`).join('')}</defs>`;
  s += `<rect width="${W}" height="${H}" fill="url(#oc5)"/>`;
  for (let x = 0; x <= W; x += 500) s += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#16305a" stroke-width="${x % 2000 ? 3 : 6}"/>`;
  for (let y = 0; y <= H; y += 500) s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#16305a" stroke-width="${y % 2000 ? 3 : 6}"/>`;
  for (const pts of CONTINENTES) { const d = suave(pts); s += `<path d="${d}" fill="#10264a" stroke="#2f6aa8" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="url(#pt5)" opacity=".8"/>`; }
  // estrelas/ruído (dados trafegando)
  for (let k = 0; k < 120; k++) s += `<circle cx="${(r() * W) | 0}" cy="${(r() * H) | 0}" r="${(2 + r() * 4) | 0}" fill="#5ad1ff" opacity="${(.15 + r() * .35).toFixed(2)}"/>`;
  // hubs das regiões
  for (const [id, R] of Object.entries(B.REGIOES)) { if (!B.CASAS.some(c => c.regiao === id)) continue;
    s += `<circle cx="${R.x}" cy="${R.y}" r="640" fill="url(#hub-${id})"/>`; }
  // rotas: trechos (circuito neon) e ligações (voo tracejado ou estrada)
  let d = ''; for (const sg of B.SEGMENTOS) d += pathDe(B.TRACOS[sg.id]) + ' ';
  s += `<path d="${d}" fill="none" stroke="#00e5ff" stroke-width="96" stroke-linecap="round" stroke-linejoin="round" opacity=".14"/><path d="${d}" fill="none" stroke="#0c2f4f" stroke-width="58" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#00e5ff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`;
  for (const l of ligacoes(B)) { const Ra = B.REGIOES[l.a.regiao] || {}, Rb = B.REGIOES[l.b.regiao] || {}; const voo = (Ra.pais !== Rb.pais) || Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y) > 1400; const dd = pathDe(l.pts);
    if (voo) { s += `<path d="${dd}" fill="none" stroke="#ffd600" stroke-width="12" stroke-dasharray="40 34" stroke-linecap="round" opacity=".85"/>`; const m = l.pts[Math.floor(l.pts.length / 2)], m2 = l.pts[Math.floor(l.pts.length / 2) + 1] || m; const ang = Math.atan2(m2[1] - m[1], m2[0] - m[0]) * 180 / Math.PI;
      s += `<g transform="translate(${m[0] | 0} ${m[1] | 0}) rotate(${ang.toFixed(0)})"><circle r="52" fill="#0a1328" stroke="#ffd600" stroke-width="6"/><path d="M-30 0 L30 0 M8 0 L-8 -26 M8 0 L-8 26 M-24 0 L-32 -12 M-24 0 L-32 12" stroke="#ffd600" stroke-width="9" stroke-linecap="round"/></g>`; }
    else s += `<path d="${dd}" fill="none" stroke="#0c2f4f" stroke-width="58" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="#00e5ff" stroke-width="10" stroke-linecap="round"/>`; }
  // sedes das empresas
  const P = posSedes(B);
  for (const [id, p] of Object.entries(P)) { const E = B.EMPRESAS[id]; if (p.casa != null) { const c = B.CASAS[p.casa]; s += `<line x1="${c.x}" y1="${c.y}" x2="${p.x}" y2="${p.y}" stroke="${E.cor}" stroke-width="6" stroke-dasharray="10 12" opacity=".8"/>`; }
    s += `<g class="sede5" data-emp="${id}" transform="translate(${p.x} ${p.y}) scale(.9)">${sedeSVG(E.hq, E.cor, E.nome)}</g>`; }
  // nomes dos hubs
  for (const [id, R] of Object.entries(B.REGIOES)) { if (!B.CASAS.some(c => c.regiao === id)) continue; const [cid, bairro] = R.nome.split(' · ');
    s += `<g class="reg5" transform="translate(${R.x} ${R.y - 470})"><text text-anchor="middle" font-size="92" font-weight="800" fill="#e8f6ff" letter-spacing="10" stroke="#060d1f" stroke-width="16" paint-order="stroke">${esc(cid.toUpperCase())}</text><text y="56" text-anchor="middle" font-size="40" fill="${R.cor}" ${MONO} stroke="#060d1f" stroke-width="10" paint-order="stroke">${esc((bairro || R.pais))} · UTC${R.fuso >= 0 ? '+' : ''}${R.fuso}${R.visto ? ' · visto' : ''}</text></g>`; }
  s += placasForks(B, { cor: '#7c4dff', borda: '#e8f6ff' }) + marcosCapitulo(B, { borda: '#0a1328', fonte: MONO }) + pinosCasas(B, 'mundo');
  s += `<g transform="translate(120 200)"><text font-size="110" font-weight="800" fill="#00e5ff" ${MONO}>&gt;_ VICE DEV</text><text y="70" font-size="44" fill="#9fb8d9" ${MONO}>mapa-múndi tech · de Varginha para o mundo</text></g>`;
  return s + '</svg>';
}
