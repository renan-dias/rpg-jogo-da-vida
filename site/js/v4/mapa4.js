// SVG do tabuleiro v4 no estilo de app de mapas: quadras, ruas, parques, lago, rio com pontes, serra,
// zona rural e a estrada da vida com as casas como pinos numerados. Mesmo desenho no celular, no telão e na impressão.
import { CASAS4, SEGMENTOS, TIPOS4, CAPITULOS, BIFURCACOES, REGIOES, TRACOS, MAPA_W, MAPA_H, CASA_TAM } from './dados/tabuleiro4.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function rnd(seed) { let k = seed % 233280; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; }
export const COR = { terra: '#f3f1ec', quadra: '#ebe8e1', predio: '#dedad2', predioL: '#cfcac0', rua: '#ffffff', ruaB: '#dcd8cf', parque: '#cdebc5', mata: '#b6deb0', agua: '#a7d5f5', aguaB: '#8ec5ec', via: '#fde293', viaB: '#efb42c', texto: '#5f6368', rotulo: '#3c4043' };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pathDe = (pts) => 'M' + pts.map(p => `${p[0]} ${p[1]}`).join(' L');
// rio: curva vertical que corta o mapa entre a largada e o campus (pontes onde a estrada cruza)
const RIO = (() => { const p = []; for (let y = -100; y <= MAPA_H + 100; y += 100) p.push([5000 + Math.sin(y / 700) * 140 + Math.sin(y / 230) * 30, y]); return p; })();
const xRio = (y) => 5000 + Math.sin(y / 700) * 140 + Math.sin(y / 230) * 30;
// lago (Orla do Lago): faixa à direita entre a estrada solo e o centro
const LAGO = (() => { const r = rnd(7), p = []; const cx = 7800, cy = 3880, rx = 2650, ry = 300; for (let a = 0; a < Math.PI * 2; a += Math.PI / 30) { const k = 1 + (r() - .5) * .12; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k * (a > Math.PI ? 1.15 : 1)]); } return p; })();
// caixas das regiões (a partir das casas de cada trecho)
function caixas() { const bx = {}; for (const c of CASAS4) { const b = bx[c.regiao] ||= { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; b.x0 = Math.min(b.x0, c.x); b.y0 = Math.min(b.y0, c.y); b.x1 = Math.max(b.x1, c.x); b.y1 = Math.max(b.y1, c.y); } return bx; }
function longeDaEstrada(x, y, m) { for (const tr of Object.values(TRACOS)) for (let i = 0; i < tr.length; i += 2) if (Math.abs(tr[i][0] - x) < m && Math.abs(tr[i][1] - y) < m) return false; return true; }
function quadras(b, seed, tipo) {
  const r = rnd(seed); let s = ''; const x0 = b.x0 - 260, x1 = b.x1 + 260, y0 = b.y0 - 300, y1 = b.y1 + 300; const passo = tipo === 'torres' ? 300 : 340;
  for (let x = x0; x < x1; x += passo) for (let y = y0; y < y1; y += passo) {
    const cx = x + passo / 2, cy = y + passo / 2; if (!longeDaEstrada(cx, cy, 190) || Math.abs(cx - xRio(cy)) < 260) continue;
    s += `<rect x="${x + 18}" y="${y + 18}" width="${passo - 36}" height="${passo - 36}" rx="10" fill="${COR.quadra}"/>`;
    if (tipo === 'campus' && r() < .35) { s += `<rect x="${x + 30}" y="${y + 30}" width="${passo - 60}" height="${passo - 60}" rx="16" fill="${COR.parque}"/>`; continue; }
    const n = tipo === 'torres' ? 2 : tipo === 'industria' ? 1 : 3 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) { const w = tipo === 'industria' ? passo - 80 : 50 + r() * 70, h = tipo === 'industria' ? passo - 110 : 50 + r() * 70; const px = x + 30 + r() * (passo - 60 - w), py = y + 30 + r() * (passo - 60 - h);
      s += `<rect x="${px | 0}" y="${py | 0}" width="${w | 0}" height="${h | 0}" rx="4" fill="${tipo === 'torres' ? '#d3d7de' : COR.predio}" stroke="${tipo === 'torres' ? '#b7bcc6' : COR.predioL}" stroke-width="3"/>`;
      if (tipo === 'torres') s += `<rect x="${(px + 6) | 0}" y="${(py + 6) | 0}" width="${(w - 12) | 0}" height="${(h - 12) | 0}" rx="3" fill="none" stroke="#c2c7d0" stroke-width="3"/>`;
      if (tipo === 'industria') s += `<circle cx="${(px + w - 30) | 0}" cy="${(py + 30) | 0}" r="16" fill="#c9c4ba"/>`; }
  }
  // ruas da quadra
  for (let x = x0; x <= x1; x += passo) s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${COR.rua}" stroke-width="22"/>`;
  for (let y = y0; y <= y1; y += passo) s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${COR.rua}" stroke-width="22"/>`;
  return s;
}
function campos(b, seed) { const r = rnd(seed); let s = ''; const cores = ['#e6efc9', '#dfeab9', '#efe9c4', '#d6e8bf'];
  for (let x = b.x0 - 300; x < b.x1 + 300; x += 420) for (let y = b.y0 - 330; y < b.y1 + 330; y += 330) { if (!longeDaEstrada(x + 200, y + 160, 210)) continue;
    s += `<rect x="${x}" y="${y}" width="400" height="310" rx="18" fill="${cores[Math.floor(r() * 4)]}" stroke="#e9e5d8" stroke-width="6"/>`;
    for (let k = 1; k < 5; k++) s += `<line x1="${x + 20}" y1="${y + k * 62}" x2="${x + 380}" y2="${y + k * 62}" stroke="#cfdcab" stroke-width="5" opacity=".6"/>`; }
  return s; }
function arvores(x0, x1, y0, y1, n, seed) { const r = rnd(seed); let s = ''; for (let k = 0; k < n; k++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (!longeDaEstrada(x, y, 170)) continue; s += `<circle cx="${x | 0}" cy="${y | 0}" r="${(26 + r() * 22) | 0}" fill="${COR.mata}"/>`; } return s; }
function serra(x0, y0, x1, y1, seed) { const r = rnd(seed); let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="200" fill="#e2ecd9"/>`;
  for (let k = 0; k < 9; k++) { const cx = x0 + 200 + r() * (x1 - x0 - 400), cy = y0 + 200 + r() * (y1 - y0 - 400), R = 200 + r() * 220; for (let c = 0; c < 5; c++) s += `<ellipse cx="${cx | 0}" cy="${(cy + c * 6) | 0}" rx="${(R * (1 - c * .18)) | 0}" ry="${(R * .62 * (1 - c * .18)) | 0}" fill="none" stroke="#b9cfa8" stroke-width="5"/>`;
    s += `<path d="M${cx - 40} ${cy + 16} L${cx} ${cy - 46} L${cx + 40} ${cy + 16}Z" fill="#a1887f" opacity=".55"/>`; }
  return s; }
const ICONE_POI = { hospital: ['#d93025', 'H'], escola: ['#1a73e8', '✎'], shopping: ['#f29900', '🛍'], posto: ['#5f6368', '⛽'], igreja: ['#8430ce', '✝'], mercado: ['#188038', '🛒'], praia: ['#0288d1', '⛱'], fabrica: ['#5f6368', '⚙'], banco: ['#00796b', '$'], estadio: ['#34a853', '⚽'] };
function poi(x, y, tipo, nome) { const [c, ic] = ICONE_POI[tipo]; return `<g><circle cx="${x}" cy="${y}" r="34" fill="${c}" stroke="#fff" stroke-width="6"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="36" fill="#fff" font-family="Arial,sans-serif" font-weight="700">${ic}</text><text x="${x + 48}" y="${y + 12}" font-size="34" fill="${c}" font-weight="600" stroke="#fff" stroke-width="8" paint-order="stroke">${esc(nome)}</text></g>`; }
const POIS = [[1500, 430, 'escola', 'E. E. Industrial'], [2600, 980, 'mercado', 'Mercado do Zé'], [3900, 400, 'igreja', 'Matriz do Cafezal'], [6200, 620, 'escola', 'Univ. Federal de Vice'], [8600, 600, 'shopping', 'Vice Shopping'], [9400, 1290, 'fabrica', 'Usina Café Vice'],
  [7000, 1300, 'posto', 'Posto Estrada'], [8000, 2350, 'hospital', 'Hospital Regional'], [9600, 2180, 'estadio', 'Estádio Municipal'], [2600, 1350, 'banco', 'Banco Central Vice'], [2900, 2550, 'mercado', 'Feira da Roça'], [7400, 3720, 'praia', 'Prainha do Lago'],
  [3200, 3600, 'escola', 'Escola Municipal Jardim'], [8000, 4850, 'hospital', 'Santa Casa'], [4000, 4400, 'shopping', 'Polo Criativo'], [5600, 5560, 'praia', 'Mirante da Serra']];

export function svgMapa4({ impressao = false } = {}) {
  const T = CASA_TAM; const bx = caixas();
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAPA_W} ${MAPA_H}" width="${MAPA_W}" height="${MAPA_H}" font-family="Roboto,'Segoe UI',Arial,sans-serif">`;
  s += `<rect width="${MAPA_W}" height="${MAPA_H}" fill="${COR.terra}"/>`;
  // regiões (manchas de cor) e cenário
  for (const [id, b] of Object.entries(bx)) { const R = REGIOES[id]; s += `<rect x="${b.x0 - 330}" y="${b.y0 - 360}" width="${b.x1 - b.x0 + 660}" height="${b.y1 - b.y0 + 720}" rx="160" fill="${R.cor}" opacity=".55"/>`; }
  for (const [id, b] of Object.entries(bx)) { const R = REGIOES[id], seed = id.length * 997 + Math.round(b.x0);
    if (R.tipo === 'rural') { s += campos(b, seed); s += arvores(b.x0, b.x1, b.y0 - 300, b.y1 + 300, 60, seed); }
    else if (R.tipo === 'serra') s += arvores(b.x0, b.x1, b.y0 - 330, b.y1 + 300, 70, seed);
    else if (R.tipo === 'praia') s += arvores(b.x0, b.x1, b.y0 - 330, b.y0 - 120, 30, seed);
    else s += quadras(b, seed, R.tipo); }
  // parques
  for (const [x, y, w, h] of [[300, 1150, 700, 330], [8800, 2350, 900, 300], [1900, 2700, 700, 260], [9600, 4750, 800, 300], [6400, 2500, 700, 260]]) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="60" fill="${COR.parque}"/>` + arvores(x + 40, x + w - 40, y + 40, y + h - 40, 14, x + y);
  // serra (montanhas) e lago
  s += serra(80, 3600, 2050, 5000, 31);
  s += `<path d="${pathDe(LAGO)}Z" fill="${COR.agua}" stroke="${COR.aguaB}" stroke-width="10"/>`;
  s += `<path d="${pathDe(LAGO.map(([x, y]) => [x + (x - 7800) * -.04, y + (y - 3880) * -.2]))}Z" fill="none" stroke="#fff" stroke-width="4" opacity=".5" stroke-dasharray="30 40"/>`;
  // rio
  s += `<path d="${pathDe(RIO)}" fill="none" stroke="${COR.aguaB}" stroke-width="150" stroke-linecap="round"/><path d="${pathDe(RIO)}" fill="none" stroke="${COR.agua}" stroke-width="126" stroke-linecap="round"/>`;
  // avenidas secundárias (ligam bairros)
  for (const [a, b] of [[[0, 1350], [MAPA_W, 1300]], [[0, 2650], [MAPA_W, 2620]], [[0, 3800], [4200, 3850]], [[0, 4950], [MAPA_W, 4980]], [[2900, 0], [2900, MAPA_H]], [[7600, 0], [7700, 3560]], [[7700, 4220], [7650, MAPA_H]]]) {
    s += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${COR.ruaB}" stroke-width="60"/><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#fff" stroke-width="48"/>`; }
  // estrada da vida (via principal, estilo rodovia) com ligações entre trechos
  let d = ''; const ligs = []; for (const sg of SEGMENTOS) { const tr = TRACOS[sg.id]; d += pathDe(tr) + ' '; for (const v of sg.vai) { const a = tr[tr.length - 1], b = CASAS4[v]; const nxt = TRACOS[CASAS4[v].seg]; const c = nxt ? nxt[0] : [b.x, b.y];
      const mx = (a[0] + c[0]) / 2, alto = Math.abs(a[1] - c[1]) > 600; const c1 = [alto ? a[0] + (a[0] > 5000 ? 500 : -500) : mx, a[1]], c2 = [alto ? c[0] + (c[0] > 5000 ? 500 : -500) : mx, c[1]];
      ligs.push([a, c1, c2, c]); d += `M${a[0]} ${a[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${c[0]} ${c[1]} `; } }
  s += `<path d="${d}" fill="none" stroke="${COR.viaB}" stroke-width="128" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<path d="${d}" fill="none" stroke="${COR.via}" stroke-width="104" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="40 46" stroke-linejoin="round" opacity=".9"/>`;
  // pontes onde a estrada cruza o rio (trechos e ligações)
  const linhas = Object.values(TRACOS).slice(); for (const lk of ligs) { const [a, c1, c2, b] = lk, pts = []; for (let t = 0; t <= 1.0001; t += .02) { const u = 1 - t; pts.push([u*u*u*a[0] + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*b[0], u*u*u*a[1] + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*b[1]]); } linhas.push(pts); }
  for (const tr of linhas) for (let i = 1; i < tr.length; i++) { const [x0, y0] = tr[i - 1], [x1, y1] = tr[i]; if ((x0 - xRio(y0)) * (x1 - xRio(y1)) < 0) { const x = (x0 + x1) / 2, y = (y0 + y1) / 2, ang = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
      s += `<g transform="translate(${x | 0} ${y | 0}) rotate(${ang.toFixed(1)})"><rect x="-130" y="-80" width="260" height="160" rx="10" fill="#8d8a84"/><rect x="-130" y="-62" width="260" height="124" fill="${COR.via}"/><line x1="-130" y1="-72" x2="130" y2="-72" stroke="#5f5c57" stroke-width="10"/><line x1="-130" y1="72" x2="130" y2="72" stroke="#5f5c57" stroke-width="10"/></g>`; } }
  // rótulos das regiões
  for (const [id, b] of Object.entries(bx)) { const R = REGIOES[id]; const x = (b.x0 + b.x1) / 2, y = b.y0 - 190;
    s += `<text x="${x | 0}" y="${y | 0}" text-anchor="middle" font-size="72" font-weight="500" fill="${COR.texto}" letter-spacing="8" stroke="${COR.terra}" stroke-width="14" paint-order="stroke" opacity=".9">${esc(R.nome.toUpperCase())}</text>`; }
  s += `<text x="7800" y="3900" text-anchor="middle" font-size="80" font-style="italic" fill="#4a8ec4" letter-spacing="10">Lago de Furnas</text>`;
  s += `<text transform="translate(5230 2700) rotate(90)" font-size="52" font-style="italic" fill="#4a8ec4" letter-spacing="6">Rio Verde</text>`;
  s += `<text x="1060" y="4300" text-anchor="middle" font-size="64" font-style="italic" fill="#7a8b6a" letter-spacing="8">Serra da Mantiqueira</text>`;
  for (const p of POIS) s += poi(...p);
  // placas das encruzilhadas
  for (const sg of SEGMENTOS.filter(g => g.fork)) { const f = CASAS4[sg.fim], B = BIFURCACOES[sg.fork];
    sg.vai.forEach((v, i) => { const c = CASAS4[v]; const txt = B.op[i], w = txt.length * 30 + 110, x = (f.x + c.x) / 2 + (c.x > f.x ? 60 : -60), y = c.y + (i === 0 ? -1 : 1) * 210;
      s += `<g><rect x="${x - w / 2}" y="${y - 46}" width="${w}" height="88" rx="14" fill="#1a73e8" stroke="#fff" stroke-width="8"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="46" font-weight="700" fill="#fff">${i === 0 ? '↱' : '↳'} ${esc(txt)}</text></g>`; }); }
  // capítulos: marcos na estrada
  for (const C of CAPITULOS) { const c = CASAS4.find(k => k.cap === C.n); if (!c) continue; const txt = `CAPÍTULO ${C.n} · ${C.nome.toUpperCase()} · ${C.sub}`, w = txt.length * 27 + 80; const x = Math.max(60, Math.min(MAPA_W - w - 60, c.x - w / 2)), y = c.y - (C.n === 1 ? 260 : 300);
    s += `<g><rect x="${x}" y="${y - 52}" width="${w}" height="84" rx="42" fill="${C.cor}" stroke="#fff" stroke-width="8"/><text x="${x + w / 2}" y="${y + 6}" text-anchor="middle" font-size="44" font-weight="700" fill="#fff" letter-spacing="2">${esc(txt)}</text></g>`; }
  // casas: pinos numerados
  for (const c of CASAS4) { const t = TIPOS4[c.tipo]; const big = c.tipo === 'inicio' || c.tipo === 'final' || c.tipo === 'escolha'; const r = big ? T * .5 : T * .4;
    s += `<g id="casa-${c.n}" class="casa4"><circle cx="${c.x}" cy="${c.y + 8}" r="${r + 4}" fill="#000" opacity=".18"/><circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${t.cor}" stroke="#fff" stroke-width="${big ? 14 : 11}"/>`;
    s += `<text x="${c.x}" y="${c.y + (big ? 26 : 22)}" text-anchor="middle" font-size="${big ? 74 : c.n > 99 ? 54 : 62}" font-weight="700" fill="#fff">${c.n}</text>`;
    s += `<text x="${c.x}" y="${c.y + r + 46}" text-anchor="middle" font-size="${t.rot.length > 9 ? 32 : 36}" font-weight="700" fill="${t.cor}" stroke="#fff" stroke-width="9" paint-order="stroke" letter-spacing="1">${esc(t.rot)}</text>`;
    if (big || c.n % 5 === 0) s += `<text x="${c.x}" y="${c.y - r - 18}" text-anchor="middle" font-size="30" font-weight="600" fill="${COR.texto}" stroke="#fff" stroke-width="8" paint-order="stroke">${Math.floor(c.idade)} anos</text>`;
    s += `</g>`; }
  // marca, bússola e escala
  s += `<g transform="translate(${MAPA_W - 360} 240)"><circle r="110" fill="#fff" stroke="#dadce0" stroke-width="8"/><path d="M0 -84 L30 0 L0 -12 L-30 0Z" fill="#d93025"/><path d="M0 84 L30 0 L0 12 L-30 0Z" fill="#9aa0a6"/><text y="-122" text-anchor="middle" font-size="48" font-weight="700" fill="#3c4043">N</text></g>`;
  if (impressao) {
    s += `<g transform="translate(170 3800)"><rect x="-40" y="-110" width="1460" height="170" rx="24" fill="#fff" stroke="#dadce0" stroke-width="6"/><text x="0" y="-20" font-size="96" font-weight="700" fill="#1a73e8">Vice</text><text x="230" y="-20" font-size="96" font-weight="400" fill="#3c4043">Maps · O Jogo da Vida</text><text x="0" y="40" font-size="40" fill="${COR.texto}">Dos 18 aos 65 · 184 casas · cada escolha muda o caminho</text></g>`;
  }
  return s + `</svg>`;
}
export function svgLegenda4() {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2970 2100" width="2970" height="2100" font-family="Roboto,Arial,sans-serif"><rect width="2970" height="2100" fill="#fff"/>`;
  s += `<text x="140" y="230" font-size="110" font-weight="700" fill="#1a73e8">Vice</text><text x="420" y="230" font-size="110" fill="#3c4043">Maps · O Jogo da Vida</text>`;
  s += `<text x="140" y="320" font-size="44" fill="#5f6368">Tabuleiro v4 · 184 casas (0 a 183) em 12 folhas A4: 4 colunas × 3 linhas. Montado fica com uns 104 × 54 cm.</text>`;
  s += `<text x="140" y="380" font-size="38" fill="#5f6368">Folhas 1 a 4 na linha de cima, 5 a 8 no meio, 9 a 12 embaixo. Os números das casas são os mesmos do app.</text>`;
  let y = 500, col = 0; for (const [, t] of Object.entries(TIPOS4)) { const x = 140 + col * 560; s += `<circle cx="${x + 34}" cy="${y - 14}" r="32" fill="${t.cor}" stroke="#fff" stroke-width="5"/><text x="${x + 84}" y="${y}" font-size="36" font-weight="700" fill="#3c4043">${esc(t.nome)}</text>`; col++; if (col === 3) { col = 0; y += 82; } }
  let yy = 500; s += `<text x="1900" y="${yy - 20}" font-size="52" font-weight="700" fill="#3c4043">Como se joga a v4</text>`;
  const regras = ['1. Todo mundo gira o D20 no celular.', '    Maior número começa; empate gira de novo.', '2. Cada um joga na sua vez (fila na tela).', '3. No começo o dado é 0 ou 1:', '    0 = fica parado e responde uma reflexão.', '4. No capítulo 2 a vida acelera: dado D6.', '5. Placas azuis = encruzilhadas: você escolhe.', '6. Concessionária, Loja de celular e Imobiliária:', '    à vista, financiado, consórcio ou parcelado.', '    O app mostra os juros e o custo total.', '7. O carro mostra a família: pino rosa = cônjuge,', '    azul/rosa claro = filhos. Sem lugar? "a pé".', '8. Aos 65: patrimônio, bens e bem-estar.'];
  for (const r of regras) { yy += 62; s += `<text x="1900" y="${yy}" font-size="36" fill="#3c4043">${esc(r)}</text>`; }
  return s + `</svg>`;
}
export { CASAS4, MAPA_W, MAPA_H, TIPOS4 };
