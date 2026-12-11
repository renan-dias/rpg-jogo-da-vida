// Visualizador do tabuleiro v3: pinça, arrasto, duplo toque, carrinhos com pinos da família,
// caminhada casa a casa com câmera seguindo e balões de eventos sobre o mapa.
import { svgMapa3, CASAS3, MAPA_W, MAPA_H } from './mapa3.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let svgCache = null;
const KMAX = .9;
function carroSVG(p, id, meu, E, foto) {
  const c = p.c || '#888', ini = esc((p.n || '?').trim().split(/\s+/).map(x => x[0]).join('').slice(0, 2).toUpperCase());
  const pinos = []; if (p.rel === 'casado' || p.rel === 'namorando') pinos.push(p.rel === 'casado' ? '#f472b6' : '#fda4af'); for (let k = 0; k < Math.min(4, p.fi || 0); k++) pinos.push('#fde68a');
  const w = 150, h = 84;
  let s = `<g class="carro${meu ? ' meu' : ''}" data-pid="${id}"><g class="carro-in" transform="scale(${E})">`;
  s += `<ellipse cx="0" cy="${h / 2 + 8}" rx="${w / 2}" ry="14" fill="#000" opacity=".18"/>`;
  s += `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="34" fill="${c}" stroke="#111" stroke-width="${meu ? 9 : 6}"/>`;
  s += `<rect x="${-w / 2 + 18}" y="${-h / 2 + 12}" width="${w - 36}" height="${h - 34}" rx="18" fill="#fff" opacity=".55"/>`;
  s += `<circle cx="${-w / 2 + 30}" cy="${h / 2}" r="14" fill="#111"/><circle cx="${w / 2 - 30}" cy="${h / 2}" r="14" fill="#111"/>`;
  // motorista (foto ou iniciais) + pinos da família
  const slots = [[-36, -4], [0, -4], [36, -4], [-18, 18], [18, 18]];
  s += foto ? `<clipPath id="cf-${id}"><circle cx="${slots[0][0]}" cy="${slots[0][1]}" r="22"/></clipPath><circle cx="${slots[0][0]}" cy="${slots[0][1]}" r="24" fill="#111"/><image href="${esc(foto)}" x="${slots[0][0] - 22}" y="${slots[0][1] - 22}" width="44" height="44" clip-path="url(#cf-${id})" preserveAspectRatio="xMidYMid slice"/>`
    : `<circle cx="${slots[0][0]}" cy="${slots[0][1]}" r="22" fill="#fff" stroke="#111" stroke-width="4"/><text x="${slots[0][0]}" y="${slots[0][1] + 9}" text-anchor="middle" font-size="25" font-weight="800" fill="#111" font-family="Barlow Condensed,Arial">${ini}</text>`;
  pinos.slice(0, 4).forEach((cor, k) => { const [x, y] = slots[k + 1]; s += `<circle cx="${x}" cy="${y}" r="${k === 0 && cor !== '#fde68a' ? 17 : 13}" fill="${cor}" stroke="#111" stroke-width="4"/>`; });
  if (meu) s += `<g transform="translate(0 ${-h / 2 - 46})"><rect x="-58" y="-30" width="116" height="48" rx="24" fill="#111"/><text x="0" y="5" text-anchor="middle" font-size="30" font-weight="800" fill="#fde68a" font-family="Barlow Condensed,Arial">VOCÊ</text></g>`;
  else s += `<text x="0" y="${h / 2 + 52}" text-anchor="middle" font-size="34" font-weight="800" fill="#111" stroke="#f4efe4" stroke-width="8" paint-order="stroke" font-family="Barlow Condensed,Arial">${esc((p.n || '').split(' ')[0].slice(0, 12))}</text>`;
  return s + `</g></g>`;
}
export function montarMapa3(el, { pubs = {}, eu = null, focar = null, onCasa = null, escala = 1, fotos = null, kInicial = .26 } = {}) {
  svgCache = svgCache || svgMapa3();
  el.classList.add('mapa-vp', 'mapa3');
  el.innerHTML = `<div class="mapa-cv">${svgCache}<svg class="mapa-rastro" viewBox="0 0 ${MAPA_W} ${MAPA_H}"></svg><svg class="mapa-pinos" viewBox="0 0 ${MAPA_W} ${MAPA_H}"></svg></div><div class="mapa-bolhas"></div><div class="mapa-zoom"><button data-z="+" aria-label="Aproximar">+</button><button data-z="-" aria-label="Afastar">−</button><button data-z="eu" aria-label="Centralizar em mim">◎</button><button data-z="tudo" aria-label="Ver tabuleiro inteiro">▦</button></div>`;
  const cv = el.querySelector('.mapa-cv'), camBol = el.querySelector('.mapa-bolhas'), rastro = el.querySelector('.mapa-rastro');
  const vw = () => el.clientWidth, vh = () => el.clientHeight;
  const min = () => Math.min(vw() / MAPA_W, vh() / MAPA_H);
  const st = { k: 0, x: 0, y: 0 }; let bolhas = [];
  const lim = () => { const W = MAPA_W * st.k, H = MAPA_H * st.k; st.x = W < vw() ? (vw() - W) / 2 : Math.min(0, Math.max(vw() - W, st.x)); st.y = H < vh() ? (vh() - H) / 2 : Math.min(0, Math.max(vh() - H, st.y)); };
  const posBolhas = () => { for (const b of bolhas) { const c = CASAS3[b.n]; if (!c) continue; b.el.style.transform = `translate(${st.x + c.x * st.k}px, ${st.y + (c.y - 130) * st.k}px) translate(-50%, -100%)`; } };
  const apl = (anim) => { lim(); const t = anim ? 'transform .45s cubic-bezier(.2,.8,.2,1)' : 'none'; cv.style.transition = t; cv.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.k})`; for (const b of bolhas) b.el.style.transition = t; posBolhas(); };
  const centrar = (n, k, anim = true) => { const c = CASAS3[+n] || CASAS3[0]; st.k = Math.max(min(), Math.min(KMAX, k || st.k || kInicial)); st.x = vw() / 2 - c.x * st.k; st.y = vh() / 2 - c.y * st.k; apl(anim); };
  const zoom = (f, cx = vw() / 2, cy = vh() / 2) => { const k2 = Math.max(min(), Math.min(KMAX, st.k * f)); st.x = cx - (cx - st.x) * (k2 / st.k); st.y = cy - (cy - st.y) * (k2 / st.k); st.k = k2; apl(false); };
  const pinos = el.querySelector('.mapa-pinos');
  const posCarro = (n, i, tot) => { const c = CASAS3[+n] || CASAS3[0]; if (tot <= 1) return [c.x, c.y - 10]; const ang = -Math.PI / 2 + i / tot * Math.PI * 2, r = 120 * Math.min(escala, 1.5); return [c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r * .8]; };
  let ultPubs = pubs;
  const desenhar = (p = ultPubs, euId = eu) => { ultPubs = p; const porCasa = {}; for (const [id, q] of Object.entries(p)) { if (q.st !== 'ok' || q.rm) continue; (porCasa[q.pos] ||= []).push([id, q]); }
    let s = ''; const ordem = [];
    for (const [pos, lst] of Object.entries(porCasa)) lst.forEach(([id, q], i) => ordem.push([id === euId ? 1 : 0, id, q, pos, i, lst.length]));
    ordem.sort((a, b) => a[0] - b[0]);
    for (const [, id, q, pos, i, tot] of ordem) { const [x, y] = posCarro(pos, i, tot); s += `<g class="carro-pos" data-pid="${id}" style="transform:translate(${x}px,${y}px)">${carroSVG(q, id, id === euId, escala * (id === euId ? 1.25 : 1), fotos ? fotos(id, q) : null)}</g>`; }
    pinos.innerHTML = s; };
  desenhar(pubs, eu);
  const moverCarro = (pid, n) => { const g = pinos.querySelector(`.carro-pos[data-pid="${pid}"]`); if (!g) return; const [x, y] = posCarro(n, 0, 1); g.style.transform = `translate(${x}px,${y}px)`; pinos.appendChild(g); };
  const marcarRastro = (cam) => { rastro.innerHTML = cam.map((n, i) => { const c = CASAS3[n]; return `<circle cx="${c.x}" cy="${c.y}" r="${i === cam.length - 1 ? 150 : 130}" fill="none" stroke="${i === cam.length - 1 ? '#facc15' : '#fde68a'}" stroke-width="${i === cam.length - 1 ? 26 : 14}" stroke-dasharray="${i === cam.length - 1 ? '' : '30 22'}" opacity=".95"/>`; }).join(''); };
  // balões de evento
  const bolha = (n, html, { cor = '#111827', ms = 5000, cls = '' } = {}) => { const d = document.createElement('div'); d.className = `bolha-mapa ${cls}`; d.style.setProperty('--cor', cor); d.innerHTML = html; camBol.appendChild(d); const b = { n: +n, el: d }; bolhas.push(b); posBolhas();
    requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => { d.remove(); bolhas = bolhas.filter(x => x !== b); }, 400); }, ms); return d; };
  // gestos
  const pts = new Map(); let ini = null, moveu = false;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.mapa-zoom')) return; st.mexeu = true; try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); moveu = false; ini = { st: { ...st }, pts: new Map(pts) }; });
  el.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const r = el.getBoundingClientRect();
    if (pts.size === 1 && ini && ini.pts.size === 1) { const [a] = [...pts.values()], [b] = [...ini.pts.values()]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 5) moveu = true; if (!moveu) return; st.x = ini.st.x + a[0] - b[0]; st.y = ini.st.y + a[1] - b[1]; st.k = ini.st.k; apl(false); }
    else if (pts.size === 2) { moveu = true; const [a, b] = [...pts.values()]; if (!ini || ini.pts.size !== 2) ini = { st: { ...st }, pts: new Map(pts) }; const [a0, b0] = [...ini.pts.values()];
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); const m0 = [(a0[0] + b0[0]) / 2 - r.left, (a0[1] + b0[1]) / 2 - r.top], m1 = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
      const k2 = Math.max(min(), Math.min(KMAX, ini.st.k * d1 / d0)); st.k = k2; st.x = m1[0] - (m0[0] - ini.st.x) * (k2 / ini.st.k); st.y = m1[1] - (m0[1] - ini.st.y) * (k2 / ini.st.k); apl(false); } });
  let ultTap = 0;
  const fim = (e) => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); ini = pts.size ? { st: { ...st }, pts: new Map(pts) } : null;
    if (!moveu && !pts.size) { const r = el.getBoundingClientRect(); const t = Date.now();
      if (t - ultTap < 300) { zoom(1.8, e.clientX - r.left, e.clientY - r.top); ultTap = 0; return; } ultTap = t;
      if (onCasa) { const mx = (e.clientX - r.left - st.x) / st.k, my = (e.clientY - r.top - st.y) / st.k; const c = CASAS3.find(c => Math.abs(c.x - mx) < 140 && Math.abs(c.y - my) < 140); if (c) setTimeout(() => { if (Date.now() - ultTap >= 280) onCasa(c); }, 300); } } };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
  el.addEventListener('wheel', (e) => { st.mexeu = true; e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  el.querySelectorAll('[data-z]').forEach(b => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); const z = b.dataset.z; if (z === '+') zoom(1.5); else if (z === '-') zoom(1 / 1.5); else if (z === 'tudo') { st.k = min(); apl(true); } else centrar(ultPubs[eu] ? ultPubs[eu].pos : 0, kInicial); }; });
  if (window.ResizeObserver) new ResizeObserver(() => { if (!vw() || !vh()) return; if (!st.mexeu && focar == null) { st.k = min(); apl(false); } else apl(false); }).observe(el);
  requestAnimationFrame(() => { if (focar != null) centrar(focar, kInicial, false); else { st.k = min(); apl(false); } });
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  return { desenhar, centrar, bolha, marcarRastro, zoom, verTudo: () => { st.k = min(); apl(true); }, estado: st,
    // anda casa a casa pelo caminho (lista de casas), câmera junto
    andar: async (cam, pid, { seguir = true, passo = 360, onPasso = null } = {}) => {
      if (!cam || !cam.length) return; marcarRastro(cam);
      for (const n of cam) { if (ultPubs[pid]) ultPubs[pid].pos = String(n); moverCarro(pid, n); if (seguir) centrar(n, Math.max(st.k, kInicial), true); if (onPasso) onPasso(n); await espera(passo); }
      await espera(200); desenhar(); setTimeout(() => { rastro.innerHTML = ''; }, 2500); } };
}
