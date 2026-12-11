// Visualizador do mapa com pinça (zoom), arrasto e duplo toque. Usa o mesmo SVG da impressão.
import { svgMapa2, CASAS2, MAPA_W, MAPA_H } from './mapa2.js';
import { esc } from '../app/api.js';
let svgCache = null;
export function montarMapa(el, { pubs = {}, eu = null, focar = null, onCasa = null, escalaPino = 1 } = {}) {
  const E = escalaPino;
  svgCache = svgCache || svgMapa2();
  el.classList.add('mapa-vp');
  el.innerHTML = `<div class="mapa-cv">${svgCache}<svg class="mapa-pinos" viewBox="0 0 ${MAPA_W} ${MAPA_H}"></svg></div><div class="mapa-zoom"><button data-z="+">+</button><button data-z="-">−</button><button data-z="eu">◎</button></div>`;
  const cv = el.querySelector('.mapa-cv'); const vw = () => el.clientWidth, vh = () => el.clientHeight;
  const min = () => Math.min(vw() / MAPA_W, vh() / MAPA_H);
  const st = { k: 0, x: 0, y: 0 };
  const lim = () => { const W = MAPA_W * st.k, H = MAPA_H * st.k; st.x = W < vw() ? (vw() - W) / 2 : Math.min(0, Math.max(vw() - W, st.x)); st.y = H < vh() ? (vh() - H) / 2 : Math.min(0, Math.max(vh() - H, st.y)); };
  const apl = (anim) => { lim(); cv.style.transition = anim ? 'transform .45s cubic-bezier(.2,.8,.2,1)' : 'none'; cv.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.k})`; };
  const centrar = (n, k, anim = true) => { const c = CASAS2[+n] || CASAS2[0]; st.k = k || Math.max(min(), .16); st.x = vw() / 2 - c.x * st.k; st.y = vh() / 2 - c.y * st.k; apl(anim); };
  const zoom = (f, cx = vw() / 2, cy = vh() / 2) => { const k2 = Math.max(min(), Math.min(.6, st.k * f)); st.x = cx - (cx - st.x) * (k2 / st.k); st.y = cy - (cy - st.y) * (k2 / st.k); st.k = k2; apl(false); };
  // pinos
  const pinos = el.querySelector('.mapa-pinos');
  const desenhar = (pubs, eu) => { const porCasa = {}; for (const [id, p] of Object.entries(pubs)) { if (p.st !== 'ok' || p.rm) continue; (porCasa[p.pos] ||= []).push([id, p]); }
    let s = ''; for (const [pos, lst] of Object.entries(porCasa)) { const c = CASAS2[+pos]; if (!c) continue; lst.forEach(([id, p], i) => { const ang = i / lst.length * Math.PI * 2, r = lst.length > 1 ? 95 * Math.min(E, 1.6) : 0; const x = c.x + Math.cos(ang) * r, y = c.y - 40 + Math.sin(ang) * r; const meu = id === eu;
      s += `<g class="pino ${meu ? 'meu' : ''}" data-pid="${id}"><circle cx="${x}" cy="${y}" r="${(meu ? 70 : 54) * E}" fill="${p.c}" stroke="#111" stroke-width="${(meu ? 16 : 10) * E}"/><text x="${x}" y="${y + 20 * E}" text-anchor="middle" font-size="${(meu ? 60 : 50) * E}" font-weight="800" fill="#111" font-family="Barlow Condensed,Arial">${esc((p.n || '?').trim().slice(0, 2).toUpperCase())}</text>${meu ? `<text x="${x}" y="${y - 95}" text-anchor="middle" font-size="64" font-weight="800" fill="#111" font-family="Barlow Condensed,Arial">VOCÊ</text>` : ''}</g>`; }); }
    pinos.innerHTML = s; };
  desenhar(pubs, eu);
  // gestos
  const pts = new Map(); let ini = null, moveu = false;
  el.addEventListener('pointerdown', (e) => { st.mexeu = true; el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moveu = false; ini = { st: { ...st }, pts: new Map(pts) }; });
  el.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const r = el.getBoundingClientRect();
    if (pts.size === 1 && ini && ini.pts.size === 1) { const [a] = [...pts.values()], [b] = [...ini.pts.values()]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 4) moveu = true; st.x = ini.st.x + a[0] - b[0]; st.y = ini.st.y + a[1] - b[1]; st.k = ini.st.k; apl(false); }
    else if (pts.size === 2) { moveu = true; const [a, b] = [...pts.values()]; if (!ini || ini.pts.size !== 2) ini = { st: { ...st }, pts: new Map(pts) }; const [a0, b0] = [...ini.pts.values()];
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]), d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); const m0 = [(a0[0] + b0[0]) / 2 - r.left, (a0[1] + b0[1]) / 2 - r.top], m1 = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
      const k2 = Math.max(min(), Math.min(.6, ini.st.k * d1 / d0)); st.k = k2; st.x = m1[0] - (m0[0] - ini.st.x) * (k2 / ini.st.k); st.y = m1[1] - (m0[1] - ini.st.y) * (k2 / ini.st.k); apl(false); } });
  const fim = (e) => { pts.delete(e.pointerId); ini = pts.size ? { st: { ...st }, pts: new Map(pts) } : null;
    if (!moveu && !pts.size && onCasa) { const r = el.getBoundingClientRect(); const mx = (e.clientX - r.left - st.x) / st.k, my = (e.clientY - r.top - st.y) / st.k; const c = CASAS2.find(c => Math.abs(c.x - mx) < 150 && Math.abs(c.y - my) < 150); if (c) onCasa(c); } };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
  el.addEventListener('wheel', (e) => { st.mexeu = true; e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  let ultTap = 0; el.addEventListener('pointerup', (e) => { const t = Date.now(); if (t - ultTap < 300 && !moveu) { const r = el.getBoundingClientRect(); zoom(1.8, e.clientX - r.left, e.clientY - r.top); } ultTap = t; });
  el.querySelectorAll('[data-z]').forEach(b => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); const z = b.dataset.z; if (z === '+') zoom(1.5); else if (z === '-') zoom(1 / 1.5); else centrar(pubs[eu] ? pubs[eu].pos : 0, .22); }; });
  if (window.ResizeObserver) new ResizeObserver(() => { if (!vw() || !vh()) return; if (!st.mexeu && focar == null) { st.k = min(); apl(false); } else apl(false); }).observe(el);
  requestAnimationFrame(() => { if (focar != null) centrar(focar, .2, false); else { st.k = min(); apl(false); } });
  return { desenhar, centrar,
    andar: async (de, para, pid) => { for (let n = +de + 1; n <= +para; n++) { if (pubs[pid]) pubs[pid].pos = String(n); desenhar(pubs, eu); centrar(n, .22, true); await new Promise(r => setTimeout(r, 330)); } } };
}
