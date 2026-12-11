// Mapa "cidade" da v5 (modo 1º ano): mesmo visual de app de mapas da v4, gerado a partir do tabuleiro (quadras,
// parques, avenidas, pontos de interesse, estrada da vida e pinos). A Vida clássica continua usando o svgMapa4.
import { esc, rnd, pathDe, caixas, longe, ligacoes, pinosCasas, placasForks, marcosCapitulo } from './mapa5-comum.js';
export const COR = { terra: '#f3f1ec', quadra: '#ebe8e1', predio: '#dedad2', predioL: '#cfcac0', rua: '#ffffff', ruaB: '#dcd8cf', parque: '#cdebc5', mata: '#b6deb0', agua: '#a7d5f5', aguaB: '#8ec5ec', via: '#fde293', viaB: '#efb42c', texto: '#5f6368' };
function quadras(B, b, seed, tipo) {
  const r = rnd(seed); let s = ''; const x0 = b.x0 - 240, x1 = b.x1 + 240, y0 = b.y0 - 260, y1 = b.y1 + 260; const passo = tipo === 'torres' ? 300 : 340;
  for (let x = x0; x < x1; x += passo) for (let y = y0; y < y1; y += passo) {
    const cx = x + passo / 2, cy = y + passo / 2; if (!longe(B, cx, cy, 190)) continue;
    s += `<rect x="${x + 18}" y="${y + 18}" width="${passo - 36}" height="${passo - 36}" rx="10" fill="${COR.quadra}"/>`;
    if (tipo === 'campus' && r() < .35) { s += `<rect x="${x + 30}" y="${y + 30}" width="${passo - 60}" height="${passo - 60}" rx="16" fill="${COR.parque}"/>`; continue; }
    const n = tipo === 'torres' ? 2 : tipo === 'industria' ? 1 : 3 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) { const w = tipo === 'industria' ? passo - 80 : 50 + r() * 70, h = tipo === 'industria' ? passo - 110 : 50 + r() * 70; const px = x + 30 + r() * (passo - 60 - w), py = y + 30 + r() * (passo - 60 - h);
      s += `<rect x="${px | 0}" y="${py | 0}" width="${w | 0}" height="${h | 0}" rx="4" fill="${COR.predio}" stroke="${COR.predioL}" stroke-width="3"/>`;
      if (tipo === 'industria') s += `<circle cx="${(px + w - 30) | 0}" cy="${(py + 30) | 0}" r="16" fill="#c9c4ba"/>`; } }
  for (let x = x0; x <= x1; x += passo) s += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="${COR.rua}" stroke-width="22"/>`;
  for (let y = y0; y <= y1; y += passo) s += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="${COR.rua}" stroke-width="22"/>`;
  return s; }
function arvores(B, x0, x1, y0, y1, n, seed) { const r = rnd(seed); let s = ''; for (let k = 0; k < n; k++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (!longe(B, x, y, 170)) continue; s += `<circle cx="${x | 0}" cy="${y | 0}" r="${(26 + r() * 22) | 0}" fill="${COR.mata}"/>`; } return s; }
const ICONE_POI = { hospital: ['#d93025', 'H'], escola: ['#1a73e8', '✎'], shopping: ['#f29900', '🛍'], posto: ['#5f6368', '⛽'], igreja: ['#8430ce', '✝'], mercado: ['#188038', '🛒'], praia: ['#0288d1', '⛱'], fabrica: ['#5f6368', '⚙'], banco: ['#00796b', '$'], estadio: ['#34a853', '⚽'] };
function poi(x, y, tipo, nome) { const [c, ic] = ICONE_POI[tipo] || ['#5f6368', '•']; return `<g class="poi5"><circle cx="${x}" cy="${y}" r="34" fill="${c}" stroke="#fff" stroke-width="6"/><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="36" fill="#fff" font-weight="700">${ic}</text><text x="${x + 48}" y="${y + 12}" font-size="34" fill="${c}" font-weight="600" stroke="#fff" stroke-width="8" paint-order="stroke">${esc(nome)}</text></g>`; }

export function svgCidade5(B) {
  const W = B.W, H = B.H, bx = caixas(B), cen = B.cen || {};
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Roboto,'Segoe UI',Arial,sans-serif">`;
  s += `<rect width="${W}" height="${H}" fill="${COR.terra}"/>`;
  for (const [id, b] of Object.entries(bx)) { const R = B.REGIOES[id] || {}; s += `<rect x="${b.x0 - 300}" y="${b.y0 - 250}" width="${b.x1 - b.x0 + 600}" height="${b.y1 - b.y0 + 500}" rx="150" fill="${R.cor || '#eee'}" opacity=".55"/>`; }
  for (const [id, b] of Object.entries(bx)) { const R = B.REGIOES[id] || {}, seed = id.length * 997 + Math.round(b.x0);
    if (R.tipo === 'rural') s += arvores(B, b.x0, b.x1, b.y0 - 250, b.y1 + 250, 50, seed); else s += quadras(B, b, seed, R.tipo); }
  for (const [x, y, w, h] of cen.parques || []) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="50" fill="${COR.parque}"/>` + arvores(B, x + 30, x + w - 30, y + 20, y + h - 20, 8, x + y);
  // avenidas que ligam as linhas da estrada
  for (const x of [180, W - 180]) s += `<path d="M${x} 0 L${x} ${H}" stroke="${COR.ruaB}" stroke-width="60"/><path d="M${x} 0 L${x} ${H}" stroke="#fff" stroke-width="48"/>`;
  let d = ''; for (const sg of B.SEGMENTOS) d += pathDe(B.TRACOS[sg.id]) + ' '; for (const l of ligacoes(B)) d += pathDe(l.pts) + ' ';
  s += `<path d="${d}" fill="none" stroke="${COR.viaB}" stroke-width="128" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${COR.via}" stroke-width="104" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="40 46" opacity=".9"/>`;
  for (const [id] of Object.entries(bx)) { const R = B.REGIOES[id] || {}; const cs = B.CASAS.filter(c => c.regiao === id); const m = cs[Math.floor(cs.length / 2)]; const ym = cs.reduce((a, c) => a + c.y, 0) / cs.length; s += `<text class="reg5" x="${Math.max(500, Math.min(B.W - 500, m.x)) | 0}" y="${(ym + 250) | 0}" text-anchor="middle" font-size="64" font-weight="500" fill="${COR.texto}" letter-spacing="8" stroke="${COR.terra}" stroke-width="14" paint-order="stroke">${esc((R.nome || id).toUpperCase())}</text>`; }
  for (const p of cen.pois || []) s += poi(...p);
  s += placasForks(B) + marcosCapitulo(B) + pinosCasas(B, 'cidade');
  s += `<g transform="translate(${W - 260} 200)"><circle r="90" fill="#fff" stroke="#dadce0" stroke-width="8"/><path d="M0 -70 L26 0 L0 -10 L-26 0Z" fill="#d93025"/><path d="M0 70 L26 0 L0 10 L-26 0Z" fill="#9aa0a6"/><text y="-102" text-anchor="middle" font-size="42" font-weight="700" fill="#3c4043">N</text></g>`;
  return s + '</svg>';
}
