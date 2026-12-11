// Gera o SVG do mapa v2 (mesmo desenho no celular, no painel do mestre e na impressão).
import { CASAS2, BAIRROS, BAIRRO, TIPOS2, MAPA_W, MAPA_H, CASA_TAM } from './dados/tabuleiro2.js';
const ROT = { inicio: 'INÍCIO', final: 'CHEGADA', carta: 'CARTA', vida: 'VIDA', loja: 'LOJA', vaga: 'VAGA', imprevisto: 'IMPREVISTO', banco: 'BANCO', social: 'REDES', golpe: 'GOLPE?', educacao: 'ESTUDO', familia: 'FAMÍLIA', empreender: 'NEGÓCIO', pergunta: 'PERGUNTA', imposto: 'LEÃO', moradia: 'MORADIA', enem: 'ENEM', faculdade: 'SISU·PROUNI·FIES', aposta: 'APOSTA', descanso: 'DESCANSO' };
export const ROTULOS = ROT;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function predios(x0, x1, yBase, cor, seed, alto) {
  let s = '', x = x0, k = seed;
  const r = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
  while (x < x1) { const w = 120 + r() * 220, h = (alto ? 250 : 140) + r() * (alto ? 520 : 260); s += `<rect x="${x.toFixed(0)}" y="${(yBase - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="${cor}" opacity=".16"/>`;
    for (let wy = yBase - h + 30; wy < yBase - 40; wy += 70) for (let wx = x + 22; wx < x + w - 30; wx += 52) if (r() > .35) s += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="22" height="30" fill="${cor}" opacity=".22"/>`;
    x += w + 30 + r() * 90; }
  return s;
}
export function svgMapa2({ impressao = false } = {}) {
  const P = (n) => CASAS2[n];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAPA_W} ${MAPA_H}" width="${MAPA_W}" height="${MAPA_H}" font-family="'Barlow Condensed','Arial Narrow',Arial,sans-serif">`;
  s += `<rect width="${MAPA_W}" height="${MAPA_H}" fill="#f3efe6"/>`;
  // faixas dos bairros (trechos contínuos de cada linha) + prédios ao fundo
  const faixas = [];
  for (const b of BAIRROS) { const cs = CASAS2.filter(c => c.bairro === b.id); faixas.push({ b, cs }); }
  const runs = [];
  for (const { b, cs } of faixas) { const ys = [...new Set(cs.map(c => c.y))];
    for (const y of ys) { const row = cs.filter(c => c.y === y); if (row.length < 2) continue; const xs = row.map(c => c.x); runs.push({ b, y, x0: Math.min(...xs) - 190, x1: Math.max(...xs) + 190, n: row.length }); } }
  for (const r of runs) s += predios(r.x0 + 20, r.x1 - 60, r.y - 215, r.b.cor, r.x0 + r.y, r.b.id === 'financeiro' || r.b.id === 'centro');
  for (const r of runs) s += `<rect x="${r.x0}" y="${r.y - 210}" width="${r.x1 - r.x0}" height="420" rx="70" fill="${r.b.fundo}"/>`;
  for (const { b, cs } of faixas) { for (const x of [...new Set(cs.map(c => c.x))]) { const col = cs.filter(c => c.x === x); if (col.length < 2) continue; const yy = col.map(c => c.y); s += `<rect x="${x - 210}" y="${Math.min(...yy) - 190}" width="420" height="${Math.max(...yy) - Math.min(...yy) + 380}" rx="70" fill="${b.fundo}"/>`; } }
  // estrada
  const d = CASAS2.map((c, i) => `${i ? 'L' : 'M'}${c.x} ${c.y}`).join(' ');
  s += `<path d="${d}" fill="none" stroke="#2b2b2b" stroke-width="200" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += `<path d="${d}" fill="none" stroke="#f3efe6" stroke-width="8" stroke-dasharray="50 50" stroke-linejoin="round"/>`;
  // nomes dos bairros (no maior trecho de cada um)
  for (const b of BAIRROS) { const r = runs.filter(r => r.b === b).sort((a, c) => c.n - a.n)[0]; if (!r) continue;
    const cx = (r.x0 + r.x1) / 2, lw = b.nome.length * 62 + 120;
    s += `<rect x="${cx - lw / 2}" y="${r.y - 380}" width="${lw}" height="150" rx="75" fill="${b.cor}"/><text x="${cx}" y="${r.y - 268}" text-anchor="middle" font-size="96" font-weight="800" fill="#fff" letter-spacing="5">${esc(b.nome.toUpperCase())}</text>`; }
  // casas
  const T = CASA_TAM;
  for (const c of CASAS2) { const t = TIPOS2[c.tipo], b = BAIRRO[c.bairro]; const big = c.tipo === 'inicio' || c.tipo === 'final'; const w = big ? T * 1.5 : T;
    s += `<g id="casa-${c.n}"><rect x="${c.x - w / 2}" y="${c.y - w / 2}" width="${w}" height="${w}" rx="26" fill="#fffdf7" stroke="${b.cor}" stroke-width="10"/>`;
    s += `<rect x="${c.x - w / 2 + 5}" y="${c.y - w / 2 + 5}" width="${w - 10}" height="${w * .3}" rx="20" fill="${t.cor}"/>`;
    s += `<text x="${c.x}" y="${c.y - w / 2 + w * .24}" text-anchor="middle" font-size="${big ? 52 : (ROT[c.tipo].length > 10 ? 26 : 40)}" font-weight="700" fill="#fff" letter-spacing="1">${esc(ROT[c.tipo])}</text>`;
    s += `<text x="${c.x}" y="${c.y + w * .32}" text-anchor="middle" font-size="${big ? 150 : 130}" font-weight="800" fill="#1f1f1f">${c.n}</text></g>`; }
  // título e legenda
  s += `<g><text x="120" y="260" font-size="170" font-weight="800" fill="#1f1f1f">VICE VARGINHA</text><text x="120" y="370" font-size="72" font-weight="600" fill="#555">O Jogo da Vida · finanças, vida e escolhas · cada jogada = 3 meses</text></g>`;
  if (impressao) {
    let lx = 600, ly = 5250; s += `<g font-size="44" fill="#1f1f1f">`;
    for (const [k, t] of Object.entries(TIPOS2)) { s += `<rect x="${lx}" y="${ly - 40}" width="50" height="50" rx="8" fill="${t.cor}"/><text x="${lx + 64}" y="${ly}">${esc(t.nome)}</text>`; lx += 520; if (lx > 7300) { lx = 600; ly += 70; } }
    s += `</g>`;
  }
  s += `</svg>`;
  return s;
}
export { CASAS2, BAIRROS, MAPA_W, MAPA_H };
