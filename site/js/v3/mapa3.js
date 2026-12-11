// SVG do tabuleiro v3 (mesmo desenho no celular, no painel do mestre, no telão e na impressão).
import { CASAS3, SEGMENTOS, TIPOS3, CAPITULOS, BIFURCACOES, MAPA_W, MAPA_H, CASA_TAM } from './dados/tabuleiro3.js';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ICONE = { pagamento: '$', casamento: '♥', filho: '✿', aniversario: '★', hospital: '+', prisao: '!', imposto: '%', sorte: '☘', reves: '↯', crise: '▼', oportunidade: '▲', festa: '♪', viagem: '✈', escolha: '⇆', concurso: '§', empresa: '⌂', formatura: '✎' };
function rnd(seed) { let k = seed; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; }
function predios(x0, x1, yBase, cor, seed, alto) {
  let s = '', x = x0; const r = rnd(seed);
  while (x < x1) { const w = 90 + r() * 160, h = (alto ? 160 : 90) + r() * (alto ? 300 : 140); s += `<rect x="${x | 0}" y="${(yBase - h) | 0}" width="${w | 0}" height="${h | 0}" fill="${cor}" opacity=".13"/>`;
    for (let wy = yBase - h + 22; wy < yBase - 30; wy += 54) for (let wx = x + 16; wx < x + w - 22; wx += 40) if (r() > .4) s += `<rect x="${wx | 0}" y="${wy | 0}" width="16" height="22" fill="${cor}" opacity=".18"/>`;
    x += w + 26 + r() * 70; }
  return s;
}
function arvores(x0, x1, y, cor, seed) { let s = '', x = x0; const r = rnd(seed); while (x < x1) { const h = 40 + r() * 50; s += `<rect x="${x - 6}" y="${y - h * .4}" width="12" height="${h * .5}" fill="#7c5a3a" opacity=".35"/><circle cx="${x}" cy="${y - h * .6}" r="${h * .55}" fill="${cor}" opacity=".28"/>`; x += 70 + r() * 110; } return s; }
function casinhas(x0, x1, y, cor, seed) { let s = '', x = x0; const r = rnd(seed); while (x < x1) { const w = 90 + r() * 40; s += `<rect x="${x}" y="${y - 70}" width="${w}" height="70" fill="${cor}" opacity=".16"/><path d="M${x - 10} ${y - 70} L${x + w / 2} ${y - 120} L${x + w + 10} ${y - 70}Z" fill="${cor}" opacity=".24"/>`; x += w + 50 + r() * 90; } return s; }
function ondas(x0, x1, y) { let s = ''; for (let k = 0; k < 3; k++) { let d = `M${x0} ${y + k * 34}`; for (let x = x0; x < x1; x += 80) d += ` q20 -16 40 0 t40 0`; s += `<path d="${d}" fill="none" stroke="#0284c7" stroke-width="8" opacity=".22"/>`; } return s; }
const CENARIO = { S0: 'casas', A1: 'predios', B1: 'fabrica', M1: 'predios', A2: 'arranha', B2: 'arvores', M2: 'casas', A3: 'casas', B3: 'arvores', M3: 'predios', A4: 'predios', B4: 'arranha', M4: 'orla' };
export function linhaEstrada(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.abs(dy) < 2) return `M${a.x} ${a.y} L${b.x} ${b.y}`;
  if (Math.abs(dx) >= Math.abs(dy)) return `M${a.x} ${a.y} C${a.x + dx * .5} ${a.y} ${a.x + dx * .5} ${b.y} ${b.x} ${b.y}`;
  return `M${a.x} ${a.y} C${a.x} ${a.y + dy * .55} ${b.x} ${b.y - dy * .55} ${b.x} ${b.y}`;
}
export function svgMapa3({ impressao = false } = {}) {
  const T = CASA_TAM;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAPA_W} ${MAPA_H}" width="${MAPA_W}" height="${MAPA_H}" font-family="'Barlow Condensed','Arial Narrow',Arial,sans-serif">`;
  s += `<rect width="${MAPA_W}" height="${MAPA_H}" fill="#f4efe4"/>`;
  // faixas por linha (cor do capítulo predominante)
  const faixas = [[330, 1290, 2], [1400, 2400, 3], [2490, 3500, 4], [3600, 4590, 5], [4680, 5330, 6]];
  for (const [y0, y1, cap] of faixas) s += `<rect x="260" y="${y0}" width="${MAPA_W - 520}" height="${y1 - y0}" rx="120" fill="${CAPITULOS[cap - 1].cor}" opacity=".07"/>`;
  // cenário atrás das pistas
  for (const sg of SEGMENTOS) { const a = CASAS3[sg.ini], b = CASAS3[sg.fim]; const x0 = Math.min(a.x, b.x) - 60, x1 = Math.max(a.x, b.x) + 60, cor = CAPITULOS[a.cap - 1].cor, tipo = CENARIO[sg.id], seed = sg.ini * 97 + 13;
    const yTop = a.y - T / 2 - 40, yBot = a.y + T / 2 + 150;
    const lane = sg.fork == null && /^[AB]/.test(sg.id) ? sg.id[0] : 'M';
    const ys = lane === 'A' ? [yTop] : lane === 'B' ? [yBot] : [yTop, yBot];
    for (const y of ys) { if (tipo === 'predios' || tipo === 'fabrica') s += predios(x0, x1, y, cor, seed + y, false); else if (tipo === 'arranha') s += predios(x0, x1, y, '#1e293b', seed + y, true); else if (tipo === 'arvores') s += arvores(x0, x1, y, '#15803d', seed + y); else if (tipo === 'casas') s += casinhas(x0, x1, y, cor, seed + y); else if (tipo === 'orla') s += ondas(x0, x1, y - 40); }
    if (tipo === 'fabrica') for (let x = x0 + 120; x < x1; x += 900) s += `<rect x="${x}" y="${yBot - 330}" width="44" height="200" fill="#475569" opacity=".2"/><circle cx="${x + 22}" cy="${yBot - 360}" r="40" fill="#94a3b8" opacity=".25"/>`; }
  // estrada: trechos retos + ligações curvas
  let d = '';
  for (const sg of SEGMENTOS) { const a = CASAS3[sg.ini], b = CASAS3[sg.fim]; d += `M${a.x} ${a.y} L${b.x} ${b.y} `; for (const v of sg.vai) d += linhaEstrada(b, CASAS3[v]) + ' '; }
  s += `<path d="${d}" fill="none" stroke="#1f2328" stroke-width="170" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<path d="${d}" fill="none" stroke="#f4efe4" stroke-width="7" stroke-dasharray="44 44" stroke-linejoin="round"/>`;
  // placas das bifurcações
  for (const sg of SEGMENTOS.filter(g => g.fork)) { const f = CASAS3[sg.fim], B = BIFURCACOES[sg.fork];
    sg.vai.forEach((v, i) => { const c = CASAS3[v]; const txt = B.op[i].toUpperCase(), w = txt.length * 34 + 70, x = (f.x + c.x) / 2, y = i === 0 ? c.y - T / 2 - 80 : c.y + T / 2 + 80;
      s += `<g><rect x="${x - w / 2}" y="${y - 52}" width="${w}" height="92" rx="46" fill="#111827"/><text x="${x}" y="${y + 12}" text-anchor="middle" font-size="58" font-weight="800" fill="#fde68a" letter-spacing="2">${i === 0 ? '↗' : '↘'} ${esc(txt)}</text></g>`; }); }
  // bandeiras de capítulo
  for (const C of CAPITULOS) { const c = CASAS3.find(k => k.cap === C.n); if (!c) continue; const txt = `CAP. ${C.n} · ${C.nome.toUpperCase()} · ${C.sub.toUpperCase()}`, w = txt.length * 30 + 90; const x = Math.max(160, Math.min(MAPA_W - w - 40, c.x - 60)), y = c.y - T / 2 - (C.n === 1 ? 150 : 260);
    s += `<g><line x1="${c.x}" y1="${y + 20}" x2="${c.x}" y2="${c.y - T / 2}" stroke="${C.cor}" stroke-width="12"/><rect x="${x - 60}" y="${y - 60}" width="${w}" height="100" rx="18" fill="${C.cor}"/><text x="${x - 60 + w / 2}" y="${y + 10}" text-anchor="middle" font-size="54" font-weight="800" fill="#fff" letter-spacing="2">${esc(txt)}</text></g>`; }
  // casas
  for (const c of CASAS3) { const t = TIPOS3[c.tipo]; const big = c.tipo === 'inicio' || c.tipo === 'final' || c.tipo === 'escolha'; const w = big ? T * 1.35 : T; const ic = ICONE[c.tipo];
    s += `<g id="casa-${c.n}"><rect x="${c.x - w / 2}" y="${c.y - w / 2}" width="${w}" height="${w}" rx="30" fill="#fffdf8" stroke="${t.cor}" stroke-width="12"/>`;
    s += `<rect x="${c.x - w / 2 + 6}" y="${c.y - w / 2 + 6}" width="${w - 12}" height="${w * .3}" rx="22" fill="${t.cor}"/>`;
    s += `<text x="${c.x}" y="${c.y - w / 2 + w * .235}" text-anchor="middle" font-size="${big ? 46 : t.rot.length > 9 ? 27 : 36}" font-weight="800" fill="#fff" letter-spacing="1">${esc(t.rot)}</text>`;
    s += `<text x="${c.x}" y="${c.y + w * .17}" text-anchor="middle" font-size="${big ? 112 : 96}" font-weight="800" fill="#1f1f1f">${c.n}</text>`;
    s += `<text x="${c.x}" y="${c.y + w * .4}" text-anchor="middle" font-size="36" font-weight="600" fill="#6b7280">${Math.floor(c.idade)} anos</text>`;
    if (ic) s += `<circle cx="${c.x + w / 2 - 34}" cy="${c.y + w / 2 - 34}" r="30" fill="${t.cor}"/><text x="${c.x + w / 2 - 34}" y="${c.y + w / 2 - 20}" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" font-family="Arial,sans-serif">${ic}</text>`;
    s += `</g>`; }
  // título
  s += `<g><text x="420" y="250" font-size="150" font-weight="800" fill="#1f1f1f">VICE VARGINHA</text><text x="420" y="330" font-size="60" font-weight="600" fill="#555">O Jogo da Vida · dos 18 aos 65 · cada escolha muda o caminho</text></g>`;
  if (impressao) {
    let lx = 2400, ly = 5240; s += `<g font-size="40" fill="#1f1f1f">`;
    for (const [k, t] of Object.entries(TIPOS3)) { if (k === 'inicio') continue; s += `<rect x="${lx}" y="${ly - 36}" width="44" height="44" rx="8" fill="${t.cor}"/><text x="${lx + 56}" y="${ly}">${esc(t.nome)}</text>`; lx += 420; if (lx > 7500) { lx = 2400; ly += 58; } }
    s += `</g>`;
  }
  return s + `</svg>`;
}
export { CASAS3, MAPA_W, MAPA_H };
