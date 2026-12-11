// Peões da v5: carro com a família (Vida e 1º ano, reaproveita a v4), avatar neon com notebook ou avião (Dev Life)
// e caminhão da frota com a logo desenhada pelo jogador no baú (Logística). Todos vistos de cima, apontando para +x.
import { carroSVG4 } from '../v4/mapa4-ui.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ini = (n) => esc((n || '?').trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase());
const NIVEL_CURTO = ['ESTÁGIO', 'JÚNIOR', 'PLENO', 'SÊNIOR', 'STAFF', 'PRINCIPAL'];
function rosto(r, q, id, foto, borda) {
  return foto ? `<clipPath id="cp5-${id}"><circle r="${r}"/></clipPath><circle r="${r + 5}" fill="${borda}"/><image href="${esc(foto)}" x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" clip-path="url(#cp5-${id})" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle r="${r}" fill="#fff" stroke="${borda}" stroke-width="6"/><text y="${r * .38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="800" fill="#202124" font-family="Roboto,Arial">${ini(q.n)}</text>`; }
const rotulo = (q, meu, dy, cor = '#1a73e8', escuro = false) => meu
  ? `<g transform="translate(0 ${-dy - 20})"><rect x="-60" y="-32" width="120" height="48" rx="24" fill="${cor}" stroke="#fff" stroke-width="4"/><text y="3" text-anchor="middle" font-size="29" font-weight="800" fill="${escuro ? '#001018' : '#fff'}" font-family="Roboto,Arial">VOCÊ</text></g>`
  : `<text y="${dy + 34}" text-anchor="middle" font-size="34" font-weight="700" fill="${escuro ? '#e8f6ff' : '#202124'}" stroke="${escuro ? '#060d1f' : '#fff'}" stroke-width="9" paint-order="stroke" font-family="Roboto,Arial">${esc((q.n || '').split(' ')[0].slice(0, 12))}</text>`;
const seta = (dy) => `<g transform="translate(0 ${-dy})"><path d="M-22 -40 L22 -40 L0 -4Z" fill="#fbbc04" stroke="#202124" stroke-width="4"/></g>`;
// ---------- Dev Life ----------
export function devSVG(q, id, { meu = false, foto = null, ang = 0, voando = false } = {}) {
  const tr = q.tr === 'bigtech' ? '#ff3d00' : q.tr === 'melhor' ? '#00e5ff' : '#b388ff'; let s = `<g class="peao5 dev5${meu ? ' meu' : ''}${voando ? ' voando' : ''}" data-pid="${id}">`;
  if (voando) { s += `<g transform="rotate(${ang.toFixed(1)})"><ellipse cx="6" cy="16" rx="120" ry="30" fill="#000" opacity=".3"/><path d="M110 0 Q100 -16 70 -16 L-80 -14 L-112 -50 L-128 -50 L-108 -10 L-108 10 L-128 50 L-112 50 L-80 14 L70 16 Q100 16 110 0Z" fill="#e8f6ff" stroke="${tr}" stroke-width="7"/><path d="M20 -14 L-30 -96 L-56 -96 L-26 -14 M20 14 L-30 96 L-56 96 L-26 14" fill="#cfd8dc" stroke="${tr}" stroke-width="6"/></g>` + `<g transform="translate(0 -6)">${rosto(26, q, id, foto, tr)}</g>`; }
  else { s += `<circle r="${meu ? 78 : 64}" fill="${tr}" opacity=".18"/><circle r="52" fill="none" stroke="${tr}" stroke-width="8" stroke-dasharray="${meu ? '' : '18 10'}"/>` + rosto(40, q, id, foto, tr)
      + `<g transform="translate(34 30)"><rect x="-26" y="-18" width="52" height="34" rx="5" fill="#0a1328" stroke="${tr}" stroke-width="4"/><text y="6" text-anchor="middle" font-size="18" font-weight="800" fill="${tr}" font-family="monospace">&gt;_</text><rect x="-34" y="16" width="68" height="7" rx="3" fill="${tr}"/></g>`; }
  const nv = NIVEL_CURTO[q.nv || 0] || ''; s += `<text y="${voando ? 82 : 92}" text-anchor="middle" font-size="24" font-weight="800" fill="${tr}" font-family="monospace" stroke="#060d1f" stroke-width="7" paint-order="stroke">${nv}${q.su ? ' · 🚀' : ''}</text>`;
  s += rotulo(q, meu, meu ? 74 : 104, '#00e5ff', true); if (q.vez) s += seta(meu ? 150 : 88); return s + '</g>'; }
// ---------- Logística ----------
const FORMAS_LOG = { moto: { L: 150, W: 50 }, van: { L: 230, W: 100, cab: 70 }, vuc: { L: 280, W: 110, cab: 70 }, truck: { L: 340, W: 118, cab: 80 }, carreta: { L: 460, W: 122, cab: 90 }, frio: { L: 340, W: 118, cab: 80 } };
export function caminhaoSVG(q, id, { meu = false, logo = null, ang = 0 } = {}) {
  const t = q.fv || 'moto', F = FORMAS_LOG[t] || FORMAS_LOG.moto, cor = q.lcor || q.c || '#0b8043'; let s = `<g class="peao5 log5${meu ? ' meu' : ''}" data-pid="${id}"><g transform="rotate(${ang.toFixed(1)})">`;
  s += `<ellipse cx="6" cy="12" rx="${F.L / 2 + 8}" ry="${F.W / 2 + 8}" fill="#000" opacity=".22"/>`;
  if (t === 'moto') { s += `<rect x="-75" y="-6" width="150" height="12" rx="6" fill="#202124"/><circle cx="60" r="17" fill="#3c4043"/><circle cx="-60" r="17" fill="#3c4043"/><rect x="-60" y="-34" width="64" height="68" rx="8" fill="${cor}" stroke="#202124" stroke-width="5"/><rect x="10" y="-24" width="44" height="48" rx="22" fill="#455a64"/>`;
    if (logo) s += `<clipPath id="lg5-${id}"><rect x="-56" y="-30" width="56" height="60" rx="6"/></clipPath><image href="${esc(logo)}" x="-56" y="-30" width="56" height="60" clip-path="url(#lg5-${id})" preserveAspectRatio="xMidYMid slice" transform="rotate(90 -28 0)"/>`; }
  else { const bau = F.L - F.cab - 8; const x0 = -F.L / 2;
    s += `<rect x="${x0}" y="${-F.W / 2}" width="${bau}" height="${F.W}" rx="8" fill="${t === 'frio' ? '#e3f2fd' : '#fafafa'}" stroke="#202124" stroke-width="6"/>`;
    s += `<rect x="${x0 + 6}" y="${-F.W / 2 + 6}" width="${bau - 12}" height="14" fill="${cor}"/><rect x="${x0 + 6}" y="${F.W / 2 - 20}" width="${bau - 12}" height="14" fill="${cor}"/>`;
    if (t === 'carreta') s += `<rect x="${x0 + bau - 4}" y="-10" width="14" height="20" fill="#202124"/>`;
    const lw = Math.min(bau - 30, F.W - 30); if (logo) s += `<clipPath id="lg5-${id}"><rect x="${x0 + bau / 2 - lw / 2}" y="${-lw / 2}" width="${lw}" height="${lw}" rx="10"/></clipPath><image href="${esc(logo)}" x="${x0 + bau / 2 - lw / 2}" y="${-lw / 2}" width="${lw}" height="${lw}" clip-path="url(#lg5-${id})" preserveAspectRatio="xMidYMid slice" transform="rotate(90 ${x0 + bau / 2} 0)"/>`;
    else s += `<g transform="translate(${x0 + bau / 2} 0) rotate(90)"><text y="12" text-anchor="middle" font-size="${Math.min(40, 300 / Math.max(4, (q.en || '').length))}" font-weight="800" fill="${cor}" font-family="'Barlow Condensed',Roboto,Arial">${esc((q.en || 'TRANSP').toUpperCase().slice(0, 14))}</text></g>`;
    if (t === 'frio') s += `<text x="${x0 + 28}" y="${-F.W / 2 + 46}" font-size="30">❄</text>`;
    const cx = F.L / 2 - F.cab; s += `<rect x="${cx}" y="${-F.W / 2 + 4}" width="${F.cab}" height="${F.W - 8}" rx="16" fill="${cor}" stroke="#202124" stroke-width="6"/><path d="M${F.L / 2 - 12} ${-F.W / 2 + 14} Q${F.L / 2} 0 ${F.L / 2 - 12} ${F.W / 2 - 14} L${F.L / 2 - 30} ${F.W / 2 - 16} Q${F.L / 2 - 20} 0 ${F.L / 2 - 30} ${-F.W / 2 + 16}Z" fill="#cfe8ff"/>`;
    s += `<rect x="${F.L / 2 - 5}" y="${-F.W / 2 + 10}" width="6" height="16" rx="3" fill="#fde68a"/><rect x="${F.L / 2 - 5}" y="${F.W / 2 - 26}" width="6" height="16" rx="3" fill="#fde68a"/>`; }
  s += `</g>`; const dy = Math.max(F.L, F.W) / 2 * .55 + 30;
  s += rotulo({ n: q.en || q.n }, meu, dy, '#0b8043'); if (q.vez) s += seta(dy + (meu ? 70 : 20)); return s + '</g>'; }
// escolhe o peão conforme o tabuleiro
export function peaoSVG(B, q, id, op) { if (B.id === 'dev') return devSVG(q, id, op); if (B.id === 'log') return caminhaoSVG(q, id, op); return carroSVG4(q, id, { meu: op.meu, E: op.E || 1, foto: op.foto, ang: op.ang || 0 }); }
// peões que giram com a estrada (o avatar do Dev Life fica em pé)
export const giraComEstrada = (B) => B.id !== 'dev';
