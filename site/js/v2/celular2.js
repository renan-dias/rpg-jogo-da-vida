// Celular da v2 (PWA). Base: celular da v1 + motor de vida financeira, mapa, gestos e abertura narrativa.
import { S, UI, agora } from '../app/estado.js';
import { acao, sincronizar, brl, esc, fotoUrl, ATRIB, difTexto, reduzirImagem } from '../app/api.js';
import { desbloquear, som, tocarToque, pararToque, vibrar, cfg } from '../app/sons.js';
import { APARELHOS, ARQUETIPOS } from '../dados/personagens.js';
import { conteudoCelular } from '../dados/conteudo-celular.js';
import { AUDIO_META } from '../dados/audio-meta.js';
import { abrirApp, renderApp, ICONE_APP, appsDoJogador } from '../app/apps.js';
import { instalarApps2, telaResultado, mapaAtual } from './apps2.js';
import { protegerNavegacao } from './gestos.js';
import { montarMapa } from './mapa-ui.js';
import { CASAS2, BAIRRO, TIPOS2 } from './dados/tabuleiro2.js';
import { ABERTURA, ABERTURA_FINAL, CONCEITOS, MORADIAS } from './dados/conteudo2.js';
import { patrimonio, dividaTotal, idade, CATS } from './regras.js';
instalarApps2();

const $ = (s, el = document) => el.querySelector(s);
const tela = $('.tela'), conteudo = $('#conteudo');
const ehMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.innerWidth < 600 && 'ontouchstart' in window);
if (!ehMobile) document.body.classList.add('desktop');
const params = new URLSearchParams(location.search);
const chaveSessao = (c) => 'vv2:' + c;

// ---------------- utilidades de UI ----------------
UI.carteirinha = () => carteirinha();
UI.render = render; UI.banner = banner; UI.sheet = sheet; UI.fecharSheet = fecharSheet; UI.toast = toastEfeito; UI.responder = responder; UI.acao = acaoJogador; UI.voltarHome = () => { S.app = null; S.sub = null; render(); };
UI.avatar = (pid) => { const p = S.estado && S.estado.pub[pid]; return p && p.foto ? fotoUrl(S.c, pid, p.foto) : null; };
function hora() { const d = new Date(); return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }
setInterval(() => { const h = $('.statusbar .h'); if (h) h.textContent = hora(); const bh = $('.bloqueio .hora'); if (bh) bh.textContent = hora(); }, 15000);

async function acaoJogador(dados) {
  try { const r = await acao({ c: S.c, t: S.t, ...dados }); S.sinc && S.sinc.agora(); return r; }
  catch (e) { banner({ ic: '⚠️', cor: '#ef4444', titulo: 'Ops', texto: e.message }); som('erro'); throw e; }
}

function aparelho() { return APARELHOS.find(a => a.id === (S.eu && S.eu.aparelho)) || APARELHOS[0]; }
function aplicarAparelho() {
  const ap = aparelho(); const root = $('.aparelho');
  root.className = 'aparelho so-' + ap.so; root.style.setProperty('--wall', ap.wall); root.style.setProperty('--bezel', ap.cor);
  $('.ilha').className = 'ilha ' + ap.ilha;
  const nav = $('.navbar'); nav.className = 'navbar ' + (ap.so === 'ios' || ap.so === 'oneui' ? 'pilula' : 'botoes'); nav.innerHTML = nav.classList.contains('botoes') ? '<span></span><span></span><span></span>' : '';
  renderDefeitos();
}
function renderDefeitos() {
  const d = (S.eu && S.eu.defeitos) || []; const el = $('.defeitos'); let h = '';
  if (d.includes('trinca')) h += trincaSVG(S.pid || 'x');
  if (d.includes('linhas')) h += '<div class="linhas-verdes"></div>';
  if (d.includes('pixel')) h += '<div class="pixel-morto" style="left:62%;top:38%"></div><div class="pixel-morto" style="left:30%;top:71%;background:#0ff"></div>';
  el.innerHTML = h;
}
function trincaSVG(seed) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = () => ((h = (h * 1103515245 + 12345) >>> 0) % 1000) / 1000;
  const cx = 20 + r() * 60, cy = 15 + r() * 70; let p = '';
  for (let k = 0; k < 8; k++) { let x = cx, y = cy, a = k / 8 * Math.PI * 2 + r() * .5; let d = `M${x} ${y}`; for (let s = 0; s < 6; s++) { a += (r() - .5) * .9; x += Math.cos(a) * (6 + r() * 12); y += Math.sin(a) * (6 + r() * 12); d += ` L${x.toFixed(1)} ${y.toFixed(1)}`; if (r() < .3) p += `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${((r() - .5) * 14).toFixed(1)} ${((r() - .5) * 14).toFixed(1)}" />`; } p += `<path d="${d}"/>`; }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".35" style="filter:drop-shadow(0 0 .4px #000)">${p}</g><circle cx="${cx}" cy="${cy}" r="2.5" fill="#fff" fill-opacity=".35"/></svg>`;
}

// ---------------- banners, sheets, toasts ----------------
function banner({ ic = '🔔', cor = '#334155', titulo = '', texto = '', app = null, onClick = null, ms = 4200 }) {
  const b = document.createElement('div'); b.className = 'banner vidro';
  b.innerHTML = `<div class="ic" style="background:${cor}">${ic}</div><div><b>${esc(titulo)}</b><span>${esc(texto)}</span></div>`;
  b.onclick = () => { b.remove(); if (onClick) onClick(); else if (app && S.tela === 'home') { abrirApp(app); } };
  $('#banners').prepend(b); while ($('#banners').children.length > 3) $('#banners').lastChild.remove();
  setTimeout(() => { b.classList.add('sai'); setTimeout(() => b.remove(), 400); }, ms);
  const ilha = $('.ilha.dinamica'); if (ilha) { ilha.classList.add('ativa'); setTimeout(() => ilha.classList.remove('ativa'), 1800); }
}
function sheet(html, aoAbrir) { const s = $('#sheet'); s.innerHTML = `<div class="painel vidro">${html}</div>`; s.classList.add('on'); S.sheetAberto = true; s.onclick = (e) => { if (e.target === s && !s.dataset.obrigatorio) fecharSheet(); }; aoAbrir && aoAbrir(s); }
function fecharSheet() { const s = $('#sheet'); s.classList.remove('on'); s.innerHTML = ''; delete s.dataset.obrigatorio; S.sheetAberto = false; setTimeout(proximaFila, 300); }
function toastEfeito(txt, cor = 'rgba(20,20,30,.7)') { if (!txt) return; const t = document.createElement('div'); t.className = 'toast-efeito vidro'; t.style.background = cor; t.textContent = txt; tela.appendChild(t); setTimeout(() => t.remove(), 2700); }
function confete() { const cores = ['#ff2e88', '#22d3ee', '#facc15', '#4ade80', '#a78bfa']; for (let k = 0; k < 60; k++) { const c = document.createElement('div'); c.className = 'confete'; c.style.left = Math.random() * 100 + '%'; c.style.background = cores[k % 5]; c.style.animationDelay = Math.random() * .8 + 's'; tela.appendChild(c); setTimeout(() => c.remove(), 3800); } }

// fila de escolhas obrigatórias (sheets)
function enfileirar(fn) { S.fila.push(fn); if (!S.sheetAberto && !S.emChamada) proximaFila(); }
function proximaFila() { if (S.sheetAberto || S.emChamada || !S.fila.length || S.tela !== 'home') return; const fn = S.fila.shift(); fn(); }

async function responder(evId, opcao, { silencioso = false } = {}) {
  try {
    const r = await acaoJogador({ tipo: 'responder', evento: evId, opcao });
    S.eu.resp[evId] = opcao;
    if (r.msgs && r.msgs.length) { const golpe = /GOLPE/i.test(r.msgs[0]); toastEfeito(r.msgs[0] + (r.dif ? '\n' + difTexto(r.dif) : ''), golpe ? 'rgba(185,28,28,.85)' : 'rgba(20,20,30,.75)'); som(golpe ? 'golpe' : 'efeito'); }
    else if (r.dif && difTexto(r.dif)) { toastEfeito(difTexto(r.dif)); som('efeito'); }
    render(); return r;
  } catch (e) { }
}
function sheetEscolha(ev) {
  if (S.eu.resp[ev.id] !== undefined) return;
  const d = ev.dados;
  sheet(`<div class="peq">${esc(d.titulo || d.app || '')}</div><h3>${esc(d.pergunta || d.texto || 'Escolha')}</h3>${d.texto && d.pergunta ? `<p class="peq">${esc(d.texto)}</p>` : ''}
    ${d.op.map((o, i) => `<button class="opcao" data-i="${i}">${esc(o.t)}</button>`).join('')}`, (s) => {
    s.dataset.obrigatorio = '1';
    s.querySelectorAll('.opcao').forEach(b => b.onclick = async () => { som('clique'); s.querySelectorAll('.opcao').forEach(x => x.disabled = true); await responder(ev.id, +b.dataset.i); fecharSheet(); });
  });
}

// ---------------- ligações ----------------
function receberLigacao(ev) { S.chamadas.push(ev); if (!S.emChamada) proximaChamada(); }
function proximaChamada() {
  if (S.emChamada || !S.chamadas.length) return; if (S.tela !== 'home') { setTimeout(proximaChamada, 1500); return; }
  const ev = S.chamadas.shift(); S.emChamada = ev; const d = ev.dados;
  const div = document.createElement('div'); div.className = 'chamada'; div.id = 'chamada';
  const ini = (d.quem || '?').replace(/[^A-Za-zÀ-ú ]/g, '').trim().split(' ').map(x => x[0]).slice(0, 2).join('');
  div.innerHTML = `<div class="peq" style="letter-spacing:2px">LIGAÇÃO RECEBIDA</div><div style="height:16px"></div><div class="av">${esc(ini || '?')}</div><div class="nome">${esc(d.quem)}</div><div class="num">${esc(d.num)}</div>
   <div class="acoes"><button class="redondo verm" data-a="recusar">✕</button><button class="redondo verde" data-a="atender">✆</button></div>`;
  tela.appendChild(div); tocarToque(aparelho().toque);
  const tempo = setTimeout(() => { if (S.emChamada === ev && !div.dataset.atendida) finalizar('recusar', 'Chamada perdida'); }, 30000);
  const finalizar = async (op, msg) => { clearTimeout(tempo); pararToque(); div.remove(); S.emChamada = null; S.recentes.unshift({ nome: d.quem, tipo: op === 'recusar' ? 'perdida' : 'recebida', hora: hora() }); if (msg) banner({ ic: '📵', cor: '#ef4444', titulo: msg, texto: d.quem }); if (S.eu.resp[ev.id] === undefined && op !== null) await responder(ev.id, op); setTimeout(() => { proximaChamada(); proximaFila(); }, 400); };
  div.querySelector('[data-a=recusar]').onclick = () => finalizar('recusar', 'Ligação recusada');
  div.querySelector('[data-a=atender]').onclick = () => {
    clearTimeout(tempo); pararToque(); div.dataset.atendida = 1; som('clique');
    const audio = new Audio(`/audio/lig/${d.lig}.mp3`); audio.volume = cfg.silencioso ? 0 : Math.max(.3, cfg.volume);
    const t0 = Date.now();
    div.innerHTML = `<div class="av">${esc(ini)}</div><div class="nome">${esc(d.quem)}</div><div class="num" id="tempo-ch">00:00</div>
     <div class="botoes-meio"><button data-b="mudo">🔇<br>mudo</button><button data-b="leg">💬<br>legenda</button><button data-b="viva">🔊<br>viva-voz</button></div>
     <div class="legenda vidro" id="leg" style="display:none">${esc(d.texto)}</div>
     <div class="acoes"><button class="redondo verm" data-a="desligar">✆</button></div>`;
    const tt = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); const el = div.querySelector('#tempo-ch'); if (el) el.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }, 500);
    div.querySelector('[data-b=leg]').onclick = () => { const l = div.querySelector('#leg'); l.style.display = l.style.display === 'none' ? 'block' : 'none'; };
    div.querySelector('[data-b=mudo]').onclick = (e) => { audio.muted = !audio.muted; e.currentTarget.style.background = audio.muted ? '#fff4' : ''; };
    div.querySelector('[data-b=viva]').onclick = (e) => { audio.volume = 1; e.currentTarget.style.background = '#fff4'; };
    const fim = async () => {
      clearInterval(tt); audio.pause(); som('desliga'); div.remove(); S.emChamada = null; S.recentes.unshift({ nome: d.quem, tipo: 'recebida', hora: hora() });
      if (d.op && S.eu.resp[ev.id] === undefined) { S.fila.unshift(() => sheetEscolha({ id: ev.id, dados: { titulo: d.quem, pergunta: d.pergunta, op: d.op } })); proximaFila(); }
      else if (S.eu.resp[ev.id] === undefined) await responder(ev.id, 'atendeu');
      setTimeout(proximaChamada, 600);
    };
    audio.onended = () => setTimeout(fim, 700);
    audio.play().catch(() => { div.querySelector('#leg').style.display = 'block'; setTimeout(fim, 9000); });
    div.querySelector('[data-a=desligar]').onclick = fim;
    window.__chamadaAtual = audio;
  };
}

// ---------------- overlays de jogo ----------------
let timerOv = null;
function overlay(html) { const o = $('#overlay'); o.innerHTML = html; o.classList.add('on'); }
function fecharOverlay() { const o = $('#overlay'); o.classList.remove('on'); o.innerHTML = ''; clearInterval(timerOv); }
function cronometro(inicio, seg, sel) {
  clearInterval(timerOv); let ultimo = -1;
  const tick = () => { const resta = Math.max(0, Math.ceil((inicio + seg * 1000 - agora()) / 1000)); const el = $(sel); if (!el) return clearInterval(timerOv);
    el.textContent = `${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, '0')}`; el.classList.toggle('fim', resta <= 10);
    if (resta !== ultimo) { if (resta <= 10 && resta > 0) som('tictac'); if (resta === 0 && ultimo > 0) { som('alarme'); vibrar([300, 100, 300]); } ultimo = resta; } };
  tick(); timerOv = setInterval(tick, 250);
}
function verificarOverlays() {
  const e = S.estado, eu = S.eu; if (!e || !eu || S.tela !== 'home') return;
  const o = $('#overlay');
  if (eu.preso > 0) { if (o.dataset.tipo !== 'preso') { o.dataset.tipo = 'preso'; overlay(`<div class="ov-preso"><div style="font-size:70px">🔒</div><h2 style="font-family:Anton;font-size:34px;margin:8px 0">PRESÍDIO ILHA GRANDE</h2><p>Você está preso(a) por <b id="rod-p">${eu.preso}</b> rodada(s).</p><p class="peq">Na próxima rodada você conta o tempo. Ou pague a fiança de R$ 500 no app do Banco.</p><button class="btn bloco" id="fianca">Pagar fiança (R$ 500)</button><button class="btn sec bloco" id="minim">Ver o celular</button></div>`);
      $('#fianca').onclick = async () => { await acaoJogador({ tipo: 'fianca' }).catch(() => {}); }; $('#minim').onclick = () => { fecharOverlay(); o.dataset.tipo = 'preso-min'; }; }
    else { const r = $('#rod-p'); if (r) r.textContent = eu.preso; } return; }
  if (o.dataset.tipo === 'preso' || o.dataset.tipo === 'preso-min') { delete o.dataset.tipo; fecharOverlay(); }
  if (e.apresentacao && e.apresentacao.pid === S.pid) {
    if (o.dataset.tipo !== 'apres') { o.dataset.tipo = 'apres'; const arq = ARQUETIPOS.find(a => a.id === eu.arquetipo);
      overlay(`<div class="ov-dinamica"><div class="peq">É A SUA VEZ</div><h2 style="font-family:Anton;font-size:30px;margin:4px 0">APRESENTE-SE PARA A TURMA</h2><div class="cronometro" id="cron">1:00</div>
       <div class="cartao vidro"><b>${esc(eu.nome)}</b> · ${esc(arq.titulo)}<p style="margin:6px 0 0;font-size:14px">${esc(arq.hist)}</p><p class="peq" style="margin-top:6px">Sonho: ${esc(arq.sonho)}</p></div>
       <div class="cartao vidro"><b>Roteiro</b><ol style="margin:6px 0 0;padding-left:20px;font-size:14px;line-height:1.5">${(window.__roteiro || ['Seu nome e de onde vem', 'Sua história em 1 frase', 'Uma qualidade e algo a melhorar', 'O que espera da entrevista']).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
       <p class="peq" style="text-align:center">Fale de pé, em voz alta. O mestre vai ajustar seus atributos pela sua apresentação.</p></div>`);
      cronometro(e.apresentacao.inicio, e.apresentacao.seg, '#cron'); }
    return; }
  if (o.dataset.tipo === 'apres') { delete o.dataset.tipo; fecharOverlay(); }
  if (e.dinamica && e.dinamica.alvos.includes(S.pid)) {
    if (o.dataset.tipo !== 'din-' + e.dinamica.id + e.dinamica.inicio) { o.dataset.tipo = 'din-' + e.dinamica.id + e.dinamica.inicio; const d = S.dinamicaInfo || {};
      overlay(`<div class="ov-dinamica"><div class="peq">DINÂMICA REAL · ${esc((d.formato || '').toUpperCase())}</div><h2 style="font-family:Anton;font-size:30px;margin:4px 0">${esc(d.nome || 'Dinâmica')}</h2><div class="cronometro" id="cron">0:00</div>
       <div class="cartao vidro" style="font-size:16px;line-height:1.45">${esc(d.instr || '')}</div><div class="cartao vidro peq" style="opacity:1">💡 ${esc(d.dica || '')}</div><p class="peq" style="text-align:center;margin-top:auto">Faça de verdade, aí na sala! O mestre vai dar sua nota.</p></div>`);
      cronometro(e.dinamica.inicio, e.dinamica.seg, '#cron'); }
    return; }
  if (o.dataset.tipo && o.dataset.tipo.startsWith('din-')) { delete o.dataset.tipo; fecharOverlay(); }
}

// ---------------- processamento de eventos ----------------
const PAPEL_CHAT = { mae: 'mae', pai: 'pai', grupo_familia: 'familia', familia: 'familia', avo: 'familia', amigo: 'amigo', amiga: 'amigo', crush: 'crush', grupo_turma: 'turma', turma: 'turma', professor: 'turma' };
const NOMES_PAPEL = { chefe: 'Rodrigo (Chefe)', colega: 'Fernanda (trampo)', colega_entrevista: 'Camila (entrevista)', cliente: 'Cliente 🛍️', vizinho: 'Vizinho do 5', rh: 'Mariana · RH Horizonte', golpista: '+55 11 9' + (4000 + Math.floor(Math.random() * 5000)) + '-' + (1000 + Math.floor(Math.random() * 8999)) };
function chatPara(d) {
  let id = PAPEL_CHAT[d.de];
  if (id && !S.chats[id]) id = null;
  if (!id) { if (d.de === 'irmao') { id = 'irmao'; S.chats[id] ??= { id, nome: S.eu.identidade.irmao + ' (irmão/irmã)', msgs: [] }; }
    else if (d.de === 'desconhecido' || d.nome) { id = 'x-' + (d.nome || 'desconhecido'); S.chats[id] ??= { id, nome: d.nome || 'Desconhecido', msgs: [], desconhecido: true }; }
    else { id = 'p-' + d.de; S.chats[id] ??= { id, nome: NOMES_PAPEL[d.de] || d.de, msgs: [], desconhecido: d.de === 'golpista' }; } }
  return S.chats[id];
}
function autorGrupo(chat, d) { if (!chat.grupo) return null; if (d.de === 'avo') return 'Vó Lurdinha'; if (d.de === 'professor') return 'Prof. Renan'; if (d.de === 'mae') return S.eu.identidade.mae.split(' ')[0]; if (d.de === 'pai') return 'Pai'; return chat.membros ? chat.membros[Math.floor(Math.random() * chat.membros.length)] : null; }
function processar(ev, novo) {
  const d = ev.dados; const id = +ev.id;
  switch (d.tipo) {
    case 'zap': { const chat = chatPara(d); const m = { de: chat.grupo ? autorGrupo(chat, d) : 'ele', txt: d.txt, audio: d.audio, sticker: d.sticker, hora: novo ? hora() : 'antes', ev: id, op: d.op, chegaEm: novo ? Date.now() + 1600 + Math.min(2500, (d.txt || '').length * 25) : 0 };
      chat.msgs.push(m); chat.naoLidas = (chat.naoLidas || 0) + 1; chat.ult = Date.now(); if (!S.ordemChats.includes(chat.id)) S.ordemChats.unshift(chat.id); else { S.ordemChats = [chat.id, ...S.ordemChats.filter(x => x !== chat.id)]; }
      if (novo) { setTimeout(() => { som('zap'); banner({ ic: '💬', cor: '#25d366', titulo: chat.nome, texto: d.audio ? '🎤 Mensagem de voz' : d.sticker ? 'Figurinha' : d.txt, app: 'zap', onClick: () => { S.app = 'zap'; S.sub = chat.id; render(); } }); if (S.app === 'zap') renderApp(); }, 1600); if (S.app === 'zap') renderApp(); }
      break; }
    case 'email': S.emails.unshift({ ...d, ev: id, lido: false, hora: novo ? hora() : 'antes', pasta: d.spam ? 'spam' : 'entrada' });
      if (novo && !d.spam) { som('email'); banner({ ic: '✉️', cor: '#2563eb', titulo: d.de.split('<')[0], texto: d.titulo, onClick: () => { S.app = 'email'; S.sub = 'm' + id; render(); } }); }
      else if (novo) vibrar([30]); break;
    case 'sms': S.sms.unshift({ ...d, ev: id, hora: novo ? hora() : 'antes' }); if (novo) { som('sms'); banner({ ic: '✉', cor: '#22c55e', titulo: d.de, texto: d.texto || d.txt, app: 'sms' }); } break;
    case 'push': case 'cobranca': case 'escolha': {
      S.notifs.unshift({ ...d, ev: id, hora: novo ? hora() : 'antes' });
      if (novo) { const ic = d.tipo === 'cobranca' ? '🧾' : d.tipo === 'escolha' ? '❓' : '🔔'; if (!d.silencioso) som(d.som || (d.tipo === 'cobranca' ? 'cobranca' : 'push')); else vibrar([20]);
        banner({ ic, cor: d.tipo === 'cobranca' ? '#f97316' : '#6366f1', titulo: d.titulo || d.app || 'Notificação', texto: (d.texto || d.pergunta || '') + (d.dif && difTexto(d.dif) ? ' · ' + difTexto(d.dif) : ''), onClick: () => d.op && sheetEscolha({ id, dados: d }) }); }
      if (d.op && S.eu.resp[id] === undefined) enfileirar(() => sheetEscolha({ id, dados: d }));
      break; }
    case 'ligacao': if (novo) receberLigacao(ev); else if (S.eu.resp[id] === undefined && Date.now() - 0 > 0) { /* ligação antiga não atendida: vira perdida */ S.recentes.unshift({ nome: d.quem, tipo: 'perdida', hora: 'antes' }); } break;
    case 'pix': S.notifs.unshift({ ...d, ev: id }); if (novo) { som('pix'); banner({ ic: '💸', cor: '#16a34a', titulo: 'Pix recebido!', texto: `${brl(d.valor)} de ${d.de}${d.desc ? ' — ' + d.desc : ''}`, app: 'banco' }); toastEfeito(`💸 +${brl(d.valor)}\nPix de ${d.de}`, 'rgba(22,163,74,.85)'); } break;
    case 'efeito': if (novo && !d.silencioso) { som('efeito'); toastEfeito(`${d.motivo}\n${difTexto(d.dif)}`); } break;
    case 'avaliacao': if (novo) { som(d.nota >= 4 ? 'conquista' : 'efeito'); toastEfeito(`Nota ${d.nota} ${'⭐'.repeat(d.nota)}\n${difTexto(d.dif)}`, d.nota >= 4 ? 'rgba(22,163,74,.85)' : 'rgba(30,30,40,.8)'); if (d.nota >= 4) confete(); } break;
    case 'dinamica': S.dinamicaInfo = d; if (novo) { som('alarme'); vibrar([200, 100, 200]); } break;
    case 'apresentacao': window.__roteiro = d.roteiro; if (novo) { som('alarme'); } break;
    case 'boot': if (novo && S.tela === 'lobby') iniciarBoot(); break;
    case 'rodada': if (novo) { som('push'); vibrar([60]); banner({ ic: d.n, cor: '#111827', titulo: `Rodada ${d.n}`, texto: 'Toque no dado para viver mais 3 meses.' }); } break;
    case 'suaVez': if (novo) { som('alarme'); banner({ ic: '🎲', cor: '#ff2e88', titulo: 'Sua vez!', texto: 'Role o dado agora.' }); } break;
    case 'preso': if (novo) { som('preso'); } break;
    case 'solto': if (novo) { som('conquista'); toastEfeito('🔓 Você está livre!'); } break;
    case 'trinca': if (novo) { som('trinca'); vibrar([30, 20, 400]); } break;
    case 'linhas': if (novo) { som('erro'); } break;
    case 'consertar': if (novo) { som('conquista'); toastEfeito('📱 Tela nova!'); } break;
    case 'cenario': S.cenarioTxt = d; if (novo) { som('push'); banner({ ic: '📰', cor: '#dc2626', titulo: 'Vice Notícias: ' + d.nome, texto: d.texto, ms: 7000 }); } break;
    case 'jogos': if (novo) banner({ ic: '🎮', cor: '#7c3aed', titulo: d.bloqueado ? 'Jogos bloqueados' : 'Jogos liberados', texto: d.bloqueado ? 'Atenção na dinâmica!' : 'Pode jogar!' }); break;
    case 'fimDinamica': break;
    case 'toast': if (novo) banner({ ic: '📢', cor: '#0ea5e9', titulo: 'Vice Varginha', texto: d.txt }); break;
    case 'ctps': if (novo) { som('conquista'); banner({ ic: '📘', cor: '#0e7490', titulo: 'CTPS Digital', texto: d.txt, app: 'ctps' }); } break;
    case 'chegou': if (novo) { som('conquista'); confete(); toastEfeito(`🏝️ Você chegou à Ilha da Liberdade em ${d.ordem}º!\nBônus ${brl(d.bonus)}`, 'rgba(202,138,4,.9)'); } break;
    case 'fim': if (novo) { som('conquista'); banner({ ic: 'FIM', cor: '#111827', titulo: 'Sala encerrada', texto: 'Veja seu resultado em Minha Vida.', app: 'vida', ms: 8000 }); } S.fim = true; break;
    case 'fase': break;
    case 'carta2': if (novo) { som('push'); vibrar([40]); } break;
    case 'conceito': if (novo) enfileirar(() => sheetConceito(d.id)); break;
    case 'modo': if (novo) { som('push'); banner({ ic: '●', cor: '#111827', titulo: { aula: 'Modo aula', livre: 'Sala liberada', pausada: 'Jogo pausado' }[d.modo] || 'Jogo', texto: { aula: 'Rodadas juntas com a turma. Jogue quando a rodada abrir.', livre: 'Jogue no seu ritmo. Seu progresso fica salvo.', pausada: 'O professor pausou o jogo.' }[d.modo] || '', ms: 6000 }); } break;
    case 'econ': if (novo) { som('push'); banner({ ic: 'VN', cor: '#b91c1c', titulo: 'Vice Notícias: ' + d.tit, texto: d.txt, ms: 8000 }); } break;
    case 'fimJogo': if (novo) { som('conquista'); confete(); } break;
  }
}

// ---------------- sincronização ----------------
let primeira = true;
async function aoReceber(d) {
  S.offset = d.agora - Date.now();
  if (d.estado) S.estado = d.estado;
  if (d.eu) { const antes = S.eu; S.eu = d.eu; if (!antes || JSON.stringify(antes.defeitos) !== JSON.stringify(d.eu.defeitos) || antes.aparelho !== d.eu.aparelho) aplicarAparelho(); }
  if (S.eu && !S.cont && S.eu.status === 'ok') { S.cont = conteudoCelular(S.eu); for (const ch of S.cont.chats) { S.chats[ch.id] = ch; } S.ordemChats = S.cont.chats.map(c => c.id); S.emails = [...S.cont.emails]; S.sms = [...S.cont.sms]; S.recentes = [...S.cont.recentes]; }
  for (const p of d.posts || []) { p.id = +p.id; S.posts.set(p.id, p); }
  if (d.ev && d.ev.length && S.cont) { for (const ev of d.ev) { const novo = +ev.id > S.visto && !primeira; processar(ev, novo); } S.visto = Math.max(S.visto, ...d.ev.map(e => +e.id)); localStorage.setItem('vv-visto:' + S.c + S.pid, S.visto); }
  else if (d.ev && d.ev.length && !S.cont) { S.pendentes = (S.pendentes || []).concat(d.ev); }
  if (S.cont && S.pendentes) { const evs = S.pendentes; S.pendentes = null; for (const ev of evs) processar(ev, +ev.id > S.visto && !primeira); S.visto = Math.max(S.visto, ...evs.map(e => +e.id)); }
  primeira = false;
  if (S.estado && S.estado.jogosBloqueados && S.app === 'jogos' && S.sub) { S.sub = null; renderApp(); }
  fluxo();
  if (S.tela === 'home') { if (S.app) renderApp(true); else renderHome(true); verificarOverlays(); proximaFila(); verificarPendente(); }
}
function fluxo() {
  const eu = S.eu, e = S.estado; if (!eu || !e) return;
  if (eu.status !== 'ok') { if (S.tela === 'entrada' || S.tela === 'aguarde') { if (localStorage.getItem('vv-fmt:' + S.c + S.pid)) irGov(); else formatar(); } return; }
  if (!e.iniciado) { if (S.tela !== 'lobby' && !S.tela.startsWith('gov')) irLobby(); return; }
  if (S.tela === 'lobby' || S.tela === 'entrada' || S.tela === 'aguarde') { if (sessionStorage.getItem('vv-boot:' + S.c)) { S.tela = 'bloqueio'; render(); } else iniciarBoot(); }
}

// ---------------- telas ----------------
function render() {
  const wall = $('.wall'); wall.classList.toggle('desfocado', !!S.app || ['gov', 'lobby'].includes(S.tela));
  $('.statusbar').style.display = ['formatando', 'boot', 'entrada', 'aguarde'].includes(S.tela) ? 'none' : 'flex';
  $('.statusbar').style.color = S.tela.startsWith('gov') ? '#fff' : '#fff';
  if (S.tela === 'home') { if (S.app) renderApp(); else renderHome(); }
  else if (S.tela === 'bloqueio') renderBloqueio();
  else if (S.tela === 'lobby') renderLobby();
}
function statusbar() { const ap = aparelho(); const baixa = S.eu && S.eu.defeitos.includes('bateria');
  $('.statusbar').innerHTML = `<span class="h">${hora()}</span><span class="dir">${ap.so === 'ios' ? '' : '<span style="font-size:11px">4G</span>'}<svg width="18" height="12" viewBox="0 0 18 12" fill="#fff"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><span class="bat ${baixa ? 'baixa' : ''}"><i style="width:${baixa ? 12 : 78}%"></i></span>${baixa ? '<span style="font-size:11px">9%</span>' : ''}</span>`; }

function telaEntrada_v1(msgErro = '') {
  S.tela = 'entrada'; $('.wall').style.background = '';
  conteudo.innerHTML = `<div class="tela-cheia entrada"><h1>Vice</h1><h2>VARGINHA · O JOGO DA VIDA</h2>
   <p style="opacity:.8;margin:0 0 14px">Digite o código da sala que o mestre mostrou no telão.</p>
   <input id="cod" maxlength="5" placeholder="CÓDIGO" value="${esc(params.get('c') || '')}" autocomplete="off">
   <button class="btn bloco" id="entrar" style="margin-top:16px">Entrar na sala</button>
   <p class="peq" style="margin-top:18px">🔊 Aumente o volume. O celular vai vibrar e tocar.</p>
   <p style="color:#f87171">${esc(msgErro)}</p></div>`;
  $('#entrar').onclick = async () => {
    const c = $('#cod').value.trim().toUpperCase(); if (c.length < 4) return;
    desbloquear(); som('clique'); try { if (ehMobile) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
    $('#entrar').disabled = true; $('#entrar').textContent = 'Conectando...';
    try { const r = await acao({ tipo: 'entrar', c }); S.c = c; S.pid = r.pid; S.t = r.token; localStorage.setItem(chaveSessao(c), JSON.stringify({ pid: r.pid, t: r.token })); history.replaceState(null, '', '?c=' + c); S.tela = 'aguarde'; conectar(); }
    catch (e) { telaEntrada(e.message); }
  };
}
// formatação ~30 s
function formatar_v1() {
  S.tela = 'formatando';
  const linhas = ['Iniciando modo de recuperação...', 'Verificando partições do sistema', 'Apagando /data/user/0 ...', 'Apagando fotos antigas (2.341 arquivos)', 'Removendo contas vinculadas', 'Limpando cache do sistema', 'Formatando /data (ext4)', 'Restaurando configurações de fábrica', 'Instalando VICE OS 26.1', 'Otimizando aplicativos (1/42)', 'Otimizando aplicativos (17/42)', 'Otimizando aplicativos (42/42)', 'Configurando chip da operadora Tchau Telecom', 'Gerando identidade digital...', 'Conectando ao gov.vc', 'Reiniciando...'];
  conteudo.innerHTML = `<div class="tela-cheia formatando"><svg class="robo" viewBox="0 0 100 100"><rect x="22" y="38" width="56" height="44" rx="8" fill="#22c55e"/><circle cx="50" cy="38" r="28" fill="#22c55e"/><rect x="20" y="36" width="60" height="6" fill="#000"/><circle cx="38" cy="26" r="4" fill="#000"/><circle cx="62" cy="26" r="4" fill="#000"/><path d="M30 6l8 12M70 6l-8 12" stroke="#22c55e" stroke-width="4"/><path d="M50 50l-10 18h20z" fill="#fde047"/><text x="50" y="66" font-size="12" text-anchor="middle" font-weight="900">!</text></svg>
   <div style="text-align:center;color:#fff;font-size:15px;font-weight:700">FORMATANDO O CELULAR</div><div style="text-align:center">Não desligue o aparelho</div>
   <div class="barra"><i id="bf"></i></div><div style="text-align:right" id="pf">0%</div><div class="logs" id="logs"></div></div>`;
  const total = 30000, t0 = Date.now(); let k = 0;
  const it = setInterval(() => {
    const p = Math.min(1, (Date.now() - t0) / total); $('#bf').style.width = p * 100 + '%'; $('#pf').textContent = Math.floor(p * 100) + '%';
    const alvo = Math.floor(p * linhas.length);
    while (k < alvo && k < linhas.length) { const l = document.createElement('div'); l.innerHTML = `<b>[${(k * 1.87).toFixed(2)}]</b> ${linhas[k]}`; $('#logs').appendChild(l); som('formatar'); k++; }
    if (Math.random() < .3) { const l = document.createElement('div'); l.textContent = `  wipe block 0x${Math.floor(Math.random() * 1e8).toString(16)} ... ok`; l.style.opacity = .5; $('#logs').appendChild(l); }
    while ($('#logs').children.length > 18) $('#logs').firstChild.remove();
    if (p >= 1) { clearInterval(it); localStorage.setItem('vv-fmt:' + S.c + S.pid, '1'); vibrar([200]); conteudo.innerHTML = '<div class="tela-cheia" style="background:#000"></div>'; setTimeout(irGov, 1200); }
  }, 180);
}
// gov.vc
const gov = { passo: 0, nome: '', foto: null };
function irGov() { S.tela = 'gov'; gov.passo = 0; renderGov(); }
function renderGov() {
  const eu = S.eu, id = eu.identidade; const P = (n) => `<div class="passos">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= n ? 'ok' : ''}"></i>`).join('')}</div>`;
  const topo = `<div class="topo"><div class="logo">gov<span>.vc</span></div><div style="font-size:13px;opacity:.9">Conta Cidadã · Vice Brasil</div></div>`;
  let corpo = '';
  if (gov.passo === 0) corpo = `${P(0)}<h2 style="margin:4px 0">Crie sua conta gov.vc</h2><p>Com a conta gov.vc você acessa a <b>Carteira de Identidade Digital</b>, a <b>CTPS Digital</b> e todos os serviços de Vice Varginha.</p><div class="campo"><small>Seu aparelho</small><b>${esc(aparelho().modelo)}</b></div><button class="btn bloco" data-g="1">Criar conta</button>`;
  if (gov.passo === 1) corpo = `${P(1)}<h3>Qual é o seu nome completo?</h3><p class="peq" style="color:#333">Pode ser o seu nome ou o nome do seu personagem.</p><input id="nome" maxlength="28" placeholder="Nome completo" value="${esc(gov.nome)}"><button class="btn bloco" data-g="2">Continuar</button>`;
  if (gov.passo === 2) corpo = `${P(2)}<h3>Confira os seus dados</h3><p class="peq" style="color:#333">Encontramos seu cadastro na base do Vice Brasil:</p>
    ${[['CPF', id.cpf], ['Data de nascimento', id.nascimento], ['Filiação (mãe)', id.mae], ['Filiação (pai)', id.pai], ['Tipo sanguíneo', id.sangue], ['Naturalidade', id.naturalidade], ['Bairro', id.bairro]].map(([k, v], i) => `<div class="campo"><small>${k}</small><b class="sorteando" data-v="${esc(v)}" style="animation-delay:${i * .1}s">${'█'.repeat(8)}</b></div>`).join('')}
    <button class="btn bloco" data-g="3" disabled id="ok2">Os dados estão corretos</button>`;
  if (gov.passo === 3) corpo = `${P(3)}<h3>Prova de vida</h3><p style="font-size:14px">Tire uma selfie do seu personagem (pode fazer careta 😜) ou escolha uma imagem.</p>
    <div class="oval ${gov.foto ? '' : ''}" id="oval">${gov.foto ? `<img src="${gov.foto}">` : '<span style="font-size:64px">🙂</span>'}</div>
    <label class="btn bloco" style="display:block;text-align:center">📷 Tirar selfie<input type="file" accept="image/*" capture="user" id="arq" style="display:none"></label>
    <label class="btn sec bloco" style="display:block;text-align:center">🖼️ Escolher da galeria<input type="file" accept="image/*" id="arq2" style="display:none"></label>
    ${gov.foto ? '<button class="btn bloco" data-g="4" style="background:#168821">Validar biometria</button>' : '<button class="btn sec bloco" data-g="4" id="semfoto">Pular (usar avatar)</button>'}`;
  if (gov.passo === 4) corpo = `${P(4)}<h3>Validando biometria facial...</h3><div class="oval scan">${gov.foto ? `<img src="${gov.foto}">` : '<span style="font-size:64px">🙂</span>'}</div><p id="val" style="text-align:center">Comparando com a base do Vice Brasil</p>`;
  conteudo.innerHTML = `<div class="tela-cheia gov">${topo}<div class="corpo">${corpo}</div></div>`;
  conteudo.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { som('clique'); const n = +b.dataset.g; if (n === 2) { gov.nome = $('#nome').value.trim(); if (gov.nome.length < 2) return $('#nome').focus(); } gov.passo = n; renderGov(); });
  if (gov.passo === 2) { const els = [...conteudo.querySelectorAll('.sorteando')]; const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    els.forEach((el, i) => { const it = setInterval(() => el.textContent = Array.from({ length: 10 }, () => chars[Math.floor(Math.random() * chars.length)]).join(''), 70); setTimeout(() => { clearInterval(it); el.classList.remove('sorteando'); el.textContent = el.dataset.v; som('clique'); if (i === els.length - 1) $('#ok2').disabled = false; }, 700 + i * 450); }); }
  if (gov.passo === 3) for (const sel of ['#arq', '#arq2']) $(sel).onchange = async (e) => { const f = e.target.files[0]; if (!f) return; gov.foto = await reduzirImagem(f, 256, .82); renderGov(); };
  if (gov.passo === 4) setTimeout(async () => {
    try { if (gov.foto) await fetch('/api/foto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c: S.c, t: S.t, dados: gov.foto }) });
      await acao({ c: S.c, t: S.t, tipo: 'perfil', nome: gov.nome, foto: !!gov.foto }); localStorage.setItem('vv-foto:' + S.c + S.pid, gov.foto || '');
      $('#val').innerHTML = '<b style="color:#168821">✅ Identidade confirmada! Conta nível Prata criada.</b>'; som('conquista'); vibrar([50, 50, 150]);
      setTimeout(() => { S.sinc && S.sinc.agora(); irLobby(); }, 1800);
    } catch (e) { $('#val').textContent = 'Erro: ' + e.message; }
  }, 2600);
}
function carteirinha() {
  const eu = S.eu, id = eu.identidade; const foto = localStorage.getItem('vv-foto:' + S.c + S.pid) || UI.avatar(S.pid);
  let q = ''; let h = 7; for (let i = 0; i < 49; i++) { h = (h * 31 + (id.cpf.charCodeAt(i % id.cpf.length) || 1)) % 997; q += `<rect x="${i % 7}" y="${Math.floor(i / 7)}" width="1" height="1" fill="${h % 2 ? '#0b1f4d' : 'transparent'}"/>`; }
  return `<div class="cnh"><div class="cab"><span>VICE BRASIL · gov.vc</span><span>CARTEIRA DE IDENTIDADE DIGITAL</span></div>
   <div class="lin"><div>${foto ? `<img class="foto" src="${foto}">` : `<div class="foto" style="display:grid;place-items:center;font-size:40px">🙂</div>`}<svg class="qr" viewBox="0 0 7 7" style="margin-top:8px;width:70px;height:70px">${q}</svg></div>
   <div><small>Nome</small><b style="font-size:16px">${esc(eu.nome).toUpperCase()}</b><small>CPF</small><b>${id.cpf}</b><small>RG</small><b>${id.rg}</b><small>Nascimento</small><b>${id.nascimento}</b><small>Tipo sanguíneo</small><b>${id.sangue}</b></div></div>
   <small style="margin-top:6px">Filiação</small><b>${esc(id.mae)}<br>${esc(id.pai)}</b><small>Naturalidade</small><b>${esc(id.naturalidade)}</b><small>Doador de órgãos</small><b>${id.doador}</b></div>`;
}
function irLobby() { S.tela = 'lobby'; renderLobby(); }
function renderLobby() {
  if (!S.eu) return; statusbar();
  conteudo.innerHTML = `<div class="pad"><div class="peq" style="margin-top:4px">gov.vc · Carteira Digital</div><h2 style="margin:4px 0 12px">Olá, ${esc(S.eu.nome.split(' ')[0])}!</h2>${carteirinha()}
   <div class="cartao vidro" style="margin-top:16px;text-align:center"><div style="font-size:32px">⏳</div><b>Aguardando o professor iniciar o jogo</b>${S.eu.codigoVolta ? `<p class="codigo2">Código de volta: <b>${S.eu.codigoVolta}</b> (anote)</p>` : ''}<p class="peq">Sala ${S.c} · ${Object.values(S.estado.pub).filter(p => p.st === 'ok').length} jogador(es) prontos</p></div></div>`;
}
function iniciarBoot() {
  S.tela = 'boot'; const ap = aparelho(); sessionStorage.setItem('vv-boot:' + S.c, '1');
  const logo = ap.so === 'ios' ? '<svg viewBox="0 0 100 100" width="90"><path d="M50 28c6-10 20-12 26-4-10 4-12 14-6 20 4 5 10 6 10 6-4 14-14 28-22 28-6 0-8-4-14-4s-8 4-14 4C20 78 8 56 12 40c4-14 16-18 24-14 6 2 10 2 14 2z" fill="#fff"/><path d="M52 24c0-10 8-16 14-16 0 8-6 16-14 16z" fill="#fff"/></svg>'
    : ap.so === 'gamer' ? '<div style="font-family:Anton;font-size:46px;color:#22c55e;text-shadow:0 0 20px #22c55e">RAPTOR</div>' : `<div style="font-family:Inter;font-weight:900;font-size:34px;letter-spacing:2px">${esc(ap.modelo.split(' ')[0].toUpperCase())}</div>`;
  conteudo.innerHTML = `<div class="tela-cheia" style="background:#000;align-items:center;justify-content:center;flex-direction:column;gap:20px" id="boot"><div style="opacity:0;transition:opacity 1s" id="lg">${logo}</div><div class="peq" id="lg2" style="opacity:0;transition:opacity 1s">${esc(ap.modelo)}</div></div>`;
  $('.statusbar').style.display = 'none'; vibrar([300]);
  setTimeout(() => { $('#lg').style.opacity = 1; som('boot'); }, 700);
  setTimeout(() => { const l2 = $('#lg2'); if (l2) l2.style.opacity = .6; }, 1600);
  setTimeout(() => { S.tela = 'bloqueio'; render(); }, 4200);
}
function renderBloqueio() {
  statusbar(); $('.statusbar').style.display = 'flex';
  const d = new Date(); const data = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  const ns = S.notifs.slice(0, 2).map(n => `<div class="banner vidro" style="animation:none;margin-bottom:8px"><div class="ic" style="background:#6366f1">🔔</div><div><b>${esc(n.titulo || n.app || 'Notificação')}</b><span>${esc(n.texto || '')}</span></div></div>`).join('');
  const zapN = Object.values(S.chats).reduce((a, c) => a + (c.naoLidas || 0), 0);
  conteudo.innerHTML = `<div class="tela-cheia bloqueio" id="blq"><div class="data">${data}</div><div class="hora">${hora()}</div>
    <div class="notifs">${zapN ? `<div class="banner vidro" style="animation:none;margin-bottom:8px"><div class="ic" style="background:#25d366">💬</div><div><b>Zapzap</b><span>${zapN} mensagens não lidas</span></div></div>` : ''}${ns}</div>
    <div class="dica">${aparelho().so === 'ios' ? 'Deslize para cima para abrir' : 'Toque para desbloquear'}</div></div>`;
  let y0 = null; const blq = $('#blq');
  const abrir = () => { som('clique'); S.tela = 'home'; S.app = null; render(); verificarOverlays(); proximaFila(); proximaChamada(); };
  blq.onclick = abrir; blq.ontouchstart = (e) => y0 = e.touches[0].clientY; blq.ontouchend = (e) => { if (y0 !== null && y0 - e.changedTouches[0].clientY > 40) abrir(); };
}
let ultimoHome = '';
function renderHome_v1(soAtualizar = false) {
  statusbar(); const eu = S.eu, e = S.estado; if (!eu || !e) return;
  const casa = CASA[eu.pos] || { nome: '?', rot: eu.pos };
  const podeRolar = e.rodadaAberta && !e.rolaram.includes(S.pid) && (e.modo !== 'vez' || e.vez === S.pid) && !eu.preso && !eu.pendente && !eu.chegou && e.fase !== 'final';
  const apps = appsDoJogador();
  const html = `<div class="home">
   <div class="widgets">
    <div class="widget vidro largo"><h4>Vice Varginha · Rodada ${e.rodada || '-'}</h4><div class="dado-widget"><button class="dado ${podeRolar ? 'pulsa' : ''}" id="dado" ${podeRolar ? '' : 'style="opacity:.55"'}>${S.ultimoDado || '🎲'}</button>
      <div style="flex:1"><b style="font-size:15px">Casa ${esc(casa.rot)} · ${esc(casa.nome)}</b><div class="peq">${eu.chegou ? `Chegou em ${eu.ordemChegada}º 🏝️` : eu.preso ? `🔒 Preso(a): ${eu.preso} rodada(s)` : podeRolar ? 'Sua vez! Toque no dado.' : e.rodadaAberta ? (e.rolaram.includes(S.pid) ? 'Você já jogou nesta rodada.' : 'Aguarde a sua vez.') : 'Aguarde o mestre abrir a rodada.'}</div>
      ${e.cenario !== 'normal' && S.cenarioTxt ? `<div class="peq" style="color:#fde047">📰 ${esc(S.cenarioTxt.nome)}</div>` : ''}</div></div></div>
    <div class="widget vidro" data-app="banco"><h4>Saldo</h4><div style="font-size:22px;font-weight:800">${S.ocultarSaldo ? 'R$ •••' : brl(eu.dinheiro)}</div><div class="peq">${eu.emprego ? esc(eu.emprego.cargo) : eu.desemprego ? 'Seguro-desemprego' : 'Sem emprego'}</div>${eu.divida ? `<div class="peq" style="color:#fca5a5">Dívida ${brl(eu.divida)}</div>` : ''}</div>
    <div class="widget vidro" data-app="flash"><h4>Seguidores</h4><div style="font-size:22px;font-weight:800">${eu.seguidores.toLocaleString('pt-BR')}</div><div class="peq">${esc(eu.nome.split(' ')[0])} · ${esc(aparelho().modelo)}</div></div>
    <div class="widget vidro largo">${Object.entries(ATRIB).map(([k, [n, c]]) => `<div class="barra-attr"><span>${n}</span><i><b style="width:${eu.attr[k]}%;background:${c}"></b></i><span>${eu.attr[k]}</span></div>`).join('')}</div>
   </div>
   <div class="grade">${apps.filter(a => !['telefone', 'zap', 'banco', 'camera'].includes(a)).map(a => ICONE_APP(a)).join('')}</div></div>
   <div class="dock vidro">${['telefone', 'zap', 'banco', 'camera'].map(a => ICONE_APP(a, true)).join('')}</div>`;
  if (soAtualizar && html === ultimoHome) return; ultimoHome = html;
  conteudo.innerHTML = html;
  conteudo.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { som('clique'); abrirApp(b.dataset.app); });
  const dado = $('#dado'); if (dado) dado.onclick = async () => {
    if (!podeRolar) { som('erro'); banner({ ic: '🎲', cor: '#64748b', titulo: 'Ainda não', texto: e.rodadaAberta ? 'Você já jogou ou não é a sua vez.' : 'Aguarde o mestre abrir a rodada.' }); return; }
    dado.classList.add('rolando'); dado.classList.remove('pulsa'); som('dado'); let i = 0; const it = setInterval(() => dado.textContent = 1 + (i++ % 6), 80);
    try { const r = await acaoJogador({ tipo: 'dado' }); await new Promise(r => setTimeout(r, 900)); clearInterval(it); dado.classList.remove('rolando'); dado.textContent = r.valor; S.ultimoDado = r.valor; som('efeito');
      toastEfeito(r.preso ? `🎲 ${r.valor} — mas você está preso(a)!` : `🎲 Você tirou ${r.valor}!\n${r.casa ? 'Casa ' + (CASA[r.casa] ? CASA[r.casa].rot + ' · ' + CASA[r.casa].nome : r.casa) : ''}`, 'rgba(255,46,136,.85)'); }
    catch { clearInterval(it); dado.classList.remove('rolando'); dado.textContent = '🎲'; }
  };
}

// ---------------- início ----------------
function conectar() {
  localStorage.setItem('vv2-ultima', S.c);
  S.visto = +(localStorage.getItem('vv-visto:' + S.c + S.pid) || 0);
  S.sinc = sincronizar({ c: S.c, t: S.t, intervalo: 2000, aoReceber, aoErro: (e, n) => { if (e.status === 403 || e.status === 404) { localStorage.removeItem(chaveSessao(S.c)); telaEntrada('Sessão inválida ou sala encerrada. Entre de novo.'); } else if (n === 3) banner({ ic: '📡', cor: '#ef4444', titulo: 'Sem conexão', texto: 'Tentando reconectar...' }); } });
}
window.addEventListener('DOMContentLoaded', () => {
  aplicarAparelho();
  protegerNavegacao({ voltar: voltarUm, home: () => { if (S.tela === 'home') { if (S.sheetAberto && $('#sheet').dataset.obrigatorio) return; fecharSheet(); S.app = null; S.sub = null; render(); } } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/v2/sw.js', { scope: '/v2/' }).catch(() => {});
  const c = (params.get('c') || localStorage.getItem('vv2-ultima') || '').toUpperCase(); const sess = c && localStorage.getItem(chaveSessao(c));
  if (sess) { const s = JSON.parse(sess); S.c = c; S.pid = s.pid; S.t = s.t; S.tela = 'aguarde';
    conteudo.innerHTML = `<div class="tela-cheia entrada2"><div class="marca2">VICE<br>VARGINHA</div><p>Sala ${esc(c)} · seu progresso está salvo.</p><button class="btn bloco" id="continuar">Continuar de onde parei</button><button class="btn sec bloco" id="trocar">Entrar em outra sala</button></div>`;
    $('#continuar').onclick = async () => { desbloquear(); try { if (ehMobile && !matchMedia('(display-mode: standalone)').matches) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {} conteudo.innerHTML = ''; S.tela = 'aguarde'; conectar(); };
    $('#trocar').onclick = () => { localStorage.removeItem('vv2-ultima'); history.replaceState(history.state, '', location.pathname); telaEntrada(); };
  } else telaEntrada();
  $('.navbar').onclick = () => { if (S.tela === 'home') { if (S.sheetAberto) { if (!$('#sheet').dataset.obrigatorio) fecharSheet(); return; } if (S.app) { S.app = null; S.sub = null; render(); } } };
});
window.__S = S;

// ======================= V2 =======================
const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
function voltarUm() {
  if (S.tela !== 'home') return true;
  if ($('#anim-mapa')) return true;
  if (S.sheetAberto) { if (!$('#sheet').dataset.obrigatorio) fecharSheet(); return true; }
  if ($('#tut2')) { $('#tut2').remove(); return true; }
  if (S.app && S.sub) { S.sub = null; renderApp(); return true; }
  if (S.app) { S.app = null; S.sub = null; render(); return true; }
  return true;
}
UI.voltarUm = voltarUm;
function telaEntrada(msgErro = '') {
  S.tela = 'entrada';
  conteudo.innerHTML = `<div class="tela-cheia entrada2"><div class="marca2">VICE<br>VARGINHA</div><div class="sub2">O Jogo da Vida · finanças, vida e escolhas</div>
   <input id="cod" maxlength="5" placeholder="CÓDIGO DA SALA" value="${esc(params.get('c') || '')}" autocomplete="off" autocapitalize="characters">
   <button class="btn bloco" id="entrar">Entrar</button>
   <details class="voltar2"><summary>Já tenho personagem (trocou de celular?)</summary><input id="vnome" placeholder="Nome do personagem" maxlength="28"><input id="vcod" placeholder="Código de volta (4 números)" inputmode="numeric" maxlength="4"><button class="btn sec bloco" id="recuperar">Recuperar</button></details>
   <p class="peq">Som ligado. O celular vai tocar e vibrar.</p><p class="erro2">${esc(msgErro)}</p></div>`;
  const entrarCom = (c, r) => { if (r.v && r.v !== 2) { window.__vvSemConfirmar = true; const v = r.v; localStorage.setItem((v >= 2 ? 'vv' + v + ':' : 'vv:') + c, JSON.stringify({ pid: r.pid, t: r.token })); location.href = `/v${v}/c?c=` + c; return; } S.c = c; S.pid = r.pid; S.t = r.token; localStorage.setItem(chaveSessao(c), JSON.stringify({ pid: r.pid, t: r.token })); localStorage.setItem('vv2-ultima', c); history.replaceState(history.state, '', '?c=' + c); S.tela = 'aguarde'; conectar(); };
  $('#entrar').onclick = async () => {
    const c = $('#cod').value.trim().toUpperCase(); if (c.length < 4) return;
    desbloquear(); som('clique'); try { if (ehMobile && !matchMedia('(display-mode: standalone)').matches) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
    $('#entrar').disabled = true; $('#entrar').textContent = 'Conectando...';
    try { entrarCom(c, await acao({ tipo: 'entrar', c })); } catch (e) { telaEntrada(e.message); }
  };
  $('#recuperar').onclick = async () => { const c = $('#cod').value.trim().toUpperCase(); if (c.length < 4) return telaEntrada('Digite o código da sala também.'); desbloquear();
    try { const r = await acao({ tipo: 'voltar', c, nome: $('#vnome').value, codigo: $('#vcod').value }); localStorage.setItem('vv-fmt:' + c + r.pid, '1'); entrarCom(c, r); } catch (e) { telaEntrada(e.message); } };
}
// Abertura cinematográfica (substitui a formatação da v1)
function formatar() {
  S.tela = 'formatando'; const eu = S.eu; const cenas = [...(ABERTURA[eu.arquetipo] || []), ABERTURA_FINAL]; let k = 0;
  const arq = ARQUETIPOS.find(a => a.id === eu.arquetipo) || {};
  $('.statusbar').style.display = 'none';
  conteudo.innerHTML = `<div class="tela-cheia abertura2" id="ab"><div class="cena2" id="cena"></div><div class="rodape2"><span id="ab-n"></span><button id="pular">Pular</button></div></div>`;
  const fim = () => { clearTimeout(t); localStorage.setItem('vv-fmt:' + S.c + S.pid, '1'); vibrar([120]); irGov(); };
  let t = null;
  const mostrar = () => { if (k >= cenas.length) return fim(); const ult = k === cenas.length - 1;
    $('#cena').innerHTML = `${k === 0 ? `<div class="tag2">${esc((arq.titulo || '').toUpperCase())}</div>` : ''}<p class="${ult ? 'final2' : ''}">${esc(cenas[k])}</p>`; $('#cena').classList.remove('in'); void $('#cena').offsetWidth; $('#cena').classList.add('in');
    $('#ab-n').textContent = `${k + 1}/${cenas.length}`; som(ult ? 'boot' : 'clique'); if (!ult) vibrar([15]); k++; t = setTimeout(mostrar, ult ? 5200 : 3800); };
  $('#ab').onclick = (e) => { if (e.target.id === 'pular') return fim(); clearTimeout(t); mostrar(); };
  mostrar();
}
// Tutorial (uma vez; pode ser revisto em Minha Vida)
const PASSOS_TUT = [
  ['Cada jogada são 3 meses', 'Toque no dado. Salário entra, contas saem sozinhas, juros correm e você anda no mapa. Depois aparece o resumo do trimestre.'],
  ['As casas mudam a sua vida', 'Cada casa traz uma situação do bairro: vaga, compra, golpe, família, Enem, imposto. Você decide, e a decisão fica registrada.'],
  ['O mapa está no celular', 'Abra o app Mapa: pinça para zoom, arraste para mover. Você vê onde está e onde a turma está.'],
  ['Tudo mexe no seu dinheiro', 'Banco (cartão, empréstimo, investimento), Vice Empregos, Estudar (Enem, SiSU, ProUni, FIES), Lar Vice e as lojas. No app Aprenda ficam os conceitos.'],
  ['Gestos', 'Voltar do celular fecha o app aberto, sem sair do jogo. Arrastar da borda esquerda também volta. Deslizar a barra de baixo para cima leva ao início.'],
];
function tutorial(forcar = false) {
  const k0 = 'vv2-tut:' + S.c + S.pid; if (!forcar && localStorage.getItem(k0)) return; localStorage.setItem(k0, '1'); let k = 0;
  const d = document.createElement('div'); d.id = 'tut2'; d.className = 'tut2'; tela.appendChild(d);
  const pinta = () => { if (k >= PASSOS_TUT.length) { d.remove(); setTimeout(verificarPendente, 300); return; } const [t, x] = PASSOS_TUT[k];
    d.innerHTML = `<div class="tut-card"><div class="peq">${k + 1} de ${PASSOS_TUT.length}</div><h3>${esc(t)}</h3><p>${esc(x)}</p>${k === PASSOS_TUT.length - 1 && S.eu.codigoVolta ? `<p class="codigo2">Seu código de volta: <b>${esc(S.eu.codigoVolta)}</b><br><span class="peq">Anote. Com ele e seu nome você continua em outro celular.</span></p>` : ''}<button class="btn bloco">${k === PASSOS_TUT.length - 1 ? 'Começar' : 'Próximo'}</button></div>`;
    d.querySelector('button').onclick = () => { som('clique'); k++; pinta(); }; };
  pinta();
}
UI.tutorial = () => tutorial(true);
// conceitos ("Aprenda") que aparecem na hora
function sheetConceito(id) { const c = CONCEITOS[id]; if (!c) return proximaFila();
  sheet(`<div class="conc-tag">APRENDA</div><h3>${esc(c.t)}</h3><p style="font-size:16px;line-height:1.45">${esc(c.x)}</p><button class="btn bloco" id="okc">Entendi</button><p class="peq">Fica salvo no app Aprenda.</p>`, (s) => { s.querySelector('#okc').onclick = () => { som('clique'); fecharSheet(); }; }); }
// decisão pendente (cartas)
function verificarPendente() {
  const eu = S.eu; if (!eu || S.tela !== 'home' || S.sheetAberto || S.emChamada || S.rolando || $('#tut2') || $('#anim-mapa')) return;
  if (!localStorage.getItem('vv2-tut:' + S.c + S.pid) && S.estado && S.estado.iniciado) return tutorial();
  if (S.fila.length) return proximaFila();
  const c = eu.pendente; if (!c || S.pendAberto === c.uid) return;
  S.pendAberto = c.uid; const t = TIPOS2[c.tipo] || { nome: c.tipo === 'entrevista' ? 'Entrevista' : c.tipo === 'mestre' ? 'Do professor' : 'Decisão', cor: '#334155' };
  sheet(`<div class="carta2-tag" style="background:${t.cor}">${esc(t.nome.toUpperCase())}${c.doMestre ? ' · ENVIADA PELO PROFESSOR' : ''}</div><h3 class="carta2-tit">${esc(c.tit)}</h3><p class="carta2-txt">${esc(c.txt)}</p>
    <div id="ops2">${c.op.map((o, i) => `<button class="opcao" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>`, (s) => {
    s.dataset.obrigatorio = '1';
    s.querySelectorAll('.opcao').forEach(b => b.onclick = async () => { som('clique'); s.querySelectorAll('.opcao').forEach(x => x.disabled = true); b.classList.add('escolhida');
      try { const r = await acaoJogador({ tipo: 'decidir', op: +b.dataset.i });
        const dif = difTexto(r.dif || {}); const din = r.d ? `${r.d > 0 ? '+' : ''}${brl(r.d)}` : '';
        s.querySelector('#ops2').innerHTML = `<div class="res2">${r.r ? `<p>${esc(r.r)}</p>` : ''}${(r.msgs || []).map(m => `<p><b>${esc(m)}</b></p>`).join('')}${din || dif ? `<div class="efeito2 ${r.d < 0 ? 'neg' : ''}">${esc([din, dif].filter(Boolean).join(' · '))}</div>` : ''}</div><button class="btn bloco" id="seguir2">Continuar</button>`;
        som(r.d < 0 ? 'cobranca' : 'efeito');
        s.querySelector('#seguir2').onclick = () => { som('clique'); fecharSheet(); S.pendAberto = null; setTimeout(verificarPendente, 350); };
      } catch { s.querySelectorAll('.opcao').forEach(x => x.disabled = false); S.pendAberto = null; } });
  });
}
// resumo do trimestre
function sheetTrimestre(r) {
  const R = r.resumo; const cats = Object.entries(R.porCat).filter(([k]) => k !== 'transf').sort((a, b) => a[1] - b[1]);
  const ent = cats.filter(([, v]) => v > 0).reverse(), sai = cats.filter(([, v]) => v < 0);
  const c = CASAS2[r.para], t = TIPOS2[c.tipo], b = BAIRRO[c.bairro];
  return new Promise((ok) => sheet(`<div class="peq">TRÊS MESES DEPOIS · ${idade(S.eu)} ANOS</div><h3 style="margin:4px 0 8px">Você tirou ${r.dado} e foi para a casa ${r.para}</h3><div class="peq">${esc(t.nome)} · ${esc(b.nome)}</div>
   <div class="tri2"><div><small>Saldo antes</small><b>${brl(R.saldoAntes)}</b></div><div><small>Saldo agora</small><b class="${R.saldoDepois < R.saldoAntes ? 'neg' : 'pos'}">${brl(R.saldoDepois)}</b></div><div><small>Patrimônio</small><b class="${R.pl < R.plAntes ? 'neg' : 'pos'}">${brl(R.pl)}</b></div></div>
   <div class="cartao2">${ent.map(([k, v]) => `<div class="lin2"><span>${esc(CATS[k] || k)}</span><b class="pos">+${brl(v)}</b></div>`).join('')}${sai.map(([k, v]) => `<div class="lin2"><span>${esc(CATS[k] || k)}</span><b class="neg">${brl(v)}</b></div>`).join('')}${R.porCat.transf ? `<div class="lin2 peq"><span>Faturas, parcelas e aplicações</span><b>${brl(R.porCat.transf)}</b></div>` : ''}</div>
   ${[...R.linhas, ...R.msgs, ...(r.msg ? [r.msg] : [])].map(x => `<p class="alerta2">${esc(x)}</p>`).join('')}
   <button class="btn bloco" id="ok3">Continuar</button>`, (s) => { s.dataset.obrigatorio = '1'; s.querySelector('#ok3').onclick = () => { som('clique'); fecharSheet(); ok(); }; }));
}
async function animarMapa(r) {
  const d = document.createElement('div'); d.id = 'anim-mapa'; d.className = 'anim-mapa'; d.innerHTML = '<div class="mapa-wrap" style="height:100%"></div><div class="anim-leg">Andando pelo mapa…</div>'; tela.appendChild(d);
  const pubs = JSON.parse(JSON.stringify(S.estado.pub)); if (pubs[S.pid]) pubs[S.pid].pos = String(r.de);
  const m = montarMapa(d.firstChild, { pubs, eu: S.pid, focar: r.de });
  await new Promise(res => setTimeout(res, 450)); await m.andar(r.de, r.para, S.pid); await new Promise(res => setTimeout(res, 650)); d.classList.add('sai'); await new Promise(res => setTimeout(res, 300)); d.remove();
}
function podeRolar() {
  const e = S.estado, eu = S.eu; if (!e || !eu) return [false, ''];
  if (e.modoSala === 'fechada') return [false, 'Sala encerrada. Veja seu resultado em Minha Vida.'];
  if (e.modoSala === 'lobby') return [false, 'Aguardando o professor iniciar.'];
  if (e.modoSala === 'pausada') return [false, 'Jogo pausado pelo professor.'];
  if (eu.chegou) return [false, 'Você chegou à Ilha da Liberdade.'];
  if (eu.pendente) return [false, 'Resolva a decisão pendente.'];
  if (e.modoSala === 'aula') return e.rolaram.includes(S.pid) ? [false, `Rodada ${e.rodada}: você já jogou. Aguarde a turma.`] : [true, `Rodada ${e.rodada}: sua vez de jogar.`];
  const us = eu.energia && eu.energia.dia === hojeSP() ? eu.energia.usadas : 0; const tot = e.cfg.energiaDia;
  return us >= tot ? [false, `Energia de hoje acabou (${tot} jogadas). Volte amanhã.`] : [true, `Energia: ${tot - us} de ${tot} jogadas hoje.`];
}
let tRod = null;
function renderHome(soAtualizar = false) {
  statusbar(); const eu = S.eu, e = S.estado; if (!eu || !e) return;
  const c = CASAS2[+eu.pos] || CASAS2[0], t = TIPOS2[c.tipo], b = BAIRRO[c.bairro];
  const [pode, msg] = podeRolar(); const fim = eu.chegou || e.modoSala === 'fechada';
  const apps = appsDoJogador(); const dock = ['telefone', 'zap', 'banco', 'mapa'];
  const k = .055, bx = -(c.x * k) + 70, by = -(c.y * k) + 50;
  const html = `<div class="home home2">
   <div class="widgets">
    <div class="widget vida-w largo"><button class="dado2 ${pode ? 'pulsa' : 'off'}" id="dado">${S.ultimoDado || '<svg viewBox="0 0 40 40"><rect x="4" y="4" width="32" height="32" rx="8" fill="#fff"/><circle cx="13" cy="13" r="3.2" fill="#111"/><circle cx="27" cy="27" r="3.2" fill="#111"/><circle cx="20" cy="20" r="3.2" fill="#111"/></svg>'}</button>
     <div class="vida-info"><b>Casa ${c.n} · ${esc(t.nome)}</b><span>${esc(b.nome)} · ${idade(eu)} anos · mês ${eu.mes}</span><span class="st2 ${pode ? 'ok' : ''}" id="st2">${esc(fim ? 'Fim de jogo: toque em Minha Vida para ver o porquê.' : msg)}</span>${e.modoSala === 'aula' && e.rodadaIni ? '<span class="peq" id="tempo-rod"></span>' : ''}</div></div>
    ${eu.pendente ? `<button class="widget pend-w largo" id="pend"><b>Decisão pendente</b><span>${esc(eu.pendente.tit)}</span></button>` : ''}
    ${fim ? '<button class="widget pend-w largo" data-app="vida" style="background:#ca8a04"><b>Seu resultado</b><span>Patrimônio, perfil e por que deu nisso</span></button>' : ''}
    <div class="widget" data-app="banco"><h4>Conta</h4><div class="num2">${S.ocultarSaldo ? 'R$ •••' : brl(eu.dinheiro)}</div><div class="peq">${eu.emprego ? esc(eu.emprego.cargo) : 'Sem emprego fixo'}</div>${dividaTotal(eu) ? `<div class="peq neg">Dívidas ${brl(dividaTotal(eu))}</div>` : ''}</div>
    <div class="widget minimapa" data-app="mapa" style="background-image:url(/img/mapa-v2.svg);background-size:${8010 * k}px ${5400 * k}px;background-position:${bx}px ${by}px"><span class="eu-pt"></span><b>${esc(b.nome)}</b></div>
    <div class="widget largo attrs2">${Object.entries(ATRIB).map(([k2, [n]]) => `<div class="barra-attr"><span>${n}</span><i><b style="width:${eu.attr[k2]}%"></b></i><span>${eu.attr[k2]}</span></div>`).join('')}</div>
   </div>
   <div class="grade">${apps.filter(a => !dock.includes(a)).map(a => ICONE_APP(a)).join('')}</div></div>
   <div class="dock vidro">${dock.map(a => ICONE_APP(a, true)).join('')}</div>`;
  if (soAtualizar && html === ultimoHome2) return; ultimoHome2 = html;
  conteudo.innerHTML = html;
  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); abrirApp(x.dataset.app); });
  const p = $('#pend'); if (p) p.onclick = () => { S.pendAberto = null; verificarPendente(); };
  clearInterval(tRod); if ($('#tempo-rod')) { const tick = () => { const el = $('#tempo-rod'); if (!el) return clearInterval(tRod); const rest = Math.max(0, Math.ceil((e.rodadaIni + e.cfg.tempoRodada * 1000 - agora()) / 1000)); el.textContent = rest ? `Próxima rodada em até ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : 'Rodada encerrando…'; }; tick(); tRod = setInterval(tick, 1000); }
  const dado = $('#dado'); dado.onclick = async () => {
    const [ok, m] = podeRolar(); if (!ok) { som('erro'); banner({ ic: '—', cor: '#475569', titulo: 'Ainda não', texto: m }); return; }
    if (S.rolando) return; S.rolando = true; dado.classList.add('rolando'); som('dado'); vibrar([20, 30, 20]); let i = 0; const it = setInterval(() => dado.textContent = 1 + (i++ % 6), 80);
    try { const r = await acaoJogador({ tipo: 'dado' }); await new Promise(res => setTimeout(res, 700)); clearInterval(it); dado.classList.remove('rolando'); dado.textContent = r.dado; S.ultimoDado = r.dado;
      await animarMapa(r); await sheetTrimestre(r); }
    catch { clearInterval(it); dado.classList.remove('rolando'); }
    S.rolando = false; ultimoHome2 = ''; renderHome(); setTimeout(verificarPendente, 300);
  };
}
let ultimoHome2 = '';
