// Minigames do celular: Cobrinha, 2048, Boleto Voador (flappy), Quiz Financeiro e Caça-Profissões
import { S, UI } from './estado.js';
import { esc, brl } from './api.js';
import { som } from './sons.js';
import { QUIZ, PROFISSOES } from '../dados/eventos.js';

const JOGOS = [
  { id: 'snake', nome: 'Cobrinha do Corre', ic: '🐍', desc: 'Pegue as moedas sem bater. 1 moeda a cada 2 pontos.', cor: '#16a34a' },
  { id: '2048', nome: '2048 Investidor', ic: '🔢', desc: 'Junte os números iguais. Prêmio pela maior peça.', cor: '#d97706' },
  { id: 'flappy', nome: 'Boleto Voador', ic: '🧾', desc: 'Toque para voar entre as contas. 3 moedas por cano.', cor: '#0ea5e9' },
  { id: 'quiz', nome: 'Quiz Financeiro', ic: '💡', desc: '5 perguntas sobre dinheiro e trabalho. 10 moedas por acerto.', cor: '#7c3aed' },
  { id: 'caca', nome: 'Caça-Profissões', ic: '🔎', desc: 'Ache 5 profissões. Toque na 1ª e na última letra.', cor: '#db2777' },
];
let loop = null, teclas = null;
export function pararJogo() { if (loop) { cancelAnimationFrame(loop.raf); clearInterval(loop.it); loop = null; } if (teclas) { window.removeEventListener('keydown', teclas); teclas = null; } }
export function renderJogos(cab) {
  const bloq = S.estado.jogosBloqueados;
  if (bloq) pararJogo();
  const jg = JOGOS.find(j => j.id === S.sub);
  const aviso = bloq ? `<div class="bloqueado"><div><div style="font-size:60px">⛔</div><h2>Jogos bloqueados</h2><p>O mestre bloqueou os jogos durante a dinâmica. Atenção na turma! 👀</p></div></div>` : '';
  if (jg && !bloq) return cab(esc(jg.nome), jg.cor + 'cc') + `<div class="corpo-app"><div style="display:flex;justify-content:space-between;margin-bottom:8px"><b id="pts">Pontos: 0</b><span class="peq">Já ganhou nos jogos: ${brl(S.eu.moedasJogos || 0)} / R$ 300</span></div><div id="area"></div><p class="peq" id="dica-jogo">${esc(jg.desc)}</p></div>`;
  return cab('Jogos') + `<div class="corpo-app" style="position:relative;min-height:100%">${aviso}<div class="cartao vidro peq" style="opacity:1">🎮 Ganhe moedinhas (R$) jogando no tempo livre. Limite: R$ 60 por partida e R$ 300 no total. Ganhos: <b>${brl(S.eu.moedasJogos || 0)}</b></div>
   ${JOGOS.map(j => `<button class="lista-item vidro" data-jogo="${j.id}"><div class="av" style="background:${j.cor};border-radius:16px">${j.ic}</div><div class="meio"><b>${j.nome}</b><span style="white-space:normal">${j.desc}</span></div><div class="fim" style="font-size:20px">▶</div></button>`).join('')}</div>`;
}
renderJogos.pos = (r) => {
  r.querySelectorAll('[data-jogo]').forEach(b => b.onclick = () => { if (S.estado.jogosBloqueados) return; som('clique'); S.sub = b.dataset.jogo; UI.render(); });
  const area = r.querySelector('#area'); if (!area) return;
  pararJogo(); ({ snake, '2048': j2048, flappy, quiz, caca })[S.sub](area);
};
const pts = (n) => { const e = document.getElementById('pts'); if (e) e.textContent = 'Pontos: ' + n; };
async function fim(jogo, moedas, msg) {
  pararJogo(); moedas = Math.max(0, Math.min(60, Math.round(moedas)));
  let ganho = 0; try { const r = await UI.acao({ tipo: 'minigame', jogo, moedas }); ganho = r.ganho; } catch { }
  som(ganho > 0 ? 'pix' : 'erro'); window.__ultimoMinigame = { jogo, moedas, ganho };
  const area = document.getElementById('area'); if (!area) return;
  area.innerHTML = `<div class="cartao vidro" style="text-align:center"><div style="font-size:48px">${ganho > 0 ? '🪙' : '🎮'}</div><h2 style="margin:6px 0">${esc(msg)}</h2><p>Prêmio: <b>${brl(ganho)}</b>${moedas > ganho ? ' (limite atingido)' : ''}</p><button class="btn bloco" id="de-novo">Jogar de novo</button><button class="btn sec bloco" id="menu-j">Outros jogos</button></div>`;
  area.querySelector('#de-novo').onclick = () => UI.render(); area.querySelector('#menu-j').onclick = () => { S.sub = null; UI.render(); };
}
function canvas(area, w = 320, h = 320) { area.innerHTML = `<canvas class="jogo-canvas" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}"></canvas>`; return area.querySelector('canvas'); }
function swipe(el, cb) { let x0, y0; el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); el.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; cb(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'd' : 'e') : (dy > 0 ? 'b' : 'c')); });
  teclas = (e) => { const m = { ArrowLeft: 'e', ArrowRight: 'd', ArrowUp: 'c', ArrowDown: 'b' }[e.key]; if (m) { e.preventDefault(); cb(m); } }; window.addEventListener('keydown', teclas); }
function setas(area, cb) { const d = document.createElement('div'); d.style.cssText = 'display:grid;grid-template-columns:repeat(3,64px);gap:6px;justify-content:center;margin-top:10px'; d.innerHTML = ['', 'c', '', 'e', 'b', 'd'].map(k => k ? `<button class="vidro" data-s="${k}" style="height:52px;border:0;border-radius:14px;color:#fff;font-size:22px">${{ c: '▲', b: '▼', e: '◀', d: '▶' }[k]}</button>` : '<span></span>').join(''); area.appendChild(d); d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => cb(b.dataset.s)); }

function snake(area) {
  const cv = canvas(area), g = cv.getContext('2d'), N = 16, T = 20; let cobra = [[8, 8], [7, 8], [6, 8]], dir = [1, 0], prox = [1, 0], comida = [12, 8], p = 0;
  const muda = (k) => { const d = { c: [0, -1], b: [0, 1], e: [-1, 0], d: [1, 0] }[k]; if (d[0] !== -dir[0] || d[1] !== -dir[1]) prox = d; };
  swipe(cv, muda); setas(area, muda);
  const nova = () => { do comida = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (cobra.some(c => c[0] === comida[0] && c[1] === comida[1])); };
  loop = { it: setInterval(() => {
    dir = prox; const h = [cobra[0][0] + dir[0], cobra[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || cobra.some(c => c[0] === h[0] && c[1] === h[1])) return fim('Cobrinha', p / 2, `Bateu! ${p} pontos`);
    cobra.unshift(h); if (h[0] === comida[0] && h[1] === comida[1]) { p++; pts(p); som('clique'); nova(); } else cobra.pop();
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 320, 320); g.font = '16px sans-serif'; g.fillText('🪙', comida[0] * T + 1, comida[1] * T + 16);
    cobra.forEach((c, i) => { g.fillStyle = i ? '#22c55e' : '#a3e635'; g.fillRect(c[0] * T + 1, c[1] * T + 1, T - 2, T - 2); });
  }, 150) };
}
function j2048(area) {
  const cv = canvas(area), g = cv.getContext('2d'); let b = Array(16).fill(0), p = 0, maior = 2;
  const add = () => { const v = b.map((x, i) => x ? -1 : i).filter(i => i >= 0); if (v.length) b[v[Math.floor(Math.random() * v.length)]] = Math.random() < .9 ? 2 : 4; };
  const cores = { 0: '#1f2937', 2: '#fef3c7', 4: '#fde68a', 8: '#fdba74', 16: '#fb923c', 32: '#f87171', 64: '#ef4444', 128: '#facc15', 256: '#eab308', 512: '#a3e635', 1024: '#22d3ee', 2048: '#a78bfa' };
  const desenha = () => { g.fillStyle = '#0b1020'; g.fillRect(0, 0, 320, 320); b.forEach((v, i) => { const x = (i % 4) * 78 + 6, y = Math.floor(i / 4) * 78 + 6; g.fillStyle = cores[v] || '#7c3aed'; g.beginPath(); g.roundRect(x, y, 72, 72, 10); g.fill(); if (v) { g.fillStyle = v > 4 ? '#fff' : '#111'; g.font = `bold ${v > 512 ? 22 : 28}px Inter,sans-serif`; g.textAlign = 'center'; g.fillText(v, x + 36, y + 46); } }); };
  const mover = (k) => {
    const ant = b.join(); const linhas = [0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => k === 'e' ? i * 4 + j : k === 'd' ? i * 4 + 3 - j : k === 'c' ? j * 4 + i : (3 - j) * 4 + i));
    for (const l of linhas) { let vals = l.map(i => b[i]).filter(Boolean); for (let i = 0; i < vals.length - 1; i++) if (vals[i] === vals[i + 1]) { vals[i] *= 2; p += vals[i]; maior = Math.max(maior, vals[i]); vals.splice(i + 1, 1); } l.forEach((idx, i) => b[idx] = vals[i] || 0); }
    if (b.join() !== ant) { add(); som('clique'); } pts(p); desenha();
    const podeMover = b.some(v => !v) || b.some((v, i) => (i % 4 < 3 && v === b[i + 1]) || (i < 12 && v === b[i + 4]));
    if (!podeMover || maior >= 512) fim('2048', maior / 8 + p / 100, maior >= 512 ? `Chegou a ${maior}! 🚀` : `Fim! Maior peça: ${maior}`);
  };
  add(); add(); desenha(); swipe(cv, mover); setas(area, mover);
  const parar = document.createElement('button'); parar.className = 'btn sec bloco'; parar.textContent = 'Encerrar e receber prêmio'; parar.onclick = () => fim('2048', maior / 8 + p / 100, `Maior peça: ${maior}`); area.appendChild(parar);
}
function flappy(area) {
  const cv = canvas(area, 320, 420), g = cv.getContext('2d'); let y = 200, v = 0, canos = [], p = 0, t = 0, vivo = true, comecou = false;
  const pula = () => { if (!vivo) return; comecou = true; v = -6.2; som('clique'); };
  cv.addEventListener('pointerdown', pula); teclas = (e) => { if (e.code === 'Space') { e.preventDefault(); pula(); } }; window.addEventListener('keydown', teclas);
  const passo = () => {
    t++; if (comecou) { v += .38; y += v; if (t % 90 === 0) canos.push({ x: 330, gap: 90 + Math.random() * 200, ok: false }); }
    g.fillStyle = '#0c4a6e'; g.fillRect(0, 0, 320, 420); g.fillStyle = '#0369a1'; for (let k = 0; k < 6; k++) g.fillRect(((k * 70 - t * .5) % 420 + 420) % 420 - 50, 330, 40, 90);
    for (const c of canos) { c.x -= 2.4; g.fillStyle = '#dc2626'; g.fillRect(c.x, 0, 46, c.gap - 60); g.fillRect(c.x, c.gap + 60, 46, 420); g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText('CONTA', c.x + 6, c.gap - 66); g.fillText('JUROS', c.x + 6, c.gap + 74);
      if (!c.ok && c.x + 46 < 60) { c.ok = true; p++; pts(p); som('pix'); }
      if (60 + 14 > c.x && 60 - 14 < c.x + 46 && (y - 12 < c.gap - 60 || y + 12 > c.gap + 60)) vivo = false; }
    canos = canos.filter(c => c.x > -60); if (y > 408 || y < 0) vivo = false;
    g.font = '28px sans-serif'; g.fillText('🧾', 46, y + 10); if (!comecou) { g.fillStyle = '#fff'; g.font = 'bold 18px Inter,sans-serif'; g.fillText('Toque para voar!', 90, 160); }
    if (!vivo) return fim('Boleto Voador', p * 3, `Caiu! Passou ${p} conta(s)`);
    loop.raf = requestAnimationFrame(passo);
  };
  loop = { raf: requestAnimationFrame(passo) };
}
function quiz(area) {
  const qs = [...QUIZ].sort(() => Math.random() - .5).slice(0, 5); let i = 0, ac = 0;
  const mostra = () => { if (i >= qs.length) return fim('Quiz', ac * 10, `Acertou ${ac} de 5!`); const q = qs[i];
    area.innerHTML = `<div class="cartao vidro"><div class="peq">Pergunta ${i + 1}/5</div><h3>${esc(q.p)}</h3>${q.o.map((o, k) => `<button class="opcao" data-k="${k}">${esc(o)}</button>`).join('')}</div>`;
    area.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const certo = +b.dataset.k === q.c; if (certo) { ac++; som('conquista'); } else som('erro'); pts(ac * 10); area.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === q.c) x.style.background = '#16a34a'; else if (x === b) x.style.background = '#dc2626'; }); setTimeout(() => { i++; mostra(); }, 900); }); };
  mostra();
}
function caca(area) {
  const N = 10, L = 'ABCDEFGHIJLMNOPRSTUVZ'; const palavras = [...PROFISSOES].filter(p => p.length <= N).sort(() => Math.random() - .5).slice(0, 5);
  const gr = Array.from({ length: N }, () => Array(N).fill('')); const pos = {};
  for (const w of palavras) { for (let t = 0; t < 200; t++) { const dirs = [[1, 0], [0, 1], [1, 1]]; const [dx, dy] = dirs[Math.floor(Math.random() * 3)]; const x = Math.floor(Math.random() * (N - (dx ? w.length - 1 : 0))), y = Math.floor(Math.random() * (N - (dy ? w.length - 1 : 0)));
    if ([...w].every((c, k) => !gr[y + dy * k][x + dx * k] || gr[y + dy * k][x + dx * k] === c)) { [...w].forEach((c, k) => gr[y + dy * k][x + dx * k] = c); pos[w] = [x, y, x + dx * (w.length - 1), y + dy * (w.length - 1)]; break; } } }
  for (const r of gr) for (let k = 0; k < N; k++) if (!r[k]) r[k] = L[Math.floor(Math.random() * L.length)];
  const achadas = new Set(), marc = new Set(); let sel = null;
  const desenha = () => { area.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${N},1fr);gap:2px">${gr.flatMap((r, y) => r.map((c, x) => `<button data-x="${x}" data-y="${y}" style="aspect-ratio:1;border:0;border-radius:6px;font-weight:800;font-size:14px;color:#fff;background:${marc.has(x + ',' + y) ? '#16a34a' : sel && sel[0] === x && sel[1] === y ? '#db2777' : '#ffffff18'}">${c}</button>`)).join('')}</div>
     <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${palavras.filter(w => pos[w]).map(w => `<span class="badge" style="${achadas.has(w) ? 'text-decoration:line-through' : 'background:#ffffff22;color:#fff'}">${w}</span>`).join('')}</div><button class="btn sec bloco" id="desistir">Encerrar e receber prêmio</button>`;
    area.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const x = +b.dataset.x, y = +b.dataset.y; if (!sel) { sel = [x, y]; som('clique'); return desenha(); }
      const w = Object.keys(pos).find(w => !achadas.has(w) && ((pos[w][0] === sel[0] && pos[w][1] === sel[1] && pos[w][2] === x && pos[w][3] === y) || (pos[w][2] === sel[0] && pos[w][3] === sel[1] && pos[w][0] === x && pos[w][1] === y)));
      sel = null; if (w) { achadas.add(w); const [x0, y0, x1, y1] = pos[w]; const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); for (let k = 0; k < w.length; k++) marc.add((x0 + dx * k) + ',' + (y0 + dy * k)); som('conquista'); pts(achadas.size * 8); if (achadas.size === Object.keys(pos).length) return fim('Caça-Profissões', achadas.size * 8 + 10, 'Achou todas! 🎉'); } else som('erro'); desenha(); });
    area.querySelector('#desistir').onclick = () => fim('Caça-Profissões', achadas.size * 8, `Achou ${achadas.size} palavra(s)`); };
  desenha(); window.__caca = pos;
}
