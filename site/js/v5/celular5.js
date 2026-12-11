// Celular da v5 (PWA). Gerado por scripts/v5/gerar-celular5.py a partir do celular4.js: não edite à mão.
// Modos: Vida clássica, 1º ano (Vice Jobs), Dev Life (cyberdeck, mapa-múndi) e Logística (transportadoras).
// A tela principal é o Vice Maps: mapa estilo app de mapas, carros com passageiros, vez de cada um, D20, dado 0/1 e D6.
import { S, UI, agora } from '../app/estado.js';
import { acao, sincronizar, brl, esc, fotoUrl, ATRIB, difTexto, reduzirImagem } from '../app/api.js';
import { desbloquear, som, tocarToque, pararToque, vibrar, cfg } from '../app/sons.js';
import { APARELHOS, ARQUETIPOS } from '../dados/personagens.js';
import { conteudoCelular } from '../dados/conteudo-celular.js';
import { AUDIO_META } from '../dados/audio-meta.js';
import { abrirApp, renderApp, ICONE_APP, appsDoJogador } from '../app/apps.js';
import { instalarApps2 } from '../v2/apps2.js';
import { instalarApps3, epilogoHTML } from '../v3/apps3.js';
import { instalarApps4, ICONES4 } from '../v4/apps4.js';
import { instalarApps5, infoCasa5, modo5, criadorEmpresa, caminhaoPrevia } from './apps5.js';
import { imgUrl } from './desenho5.js';
import { tempoCasa } from './mapa5-comum.js';
import { CARROS, CELULARES } from '../v4/dados/bens4.js';
import { protegerNavegacao } from '../v2/gestos.js';
import { montarMapa5 } from './mapa5-ui.js';
import { TABS5 } from './dados/tabs5.js';
// tabuleiro do modo atual (troca quando o estado da sala chega)
let TB = TABS5.vida, CASAS3 = TB.CASAS, TIPOS3 = TB.TIPOS, CAPITULOS = TB.CAPITULOS, BIFURCACOES = TB.BIFURCACOES, REGIOES = TB.REGIOES;
const proxima = (...a) => TB.proxima(...a), adiante = (...a) => TB.adiante(...a), ateBifurcacao = (...a) => TB.ateBifurcacao(...a);
import { ABERTURA, ABERTURA_FINAL, CONCEITOS, MORADIAS } from '../v2/dados/conteudo2.js';
import { patrimonio, dividaTotal, idade, CATS } from '../v2/regras.js';
instalarApps2(); instalarApps3(); instalarApps4(); instalarApps5();

const $ = (s, el = document) => el.querySelector(s);
const tela = $('.tela'), conteudo = $('#conteudo');
const ehMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (window.innerWidth < 600 && 'ontouchstart' in window);
if (!ehMobile) document.body.classList.add('desktop');
const params = new URLSearchParams(location.search);
const chaveSessao = (c) => 'vv5:' + c;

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
  const sp = CELULARES.find(c => c.ap === ap.id) || { des: 2, cam: 2 }; document.body.dataset.des = sp.des; document.body.dataset.cam = sp.cam;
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
function proximaFila() { if (S.sheetAberto || S.emChamada || S.rolando || document.querySelector('.cap-tela3, .acelerou4, #d20-4') || !S.fila.length || S.tela !== 'home') return; const fn = S.fila.shift(); fn(); }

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
  if (modo5() === 'log' && eu.status === 'ok' && !eu.log && !$('#tut2')) criadorEmpresa(() => { assinMapa = ''; S.sinc && S.sinc.agora(); });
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
    case 'rodada': if (novo) { som('push'); vibrar([60]); banner({ ic: d.n, cor: '#111827', titulo: `Rodada ${d.n}`, texto: 'Toque no dado e avance na vida.' }); } break;
    case 'suaVez': if (novo) { som('alarme'); vibrar([200, 80, 200]); flashVez(); } break;
    case 'vez': if (novo && d.pid !== S.pid && d.prox === S.pid) { vibrar([40]); banner({ ic: '⏭', cor: '#1a73e8', titulo: 'Você é o próximo', texto: `Agora joga ${pri(d.n)}. Prepare-se.`, ms: 3500 }); } break;
    case 'jogouVez': if (novo && d.pid !== S.pid) { setTimeout(() => bolhaPid(d.pid, `🎲 <b>${esc(pri(d.n))}</b> tirou ${d.dado}${d.dado === 0 ? ' e ficou' : ''}`, { cor: '#1a73e8', ms: 3200 }), 900); } break;
    case 'd20': if (novo && d.pid !== S.pid) { const o = $('#d20-4'); if (o) { delete o.dataset.assin; } } break;
    case 'empateD20': if (novo && (d.pids || []).includes(S.pid)) { som('alarme'); vibrar([100, 60, 100]); } break;
    case 'ordemD20': case 'pedirD20': if (novo) { const o = $('#d20-4'); if (o && d.tipo === 'pedirD20') o.remove(); setTimeout(telaD20, 300); } break;
    case 'dadoEvoluiu': if (novo) enfileirar(() => cenaAcelerou().then(() => setTimeout(proximaFila, 200))); break;
    case 'novoCelular': if (novo) { banner({ ic: '📱', cor: '#202124', titulo: 'Celular novo', texto: d.nome, ms: 4000 }); if (S.tela === 'home') setTimeout(() => { S.cel = false; S.app = null; iniciarBoot(); }, 1200); } break;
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
    case 'chegou': if (novo) { som('conquista'); confete(); toastEfeito(`🎉 ${fimTxt5().toast}`, 'rgba(202,138,4,.9)'); } break;
    case 'fim': if (novo) { som('conquista'); banner({ ic: 'FIM', cor: '#111827', titulo: 'Sala encerrada', texto: 'Veja seu resultado em Minha Vida.', app: 'vida', ms: 8000 }); } S.fim = true; break;
    case 'fase': break;
    case 'carta2': if (novo) { som('push'); vibrar([40]); } break;
    case 'conceito': if (novo) enfileirar(() => sheetConceito(d.id)); break;
    case 'modo': if (novo) { som('push'); banner({ ic: '●', cor: '#111827', titulo: { aula: 'Modo aula', livre: 'Sala liberada', pausada: 'Jogo pausado' }[d.modo] || 'Jogo', texto: { aula: 'Rodadas juntas com a turma. Jogue quando a rodada abrir.', livre: 'Jogue no seu ritmo. Seu progresso fica salvo.', pausada: 'O professor pausou o jogo.' }[d.modo] || '', ms: 6000 }); } break;
    case 'econ': if (novo) { som('push'); banner({ ic: 'VN', cor: '#b91c1c', titulo: 'Vice Notícias: ' + d.tit, texto: d.txt, ms: 8000 }); } break;
    case 'fimJogo': if (novo) { som('conquista'); confete(); } break;
    case 'capitulo': if (novo) enfileirar(() => telaCapitulo(d).then(() => setTimeout(proximaFila, 200))); break;
    case 'convite': if (novo) { som('festa'); vibrar([40, 40, 40]); banner({ ic: d.ic || '🎉', cor: '#db2777', titulo: `${d.nome} de ${pri(d.de)}`, texto: 'A turma toda foi convidada. Escolha o presente.', ms: 6000 }); bolhaPid(d.pid, `${esc(d.ic || '🎉')} <b>${esc(d.nome)}</b>`, { cor: '#db2777', ms: 7000, cls: 'festa' }); } break;
    case 'presente': if (novo) { if (d.v > 0) { som('pix'); toastEfeito(`🎁 ${pri(d.de)} te deu ${brl(d.v)}`, 'rgba(219,39,119,.9)'); bolhaPid(d.pid, `🎁 ${brl(d.v)}`, { cor: '#db2777', ms: 3500, cls: 'mini' }); } else banner({ ic: '🎈', cor: '#64748b', titulo: d.de, texto: d.ptipo === 'nao' ? 'não vai conseguir ir' : 'mandou um abraço', ms: 3500 }); } break;
    case 'promocao': if (novo) { som('conquista'); confete(); vibrar([60, 40, 60, 40, 120]); toastEfeito(`🚀 Promoção!\n${d.cargo} · ${d.nivel}`, 'rgba(29,78,216,.92)'); bolhaPid(S.pid, '🚀 Promoção!', { cor: '#1d4ed8', ms: 4000, cls: 'festa' }); } break;
    case 'bebe': if (novo) { som('festa'); confete(); toastEfeito(`👶 ${d.nome} chegou!`, 'rgba(219,39,119,.9)'); } break;
    case 'cidade': if (novo) { som('push'); vibrar([30, 60, 30]); banner({ ic: '📰', cor: '#b91c1c', titulo: 'Vice Notícias: ' + d.tit, texto: d.txt, ms: 8000 }); const mp = $('#mapa-base'); if (mp) { mp.classList.add('tremor3'); setTimeout(() => mp.classList.remove('tremor3'), 900); } } break;
    case 'epilogo': if (novo) enfileirar(() => sheetEpilogo()); break;
  }
}

// ---------------- sincronização ----------------
let primeira = true;
async function aoReceber(d) {
  S.offset = d.agora - Date.now();
  if (d.estado) { S.estado = d.estado; if (usarModo5(d.estado.modo)) { MB = null; assinMapa = ''; const mb0 = $('#mapa-base'); if (mb0) { mb0.className = ''; mb0.innerHTML = ''; } } }
  if (d.eu) { const antes = S.eu; S.eu = d.eu; if (!antes || JSON.stringify(antes.defeitos) !== JSON.stringify(d.eu.defeitos) || antes.aparelho !== d.eu.aparelho) aplicarAparelho(); }
  if (S.eu && !S.cont && S.eu.status === 'ok') { S.cont = conteudoCelular(S.eu); for (const ch of S.cont.chats) { S.chats[ch.id] = ch; } S.ordemChats = S.cont.chats.map(c => c.id); S.emails = [...S.cont.emails]; S.sms = [...S.cont.sms]; S.recentes = [...S.cont.recentes]; }
  for (const p of d.posts || []) { p.id = +p.id; const nov = !S.posts.has(p.id) && !primeira; S.posts.set(p.id, p);
    if (nov && p.app === 'grupo' && S.tela === 'home') { if (p.autor.tipo === 'jogador' && p.autor.pid !== S.pid) { bolhaPid(p.autor.pid, `💬 ${esc(String(p.texto).slice(0, 70))}`, { cor: '#16a34a', ms: 4500, cls: 'mini' }); if (S.app !== 'turma') vibrar([15]); } } }
  if (d.ev && d.ev.length && S.cont) { for (const ev of d.ev) { const novo = +ev.id > S.visto && !primeira; processar(ev, novo); } S.visto = Math.max(S.visto, ...d.ev.map(e => +e.id)); localStorage.setItem('vv-visto:' + S.c + S.pid, S.visto); }
  else if (d.ev && d.ev.length && !S.cont) { S.pendentes = (S.pendentes || []).concat(d.ev); }
  if (S.cont && S.pendentes) { const evs = S.pendentes; S.pendentes = null; for (const ev of evs) processar(ev, +ev.id > S.visto && !primeira); S.visto = Math.max(S.visto, ...evs.map(e => +e.id)); }
  primeira = false;
  if (S.estado && S.estado.jogosBloqueados && S.app === 'jogos' && S.sub) { S.sub = null; renderApp(); }
  fluxo();
  if (S.tela === 'home') { if (S.app) renderApp(true); else if (S.cel) renderCel(true); else renderHome(true); atualizarMapa(); verificarOverlays(); telaD20(); proximaFila(); verificarPendente(); }
}
function fluxo() {
  const eu = S.eu, e = S.estado; if (!eu || !e) return;
  if (eu.status !== 'ok') { if (S.tela === 'entrada' || S.tela === 'aguarde') { if (localStorage.getItem('vv-fmt:' + S.c + S.pid)) irGov(); else formatar(); } return; }
  if (!e.iniciado) { if (S.tela !== 'lobby' && !S.tela.startsWith('gov')) irLobby(); return; }
  if (S.tela === 'lobby' || S.tela === 'entrada' || S.tela === 'aguarde') { if (sessionStorage.getItem('vv-boot:' + S.c)) { S.tela = 'bloqueio'; render(); } else iniciarBoot(); }
}

// ---------------- telas ----------------
function render() {
  const wall = $('.wall'); wall.classList.toggle('desfocado', !!S.app || ['gov', 'lobby'].includes(S.tela)); papelParede();
  $('.statusbar').style.display = ['formatando', 'boot', 'entrada', 'aguarde'].includes(S.tela) ? 'none' : 'flex';
  $('.statusbar').style.color = S.tela.startsWith('gov') ? '#fff' : '#fff';
  const mb = $('#mapa-base'); if (mb) { mb.classList.toggle('on', S.tela === 'home'); mb.classList.toggle('atras', S.tela === 'home' && (!!S.app || !!S.cel)); }
  tela.classList.toggle('mapa-on', S.tela === 'home' && !S.app && !S.cel);
  if (S.tela === 'home') { if (S.app) renderApp(); else if (S.cel) renderCel(true); else renderHome(); if (!S.app) setTimeout(atualizarMapa, 50); }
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
   <div class="cartao vidro" style="margin-top:16px;text-align:center"><div style="font-size:32px">⏳</div><b>Aguardando o professor iniciar o jogo</b>${S.eu.codigoVolta ? `<p class="codigo2">Código de volta: <b>${S.eu.codigoVolta}</b> (anote)</p>` : ''}<p class="peq">Sala ${S.c} · ${Object.values(S.estado.pub).filter(p => p.st === 'ok').length} jogador(es) prontos</p></div>${lobby5()}</div>`;
  if (modo5() === 'log' && S.eu.status === 'ok' && !S.eu.log) criadorEmpresa(() => { S.sinc && S.sinc.agora(); setTimeout(() => { if (S.tela === 'lobby') renderLobby(); }, 1600); });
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
// ---------------- início ----------------
function conectar() {
  localStorage.setItem('vv5-ultima', S.c);
  S.visto = +(localStorage.getItem('vv-visto:' + S.c + S.pid) || 0);
  S.sinc = sincronizar({ c: S.c, t: S.t, intervalo: 2000, aoReceber, aoErro: (e, n) => { if (e.status === 403 || e.status === 404) { localStorage.removeItem(chaveSessao(S.c)); telaEntrada('Sessão inválida ou sala encerrada. Entre de novo.'); } else if (n === 3) banner({ ic: '📡', cor: '#ef4444', titulo: 'Sem conexão', texto: 'Tentando reconectar...' }); } });
}
window.addEventListener('DOMContentLoaded', () => {
  aplicarAparelho();
  protegerNavegacao({ voltar: voltarUm, home: () => { if (S.tela === 'home') { if (S.sheetAberto && $('#sheet').dataset.obrigatorio) return; fecharSheet(); S.app = null; S.sub = null; S.cel = false; render(); } } });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/v5/sw.js', { scope: '/v5/' }).catch(() => {});
  const c = (params.get('c') || localStorage.getItem('vv5-ultima') || '').toUpperCase(); const sess = c && localStorage.getItem(chaveSessao(c));
  if (sess) { const s = JSON.parse(sess); S.c = c; S.pid = s.pid; S.t = s.t; S.tela = 'aguarde';
    conteudo.innerHTML = `<div class="tela-cheia entrada2"><div class="marca2">VICE<br>VARGINHA</div><p>Sala ${esc(c)} · seu progresso está salvo.</p><button class="btn bloco" id="continuar">Continuar de onde parei</button><button class="btn sec bloco" id="trocar">Entrar em outra sala</button></div>`;
    $('#continuar').onclick = async () => { desbloquear(); try { if (ehMobile && !matchMedia('(display-mode: standalone)').matches) await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {} conteudo.innerHTML = ''; S.tela = 'aguarde'; conectar(); };
    $('#trocar').onclick = () => { localStorage.removeItem('vv5-ultima'); history.replaceState(history.state, '', location.pathname); telaEntrada(); };
  } else telaEntrada();
  $('.navbar').onclick = () => { if (S.tela === 'home') { if (S.sheetAberto) { if (!$('#sheet').dataset.obrigatorio) fecharSheet(); return; } if (S.app) { S.app = null; S.sub = null; render(); } else if (S.cel) fecharCel(); } };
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
  if (S.cel) { fecharCel(); return true; }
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
  const entrarCom = (c, r) => { if (r.v !== 5) { window.__vvSemConfirmar = true; const pre = { 4: 'vv4:', 3: 'vv3:', 2: 'vv2:' }[r.v] || 'vv:'; localStorage.setItem(pre + c, JSON.stringify({ pid: r.pid, t: r.token })); if (r.v === 3) localStorage.setItem('vv3-ultima', c); if (r.v === 4) localStorage.setItem('vv4-ultima', c); location.href = ({ 4: '/v4/c?c=', 3: '/v3/c?c=', 2: '/v2/c?c=' }[r.v] || '/v1/c?c=') + c; return; } S.c = c; S.pid = r.pid; S.t = r.token; localStorage.setItem(chaveSessao(c), JSON.stringify({ pid: r.pid, t: r.token })); localStorage.setItem('vv5-ultima', c); history.replaceState(history.state, '', '?c=' + c); S.tela = 'aguarde'; conectar(); };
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
const PASSOS_TUT_V4 = [
  ['Este é o Vice Maps', 'O mapa é a sua vida, dos 18 aos 65. Seu carro (ou você a pé) aparece no mapa com quem estiver com você: cônjuge e filhos. Toque em qualquer carro para ver de quem é.'],
  ['Cada um na sua vez', 'Primeiro todo mundo gira o D20: maior número começa. Depois a fila aparece no alto da tela. Quando for a sua vez, o celular vibra e o botão do dado acende.'],
  ['Começo devagar', 'No começo o dado é 0 ou 1. Tirou 0? Fica na casa e responde uma pergunta sobre você. Cada casa vem explicada. No capítulo 2 a vida acelera e o dado vira D6.'],
  ['Comprar carro, celular e casa', 'Use Garagem, Vice Store e Imóveis (nos botões do alto). Dá para pagar à vista, financiar, fazer consórcio ou parcelar. O app mostra os juros e quanto tudo custa no fim.'],
  ['Painel de baixo', 'Puxe o painel branco para cima: próximas casas, a rota até a encruzilhada e quem está na estrada. O botão de mira volta o mapa para você. Pinça para zoom.'],
];
function tutorial(forcar = false) {
  const k0 = 'vv5-tut:' + S.c + S.pid; if (!forcar && localStorage.getItem(k0)) return; localStorage.setItem(k0, '1'); let k = 0;
  const d = document.createElement('div'); d.id = 'tut2'; d.className = 'tut2'; tela.appendChild(d);
  const pinta = () => { if (k >= passosTut().length) { d.remove(); setTimeout(verificarPendente, 300); return; } const [t, x] = passosTut()[k];
    d.innerHTML = `<div class="tut-card"><div class="peq">${k + 1} de ${passosTut().length}</div><h3>${esc(t)}</h3><p>${esc(x)}</p>${k === passosTut().length - 1 && S.eu.codigoVolta ? `<p class="codigo2">Seu código de volta: <b>${esc(S.eu.codigoVolta)}</b><br><span class="peq">Anote. Com ele e seu nome você continua em outro celular.</span></p>` : ''}<button class="btn bloco">${k === passosTut().length - 1 ? 'Começar' : 'Próximo'}</button></div>`;
    d.querySelector('button').onclick = () => { som('clique'); k++; pinta(); }; };
  pinta();
}
UI.tutorial = () => tutorial(true);
// conceitos ("Aprenda") que aparecem na hora
function sheetConceito(id) { const c = CONCEITOS[id]; if (!c) return proximaFila();
  sheet(`<div class="conc-tag">APRENDA</div><h3>${esc(c.t)}</h3><p style="font-size:16px;line-height:1.45">${esc(c.x)}</p><button class="btn bloco" id="okc">Entendi</button><p class="peq">Fica salvo no app Aprenda.</p>`, (s) => { s.querySelector('#okc').onclick = () => { som('clique'); fecharSheet(); }; }); }
// decisão pendente (cartas)
function verificarPendente() {
  const eu = S.eu; if (!eu || S.tela !== 'home' || S.sheetAberto || S.emChamada || S.rolando || $('#tut2') || $('.cap-tela3') || $('.acelerou4') || $('#d20-4')) return;
  if (!localStorage.getItem('vv5-tut:' + S.c + S.pid) && S.estado && S.estado.iniciado) return tutorial();
  if (S.fila.length) return proximaFila();
  const c = eu.pendente; if (!c || S.pendAberto === c.uid) return;
  S.pendAberto = c.uid; const CE = { capitulo: { nome: `Capítulo ${c.cap || S.eu.cap || 1}`, cor: (CAPITULOS[(c.cap || S.eu.cap || 1) - 1] || {}).cor }, coletivo: { nome: 'Convite da turma', cor: '#db2777' }, amigo: { nome: 'Turma', cor: '#16a34a' }, encontro: { nome: 'Encontro', cor: '#0891b2' }, entrevista: { nome: 'Entrevista', cor: '#1d4ed8' }, mestre: { nome: 'Do professor', cor: '#334155' }, npc: { nome: 'Mensagem', cor: '#7c3aed' }, evento: { nome: 'Acontecimento', cor: '#0f766e' } }; const t = CE[c.tipo] || TIPOS3[c.tipo] || { nome: 'Decisão', cor: '#334155' };
  sheet(`<div class="carta2-tag ${c.tipo === 'capitulo' ? 'cap3' : ''}" style="background:${t.cor}">${esc(t.nome.toUpperCase())}${c.doMestre ? ' · ENVIADA PELO PROFESSOR' : ''}</div><h3 class="carta2-tit">${esc(c.tit)}</h3><p class="carta2-txt">${esc(c.txt)}</p>
    <div id="ops2">${c.op.map((o, i) => `<button class="opcao" data-i="${i}">${esc(o.t)}</button>`).join('')}</div>`, (s) => {
    s.dataset.obrigatorio = '1';
    s.querySelectorAll('.opcao').forEach(b => b.onclick = async () => { som('clique'); s.querySelectorAll('.opcao').forEach(x => x.disabled = true); b.classList.add('escolhida');
      try { const r = await acaoJogador({ tipo: 'decidir', op: +b.dataset.i });
        const dif = difTexto(r.dif || {}); const din = r.d ? `${r.d > 0 ? '+' : ''}${brl(r.d)}` : '';
        s.querySelector('#ops2').innerHTML = `<div class="res2">${r.r ? `<p>${esc(r.r)}</p>` : ''}${(r.msgs || []).map(m => `<p><b>${esc(m)}</b></p>`).join('')}${din || dif ? `<div class="efeito2 ${r.d < 0 ? 'neg' : ''}">${esc([din, dif].filter(Boolean).join(' · '))}</div>` : ''}</div><button class="btn bloco" id="seguir2">Continuar</button>`;
        som(r.d < 0 ? 'cobranca' : 'efeito');
        s.querySelector('#seguir2').onclick = () => { som('clique'); fecharSheet(); S.pendAberto = null; setTimeout(verificarPendente, 350); };
      } catch { s.querySelectorAll('.opcao').forEach(x => { x.disabled = false; x.classList.remove('escolhida'); }); S.pendAberto = null; } });
  });
}
// resumo do trimestre
// ======================= V3: o tabuleiro é a tela principal =======================
const espera = (ms) => new Promise(r => setTimeout(r, ms));
const pri = (s) => String(s || '').split(' ')[0];
const tempoTxt = (m) => m >= 12 ? `${Math.floor(m / 12)} ano${m >= 24 ? 's' : ''}${m % 12 ? ` e ${m % 12} meses` : ''}` : `${m} ${m === 1 ? 'mês' : 'meses'}`;
function sheetTrimestre(r) {
  const R = r.resumo; const cats = Object.entries(R.porCat).filter(([k]) => k !== 'transf').sort((a, b) => a[1] - b[1]);
  const ent = cats.filter(([, v]) => v > 0).reverse(), sai = cats.filter(([, v]) => v < 0);
  const c = CASAS3[r.para] || CASAS3[0], t = TIPOS3[c.tipo] || { nome: c.tipo }, C = CAPITULOS[c.cap - 1];
  const extra = [r.passouPag ? `Passou por ${r.passouPag} dia(s) de pagamento no caminho.` : '', (r.cruzou || []).length ? `Cruzou com ${r.cruzou.map(pri).join(', ')} na estrada.` : ''].filter(Boolean);
  return new Promise((ok) => sheet(`<div class="peq">${esc(tempoTxt(r.meses).toUpperCase())} DEPOIS · ${r.idade} ANOS</div><h3 style="margin:4px 0 6px">${r.preso ? 'Você ficou parado(a) resolvendo a pendência' : r.dado === 0 ? `Dado 0: ficou na casa ${r.para}` : `Dado ${r.dado}: casa ${r.para}`}</h3><div class="peq"><span class="tag3" style="background:${t.cor || '#334155'}">${esc(t.nome)}</span> Capítulo ${C.n} · ${esc(C.nome)}</div>
   <div class="tri2"><div><small>Saldo antes</small><b>${brl(R.saldoAntes)}</b></div><div><small>Saldo agora</small><b class="${R.saldoDepois < R.saldoAntes ? 'neg' : 'pos'}">${brl(R.saldoDepois)}</b></div><div><small>Patrimônio</small><b class="${R.pl < R.plAntes ? 'neg' : 'pos'}">${brl(R.pl)}</b></div></div>
   <div class="cartao2">${ent.map(([k, v]) => `<div class="lin2"><span>${esc(CATS[k] || k)}</span><b class="pos">+${brl(v)}</b></div>`).join('')}${sai.map(([k, v]) => `<div class="lin2"><span>${esc(CATS[k] || k)}</span><b class="neg">${brl(v)}</b></div>`).join('')}${R.porCat.transf ? `<div class="lin2 peq"><span>Faturas, parcelas e aplicações</span><b>${brl(R.porCat.transf)}</b></div>` : ''}</div>
   ${[...extra, ...R.linhas, ...R.msgs, ...(r.msg ? [r.msg] : [])].map(x => `<p class="alerta2">${esc(x)}</p>`).join('')}
   <button class="btn bloco" id="ok3">Continuar</button>`, (s) => { s.dataset.obrigatorio = '1'; s.querySelector('#ok3').onclick = () => { som('clique'); fecharSheet(); ok(); }; }));
}
// ======================= V4: Vice Maps (o mapa é a tela principal) =======================
const TV = () => (S.estado && S.estado.turno) || { fase: 'lobby', ordem: [], d20: {}, empate: [] };
const turnoVez = () => !!S.estado && S.estado.modoSala === 'aula' && ((S.estado.cfg || {}).turnos !== 'livre');
const nomePid = (pid) => pri(((S.estado && S.estado.pub[pid]) || {}).n || 'alguém');
const tipoDado = () => (S.eu && S.eu.dadoTipo === 'd6') ? 'd6' : 'bin';
function podeRolar() {
  const e = S.estado, eu = S.eu; if (!e || !eu) return [false, ''];
  if (e.modoSala === 'fechada') return [false, 'Sala encerrada. Veja sua história.'];
  if (e.modoSala === 'lobby') return [false, 'Aguardando o professor iniciar.'];
  if (e.modoSala === 'pausada') return [false, 'Jogo pausado pelo professor.'];
  if (eu.chegou) return [false, `Você chegou ${fimTxt5().fim}. Veja seu epílogo.`];
  if (eu.pendente) return [false, 'Resolva a decisão pendente.'];
  if (turnoVez()) { const t = TV();
    if (t.fase !== 'jogo') return [false, t.fase === 'ordem' ? 'Primeiro o D20: quem tirar mais começa.' : 'Aguardando o professor.'];
    const k = t.ordem.indexOf(S.pid); if (k < 0) return [false, 'Gire o D20 para entrar na fila.'];
    const atual = t.ordem[t.vez]; if (atual !== S.pid) { const f = (k - t.vez + t.ordem.length) % t.ordem.length; return [false, `Vez de ${nomePid(atual)} · ${f === 1 ? 'você é o próximo' : `faltam ${f} até você`}`]; }
    if (t.jogou) return [false, 'Você já jogou. Resolva as cartas para passar a vez.'];
    return [true, 'Sua vez! Jogue o dado.']; }
  if (eu.preso > 0) return [true, `Blitz: ${eu.preso} jogada(s) parado(a).`];
  if (e.modoSala === 'aula') return [true, 'Jogo livre: jogue no seu ritmo.'];
  const us = eu.energia && eu.energia.dia === hojeSP() ? eu.energia.usadas : 0; const tot = e.cfg.energiaDia;
  return us >= tot ? [false, `Energia de hoje acabou (${tot} jogadas). Volte amanhã.`] : [true, `Energia: ${tot - us} de ${tot} jogadas hoje.`];
}
// ---------- mapa de fundo ----------
let MB = null; const posAnt = {}; let assinMapa = '';
const fotoDe = (id, p) => p && p.foto ? fotoUrl(S.c, id, p.foto) : null;
const clonePub = () => { const p = JSON.parse(JSON.stringify((S.estado && S.estado.pub) || {})); const t = TV(); if (turnoVez() && t.fase === 'jogo' && p[t.ordem[t.vez]]) p[t.ordem[t.vez]].vez = 1; return p; };
function mapaBase() {
  const el = $('#mapa-base'); if (!el || !S.estado || !S.eu) return null;
  if (!MB) { const pubs = clonePub(); for (const [id, p] of Object.entries(pubs)) posAnt[id] = p.pos;
    MB = montarMapa5(el, { B: TB, logos: logoDe5, pubs, eu: S.pid, focar: +S.eu.pos, fotos: fotoDe, kInicial: TB.estilo === 'mundo' ? .26 : .34,
      onCasa: (c) => { som('clique'); MB.bolha(c.n, infoCasa5(c, TEXTO_CASA), { cor: (TIPOS3[c.tipo] || {}).cor || '#202124', ms: 4500, cls: 'grande' }); },
      onCarro: (pid) => { som('clique'); cartaoJogador(pid); } });
    assinMapa = assinatura(pubs); }
  return MB;
}
const assinatura = (pubs) => Object.entries(pubs).map(([id, p]) => [id, p.pos, p.st, p.n, p.c, p.foto, p.fi, p.rel, p.rm, p.cm, p.vez].join('|')).join(';');
function caminhoAte(de, para, rota = {}) { const cam = []; let n = +de; for (let k = 0; k < 24; k++) { const p = proxima(n, rota); if (p == null) break; n = p; cam.push(n); if (n === +para) return cam; } return [+para]; }
function atualizarMapa() {
  const mb = mapaBase(); if (!mb || S.rolando) return;
  const pubs = clonePub(); const a = assinatura(pubs); if (a === assinMapa) return; assinMapa = a;
  const movem = [];
  for (const [id, p] of Object.entries(pubs)) { if (posAnt[id] != null && posAnt[id] !== p.pos && p.st === 'ok' && id !== S.pid) { movem.push([id, posAnt[id], p.pos, p.rota]); p.pos = posAnt[id]; } }
  for (const [id, p] of Object.entries(S.estado.pub)) posAnt[id] = p.pos;
  if (pubs[S.pid]) posAnt[S.pid] = pubs[S.pid].pos;
  mb.desenhar(pubs);
  for (const [id, de, para, rota] of movem) { const cam = caminhoAte(de, para, rota || {}); mb.andar(cam, id, { seguir: false, passo: 260 }).then(() => { const q = S.estado.pub[id]; const c = CASAS3[+para]; if (q && c) mb.bolha(+para, `<b>${esc(pri(q.n))}</b> ${esc((TIPOS3[c.tipo] || {}).nome || '')}`, { cor: q.c || '#202124', ms: 2600 }); }); }
  rotaAzul();
}
function bolhaPid(pid, html, op) { const mb = mapaBase(); const p = S.estado && S.estado.pub[pid]; if (mb && p) mb.bolha(+p.pos, html, op); }
function rotaAzul() { const mb = MB; if (!mb || !S.eu) return; const b = ateBifurcacao(+S.eu.pos, S.eu.rota || {});
  if (b && b.passos > 0 && b.passos <= 40) { const cam = [+S.eu.pos, ...adiante(+S.eu.pos, S.eu.rota || {}, b.passos)]; mb.desenharRota(cam, { fim: BIFURCACOES[b.fork].tit }); }
  else { const cam = [+S.eu.pos, ...adiante(+S.eu.pos, S.eu.rota || {}, 8)]; mb.desenharRota(cam.length > 1 ? cam : null, { fim: null }); } }
// ---------- cartão de um jogador (toque no carro) ----------
function cartaoJogador(pid) {
  if (['dev', 'log'].includes(modo5())) return cartaoJogador5(pid);
  const p = S.estado.pub[pid]; if (!p) return; const c = CASAS3[+p.pos] || CASAS3[0], t = TIPOS3[c.tipo] || {}, C = CAPITULOS[(p.cap || c.cap || 1) - 1] || CAPITULOS[0];
  const carro = p.cm && CARROS[p.cm]; const pas = []; if (p.rel === 'casado') pas.push('cônjuge'); else if (p.rel === 'namorando') pas.push('namorado(a)'); if (p.fi) pas.push(`${p.fi} filho${p.fi > 1 ? 's' : ''}`);
  const tt = TV(); const k = tt.ordem ? tt.ordem.indexOf(pid) : -1; const foto = fotoDe(pid, p);
  sheet(`<div class="jog4"><span class="av4" style="background:${p.c || '#888'}">${foto ? `<img src="${foto}" alt="">` : esc(pri(p.n)[0] || '?')}</span><div><h3>${esc(p.n)}${pid === S.pid ? ' (você)' : ''}</h3><div class="peq">${tempoCasa(TB, c)} · casa ${c.n} · ${esc(t.nome || '')}</div></div></div>
    <div class="cartao4 claro4">${[['Veículo', carro ? `${esc(carro.nome)} · ${carro.cap} lugar${carro.cap > 1 ? 'es' : ''}` : 'a pé / ônibus'], ['No carro', pas.length ? pas.join(' + ') : 'só o motorista'], ['Capítulo', `${C.n} · ${esc(C.nome)}`], ['Trabalho', esc(p.car || 'sem emprego fixo')], ['Imóveis', p.im ? `${p.im}` : 'nenhum'], ['D20', p.d20 ? `${p.d20}${k >= 0 ? ` · ${k + 1}º na fila` : ''}` : '—'], ['Dado', p.dt === 'd6' ? 'D6' : '0 ou 1']].map(([a, b]) => `<div class="lin2"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <button class="btn bloco" id="cent4">Mostrar no mapa</button>${pid !== S.pid ? '<button class="btn sec bloco" id="turma4">Abrir na Turma</button>' : ''}`, (s) => {
    s.querySelector('#cent4').onclick = () => { fecharSheet(); MB && MB.centrar(+p.pos, .5, true, folhaAlt() / 2); };
    const tb = s.querySelector('#turma4'); if (tb) tb.onclick = () => { fecharSheet(); S.cel = true; S.app = 'turma'; S.sub = null; render(); }; });
}
// ---------- papel de parede por capítulo ----------
function papelParede() { const w = $('.wall'); if (!w || !S.eu) return; const C = CAPITULOS[(S.eu.cap || 1) - 1] || CAPITULOS[0]; w.style.setProperty('--cap', C.cor); document.body.dataset.cap = C.n; }
// ---------- tela do capítulo (cinema) ----------
function telaCapitulo(d) { return new Promise((ok) => { const C = CAPITULOS[d.n - 1] || {}; const o = document.createElement('div'); o.className = 'cap-tela3'; o.style.setProperty('--cor', C.cor || '#111');
  o.innerHTML = `<div class="n3">CAPÍTULO ${d.n}</div><h1>${esc(d.nome || C.nome)}</h1><p>${esc(d.sub || C.sub || '')}</p><div class="linha3"></div>`; tela.appendChild(o); som('capitulo'); vibrar([80, 60, 80]); papelParede();
  const sair = () => { if (!o.isConnected || o.classList.contains('sai')) return; o.classList.add('sai'); setTimeout(() => { o.remove(); ok(); setTimeout(verificarPendente, 100); }, 450); }; o.onclick = sair; setTimeout(sair, 3200); }); }
function sheetEpilogo() { if (!S.eu || !S.eu.epilogo) return proximaFila(); confete(); som('conquista');
  sheet(`${epilogoHTML(S.eu.epilogo)}<button class="btn bloco" id="hist3">Ver minha história inteira</button><button class="btn sec bloco" id="fech3">Fechar</button>`, (s) => {
    s.querySelector('#hist3').onclick = () => { fecharSheet(); S.cel = true; S.app = 'historia'; S.sub = null; render(); }; s.querySelector('#fech3').onclick = () => fecharSheet(); }); }
// ---------- dados: moeda 0/1, D6 e D20 ----------
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const FACE = { 1: 'rotateX(-12deg) rotateY(12deg)', 2: 'rotateX(-12deg) rotateY(-78deg)', 3: 'rotateX(-102deg) rotateY(0deg)', 4: 'rotateX(78deg) rotateY(0deg)', 5: 'rotateX(-12deg) rotateY(102deg)', 6: 'rotateX(-12deg) rotateY(192deg)' };
const cubo = (v) => `<div class="cubo3" id="cubo" style="transform:${FACE[v] || FACE[5]}">${[1, 2, 3, 4, 5, 6].map(f => `<i class="f${f}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<b class="${PIPS[f].includes(k) ? 'on' : ''}"></b>`).join('')}</i>`).join('')}</div>`;
const moeda = (v) => `<div class="moeda4" id="cubo" style="transform:rotateY(${v === 0 ? 180 : 0}deg)"><i class="m1">1</i><i class="m0">0</i></div>`;
const D20_TRI = (() => { const R = 46, h = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; h.push([50 + R * Math.cos(a), 50 + R * Math.sin(a)]); } return h; })();
function d20SVG(v, cor = '#1a73e8') { const H = D20_TRI, P = (p) => p.map(x => x.map(n => n.toFixed(1)).join(',')).join(' '); const tri = [[50, 22], [74, 64], [26, 64]];
  return `<svg viewBox="0 0 100 100" class="d20svg"><polygon points="${P(H)}" fill="${cor}"/>${H.map((p, i) => `<polygon points="${P([p, H[(i + 1) % 6], tri[[2, 0, 0, 1, 1, 2][i]]])}" fill="#fff" opacity="${[.10, .22, .06, .16, .28, .12][i]}"/>`).join('')}
    <polygon points="${P(tri)}" fill="#fff" opacity=".22" stroke="#fff" stroke-width="1.6"/>${H.map(p => `<line x1="${p[0]}" y1="${p[1]}" x2="${tri[0][0]}" y2="${tri[0][1]}" stroke="#ffffff55"/>`).slice(0, 0).join('')}
    <text x="50" y="57" text-anchor="middle" font-size="${v >= 10 ? 21 : 24}" font-weight="800" fill="#fff" font-family="Roboto,Arial" class="d20n">${v ?? '?'}</text></svg>`; }
async function rolar() {
  const [ok, m] = podeRolar(); if (!ok) { som('erro'); vibrar([120]); banner({ ic: '—', cor: '#5f6368', titulo: 'Ainda não', texto: m }); return; }
  if (S.rolando) return; S.rolando = true; MB && MB.limparPrevia && MB.limparPrevia(); assinPrevia = ''; const cb = $('#cubo'); const tipo = tipoDado();
  if (cb) cb.classList.add('rolando'); som('dado'); vibrar([20, 30, 20, 30, 20]);
  let r; try { r = await acaoJogador({ tipo: 'dado' }); } catch { if (cb) cb.classList.remove('rolando'); S.rolando = false; return; }
  await espera(tipo === 'bin' ? 1100 : 650); if (cb) { cb.classList.remove('rolando'); cb.style.transform = tipo === 'bin' ? `rotateY(${r.dado === 0 ? 180 : 0}deg)` : (FACE[r.dado] || FACE[1]); }
  S.ultimoDado = r.dado; vibrar([50]); som('efeito');
  const g = document.createElement('div'); g.className = 'dado-grande3 dado-grande4' + (r.dado === 0 ? ' zero' : ''); g.innerHTML = r.dado === 0 ? '0<small>ficou parado(a)</small>' : r.dado; tela.appendChild(g); setTimeout(() => g.remove(), 1500);
  await espera(900);
  const mb = mapaBase();
  if (mb && r.cam && r.cam.length) { document.body.classList.add('andando4');
    await mb.andar(r.cam, S.pid, { seguir: true, passo: tipo === 'bin' ? 700 : 430, onPasso: (n) => { som('passo'); vibrar([8]); const c = CASAS3[n]; if (c.tipo === 'pagamento' && n !== r.para) mb.bolha(n, '💰 Dia do pagamento', { cor: '#188038', ms: 1500 }); } });
    document.body.classList.remove('andando4'); }
  posAnt[S.pid] = String(r.para);
  const c = CASAS3[r.para]; if (mb && c) { const t = TIPOS3[c.tipo] || {}; mb.bolha(r.para, `<b>${esc(t.nome || '')}</b><span>${tempoCasa(TB, c)}${tipo === 'bin' && TEXTO_CASA[c.tipo] ? ' · ' + esc(TEXTO_CASA[c.tipo]) : ''}</span>`, { cor: t.cor || '#202124', ms: tipo === 'bin' ? 5200 : 3200, cls: 'grande' }); vibrar([30, 30, 60]); }
  await espera(tipo === 'bin' ? 1100 : 500);
  await sheetTrimestre(r);
  S.rolando = false; assinMapa = ''; atualizarMapa(); ultimoHome2 = ''; render(); setTimeout(() => { proximaFila(); verificarPendente(); }, 300);
}
// na fase lenta (dado 0/1) cada casa vem explicada
const TEXTO_CASA = { pagamento: 'o salário cai e as contas saem', imprevisto: 'algo inesperado vai custar dinheiro', sorte: 'um golpe de sorte', compras: 'tentação de gastar', moradia: 'onde você vai morar?', estudos: 'estudar abre portas', vaga: 'uma vaga de emprego', pergunta: 'uma pergunta sobre você', cnh: 'tirar a carteira de motorista', concessionaria: 'carro: à vista, financiado ou consórcio', lojacel: 'trocar de celular?', imobiliaria: 'alugar ou comprar casa', presente: 'cada colega te dá um presente', pedagio: 'pagar para passar', festa: 'festa com a turma', redes: 'o que você posta conta', golpe: 'cuidado: pode ser golpe', enem: 'a prova do Enem', sisu: 'bolsas e financiamento estudantil', formatura: 'formatura', familia: 'a família pede ajuda' };
// cena "a vida acelerou" (moeda vira D6)
function cenaAcelerou() { return new Promise((ok) => { const o = document.createElement('div'); o.className = 'acelerou4';
  o.innerHTML = `<div class="linhas4">${Array.from({ length: 18 }, (_, k) => `<i style="top:${(k * 5.6 + Math.random() * 4).toFixed(1)}%;animation-delay:${(Math.random() * .8).toFixed(2)}s;width:${30 + Math.random() * 50}%"></i>`).join('')}</div>
    <div class="troca4"><div class="moeda4 gira">${'<i class="m1">1</i><i class="m0">0</i>'}</div><div class="seta4">→</div><div class="dado3 mini4">${cubo(6)}</div></div>
    <h1>A VIDA ACELEROU</h1><p>Acabou o começo devagar. Agora o dado é de 6 lados: os meses passam mais rápido e as escolhas pesam mais.</p><button class="btn bloco" id="bora4">Bora</button>`;
  tela.appendChild(o); som('capitulo'); vibrar([60, 40, 60, 40, 200]);
  const sair = () => { if (!o.isConnected) return; o.classList.add('sai'); setTimeout(() => { o.remove(); ultimoHome2 = ''; render(); ok(); }, 400); };
  o.querySelector('#bora4').onclick = () => { som('clique'); sair(); }; setTimeout(sair, 9000); }); }
// ---------- D20: ordem dos jogadores ----------
function precisaD20() { const t = TV(); if (!turnoVez() || !S.eu || S.eu.status !== 'ok') return false;
  if (t.fase === 'ordem') return !t.d20[S.pid] || (t.empate || []).includes(S.pid);
  if (t.fase === 'jogo') return !t.ordem.includes(S.pid);
  return false; }
let d20Fechando = false;
function telaD20() {
  const t = TV(); let o = $('#d20-4');
  const ativo = turnoVez() && S.eu && S.eu.status === 'ok' && (t.fase === 'ordem' || (t.fase === 'jogo' && !t.ordem.includes(S.pid)));
  const mostrarOrdem = o && t.fase === 'jogo' && t.ordem.includes(S.pid) && !['ordem', 'fim'].includes(o.dataset.estado);
  if (!o && !ativo) return; if (S.tela !== 'home') return;
  if (!o) { o = document.createElement('div'); o.id = 'd20-4'; o.className = 'd20tela4'; tela.appendChild(o); }
  const pubs = S.estado.pub; const jogs = Object.entries(pubs).filter(([, p]) => p.st === 'ok' && !p.rm);
  const lista = jogs.map(([id, p]) => [id, p, t.d20[id]]).sort((a, b) => ((b[2] || [0])[0] - (a[2] || [0])[0]));
  if (mostrarOrdem || o.dataset.estado === 'ordem') {
    if (o.dataset.estado !== 'ordem') { o.dataset.estado = 'ordem'; som('conquista'); vibrar([40, 40, 120]);
      const k = t.ordem.indexOf(S.pid);
      o.innerHTML = `<div class="peq">ORDEM DEFINIDA</div><h2>${k === 0 ? 'Você começa!' : `Você é o ${k + 1}º`}</h2><ol class="ordem4">${t.ordem.map((id, i) => `<li class="${id === S.pid ? 'eu' : ''}" style="animation-delay:${i * 90}ms"><b>${i + 1}</b><span class="av4 mini" style="background:${(pubs[id] || {}).c}">${esc(pri((pubs[id] || {}).n)[0] || '?')}</span>${esc(pri((pubs[id] || {}).n))}<em>${(t.d20[id] || []).map(x => typeof x === 'number' && x >= 1 ? Math.floor(x) : '').filter(Boolean).join(' · ')}</em></li>`).join('')}</ol><button class="btn bloco azul4" id="fecha20">Ver o mapa</button>`;
      const f = () => { if (!o.isConnected) return; o.dataset.estado = 'fim'; o.classList.add('sai'); setTimeout(() => { o.remove(); render(); verificarPendente(); }, 350); };
      o.querySelector('#fecha20').onclick = f; setTimeout(f, 6500); }
    return; }
  if (!ativo) { if (o.dataset.estado !== 'fim') o.remove(); return; }
  const precisa = precisaD20();
  const meu = t.d20[S.pid], empate = (t.empate || []).includes(S.pid), faltam = jogs.filter(([id]) => !t.d20[id]).length;
  const estado = precisa ? (empate ? 'empate' : 'girar') : 'girou'; const assin = estado + JSON.stringify(t.d20) + (t.empate || []).join();
  if (o.dataset.assin === assin) return; o.dataset.assin = assin; o.dataset.estado = estado;
  o.innerHTML = `<div class="peq">${t.fase === 'jogo' ? 'VOCÊ CHEGOU DEPOIS: ENTRE NA FILA' : 'QUEM COMEÇA?'}</div><h2>${empate ? 'Empate! Gire de novo' : precisa ? 'Gire o D20' : 'Aguardando a turma'}</h2>
    <div class="d20cx4 ${precisa ? 'pode' : ''}" id="d20b">${d20SVG(meu ? Math.floor(meu[meu.length - 1]) : null, empate ? '#d93025' : '#1a73e8')}</div>
    ${precisa ? `<button class="btn bloco azul4" id="girar20">${empate ? 'Girar de novo' : 'Girar o D20'}</button><p class="peq">Maior número joga primeiro. Empate: quem empatou gira de novo.</p>` : `<p>Você tirou <b>${Math.floor(meu[meu.length - 1])}</b>. ${faltam ? `Faltam ${faltam} colega${faltam > 1 ? 's' : ''}.` : (t.empate || []).length ? 'Esperando o desempate.' : ''}</p>`}
    <div class="lista20">${lista.map(([id, p, v]) => `<span class="${id === S.pid ? 'eu' : ''} ${(t.empate || []).includes(id) ? 'emp' : ''}"><i style="background:${p.c}"></i>${esc(pri(p.n))}<b>${v ? v.filter(x => x >= 1).map(Math.floor).join('→') : '…'}</b></span>`).join('')}</div>`;
  const b = o.querySelector('#girar20'); if (b) b.onclick = girarD20;
}
async function girarD20() {
  const b = $('#girar20'); if (b) b.disabled = true; const cx = $('#d20b'); cx.classList.add('rolando'); som('dado'); vibrar([20, 30, 20, 30, 20, 30, 20]);
  const n = cx.querySelector('.d20n'); const it = setInterval(() => { if (n) n.textContent = 1 + Math.floor(Math.random() * 20); }, 70);
  let r; try { r = await acaoJogador({ tipo: 'd20' }); } catch { clearInterval(it); cx.classList.remove('rolando'); if (b) b.disabled = false; return; }
  await espera(1300); clearInterval(it); cx.classList.remove('rolando'); cx.classList.add('caiu'); if (n) n.textContent = r.d20; som(r.d20 >= 15 ? 'conquista' : 'efeito'); vibrar([60]);
  const g = document.createElement('div'); g.className = 'dado-grande3 dado-grande4 d20g'; g.textContent = r.d20; tela.appendChild(g); setTimeout(() => g.remove(), 1400);
  await espera(1200); const o = $('#d20-4'); if (o) delete o.dataset.assin; S.sinc && S.sinc.agora();
}
// ---------- HUD do Vice Maps ----------
let tRod = null; let folhaAberta = false;
const naoLidasZap = () => Object.values(S.chats).reduce((a, c) => a + (c.naoLidas || 0), 0) + S.emails.filter(e => !e.lido && e.pasta === 'entrada' && e.ev).length;
const naoLidasGrupo = () => { const v = +(localStorage.getItem('vv3-grupo:' + S.c + S.pid) || 0); return [...S.posts.values()].filter(p => p.app === 'grupo' && p.id > v && !(p.autor.tipo === 'jogador' && p.autor.pid === S.pid)).length; };
const folhaAlt = () => { const f = $('.folha4'); return f ? f.getBoundingClientRect().height : 0; };
function filaHTML(t, pubs) {
  if (!turnoVez() || t.fase !== 'jogo' || !t.ordem.length) return '';
  const n = t.ordem.length, out = []; for (let i = 0; i < Math.min(n, 7); i++) out.push(t.ordem[(t.vez + i) % n]);
  return `<div class="fila4">${out.map((id, i) => { const p = pubs[id] || {}; const f = fotoDe(id, p); return `<span class="${i === 0 ? 'agora' : ''} ${id === S.pid ? 'eu' : ''}" data-pid="${id}"><i style="background:${p.c || '#888'}">${f ? `<img src="${f}" alt="">` : esc(pri(p.n)[0] || '?')}</i>${i === 0 ? `<b>${esc(id === S.pid ? 'Você' : pri(p.n))}</b>` : ''}</span>`; }).join('')}${n > 7 ? `<em>+${n - 7}</em>` : ''}</div>`;
}
function renderHome(soAtualizar = false) {
  statusbar(); const eu = S.eu, e = S.estado; if (!eu || !e) return; papelParede(); mapaBase();
  const c = CASAS3[+eu.pos] || CASAS3[0], t = TIPOS3[c.tipo] || { nome: c.tipo }, C = CAPITULOS[c.cap - 1] || CAPITULOS[0];
  const [pode, msg] = podeRolar(); const fim = eu.chegou || e.modoSala === 'fechada';
  const foto = UI.avatar(S.pid); const nz = naoLidasZap(), ng = naoLidasGrupo(); const tt = TV(); const tipo = tipoDado();
  const minhaVez = turnoVez() && tt.fase === 'jogo' && tt.ordem[tt.vez] === S.pid;
  const prox = adiante(+eu.pos, eu.rota || {}, 6); const bif = ateBifurcacao(+eu.pos, eu.rota || {});
  const reg = (REGIOES[c.regiao] || {}).nome || '';
  const pubs = e.pub; const naEstrada = Object.entries(pubs).filter(([id, p]) => p.st === 'ok' && !p.rm).sort((a, b) => (+b[1].pos) - (+a[1].pos));
  const lim = (e.cfg || {}).timeoutVez || 0;
  const html = `<div class="hud4 ${minhaVez ? 'minhavez' : ''}">
   <div class="topo4"><div class="busca4" id="busca4"><span class="pin4">${ICONES4.maps.svg}</span><span class="txt4">Casa ${c.n} · ${esc(t.nome)}</span><button class="av4" data-app="vida" style="background:${(pubs[S.pid] || {}).c || '#5f6368'}">${foto ? `<img src="${foto}" alt="">` : esc(pri(eu.nome)[0] || '?')}</button></div>
    <div class="chips4">${chips5(eu, ng)}</div>
    ${turnoVez() && tt.fase === 'jogo' ? `<div class="vez4 ${minhaVez ? 'minha' : ''}" id="vez4"><div class="vez4-t">${minhaVez ? '<b>SUA VEZ</b>' : `<b>Vez de ${esc(nomePid(tt.ordem[tt.vez]))}</b>`}<span>Rodada ${tt.rodada || 1}${lim ? ' · <span id="tempo-vez"></span>' : ''}</span></div>${filaHTML(tt, pubs)}</div>` : ''}
    ${cidTicker(e)}
   </div>
   ${eu.pendente ? `<button class="pend4" id="pend"><b>Decisão pendente</b><span>${esc(eu.pendente.tit)}</span></button>` : ''}
   ${fim ? '<button class="pend4 ouro" data-app="historia"><b>Sua história ${fimTxt5().hist}</b><span>Epílogo, patrimônio e as escolhas que contaram</span></button>' : ''}
   <div class="folha4 ${folhaAberta ? 'aberta' : ''}" id="folha4"><div class="alca4" id="alca4"><i></i></div>
    <div class="f4-cab"><span class="f4-cor" style="background:${t.cor || '#5f6368'}">${c.n}</span><div><h3>${esc(t.nome)}</h3><span>${tempoCasa(TB, c)} · ${esc(reg)} · Cap. ${C.n} ${esc(C.nome)}</span></div></div>
    <div class="f4-acoes"><button class="dado4 ${pode ? 'pulsa' : 'off'} ${tipo}" id="dado" aria-label="Jogar o dado"><span class="dcx">${tipo === 'bin' ? moeda(S.ultimoDado) : cubo(S.ultimoDado)}</span><span class="dtx"><b>${tipo === 'bin' ? 'Dado 0 ou 1' : 'Jogar D6'}</b><small>${pode ? (minhaVez ? 'sua vez' : 'toque para jogar') : 'aguarde'}</small></span></button>
     <button class="f4-bt" id="abrir-cel" aria-label="Abrir o celular"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>${nz ? `<em>${nz}</em>` : ''}<small>Celular</small></button>
     <button class="f4-bt" id="rota4" aria-label="Rota"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="m21.7 11.3-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4ZM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5Z"/></svg><small>Rota</small></button></div>
    <div class="st4 ${pode ? 'ok' : ''}" id="st2">${esc(fim ? 'Fim de jogo.' : msg)}</div>
    <div class="f4-mais">
     <h4>Próximas casas</h4><div class="prox4">${prox.map(n => { const k = CASAS3[n], tk = TIPOS3[k.tipo] || {}; return `<button data-casa="${n}"><i style="background:${tk.cor}">${n}</i><span>${esc(tk.rot || tk.nome || '')}</span></button>`; }).join('') || '<p class="peq">Fim da estrada.</p>'}</div>
     ${bif && bif.passos > 0 ? `<div class="rota4"><b>${bif.passos} casa${bif.passos > 1 ? 's' : ''} até a encruzilhada</b><span>${esc(BIFURCACOES[bif.fork].tit)}</span></div>` : ''}
     <h4>Na estrada (${naEstrada.length})</h4><div class="estrada4">${naEstrada.map(([id, p]) => { const ck = CASAS3[+p.pos] || CASAS3[0]; const car = p.cm && CARROS[p.cm]; return `<button data-pid="${id}" class="${id === S.pid ? 'eu' : ''}"><i style="background:${p.c}">${esc(pri(p.n)[0] || '?')}</i><span><b>${esc(pri(p.n))}${id === S.pid ? ' (você)' : ''}</b><small>${car ? esc(car.nome) : 'a pé'}${p.rel === 'casado' ? ' · casado(a)' : ''}${p.fi ? ` · ${p.fi} filho${p.fi > 1 ? 's' : ''}` : ''}</small></span><em>casa ${ck.n}<small>${tempoCasa(TB, ck)}</small></em></button>`; }).join('')}</div>
    </div></div></div>`;
  if (soAtualizar && html === ultimoHome2) { posFolha(); return; } ultimoHome2 = html;
  conteudo.innerHTML = html;
  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); S.cel = true; abrirApp(x.dataset.app); if (x.dataset.sub) { S.sub = x.dataset.sub; renderApp(); } });
  const cr5 = conteudo.querySelector('[data-criar5]'); if (cr5) cr5.onclick = () => criadorEmpresa(() => { assinMapa = ''; S.sinc && S.sinc.agora(); });
  $('#abrir-cel').onclick = () => { som('clique'); vibrar([10]); abrirCel(); };
  const p = $('#pend'); if (p) p.onclick = () => { S.pendAberto = null; verificarPendente(); };
  $('#dado').onclick = rolar;
  $('#rota4').onclick = () => { som('clique'); rotaAzul(); const b = ateBifurcacao(+eu.pos, eu.rota || {}); if (MB) { if (b && b.passos) MB.centrar(b.casa, .22, true, folhaAlt() / 2); else MB.centrar(+eu.pos, .34, true, folhaAlt() / 2); } };
  $('#busca4').onclick = (ev) => { if (ev.target.closest('[data-app]')) return; som('clique'); buscar(); };
  const al = $('#alca4'); const f4 = $('#folha4'); al.onclick = () => { folhaAberta = !folhaAberta; f4.classList.toggle('aberta', folhaAberta); som('clique'); setTimeout(posFolha, 320); };
  let y0 = null; f4.addEventListener('touchstart', (ev) => { if (f4.querySelector('.f4-mais').scrollTop > 0 && folhaAberta) return; y0 = ev.touches[0].clientY; }, { passive: true });
  f4.addEventListener('touchend', (ev) => { if (y0 == null) return; const dy = ev.changedTouches[0].clientY - y0; y0 = null; if (dy < -40 && !folhaAberta) { folhaAberta = true; f4.classList.add('aberta'); setTimeout(posFolha, 320); } else if (dy > 50 && folhaAberta) { folhaAberta = false; f4.classList.remove('aberta'); setTimeout(posFolha, 320); } });
  conteudo.querySelectorAll('[data-casa]').forEach(b => b.onclick = () => { som('clique'); const n = +b.dataset.casa; MB && MB.centrar(n, .45, true, folhaAlt() / 2); MB && MB.bolha(n, infoCasa5(CASAS3[n]), { cor: (TIPOS3[CASAS3[n].tipo] || {}).cor, ms: 4000, cls: 'grande' }); });
  conteudo.querySelectorAll('.estrada4 [data-pid], .fila4 [data-pid]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); som('clique'); cartaoJogador(b.dataset.pid); });
  posFolha(); previa5();
  clearInterval(tRod); if ($('#tempo-vez')) { const tick = () => { const el = $('#tempo-vez'); if (!el) return clearInterval(tRod); const T2 = TV(); const lm = ((S.estado.cfg || {}).timeoutVez || 0) * (T2.jogou ? 2 : 1); const rest = Math.max(0, Math.ceil(((T2.desde || 0) + lm * 1000 - agora()) / 1000)); el.textContent = rest ? `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : 'tempo esgotado'; el.classList.toggle('fim', rest <= 15); }; tick(); tRod = setInterval(tick, 1000); }
}
function cidTicker(e) { const cid = (e.cidade || [])[0]; return cid ? `<div class="ticker4"><span>📰 ${esc(cid.tit)}: ${esc(cid.txt)}</span></div>` : ''; }
function posFolha() { const mb = $('#mapa-base'); const h = folhaAlt(); if (mb) mb.style.setProperty('--folha', h + 'px'); const tp = $('.topo4'); const vz = $(".vez4"); const th = Math.max(tp ? tp.getBoundingClientRect().bottom : 0, vz ? vz.getBoundingClientRect().bottom : 0) - (tp ? tela.getBoundingClientRect().top : 0); if (MB) MB.dyEu = (h - th) / 2; }
function buscar() {
  const pubs = S.estado.pub; const lst = Object.entries(pubs).filter(([, p]) => p.st === 'ok' && !p.rm);
  sheet(`<div class="busca4-sheet"><input id="q4" placeholder="Número da casa ou nome do colega" autocomplete="off"><div id="res4"></div></div>`, (s) => {
    const q = s.querySelector('#q4'), res = s.querySelector('#res4');
    const pinta = () => { const v = q.value.trim().toLowerCase(); const n = /^\d+$/.test(v) ? +v : null; let h = '';
      if (n != null && CASAS3[n]) { const k = CASAS3[n], tk = TIPOS3[k.tipo] || {}; h += `<button data-c="${n}"><i style="background:${tk.cor}">${n}</i><span><b>Casa ${n} · ${esc(tk.nome)}</b><small>${tempoCasa(TB, k)} · ${esc((REGIOES[k.regiao] || {}).nome || '')}</small></span></button>`; }
      for (const [id, p] of lst.filter(([, p]) => !v || n != null || p.n.toLowerCase().includes(v)).slice(0, 12)) { const k = CASAS3[+p.pos] || CASAS3[0]; h += `<button data-p="${id}"><i style="background:${p.c}">${esc(pri(p.n)[0])}</i><span><b>${esc(p.n)}</b><small>casa ${k.n} · ${tempoCasa(TB, k)}</small></span></button>`; }
      for (const [rid, R] of Object.entries(REGIOES).filter(([, R]) => v && n == null && R.nome.toLowerCase().includes(v))) { const k = CASAS3.find(x => x.regiao === rid); if (k) h += `<button data-c="${k.n}"><i style="background:#5f6368">📍</i><span><b>${esc(R.nome)}</b><small>a partir da casa ${k.n}</small></span></button>`; }
      res.innerHTML = h || '<p class="peq">Nada encontrado.</p>';
      res.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { fecharSheet(); const n2 = +b.dataset.c; MB && MB.centrar(n2, .45, true, folhaAlt() / 2); MB && MB.bolha(n2, infoCasa5(CASAS3[n2]), { cor: (TIPOS3[CASAS3[n2].tipo] || {}).cor, ms: 4500, cls: 'grande' }); });
      res.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { fecharSheet(); const p = pubs[b.dataset.p]; MB && MB.centrar(+p.pos, .5, true, folhaAlt() / 2); setTimeout(() => cartaoJogador(b.dataset.p), 600); }); };
    q.oninput = pinta; pinta(); setTimeout(() => q.focus(), 200); });
}
function flashVez() { if (S.tela !== 'home' || $('#d20-4')) return; const o = document.createElement('div'); o.className = 'flashvez4'; o.innerHTML = `<b>SUA VEZ</b><span>${tipoDado() === 'bin' ? 'Dado 0 ou 1' : 'Jogue o D6'}</span>`; tela.appendChild(o); setTimeout(() => o.remove(), 1900);
  if (S.cel || S.app) banner({ ic: '🎲', cor: '#1a73e8', titulo: 'Sua vez!', texto: 'Toque para voltar ao mapa e jogar.', onClick: () => { S.app = null; S.sub = null; fecharCel(); } });
  else if (MB && S.eu) MB.centrar(+S.eu.pos, Math.max(MB.estado.k, .34), true, folhaAlt() / 2); }

let ultimoHome2 = '';
// ---------- o celular (camada que sobe sobre o mapa) ----------
function abrirCel() { S.cel = true; S.app = null; ultimoCel = ''; render(); requestAnimationFrame(() => { const c = $('#cel3'); c && c.classList.add('on'); }); }
function fecharCel() { const c = $('#cel3'); S.cel = false; S.app = null; if (c) { c.classList.remove('on'); setTimeout(() => { if (!S.cel) render(); }, 260); } else render(); }
UI.fecharCel = fecharCel;
let ultimoCel = '';
function renderCel(soAtualizar = false) {
  statusbar(); const eu = S.eu, e = S.estado; if (!eu || !e) return; papelParede();
  const C = CAPITULOS[(eu.cap || 1) - 1]; const em = eu.emprego; const d = em ? Math.round(em.desemp ?? 50) : null;
  const apps = appsDoJogador(); const dock = ['telefone', 'zap', 'banco', 'turma'];
  const html = `<div class="cel3 ${soAtualizar ? 'on' : ''}" id="cel3"><div class="puxador3" id="puxa"><i></i></div><div class="home home2 home3">
   <div class="widgets">
    <div class="widget" data-app="banco"><h4>Conta</h4><div class="num2">${S.ocultarSaldo ? 'R$ •••' : brl(eu.dinheiro)}</div><div class="peq">Patrimônio ${brl(patrimonio(eu))}</div>${dividaTotal(eu) ? `<div class="peq neg">Dívidas ${brl(dividaTotal(eu))}</div>` : ''}</div>
    <div class="widget" data-app="trabalho"><h4>Trabalho</h4>${em ? `<div style="font-weight:700">${esc(em.cargo)}</div><div class="minibar3"><i style="width:${d}%"></i></div><div class="peq">Desempenho ${d}</div>` : eu.empresa ? `<div style="font-weight:700">${esc(eu.empresa.nome)}</div>` : '<div class="peq">Sem emprego fixo</div>'}</div>
    <div class="widget largo cap3w" data-app="historia" style="--cor:${C.cor}"><h4>Capítulo ${C.n}</h4><b>${esc(C.nome)}</b><span class="peq">${esc(C.sub)}</span></div>
    <div class="widget largo attrs2">${Object.entries(ATRIB).map(([k2, [n]]) => `<div class="barra-attr"><span>${n}</span><i><b style="width:${eu.attr[k2]}%"></b></i><span>${eu.attr[k2]}</span></div>`).join('')}</div>
   </div>
   <div class="grade">${apps.filter(a => !dock.includes(a)).map(a => ICONE_APP(a)).join('')}</div></div>
   <div class="dock vidro">${dock.map(a => ICONE_APP(a, true)).join('')}</div></div>`;
  if (soAtualizar && html === ultimoCel) return; ultimoCel = html;
  conteudo.innerHTML = html;
  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); abrirApp(x.dataset.app); });
  const pux = $('#puxa'); let y0 = null; pux.onclick = () => { som('clique'); fecharCel(); };
  const cel = $('#cel3'); cel.addEventListener('touchstart', (ev) => { if (cel.querySelector('.home3').scrollTop > 0) return; y0 = ev.touches[0].clientY; }, { passive: true });
  cel.addEventListener('touchend', (ev) => { if (y0 != null && ev.changedTouches[0].clientY - y0 > 90) fecharCel(); y0 = null; });
}

const passosTut = () => TUT5[modo5()] || PASSOS_TUT_V4;
// ======================= V5: modos de jogo (vida, 1º ano, Dev Life, Logística) =======================
function usarModo5(m) { const nb = TABS5[m] || TABS5.vida; document.body.dataset.modo = m || 'vida'; if (nb === TB) return false;
  TB = nb; CASAS3 = TB.CASAS; TIPOS3 = TB.TIPOS; CAPITULOS = TB.CAPITULOS; BIFURCACOES = TB.BIFURCACOES; REGIOES = TB.REGIOES; return true; }
const fimTxt5 = () => ({ vida: { toast: '65 anos! Você chegou à aposentadoria.', fim: 'aos 65', hist: 'aos 65' }, primeiro: { toast: '25 anos! Fim da primeira fase da vida.', fim: 'aos 25', hist: 'aos 25' }, dev: { toast: 'Fim da jornada tech! Veja onde você chegou.', fim: 'ao fim da jornada', hist: 'na tecnologia' }, log: { toast: '5 anos de estrada! Hora do balanço.', fim: 'ao balanço de 5 anos', hist: 'da sua transportadora' } }[modo5()] || {});
const logoDe5 = (id, q) => q && q.lg ? imgUrl(S.c, q.lg) : null;
function chips5(eu, ng) { const m = modo5(), p = (S.estado.pub[S.pid] || {}); const din = `<button data-app="banco" class="chip4 ${eu.dinheiro < 0 ? 'neg' : ''}">💰 ${S.ocultarSaldo ? 'R$ •••' : brl(eu.dinheiro)}</button>`, tur = `<button data-app="turma" class="chip4">👥 Turma${ng ? ` <b>${ng}</b>` : ''}</button>`;
  if (m === 'primeiro') { const J = eu.jobs || {}; return din + `<button data-app="jobs" class="chip4 jobs5c">✦ Vice Jobs <b>${J.creditos || 0}</b></button><button data-app="galeria5" class="chip4">🖼 Galeria</button><button data-app="garagem" class="chip4">🚗 ${eu.carro ? esc(eu.carro.nome.split(' ').slice(0, 2).join(' ')) : 'Garagem'}</button><button data-app="vicestore" class="chip4">📱 Store</button>` + tur; }
  if (m === 'dev') { const d = eu.dev || {}; return din + `<button data-app="deck" class="chip4 deckc">&gt;_ ${esc(['Estágio', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'][d.nivel || 0])} · ${Math.round(d.xp || 0)} XP</button><button data-app="deck" data-sub="startup" class="chip4">${d.trilha === 'bigtech' ? '🚀 Big Tech' : '🏆 Melhor Dev'}</button><button data-app="deck" data-sub="rank" class="chip4">📊 Ranking</button>` + tur; }
  if (m === 'log') { const L = eu.log; if (!L) return `<button class="chip4 criar5" data-criar5>🚚 Criar minha transportadora</button>`; const est = Math.round(L.rep / 20);
    return din + `<button data-app="vicelog" class="chip4 logc" style="--lc:${L.cor}">${L.logo ? `<img src="${imgUrl(S.c, L.logo)}" alt="">` : '🚚'} ${esc(L.nome.slice(0, 16))}</button><button data-app="vicelog" data-sub="frota" class="chip4">🚛 ${L.frota.length} · ${p.cap || 0} lotes</button><button data-app="vicelog" data-sub="contratos" class="chip4">✍ ${p.ct || 0} contratos</button><button class="chip4" data-app="vicelog" data-sub="rank">${'★'.repeat(est)}${'☆'.repeat(5 - est)}</button>` + tur; }
  return din + `<button data-app="garagem" class="chip4">🚗 ${eu.carro ? esc(eu.carro.nome.split(' ').slice(0, 2).join(' ')) : 'Garagem'}</button><button data-app="imoveis" class="chip4">🏠 ${eu.morada ? (eu.morada.tipo === 'propria' ? 'Casa própria' : 'Aluguel') : 'Imóveis'}</button><button data-app="vicestore" class="chip4">📱 Vice Store</button>` + tur; }
// prévia da rota antes de rolar (só na sua vez / quando pode jogar)
let assinPrevia = '';
function previa5() { if (!MB || !S.eu || !MB.previa) return; const [pode] = podeRolar(); const a = [pode, S.eu.pos, tipoDado(), JSON.stringify(S.eu.rota || {}), S.rolando].join('|'); if (a === assinPrevia) return; assinPrevia = a;
  if (pode && !S.rolando) MB.previa(+S.eu.pos, S.eu.rota || {}, tipoDado()); else MB.limparPrevia(); }
// sala autônoma: os celulares fazem o "tique" do relógio da sala (o servidor ignora tiques repetidos)
setInterval(() => { const e = S.estado; if (!e || !S.t || !e.cfg || !e.cfg.auto || document.hidden || e.modoSala === 'fechada') return; const ult = (e.auto && e.auto.ult) || 0; if (agora() - ult < 8000) return;
  acao({ c: S.c, t: S.t, tipo: 'auto' }).then(() => S.sinc && S.sinc.agora()).catch(() => {}); }, 9000 + Math.random() * 3000);
// cartão de jogador por modo (Dev Life e Logística mostram carreira/empresa)
function cartaoJogador5(pid) { const p = S.estado.pub[pid]; if (!p) return; const c = CASAS3[+p.pos] || CASAS3[0], t = TIPOS3[c.tipo] || {}; const m = modo5(); let rows;
  if (m === 'log') rows = [['Empresa', esc(p.en || 'ainda criando')], ['Slogan', esc(p.sl || '—')], ['Frota', `${p.fr || 0} veículo(s) · até ${esc(p.fv || '')}`], ['Capacidade', `${p.cap || 0} lotes/mês`], ['Contratos', p.ct || 0], ['Reputação', `${'★'.repeat(Math.round((p.rp || 0) / 20))} (${p.rp || 0})`], ['Valor da empresa', brl(p.val || 0)]];
  else rows = [['Nível', esc(['Estagiário(a)', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'][p.nv || 0])], ['XP', p.xp || 0], ['Reputação', p.rp || 0], ['Open source', `★ ${p.os || 0}`], ['Trilha', p.tr === 'bigtech' ? '🚀 Big Tech' : '🏆 Melhor Dev'], ['Empresa', esc(p.em || (p.su ? '🚀 ' + p.su : 'procurando'))], ['Valuation', p.val ? brl(p.val) : '—'], ['Pontos', p.sc || 0]];
  const logo = logoDe5(pid, p), foto = fotoDe(pid, p);
  sheet(`<div class="jog4"><span class="av4" style="background:${p.lcor || p.c || '#888'}">${logo ? `<img src="${logo}" alt="">` : foto ? `<img src="${foto}" alt="">` : esc(pri(p.n)[0] || '?')}</span><div><h3>${esc(m === 'log' && p.en ? p.en : p.n)}${pid === S.pid ? ' (você)' : ''}</h3><div class="peq">${m === 'log' ? esc(p.n) + ' · ' : ''}${esc(tempoCasa(TB, c))} · casa ${c.n} · ${esc(t.nome || '')}</div></div></div>
    <div class="cartao4 claro4">${rows.map(([a, b]) => `<div class="lin2"><span>${a}</span><b>${b}</b></div>`).join('')}</div><button class="btn bloco" id="cent4">Mostrar no mapa</button>`, (s) => { s.querySelector('#cent4').onclick = () => { fecharSheet(); MB && MB.centrar(+p.pos, .5, true, folhaAlt() / 2); }; }); }
// tutorial por modo
const TUT5 = {
  primeiro: [['Bem-vindo(a) ao 1º ano', 'O mapa vai dos 15 aos 25 anos: escola, primeiros trampos, maioridade e primeiras escolhas. Tem mais eventos e o mapa é menor.'], ['Vice Jobs', 'No app Vice Jobs tem dezenas de empresas da cidade pedindo arte, fotos e programação. A paga depende da nota da sua entrega. Cada jogada dá 1 crédito; casas JOBS dão 2.'], ['Galeria', 'Desenhos e fotos vão para a galeria da turma e aparecem no telão. O professor dá estrelas e os colegas curtem.'], ['Dado e vez', 'Primeiro o D20 decide a ordem. No começo o dado é 0 ou 1; depois vira D6. Antes de jogar, o mapa mostra onde cada número te leva.']],
  dev: [['>_ Dev Life', 'Você vai rodar o mundo tech: de Varginha a São Paulo, Europa, EUA, Tel Aviv, Bangalore e Ásia. As casas com prédios são sedes de empresas (paródias).'], ['Duas formas de ganhar', 'Melhor Dev: XP, senioridade, reputação e open source. Big Tech: funde uma startup, capte investimento e chegue a R$ 1 bilhão de valuation. Dá para trocar no Cyberdeck.'], ['Cyberdeck', 'Seu celular virou um terminal: desafios de lógica e blocos dão XP; entrevistas viram ofertas de emprego. Cuidado com o burnout.'], ['Voos', 'As linhas amarelas tracejadas são voos. Mudar de país pede visto, ou você trabalha remoto.']],
  log: [['Vice Log', 'Você é dono(a) de uma transportadora. Todo mundo começa com uma moto ou uma van e disputa os mesmos contratos no mapa do Sudeste.'], ['Contratos e CDs', 'Casas de marca (Amazônia Prime, Mercado Livrinho, Shopii, Kurreios…) oferecem contratos. Contratar acima da capacidade gera atraso, multa e estrelas a menos.'], ['Cartas da estrada', 'Greve, chuva, Black Friday, multa, roubo de carga, diesel subindo… Cartas aleatórias mudam o jogo de todo mundo.'], ['Frota', 'No app Vice Log você compra (à vista ou financiado), vende e faz manutenção. Moto → van → VUC → truck → carreta, conforme os anos da empresa.']],
};
// lobby por modo: cartão da empresa (log) ou do modo
function lobby5() { const m = modo5(), eu = S.eu; if (m === 'log' && eu.log) { const L = eu.log; const lg = L.logo ? imgUrl(S.c, L.logo) : null;
    return `<div class="cartao vidro lobby5" style="margin-top:12px;text-align:center">${caminhaoPrevia({ fv: (L.frota[0] || {}).t || 'moto', lcor: L.cor, en: L.nome }, lg, 240)}<b style="color:${L.cor}">${esc(L.nome)}</b><p class="peq">${esc(L.slogan || '')}</p></div>`; }
  const M5 = { primeiro: '✦ Modo 1º ano: dos 15 aos 25 anos, com o app Vice Jobs.', dev: '>_ Dev Life: volta ao mundo da tecnologia. Melhor Dev ou Big Tech?', log: '🚚 Logística: você vai fundar uma transportadora.' }[m];
  return M5 ? `<p class="peq" style="text-align:center;margin-top:12px">${M5}</p>` : ''; }
// t275: o celular fica em tela cheia — se o aluno saiu da tela cheia (ou abriu sem instalar), o próximo toque no jogo volta
document.addEventListener('click', () => { if (!ehMobile || document.fullscreenElement || S.tela !== 'home' || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  try { const p = document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); p && p.catch(() => {}); } catch {} }, true);
