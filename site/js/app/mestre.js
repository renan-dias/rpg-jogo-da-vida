// Painel do Mestre (PC / projetor)
import { acao, sincronizar, brl, esc, fotoUrl, ATRIB, difTexto } from './api.js';
import { desbloquear, som, cfg, aplicarVolume } from './sons.js';
import { CASAS, CASA, TIPOS, MAPA_W, MAPA_H } from '../dados/tabuleiro.js';
import { CARTAS } from '../dados/cartas.js';
import { LIGACOES } from '../dados/ligacoes.js';
import { AUDIOS } from '../dados/audios.js';
import { DINAMICAS, NOTA_EFEITO, ROTEIRO_APRESENTACAO } from '../dados/dinamicas.js';
import { VAGAS, CENARIOS } from '../dados/eventos.js';
import { ARQUETIPOS, APARELHOS } from '../dados/personagens.js';
import { PERFIS } from '../dados/social.js';

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const M = { c: null, t: null, estado: null, jog: {}, respostas: [], posts: new Map(), aba: 'jogadores', sel: null, offset: 0, sinc: null, alvo: 'todos', filtroLig: '', somOn: true };
window.__M = M;
const agora = () => Date.now() + M.offset;
const ini = (n) => String(n || '?').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase();
const ativos = () => Object.values(M.jog).filter(j => j.status === 'ok' && !j.removido);
const nomeDe = (pid) => (M.jog[pid] || {}).nome || '?';
function toast(txt, ms = 4000) { const d = document.createElement('div'); d.textContent = txt; $('#toasts').appendChild(d); setTimeout(() => d.remove(), ms); }
async function A(dados, ok) { try { const r = await acao({ c: M.c, t: M.t, ...dados }); if (ok) toast(ok); if (M.somOn) som('clique'); M.sinc && M.sinc.agora(); return r; } catch (e) { toast('⚠️ ' + e.message); if (M.somOn) som('erro'); throw e; } }
const avatar = (j, tam = 38) => `<div class="av" style="width:${tam}px;height:${tam}px;border-color:${j.cor};background-color:${j.cor};${j.fotoV ? `background-image:url(${fotoUrl(M.c, j.id, j.fotoV)})` : ''}">${j.fotoV ? '' : ini(j.nome)}</div>`;

// ---------------- início: criar / retomar ----------------
function telaInicio(msg = '') {
  app.innerHTML = `<div class="inicio"><div><div style="text-align:center;margin-bottom:24px"><div class="neon" style="font-size:64px">Vice Varginha</div><div style="font-family:Anton;letter-spacing:6px;color:#22d3ee;font-size:22px">O JOGO DA VIDA · PAINEL DO MESTRE</div><p class="peq">Prática Profissional Empreendedora · E. E. Deputado Domingos de Figueiredo</p></div>
   <div class="caixa"><div class="painel"><h3>🎲 Nova sala</h3><input id="turma" placeholder="Turma (ex.: 3º Técnico A)"><button class="b p" id="criar" style="width:100%;padding:12px">Criar sala</button><p class="peq">Gera um código para os alunos entrarem pelo celular e um PIN para você retomar depois.</p></div>
   <div class="painel"><h3>💾 Retomar sala salva</h3><input id="rc" placeholder="Código da sala" maxlength="5" style="text-transform:uppercase"><input id="rp" placeholder="PIN do mestre" maxlength="4" inputmode="numeric"><button class="b c" id="retomar" style="width:100%;padding:12px">Retomar</button></div></div><p style="color:#f87171;text-align:center">${esc(msg)}</p></div></div>`;
  $('#criar').onclick = async () => { desbloquear(); try { const r = await acao({ tipo: 'criarSala', turma: $('#turma').value }); localStorage.setItem('vv-mestre', JSON.stringify({ c: r.codigo, t: r.token })); M.c = r.codigo; M.t = r.token; toast(`Sala ${r.codigo} criada. PIN do mestre: ${r.pin} (anote!)`, 12000); iniciar(); } catch (e) { telaInicio(e.message); } };
  $('#retomar').onclick = async () => { desbloquear(); try { const c = $('#rc').value.trim().toUpperCase(); const r = await acao({ tipo: 'retomar', c, pin: $('#rp').value.trim() }); localStorage.setItem('vv-mestre', JSON.stringify({ c, t: r.token })); M.c = c; M.t = r.token; iniciar(); } catch (e) { telaInicio(e.message); } };
}

// ---------------- layout ----------------
let mapaSVG = null;
async function iniciar() {
  app.innerHTML = `<div class="topo" id="topo"></div><div class="corpo"><div class="esq"><div class="mapa-wrap" id="mapa"><div id="mapa-svg"></div><div id="fichas"></div><div id="lobby"></div></div><div class="painel" id="fila"></div><div class="painel"><h3>Legenda</h3><div class="legenda-mapa">${Object.entries(TIPOS).map(([k, v]) => `<span><i style="background:${v.cor}"></i>${esc(v.rotulo)}</span>`).join('')}</div></div></div>
   <div class="dir"><div class="abas" id="abas"></div><div class="aba" id="aba"></div></div></div>`;
  if (!mapaSVG) mapaSVG = await (await fetch('/img/mapa.svg')).text();
  $('#mapa-svg').innerHTML = mapaSVG;
  document.body.addEventListener('click', () => desbloquear(), { once: true });
  M.sinc = sincronizar({ c: M.c, t: M.t, intervalo: 1200, aoReceber, aoErro: (e) => { if (e.status === 404 || e.status === 403) { localStorage.removeItem('vv-mestre'); telaInicio('Sala não encontrada ou acesso negado.'); } } });
}
let primeira = true;
function aoReceber(d) {
  M.offset = d.agora - Date.now();
  if (d.estado && d.estado.v >= 2) { localStorage.setItem('vv' + d.estado.v + '-mestre', JSON.stringify({ c: M.c, t: M.t })); location.href = `/v${d.estado.v}/mestre?c=` + M.c; return; }
  if (d.estado) M.estado = d.estado;
  for (const j of d.jogadores || []) { const novo = !M.jog[j.id] || (M.jog[j.id].status !== 'ok' && j.status === 'ok'); M.jog[j.id] = j; if (novo && j.status === 'ok' && !primeira) { toast(`📱 ${j.nome} entrou no jogo`); M.somOn && som('conquista'); } }
  for (const p of d.posts || []) { p.id = +p.id; M.posts.set(p.id, p); }
  for (const ev of d.ev || []) { const x = ev.dados; x.evId = +ev.id; if (M.respostas.some(r => r.evId === x.evId)) continue; M.respostas.unshift(x);
    if (!primeira) { if (x.tipo === 'dado') { M.somOn && som('dado'); } else if (x.tipo === 'resposta') { toast(`💬 ${nomeDe(x.pid)} · ${x.titulo}: ${x.resposta}`); M.somOn && som(x.golpe ? 'golpe' : 'push'); } } }
  M.respostas.length = Math.min(M.respostas.length, 300);
  if (!M.estado) return;
  primeira = false;
  renderTopo(); renderFichas(); renderFila(); renderAbas(); renderAba(true);
}
let topoAnt = '';
function renderTopo() {
  const e = M.estado; const url = location.origin + '/v1/c?c=' + M.c;
  const h = `<span class="logo">Vice Varginha</span><span class="codigo" id="cod" title="Clique para mostrar o QR">${M.c}</span><span class="peq">${esc(location.host)}/c · ${ativos().length} jogador(es)<br>Turma: ${esc(e.turma || '-')}</span>
   <select id="fase">${['lobby', 'apresentacao', 'convite', 'jogo', 'final'].map(f => `<option ${e.fase === f ? 'selected' : ''} value="${f}">Fase: ${{ lobby: 'Lobby', apresentacao: 'Apresentação', convite: 'Convite', jogo: 'Jogo', final: 'Final' }[f]}</option>`).join('')}</select>
   ${!e.iniciado ? `<button class="b p" id="iniciar">▶ Iniciar jogo (ligar celulares)</button>` : `<b>Rodada ${e.rodada}</b> ${e.rodadaAberta ? `<span class="peq">${e.rolaram.length}/${ativos().filter(j => !j.chegou).length} jogaram</span><button class="b a" id="fechar">Fechar rodada</button>` : `<button class="b p" id="rodada">🎲 Abrir rodada ${e.rodada + 1}</button>`}`}
   <select id="modo"><option value="simultaneo" ${e.modo === 'simultaneo' ? 'selected' : ''}>Todos jogam juntos</option><option value="vez" ${e.modo === 'vez' ? 'selected' : ''}>Um por vez</option></select>
   <select id="cenario">${Object.entries(CENARIOS).map(([k, c]) => `<option value="${k}" ${e.cenario === k ? 'selected' : ''}>📰 ${c.nome}</option>`).join('')}</select>
   <span class="esp"></span><button class="b" id="som">${M.somOn ? '🔊' : '🔇'}</button><button class="b v" id="salvar">💾 Salvar</button><button class="b c" id="backup">⬇ Backup</button><button class="b" id="relatorio">📊 Relatório</button>${e.fase !== 'final' ? '<button class="b r" id="encerrar">🏁 Encerrar</button>' : ''}<button class="b" id="sair">Sair</button>`;
  if (h === topoAnt) return; topoAnt = h; $('#topo').innerHTML = h;
  $('#cod').onclick = () => mostrarQR(url);
  $('#fase').onchange = (ev) => A({ tipo: 'fase', fase: ev.target.value }, 'Fase alterada');
  $('#modo').onchange = (ev) => A({ tipo: 'modo', modo: ev.target.value });
  $('#cenario').onchange = (ev) => A({ tipo: 'cenario', id: ev.target.value }, 'Cenário anunciado a todos');
  const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = f; };
  on('iniciar', () => A({ tipo: 'iniciar' }, 'Celulares ligando!'));
  on('rodada', () => A({ tipo: 'rodada' }).then(() => M.somOn && som('dado')));
  on('fechar', () => A({ tipo: 'fecharRodada' }));
  on('som', () => { M.somOn = !M.somOn; topoAnt = ''; renderTopo(); });
  on('salvar', () => A({ tipo: 'salvar' }, `💾 Sala salva! Para retomar: código ${M.c} + PIN ${M.estado.pin}`));
  on('backup', () => { const blob = new Blob([JSON.stringify({ estado: M.estado, jogadores: M.jog, posts: [...M.posts.values()] }, null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `vice-varginha-${M.c}.json`; a.click(); });
  on('relatorio', () => window.open(`/relatorio.html?c=${M.c}`, '_blank'));
  on('encerrar', () => { if (confirm('Encerrar a partida e ir para o relatório final?')) A({ tipo: 'encerrar' }, 'Partida encerrada').then(() => window.open(`/relatorio.html?c=${M.c}`, '_blank')); });
  on('sair', () => { if (confirm('Sair do painel? A sala continua salva (código + PIN).')) { localStorage.removeItem('vv-mestre'); location.reload(); } });
}
function mostrarQR(url) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#000e;z-index:60;display:grid;place-items:center;text-align:center'; d.innerHTML = `<div><img src="https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=10&data=${encodeURIComponent(url)}" width="420" height="420" style="border-radius:16px;background:#fff"><div class="codigo" style="font-family:Anton;font-size:90px;letter-spacing:12px;color:#22d3ee">${M.c}</div><div style="font-size:22px">${esc(url)}</div><p class="peq">PIN do mestre: ${M.estado.pin} · clique para fechar</p></div>`; d.onclick = () => d.remove(); document.body.appendChild(d); }

// ---------------- mapa e fichas ----------------
function renderFichas() {
  const e = M.estado, porCasa = {};
  for (const j of ativos()) (porCasa[j.pos] ||= []).push(j);
  const cont = $('#fichas'); const vistos = new Set();
  for (const [pos, js] of Object.entries(porCasa)) { const c = CASA[pos] || CASA['0']; js.forEach((j, k) => {
    vistos.add(j.id); let f = cont.querySelector(`[data-pid="${j.id}"]`);
    if (!f) { f = document.createElement('div'); f.className = 'ficha'; f.dataset.pid = j.id; f.onclick = () => { M.sel = j.id; M.aba = 'jogadores'; renderAbas(); renderAba(); }; cont.appendChild(f); }
    const n = js.length, ang = k / n * Math.PI * 2, r = n > 1 ? 1.4 + n * .12 : 0;
    f.style.left = (c.x / MAPA_W * 100 + Math.cos(ang) * r) + '%'; f.style.top = (c.y / MAPA_H * 100 + Math.sin(ang) * r * MAPA_W / MAPA_H) + '%';
    f.style.borderColor = j.cor; f.style.backgroundColor = j.cor; f.style.backgroundImage = j.fotoV ? `url(${fotoUrl(M.c, j.id, j.fotoV)})` : '';
    const html = `${j.fotoV ? '' : ini(j.nome)}<span class="nm">${esc(j.nome.split(' ')[0])}${j.preso ? ' 🔒' : ''}</span>`; if (f.innerHTML !== html) f.innerHTML = html;
    f.classList.toggle('preso', j.preso > 0); f.classList.toggle('sel', M.sel === j.id); }); }
  cont.querySelectorAll('.ficha').forEach(f => { if (!vistos.has(f.dataset.pid)) f.remove(); });
  const lob = $('#lobby');
  if (!e.iniciado) { const url = location.host + '/v1/c'; const h = `<div class="lobby-ov"><img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=8&data=${encodeURIComponent(location.origin + '/v1/c?c=' + M.c)}" width="260" height="260" style="border-radius:14px;background:#fff"><div><div style="font-size:22px">No celular, acesse <b style="color:#ff2e88">${esc(url)}</b> e digite:</div><div class="grande">${M.c}</div>
      <div class="avatares">${Object.values(M.jog).filter(j => !j.removido).map(j => `<div><i style="border-color:${j.cor};background-color:${j.cor};${j.fotoV ? `background-image:url(${fotoUrl(M.c, j.id, j.fotoV)})` : ''}">${j.fotoV ? '' : j.status === 'ok' ? ini(j.nome) : '⏳'}</i>${esc(j.status === 'ok' ? j.nome.split(' ')[0] : 'criando...')}</div>`).join('')}</div>
      <p class="peq">${ativos().length} pronto(s) · ${Object.values(M.jog).filter(j => j.status !== 'ok').length} criando personagem · Quando todos estiverem prontos, clique em “Iniciar jogo”.</p></div></div>`; if (lob.innerHTML !== h) lob.innerHTML = h; }
  else lob.innerHTML = '';
}
// ---------------- fila ----------------
let filaAnt = '';
function ligAleatoria(pid) { const j = M.jog[pid]; const fases = M.estado.fase === 'convite' || M.estado.rodada <= 1 ? ['convite', 'entrevista', 'geral', 'golpe'] : j && j.emprego ? ['trabalho', 'dinheiro', 'golpe', 'familia', 'geral', 'negocio'] : ['entrevista', 'dinheiro', 'golpe', 'familia', 'geral']; const op = LIGACOES.filter(l => fases.includes(l.fase)); return op[Math.floor(Math.random() * op.length)].id; }
function dinAleatoria(tipo) { const f = tipo === 'entrevista' ? ['entrevista'] : M.estado.rodada < 4 ? ['entrevista', 'abertura'] : ['trabalho', 'empreender', 'vida', 'entrevista']; const op = DINAMICAS.filter(d => f.includes(d.fase) && d.formato === 'individual'); return (op.length ? op : DINAMICAS)[Math.floor(Math.random() * (op.length || DINAMICAS.length))].id; }
function renderFila() {
  const f = M.estado.fila || [];
  const h = `<h3>📋 Fila do mestre <span class="peq">(casas que pedem sua ação)</span>${f.length ? `<button class="b mini" id="fila-tudo">Resolver tudo automático</button>` : ''}<label class="peq" style="margin-left:auto"><input type="checkbox" id="auto-cartas" ${M.estado.auto && M.estado.auto.cartas ? 'checked' : ''}> cartas automáticas</label></h3>
   ${f.length ? f.map(x => `<div class="fila-item"><span class="tag" style="background:${(TIPOS[x.tipo] || {}).cor || '#888'}">${x.tipo}</span><span class="t">${esc(x.txt)}</span>
     ${x.tipo === 'carta' ? `<button class="b mini" data-f="carta" data-id="${x.id}" data-pid="${x.pid}">🃏 Sortear carta</button>` : ''}
     ${x.tipo === 'ligacao' ? `<button class="b mini" data-f="ligar" data-id="${x.id}" data-pid="${x.pid}">📞 Ligação sugerida</button>` : ''}
     ${x.tipo === 'dinamica' || x.tipo === 'entrevista' ? `<button class="b mini" data-f="din" data-id="${x.id}" data-pid="${x.pid}" data-t="${x.tipo}" data-sug="${esc(x.sug && x.sug.startsWith('D') ? x.sug : '')}">🎤 Dinâmica ${x.sug && x.sug.startsWith('D') ? x.sug : 'sugerida'}</button><button class="b mini" data-f="nota" data-pid="${x.pid}">Ir p/ notas</button>` : ''}
     <button class="b mini" data-f="ok" data-id="${x.id}">✓ Ok</button></div>`).join('') : '<span class="peq">Nada pendente. Abra a próxima rodada quando todos tiverem jogado.</span>'}`;
  if (h === filaAnt) return; filaAnt = h; $('#fila').innerHTML = h;
  $('#auto-cartas').onchange = (e) => A({ tipo: 'auto', auto: { cartas: e.target.checked } });
  const ft = $('#fila-tudo'); if (ft) ft.onclick = async () => { for (const x of f) { await resolver(x.tipo === 'carta' ? 'carta' : x.tipo === 'ligacao' ? 'ligar' : 'ok', x); } };
  $('#fila').querySelectorAll('[data-f]').forEach(b => b.onclick = () => resolver(b.dataset.f, { id: +b.dataset.id, pid: b.dataset.pid, tipo: b.dataset.t, sug: b.dataset.sug }));
}
async function resolver(f, x) {
  if (f === 'carta') { const r = await A({ tipo: 'carta', pid: x.pid }); toast(`🃏 ${nomeDe(x.pid)}: ${r.carta.titulo || r.carta.texto.slice(0, 60)}`); }
  if (f === 'ligar') { const id = ligAleatoria(x.pid); await A({ tipo: 'ligar', alvo: x.pid, id }, `📞 Ligando para ${nomeDe(x.pid)} (${id})`); }
  if (f === 'din') { const id = x.sug || dinAleatoria(x.tipo); await A({ tipo: 'dinamica', id, alvo: x.pid }, `🎤 Dinâmica ${id} para ${nomeDe(x.pid)}`); M.aba = 'dinamicas'; renderAbas(); renderAba(); }
  if (f === 'nota') { M.aba = 'dinamicas'; renderAbas(); renderAba(); return; }
  if (x.id) await A({ tipo: 'filaOk', id: x.id });
}

// ---------------- abas ----------------
const ABAS = { jogadores: '👥 Jogadores', apresentacao: '🎤 Apresentação', eventos: '📢 Eventos', cartas: '🃏 Cartas', ligacoes: '📞 Ligações', audios: '🎙️ Áudios', dinamicas: '🧑‍🏫 Dinâmicas', redes: '🐦 Redes', log: '📜 Respostas' };
function renderAbas() { $('#abas').innerHTML = Object.entries(ABAS).map(([k, v]) => `<button class="${M.aba === k ? 'on' : ''}" data-aba="${k}">${v}</button>`).join(''); $('#abas').querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { M.aba = b.dataset.aba; renderAbas(); renderAba(); }); }
let abaAnt = '';
function renderAba(soAtualizar = false) {
  const el = $('#aba'); if (soAtualizar && el.contains(document.activeElement) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  if (soAtualizar && M.arrastando) return;
  const h = TELAS[M.aba]();
  if (soAtualizar && h === abaAnt) return; abaAnt = h; const st = el.scrollTop; el.innerHTML = h; el.scrollTop = st; (POS[M.aba] || (() => {}))(el);
}
const selAlvo = (id = 'alvo', comTodos = true) => `<select id="${id}">${comTodos ? `<option value="todos" ${M.alvo === 'todos' ? 'selected' : ''}>👥 Todos</option>` : ''}${ativos().map(j => `<option value="${j.id}" ${M.alvo === j.id ? 'selected' : ''}>${esc(j.nome)}</option>`).join('')}</select>`;
const ligaAlvo = (el, id = 'alvo') => { const s = el.querySelector('#' + id); if (s) s.onchange = () => M.alvo = s.value; };

// Jogadores
function telaJogadores() {
  const js = ativos().sort((a, b) => a.nome.localeCompare(b.nome)); const criando = Object.values(M.jog).filter(j => j.status !== 'ok' && !j.removido).length;
  return `<div class="peq" style="margin-bottom:6px">${js.length} jogando${criando ? ` · ${criando} criando personagem` : ''} · clique para abrir os controles</div>${js.map(j => { const arq = ARQUETIPOS.find(a => a.id === j.arquetipo) || {}; const aberto = M.sel === j.id;
    return `<div class="jog" style="${aberto ? 'border-color:#22d3ee' : ''}"><div class="l1" data-sel="${j.id}">${avatar(j)}<div style="flex:1;min-width:0"><b>${esc(j.nome)}</b> <span class="peq">${esc(arq.titulo || '')}</span><div class="peq">Casa ${esc((CASA[j.pos] || {}).rot || j.pos)} · ${brl(j.dinheiro)} · ${j.emprego ? esc(j.emprego.cargo) : j.negocio ? 'MEI' : 'sem emprego'}${j.preso ? ' · 🔒' : ''}${j.chegou ? ` · 🏝️ ${j.ordemChegada}º` : ''}${M.estado.rolaram.includes(j.id) ? ' · ✅ jogou' : ''}</div>
      <div class="mini-attr">${Object.entries(ATRIB).map(([k, [, c]]) => `<i title="${k} ${j.attr[k]}" style="width:${j.attr[k] * .6}px;background:${c}"></i>`).join('')}</div></div></div>
      ${aberto ? painelJogador(j) : ''}</div>`; }).join('')}`;
}
function painelJogador(j) {
  const ap = APARELHOS.find(a => a.id === j.aparelho) || {};
  return `<div style="margin-top:8px;border-top:1px solid #2e2550;padding-top:8px">
   ${Object.entries(ATRIB).map(([k, [n, c]]) => `<div class="attr-lin"><span style="color:${c}">${n}</span><input type="range" min="0" max="100" value="${j.attr[k]}" data-slider="${k}"><b>${j.attr[k]}</b><span><button class="b mini" data-d="${k}" data-v="-5">−5</button><button class="b mini" data-d="${k}" data-v="5">+5</button></span></div>`).join('')}
   <div class="attr-lin"><span>Dinheiro</span><b style="grid-column:span 2">${brl(j.dinheiro)}</b><span>${[-500, -100, 100, 500].map(v => `<button class="b mini" data-d="d" data-v="${v}">${v > 0 ? '+' : ''}${v}</button>`).join('')}</span></div>
   <div class="attr-lin"><span>Seguidores</span><b style="grid-column:span 2">${j.seguidores}</b><span>${[-50, 50, 500].map(v => `<button class="b mini" data-d="seg" data-v="${v}">${v > 0 ? '+' : ''}${v}</button>`).join('')}</span></div>
   <div class="peq" style="margin:6px 0">📱 ${esc(ap.modelo || '')} ${j.defeitos.length ? '(' + j.defeitos.join(', ') + ')' : ''} · Dívida ${brl(j.divida)} · Caixinha ${brl(j.investido)} · Filhos ${j.filhos} · Golpes: caiu ${j.golpes.caiu}/evitou ${j.golpes.evitou} · Notas: ${j.notas.map(n => n.nota).join(', ') || '-'}</div>
   <div class="grid2"><button class="b" data-a="carta">🃏 Carta aleatória</button><button class="b" data-a="ligar">📞 Ligação sugerida</button>
    <select data-a="vaga"><option value="">💼 Contratar para...</option>${VAGAS.map(v => `<option value="${v.id}">${esc(v.cargo)} · ${esc(v.empresa)} (${brl(v.salario)})</option>`).join('')}</select><button class="b" data-a="demitir">📉 Demitir</button>
    ${j.preso ? '<button class="b v" data-a="soltar">🔓 Soltar</button>' : '<button class="b r" data-a="prender">🔒 Prender (2 rodadas)</button>'}<button class="b" data-a="vez">🎲 Dar a vez</button>
    <button class="b" data-a="trinca">💥 Trincar tela</button><button class="b" data-a="linhas">📟 Linhas verdes</button><button class="b" data-a="consertar">🔧 Consertar tela</button><button class="b c" data-a="apresentar">🎤 Chamar p/ apresentar</button>
    <span style="display:flex;gap:4px"><input type="number" id="mv" placeholder="casas" style="width:70px"><button class="b" data-a="mover">Andar</button></span><span style="display:flex;gap:4px"><input type="number" id="pixv" placeholder="R$" style="width:70px"><button class="b v" data-a="pix">Pix do banco</button></span></div>
   <textarea id="coment" rows="2" placeholder="Comentário do mestre para o relatório final..." style="width:100%;margin-top:6px">${esc(j.comentario || '')}</textarea><div style="display:flex;gap:6px"><button class="b" data-a="coment">Salvar comentário</button><button class="b r mini" data-a="remover" style="margin-left:auto">Remover jogador</button></div></div>`;
}
function posJogadores(el) {
  el.querySelectorAll('[data-sel]').forEach(b => b.onclick = () => { M.sel = M.sel === b.dataset.sel ? null : b.dataset.sel; renderAba(); renderFichas(); });
  const j = M.jog[M.sel]; if (!j) return;
  el.querySelectorAll('[data-slider]').forEach(s => { s.onpointerdown = () => M.arrastando = true; s.oninput = () => s.nextElementSibling.textContent = s.value;
    s.onchange = async () => { M.arrastando = false; const k = s.dataset.slider; const d = +s.value - j.attr[k]; if (d) await A({ tipo: 'atributos', alvo: j.id, ef: { [k]: d }, motivo: 'Avaliação do mestre' }, `${j.nome}: ${d > 0 ? '+' : ''}${d} ${ATRIB[k][0]}`); }; });
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => A({ tipo: 'atributos', alvo: j.id, ef: { [b.dataset.d]: +b.dataset.v }, motivo: 'O mestre ajustou' }));
  const a = (k, f) => { const b = el.querySelector(`[data-a="${k}"]`); if (b) b[b.tagName === 'SELECT' ? 'onchange' : 'onclick'] = f; };
  a('carta', async () => { const r = await A({ tipo: 'carta', pid: j.id }); toast(`🃏 ${r.carta.titulo || r.carta.texto.slice(0, 60)}`); });
  a('ligar', () => A({ tipo: 'ligar', alvo: j.id, id: ligAleatoria(j.id) }, '📞 Ligando...'));
  a('vaga', (e) => e.target.value && A({ tipo: 'emprego', pid: j.id, vaga: e.target.value }, 'Contratado(a)!'));
  a('demitir', () => A({ tipo: 'demitir', pid: j.id }, 'Demitido(a)'));
  a('prender', () => A({ tipo: 'prender', pid: j.id, rodadas: 2 }, '🔒 Preso(a)').then(() => M.somOn && som('preso')));
  a('soltar', () => A({ tipo: 'soltar', pid: j.id }, 'Solto(a)'));
  a('vez', () => A({ tipo: 'vez', pid: j.id }, `Vez de ${j.nome}`));
  a('trinca', () => A({ tipo: 'danificar', pid: j.id, dano: 'trinca' }).then(() => M.somOn && som('trinca')));
  a('linhas', () => A({ tipo: 'danificar', pid: j.id, dano: 'linhas' }));
  a('consertar', () => A({ tipo: 'danificar', pid: j.id, dano: 'consertar' }));
  a('apresentar', () => { M.aba = 'apresentacao'; renderAbas(); A({ tipo: 'apresentar', pid: j.id, seg: 60 }); });
  a('mover', () => { const v = +el.querySelector('#mv').value; if (v) A({ tipo: 'mover', pid: j.id, passos: v }, `Andou ${v}`); });
  a('pix', () => { const v = +el.querySelector('#pixv').value; if (v) A({ tipo: 'pix', para: j.id, valor: v, desc: 'Prêmio do mestre', nomeDe: 'Vice Pagamentos' }, `💸 Pix ${brl(v)}`); });
  a('coment', () => A({ tipo: 'comentario', pid: j.id, texto: el.querySelector('#coment').value }, 'Comentário salvo'));
  a('remover', () => confirm(`Remover ${j.nome} da partida?`) && A({ tipo: 'remover', pid: j.id }));
}
// Apresentação
function telaApresentacao() {
  const ap = M.estado.apresentacao; const j = ap && M.jog[ap.pid]; const ja = new Set(M.respostas.filter(r => r.tipo === 'apresentou').map(r => r.pid));
  return `<div class="painel" style="margin-bottom:10px"><h3>🎤 Fase de apresentação</h3><div class="peq">Cada aluno se apresenta em ~60 s como o personagem. O celular dele mostra o roteiro e o cronômetro. Ajuste os atributos com os botões rápidos — o aluno recebe a notificação na hora.</div>
   <ol class="peq">${ROTEIRO_APRESENTACAO.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
   ${j ? `<div class="painel" style="border-color:#22d3ee;margin-bottom:10px"><div style="display:flex;gap:10px;align-items:center">${avatar(j, 56)}<div><b style="font-size:18px">${esc(j.nome)}</b><div class="peq">${esc((ARQUETIPOS.find(a => a.id === j.arquetipo) || {}).titulo || '')}</div></div></div><div class="crono" id="crono-ap">1:00</div>
     ${Object.entries(ATRIB).map(([k, [n, c]]) => `<div class="attr-lin"><span style="color:${c}">${n}</span><input type="range" min="0" max="100" value="${j.attr[k]}" data-slider="${k}"><b>${j.attr[k]}</b><span>${[-3, 3, 6].map(v => `<button class="b mini" data-d="${k}" data-v="${v}">${v > 0 ? '+' : ''}${v}</button>`).join('')}</span></div>`).join('')}
     <div class="grid2" style="margin-top:8px"><button class="b v" data-q="otima">⭐ Ótima (+6 Rep, +3 Net, +3 Fel)</button><button class="b" data-q="boa">👍 Boa (+3 Rep)</button><button class="b a" data-q="timida">😶 Tímida (+2 Fel, −1 Rep)</button><button class="b r" data-q="fim">⏹ Encerrar apresentação</button></div><button class="b c" data-q="prox" style="width:100%;margin-top:6px">⏭ Próximo aluno</button></div>` : ''}
   <div class="lista">${ativos().map(x => `<div class="it">${avatar(x, 30)}<span class="t">${esc(x.nome)}${ap && ap.pid === x.id ? ' · <b style="color:#22d3ee">apresentando</b>' : ''}</span><button class="b mini" data-ap="${x.id}">Chamar</button></div>`).join('')}</div>`;
}
function posApresentacao(el) {
  el.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => A({ tipo: 'apresentar', pid: b.dataset.ap, seg: 60 }));
  const ap = M.estado.apresentacao; const j = ap && M.jog[ap.pid]; if (!j) return;
  cronometro(ap.inicio, ap.seg, '#crono-ap');
  el.querySelectorAll('[data-slider]').forEach(s => { s.onpointerdown = () => M.arrastando = true; s.oninput = () => s.nextElementSibling.textContent = s.value; s.onchange = async () => { M.arrastando = false; const k = s.dataset.slider; const d = +s.value - j.attr[k]; if (d) await A({ tipo: 'atributos', alvo: j.id, ef: { [k]: d }, motivo: 'Sua apresentação' }); }; });
  el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => A({ tipo: 'atributos', alvo: j.id, ef: { [b.dataset.d]: +b.dataset.v }, motivo: 'Sua apresentação' }));
  const Q = { otima: { rep: 6, net: 3, fel: 3 }, boa: { rep: 3 }, timida: { fel: 2, rep: -1 } };
  el.querySelectorAll('[data-q]').forEach(b => b.onclick = async () => { const q = b.dataset.q;
    if (Q[q]) await A({ tipo: 'atributos', alvo: j.id, ef: Q[q], motivo: 'Sua apresentação' }, `${j.nome}: ${difTexto(Q[q])}`);
    if (q === 'fim') await A({ tipo: 'apresentar', pid: null });
    if (q === 'prox') { const lista = ativos(); const i = lista.findIndex(x => x.id === j.id); const p = lista[i + 1]; await A(p ? { tipo: 'apresentar', pid: p.id, seg: 60 } : { tipo: 'apresentar', pid: null }); } });
}
let cronoIt = null;
function cronometro(inicio, seg, sel) { clearInterval(cronoIt); let ult = -1; const tick = () => { const el = $(sel); if (!el) return clearInterval(cronoIt); const r = Math.max(0, Math.ceil((inicio + seg * 1000 - agora()) / 1000)); el.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; el.classList.toggle('fim', r <= 10); if (r === 0 && ult > 0 && M.somOn) som('alarme'); ult = r; }; tick(); cronoIt = setInterval(tick, 250); }
// Eventos em massa
function telaEventos() {
  const e = M.estado;
  return `<div class="painel" style="margin-bottom:10px"><h3>✉️ Convite para a entrevista</h3><p class="peq">Cada aluno recebe o convite da Horizonte Tech por um canal sorteado: caixa de entrada (45%), SPAM (25%) ou zapzap (30%). Quem não achar o convite... perde Reputação!</p><button class="b p" id="convite">Enviar convite para todos</button></div>
   <div class="painel" style="margin-bottom:10px"><h3>💰 Economia</h3><div class="grid2"><button class="b v" id="sal">💵 Dia do pagamento (todos)</button><button class="b r" id="imp">🦁 Leão: imposto (todos)</button><button class="b a" id="contas">🧾 Contas do mês (todos)</button><button class="b ${e.jogosBloqueados ? 'v' : 'r'}" id="jogos">${e.jogosBloqueados ? '🎮 Liberar jogos' : '⛔ Bloquear jogos'}</button></div>
    <div style="display:flex;gap:6px;margin-top:8px;align-items:center">${selAlvo('alvo-at')}<select id="at-k">${Object.entries(ATRIB).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}<option value="d">Dinheiro</option><option value="seg">Seguidores</option></select><input type="number" id="at-v" value="5" style="width:70px"><button class="b" id="at-ok">Aplicar</button></div></div>
   <div class="painel"><h3>📨 Mensagem personalizada</h3><div class="grid2">${selAlvo('alvo-msg')}<select id="m-canal"><option value="push">🔔 Notificação</option><option value="zap">💬 Zapzap</option><option value="email">✉️ E-mail</option><option value="sms">📱 SMS</option><option value="cobranca">🧾 Cobrança</option></select>
    <input id="m-de" placeholder="De (ex.: Banco Lince, mae, chefe)"><input id="m-tit" placeholder="Título / app"></div><textarea id="m-txt" rows="3" placeholder="Texto ({nome} vira o nome do aluno)" style="width:100%;margin-top:6px"></textarea>
    <label class="peq"><input type="checkbox" id="m-spam"> cair no spam</label> <label class="peq"><input type="checkbox" id="m-op"> com opções “Sim / Não” (o aluno responde e você vê em Respostas)</label><br><button class="b p" id="m-env" style="margin-top:6px">Enviar</button></div>`;
}
function posEventos(el) {
  ligaAlvo(el, 'alvo-at'); ligaAlvo(el, 'alvo-msg');
  el.querySelector('#convite').onclick = async () => { const r = await A({ tipo: 'convite' }); toast(`✉️ Convites: ${r.cont.inbox} na caixa de entrada, ${r.cont.spam} no spam, ${r.cont.zap} no zapzap`, 8000); };
  el.querySelector('#sal').onclick = () => A({ tipo: 'salarioTodos' }, '💵 Salários pagos'); el.querySelector('#imp').onclick = () => A({ tipo: 'impostoTodos' }, '🦁 O Leão passou');
  el.querySelector('#contas').onclick = () => A({ tipo: 'contasTodos' }, '🧾 Contas cobradas'); el.querySelector('#jogos').onclick = () => A({ tipo: 'jogos', bloqueado: !M.estado.jogosBloqueados });
  el.querySelector('#at-ok').onclick = () => A({ tipo: 'atributos', alvo: el.querySelector('#alvo-at').value, ef: { [el.querySelector('#at-k').value]: +el.querySelector('#at-v').value }, motivo: 'Evento do mestre' }, 'Aplicado');
  el.querySelector('#m-env').onclick = () => { const canal = el.querySelector('#m-canal').value; const de = el.querySelector('#m-de').value || 'Vice Varginha'; const tit = el.querySelector('#m-tit').value;
    A({ tipo: 'mensagem', alvo: el.querySelector('#alvo-msg').value, canal, de, nome: canal === 'zap' && !['mae', 'pai', 'chefe', 'amigo', 'crush', 'turma', 'familia'].includes(de) ? de : undefined, app: tit || de, titulo: tit, texto: el.querySelector('#m-txt').value, spam: el.querySelector('#m-spam').checked, op: el.querySelector('#m-op').checked ? [{ t: 'Sim' }, { t: 'Não' }] : null }, 'Mensagem enviada'); };
}
// Cartas
const CORCAT = { positivo: '#4ade80', negativo: '#f87171', golpe: '#facc15', dilema: '#a78bfa', neutro: '#94a3b8' };
function telaCartas() {
  return `<div style="display:flex;gap:6px;margin-bottom:8px;align-items:center">Para: ${selAlvo('alvo', false)}<button class="b p" id="sortear">🃏 Sortear carta</button></div><div class="peq">${CARTAS.length} cartas. Verde = positiva, vermelha = negativa, amarela = golpe, roxa = dilema.</div>
   <div class="lista">${CARTAS.map(c => `<div class="it"><span class="tag" style="background:${CORCAT[c.cat]}">${c.id}</span><div class="t"><b>${esc(c.titulo || c.nome || c.de)}</b> <span class="peq">${c.canal}${c.spam ? ' · spam' : ''}</span><div class="peq">${esc(c.texto.slice(0, 120))}</div></div><button class="b mini" data-carta="${c.id}">Enviar</button></div>`).join('')}</div>`;
}
function posCartas(el) { const alvo = () => el.querySelector('#alvo').value; ligaAlvo(el); el.querySelector('#sortear').onclick = async () => { const r = await A({ tipo: 'carta', pid: alvo() }); toast(`🃏 ${r.carta.carta}: ${r.carta.titulo || r.carta.texto.slice(0, 60)}`); };
  el.querySelectorAll('[data-carta]').forEach(b => b.onclick = () => A({ tipo: 'carta', pid: alvo(), id: b.dataset.carta }, `Carta ${b.dataset.carta} enviada`)); }
// Ligações
let previa = null;
function tocarPrevia(url, b) { if (previa) { previa.pause(); if (previa.src.endsWith(url)) { previa = null; return; } } previa = new Audio(url); previa.play(); }
function telaLigacoes() {
  const fases = [...new Set(LIGACOES.map(l => l.fase))];
  return `<div style="display:flex;gap:6px;margin-bottom:8px;align-items:center;flex-wrap:wrap">Para: ${selAlvo()}<select id="flig"><option value="">Todas as fases</option>${fases.map(f => `<option ${M.filtroLig === f ? 'selected' : ''}>${f}</option>`).join('')}</select><button class="b p" id="lig-rand">📞 Ligação aleatória</button></div>
   <div class="peq">${LIGACOES.length} ligações gravadas com vozes diferentes. ▶ ouve aqui no PC. As que têm ❓ terminam com uma escolha no celular.</div>
   <div class="lista">${LIGACOES.filter(l => !M.filtroLig || l.fase === M.filtroLig).map(l => `<div class="it"><button class="b mini" data-prev="${l.id}">▶</button><div class="t"><b>${l.id} · ${esc(l.quem)}</b> <span class="peq">${l.fase}${l.escolha ? ' · ❓ escolha' : ''}${l.ef || l.emprego || l.demitir ? ' · efeito' : ''}</span><div class="peq">${esc(l.texto.slice(0, 110))}...</div></div><button class="b mini" data-lig="${l.id}">Ligar</button></div>`).join('')}</div>`;
}
function posLigacoes(el) { ligaAlvo(el); el.querySelector('#flig').onchange = (e) => { M.filtroLig = e.target.value; renderAba(); };
  el.querySelector('#lig-rand').onclick = () => { const a = el.querySelector('#alvo').value; A({ tipo: 'ligar', alvo: a, id: a === 'todos' ? undefined : ligAleatoria(a) }, '📞 Ligando...'); };
  el.querySelectorAll('[data-prev]').forEach(b => b.onclick = () => tocarPrevia(`/audio/lig/${b.dataset.prev}.mp3`));
  el.querySelectorAll('[data-lig]').forEach(b => b.onclick = () => A({ tipo: 'ligar', alvo: el.querySelector('#alvo').value, id: b.dataset.lig }, `📞 ${b.dataset.lig} disparada`)); }
// Áudios
function telaAudios() {
  return `<div style="display:flex;gap:6px;margin-bottom:8px;align-items:center">Para: ${selAlvo()}</div><div class="peq">${AUDIOS.length} áudios de zapzap. Chegam no chat certo (mãe, chefe, crush, grupo...).</div>
   <div class="lista">${AUDIOS.map(a => `<div class="it"><button class="b mini" data-prev="${a.id}">▶</button><div class="t"><b>${a.id} · ${a.papel}</b><div class="peq">${esc(a.txt.slice(0, 110))}</div></div><button class="b mini" data-au="${a.id}">Enviar</button></div>`).join('')}</div>`;
}
function posAudios(el) { ligaAlvo(el); el.querySelectorAll('[data-prev]').forEach(b => b.onclick = () => tocarPrevia(`/audio/zap/${b.dataset.prev}.mp3`)); el.querySelectorAll('[data-au]').forEach(b => b.onclick = () => A({ tipo: 'audio', alvo: el.querySelector('#alvo').value, id: b.dataset.au }, `🎙️ ${b.dataset.au} enviado`)); }
// Dinâmicas
function telaDinamicas() {
  const d = M.estado.dinamica; const din = d && DINAMICAS.find(x => x.id === d.id);
  const notas = (pid) => (M.jog[pid].notas || []).filter(n => d && n.din === d.id).map(n => n.nota);
  return `${d ? `<div class="painel" style="border-color:#22d3ee;margin-bottom:10px"><h3>▶ ${esc(din.nome)} <span class="peq">${din.formato}</span></h3><div class="crono" id="crono-din"></div><p class="peq">${esc(din.mestre || '')}</p>
     <div class="lista">${d.alvos.map(pid => M.jog[pid]).filter(Boolean).map(j => `<div class="it">${avatar(j, 30)}<span class="t">${esc(j.nome)}${notas(j.id).length ? ` · nota ${notas(j.id).join(', ')}` : ''}</span><span class="notas">${[1, 2, 3, 4, 5].map(n => `<button class="b mini" data-nota="${n}" data-pid="${j.id}" title="${difTexto(NOTA_EFEITO[n])}">${n}</button>`).join('')}</span></div>`).join('')}</div>
     <div class="peq">Nota 1: ${difTexto(NOTA_EFEITO[1])} · 3: ${difTexto(NOTA_EFEITO[3])} · 5: ${difTexto(NOTA_EFEITO[5])}</div><button class="b r" id="fim-din" style="width:100%;margin-top:6px">⏹ Encerrar dinâmica (libera os jogos)</button></div>` : ''}
   <div style="display:flex;gap:6px;margin-bottom:8px;align-items:center">Para: ${selAlvo()}</div><div class="peq">${DINAMICAS.length} dinâmicas reais. Ao iniciar, os jogos dos celulares são bloqueados e aparece a instrução com cronômetro.</div>
   <div class="lista">${DINAMICAS.map(x => `<div class="it"><span class="tag" style="background:#22d3ee">${x.id}</span><div class="t"><b>${esc(x.nome)}</b> <span class="peq">${x.formato} · ${x.fase} · ${Math.round(x.seg / 60 * 10) / 10} min</span><div class="peq">${esc(x.instr.slice(0, 140))}</div></div><button class="b mini" data-din="${x.id}">Iniciar</button></div>`).join('')}</div>`;
}
function posDinamicas(el) { ligaAlvo(el); const d = M.estado.dinamica; if (d) { cronometro(d.inicio, d.seg, '#crono-din'); el.querySelector('#fim-din').onclick = () => A({ tipo: 'fimDinamica' }, 'Dinâmica encerrada');
    el.querySelectorAll('[data-nota]').forEach(b => b.onclick = () => A({ tipo: 'avaliar', pid: b.dataset.pid, nota: +b.dataset.nota, dinamica: d.id }, `${nomeDe(b.dataset.pid)}: nota ${b.dataset.nota}`)); }
  el.querySelectorAll('[data-din]').forEach(b => b.onclick = () => A({ tipo: 'dinamica', id: b.dataset.din, alvo: el.querySelector('#alvo').value }, `🎤 Dinâmica ${b.dataset.din} iniciada`)); }
// Redes
function autorNome(a) { if (a.tipo === 'perfil') return (PERFIS[a.perfil] || {}).nome || a.perfil; if (a.tipo === 'jogador') return nomeDe(a.pid); return a.nome; }
function telaRedes() {
  const ps = [...M.posts.values()].sort((a, b) => b.id - a.id);
  return `<div class="painel" style="margin-bottom:10px"><h3>✍️ Postar como...</h3><div class="grid2"><select id="r-app"><option value="piado">🐦 Piado</option><option value="flash">📸 Flashgram</option></select><select id="r-perfil">${Object.entries(PERFIS).map(([k, p]) => `<option value="${k}">${esc(p.nome)}</option>`).join('')}<option value="">✏️ Outro nome...</option></select></div>
   <input id="r-nome" placeholder="Nome (se “Outro nome”)" style="width:100%;margin-top:6px"><textarea id="r-txt" rows="3" placeholder="Texto do post" style="width:100%;margin-top:6px"></textarea><input id="r-img" placeholder="URL de imagem (opcional)" style="width:100%;margin-top:6px"><button class="b p" id="r-ok" style="margin-top:6px">Publicar</button></div>
   <div class="peq">${ps.filter(p => !p.apagado).length} posts reais na sala (além dos simulados). Moderar: 🗑️ apaga para todos.</div>
   <div class="lista">${ps.map(p => `<div class="it" style="${p.apagado ? 'opacity:.35' : ''}"><span class="tag" style="background:${p.app === 'piado' ? '#38bdf8' : '#f472b6'}">${p.app}</span><div class="t"><b>${esc(autorNome(p.autor))}</b> ${p.apagado ? '(apagado)' : ''}<div>${esc(p.texto || '')}</div>${p.imagem ? `<img src="${esc(p.imagem)}" style="max-width:120px;border-radius:8px;margin-top:4px">` : ''}<div class="peq">❤️ ${(p.curtidas || []).length} · 🔁 ${(p.reposts || []).length} · 💬 ${(p.comentarios || []).length}${(p.comentarios || []).length ? ' — ' + p.comentarios.slice(-2).map(c => esc(c.nome + ': ' + c.t)).join(' | ') : ''}</div></div>${p.apagado ? '' : `<button class="b mini r" data-del="${p.id}">🗑️</button>`}</div>`).join('')}</div>`;
}
function posRedes(el) { el.querySelector('#r-ok').onclick = () => { const perfil = el.querySelector('#r-perfil').value; const texto = el.querySelector('#r-txt').value.trim(); if (!texto) return; A({ tipo: 'postar', app: el.querySelector('#r-app').value, perfil: perfil || undefined, nome: el.querySelector('#r-nome').value || 'Mestre', texto, imagem: el.querySelector('#r-img').value || null }, 'Publicado'); el.querySelector('#r-txt').value = ''; };
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => A({ tipo: 'apagarPost', id: +b.dataset.del }, 'Post apagado')); }
// Log
function telaLog() {
  const rs = M.respostas.filter(r => r.tipo === 'resposta');
  return `<div class="painel" style="margin-bottom:10px"><h3>💬 Respostas dos alunos (${rs.length})</h3><div class="log">${rs.slice(0, 80).map(r => `<div>${r.golpe ? '🚨' : '✅'} <b>${esc(nomeDe(r.pid))}</b> · ${esc(r.titulo || '')}: ${esc(r.resposta)}</div>`).join('') || '<span class="peq">Ainda nada.</span>'}</div></div>
   <div class="painel"><h3>📜 Diário da partida</h3><div class="log">${(M.estado.log || []).map(l => `<div><span class="peq">${new Date(l.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span> ${esc(l.txt)}</div>`).join('')}</div></div>`;
}
const TELAS = { jogadores: telaJogadores, apresentacao: telaApresentacao, eventos: telaEventos, cartas: telaCartas, ligacoes: telaLigacoes, audios: telaAudios, dinamicas: telaDinamicas, redes: telaRedes, log: telaLog };
const POS = { jogadores: posJogadores, apresentacao: posApresentacao, eventos: posEventos, cartas: posCartas, ligacoes: posLigacoes, audios: posAudios, dinamicas: posDinamicas, redes: posRedes };

// ---------------- boot ----------------
const s = JSON.parse(localStorage.getItem('vv-mestre') || 'null');
const pc = new URLSearchParams(location.search).get('c');
if (s && (!pc || pc.toUpperCase() === s.c)) { M.c = s.c; M.t = s.t; iniciar(); } else telaInicio();
