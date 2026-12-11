import { S, UI } from './estado.js';
import { brl, esc, ATRIB, reduzirImagem } from './api.js';
import { som, cfg, aplicarVolume, tocarToque, pararToque } from './sons.js';
const salvarCfg = aplicarVolume;
import { APPS, EXTRAS } from './icones.js';
import { BANCOS, ARQUETIPOS, APARELHOS } from '../dados/personagens.js';
import { AUDIO_META } from '../dados/audio-meta.js';
import { CASAS, CASA, TIPOS, MAPA_W, MAPA_H } from '../dados/tabuleiro.js';
import { renderPiado, renderFlash } from './social-ui.js';
import { renderJogos, pararJogo } from './minigames.js';

const $ = (s, el = document) => el.querySelector(s);
const conteudo = () => document.getElementById('conteudo');
const BASE = ['email', 'sms', 'galeria', 'notas', 'ctps', 'gov', 'piado', 'flash', 'jogos', 'vice', 'ajustes'];
export function appsDoJogador() { if (UI.apps) return UI.apps(); const arq = ARQUETIPOS.find(a => a.id === S.eu.arquetipo); return ['telefone', 'zap', 'banco', 'camera', ...BASE, ...(arq && arq.apps ? arq.apps.map(x => 'x:' + x) : [])]; }
function infoApp(id) { if (APPS2[id]) return APPS2[id]; if (id.startsWith('x:')) { const e = EXTRAS[id.slice(2)]; return { ...APPS.extra, ...e }; } if (id === 'banco') { const b = BANCOS[S.eu.banco] || BANCOS.lince; return { ...APPS.banco, nome: b.nome.replace('Banco ', ''), c1: b.cor2, c2: b.cor }; } return APPS[id]; }
function selo(id) {
  if (id === 'zap') return Object.values(S.chats).reduce((a, c) => a + (c.naoLidas || 0), 0);
  if (id === 'email') return S.emails.filter(e => !e.lido && e.pasta === 'entrada' && e.ev).length;
  if (id === 'sms') return S.sms.filter(e => !e.lido && e.ev).length;
  if (id === 'telefone') return S.recentes.filter(r => r.tipo === 'perdida' && r.hora !== 'antes' && !r.visto && r.hora.includes(':')).length;
  return 0;
}
export function ICONE_APP(id, dock = false) { const a = infoApp(id); const n = selo(id);
  return `<button class="app" data-app="${id}"><div class="icone vidro" style="--c1:${a.c1};--c2:${a.c2};position:relative">${a.svg}</div>${n ? `<span class="selo">${n}</span>` : ''}${dock ? '' : `<span>${esc(a.nome)}</span>`}</button>`; }
export function abrirApp(id) { pararJogo(); S.app = id; S.sub = null; renderApp(); }
export const cab = (titulo, cor = 'rgba(20,20,30,.55)', extra = '') => `<div class="cab-app vidro" style="background:${cor}"><button class="voltar" data-voltar>‹</button><h3>${titulo}</h3>${extra}</div>`;
let ultimo = '';
export function renderApp(soAtualizar = false) {
  if (!S.app) return UI.render();
  if (soAtualizar && (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName))) return;
  if (soAtualizar && (S.app === 'jogos' && S.sub)) return;
  const f = TELAS[S.app.startsWith('x:') ? 'extra' : S.app]; if (!f) return;
  const html = `<div class="janela" data-tela="${S.app}">${f()}</div>`;
  if (soAtualizar && html === ultimo) return; ultimo = html;
  const scroll = conteudo().querySelector('.corpo-app, .msgs'); const st = scroll ? scroll.scrollTop : 0; const noFim = scroll ? scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 60 : true;
  conteudo().innerHTML = html; S.wallDesfocar && document.querySelector('.wall').classList.add('desfocado');
  document.querySelector('.wall').classList.add('desfocado');
  const voltar = conteudo().querySelector('[data-voltar]'); if (voltar) voltar.onclick = () => { som('clique'); pararJogo(); if (S.sub) { S.sub = null; renderApp(); } else { S.app = null; UI.render(); } };
  const pos = POS[S.app.startsWith('x:') ? 'extra' : S.app]; pos && pos(conteudo());
  const sc = conteudo().querySelector('.corpo-app, .msgs'); if (sc) { if (S.app === 'zap' && S.sub && (noFim || !soAtualizar)) sc.scrollTop = sc.scrollHeight; else if (soAtualizar) sc.scrollTop = st; }
  atualizarPlayer();
}
const ini = (n) => String(n || '?').replace(/[^A-Za-zÀ-ú ]/g, '').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase() || '?';
const corDe = (n) => { let h = 0; for (const c of String(n)) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 55% 45%)`; };

// ---------------- ZAPZAP ----------------
let player = { audio: null, key: null, vel: 1 };
function audioHTML(id, key, euMandei) { const m = AUDIO_META[id] || { d: 8, w: Array(40).fill(12) };
  return `<div class="audio" data-audio="${id}" data-key="${key}"><div class="av">${euMandei ? 'EU' : '▶'}</div><button class="play">▶</button><div class="onda">${m.w.map(v => `<i style="height:${Math.max(3, Math.min(26, Math.round(v > 1 ? v : v * 26)))}px"></i>`).join('')}</div><button class="vel">${player.vel}x</button></div><span class="peq dur" style="margin-left:84px">0:${String(Math.round(m.d)).padStart(2, '0')}</span>`; }
function atualizarPlayer() {
  document.querySelectorAll('.audio').forEach(el => {
    const tocando = player.audio && player.key === el.dataset.key && !player.audio.paused; el.querySelector('.play').textContent = tocando ? '❚❚' : '▶'; el.querySelector('.vel').textContent = player.vel + 'x';
    if (player.key === el.dataset.key && player.audio) { const p = player.audio.currentTime / (player.audio.duration || 1); el.querySelectorAll('.onda i').forEach((b, i, arr) => b.classList.toggle('on', i / arr.length < p)); }
  });
}
function ligarPlayers(raiz) {
  raiz.querySelectorAll('.audio').forEach(el => {
    el.querySelector('.play').onclick = () => {
      const key = el.dataset.key, id = el.dataset.audio;
      if (player.audio && player.key === key) { if (player.audio.paused) player.audio.play(); else player.audio.pause(); atualizarPlayer(); return; }
      if (player.audio) player.audio.pause();
      const a = new Audio(`/audio/zap/${id}.mp3`); a.playbackRate = player.vel; a.preservesPitch = true; a.volume = cfg.silencioso ? 0 : Math.max(.2, cfg.volume);
      player = { audio: a, key, vel: player.vel }; window.__zapAudio = a;
      a.ontimeupdate = () => { atualizarPlayer(); const d = document.querySelector(`.audio[data-key="${key}"] + .dur`); if (d) { const s = Math.floor(a.currentTime); d.textContent = `0:${String(s).padStart(2, '0')}`; } };
      a.onended = () => { atualizarPlayer(); window.__zapTocou = (window.__zapTocou || 0) + 1; };
      a.play().catch(() => {}); atualizarPlayer();
    };
    el.querySelector('.vel').onclick = () => { player.vel = player.vel === 1 ? 1.5 : player.vel === 1.5 ? 2 : 1; if (player.audio) player.audio.playbackRate = player.vel; atualizarPlayer(); };
  });
}
function avatarChat(c) { if (c.id === 'mae' || c.papel === 'mae') return ['❤️', '#be185d']; if (c.grupo) return ['👥', '#0f766e']; if (c.desconhecido) return ['?', '#64748b']; return [ini(c.nome), corDe(c.nome)]; }
function ultimaMsg(c) { const vis = c.msgs.filter(m => !m.chegaEm || m.chegaEm <= Date.now()); const m = vis[vis.length - 1]; if (!m) return ''; const pre = m.de === 'eu' ? '✓✓ ' : c.grupo && m.de !== 'ele' && m.de !== 'ela' ? m.de + ': ' : ''; return pre + (m.audio ? '🎤 Áudio' : m.sticker ? '🖼️ Figurinha' : m.txt); }
function telaZap() {
  if (!S.sub) {
    const lista = S.ordemChats.map(id => S.chats[id]).filter(Boolean);
    return cab('Zapzap', '#0b141acc', '<span style="font-size:20px">📷 ⋮</span>') + `<div class="corpo-app" style="background:#0b141a">
     <input placeholder="🔍 Pesquisar" style="margin-bottom:10px;background:#202c33;border:0">
     ${lista.map(c => { const [a, cor] = avatarChat(c); const dig = c.msgs.some(m => m.chegaEm && m.chegaEm > Date.now()); const ult = c.msgs[c.msgs.length - 1];
      return `<button class="lista-item" data-chat="${esc(c.id)}" style="background:none"><div class="av" style="background:${cor}">${a}</div><div class="meio"><b>${esc(c.nome)}</b><span ${dig ? 'style="color:#25d366"' : ''}>${dig ? 'digitando...' : esc(ultimaMsg(c))}</span></div><div class="fim">${esc(ult ? String(ult.hora).replace('ontem ', 'ontem') : '')}${c.naoLidas ? `<br><span class="badge">${c.naoLidas}</span>` : ''}</div></button>`; }).join('')}</div>`;
  }
  const c = S.chats[S.sub]; if (!c) { S.sub = null; return telaZap(); } c.naoLidas = 0;
  const [a, cor] = avatarChat(c); const vis = c.msgs.filter(m => !m.chegaEm || m.chegaEm <= Date.now()); const digitando = vis.length < c.msgs.length;
  let dia = ''; const bolhas = vis.map((m, i) => {
    let sep = ''; const d = String(m.hora).startsWith('ontem') ? 'ONTEM' : String(m.hora).includes('dia') ? 'SEMANA PASSADA' : 'HOJE'; if (d !== dia) { dia = d; sep = `<div class="dia">${d}</div>`; }
    const eu = m.de === 'eu'; const hora = String(m.hora).replace('ontem ', '').replace('antes', '');
    const autor = c.grupo && !eu ? `<span class="autor" style="color:${corDe(m.de)}">${esc(m.de === 'ela' || m.de === 'ele' ? c.nome : m.de)}</span>` : '';
    if (m.sticker) return sep + `<div class="bolha fig ${eu ? 'eu' : 'ele'}">${m.sticker}</div>`;
    const corpo = m.audio ? audioHTML(m.audio, c.id + ':' + i, eu) : esc(m.txt);
    let ops = ''; if (m.ev && m.op) { const r = S.eu.resp[m.ev]; if (r === undefined) ops = `<div class="ops">${m.op.map((o, k) => `<button data-ev="${m.ev}" data-op="${k}">${esc(o.t)}</button>`).join('')}</div>`; }
    let resp = ''; if (m.ev && m.op && S.eu.resp[m.ev] !== undefined && m.op[S.eu.resp[m.ev]]) resp = `<div class="bolha eu">${esc(m.op[S.eu.resp[m.ev]].t)}<span class="meta">${hora} <span class="tick">✓✓</span></span></div>`;
    return sep + `<div class="bolha ${eu ? 'eu' : 'ele'}">${autor}${m.enc ? '<span class="enc">↪ Encaminhada com frequência</span>' : ''}${corpo}<span class="meta">${hora}${eu ? ' <span class="tick">✓✓</span>' : ''}</span>${ops}</div>` + resp;
  }).join('');
  if (digitando) setTimeout(() => S.app === 'zap' && S.sub === c.id && renderApp(true), 900);
  return `<div class="cab-app" style="background:#202c33"><button class="voltar" data-voltar>‹</button><div class="av" style="width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:${cor};font-weight:800">${a}</div><h3 style="font-size:16px">${esc(c.nome)}<br><span class="peq" style="font-weight:400">${digitando ? '<span style="color:#25d366">digitando...</span>' : c.grupo ? esc((c.membros || []).join(', ')) : 'online'}</span></h3><span>📹 📞</span></div>
   <div class="zap-bg" style="flex:1;display:flex;flex-direction:column;min-height:0;position:relative">${c.desconhecido ? '<div class="dia" style="background:#3b2f00">⚠️ Este número não está nos seus contatos. Cuidado com golpes.</div>' : ''}<div class="msgs">${bolhas}${digitando ? '<div class="digitando"><i></i><i></i><i></i></div>' : ''}</div>
   <div class="entrada-zap"><input id="txt-zap" placeholder="Mensagem" autocomplete="off"><button id="env-zap">➤</button></div></div>`;
}
const RESPOSTAS = ['kkkkkk', 'ok 👍', 'blz', 'tá bom ❤️', 'depois a gnt se fala', '🙏🙏', 'vdd', 'hmmm', 'sério? 😳', 'tmj'];
function posZap(r) {
  r.querySelectorAll('[data-chat]').forEach(b => b.onclick = () => { som('clique'); S.sub = b.dataset.chat; renderApp(); });
  r.querySelectorAll('[data-ev]').forEach(b => b.onclick = async () => { som('clique'); r.querySelectorAll(`[data-ev="${b.dataset.ev}"]`).forEach(x => x.disabled = true); await UI.responder(+b.dataset.ev, +b.dataset.op); renderApp(); });
  ligarPlayers(r);
  const env = r.querySelector('#env-zap'); if (env) { const c = S.chats[S.sub]; const enviar = () => { const i = r.querySelector('#txt-zap'); const t = i.value.trim(); if (!t) return; c.msgs.push({ de: 'eu', txt: t, hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }); i.value = ''; som('clique'); i.blur(); renderApp();
      if (!c.desconhecido && Math.random() < .8) { const rr = Math.random() < .3 ? { sticker: ['😂', '🥹', '🙏', '😎', '🫶'][Math.floor(Math.random() * 5)] } : { txt: RESPOSTAS[Math.floor(Math.random() * RESPOSTAS.length)] }; c.msgs.push({ de: c.grupo ? (c.membros || ['alguém'])[Math.floor(Math.random() * (c.membros || [1]).length)] : 'ele', ...rr, hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }), chegaEm: Date.now() + 2500 }); setTimeout(() => { if (S.app === 'zap' && S.sub === c.id) { renderApp(true); som('zap'); } }, 2600); } };
    env.onclick = enviar; r.querySelector('#txt-zap').onkeydown = (e) => e.key === 'Enter' && enviar(); }
}

// ---------------- TELEFONE ----------------
function telaTelefone() {
  S.recentes.forEach(r => r.visto = true);
  const contatos = [{ n: 'Mãe ❤️', t: '(35) 9 9812-4410' }, { n: S.eu.identidade.amigo, t: '(35) 9 9177-0032' }, { n: S.eu.identidade.amiga, t: '(35) 9 8840-2291' }, ...Object.entries(S.estado.pub).filter(([id, p]) => id !== S.pid && p.st === 'ok').map(([id, p]) => ({ n: p.n + ' (turma)', t: '(35) 9 ' + id.slice(0, 4).replace(/\D/g, '7') + '-' + id.slice(4, 8).replace(/\D/g, '3') }))];
  const aba = S.sub || 'recentes';
  return cab('Telefone') + `<div class="corpo-app"><div class="abas">${['recentes', 'contatos', 'teclado'].map(a => `<button class="${a === aba ? 'on' : ''}" data-aba="${a}">${a[0].toUpperCase() + a.slice(1)}</button>`).join('')}</div>
   ${aba === 'recentes' ? S.recentes.map(r => `<div class="lista-item vidro"><div class="av" style="background:${r.tipo === 'perdida' ? '#7f1d1d' : '#334155'}">${r.tipo === 'perdida' ? '↙' : r.tipo === 'feita' ? '↗' : '↙'}</div><div class="meio"><b style="${r.tipo === 'perdida' ? 'color:#f87171' : ''}">${esc(r.nome)}</b><span>${r.tipo === 'perdida' ? 'Perdida' : r.tipo === 'feita' ? 'Efetuada' : 'Recebida'}</span></div><div class="fim">${esc(r.hora)}</div></div>`).join('') : ''}
   ${aba === 'contatos' ? contatos.map(c => `<button class="lista-item vidro" data-ligar="${esc(c.n)}"><div class="av" style="background:${corDe(c.n)}">${ini(c.n)}</div><div class="meio"><b>${esc(c.n)}</b><span>${c.t}</span></div><div class="fim" style="font-size:20px">📞</div></button>`).join('') : ''}
   ${aba === 'teclado' ? `<div style="text-align:center;font-size:30px;min-height:44px;margin:16px 0" id="num"></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:0 20px">${'123456789*0#'.split('').map(k => `<button class="vidro" data-tecla="${k}" style="aspect-ratio:1;border-radius:50%;border:0;color:#fff;font-size:28px">${k}</button>`).join('')}</div><button class="btn verde bloco" data-ligar="número digitado" style="border-radius:40px">📞 Ligar</button>` : ''}</div>`;
}
function posTelefone(r) {
  r.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { S.sub = b.dataset.aba === 'recentes' ? null : b.dataset.aba; renderApp(); });
  r.querySelectorAll('[data-tecla]').forEach(b => b.onclick = () => { $('#num').textContent += b.dataset.tecla; som('clique'); });
  r.querySelectorAll('[data-ligar]').forEach(b => b.onclick = () => { const n = b.dataset.ligar === 'número digitado' ? ($('#num').textContent || '?') : b.dataset.ligar; const d = document.createElement('div'); d.className = 'chamada'; d.innerHTML = `<div class="av">${ini(n)}</div><div class="nome">${esc(n)}</div><div class="num" id="st">chamando...</div><div class="acoes"><button class="redondo verm" id="desl">✆</button></div>`; document.querySelector('.tela').appendChild(d);
    const t = setTimeout(() => { const st = d.querySelector('#st'); if (st) st.textContent = 'Caixa postal. Deixe seu recado após o sinal... 📼'; }, 4000); d.querySelector('#desl').onclick = () => { clearTimeout(t); som('desliga'); d.remove(); S.recentes.unshift({ nome: n, tipo: 'feita', hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) }); }; });
}

// ---------------- BANCO ----------------
function telaBanco() {
  const b = BANCOS[S.eu.banco] || BANCOS.lince, eu = S.eu; const sub = S.sub;
  const topo = `<div class="banco-topo" style="background:linear-gradient(160deg,${b.cor},${b.cor2})"><div style="display:flex;align-items:center;gap:10px"><button class="voltar" data-voltar>‹</button><b style="flex:1">${esc(b.nome)}</b><button class="voltar" id="olho">👁</button></div>
   <div class="peq" style="margin-top:14px;opacity:.9">Saldo disponível</div><div class="saldo" id="saldo">${S.ocultarSaldo ? 'R$ ••••' : brl(eu.dinheiro)}</div><div class="peq" style="opacity:.9">Olá, ${esc(eu.nome.split(' ')[0])} · Ag 0423 · CC ${eu.identidade.cpf.slice(0, 6).replace(/\D/g, '')}-${eu.identidade.cpf.slice(-1)}</div></div>`;
  if (sub === 'pix') { const outros = Object.entries(S.estado.pub).filter(([id, p]) => id !== S.pid && p.st === 'ok');
    return topo + `<div class="corpo-app"><h3>Área Pix 💠</h3><label class="peq">Para quem?</label><select id="pix-para">${outros.map(([id, p]) => `<option value="${id}">${esc(p.n)}</option>`).join('')}</select>
     <label class="peq" style="margin-top:10px;display:block">Valor (R$)</label><input id="pix-valor" type="number" inputmode="numeric" min="1" placeholder="0">
     <label class="peq" style="margin-top:10px;display:block">Mensagem (opcional)</label><input id="pix-desc" maxlength="40" placeholder="ex.: valeu pelo lanche">
     <button class="btn bloco verde" id="pix-env">Enviar Pix</button><p class="peq">⚠️ Confira o nome antes de confirmar. Pix não tem botão de desfazer!</p></div>`; }
  if (sub === 'caixinha') return topo + `<div class="corpo-app"><h3>Caixinha (investimento)</h3><div class="cartao vidro"><div class="peq">Guardado</div><div style="font-size:26px;font-weight:800">${brl(eu.investido)}</div><div class="peq">Rende 3% a cada dia de pagamento</div></div>
     <input id="inv-valor" type="number" inputmode="numeric" placeholder="Valor (R$)"><div style="display:flex;gap:8px"><button class="btn verde bloco" id="aplicar">Guardar</button><button class="btn sec bloco" id="resgatar">Resgatar</button></div></div>`;
  if (sub === 'divida') return topo + `<div class="corpo-app"><h3>Dívidas e cartão</h3><div class="cartao vidro"><div class="peq">Total devido</div><div style="font-size:26px;font-weight:800;color:${eu.divida ? '#fca5a5' : '#4ade80'}">${brl(eu.divida)}</div><div class="peq">Juros de 6% a cada dia de pagamento 😬</div></div>
     ${eu.divida ? `<input id="q-valor" type="number" inputmode="numeric" placeholder="Valor a pagar (vazio = tudo)"><button class="btn bloco" id="quitar">Pagar dívida</button>` : '<p>Nenhuma dívida. Parabéns! 🎉</p>'}</div>`;
  return topo + `<div class="corpo-app"><div class="atalhos">${[['pix', '💠', 'Pix'], ['caixinha', '🐷', 'Caixinha'], ['divida', '💳', 'Dívidas'], ['fianca', '⚖️', 'Fiança']].map(([k, i, n]) => `<button class="vidro" data-sub="${k}"><i>${i}</i>${n}</button>`).join('')}</div>
   <div class="cartao vidro" style="display:flex;justify-content:space-between"><div><div class="peq">Caixinha</div><b>${brl(eu.investido)}</b></div><div><div class="peq">Dívida</div><b style="color:${eu.divida ? '#fca5a5' : '#fff'}">${brl(eu.divida)}</b></div><div><div class="peq">Renda</div><b>${eu.emprego ? brl(eu.emprego.salario) : '—'}</b></div></div>
   <h4 style="margin:14px 0 4px">Extrato</h4>${(eu.extrato || []).map(x => `<div class="ext"><span>${esc(x.desc)}<br><span class="peq">${new Date(x.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span></span><span class="v ${x.valor >= 0 ? 'pos' : 'neg'}">${x.valor >= 0 ? '+' : ''}${brl(x.valor)}</span></div>`).join('')}</div>`;
}
function posBanco(r) {
  r.querySelector('#olho').onclick = () => { S.ocultarSaldo = !S.ocultarSaldo; renderApp(); };
  r.querySelectorAll('[data-sub]').forEach(b => b.onclick = async () => { som('clique'); if (b.dataset.sub === 'fianca') { if (!(S.eu.preso > 0)) return UI.banner({ ic: '⚖️', cor: '#64748b', titulo: 'Fiança', texto: 'Você não está preso(a). Continue assim! 😅' }); try { await UI.acao({ tipo: 'fianca' }); UI.toast('🔓 Fiança paga! -R$ 500'); } catch {} return; } S.sub = b.dataset.sub; renderApp(); });
  const pe = r.querySelector('#pix-env'); if (pe) pe.onclick = async () => { const v = +r.querySelector('#pix-valor').value; const para = r.querySelector('#pix-para').value; if (!para || !(v > 0)) return; const nome = S.estado.pub[para].n;
    UI.sheet(`<h3>Confirmar Pix</h3><p>Enviar <b>${brl(v)}</b> para <b>${esc(nome)}</b>?</p><button class="opcao" id="sim">✅ Confirmar</button><button class="opcao" id="nao">Cancelar</button>`, (s) => { s.querySelector('#nao').onclick = UI.fecharSheet; s.querySelector('#sim').onclick = async () => { s.querySelector('#sim').disabled = true; try { await UI.acao({ tipo: 'pix', para, valor: v, desc: r.querySelector('#pix-desc').value }); som('pix'); UI.toast(`💠 Pix enviado!\n${brl(v)} para ${nome}`, 'rgba(22,163,74,.85)'); S.sub = null; } catch {} UI.fecharSheet(); renderApp(); }; }); };
  const ap = r.querySelector('#aplicar'); if (ap) { ap.onclick = async () => { const v = +r.querySelector('#inv-valor').value; if (v > 0) { await UI.acao({ tipo: 'investir', valor: v }).catch(() => {}); som('conquista'); } }; r.querySelector('#resgatar').onclick = async () => { const v = +r.querySelector('#inv-valor').value || S.eu.investido; if (v > 0) await UI.acao({ tipo: 'resgatar', valor: v }).catch(() => {}); }; }
  const q = r.querySelector('#quitar'); if (q) q.onclick = async () => { const v = +r.querySelector('#q-valor').value || S.eu.divida; await UI.acao({ tipo: 'quitar', valor: v }).then(() => { som('conquista'); UI.toast('💳 Pagamento feito!'); }).catch(() => {}); };
}

// ---------------- E-MAIL / SMS ----------------
function telaEmail() {
  if (S.sub && S.sub.startsWith('m')) { const m = S.emails.find(e => 'm' + (e.ev || e.idx) === S.sub); if (!m) { S.sub = null; return telaEmail(); } m.lido = true; const r = m.ev && S.eu.resp[m.ev];
    return cab(esc(m.pasta === 'spam' ? 'Spam' : 'Entrada'), '#1e293bcc') + `<div class="corpo-app"><h2 style="margin:6px 0">${esc(m.titulo)}</h2><div class="lista-item" style="padding:0"><div class="av" style="background:${corDe(m.de)}">${ini(m.de)}</div><div class="meio"><b>${esc(m.de.split('<')[0])}</b><span>${esc((m.de.match(/<(.*)>/) || [, ''])[1])}</span></div><div class="fim">${esc(m.hora)}</div></div>
     ${m.pasta === 'spam' ? '<div class="cartao" style="background:#78350f88;font-size:13px">⚠️ Esta mensagem foi parar no Spam. Confira o remetente antes de clicar em qualquer coisa.</div>' : ''}
     <div class="cartao" style="background:#fff;color:#111;white-space:pre-wrap;line-height:1.5;font-size:15px">${esc(m.texto)}</div>
     ${m.op && r === undefined ? m.op.map((o, k) => `<button class="opcao" data-ev="${m.ev}" data-op="${k}">${esc(o.t)}</button>`).join('') : ''}${m.op && r !== undefined && m.op[r] ? `<p class="peq">Você respondeu: <b>${esc(m.op[r].t)}</b></p>` : ''}</div>`; }
  const pasta = S.sub === 'spam' ? 'spam' : 'entrada'; S.emails.forEach((e, i) => e.idx ??= 'x' + i);
  const lista = S.emails.filter(e => e.pasta === pasta);
  return cab('Correio') + `<div class="corpo-app"><div class="abas"><button class="${pasta === 'entrada' ? 'on' : ''}" data-pasta="entrada">📥 Entrada (${S.emails.filter(e => e.pasta === 'entrada' && !e.lido).length})</button><button class="${pasta === 'spam' ? 'on' : ''}" data-pasta="spam">🗑️ Spam (${S.emails.filter(e => e.pasta === 'spam').length})</button></div>
   ${lista.map(e => `<button class="mail-item ${e.lido ? '' : 'nl'}" data-mail="m${e.ev || e.idx}"><b>${esc(e.de.split('<')[0])}</b> <span class="peq" style="float:right">${esc(e.hora)}</span><br><span>${esc(e.titulo)}</span><br><span class="peq">${esc(String(e.texto).slice(0, 70))}...</span></button>`).join('') || '<p class="peq">Nada por aqui.</p>'}</div>`;
}
function posEmail(r) { r.querySelectorAll('[data-pasta]').forEach(b => b.onclick = () => { S.sub = b.dataset.pasta === 'spam' ? 'spam' : null; renderApp(); }); r.querySelectorAll('[data-mail]').forEach(b => b.onclick = () => { som('clique'); S.voltarPasta = S.sub; S.sub = b.dataset.mail; renderApp(); });
  r.querySelectorAll('[data-ev]').forEach(b => b.onclick = async () => { r.querySelectorAll('[data-ev]').forEach(x => x.disabled = true); await UI.responder(+b.dataset.ev, +b.dataset.op); renderApp(); }); }
function telaSms() {
  return cab('Mensagens') + `<div class="corpo-app">${S.sms.map(m => { m.lido = true; const r = m.ev && S.eu.resp[m.ev]; return `<div class="cartao vidro"><div style="display:flex;justify-content:space-between"><b>${esc(m.de)}</b><span class="peq">${esc(m.hora)}</span></div><p style="margin:6px 0;white-space:pre-wrap">${esc(m.texto || m.txt)}</p>
     ${m.op && r === undefined ? m.op.map((o, k) => `<button class="opcao" data-ev="${m.ev}" data-op="${k}">${esc(o.t)}</button>`).join('') : ''}${m.op && r !== undefined && m.op[r] ? `<p class="peq">Você: ${esc(m.op[r].t)}</p>` : ''}</div>`; }).join('')}</div>`;
}
function posSms(r) { r.querySelectorAll('[data-ev]').forEach(b => b.onclick = async () => { r.querySelectorAll(`[data-ev="${b.dataset.ev}"]`).forEach(x => x.disabled = true); await UI.responder(+b.dataset.ev, +b.dataset.op); renderApp(); }); }

// ---------------- GALERIA / CÂMERA / NOTAS ----------------
function telaGaleria() {
  const fotos = [...S.fotosLocais, ...(S.cont ? S.cont.galeria : [])];
  if (S.sub) { return cab('Foto') + `<div class="corpo-app"><img src="${S.sub}" style="width:100%;border-radius:18px"><button class="btn bloco" id="postar-foto">📸 Postar no Flashgram</button></div>`; }
  return cab('Galeria') + `<div class="corpo-app"><div class="peq" style="margin-bottom:8px">${fotos.length} itens · Álbuns: Recentes, Câmera, Zapzap</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px">${fotos.map(f => `<img src="${f}" data-foto="${f}" loading="lazy" style="width:100%;aspect-ratio:1;object-fit:cover;background:#333">`).join('')}</div></div>`;
}
function posGaleria(r) { r.querySelectorAll('[data-foto]').forEach(i => i.onclick = () => { S.sub = i.dataset.foto; renderApp(); }); const p = r.querySelector('#postar-foto'); if (p) p.onclick = () => { S.postarImagem = S.sub; S.app = 'flash'; S.sub = 'novo'; renderApp(); }; }
function telaCamera() {
  return `<div style="position:absolute;inset:0;background:#000;display:flex;flex-direction:column"><div class="cab-app"><button class="voltar" data-voltar>‹</button><h3>Câmera</h3></div><div style="flex:1;display:grid;place-items:center;color:#fff8;text-align:center;padding:30px">${S.ultimaFoto ? `<img src="${S.ultimaFoto}" style="max-width:100%;border-radius:18px">` : '📷<br>Toque no botão para fotografar'}</div>
   <div style="display:flex;justify-content:space-around;align-items:center;padding:20px 0 60px"><button class="btn sec" id="cam-gal">🖼️</button><label style="width:76px;height:76px;border-radius:50%;border:5px solid #fff;background:#fff3;display:block"><input type="file" accept="image/*" capture="environment" id="cam" style="display:none"></label><button class="btn sec" id="cam-post" ${S.ultimaFoto ? '' : 'disabled'}>Postar</button></div></div>`;
}
function posCamera(r) { r.querySelector('#cam').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const img = await reduzirImagem(f, 640, .78); S.ultimaFoto = img; S.fotosLocais.unshift(img); som('clique'); renderApp(); };
  r.querySelector('#cam-gal').onclick = () => abrirApp('galeria'); r.querySelector('#cam-post').onclick = () => { S.postarImagem = S.ultimaFoto; S.app = 'flash'; S.sub = 'novo'; renderApp(); }; }
function telaNotas() {
  const notas = notasLocais();
  if (S.sub !== null && S.sub !== undefined && notas[S.sub]) return cab('Notas', '#713f12cc') + `<div class="corpo-app"><input id="nt" value="${esc(notas[S.sub].t)}" style="font-weight:800;font-size:20px"><textarea id="nc" rows="16" style="margin-top:8px">${esc(notas[S.sub].c)}</textarea></div>`;
  return cab('Notas', '#713f12cc') + `<div class="corpo-app">${notas.map((n, i) => `<button class="mail-item" data-nota="${i}" style="background:#fef9c322"><b>${esc(n.t)}</b><br><span class="peq">${esc(n.c.slice(0, 60))}</span></button>`).join('')}<button class="btn bloco" id="nova">＋ Nova nota</button></div>`;
}
function notasLocais() { const k = 'vv-notas:' + S.c + S.pid; let n = JSON.parse(localStorage.getItem(k) || 'null'); if (!n) { n = S.cont ? S.cont.notas : []; localStorage.setItem(k, JSON.stringify(n)); } return n; }
function posNotas(r) { const k = 'vv-notas:' + S.c + S.pid; const notas = notasLocais(); r.querySelectorAll('[data-nota]').forEach(b => b.onclick = () => { S.sub = +b.dataset.nota; renderApp(); });
  const nv = r.querySelector('#nova'); if (nv) nv.onclick = () => { notas.unshift({ t: 'Nova nota', c: '' }); localStorage.setItem(k, JSON.stringify(notas)); S.sub = 0; renderApp(); };
  const nt = r.querySelector('#nt'); if (nt) { const salvar = () => { notas[S.sub] = { t: nt.value, c: r.querySelector('#nc').value }; localStorage.setItem(k, JSON.stringify(notas)); }; nt.oninput = salvar; r.querySelector('#nc').oninput = salvar; } }

// ---------------- CTPS / GOV / VICE / AJUSTES / EXTRA ----------------
function telaCtps() {
  const eu = S.eu; return cab('CTPS Digital', '#0e7490cc') + `<div class="corpo-app"><div class="cartao" style="background:linear-gradient(135deg,#0e7490,#155e75)"><div class="peq">Carteira de Trabalho Digital · Vice Brasil</div><b style="font-size:18px">${esc(eu.nome)}</b><div class="peq">CPF ${eu.identidade.cpf}</div>
   <div style="margin-top:10px">Situação: <b>${eu.emprego ? 'Empregado(a)' : eu.desemprego ? 'Seguro-desemprego (' + eu.desemprego + ' parcela(s))' : 'Sem vínculo ativo'}</b></div>${eu.negocio ? `<div>MEI/Negócio: <b>${esc(eu.negocio.nome)}</b> (nível ${eu.negocio.nivel})</div>` : ''}<div>Formação: <b>${eu.faculdade === 'formado' ? 'Ensino superior completo' : eu.faculdade === 'cursando' ? 'Superior cursando' : 'Técnico (cursando)'}</b></div></div>
   <h4>Contratos de trabalho</h4>${eu.ctps.length ? eu.ctps.map(c => `<div class="cartao vidro"><b>${esc(c.empresa)}</b><div>${esc(c.cargo)} · ${c.tipo}</div><div class="peq">Salário ${brl(c.salario)} · Admissão: ${esc(c.entrada)}${c.saida ? ' · Desligamento: ' + esc(c.saida) : ' · ATIVO'}</div></div>`).join('') : '<p class="peq">Nenhum contrato registrado ainda. Passe numa entrevista para ganhar sua primeira anotação!</p>'}
   <div class="cartao vidro peq" style="opacity:1">ℹ️ CLT: salário com desconto de INSS (8%), FGTS, 13º e seguro-desemprego. PJ: recebe sem desconto, mas sem direitos trabalhistas.</div></div>`;
}
function telaGov() { const eu = S.eu, id = eu.identidade; return `<div class="cab-app" style="background:#1351b4"><button class="voltar" data-voltar>‹</button><h3>gov<span style="color:#ffcd07">.vc</span></h3></div><div class="corpo-app" style="background:#e8f0fe;color:#0b1f4d">${UI.carteirinha ? UI.carteirinha() : ''}
   <div class="cartao" style="background:#fff">${[['Escolaridade', id.escolaridade], ['Bairro', id.bairro], ['Telefone', id.telefone], ['Conta gov.vc', 'Nível Prata 🥈'], ['Antecedentes criminais', eu.preso > 0 || (S.estado.log || []).length && eu.pos === 'P' ? 'CONSTA processo em andamento' : 'Nada consta']].map(([k, v]) => `<div style="padding:6px 0;border-bottom:1px solid #e5e7eb"><small style="color:#555">${k}</small><br><b>${esc(v)}</b></div>`).join('')}</div></div>`; }
function telaVice() {
  const eu = S.eu, e = S.estado; const arq = ARQUETIPOS.find(a => a.id === eu.arquetipo);
  const k = 900 / MAPA_W; const pts = CASAS.filter(c => c.id !== 'P');
  const svg = `<svg viewBox="0 0 900 ${Math.round(MAPA_H * k)}" style="width:100%;background:#0c4a6e;border-radius:16px">${pts.map(c => c.prox.map(p => CASA[p] && p !== 'P' ? `<line x1="${c.x * k}" y1="${c.y * k}" x2="${CASA[p].x * k}" y2="${CASA[p].y * k}" stroke="#fff5" stroke-width="4"/>` : '').join('')).join('')}
    ${pts.map(c => `<circle cx="${c.x * k}" cy="${c.y * k}" r="12" fill="${(TIPOS[c.tipo] || {}).cor || '#888'}"/>`).join('')}
    ${Object.entries(e.pub).filter(([, p]) => p.st === 'ok').map(([id, p]) => { const c = CASA[p.pos] || CASA['0']; const x = id === S.pid; return `<circle cx="${c.x * k}" cy="${c.y * k}" r="${x ? 20 : 13}" fill="${p.c}" stroke="#fff" stroke-width="${x ? 5 : 2}"/>`; }).join('')}</svg>`;
  const ranking = Object.entries(e.pub).filter(([, p]) => p.st === 'ok').map(([id, p]) => ({ id, ...p, idx: CASAS.findIndex(c => c.id === p.pos) }));
  return cab('Vice Varginha', 'linear-gradient(90deg,#ff2e88cc,#7c3aedcc)') + `<div class="corpo-app">${svg}<div class="peq" style="margin:6px 0 12px">Você está na casa <b>${esc((CASA[eu.pos] || {}).rot)} · ${esc((CASA[eu.pos] || {}).nome)}</b> · Rodada ${e.rodada} · Cenário: ${esc(e.cenario)}</div>
   <div class="cartao vidro"><b>${esc(eu.nome)}</b> — ${esc(arq.titulo)}<p style="margin:6px 0;font-size:14px">${esc(arq.hist)}</p><div class="peq">Sonho: ${esc(arq.sonho)} · Aparelho: ${esc((APARELHOS.find(a => a.id === eu.aparelho) || {}).modelo)}</div></div>
   <div class="cartao vidro">${Object.entries(ATRIB).map(([k, [n, c]]) => `<div class="barra-attr"><span>${n}</span><i><b style="width:${eu.attr[k]}%;background:${c}"></b></i><span>${eu.attr[k]}</span></div>`).join('')}<div class="peq" style="margin-top:6px">Seguidores: ${eu.seguidores} · Filhos: ${eu.filhos} · Golpes evitados: ${eu.golpes.evitou} · caídos: ${eu.golpes.caiu}</div></div>
   <h4>Turma no mapa</h4>${ranking.map(p => `<div class="lista-item vidro"><div class="av" style="background:${p.c}">${ini(p.n)}</div><div class="meio"><b>${esc(p.n)}</b><span>Casa ${esc((CASA[p.pos] || {}).rot || p.pos)}${p.preso ? ' · 🔒 preso(a)' : ''}</span></div></div>`).join('')}</div>`;
}
function telaAjustes() {
  const eu = S.eu, ap = APARELHOS.find(a => a.id === eu.aparelho);
  return cab('Ajustes') + `<div class="corpo-app"><div class="cartao vidro"><b>🔊 Sons e vibração</b><label class="peq" style="display:block;margin-top:10px">Volume: <span id="vol-v">${Math.round(cfg.volume * 100)}%</span></label><input type="range" id="vol" min="0" max="100" value="${Math.round(cfg.volume * 100)}" style="padding:0">
   <label style="display:flex;justify-content:space-between;margin-top:12px">🔕 Modo silencioso <input type="checkbox" id="sil" ${cfg.silencioso ? 'checked' : ''} style="width:auto"></label>
   <label style="display:flex;justify-content:space-between;margin-top:12px">📳 Vibrar <input type="checkbox" id="vib" ${cfg.vibrar ? 'checked' : ''} style="width:auto"></label>
   <div style="display:flex;gap:8px;margin-top:10px"><button class="btn sec" id="t-not">Testar notificação</button><button class="btn sec" id="t-toq">Ouvir toque</button></div></div>
   <div class="cartao vidro"><b>📱 Sobre o aparelho</b><div class="peq" style="margin-top:6px">Modelo: ${esc(ap.modelo)}<br>Sistema: VICE OS 26.1 (${ap.so})<br>Estado da tela: ${eu.defeitos.length ? eu.defeitos.join(', ') : 'perfeita'}<br>Número: ${esc(eu.identidade.telefone)}<br>Sala: ${S.c}</div></div>
   <button class="btn sec bloco" id="sair">Sair da sala neste aparelho</button></div>`;
}
function posAjustes(r) {
  const vol = r.querySelector('#vol'); vol.oninput = () => { cfg.volume = vol.value / 100; r.querySelector('#vol-v').textContent = vol.value + '%'; salvarCfg(); aplicarVolume(); };
  vol.onchange = () => som('push');
  r.querySelector('#sil').onchange = (e) => { cfg.silencioso = e.target.checked; salvarCfg(); aplicarVolume(); };
  r.querySelector('#vib').onchange = (e) => { cfg.vibrar = e.target.checked; salvarCfg(); };
  r.querySelector('#t-not').onclick = () => som('zap');
  r.querySelector('#t-toq').onclick = (e) => { if (e.target.dataset.on) { pararToque(); delete e.target.dataset.on; e.target.textContent = 'Ouvir toque'; } else { tocarToque((APARELHOS.find(a => a.id === S.eu.aparelho) || {}).toque || 0); e.target.dataset.on = 1; e.target.textContent = 'Parar'; } };
  r.querySelector('#sair').onclick = () => { if (confirm('Sair da sala? Você poderá voltar com o mesmo código neste aparelho.')) { localStorage.removeItem('vv:' + S.c); location.href = '/celular.html'; } };
}
function telaExtra() { const e = infoApp(S.app); return cab(esc(e.nome), `linear-gradient(90deg,${e.c1}cc,${e.c2}cc)`) + `<div class="corpo-app"><div class="cartao vidro" style="white-space:pre-wrap;line-height:1.6;font-size:15px">${esc(e.info)}</div></div>`; }

const TELAS = { zap: telaZap, telefone: telaTelefone, banco: telaBanco, email: telaEmail, sms: telaSms, galeria: telaGaleria, camera: telaCamera, notas: telaNotas, ctps: telaCtps, gov: telaGov, vice: telaVice, ajustes: telaAjustes, extra: telaExtra, piado: () => renderPiado(cab), flash: () => renderFlash(cab), jogos: () => renderJogos(cab) };
const POS = { zap: posZap, telefone: posTelefone, banco: posBanco, email: posEmail, sms: posSms, galeria: posGaleria, camera: posCamera, notas: posNotas, ajustes: posAjustes, piado: (r) => renderPiado.pos(r), flash: (r) => renderFlash.pos(r), jogos: (r) => renderJogos.pos(r) };

// extensão usada pela v2 (não altera a v1)
const APPS2 = {};
export function registrarApps(defs) { for (const [id, d] of Object.entries(defs)) { TELAS[id] = d.tela; if (d.pos) POS[id] = d.pos; if (d.icone) APPS2[id] = d.icone; } }
export { infoApp };
