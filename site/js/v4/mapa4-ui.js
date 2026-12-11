// Visualizador do tabuleiro v4 (estilo app de mapas): pinça, arrasto, duplo toque, botão "minha localização",
// carros de cada modelo com assentos e pinos (cônjuge e filhos), rota azul até a próxima encruzilhada,
// toque no carro mostra o jogador e caminhada casa a casa com câmera seguindo.
import { svgMapa4, CASAS4, MAPA_W, MAPA_H } from './mapa4.js';
import { CARROS } from './dados/bens4.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let svgCache = null;
const KMAX = .9;
// geometria por modelo: comprimento, largura, fileiras de assentos (x relativo, quantos)
const FORMAS = {
  ape: null,
  bike: { L: 120, W: 34, fil: [[0, 1]] },
  moto: { L: 150, W: 48, fil: [[16, 1], [-22, 1]] },
  hatch: { L: 172, W: 94, fil: [[16, 2], [-30, 3]] },
  sedan: { L: 200, W: 94, fil: [[20, 2], [-26, 3]] },
  suv: { L: 204, W: 108, fil: [[22, 2], [-28, 3]] },
  van: { L: 236, W: 104, fil: [[44, 2], [-2, 2], [-50, 3]] },
  picape: { L: 236, W: 104, fil: [[52, 2], [8, 3]] },
};
const COR_PINO = { conj: '#f472b6', nam: '#fda4af', filhoA: '#60a5fa', filhoB: '#f9a8d4' };
export function formaDe(q) { const c = q && q.cm && CARROS[q.cm]; return c ? c.forma : 'ape'; }
function iniciais(n) { return esc((n || '?').trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase()); }
function cabeca(x, y, r, q, id, foto) {
  return foto ? `<clipPath id="cf4-${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 4}" fill="#fff"/><image href="${esc(foto)}" x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#cf4-${id})" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${q.c || '#555'}" stroke-width="5"/><text x="${x}" y="${y + r * .38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="800" fill="#202124" font-family="Roboto,Arial">${iniciais(q.n)}</text>`;
}
export function passageiros(q) { const p = []; if (q.rel === 'casado') p.push(['conj', COR_PINO.conj]); else if (q.rel === 'namorando') p.push(['nam', COR_PINO.nam]); for (let k = 0; k < (q.fi || 0); k++) p.push(['filho', k % 2 ? COR_PINO.filhoB : COR_PINO.filhoA]); return p; }
// carro visto de cima, apontando para +x (gira com a estrada); devolve SVG
export function carroSVG4(q, id, { meu = false, E = 1, foto = null, ang = 0 } = {}) {
  const forma = formaDe(q), F = FORMAS[forma], cor = q.c || '#888'; const pas = passageiros(q);
  let s = `<g class="carro4${meu ? ' meu' : ''}" data-pid="${id}"><g transform="scale(${E})">`;
  if (!F) { // a pé / ônibus: ponto azul do "você está aqui" com a família ao lado
    s += `<circle r="${meu ? 70 : 56}" fill="${meu ? '#1a73e8' : cor}" opacity=".16"/>` + cabeca(0, 0, 34, q, id, foto) + `<circle r="38" fill="none" stroke="${meu ? '#1a73e8' : cor}" stroke-width="7"/>`;
    pas.slice(0, 5).forEach(([, c], k) => { s += `<circle cx="${44 + k * 26}" cy="30" r="12" fill="${c}" stroke="#202124" stroke-width="3"/>`; });
    s += `<text x="0" y="-48" text-anchor="middle" font-size="30" stroke="#fff" stroke-width="7" paint-order="stroke">🚶</text>`;
  } else {
    const { L, W, fil } = F; const cap = CARROS[q.cm].cap;
    s += `<g transform="rotate(${ang.toFixed(1)})">`;
    s += `<ellipse cx="4" cy="10" rx="${L / 2 + 6}" ry="${W / 2 + 6}" fill="#000" opacity=".16"/>`;
    if (forma === 'bike' || forma === 'moto') {
      s += `<rect x="${-L / 2}" y="${-6}" width="${L}" height="12" rx="6" fill="#202124"/><circle cx="${L / 2 - 14}" cy="0" r="${forma === 'moto' ? 16 : 13}" fill="#3c4043"/><circle cx="${-L / 2 + 14}" cy="0" r="${forma === 'moto' ? 16 : 13}" fill="#3c4043"/>`;
      s += `<rect x="${-L / 2 + 26}" y="${-W / 2}" width="${L - 60}" height="${W}" rx="${W / 2}" fill="${cor}" stroke="#202124" stroke-width="4"/><line x1="${L / 2 - 30}" y1="${-W / 2 - 10}" x2="${L / 2 - 30}" y2="${W / 2 + 10}" stroke="#202124" stroke-width="7" stroke-linecap="round"/>`;
    } else {
      s += `<rect x="${-L / 2}" y="${-W / 2}" width="${L}" height="${W}" rx="${forma === 'suv' || forma === 'van' ? 20 : 30}" fill="${cor}" stroke="#202124" stroke-width="${meu ? 7 : 5}"/>`;
      if (forma === 'picape') s += `<rect x="${-L / 2 + 10}" y="${-W / 2 + 12}" width="${L * .38}" height="${W - 24}" rx="6" fill="#000" opacity=".22"/><line x1="${-L / 2 + 10 + L * .38}" y1="${-W / 2 + 8}" x2="${-L / 2 + 10 + L * .38}" y2="${W / 2 - 8}" stroke="#202124" stroke-width="4"/>`;
      s += `<path d="M${L / 2 - 20} ${-W / 2 + 14} Q${L / 2 - 6} 0 ${L / 2 - 20} ${W / 2 - 14} L${L / 2 - 44} ${W / 2 - 16} Q${L / 2 - 32} 0 ${L / 2 - 44} ${-W / 2 + 16}Z" fill="#cfe8ff" opacity=".9"/>`;
      if (forma === 'suv') s += `<line x1="${-L / 2 + 50}" y1="${-W / 2 + 10}" x2="${L / 2 - 60}" y2="${-W / 2 + 10}" stroke="#202124" stroke-width="5"/><line x1="${-L / 2 + 50}" y1="${W / 2 - 10}" x2="${L / 2 - 60}" y2="${W / 2 - 10}" stroke="#202124" stroke-width="5"/>`;
      s += `<rect x="${L / 2 - 6}" y="${-W / 2 + 8}" width="6" height="16" rx="3" fill="#fde68a"/><rect x="${L / 2 - 6}" y="${W / 2 - 24}" width="6" height="16" rx="3" fill="#fde68a"/>`;
    }
    // assentos: motorista primeiro (frente, lado esquerdo), depois os passageiros
    const lugares = []; for (const [x, n] of fil) for (let k = 0; k < n; k++) { const yy = n === 1 ? 0 : -W / 2 + 22 + k * (W - 44) / (n - 1); lugares.push([x, forma === 'moto' || forma === 'bike' ? 0 : yy]); }
    const rr = forma === 'bike' || forma === 'moto' ? 17 : 15;
    lugares.slice(0, cap).forEach(([x, y], k) => {
      if (k === 0) { s += `<g transform="rotate(${(-ang).toFixed(1)} ${x} ${y})">${cabeca(x, y, rr + 5, q, id, foto)}</g>`; return; }
      const p = pas[k - 1]; s += p ? `<circle cx="${x}" cy="${y}" r="${p[0] === 'filho' ? rr - 3 : rr}" fill="${p[1]}" stroke="#202124" stroke-width="3.5"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity=".7"/>` : `<circle cx="${x}" cy="${y}" r="${rr - 4}" fill="#000" opacity=".18"/>`; });
    s += `</g>`;
    const fora = pas.length - (cap - 1); if (fora > 0) s += `<g transform="translate(${L / 2 - 6} ${-W / 2 - 18})"><rect x="-6" y="-26" width="${fora > 9 ? 112 : 96}" height="40" rx="20" fill="#d93025" stroke="#fff" stroke-width="4"/><text x="${fora > 9 ? 50 : 42}" y="2" text-anchor="middle" font-size="26" font-weight="800" fill="#fff" font-family="Roboto,Arial">+${fora} a pé</text></g>`;
  }
  const dy = F ? Math.max(F.L, F.W) / 2 + 22 : 64;
  if (meu) s += `<g transform="translate(0 ${-dy - 20})"><rect x="-60" y="-32" width="120" height="48" rx="24" fill="#1a73e8" stroke="#fff" stroke-width="4"/><text x="0" y="3" text-anchor="middle" font-size="29" font-weight="800" fill="#fff" font-family="Roboto,Arial">VOCÊ</text></g>`;
  else s += `<text x="0" y="${dy + 34}" text-anchor="middle" font-size="34" font-weight="700" fill="#202124" stroke="#fff" stroke-width="9" paint-order="stroke" font-family="Roboto,Arial">${esc((q.n || '').split(' ')[0].slice(0, 12))}</text>`;
  if (q.vez) s += `<g transform="translate(0 ${-dy - (meu ? 80 : 26)})"><path d="M-22 -40 L22 -40 L0 -4Z" fill="#fbbc04" stroke="#202124" stroke-width="4"/></g>`;
  return s + `</g></g>`;
}
// direção da estrada numa casa (graus)
function direcao(n) { const c = CASAS4[n]; if (!c) return 0; const nx = CASAS4.find(k => k.seg === c.seg && k.n === n + 1) || null, pv = CASAS4.find(k => k.seg === c.seg && k.n === n - 1) || null;
  const a = pv || c, b = nx || c; if (a === b) return 0; return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }

export function montarMapa4(el, { pubs = {}, eu = null, focar = null, onCasa = null, onCarro = null, escala = 1, fotos = null, kInicial = .3, botoes = true, folga = .45 } = {}) {
  svgCache = svgCache || svgMapa4();
  el.classList.add('mapa-vp', 'mapa4');
  el.innerHTML = `<div class="mapa-cv">${svgCache}<svg class="mapa-rota" viewBox="0 0 ${MAPA_W} ${MAPA_H}" font-family="Roboto,'Segoe UI',Arial,sans-serif"></svg><svg class="mapa-rastro" viewBox="0 0 ${MAPA_W} ${MAPA_H}"></svg><svg class="mapa-pinos" viewBox="0 0 ${MAPA_W} ${MAPA_H}"></svg></div><div class="mapa-bolhas"></div>`
    + (botoes ? `<div class="mapa-zoom"><button data-z="tudo" aria-label="Ver mapa inteiro" title="Mapa inteiro"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 2.2 6 2v11.6l-6-2V6.2Z" fill="currentColor"/></svg></button><button data-z="+" aria-label="Aproximar">+</button><button data-z="-" aria-label="Afastar">−</button></div><button class="mapa-eu" data-z="eu" aria-label="Minha localização" title="Minha localização"><svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>` : '');
  const cv = el.querySelector('.mapa-cv'), camBol = el.querySelector('.mapa-bolhas'), rastro = el.querySelector('.mapa-rastro'), rota = el.querySelector('.mapa-rota'), pinos = el.querySelector('.mapa-pinos');
  const vw = () => el.clientWidth, vh = () => el.clientHeight;
  const min = () => Math.min(vw() / MAPA_W, vh() / MAPA_H);
  const st = { k: 0, x: 0, y: 0 }; let bolhas = [];
  const lim = () => { const W = MAPA_W * st.k, H = MAPA_H * st.k, px = vw() * folga, py = vh() * folga; st.x = W < vw() ? (vw() - W) / 2 : Math.min(px, Math.max(vw() - W - px, st.x)); st.y = H < vh() ? (vh() - H) / 2 : Math.min(py, Math.max(vh() - H - py, st.y)); };
  const posBolhas = () => { for (const b of bolhas) { const c = CASAS4[b.n]; if (!c) continue; b.el.style.transform = `translate(${st.x + c.x * st.k}px, ${st.y + (c.y - 140) * st.k}px) translate(-50%, -100%)`; } };
  const apl = (anim) => { lim(); const t = anim ? 'transform .5s cubic-bezier(.2,.8,.2,1)' : 'none'; cv.style.transition = t; cv.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.k})`; for (const b of bolhas) b.el.style.transition = t; posBolhas(); el.classList.toggle('longe', st.k < .14); };
  const centrar = (n, k, anim = true, dy = 0) => { const c = CASAS4[+n] || CASAS4[0]; st.k = Math.max(min(), Math.min(KMAX, k || st.k || kInicial)); st.x = vw() / 2 - c.x * st.k; st.y = vh() / 2 - dy - c.y * st.k; apl(anim); };
  const zoom = (f, cx = vw() / 2, cy = vh() / 2) => { const k2 = Math.max(min(), Math.min(KMAX, st.k * f)); st.x = cx - (cx - st.x) * (k2 / st.k); st.y = cy - (cy - st.y) * (k2 / st.k); st.k = k2; apl(false); };
  const POS = {};
  const posCarro = (n, i, tot) => { const c = CASAS4[+n] || CASAS4[0]; if (tot <= 1) return [c.x, c.y - 6]; const anel = Math.floor(i / 6), j = i % 6, nA = Math.min(6, tot - anel * 6); const ang = Math.PI / 4 + j / nA * Math.PI * 2 + anel * .5, r = (250 + anel * 230) * Math.min(escala, 1.4); return [c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r * .82]; };
  let ultPubs = pubs; let euAtual = eu;
  const desenhar = (p = ultPubs, euId = euAtual) => { ultPubs = p; euAtual = euId; const porCasa = {}; for (const [id, q] of Object.entries(p)) { if (q.st !== 'ok' || q.rm) continue; (porCasa[q.pos] ||= []).push([id, q]); }
    let s = ''; const ordem = [];
    for (const [pos, lst] of Object.entries(porCasa)) lst.forEach(([id, q], i) => ordem.push([id === euId ? 2 : q.vez ? 1 : 0, id, q, pos, i, lst.length]));
    ordem.sort((a, b) => a[0] - b[0]);
    for (const [, id, q, pos, i, tot] of ordem) { const [x, y] = posCarro(pos, i, tot); POS[id] = [x, y]; s += `<g class="carro-pos" data-pid="${id}" style="transform:translate(${x}px,${y}px)">${carroSVG4(q, id, { meu: id === euId, E: escala * (id === euId ? 1.2 : 1), foto: fotos ? fotos(id, q) : null, ang: direcao(+pos) })}</g>`; }
    pinos.innerHTML = s; };
  desenhar(pubs, eu);
  const moverCarro = (pid, n) => { const g = pinos.querySelector(`.carro-pos[data-pid="${pid}"]`); if (!g) return; const [x, y] = posCarro(n, 0, 1); POS[pid] = [x, y]; g.style.transform = `translate(${x}px,${y}px)`; const r = g.querySelector('g[transform^="rotate"]'); if (r) r.setAttribute('transform', `rotate(${direcao(+n).toFixed(1)})`); pinos.appendChild(g); };
  const marcarRastro = (cam) => { rastro.innerHTML = cam.map((n, i) => { const c = CASAS4[n]; if (!c) return ''; const ult = i === cam.length - 1; return `<circle cx="${c.x}" cy="${c.y}" r="${ult ? 140 : 118}" fill="none" stroke="${ult ? '#1a73e8' : '#8ab4f8'}" stroke-width="${ult ? 22 : 12}" stroke-dasharray="${ult ? '' : '26 20'}"/>`; }).join(''); };
  // rota azul (lista de casas à frente), como a navegação do app
  const desenharRota = (cam, { fim = null } = {}) => { if (!cam || cam.length < 2) { rota.innerHTML = ''; return; } const pts = cam.map(n => CASAS4[n]).filter(Boolean);
    let d = `M${pts[0].x} ${pts[0].y}`; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (Math.hypot(b.x - a.x, b.y - a.y) > 700) { const mx = (a.x + b.x) / 2; d += ` C${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`; } else d += ` L${b.x} ${b.y}`; }
    const u = pts[pts.length - 1];
    rota.innerHTML = `<path d="${d}" fill="none" stroke="#1967d2" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/><path d="${d}" fill="none" stroke="#4285f4" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>` + cam.map(n => `<use href="#casa-${n}"/>`).join('')
      + `<g transform="translate(${u.x} ${u.y - 120})"><path d="M0 110 C-20 70 -64 46 -64 0 A64 64 0 1 1 64 0 C64 46 20 70 0 110Z" fill="#d93025" stroke="#a50e0e" stroke-width="6"/><circle r="24" fill="#a50e0e"/>${fim ? `<text y="-84" text-anchor="middle" font-size="40" font-weight="700" fill="#202124" stroke="#fff" stroke-width="9" paint-order="stroke" font-family="Roboto,Arial">${esc(fim)}</text>` : ''}</g>`; };
  const bolha = (n, html, { cor = '#202124', ms = 5000, cls = '' } = {}) => { const d = document.createElement('div'); d.className = `bolha-mapa ${cls}`; d.style.setProperty('--cor', cor); d.innerHTML = html; camBol.appendChild(d); const b = { n: +n, el: d }; bolhas.push(b); posBolhas();
    requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => { d.remove(); bolhas = bolhas.filter(x => x !== b); }, 400); }, ms); return d; };
  // gestos
  const pts = new Map(); let ini = null, moveu = false;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.mapa-zoom,.mapa-eu')) return; st.mexeu = true; try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); moveu = false; ini = { st: { ...st }, pts: new Map(pts) }; });
  el.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const r = el.getBoundingClientRect();
    if (pts.size === 1 && ini && ini.pts.size === 1) { const [a] = [...pts.values()], [b] = [...ini.pts.values()]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 6) moveu = true; if (!moveu) return; st.x = ini.st.x + a[0] - b[0]; st.y = ini.st.y + a[1] - b[1]; st.k = ini.st.k; apl(false); }
    else if (pts.size === 2) { moveu = true; const [a, b] = [...pts.values()]; if (!ini || ini.pts.size !== 2) ini = { st: { ...st }, pts: new Map(pts) }; const [a0, b0] = [...ini.pts.values()];
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); const m0 = [(a0[0] + b0[0]) / 2 - r.left, (a0[1] + b0[1]) / 2 - r.top], m1 = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
      const k2 = Math.max(min(), Math.min(KMAX, ini.st.k * d1 / d0)); st.k = k2; st.x = m1[0] - (m0[0] - ini.st.x) * (k2 / ini.st.k); st.y = m1[1] - (m0[1] - ini.st.y) * (k2 / ini.st.k); apl(false); } });
  let ultTap = 0;
  const fim = (e) => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); ini = pts.size ? { st: { ...st }, pts: new Map(pts) } : null;
    if (!moveu && !pts.size) { const r = el.getBoundingClientRect(); const t = Date.now();
      if (t - ultTap < 300) { zoom(1.8, e.clientX - r.left, e.clientY - r.top); ultTap = 0; return; } ultTap = t;
      const mx = (e.clientX - r.left - st.x) / st.k, my = (e.clientY - r.top - st.y) / st.k;
      const raio = Math.max(130, 26 / st.k);
      const carro = onCarro && Object.entries(POS).filter(([pid]) => ultPubs[pid]).map(([pid, [x, y]]) => [pid, Math.hypot(x - mx, y - my)]).filter(a => a[1] < raio).sort((a, b) => a[1] - b[1])[0];
      if (carro) { setTimeout(() => { if (Date.now() - ultTap >= 280) onCarro(carro[0], ultPubs[carro[0]]); }, 300); return; }
      if (onCasa) { const c = CASAS4.find(c => Math.abs(c.x - mx) < raio && Math.abs(c.y - my) < raio); if (c) setTimeout(() => { if (Date.now() - ultTap >= 280) onCasa(c); }, 300); } } };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
  el.addEventListener('wheel', (e) => { st.mexeu = true; e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const api = { dyEu: 0 };
  el.querySelectorAll('[data-z]').forEach(b => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); const z = b.dataset.z; const pe = POS[euAtual]; let cx = vw() / 2, cy = vh() / 2 - (api.dyEu || 0); if (pe) { const sx = st.x + pe[0] * st.k, sy = st.y + pe[1] * st.k; if (sx > 0 && sx < vw() && sy > 0 && sy < vh()) { cx = sx; cy = sy; } } if (z === '+') zoom(1.5, cx, cy); else if (z === '-') zoom(1 / 1.5, cx, cy); else if (z === 'tudo') { st.k = min(); apl(true); } else { { const pe = POS[euAtual]; if (pe) { st.k = Math.max(min(), Math.min(KMAX, kInicial)); st.x = vw() / 2 - pe[0] * st.k; st.y = vh() / 2 - (api.dyEu || 0) - pe[1] * st.k; apl(true); } else centrar(ultPubs[euAtual] ? ultPubs[euAtual].pos : 0, kInicial, true, api.dyEu); } el.classList.add('seguindo'); } }; });
  if (window.ResizeObserver) new ResizeObserver(() => { if (!vw() || !vh()) return; if (!st.mexeu && focar == null) { st.k = min(); apl(false); } else apl(false); }).observe(el);
  requestAnimationFrame(() => { if (focar != null) centrar(focar, kInicial, false, api.dyEu); else { st.k = min(); apl(false); } });
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  return Object.assign(api, { desenhar, centrar, bolha, marcarRastro, desenharRota, zoom, verTudo: () => { st.k = min(); apl(true); }, estado: st, posDe: (pid) => POS[pid],
    andar: async (cam, pid, { seguir = true, passo = 380, onPasso = null } = {}) => {
      if (!cam || !cam.length) return; marcarRastro(cam);
      for (const n of cam) { if (ultPubs[pid]) ultPubs[pid].pos = String(n); moverCarro(pid, n); if (seguir) centrar(n, Math.max(st.k, kInicial), true, api.dyEu); if (onPasso) onPasso(n); await espera(passo); }
      await espera(200); desenhar(); setTimeout(() => { rastro.innerHTML = ''; }, 2500); } });
}
