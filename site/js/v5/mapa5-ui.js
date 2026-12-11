// Visualizador dos mapas da v5 (celular e telão). Câmera própria em requestAnimationFrame:
// arrasto com inércia, pinça, roda do mouse, duplo toque; câmera que segue o peão e botão de recentralizar;
// LOD (pinos e nomes crescem quando o mapa está longe); legenda; minimapa; prévia de rota/destino antes do dado;
// peões andando casa a casa pela estrada (avião nas rotas de voo do Dev Life). Peões são atualizados por diferença
// (só o que mudou é redesenhado) para aguentar 30+ jogadores.
import { svgTabuleiro5, tiposPresentes, tempoCasa, direcaoCasa } from './mapa5.js';
import { peaoSVG, giraComEstrada } from './peoes5.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const espera = (ms) => new Promise(r => setTimeout(r, ms));
const FUNDO = { cidade: '#f3f1ec', mundo: '#08122a', estrada: '#eef0e4' };
const ROTA_COR = { cidade: ['#1967d2', '#4285f4'], mundo: ['#00838f', '#00e5ff'], estrada: ['#0b8043', '#34a853'] };
// voo no Dev Life: ligação entre países diferentes
export function ehVoo(B, a, b) { if (B.estilo !== 'mundo') return false; const A = B.CASAS[+a], C = B.CASAS[+b]; if (!A || !C || A.seg === C.seg) return false; const Ra = B.REGIOES[A.regiao] || {}, Rb = B.REGIOES[C.regiao] || {}; return Ra.pais !== Rb.pais || Math.hypot(C.x - A.x, C.y - A.y) > 1400; }

export function montarMapa5(el, { B, pubs = {}, eu = null, focar = null, onCasa = null, onCarro = null, escala = 1, fotos = null, logos = null, kInicial = .3, botoes = true, folga = .45, minimapa = true, legenda = true, kmax = .9 } = {}) {
  const W = B.W, H = B.H, estilo = B.v4 ? 'cidade' : B.estilo; const gira = giraComEstrada(B);
  el.classList.add('mapa-vp', 'mapa5', 'est-' + estilo); el.style.background = FUNDO[estilo] || '#f3f1ec';
  const ic = { tudo: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 2.2 6 2v11.6l-6-2V6.2Z" fill="currentColor"/></svg>', eu: '<svg viewBox="0 0 24 24" width="26" height="26"><circle cx="12" cy="12" r="4" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>', leg: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="7" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="6" cy="17" r="2"/><path d="M11 7h8M11 12h8M11 17h8"/></svg>' };
  el.innerHTML = `<div class="mapa-cv" style="width:${W}px;height:${H}px">${svgTabuleiro5(B)}<svg class="mapa-rota" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Roboto,Arial,sans-serif"></svg><svg class="mapa-rastro" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg><svg class="mapa-pinos" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg></div><div class="mapa-bolhas"></div>`
    + (botoes ? `<div class="mapa-zoom"><button data-z="tudo" aria-label="Ver mapa inteiro" title="Mapa inteiro">${ic.tudo}</button><button data-z="+" aria-label="Aproximar">+</button><button data-z="-" aria-label="Afastar">−</button>${legenda ? `<button data-z="leg" aria-label="Legenda" title="Legenda">${ic.leg}</button>` : ''}</div><button class="mapa-eu" data-z="eu" aria-label="Recentralizar em mim" title="Recentralizar">${ic.eu}<span>Recentralizar</span></button>` : '')
    + (minimapa ? `<canvas class="mapa-mini" width="300" height="${Math.round(300 * H / W)}" aria-label="Minimapa"></canvas>` : '') + `<div class="mapa-leg" hidden></div>`;
  const cv = el.querySelector('.mapa-cv'), camBol = el.querySelector('.mapa-bolhas'), rastro = el.querySelector('.mapa-rastro'), rota = el.querySelector('.mapa-rota'), pinos = el.querySelector('.mapa-pinos'), mini = el.querySelector('.mapa-mini'), leg = el.querySelector('.mapa-leg');
  const vw = () => el.clientWidth || 1, vh = () => el.clientHeight || 1;
  const min = () => Math.min(vw() / W, vh() / H);
  const st = { k: .1, x: 0, y: 0, seguir: null, mexeu: false }; let bolhas = []; const api = { dyEu: 0 };
  const lim = () => { const w = W * st.k, h = H * st.k, px = vw() * folga, py = vh() * folga; st.x = w < vw() ? (vw() - w) / 2 : Math.min(px, Math.max(vw() - w - px, st.x)); st.y = h < vh() ? (vh() - h) / 2 : Math.min(py, Math.max(vh() - h - py, st.y)); };
  let lodAnt = -1, miniPend = false, escLod = [];
  const aplicar = () => { cv.style.transform = `translate3d(${st.x}px,${st.y}px,0) scale(${st.k})`; posBolhas();
    const r = st.k / min(); const lod = r < 2.2 ? 0 : r < 5 ? 1 : 2; if (lod !== lodAnt) { el.dataset.lod = lod; lodAnt = lod; }
    // escalas do LOD em degraus (mudar variável CSS a cada quadro custa caro com centenas de pinos)
    const q = (v) => Math.round(v * 4) / 4; const pz = q(Math.max(1, Math.min(3.4, .13 / st.k))), pp = q(Math.max(1, Math.min(2.6, .11 / st.k))), pl = q(Math.max(1, Math.min(4, .09 / st.k)));
    if (pz !== escLod[0]) el.style.setProperty('--pz', pz); if (pp !== escLod[1]) el.style.setProperty('--pp', pp); if (pl !== escLod[2]) el.style.setProperty('--pl', pl); escLod = [pz, pp, pl];
    if (mini && !miniPend) { miniPend = true; requestAnimationFrame(() => { miniPend = false; desenharMini(); }); } };
  const apl = (anim) => { lim(); if (anim) return voar({ ...st }); aplicar(); };
  // animação de câmera (substitui transições CSS para manter bolhas e minimapa sincronizados)
  let anim = null; const voar = (alvo, ms = 520) => { const de = { k: st.k, x: st.x, y: st.y }; const t0 = performance.now(); cancelAnimationFrame(anim);
    const passo = (t) => { const f = ease(Math.min(1, (t - t0) / ms)); st.k = de.k + (alvo.k - de.k) * f; st.x = de.x + (alvo.x - de.x) * f; st.y = de.y + (alvo.y - de.y) * f; aplicar(); if (f < 1) anim = requestAnimationFrame(passo); }; anim = requestAnimationFrame(passo); };
  const alvoEm = (x, y, k, dy = 0) => { const kk = Math.max(min(), Math.min(kmax, k)); const a = { k: kk, x: vw() / 2 - x * kk, y: vh() / 2 - dy - y * kk }; const s0 = { ...st }; Object.assign(st, a); lim(); const r = { k: st.k, x: st.x, y: st.y }; Object.assign(st, s0); return r; };
  const centrarXY = (x, y, k, animar = true, dy = 0) => { const a = alvoEm(x, y, k || st.k, dy); if (animar) voar(a); else { Object.assign(st, a); aplicar(); } };
  const centrar = (n, k, animar = true, dy = 0) => { const c = B.CASAS[+n] || B.CASAS[0]; centrarXY(c.x, c.y, k || st.k || kInicial, animar, dy); };
  const zoom = (f, cx = vw() / 2, cy = vh() / 2) => { cancelAnimationFrame(anim); const k2 = Math.max(min(), Math.min(kmax, st.k * f)); st.x = cx - (cx - st.x) * (k2 / st.k); st.y = cy - (cy - st.y) * (k2 / st.k); st.k = k2; lim(); aplicar(); };
  // ---------- peões ----------
  const POS = {}; const EL = {}; const ASS = {}; let ultPubs = pubs, euAtual = eu; const andando = new Set();
  const posCarro = (n, i, tot) => { const c = B.CASAS[+n] || B.CASAS[0]; if (tot <= 1) return [c.x, c.y - 6]; const anel = Math.floor(i / 6), j = i % 6, nA = Math.min(6, tot - anel * 6); const ang = Math.PI / 4 + j / nA * Math.PI * 2 + anel * .5, r = (230 + anel * 210) * Math.min(escala, 1.4); return [c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r * .82]; };
  const logoDe = (id, q) => logos ? logos(id, q) : null;
  const svgPeao = (id, q, ang, extra = {}) => peaoSVG(B, q, id, { meu: id === euAtual, E: escala * (id === euAtual ? 1.2 : 1), foto: fotos ? fotos(id, q) : null, logo: logoDe(id, q), ang, ...extra });
  const assin = (id, q) => [q.n, q.c, q.foto, q.cm, q.rel, q.fi, q.vez, q.nv, q.tr, q.su, q.fv, q.lg, q.lcor, q.en, id === euAtual].join('|');
  const desenhar = (p = ultPubs, euId = euAtual) => { ultPubs = p; euAtual = euId; const porCasa = {}; for (const [id, q] of Object.entries(p)) { if (q.st !== 'ok' || q.rm) continue; (porCasa[q.pos] ||= []).push([id, q]); }
    const vivos = new Set(); const ordem = [];
    for (const [pos, lst] of Object.entries(porCasa)) lst.forEach(([id, q], i) => ordem.push([id === euId ? 2 : q.vez ? 1 : 0, id, q, pos, i, lst.length]));
    ordem.sort((a, b) => a[0] - b[0]);
    for (const [, id, q, pos, i, tot] of ordem) { vivos.add(id); if (andando.has(id)) continue; const [x, y] = posCarro(pos, i, tot); const ang = gira ? direcaoCasa(B, +pos) : 0; let g = EL[id];
      if (!g) { g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'peao-pos'); g.dataset.pid = id; EL[id] = g; }
      const a = assin(id, q) + '|' + Math.round(ang); if (ASS[id] !== a) { g.innerHTML = `<g class="pp">${svgPeao(id, q, ang)}</g>`; ASS[id] = a; }
      const ant = POS[id]; POS[id] = [x, y]; g.style.transform = `translate(${x}px,${y}px)`; g.classList.toggle('suave', !!ant); pinos.appendChild(g); }
    for (const id of Object.keys(EL)) if (!vivos.has(id)) { EL[id].remove(); delete EL[id]; delete POS[id]; delete ASS[id]; }
    if (mini) desenharMini(); };
  // ---------- rastro, rota e prévia ----------
  const marcarRastro = (cam) => { const cor = ROTA_COR[estilo]; rastro.innerHTML = cam.map((n, i) => { const c = B.CASAS[n]; if (!c) return ''; const ult = i === cam.length - 1; return `<circle cx="${c.x}" cy="${c.y}" r="${ult ? 140 : 118}" fill="none" stroke="${ult ? cor[0] : cor[1]}" stroke-width="${ult ? 22 : 12}" stroke-dasharray="${ult ? '' : '26 20'}"/>`; }).join(''); };
  const caminhoD = (cam) => { let d = ''; for (let i = 1; i < cam.length; i++) { const pts = B.trajeto(cam[i - 1], cam[i]); if (!pts.length) continue; d += (i === 1 ? `M${pts[0][0] | 0} ${pts[0][1] | 0}` : '') + pts.slice(1).map(p => ` L${p[0] | 0} ${p[1] | 0}`).join(''); } return d; };
  let rotaHTML = '', previaHTML = '';
  const pintarRota = () => { rota.innerHTML = rotaHTML + previaHTML; };
  const desenharRota = (cam, { fim = null } = {}) => { if (!cam || cam.length < 2) { rotaHTML = ''; pintarRota(); return; } const d = caminhoD(cam); const u = B.CASAS[cam[cam.length - 1]]; const cor = ROTA_COR[estilo];
    rotaHTML = `<path d="${d}" fill="none" stroke="${cor[0]}" stroke-width="64" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><path d="${d}" fill="none" stroke="${cor[1]}" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>` + cam.map(n => `<use href="#casa-${n}"/>`).join('')
      + `<g transform="translate(${u.x} ${u.y - 120})"><path d="M0 110 C-20 70 -64 46 -64 0 A64 64 0 1 1 64 0 C64 46 20 70 0 110Z" fill="#d93025" stroke="#a50e0e" stroke-width="6"/><circle r="24" fill="#a50e0e"/>${fim ? `<text y="-84" text-anchor="middle" font-size="40" font-weight="700" fill="#202124" stroke="#fff" stroke-width="9" paint-order="stroke">${esc(fim)}</text>` : ''}</g>`; pintarRota(); };
  // prévia antes de rolar: casas alcançáveis com cada resultado do dado (0/1 ou 1..6)
  const previa = (de, rotaJ = {}, tipo = 'd6') => { const vals = tipo === 'bin' ? [0, 1] : [1, 2, 3, 4, 5, 6]; const out = []; const vistos = new Set();
    for (const v of vals) { const cam = v === 0 ? [] : B.caminhar(+de, v, rotaJ); const n = cam.length ? cam[cam.length - 1] : +de; out.push({ v, n, cam, para: cam.length < v }); }
    const maxCam = out.reduce((a, o) => o.cam.length > a.length ? o.cam : a, []); const d = maxCam.length ? caminhoD([+de, ...maxCam]) : ''; const cor = ROTA_COR[estilo];
    let s = d ? `<path d="${d}" fill="none" stroke="${cor[1]}" stroke-width="30" stroke-linecap="round" stroke-dasharray="2 46" opacity=".95"/>` : '';
    for (const o of out) { if (vistos.has(o.n)) continue; vistos.add(o.n); const c = B.CASAS[o.n]; const t = B.TIPOS[c.tipo] || {}; const vs = out.filter(x => x.n === o.n).map(x => x.v);
      const txt = vs.length > 1 ? `${vs[0]}–${vs[vs.length - 1]}` : `${vs[0]}`; s += `<g class="prev5" transform="translate(${c.x} ${c.y})"><circle r="${(B.CASA_TAM || 160) * .62}" fill="none" stroke="${t.cor || cor[1]}" stroke-width="14" stroke-dasharray="20 14"/><g transform="translate(0 ${-(B.CASA_TAM || 160) * .95})"><rect x="-56" y="-38" width="112" height="56" rx="28" fill="${t.cor || cor[0]}" stroke="#fff" stroke-width="6"/><text y="2" text-anchor="middle" font-size="32" font-weight="800" fill="#fff">🎲${txt}</text></g></g>`; }
    previaHTML = s; pintarRota(); return out; };
  const limparPrevia = () => { previaHTML = ''; pintarRota(); };
  // ---------- bolhas ----------
  const posBolhas = () => { for (const b of bolhas) { const p = b.xy || (() => { const c = B.CASAS[b.n]; return c ? [c.x, c.y] : null; })(); if (!p) continue; b.el.style.transform = `translate(${st.x + p[0] * st.k}px, ${st.y + (p[1] - 140) * st.k}px) translate(-50%, -100%)`; } };
  const bolha = (n, html, { cor = '#202124', ms = 5000, cls = '', xy = null } = {}) => { const d = document.createElement('div'); d.className = `bolha-mapa ${cls}`; d.style.setProperty('--cor', cor); d.innerHTML = html; camBol.appendChild(d); const b = { n: +n, el: d, xy }; bolhas.push(b); posBolhas();
    requestAnimationFrame(() => d.classList.add('on')); setTimeout(() => { d.classList.remove('on'); setTimeout(() => { d.remove(); bolhas = bolhas.filter(x => x !== b); }, 400); }, ms); return d; };
  // ---------- minimapa ----------
  let miniBase = null;
  const desenharMini = () => { if (!mini) return; const ctx = mini.getContext('2d'); const mw = mini.width, mh = mini.height, f = mw / W;
    if (!miniBase) { miniBase = document.createElement('canvas'); miniBase.width = mw; miniBase.height = mh; const c = miniBase.getContext('2d'); c.fillStyle = FUNDO[estilo]; c.fillRect(0, 0, mw, mh);
      c.strokeStyle = estilo === 'mundo' ? '#00e5ff' : estilo === 'estrada' ? '#4a4f55' : '#efb42c'; c.lineWidth = 3; c.lineJoin = 'round';
      for (const sg of B.SEGMENTOS) { const tr = B.TRACOS[sg.id]; c.beginPath(); tr.forEach((p, i) => i ? c.lineTo(p[0] * f, p[1] * f) : c.moveTo(p[0] * f, p[1] * f)); c.stroke(); }
      c.setLineDash([3, 3]); for (const sg of B.SEGMENTOS) for (const v of sg.vai) { const pts = B.trajeto(sg.fim, v); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0] * f, p[1] * f) : c.moveTo(p[0] * f, p[1] * f)); c.stroke(); } c.setLineDash([]); }
    ctx.clearRect(0, 0, mw, mh); ctx.drawImage(miniBase, 0, 0);
    for (const [id, p] of Object.entries(POS)) { const q = ultPubs[id] || {}; ctx.fillStyle = id === euAtual ? '#1a73e8' : (q.lcor || q.c || '#888'); ctx.beginPath(); ctx.arc(p[0] * f, p[1] * f, id === euAtual ? 7 : 4, 0, 7); ctx.fill(); if (id === euAtual) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); } }
    ctx.strokeStyle = estilo === 'mundo' ? '#ffd600' : '#d93025'; ctx.lineWidth = 2.5; ctx.strokeRect(-st.x / st.k * f, -st.y / st.k * f, vw() / st.k * f, vh() / st.k * f); };
  if (mini) { const irMini = (e) => { const r = mini.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; st.seguir = null; el.classList.add('solto'); centrarXY(x, y, st.k, false); };
    mini.addEventListener('pointerdown', (e) => { e.stopPropagation(); mini.setPointerCapture(e.pointerId); irMini(e); mini.onpointermove = irMini; });
    mini.addEventListener('pointerup', () => { mini.onpointermove = null; }); }
  // ---------- legenda ----------
  const abrirLegenda = () => { if (!leg) return; if (!leg.hidden) { leg.hidden = true; return; } const extra = { mundo: [['#ffd600', '✈', 'Rota de voo (visto ou remoto)'], ['#00e5ff', '▣', 'Sede de empresa: candidate-se ao cair na casa']], estrada: [['#4a4f55', '▬', 'Rodovia (o tabuleiro)'], ['#ff9900', '▦', 'CD de marca parceira'], ['#e53935', '⛽', 'Posto, pedágio e balança na beira da estrada']], cidade: [['#efb42c', '▬', 'Estrada da vida']] }[estilo] || [];
    leg.innerHTML = `<div class="leg-cab"><b>Legenda</b><button aria-label="Fechar">×</button></div><div class="leg-lista">${tiposPresentes(B).map(t => `<button data-t="${t.id}"><i style="background:${t.cor}">${esc(t.ic || '')}</i><span>${esc(t.nome)}</span><em>${t.qtd}</em></button>`).join('')}${extra.map(([c, i, n]) => `<div class="leg-x"><i style="background:${c}">${i}</i><span>${esc(n)}</span></div>`).join('')}</div><p class="leg-dica">Toque num tipo para acender as casas no mapa.</p>`;
    leg.hidden = false; leg.querySelector('.leg-cab button').onclick = () => { leg.hidden = true; };
    leg.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const t = b.dataset.t; el.querySelectorAll('.casa5.acesa').forEach(x => x.classList.remove('acesa')); el.querySelectorAll('.casa5.t-' + t + ', .casa4').forEach(x => { if (x.classList.contains('t-' + t)) x.classList.add('acesa'); }); el.classList.add('destacando'); clearTimeout(api._tl); api._tl = setTimeout(() => { el.classList.remove('destacando'); el.querySelectorAll('.casa5.acesa').forEach(x => x.classList.remove('acesa')); }, 3500); st.k = min(); lim(); voar({ ...st }); }); };
  // ---------- gestos com inércia ----------
  const pts = new Map(); let ini = null, moveu = false, vel = [0, 0], ultMv = null, inercia = null;
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('.mapa-zoom,.mapa-eu,.mapa-mini,.mapa-leg')) return; cancelAnimationFrame(anim); cancelAnimationFrame(inercia); st.mexeu = true; try { el.setPointerCapture(e.pointerId); } catch {} pts.set(e.pointerId, [e.clientX, e.clientY]); moveu = false; ini = { st: { ...st }, pts: new Map(pts) }; vel = [0, 0]; ultMv = [e.clientX, e.clientY, performance.now()]; });
  el.addEventListener('pointermove', (e) => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const r = el.getBoundingClientRect();
    if (pts.size === 1 && ini && ini.pts.size === 1) { const [a] = [...pts.values()], [b] = [...ini.pts.values()]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 6 && !moveu) { moveu = true; st.seguir = null; el.classList.add('solto'); el.classList.remove('seguindo'); } if (!moveu) return;
      const t = performance.now(); if (ultMv) { const dt = Math.max(1, t - ultMv[2]); vel = [vel[0] * .5 + (e.clientX - ultMv[0]) / dt * .5, vel[1] * .5 + (e.clientY - ultMv[1]) / dt * .5]; } ultMv = [e.clientX, e.clientY, t];
      st.x = ini.st.x + a[0] - b[0]; st.y = ini.st.y + a[1] - b[1]; st.k = ini.st.k; lim(); aplicar(); }
    else if (pts.size === 2) { moveu = true; st.seguir = null; el.classList.add('solto'); vel = [0, 0]; const [a, b] = [...pts.values()]; if (!ini || ini.pts.size !== 2) ini = { st: { ...st }, pts: new Map(pts) }; const [a0, b0] = [...ini.pts.values()];
      const d0 = Math.hypot(a0[0] - b0[0], a0[1] - b0[1]) || 1, d1 = Math.hypot(a[0] - b[0], a[1] - b[1]); const m0 = [(a0[0] + b0[0]) / 2 - r.left, (a0[1] + b0[1]) / 2 - r.top], m1 = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
      const k2 = Math.max(min(), Math.min(kmax, ini.st.k * d1 / d0)); st.k = k2; st.x = m1[0] - (m0[0] - ini.st.x) * (k2 / ini.st.k); st.y = m1[1] - (m0[1] - ini.st.y) * (k2 / ini.st.k); lim(); aplicar(); } });
  let ultTap = 0;
  const soltar = () => { let [vx, vy] = vel; if (Math.hypot(vx, vy) < .15) return; let t0 = performance.now();
    const passo = (t) => { const dt = Math.min(40, t - t0); t0 = t; st.x += vx * dt; st.y += vy * dt; const f = Math.pow(.92, dt / 16); vx *= f; vy *= f; const x0 = st.x, y0 = st.y; lim(); if (st.x !== x0) vx = 0; if (st.y !== y0) vy = 0; aplicar(); if (Math.hypot(vx, vy) > .02) inercia = requestAnimationFrame(passo); }; inercia = requestAnimationFrame(passo); };
  const fim = (e) => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); ini = pts.size ? { st: { ...st }, pts: new Map(pts) } : null;
    if (moveu && !pts.size) { if (ultMv && performance.now() - ultMv[2] < 80) soltar(); return; }
    if (!moveu && !pts.size) { const r = el.getBoundingClientRect(); const t = Date.now();
      if (t - ultTap < 300) { zoom(1.8, e.clientX - r.left, e.clientY - r.top); ultTap = 0; return; } ultTap = t;
      const mx = (e.clientX - r.left - st.x) / st.k, my = (e.clientY - r.top - st.y) / st.k; const raio = Math.max(130, 26 / st.k);
      const carro = onCarro && Object.entries(POS).filter(([pid]) => ultPubs[pid]).map(([pid, [x, y]]) => [pid, Math.hypot(x - mx, y - my)]).filter(a => a[1] < raio).sort((a, b) => a[1] - b[1])[0];
      if (carro) { setTimeout(() => { if (Date.now() - ultTap >= 280) onCarro(carro[0], ultPubs[carro[0]]); }, 300); return; }
      if (onCasa) { const c = B.CASAS.map(c => [c, Math.hypot(c.x - mx, c.y - my)]).filter(a => a[1] < raio * 1.2).sort((a, b) => a[1] - b[1])[0]; if (c) setTimeout(() => { if (Date.now() - ultTap >= 280) onCasa(c[0]); }, 300); } } };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
  el.addEventListener('wheel', (e) => { st.mexeu = true; st.seguir = null; e.preventDefault(); const r = el.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const irEu = () => { const pe = POS[euAtual]; st.seguir = euAtual; el.classList.remove('solto'); el.classList.add('seguindo'); if (pe) centrarXY(pe[0], pe[1], Math.max(min(), Math.min(kmax, kInicial)), true, api.dyEu || 0); else centrar(ultPubs[euAtual] ? ultPubs[euAtual].pos : 0, kInicial, true, api.dyEu); };
  el.querySelectorAll('[data-z]').forEach(b => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); const z = b.dataset.z; const pe = POS[euAtual]; let cx = vw() / 2, cy = vh() / 2 - (api.dyEu || 0);
    if (pe) { const sx = st.x + pe[0] * st.k, sy = st.y + pe[1] * st.k; if (sx > 0 && sx < vw() && sy > 0 && sy < vh()) { cx = sx; cy = sy; } }
    if (z === '+') zoom(1.5, cx, cy); else if (z === '-') zoom(1 / 1.5, cx, cy); else if (z === 'tudo') { st.seguir = null; el.classList.add('solto'); voar(alvoEm(W / 2, H / 2, min())); } else if (z === 'leg') abrirLegenda(); else irEu(); }; });
  // ---------- andar casa a casa ----------
  const andar = async (cam, pid, { seguir = true, passo = 380, onPasso = null } = {}) => {
    if (!cam || !cam.length) return; const g = EL[pid]; marcarRastro(cam); if (seguir) { st.seguir = pid; el.classList.remove('solto'); }
    const q = ultPubs[pid]; let de = q ? +q.pos : cam[0] - 1; andando.add(pid);
    try { for (const n of cam) { const pts2 = B.trajeto(de, n); const voo = ehVoo(B, de, n); const dur = voo ? Math.max(1400, passo * 3) : passo;
        if (g && pts2.length > 1) { if (voo && q) g.innerHTML = `<g class="pp">${svgPeao(pid, q, 0, { voando: true })}</g>`;
          const L = [0]; for (let i = 1; i < pts2.length; i++) L.push(L[i - 1] + Math.hypot(pts2[i][0] - pts2[i - 1][0], pts2[i][1] - pts2[i - 1][1])); const tot = L[L.length - 1] || 1; const rotEl = g.querySelector('g[transform^="rotate"]');
          g.classList.remove('suave'); await new Promise(ok => { const t0 = performance.now(); const fr = (t) => { const f = ease(Math.min(1, (t - t0) / dur)), s = f * tot; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const a = pts2[i - 1], b = pts2[i], u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1); const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
            g.style.transform = `translate(${x}px,${y}px)`; POS[pid] = [x, y]; const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (rotEl && (gira || voo)) rotEl.setAttribute('transform', `rotate(${ang.toFixed(1)})`);
            if (st.seguir === pid) { const alvo = alvoEm(x, y, Math.max(st.k, Math.min(kInicial, kmax)), api.dyEu || 0); st.x += (alvo.x - st.x) * .25; st.y += (alvo.y - st.y) * .25; st.k += (alvo.k - st.k) * .2; aplicar(); }
            if (f < 1) requestAnimationFrame(fr); else ok(); }; requestAnimationFrame(fr); });
          if (voo && q) { g.innerHTML = `<g class="pp">${svgPeao(pid, q, 0)}</g>`; ASS[pid] = ''; } }
        else await espera(passo);
        if (q) q.pos = String(n); de = n; if (onPasso) onPasso(n); await espera(60); } }
    finally { andando.delete(pid); }
    await espera(160); desenhar(); setTimeout(() => { rastro.innerHTML = ''; }, 2500); };
  if (window.ResizeObserver) new ResizeObserver(() => { miniBase = null; if (!st.mexeu && focar == null) { st.k = min(); lim(); aplicar(); } else { lim(); aplicar(); } }).observe(el);
  desenhar(pubs, eu);
  requestAnimationFrame(() => { if (focar != null) { st.seguir = eu; el.classList.add('seguindo'); const c = B.CASAS[+focar] || B.CASAS[0]; Object.assign(st, alvoEm(c.x, c.y, kInicial, api.dyEu)); aplicar(); } else { st.k = min(); lim(); aplicar(); } });
  return Object.assign(api, { B, desenhar, centrar, centrarXY, bolha, marcarRastro, desenharRota, previa, limparPrevia, zoom, irEu, abrirLegenda, verTudo: () => { voar(alvoEm(W / 2, H / 2, min())); }, estado: st, posDe: (pid) => POS[pid], andar, seguir: (pid) => { st.seguir = pid; } });
}
export { tempoCasa };
