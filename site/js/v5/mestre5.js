// GERADO por scripts/v5/gerar-mestre5.py a partir de js/v4/mestre4.js. Não edite à mão.
// Painel do professor v5 (modos: vida, 1º ano, Dev Life, Logística; sala autônoma; telão por modo). Base v4: Vice Maps no telão (carros e passageiros), turnos com D20, dado 0/1 → D6, bens (carro, celular, casa) + tudo da v3.
import { acao, sincronizar, esc, fotoUrl, ATRIB } from '../app/api.js';
import { desbloquear, som } from '../app/sons.js';
import { montarMapa5 } from './mapa5-ui.js';
import { TABS5, MODOS as MODOS_JOGO } from './dados/tabs5.js';
import { tempoCasa } from './mapa5-comum.js';
let TBm = TABS5.vida, TIPOS3 = TBm.TIPOS, CAPITULOS = TBm.CAPITULOS, BIFURCACOES = TBm.BIFURCACOES, FINAL = TBm.FINAL;
import { CARROS, CELULARES } from '../v4/dados/bens4.js';
import { estat4, bensDe, NOME_MODO, NOME_MORADA } from '../v4/estat4.js';
import { CARREIRAS, NIVEIS, AVULSOS } from '../v3/dados/carreiras3.js';
import { svgRede } from '../v3/estat3.js';
const estat3 = estat4;
import { CARTAS, EVENTOS_MESTRE } from '../v2/dados/cartas2.js';
import { CENARIOS, MORADIAS, CONCEITOS } from '../v2/dados/conteudo2.js';
import { LIGACOES } from '../dados/ligacoes.js';
import { AUDIOS } from '../dados/audios.js';
import { PERFIS as PERFIS_SOCIAL } from '../dados/social.js';
import { estatisticas, resumoJogador, csvTurma, porquesDe, CATS, PERFIS, brl, TIPO_EMPREGO, VIA, nomeArq } from '../v2/estat2.js';
import { patrimonio, dividaTotal, perfilDominante, idade } from '../v2/regras.js';

const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const M = { c: null, t: null, estado: null, jog: {}, feed: [], aba: 'turma', sel: null, alvo: 'todos', offset: 0, sinc: null, ord: 'pl', mapa: null, tickIt: null };
window.__M = M;
const agora = () => Date.now() + M.offset;
const ativos = () => Object.values(M.jog).filter(j => j.status === 'ok' && !j.removido);
const nomeDe = (pid) => (M.jog[pid] || {}).nome || '?';
const ini = (n) => String(n || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
function toast(txt, ms = 3500) { const d = document.createElement('div'); d.textContent = txt; $('#toasts').appendChild(d); setTimeout(() => d.remove(), ms); }
async function A(dados, ok) {
  try { const r = await acao({ c: M.c, t: M.t, ...dados }); if (ok) toast(ok); M.sinc && M.sinc.agora(); return r; }
  catch (e) { toast('Não deu: ' + e.message, 5000); throw e; }
}
const avatar = (j, tam = 56) => `<div class="av" style="width:${tam}px;height:${tam}px;background-color:${j.cor};${j.fotoV ? `background-image:url(${fotoUrl(M.c, j.id, j.fotoV)})` : ''}">${j.fotoV ? '' : ini(j.nome)}</div>`;
const URL_ALUNO = '/c'; // /c abre a v5
const MODOS = { lobby: 'Aguardando', aula: 'Aula ao vivo', livre: 'Livre (assíncrono)', pausada: 'Pausada', fechada: 'Encerrada' };

// ---------------- início ----------------
function telaInicio(msg = '') {
  app.innerHTML = `<div class="inicio"><div>
   <div class="marca">Vice<br>Varginha</div><p style="margin:10px 0 0;font-size:17px">O Jogo da Vida · finanças, vida e escolhas · <b>painel do professor</b></p>
   <div class="duas">
    <div class="cx"><h3>Nova sala</h3>
      <label>Turma</label><input id="turma" placeholder="Ex.: 2º Técnico em Administração">
      ${blocoCriar5()}
      <div class="g2"><div><label>Jogadas por dia (modo livre)</label><input id="en" type="number" min="1" max="40" value="6"></div><div><label>Tempo da rodada na aula (s)</label><input id="tr" type="number" min="20" max="600" value="90"></div></div>
      <button class="b p" id="criar" style="width:100%;margin-top:12px;padding:12px">Criar sala</button>
      <p class="peq">Gera um código para os alunos entrarem pelo celular e um PIN para você retomar a sala em outro computador.</p></div>
    <div class="cx"><h3>Retomar sala</h3>
      <label>Código da sala</label><input id="rc" maxlength="5" style="text-transform:uppercase">
      <label>PIN do professor</label><input id="rp" maxlength="4" inputmode="numeric">
      <button class="b" id="retomar" style="width:100%;margin-top:12px;padding:12px">Retomar</button>
      <p class="peq">A sala fica salva no servidor. Os alunos continuam de onde pararam.</p></div>
   </div><p class="neg" style="text-align:center">${esc(msg)}</p>
   <p class="peq" style="text-align:center">Prática Profissional Empreendedora · E. E. Deputado Domingos de Figueiredo · versões anteriores: <a href="/v4/mestre">v4</a> · <a href="/v3/mestre">v3</a> · <a href="/v2/mestre">v2</a> · <a href="/v1/mestre">v1</a></p></div></div>`;
  $('#criar').onclick = async () => { desbloquear(); try {
    const r = await acao({ tipo: 'criarSala', v: 5, modo: (document.querySelector('[name=modo5]:checked') || {}).value || 'vida', serie: +$('#serie5').value, autonomo: $('#auto5').value || null, turma: $('#turma').value, energiaDia: +$('#en').value, tempoRodada: +$('#tr').value });
    salvar(r.codigo, r.token); toast(`Sala ${r.codigo} criada. PIN do professor: ${r.pin}. Anote!`, 15000); iniciar(); } catch (e) { telaInicio(e.message); } };
  $('#retomar').onclick = async () => { desbloquear(); try { const c = $('#rc').value.trim().toUpperCase(); const r = await acao({ tipo: 'retomar', c, pin: $('#rp').value.trim() }); salvar(c, r.token); iniciar(); } catch (e) { telaInicio(e.message); } };
}
function salvar(c, t) { M.c = c; M.t = t; localStorage.setItem('vv5-mestre', JSON.stringify({ c, t })); history.replaceState(null, '', '?c=' + c); }

// ---------------- layout ----------------
function iniciar() {
  app.innerHTML = `<div class="topo" id="topo"></div><div class="corpo"><div class="esq"><div class="mapa-box" id="mapa"></div><div class="ticker-m3" id="ticker3"></div><button class="b proj3" id="proj3" title="Tela cheia com o tabuleiro para projetar">Projetar tabuleiro</button></div>
    <div class="dir"><div class="abas" id="abas"></div><div class="aba" id="aba"></div></div></div>`;
  M.mapa = null; M.criarMapa = () => montarMapa5($('#mapa'), { B: TBm, logos: (id, q) => logoM(id), minimapa: false, pubs: {}, escala: 1.5, kInicial: .1, folga: 0, fotos: (id) => { const j = M.jog[id]; return j && j.fotoV ? fotoUrl(M.c, id, j.fotoV) : null; }, onCasa: (c) => { const aqui = ativos().filter(j => +j.pos === c.n); const T = TIPOS3[c.tipo] || {}; M.mapa.bolha(c.n, `<b>Casa ${c.n} · ${esc(T.nome || '')}</b> · ${tempoCasa(TBm, c)}${aqui.length ? '<br>' + aqui.map(j => esc(j.nome)).join(', ') : ''}`, { cor: '#202124', ms: 4000 }); if (aqui.length === 1) abrirJogador(aqui[0].id); }, onCarro: (pid) => abrirJogador(pid) });
 $('#mapa').addEventListener('pointerdown', () => { M.mapaMexeu = true; clearTimeout(M.mexT); M.mexT = setTimeout(() => M.mapaMexeu = false, 20000); });
  $('#proj3').onclick = () => { document.body.classList.toggle('projetor'); $('#proj3').textContent = document.body.classList.contains('projetor') ? 'Voltar ao painel' : 'Projetar tabuleiro'; setTimeout(() => M.mapa && M.mapa.verTudo(), 80); };
  document.body.addEventListener('click', () => desbloquear(), { once: true });
  M.sinc = sincronizar({ c: M.c, t: M.t, intervalo: 1500, aoReceber, aoErro: (e) => { if (e.status === 404 || e.status === 403) { localStorage.removeItem('vv5-mestre'); telaInicio('Sala não encontrada ou acesso negado.'); } } });
  clearInterval(M.tickIt); M.tickIt = setInterval(() => { if (M.estado && M.estado.modoSala === 'aula') acao({ c: M.c, t: M.t, tipo: 'tick' }).catch(() => {}); renderTempo(); }, 5000);
  setInterval(() => { renderTempo(); renderFila4(); }, 1000);
}
let primeira = true;
function aoReceber(d) {
  M.offset = d.agora - Date.now();
  if (d.estado) { if (d.estado.v !== 5) { const v = d.estado.v || 1; localStorage.setItem(v >= 2 ? 'vv' + v + '-mestre' : 'vv-mestre', JSON.stringify({ c: M.c, t: M.t })); localStorage.removeItem('vv5-mestre'); location.href = `/v${v}/mestre?c=` + M.c; return; } M.estado = d.estado; garantirMapa5(); }
  for (const j of d.jogadores || []) { const novo = !M.jog[j.id] || (M.jog[j.id].status !== 'ok' && j.status === 'ok'); M.jog[j.id] = j; if (novo && j.status === 'ok' && !primeira) toast(`${j.nome} entrou no jogo`); }
  for (const ev of d.ev || []) { const x = ev.dados; x.evId = +ev.id; x.ts = x.ts || Date.now(); if (M.feed.some(r => r.evId === x.evId)) continue; M.feed.unshift(x);
    if (!primeira && x.tipo === 'resposta' && M.aba !== 'feed') toast(`${nomeDe(x.pid)} · ${x.titulo}: ${x.resposta}`);
    eventoNoMapa(x, !primeira); eventoNoMapa4(x, !primeira); }
  M.feed.length = Math.min(M.feed.length, 400);
  if (!M.estado) return;
  primeira = false;
  if (M.estado.modoSala === 'fechada' && !M.vistoFechada) { M.vistoFechada = true; M.aba = 'estat'; }
  renderTopo(); renderMapa(); renderFila4(); renderTelao5(); renderAbas(); renderAba(true); if (M.sel) renderGaveta(true);
}

// ---------------- topo ----------------
let topoAnt = '';
function renderTopo() {
  const e = M.estado; const m = e.modoSala || 'lobby'; const url = location.origin + URL_ALUNO + '?c=' + M.c;
  const h = `<span class="logo">Vice<br>Varginha</span><span class="cod" id="cod" title="Mostrar QR para os alunos">${M.c}</span>
   <span><span class="selo ${m}">${MODOS[m]}</span><br><span class="peq" style="color:#cbd5e1">${esc(e.turma || 'sem turma')} · ${ativos().length} jogando · ${esc(location.host)}${URL_ALUNO}</span></span>
   <span class="rodada" id="rodada"></span><span class="esp"></span>
   <span class="modo">${m === 'fechada' ? `<button class="b" data-m="reabrir">Reabrir sala</button>` : `
    <button class="b ${m === 'aula' ? 'on' : ''}" data-m="aula" title="Todos jogam juntos, em rodadas">Aula ao vivo</button>
    <button class="b ${m === 'livre' ? 'on' : ''}" data-m="livre" title="Cada um joga no seu tempo, com energia diária">Liberar (livre)</button>
    <button class="b ${m === 'pausada' ? 'on' : ''}" data-m="pausada">Pausar</button>
    <button class="b r" data-m="fechar">Encerrar</button>`}</span>`;
  if (h === topoAnt) return; topoAnt = h; $('#topo').innerHTML = h; renderTempo();
  $('#cod').onclick = () => mostrarQR(url);
  $('#topo').querySelectorAll('[data-m]').forEach(b => b.onclick = async () => { const v = b.dataset.m;
    if (v === 'fechar') { if (!confirm('Encerrar a sala? Ninguém mais joga, e as estatísticas finais ficam prontas. Dá para reabrir depois.')) return; await A({ tipo: 'fechar' }, 'Sala encerrada'); M.aba = 'estat'; return; }
    if (v === 'reabrir') { await A({ tipo: 'reabrir' }, 'Sala reaberta no modo livre'); M.vistoFechada = false; return; }
    await A({ tipo: 'modoSala', modo: v }, v === 'aula' ? 'Aula ao vivo: rodadas começando' : v === 'livre' ? 'Sala liberada: cada um joga no seu tempo' : 'Jogo pausado'); });
}
function renderTempo() {
  const el = $('#rodada'); if (!el || !M.estado) return; const e = M.estado;
  if (e.modoSala === 'aula' && (e.cfg || {}).turnos !== 'livre') { const T = TURNO(); el.innerHTML = T.fase === 'jogo' ? `Rodada <b>${T.rodada || 1}</b> · vez de <b>${esc(pri4(nomeDe(T.ordem[T.vez])))}</b> <button class="b peq" id="prox" style="margin-left:6px">Pular a vez</button>` : T.fase === 'ordem' ? 'D20 em andamento' : ''; const p = $('#prox'); if (p) p.onclick = () => A({ tipo: 'pularVez' }, 'Vez pulada'); return; }
  if (e.modoSala === 'aula') { const fim = (e.rodadaIni || 0) + (e.cfg.tempoRodada || 90) * 1000; const s = Math.max(0, Math.round((fim - agora()) / 1000)); const at = ativos(); const jog = at.filter(j => (e.rolaram || []).includes(j.id)).length;
    el.innerHTML = `Rodada <b>${e.rodada || 0}</b> · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} · ${jog}/${at.length} jogaram <button class="b peq" id="prox" style="margin-left:6px">Próxima rodada</button>`;
    $('#prox').onclick = () => A({ tipo: 'proximaRodada' }, 'Nova rodada');
  } else if (e.modoSala === 'livre') el.innerHTML = `<span style="font-size:16px">${e.cfg.energiaDia} jogadas por dia por aluno</span>`;
  else el.innerHTML = '';
}
function mostrarQR(url) {
  const d = document.createElement('div'); d.className = 'qr';
  d.innerHTML = `<div><img src="https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&data=${encodeURIComponent(url)}" width="420" height="420" style="border-radius:14px;background:#fff" alt="QR code"><div class="cod">${M.c}</div><div style="font-size:24px">${esc(url)}</div>
   <p style="color:#cbd5e1">Abra no celular, toque em “Instalar” (ou “Adicionar à tela inicial”) para jogar em tela cheia.<br>PIN do professor: ${esc(M.estado.pin || '')} · clique para fechar</p></div>`;
  d.onclick = () => d.remove(); document.body.appendChild(d);
}

// ---------------- mapa ----------------
function renderMapa() { renderMapa3(); }

// ---------------- abas ----------------
const ABAS = { modo5: 'Modo', turma: 'Turma', turnos: 'Turnos e dado', bens: 'Bens', vida: 'Vida coletiva', carreiras: 'Carreiras', rede: 'Rede', capitulos: 'Capítulos', feed: 'Ao vivo', economia: 'Economia', cartas: 'Cartas', falar: 'Mensagens', estat: 'Estatísticas', ajustes: 'Ajustes' };
const VIVAS = ['turma', 'feed', 'estat', 'turnos', 'bens', 'modo5'];
function renderAbas() {
  const h = Object.entries(ABAS).map(([k, v]) => `<button class="${M.aba === k ? 'on' : ''}" data-aba="${k}">${v}${k === 'feed' ? ` <span class="peq" style="color:inherit">(${M.feed.filter(f => f.tipo === 'resposta').length})</span>` : ''}</button>`).join('');
  if ($('#abas').innerHTML === h) return; $('#abas').innerHTML = h;
  $('#abas').querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { M.aba = b.dataset.aba; renderAbas(); renderAba(); });
}
let abaAnt = '', abaNome = '';
function renderAba(soAtualizar = false) {
  const el = $('#aba'); if (!el) return;
  if (soAtualizar && abaNome === M.aba && !VIVAS.includes(M.aba)) return;
  if (soAtualizar && el.contains(document.activeElement) && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  const h = TELAS[M.aba](); if (soAtualizar && h === abaAnt && abaNome === M.aba) return;
  const rol = el.scrollTop; el.innerHTML = h; abaAnt = h; if (abaNome === M.aba) el.scrollTop = rol; abaNome = M.aba;
  POS[M.aba] && POS[M.aba](el);
}
const selAlvo = (id = 'alvo') => `<select id="${id}"><option value="todos">Toda a turma</option>${ativos().map(j => `<option value="${j.id}" ${M.alvo === j.id ? 'selected' : ''}>${esc(j.nome)}</option>`).join('')}</select>`;
const ligaAlvo = (el, id = 'alvo') => { const s = el.querySelector('#' + id); if (s) { s.value = M.alvo; if (!s.value) s.value = 'todos'; s.onchange = () => M.alvo = s.value; } };

// Turma
function telaTurma() {
  const js = ativos().map(j => ({ j, r: resumoJogador(j) })); const e = M.estado;
  const ord = { pl: (a, b) => b.r.pl - a.r.pl, nome: (a, b) => a.r.nome.localeCompare(b.r.nome), casa: (a, b) => b.r.casa - a.r.casa, div: (a, b) => b.r.div - a.r.div, score: (a, b) => a.r.score - b.r.score }[M.ord] || (() => 0);
  js.sort(ord);
  const esperando = Object.values(M.jog).filter(j => j.status !== 'ok' && !j.removido);
  if (!js.length) return `<div class="cx"><h3>Ninguém entrou ainda</h3><p>Projete o código (clique nele lá em cima) e peça para os alunos abrirem <b>${esc(location.host)}${URL_ALUNO}</b> no celular.</p>${esperando.length ? `<p class="peq">${esperando.length} criando o personagem agora…</p>` : ''}
    ${e.modoSala === 'lobby' ? `<div class="aviso">Quando todos entrarem, escolha <b>Aula ao vivo</b> (rodadas juntos) ou <b>Liberar</b> (cada um joga no seu tempo até você encerrar).</div>` : ''}</div>`;
  return `${e.modoSala === 'lobby' ? `<div class="aviso">${js.length} aluno(s) prontos${esperando.length ? `, ${esperando.length} criando personagem` : ''}. Escolha <b>Aula ao vivo</b> ou <b>Liberar</b> no topo para começar.</div>` : ''}
   <table><thead><tr><th data-o="nome">Aluno</th><th data-o="casa">Casa</th><th data-o="pl">Patrimônio</th><th data-o="div">Dívidas</th><th data-o="score">Score</th><th>Trabalho</th><th>Perfil</th></tr></thead><tbody>
   ${js.map(({ j, r }) => `<tr class="j" data-pid="${j.id}"><td><span class="bolinha" style="background:${j.cor}"></span>${esc(r.nome)}${j.pendente ? '<span class="tag esp">decidindo</span>' : ''}${r.neg ? '<span class="tag neg">negativado</span>' : ''}${r.chegou ? '<span class="tag ok">chegou</span>' : ''}${e.modoSala === 'aula' && (e.rolaram || []).includes(j.id) ? '<span class="tag">jogou</span>' : ''}</td>
     <td class="num">${r.casa} <span class="peq">${r.idade}a</span></td><td class="num ${r.pl < 0 ? 'neg' : ''}">${brl(r.pl)}</td><td class="num ${r.div > 0 ? 'neg' : ''}">${r.div ? brl(r.div) : '—'}</td><td class="num">${r.score}</td>
     <td>${esc(r.emprego)}</td><td>${esc(r.perfil)}</td></tr>`).join('')}</tbody></table>
   ${esperando.length ? `<p class="peq">${esperando.length} criando o personagem…</p>` : ''}<p class="peq">Clique num aluno para ver tudo e agir só com ele. Clique no cabeçalho para ordenar.</p>`;
}
function posTurma(el) { el.querySelectorAll('tr.j').forEach(tr => tr.onclick = () => abrirJogador(tr.dataset.pid)); el.querySelectorAll('[data-o]').forEach(th => th.onclick = () => { M.ord = th.dataset.o; renderAba(); }); }

// Feed ao vivo
function telaFeed() {
  const hora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const it = M.feed.filter(f => ['resposta', 'jogada', 'coletivo', 'capitulo'].includes(f.tipo)).slice(0, 150);
  return `<div class="cx feed"><h3>Ao vivo</h3>${it.length ? it.map(f => f.tipo === 'jogada'
    ? `<div><span class="q">${hora(f.ts)}</span><b>${esc(nomeDe(f.pid))}</b> tirou ${f.dado} e foi para a casa ${f.para} <span class="peq">(${esc((TIPOS3[f.tipoCasa] || {}).nome || f.tipoCasa || '')}${f.idade != null ? ' · ' + idadeM(f) : ''})</span></div>`
    : f.tipo === 'coletivo' ? `<div><span class="q">${hora(f.ts)}</span>🎉 <b>${esc(f.n)}</b>: ${esc(f.col)} · ${f.convidados} convidados</div>`
    : f.tipo === 'capitulo' ? `<div><span class="q">${hora(f.ts)}</span><b>${esc(nomeDe(f.pid))}</b> entrou no capítulo ${f.n}: ${esc(f.nome)}</div>`
    : `<div><span class="q">${hora(f.ts)}</span><b>${esc(nomeDe(f.pid))}</b> · ${esc(f.titulo)}: <i>${esc(f.resposta)}</i>${f.golpe ? ' <span class="tag neg">golpe</span>' : ''}</div>`).join('') : '<p class="peq">As jogadas e respostas aparecem aqui assim que acontecem.</p>'}</div>`;
}

// Economia
function telaEconomia() {
  const ec = M.estado.econ || {};
  return `<div class="cx"><h3>Economia de Vice Varginha</h3><div class="num-grande"><div><b>${ec.inflacao}%</b><span>inflação ao mês</span></div><div><b>${ec.selic}%</b><span>Selic ao ano</span></div><div><b>${esc((CENARIOS[ec.cenario] || {}).nome || ec.cenario)}</b><span>cenário</span></div><div><b>${((ec.indice || 1) * 100 - 100).toFixed(1)}%</b><span>preços desde o início</span></div></div>
    <p class="peq">Cada mudança vira notícia no Piado, aparece no celular e mexe nas contas de todo mundo no mesmo instante.</p></div>
   <div class="cx"><h3>Acontecimentos</h3><div class="g2">${EVENTOS_MESTRE.map(e => `<button class="b" data-ev="${e.id}" title="${esc(e.txt)}">${esc(e.tit)}</button>`).join('')}</div></div>
   <div class="cx"><h3>Ajuste fino</h3><div class="g3"><label>Inflação (% ao mês)<input id="ei" type="number" step="0.1" value="${ec.inflacao}"></label><label>Selic (% ao ano)<input id="es" type="number" step="0.25" value="${ec.selic}"></label>
     <label>Cenário<select id="ec">${Object.entries(CENARIOS).map(([k, v]) => `<option value="${k}" ${k === ec.cenario ? 'selected' : ''}>${esc(v.nome)}</option>`).join('')}</select></label></div>
     <button class="b p" id="eok" style="margin-top:8px">Aplicar e anunciar</button></div>
   <div class="cx"><h3>Histórico</h3>${(ec.hist || []).slice().reverse().slice(0, 12).map(h => `<div class="peq">${new Date(h.ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · <b>${esc(h.tit)}</b> · inflação ${h.inflacao}% · Selic ${h.selic}%</div>`).join('') || '<p class="peq">Nenhuma mudança ainda.</p>'}</div>`;
}
function posEconomia(el) {
  el.querySelectorAll('[data-ev]').forEach(b => b.onclick = async () => { await A({ tipo: 'econ', evento: b.dataset.ev }, 'Anunciado para a turma'); renderAba(); });
  el.querySelector('#eok').onclick = async () => { await A({ tipo: 'econ', inflacao: +el.querySelector('#ei').value, selic: +el.querySelector('#es').value, cenario: el.querySelector('#ec').value }, 'Economia atualizada'); renderAba(); };
}

// Cartas e perguntas
const NOME_DECK = { carta: 'Cartas dos bairros', vida: 'Vida', familia: 'Família', imprevisto: 'Imprevistos', banco: 'Banco e crédito', golpe: 'Golpes', social: 'Redes sociais', empreender: 'Empreender', aposta: 'Apostas' };
function telaCartas() {
  return `<div class="cx"><div class="lin"><b>Para:</b> ${selAlvo()}</div>
    <h4>Telas especiais (abrem no celular)</h4><div class="lin"><button class="b" data-esp="vagas">Vagas de emprego</button><button class="b" data-esp="faculdade">SiSU / ProUni / FIES / particular</button><button class="b" data-esp="moradia">Moradia</button><button class="b" data-esp="loja">Oferta de loja</button></div>
    <h4>Sortear do baralho</h4><div class="lin">${Object.keys(CARTAS).map(d => `<button class="b peq" data-deck="${d}">${NOME_DECK[d] || d}</button>`).join('')}</div></div>
   <div class="cx"><h3>Pergunta do professor</h3><textarea id="pq" rows="2" placeholder="Ex.: Se você recebesse R$ 1.000 hoje, o que faria primeiro?"></textarea>
    <div class="g2" style="margin-top:6px">${[1, 2, 3, 4].map(i => `<input id="po${i}" placeholder="Opção ${i}${i > 2 ? ' (opcional)' : ''}">`).join('')}</div><button class="b p" id="penv" style="margin-top:8px">Enviar pergunta</button>
    <p class="peq">A resposta de cada aluno aparece em “Ao vivo”.</p></div>
   <div class="cx"><h3>Escolher uma carta</h3><select id="fdeck"><option value="">Todos os baralhos</option>${Object.keys(CARTAS).map(d => `<option value="${d}" ${M.fdeck === d ? 'selected' : ''}>${NOME_DECK[d] || d}</option>`).join('')}</select>
    <div class="lista-cartas" style="margin-top:8px">${Object.entries(CARTAS).filter(([d]) => !M.fdeck || d === M.fdeck).flatMap(([d, l]) => l.map(c => `<div class="carta-m"><span class="peq">${NOME_DECK[d] || d}${c.b ? ' · ' + esc((BAIRRO[c.b] || {}).nome || c.b) : ''}</span><b>${esc(c.tit)}</b>${esc(String(c.txt).slice(0, 110))}${String(c.txt).length > 110 ? '…' : ''}<br><button class="b peq" data-carta="${c.id}">Enviar</button></div>`)).join('')}</div></div>`;
}
function posCartas(el) {
  ligaAlvo(el); const alvo = () => el.querySelector('#alvo').value;
  el.querySelectorAll('[data-esp]').forEach(b => b.onclick = () => A({ tipo: 'carta2', alvo: alvo(), id: b.dataset.esp }, 'Enviado'));
  el.querySelectorAll('[data-deck]').forEach(b => b.onclick = () => A({ tipo: 'carta2', alvo: alvo(), deck: b.dataset.deck }, 'Carta sorteada e enviada'));
  el.querySelectorAll('[data-carta]').forEach(b => b.onclick = () => A({ tipo: 'carta2', alvo: alvo(), id: b.dataset.carta }, 'Carta enviada'));
  el.querySelector('#fdeck').onchange = (e) => { M.fdeck = e.target.value; renderAba(); };
  el.querySelector('#penv').onclick = async () => { await A({ tipo: 'pergunta', alvo: alvo(), texto: el.querySelector('#pq').value.trim(), op: [1, 2, 3, 4].map(i => el.querySelector('#po' + i).value.trim()) }, 'Pergunta enviada'); el.querySelector('#pq').value = ''; };
}

// Mensagens, ligações, áudios e posts
function telaFalar() {
  return `<div class="cx"><div class="lin"><b>Para:</b> ${selAlvo()}</div></div>
   <div class="cx"><h3>Mensagem</h3><div class="g2"><select id="mc"><option value="zap">Zapzap</option><option value="push">Notificação</option><option value="email">E-mail</option><option value="sms">SMS</option><option value="cobranca">Cobrança</option></select>
     <input id="md" placeholder="De (ex.: mae, chefe, Banco Lince)"></div><input id="mt" placeholder="Título (e-mail e notificação)" style="width:100%;margin-top:6px"><textarea id="mx" rows="3" placeholder="Texto. {nome} vira o nome do aluno." style="margin-top:6px"></textarea>
     <label class="peq"><input type="checkbox" id="mo"> com opções Sim / Não (resposta aparece em “Ao vivo”)</label><br><button class="b p" id="menv" style="margin-top:6px">Enviar</button></div>
   <div class="cx"><h3>Post nas redes da cidade</h3><div class="g2"><select id="rapp"><option value="piado">Piado</option><option value="flash">Flashgram</option></select><select id="rperf"><option value="">Perfil próprio (nome abaixo)</option>${Object.entries(PERFIS_SOCIAL).map(([k, p]) => `<option value="${k}">${esc(p.nome)}</option>`).join('')}</select></div>
     <input id="rnome" placeholder="Nome (se perfil próprio)" style="width:100%;margin-top:6px"><textarea id="rtx" rows="2" placeholder="Texto do post" style="margin-top:6px"></textarea><button class="b p" id="renv" style="margin-top:6px">Publicar</button></div>
   <div class="cx"><h3>Ligações gravadas</h3><select id="lsel" style="width:100%">${LIGACOES.map(l => `<option value="${l.id}">${esc(l.quem)} · ${esc(l.texto.slice(0, 70))}…</option>`).join('')}</select><button class="b" id="lenv" style="margin-top:6px">Ligar</button></div>
   <div class="cx"><h3>Áudio no Zapzap</h3><select id="asel" style="width:100%">${AUDIOS.map(a => `<option value="${a.id}">${esc(a.papel)} · ${esc(a.txt.slice(0, 80))}</option>`).join('')}</select><button class="b" id="aenv" style="margin-top:6px">Enviar áudio</button></div>
   <div class="cx"><h3>Dinheiro e atributos</h3><div class="lin"><input id="dv" type="number" value="500" style="width:110px"><input id="dm" placeholder="Motivo (ex.: prêmio da dinâmica)" style="flex:1"><button class="b v" id="dmais">Dar</button><button class="b r" id="dmenos">Tirar</button></div>
     <div class="lin" style="margin-top:8px"><select id="ak">${Object.entries(ATRIB).map(([k, [n]]) => `<option value="${k}">${n}</option>`).join('')}</select><input id="av" type="number" value="5" style="width:80px"><button class="b" id="aok">Aplicar</button></div></div>`;
}
function posFalar(el) {
  ligaAlvo(el); const alvo = () => el.querySelector('#alvo').value; const v = (id) => el.querySelector(id).value;
  el.querySelector('#menv').onclick = () => { const canal = v('#mc'), de = v('#md') || 'Vice Varginha';
    A({ tipo: 'mensagem', alvo: alvo(), canal, de, nome: canal === 'zap' && !['mae', 'pai', 'chefe', 'amigo', 'crush', 'turma', 'familia'].includes(de) ? de : undefined, app: v('#mt') || de, titulo: v('#mt'), texto: v('#mx'), op: el.querySelector('#mo').checked ? [{ t: 'Sim' }, { t: 'Não' }] : null }, 'Mensagem enviada'); };
  el.querySelector('#renv').onclick = () => { const p = v('#rperf'); if (!v('#rtx').trim()) return toast('Escreva o texto do post'); A({ tipo: 'postar', app: v('#rapp'), perfil: p || undefined, nome: v('#rnome') || 'Professor', texto: v('#rtx') }, 'Publicado'); };
  el.querySelector('#lenv').onclick = () => A({ tipo: 'ligar', alvo: alvo(), id: v('#lsel') }, 'Ligando…');
  el.querySelector('#aenv').onclick = () => A({ tipo: 'audio', alvo: alvo(), id: v('#asel') }, 'Áudio enviado');
  el.querySelector('#dmais').onclick = () => A({ tipo: 'dinheiro', alvo: alvo(), valor: Math.abs(+v('#dv')), motivo: v('#dm') || 'Prêmio do professor' }, 'Feito');
  el.querySelector('#dmenos').onclick = () => A({ tipo: 'dinheiro', alvo: alvo(), valor: -Math.abs(+v('#dv')), motivo: v('#dm') || 'Ajuste do professor' }, 'Feito');
  el.querySelector('#aok').onclick = () => A({ tipo: 'atributos', alvo: alvo(), ef: { [v('#ak')]: +v('#av') }, motivo: 'Evento do professor' }, 'Aplicado');
}

// Estatísticas
const barra = (rot, val, max, txt, cls = '') => `<div class="barra"><span>${esc(rot)}</span><span class="t"><i class="${cls}" style="width:${max ? Math.max(1, Math.abs(val) / max * 100) : 0}%"></i></span><span class="v">${txt ?? val}</span></div>`;
function telaEstat() {
  const S = estatisticas(Object.values(M.jog)); if (!S.n) return '<div class="cx"><p>Ainda não há alunos jogando.</p></div>';
  const fech = M.estado.modoSala === 'fechada';
  const maxP = Math.max(...Object.values(S.perfis), 1);
  const ent = Object.entries(S.livro).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]); const sai = Object.entries(S.livro).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  const maxL = Math.max(...Object.values(S.livro).map(Math.abs), 1);
  return `${fech ? '<div class="aviso"><b>Sala encerrada.</b> Estes são os números finais. Use “Apresentar” para projetar a conversa com a turma.</div>' : ''}
   <div class="lin" style="margin-bottom:10px"><button class="b p" id="rel">Apresentar resultados</button><button class="b" id="csv">Baixar planilha (CSV)</button><span class="peq">A planilha traz uma linha por aluno: patrimônio, dívidas, perfil, respostas e o “porquê”.</span></div>
   <div class="num-grande" style="margin-bottom:12px"><div><b>${S.n}</b><span>alunos · ${S.chegaram} chegaram ao fim</span></div><div><b>${brl(S.pl.mediana)}</b><span>patrimônio mediano</span></div><div><b class="neg">${brl(S.juros)}</b><span>pagos em juros pela turma</span></div><div><b class="pos">${brl(S.rend)}</b><span>recebidos de rendimentos</span></div>
    <div><b>${S.comDivida}</b><span>terminaram com dívida</span></div><div><b>${S.negativados}</b><span>com nome negativado</span></div><div><b>${S.comReserva}</b><span>com reserva de 3 meses</span></div><div><b>${S.golpes.caiu}/${S.golpes.caiu + S.golpes.evitou}</b><span>golpes que funcionaram</span></div></div>
   ${(() => { const B = estat4(Object.values(M.jog), M.estado).bens; return `<div class="cx"><h3>Carro, celular e casa</h3><div class="num-grande"><div><b>${B.n - B.semCarro}</b><span>com veículo</span></div><div><b>${B.morada.propria || 0}</b><span>casa própria</span></div><div><b>${B.imoveis}</b><span>imóveis comprados</span></div><div><b class="neg">${brl(B.jurosAFrente)}</b><span>juros contratados em bens</span></div></div><p class="peq">Detalhes na aba Bens.</p></div>`; })()}
   <div class="cx"><h3>Perfis da turma</h3>${Object.entries(S.perfis).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra((PERFIS[k] || {}).nome || k, n, maxP, n)).join('')}<p class="peq">Montado com as perguntas de perfil e com cada decisão tomada no jogo.</p></div>
   <div class="cx"><h3>Para onde foi o dinheiro da turma</h3><h4>Entradas</h4>${ent.map(([k, v]) => barra(CATS[k] || k, v, maxL, brl(v), 'pos')).join('')}<h4>Saídas</h4>${sai.map(([k, v]) => barra(CATS[k] || k, v, maxL, brl(v), 'neg')).join('')}</div>
   <div class="cx"><h3>Ranking de patrimônio</h3><table><tr><th>#</th><th>Aluno</th><th>Patrimônio</th><th>Perfil</th><th>Felic.</th></tr>${S.ranking.map((r, i) => `<tr class="j" data-pid="${r.id}"><td>${i + 1}</td><td>${esc(r.nome)}</td><td class="num ${r.pl < 0 ? 'neg' : ''}">${brl(r.pl)}</td><td>${esc(r.perfil)}</td><td class="num">${r.attr.fel || 0}</td></tr>`).join('')}</table></div>
   <div class="cx"><h3>Trabalho, estudo e vida</h3><div class="g2"><div><h4>Trabalho</h4>${Object.entries(S.emprego).map(([k, n]) => barra(TIPO_EMPREGO[k] || k, n, S.n, n)).join('')}</div>
     <div><h4>Moradia</h4>${Object.entries(S.moradia).map(([k, n]) => barra(k, n, S.n, n)).join('')}<h4>Relacionamento</h4>${Object.entries(S.relacao).map(([k, n]) => barra(k, n, S.n, n)).join('')}<p class="peq">${S.filhos} filho(s) na turma.</p></div></div>
     <h4>Estudo</h4><p>${S.educ.fizeramEnem} fizeram o Enem (média ${S.educ.enemMedia || '—'}) · ${S.educ.formados} se formaram</p>${Object.entries(S.educ.vias).map(([k, n]) => barra(VIA[k] || k, n, S.n, n)).join('') || '<p class="peq">Ninguém está cursando agora.</p>'}</div>
   <div class="cx"><h3>Decisões que dividiram a turma</h3>${S.decisoes.map(d => { const mx = Math.max(...Object.values(d.ops)); return `<h4>${esc(d.tit)} <span class="peq">(${d.tot} vezes)</span></h4>${Object.entries(d.ops).sort((a, b) => b[1] - a[1]).map(([t, n]) => barra(t, n, mx, n)).join('')}`; }).join('') || '<p class="peq">Ainda poucas decisões.</p>'}</div>
   <div class="cx"><h3>Respostas de perfil</h3>${S.perguntas.filter(q => q.tot).map(q => { const mx = Math.max(...q.op.map(o => o.n), 1); return `<h4>${esc(q.t)} <span class="peq">(${q.tot})</span></h4>${q.op.map(o => barra(o.t, o.n, mx, o.n)).join('')}`; }).join('') || '<p class="peq">Ainda sem respostas.</p>'}</div>`;
}
function posEstat(el) {
  const rel = el.querySelector('#rel'); if (rel) rel.onclick = () => window.open('/v5/relatorio?c=' + M.c, '_blank');
  const csv = el.querySelector('#csv'); if (csv) csv.onclick = () => { const blob = new Blob([csvTurma(Object.values(M.jog))], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `vice-varginha-${M.c}-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
  el.querySelectorAll('tr.j').forEach(tr => tr.onclick = () => abrirJogador(tr.dataset.pid));
}

// Ajustes
function telaAjustes() {
  const e = M.estado; const c = e.cfg || {};
  return `<div class="cx"><h3>Regras da sala</h3><div class="g2"><label>Jogadas por dia, por aluno (modo livre)<input id="cen" type="number" min="1" max="40" value="${c.energiaDia}"></label><label>Tempo de cada rodada na aula (segundos)<input id="ctr" type="number" min="20" max="600" value="${c.tempoRodada}"></label></div>
    <label class="peq" style="display:block;margin-top:8px"><input type="checkbox" id="cae" ${c.autoEventos !== false ? 'checked' : ''}> Eventos automáticos (ligações, mensagens de amigos, malha fina)</label>
    <button class="b p" id="cok" style="margin-top:8px">Salvar</button></div>
   <div class="cx"><h3>Energia</h3><p>No modo livre cada aluno tem ${c.energiaDia} jogadas por dia (horário de Brasília). A energia volta à meia-noite.</p><button class="b" id="ren">Devolver energia de todos agora</button></div>
   <div class="cx"><h3>Acesso</h3><p>Alunos: <b>${esc(location.host)}${URL_ALUNO}</b> · código <b>${M.c}</b><br>PIN do professor (para retomar em outro computador): <b>${esc(e.pin || '')}</b></p>
    <p class="peq">Se um aluno trocar de celular, ele toca em “Já tenho personagem” e digita o nome e o código de volta que aparece no próprio jogo. Você também vê o código de volta na ficha do aluno.</p>
    <button class="b" id="sair">Sair deste painel</button></div>`;
}
function posAjustes(el) {
  el.querySelector('#cok').onclick = () => A({ tipo: 'cfg', energiaDia: +el.querySelector('#cen').value, tempoRodada: +el.querySelector('#ctr').value, autoEventos: el.querySelector('#cae').checked }, 'Salvo');
  el.querySelector('#ren').onclick = () => A({ tipo: 'energia', alvo: 'todos' }, 'Energia devolvida');
  el.querySelector('#sair').onclick = () => { localStorage.removeItem('vv5-mestre'); location.href = '/mestre'; };
}
const TELAS = { turma: telaTurma, feed: telaFeed, economia: telaEconomia, cartas: telaCartas, falar: telaFalar, estat: telaEstat, ajustes: telaAjustes };
const POS = { turma: posTurma, economia: posEconomia, cartas: posCartas, falar: posFalar, estat: posEstat, ajustes: posAjustes };

// ---------------- ficha do aluno (gaveta) ----------------
function abrirJogador(pid) { M.sel = pid; M.alvo = pid; renderGaveta(); }
let gavAnt = '';
function renderGaveta(soAtualizar = false) {
  const j = M.jog[M.sel]; let g = $('.gaveta'); if (!j) { g && g.remove(); return; }
  if (soAtualizar && g && g.contains(document.activeElement) && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
  const r = resumoJogador(j); const p = perfilDominante(j);
  const h = `<button class="b fechar" id="gx">Fechar</button><div class="cab-j">${avatar(j)}<div><h2 style="font-size:30px">${esc(j.nome)}</h2><div class="peq">${esc(r.arq)} · ${r.idade} anos · casa ${r.casa} · código de volta <b>${esc(j.codigoVolta || '')}</b></div></div></div>
   <div class="kv"><div>Patrimônio <b class="${r.pl < 0 ? 'neg' : ''}">${brl(r.pl)}</b></div><div>Na conta <b>${brl(r.din)}</b></div><div>Investido <b>${brl(r.inv)}</b></div><div>Dívidas <b class="${r.div ? 'neg' : ''}">${brl(r.div)}</b></div>
    <div>Score <b>${r.score}${r.neg ? ' · negativado' : ''}</b></div><div>Trabalho <b>${esc(r.emprego)}${r.sal ? ' · ' + brl(r.sal) : ''}</b></div><div>Moradia <b>${esc(r.moradia)}</b></div><div>Relação <b>${esc(r.relacao)} · ${r.filhos} filho(s)</b></div>
    <div>Enem <b>${r.enem ?? '—'}</b></div><div>Curso <b>${esc(r.curso)}</b></div><div>Juros pagos <b class="neg">${brl(r.juros)}</b></div><div>Rendimentos <b class="pos">${brl(r.rend)}</b></div>
    ${Object.entries(ATRIB).map(([k, [n]]) => `<div>${n} <b>${(j.attr || {})[k] ?? '—'}</b></div>`).join('')}<div>Seguidores <b>${r.seg}</b></div></div>
   <h4>Perfil: ${esc(p.nome)}${p.seg ? ' · ' + esc(p.seg.nome) : ''}</h4><p class="peq">${esc(p.txt || '')}</p>
   ${j.pendente ? `<div class="aviso">Decidindo agora: <b>${esc(j.pendente.tit || '')}</b> <button class="b peq" id="gpend">Destravar</button></div>` : ''}
   <h4>Ações rápidas</h4><div class="lin"><button class="b v peq" data-din="500">+ R$ 500</button><button class="b r peq" data-din="-500">− R$ 500</button><button class="b peq" id="gen">Devolver energia</button>
    <select id="gdeck">${Object.keys(CARTAS).map(d => `<option value="${d}">${NOME_DECK[d] || d}</option>`).join('')}<option value="vagas">Vagas</option><option value="faculdade">Faculdade</option><option value="moradia">Moradia</option><option value="loja">Loja</option></select><button class="b peq" id="gcarta">Enviar carta</button></div>
   <div class="lin" style="margin-top:6px"><select id="gvaga">${Object.entries(CARREIRAS).map(([k, c]) => `<option value="c:${k}">${esc(c.nome)}</option>`).join('')}${Object.entries(AVULSOS).map(([k, a]) => `<option value="a:${k}">${esc(a.nome)}</option>`).join('')}</select><select id="gniv">${NIVEIS.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select><button class="b peq" id="gcon">Contratar</button>${j.emprego && j.emprego.carreira ? '<button class="b v peq" id="gprom">Promover</button>' : ''}<button class="b r peq" id="gdem">Demitir</button></div>
   <div class="lin" style="margin-top:6px">${COLS.map(([k, n]) => `<button class="b peq" data-gcol="${k}">${n}</button>`).join('')}</div>
   <div class="lin" style="margin-top:6px"><input id="gcasa" type="number" min="0" max="${FINAL}" value="${r.casa}" style="width:80px"><button class="b peq" id="gmov">Mover para a casa</button><label class="peq"><input type="checkbox" id="gmovef"> com efeito da casa</label></div>
   ${blocoBens4(j)}<h4>Por que está assim</h4><ul class="porques">${porquesDe(j).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
   <h4>Últimas decisões</h4>${(j.decisoes || []).slice(-8).reverse().map(d => `<div class="peq">Mês ${d.m} · <b>${esc(d.tit)}</b>: ${esc(d.t)}${d.d ? ` <span class="${d.d < 0 ? 'neg' : 'pos'}">${brl(d.d)}</span>` : ''}</div>`).join('') || '<p class="peq">Nenhuma ainda.</p>'}
   <h4>Conceitos que já apareceram (${(j.conceitos || []).length})</h4><p class="peq">${(j.conceitos || []).map(c => esc((CONCEITOS[c] || {}).t || c)).join(' · ') || '—'}</p>`;
  if (soAtualizar && h === gavAnt) return; gavAnt = h;
  if (!g) { g = document.createElement('div'); g.className = 'gaveta'; document.body.appendChild(g); }
  const rol = g.scrollTop; g.innerHTML = h; g.scrollTop = rol;
  $('#gx').onclick = () => { M.sel = null; g.remove(); gavAnt = ''; };
  g.querySelectorAll('[data-din]').forEach(b => b.onclick = () => A({ tipo: 'dinheiro', alvo: j.id, valor: +b.dataset.din, motivo: +b.dataset.din > 0 ? 'Prêmio do professor' : 'Ajuste do professor' }, 'Feito'));
  $('#gen').onclick = () => A({ tipo: 'energia', alvo: j.id }, 'Energia devolvida');
  $('#gcarta').onclick = () => { const d = $('#gdeck').value; A(['vagas', 'faculdade', 'moradia', 'loja'].includes(d) ? { tipo: 'carta2', alvo: j.id, id: d } : { tipo: 'carta2', alvo: j.id, deck: d }, 'Enviada'); };
  $('#gcon').onclick = () => { const [t, k] = $('#gvaga').value.split(':'); A({ tipo: 'contratar', pid: j.id, ...(t === 'c' ? { car: k, nivel: +$('#gniv').value } : { avulso: k }) }, 'Contratado(a)'); };
  const gpr = $('#gprom'); if (gpr) gpr.onclick = () => A({ tipo: 'promover', pid: j.id }, 'Promovido(a)');
  g.querySelectorAll('[data-gcol]').forEach(b => b.onclick = () => A({ tipo: 'coletivo', pid: j.id, col: b.dataset.gcol }, 'Convite enviado para a turma'));
  $('#gdem').onclick = () => confirm(`Demitir ${j.nome}?`) && A({ tipo: 'demitir', pid: j.id }, 'Demitido(a)');
  $('#gmov').onclick = () => A({ tipo: 'mover', pid: j.id, casa: +$('#gcasa').value, efeito: $('#gmovef').checked }, 'Movido(a)');
  posBens4(g, j); const gp = $('#gpend'); if (gp) gp.onclick = () => A({ tipo: 'limparPendente', pid: j.id }, 'Destravado');
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && M.sel) { M.sel = null; const g = $('.gaveta'); g && g.remove(); gavAnt = ''; } });


// ======================= V3: vida coletiva, carreiras, rede, capítulos =======================
const COLS = [['filho', '🍼 Chá de bebê'], ['casamento', '💍 Casamento'], ['aniversario', '🎂 Aniversário'], ['formatura', '🎓 Formatura'], ['vaquinha', '🙏 Vaquinha'], ['inauguracao', '🏪 Inauguração'], ['aposentadoria', '🎉 Aposentadoria']];
const DIRETOR = ['Desligado', 'Calmo', 'Normal', 'Agitado'];
function telaVida() {
  const e = M.estado; const cfg = e.cfg || {}; const js = ativos();
  return `<div class="cx"><h3>Diretor de eventos</h3><p class="peq">Sorteia acontecimentos para cada aluno depois das jogadas e solta notícias da cidade de tempos em tempos.</p>
    <div class="lin">${DIRETOR.map((n, i) => `<button class="b ${+(cfg.diretor ?? 2) === i ? 'on' : ''}" data-dir="${i}">${n}</button>`).join('')}</div></div>
   <div class="cx"><h3>Evento da turma inteira</h3><p class="peq">Alguém teve bebê, casou, faz aniversário? Todos recebem o convite no celular e decidem o presente. O dinheiro vai de verdade de um para o outro.</p>
    <div class="lin"><select id="colp">${js.map(j => `<option value="${j.id}">${esc(j.nome)}</option>`).join('')}</select>${COLS.map(([k, n]) => `<button class="b peq" data-col="${k}">${n}</button>`).join('')}</div></div>
   <div class="cx"><h3>Vice Notícias (cidade)</h3><p class="peq">Um acontecimento na cidade que mexe com todo mundo: enchente, greve, vagas novas, apagão…</p><button class="b" id="cid">Sortear notícia agora</button>
    ${(e.cidade || []).slice(0, 6).map(c => `<div class="peq">${new Date(c.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} · <b>${esc(c.tit)}</b></div>`).join('')}</div>
   <div class="cx"><h3>Cena de história</h3><p class="peq">Um trecho narrado que aparece como carta no celular. Bom para abrir a aula ou fazer a turma pensar.</p>
    <div class="lin"><b>Para:</b> ${selAlvo('calvo')}</div><input id="ctit" placeholder="Título (ex.: Dez anos depois)" style="width:100%;margin-top:6px"><textarea id="ctxt" rows="3" placeholder="Texto da cena" style="margin-top:6px"></textarea>
    <div class="g2" style="margin-top:6px"><input id="cop1" placeholder="Botão 1 (ex.: Seguir em frente)"><input id="cop2" placeholder="Botão 2 (opcional)"></div><button class="b p" id="cenv" style="margin-top:8px">Enviar cena</button></div>
   <div class="cx"><h3>Últimas festas e vaquinhas</h3>${(e.coletivos || []).slice(0, 10).map(c => `<div class="lin" style="justify-content:space-between"><span>${esc(c.ic)} <b>${esc(c.nome)}</b> de ${esc(c.n)}</span><span class="peq">${(c.pres || []).filter(p => p.v > 0).length} presentes · ${brl(c.total || 0)}</span></div>`).join('') || '<p class="peq">Nenhuma ainda.</p>'}</div>`;
}
function posVida(el) {
  el.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => A({ tipo: 'diretor', nivel: +b.dataset.dir }, 'Diretor: ' + DIRETOR[+b.dataset.dir]).then(() => renderAba()));
  el.querySelectorAll('[data-col]').forEach(b => b.onclick = () => { const pid = el.querySelector('#colp').value; if (!pid) return; A({ tipo: 'coletivo', pid, col: b.dataset.col }, 'Convite enviado para a turma'); });
  el.querySelector('#cid').onclick = () => A({ tipo: 'cidade' }, 'Notícia publicada').then(() => setTimeout(renderAba, 800));
  ligaAlvo(el, 'calvo');
  el.querySelector('#cenv').onclick = () => { const texto = el.querySelector('#ctxt').value.trim(); if (!texto) return toast('Escreva a cena.'); A({ tipo: 'cena', alvo: el.querySelector('#calvo').value, titulo: el.querySelector('#ctit').value, texto, op1: el.querySelector('#cop1').value, op2: el.querySelector('#cop2').value }, 'Cena enviada'); };
}
function telaCarreiras() {
  const js = ativos().slice().sort((a, b) => ((b.emprego || {}).salario || 0) - ((a.emprego || {}).salario || 0));
  return `<div class="cx"><h3>Trabalho da turma</h3><table><thead><tr><th>Aluno</th><th>Cargo</th><th>Nível</th><th>Desempenho</th><th>Salário</th><th>INSS</th><th></th></tr></thead><tbody>
   ${js.map(j => { const e = j.emprego; const d = e ? Math.round(e.desemp ?? 50) : null; return `<tr><td><span class="bolinha" style="background:${j.cor}"></span>${esc(j.nome)}</td><td>${e ? esc(e.cargo) + `<div class="peq">${esc(e.empresa)}</div>` : j.empresa ? 'Dono(a): ' + esc(j.empresa.nome) : '<span class="peq">sem trabalho fixo</span>'}</td>
     <td>${e && e.carreira ? NIVEIS[e.nivel] : e && e.publico ? 'Servidor' : '—'}</td><td>${d != null ? `<span class="barrinha"><i style="width:${d}%;background:${d >= 70 ? '#15803d' : d >= 45 ? '#ca8a04' : '#b91c1c'}"></i></span> ${d}` : '—'}</td><td class="num">${e ? brl(e.salario) : '—'}</td><td class="num">${Math.floor((j.inssMeses || 0) / 12)}a</td>
     <td class="lin">${e && e.carreira ? `<button class="b peq v" data-prom="${j.id}">Promover</button>` : ''}${e ? `<button class="b peq r" data-dem="${j.id}">Demitir</button>` : ''}</td></tr>`; }).join('')}</tbody></table>
   <p class="peq">Promoção automática: desempenho 70+, 18 meses no nível e a formação exigida. As tarefas do app Trabalho sobem o desempenho.</p></div>
   <div class="cx"><h3>Contratar</h3><div class="lin"><select id="kp">${ativos().map(j => `<option value="${j.id}">${esc(j.nome)}</option>`).join('')}</select><select id="kc">${Object.entries(CARREIRAS).map(([k, c]) => `<option value="c:${k}">${esc(c.nome)}</option>`).join('')}${Object.entries(AVULSOS).map(([k, a]) => `<option value="a:${k}">${esc(a.nome)}</option>`).join('')}</select>
    <select id="kn">${NIVEIS.map((n, i) => `<option value="${i}">${n}</option>`).join('')}</select><button class="b p" id="kok">Contratar</button></div></div>`;
}
function posCarreiras(el) {
  el.querySelectorAll('[data-prom]').forEach(b => b.onclick = () => A({ tipo: 'promover', pid: b.dataset.prom }, 'Promovido(a)'));
  el.querySelectorAll('[data-dem]').forEach(b => b.onclick = () => confirm(`Demitir ${nomeDe(b.dataset.dem)}?`) && A({ tipo: 'demitir', pid: b.dataset.dem }, 'Demitido(a)'));
  el.querySelector('#kok').onclick = () => { const [t, k] = el.querySelector('#kc').value.split(':'); A({ tipo: 'contratar', pid: el.querySelector('#kp').value, ...(t === 'c' ? { car: k, nivel: +el.querySelector('#kn').value } : { avulso: k }) }, 'Contratado(a)'); };
}
function telaRede() {
  const X = estat3(Object.values(M.jog), M.estado); const it = (M.estado.interacoes || []).slice(0, 40);
  const hora = (ts) => new Date(ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return `<div class="cx"><h3>Rede da turma</h3>${svgRede(Object.values(M.jog), { fotoDe: (j) => j.fotoV ? fotoUrl(M.c, j.id, j.fotoV) : null })}<p class="peq">Linha verde: amizade (presentes, Pix, empréstimo pago, curtidas). Linha vermelha: atrito (cobrança, calote, juizado). Bolinha maior: mais amizades.</p></div>
   <div class="cx"><h3>Números</h3><div class="num-grande"><div><b>${brl(X.presentes)}</b><span>em presentes</span></div><div><b>${X.emprestimos.n}</b><span>empréstimos entre colegas · ${brl(X.emprestimos.v)}</span></div><div><b>${X.emprestimos.pagos}</b><span>pagos em dia</span></div><div><b>${X.emprestimos.juizado}</b><span>foram ao juizado</span></div><div><b>${X.empresas}</b><span>empresas · ${X.funcTurma} colegas contratados</span></div></div></div>
   <div class="cx"><h3>Ao vivo: o que um fez com o outro</h3>${it.map(i => `<div><span class="peq">${hora(i.ts)}</span> <b>${esc(i.an || '')}</b> ${esc(i.txt || i.tipo)}${i.bn ? ` → <b>${esc(i.bn)}</b>` : ''}${i.v ? ` <span class="peq">${brl(i.v)}</span>` : ''}</div>`).join('') || '<p class="peq">Ainda ninguém interagiu.</p>'}</div>`;
}
function posRede(el) { el.querySelectorAll('[data-pid]').forEach(g => g.onclick = () => abrirJogador(g.dataset.pid)); }
function telaCapitulos() {
  const X = estat3(Object.values(M.jog), M.estado); const mx = Math.max(1, ...X.caps);
  return `<div class="cx"><h3>Em que fase da vida a turma está</h3>${CAPITULOS.map((C, i) => barra(`${C.n}. ${C.nome} (${C.sub})`, X.caps[i], mx, X.caps[i])).join('')}</div>
   <div class="cx"><h3>Encruzilhadas</h3>${Object.entries(BIFURCACOES).map(([f, b]) => `<h4>${esc(b.tit)}</h4>${barra(b.op[0], X.forks[f][0], X.n, X.forks[f][0])}${barra(b.op[1], X.forks[f][1], X.n, X.forks[f][1])}`).join('')}</div>
   <div class="cx"><h3>Epílogos (aos 65)</h3>${X.epilogos.map(e => `<div class="lin" style="justify-content:space-between"><b>${esc(e.nome)}</b><span>${esc(e.tit)}</span></div>`).join('') || '<p class="peq">Ninguém chegou aos 65 ainda.</p>'}</div>`;
}
TELAS.modo5 = telaModo5; POS.modo5 = posModo5; TELAS.turnos = telaTurnos; POS.turnos = posTurnos; TELAS.bens = telaBens; POS.bens = posBens; TELAS.vida = telaVida; POS.vida = posVida; TELAS.carreiras = telaCarreiras; POS.carreiras = posCarreiras; TELAS.rede = telaRede; POS.rede = posRede; TELAS.capitulos = telaCapitulos;
VIVAS.push('rede', 'capitulos', 'carreiras');

// ---------- mapa protagonista: animação das jogadas e balões ----------
const posMestre = {}; let fila3 = Promise.resolve();
function eventoNoMapa(x, novo) {
  if (!novo || !M.mapa) return; const j = M.jog[x.pid];
  if (x.tipo === 'jogada' && x.cam && x.cam.length) { if (posDesenhada[x.pid] != null && posMestre[x.pid] == null) posMestre[x.pid] = posDesenhada[x.pid];
    fila3 = fila3.then(() => M.mapa.andar(x.cam, x.pid, { seguir: document.body.classList.contains('projetor') && !M.mapaMexeu, passo: x.cam.length <= 2 ? 650 : 260 })).then(() => { delete posMestre[x.pid]; renderMapa3(); const T = TIPOS3[x.tipoCasa] || {}; M.mapa.bolha(x.para, `<b>${esc(nomeDe(x.pid).split(' ')[0])}</b> ${esc(T.nome || '')} · ${idadeM(x)}`, { cor: T.cor || '#111827', ms: 4200 }); tickerAdd(`${nomeDe(x.pid)} tirou ${x.dado} e foi para ${T.nome || 'a casa ' + x.para} (${idadeM(x)})`); }); return; }
  if (x.tipo === 'coletivo' && j) { const C = COLS.find(c => c[0] === x.col); M.mapa.bolha(+j.pos, `<b>${esc(C ? C[1] : x.col)}</b> de ${esc(j.nome.split(' ')[0])}<br>${x.convidados} convidados`, { cor: '#db2777', ms: 9000, cls: 'festa' }); tickerAdd(`${C ? C[1] : x.col} de ${j.nome}: a turma toda foi convidada`); som('push'); }
  if (x.tipo === 'capitulo' && j) { const C = CAPITULOS[x.n - 1]; M.mapa.bolha(+j.pos, `<b>Capítulo ${x.n}</b> ${esc(C.nome)}`, { cor: C.cor, ms: 6000 }); tickerAdd(`${j.nome} entrou no capítulo ${x.n}: ${C.nome}`); }
}
function tickerAdd(t) { const el = $('#ticker3'); if (!el) return; const d = document.createElement('div'); d.textContent = t; el.prepend(d); while (el.children.length > 6) el.lastChild.remove(); }
const posDesenhada = {}; let assinM3 = '';
function renderMapa3() { if (!M.mapa) return; const pub = (M.estado && M.estado.pub) || {}; const pubs = {};
  for (const j of ativos()) { const q = pub[j.id] || {}; pubs[j.id] = { ...q, st: 'ok', pos: posMestre[j.id] != null ? posMestre[j.id] : String(j.pos), c: j.cor, n: j.nome, fi: j.filhos || 0, rel: j.relacao, foto: j.fotoV }; }
  { const T = TURNO(); if (M.estado && M.estado.modoSala === 'aula' && (M.estado.cfg || {}).turnos !== 'livre' && T.fase === 'jogo' && pubs[T.ordem[T.vez]]) pubs[T.ordem[T.vez]].vez = 1; }
  const a = JSON.stringify(pubs); if (a === assinM3) return; assinM3 = a; for (const [id, p] of Object.entries(pubs)) posDesenhada[id] = p.pos; M.mapa.desenhar(pubs, null); }


// ======================= V4: Vice Maps no telão, turnos (D20 → fila), bens =======================
const TURNO = () => (M.estado && M.estado.turno) || { fase: 'lobby', ordem: [], d20: {}, empate: [] };
const CFG4 = () => (M.estado && M.estado.cfg) || {};
const pri4 = (n) => String(n || '?').split(' ')[0];
const brl4 = (v) => brl(Math.round(v || 0));
const NOME_FASE = { lobby: 'Esperando a aula começar', ordem: 'D20: decidindo a ordem', jogo: 'Um de cada vez' };
const ICONE_CASA_BEM = { concessionaria: '🚗 Concessionária', lojacel: '📱 Loja de celular', imobiliaria: '🏠 Imobiliária', oficina: '🔧 Oficina', cnh: '🪪 Autoescola' };
function d20SVG4(v = '', cls = '') {
  return `<svg class="d20m ${cls}" viewBox="-60 -60 120 120"><defs><linearGradient id="d20g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8ff7"/><stop offset="1" stop-color="#1a4fb8"/></linearGradient></defs>
   <polygon points="0,-56 48.5,-28 48.5,28 0,56 -48.5,28 -48.5,-28" fill="url(#d20g)" stroke="#0b2a66" stroke-width="3"/>
   <polygon points="0,-30 26,15 -26,15" fill="#ffffff22" stroke="#cfe0ff" stroke-width="2"/>
   <path d="M0,-56 L0,-30 M48.5,-28 L0,-30 M48.5,-28 L26,15 M48.5,28 L26,15 M0,56 L26,15 M0,56 L-26,15 M-48.5,28 L-26,15 M-48.5,-28 L-26,15 M-48.5,-28 L0,-30" stroke="#cfe0ff88" stroke-width="2" fill="none"/>
   <text y="10" text-anchor="middle" font-family="Roboto,Arial" font-weight="900" font-size="${String(v).length > 1 ? 30 : 34}" fill="#fff">${v}</text></svg>`;
}
// fila e vez em cima do mapa (painel e telão)
function renderFila4() {
  const el = $('#fila4'); if (!el || !M.estado) return; const T = TURNO(); const e = M.estado;
  if (e.modoSala !== 'aula' || (CFG4().turnos === 'livre')) { el.innerHTML = e.modoSala === 'aula' ? '<div class="f4-tit">Jogo livre: cada um joga no seu ritmo</div>' : ''; el.classList.toggle('on', e.modoSala === 'aula'); return; }
  el.classList.add('on');
  if (T.fase === 'ordem') { const giraram = Object.keys(T.d20 || {}).length; const at = ativos();
    el.innerHTML = `<div class="f4-tit">🎲 D20 para decidir a ordem · ${giraram}/${at.length} giraram${(T.empate || []).length ? ` · <b class="emp">empate: ${T.empate.map(nomeDe).map(pri4).join(', ')} giram de novo</b>` : ''}</div>
     <div class="f4-av">${at.map(j => { const v = (T.d20 || {})[j.id]; const ult = v ? v[v.length - 1] : null; return `<span class="f4-p ${ult ? 'ok' : ''}">${avatar(j, 40)}<i>${ult ?? '…'}</i><small>${esc(pri4(j.nome))}</small></span>`; }).join('')}</div>`; return; }
  if (T.fase !== 'jogo') { el.innerHTML = ''; return; }
  const atual = T.ordem[T.vez]; const lim = CFG4().timeoutVez || 0; const s = lim ? Math.max(0, Math.round((T.desde + lim * 1000 * (T.jogou ? 2 : 1) - agora()) / 1000)) : null;
  const ord = T.ordem.map((pid, i) => [pid, i]).filter(([pid]) => M.jog[pid]); const k = ord.findIndex(([, i]) => i === T.vez); const rot = k < 0 ? ord : [...ord.slice(k), ...ord.slice(0, k)];
  el.innerHTML = `<div class="f4-tit">Rodada <b>${T.rodada || 1}</b> · vez de <b class="vz">${esc(nomeDe(atual))}</b> ${T.jogou ? '· resolvendo a casa' : '· jogando o dado'}${s != null ? ` · <b class="${s < 15 ? 'emp' : ''}">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>` : ''}</div>
   <div class="f4-av">${rot.slice(0, 14).map(([pid], i) => { const j = M.jog[pid]; return `<span class="f4-p ${i === 0 ? 'vez' : ''}">${avatar(j, i === 0 ? 52 : 38)}<i>${j.dadoTipo === 'd6' ? 'D6' : '0/1'}</i><small>${i === 0 ? 'agora' : i === 1 ? 'próximo' : esc(pri4(j.nome))}</small></span>`; }).join('')}${rot.length > 14 ? `<span class="f4-mais">+${rot.length - 14}</span>` : ''}</div>`;
}
// D20 grande no telão
let filaD20 = Promise.resolve();
function d20Telao(pid, v, desempate) {
  filaD20 = filaD20.then(() => new Promise(res => { const box = $('#mapa'); if (!box) return res(); const d = document.createElement('div'); d.className = 'd20-telao';
    d.innerHTML = `<div class="d20-3d">${d20SVG4('', 'gira')}</div><div class="d20-nome">${esc(nomeDe(pid))}${desempate ? ' · desempate' : ''}</div>`; box.appendChild(d); som('dado');
    let t = 0; const it = setInterval(() => { const n = 1 + Math.floor(Math.random() * 20); d.querySelector('.d20-3d').innerHTML = d20SVG4(n, 'gira'); if (++t > 9) { clearInterval(it); d.querySelector('.d20-3d').innerHTML = d20SVG4(v, 'parou'); d.classList.add('fim'); setTimeout(() => { d.classList.add('sai'); setTimeout(() => { d.remove(); res(); }, 400); }, 1500); } }, 90); }));
}
function eventoNoMapa4(x, novo) {
  if (!novo) return;
  if (x.tipo === 'd20') { d20Telao(x.pid, x.v, x.desempate); tickerAdd(`${nomeDe(x.pid)} tirou ${x.v} no D20${x.desempate ? ' (desempate)' : ''}`); }
  if (x.tipo === 'empateD20') { tickerAdd(`Empate no D20: ${x.pids.map(nomeDe).join(', ')} giram de novo`); som('erro'); }
  if (x.tipo === 'ordemD20') { tickerAdd(`Ordem definida: ${x.ordem.map(nomeDe).map(pri4).join(' → ')}`); som('push'); }
  if (x.tipo === 'vez') { const j = M.jog[x.pid]; if (j && M.mapa) { M.mapa.bolha(+j.pos, `<b>Vez de ${esc(pri4(j.nome))}</b>`, { cor: '#1a73e8', ms: 3500, cls: 'grande' }); if (document.body.classList.contains('projetor') && !M.mapaMexeu) M.mapa.centrar(+j.pos, Math.max(M.mapa.estado.k, .2), true); } }
}
// aba Turnos
function telaTurnos() {
  const T = TURNO(), c = CFG4(), e = M.estado; const at = ativos();
  const linhaD20 = (j) => { const v = (T.d20 || {})[j.id] || []; return v.length ? v.join(' → ') : '—'; };
  const ordem = (T.ordem || []).filter(pid => M.jog[pid]);
  return `<div class="cx"><h3>Como se joga a vez</h3><div class="g2">
    <label>Modo na aula<select id="tmodo"><option value="vez" ${c.turnos !== 'livre' ? 'selected' : ''}>Um de cada vez (D20 decide a ordem)</option><option value="livre" ${c.turnos === 'livre' ? 'selected' : ''}>Livre: todos jogam ao mesmo tempo</option></select></label>
    <label>Dado vira D6 a partir do capítulo<select id="tcap">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${+c.d6Cap === n ? 'selected' : ''}>${n === 7 ? 'nunca (só quando eu liberar)' : `${n}${n === 1 ? ' (já começa no D6)' : ''}`}</option>`).join('')}</select></label>
    <label>Tempo da vez (segundos, 0 = sem limite)<input id="tto" type="number" min="0" max="900" value="${c.timeoutVez ?? 120}"></label>
    <div style="align-self:end"><button class="b p" id="tok">Salvar</button></div></div>
    <p class="peq">No começo o dado é binário: 0 fica parado e pensa na casa, 1 anda uma casa. É lento de propósito: as primeiras escolhas pesam. Quando o aluno chega ao capítulo escolhido, o dado vira D6 e a vida acelera. Se o tempo da vez acabar, a vez passa sozinha.</p></div>
   <div class="cx"><h3>${NOME_FASE[T.fase] || T.fase} ${T.fase === 'jogo' ? `· rodada ${T.rodada || 1}` : ''}</h3>
    <div class="lin" style="margin-bottom:8px">${T.fase === 'ordem' ? '<button class="b p" id="tfecha">Fechar a ordem agora (quem não girou vai para o fim)</button>' : ''}${T.fase === 'jogo' ? '<button class="b" id="tpula">Pular a vez</button>' : ''}<button class="b" id="trefaz">Girar o D20 de novo</button><button class="b" id="tevo">Liberar D6 para todos</button></div>
    ${T.fase === 'jogo' ? `<table><thead><tr><th>#</th><th>Aluno</th><th>D20</th><th>Dado</th><th>Casa</th><th></th></tr></thead><tbody>${ordem.map((pid, i) => { const j = M.jog[pid]; const vez = T.ordem[T.vez] === pid; return `<tr class="${vez ? 'vez4' : ''}"><td>${i + 1}</td><td>${vez ? '▶ ' : ''}${esc(j.nome)}</td><td>${linhaD20(j)}</td><td>${j.dadoTipo === 'd6' ? 'D6' : '0 ou 1'}</td><td>${j.pos}</td>
      <td class="lin"><button class="b peq" data-vez="${pid}">Passar a vez para ele(a)</button><button class="b peq" data-mf="${pid}" data-d="-1">↑</button><button class="b peq" data-mf="${pid}" data-d="1">↓</button>${j.dadoTipo === 'd6' ? '' : `<button class="b peq" data-evo="${pid}">D6</button>`}</td></tr>`; }).join('')}</tbody></table>`
    : `<table><thead><tr><th>Aluno</th><th>D20</th></tr></thead><tbody>${at.map(j => `<tr><td>${esc(j.nome)}</td><td>${linhaD20(j)}</td></tr>`).join('')}</tbody></table>`}
    ${e.modoSala !== 'aula' ? '<p class="peq">A fila só vale na aula ao vivo. No modo livre cada um joga no seu tempo, com a energia do dia, e o dado evolui do mesmo jeito.</p>' : ''}</div>`;
}
function posTurnos(el) {
  el.querySelector('#tok').onclick = () => A({ tipo: 'turnoCfg', turnos: el.querySelector('#tmodo').value, d6Cap: +el.querySelector('#tcap').value, timeoutVez: +el.querySelector('#tto').value }, 'Turnos salvos');
  const f = el.querySelector('#tfecha'); if (f) f.onclick = () => A({ tipo: 'fecharOrdem' }, 'Ordem fechada');
  const p = el.querySelector('#tpula'); if (p) p.onclick = () => A({ tipo: 'pularVez' }, 'Vez pulada');
  el.querySelector('#trefaz').onclick = () => confirm('Todo mundo gira o D20 de novo e a fila recomeça. Continuar?') && A({ tipo: 'refazerOrdem' }, 'Novo D20 pedido');
  el.querySelector('#tevo').onclick = () => confirm('Liberar o D6 para toda a turma agora?') && A({ tipo: 'evoluirDado' }, 'D6 liberado');
  el.querySelectorAll('[data-vez]').forEach(b => b.onclick = () => A({ tipo: 'vezDe', pid: b.dataset.vez }, 'Vez passada'));
  el.querySelectorAll('[data-mf]').forEach(b => b.onclick = () => A({ tipo: 'moverNaFila', pid: b.dataset.mf, d: +b.dataset.d }));
  el.querySelectorAll('[data-evo]').forEach(b => b.onclick = () => A({ tipo: 'evoluirDado', pid: b.dataset.evo }, 'D6 liberado'));
}
// aba Bens
function telaBens() {
  const X = estat4(Object.values(M.jog), M.estado).bens; if (!X.n) return '<div class="cx"><p>Ainda não há alunos jogando.</p></div>';
  const mx = (o) => Math.max(1, ...Object.values(o));
  return `<div class="num-grande" style="margin-bottom:12px"><div><b>${X.n - X.semCarro}</b><span>têm carro ou moto · ${X.cnh} com CNH</span></div><div><b>${X.morada.propria || 0}</b><span>casa própria · ${X.morada.aluguel || 0} no aluguel</span></div><div><b>${X.imoveis}</b><span>imóveis (${brl4(X.imoveisValor)}) · ${X.alugando} alugados</span></div><div><b class="neg">${brl4(X.jurosAFrente)}</b><span>de juros já contratados em carro, celular e casa</span></div></div>
   <div class="cx"><div class="g2"><div><h4>Veículos</h4>${Object.entries(X.carros).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(X.carros), n)).join('')}${barra('Sem veículo', X.semCarro, X.n, X.semCarro)}<h4>Como pagaram</h4>${Object.entries(X.modos).map(([k, n]) => barra(NOME_MODO[k] || k, n, X.n, n)).join('') || '<p class="peq">Ninguém comprou ainda.</p>'}${X.consorcios ? `<p class="peq">${X.consorcios} esperando a contemplação do consórcio.</p>` : ''}</div>
    <div><h4>Celulares</h4>${Object.entries(X.celFaixa).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(X.celFaixa), n)).join('')}<h4>Onde moram</h4>${Object.entries(X.morada).map(([k, n]) => barra(NOME_MORADA[k] || k, n, X.n, n)).join('')}</div></div></div>
   <div class="cx"><h3>Cartas de compra</h3><p class="peq">Manda a casa direto para o celular, com o simulador de juros na hora.</p><div class="lin">${selAlvo('balvo')}${Object.entries(ICONE_CASA_BEM).map(([k, n]) => `<button class="b peq" data-cb="${k}">${n}</button>`).join('')}</div></div>
   <div class="cx"><h3>Bens de cada um</h3><table><thead><tr><th>Aluno</th><th>Veículo</th><th>Celular</th><th>Moradia</th><th>Imóveis</th><th>Parcelas/mês</th><th>Juros a pagar</th></tr></thead><tbody>
    ${X.lista.map(b => `<tr class="j" data-pid="${b.id}"><td>${esc(b.nome)}</td><td>${b.carro ? `${esc(b.carro.nome)} <span class="peq">(${NOME_MODO[b.carro.modo] || ''}, ${b.carro.cap} lug.)</span>` : b.consorcio ? `<span class="peq">consórcio: ${esc(b.consorcio)}</span>` : '—'}</td><td>${b.celular ? esc(b.celular.faixa) : '—'}${b.defeitos ? ` <span class="peq neg">${b.defeitos} defeito(s)</span>` : ''}</td><td>${esc(NOME_MORADA[b.morada] || b.morada)}</td><td class="num">${b.imoveis ? `${b.imoveis} · ${brl4(b.imoveisValor)}` : '—'}</td><td class="num">${b.parcelas ? brl4(b.parcelas) : '—'}</td><td class="num ${b.jurosAFrente ? 'neg' : ''}">${b.jurosAFrente ? brl4(b.jurosAFrente) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
}
function posBens(el) { ligaAlvo(el, 'balvo'); el.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => A({ tipo: 'cartaBem', alvo: el.querySelector('#balvo').value, casa: b.dataset.cb }, 'Carta enviada'));
  el.querySelectorAll('tr.j').forEach(tr => tr.onclick = () => abrirJogador(tr.dataset.pid)); }
// bloco de bens na ficha do aluno
function blocoBens4(j) { const b = bensDe(j); const T = TURNO(); const k = (T.ordem || []).indexOf(j.id);
  return `<h4>Bens e dado</h4><div class="kv"><div>Veículo <b>${b.carro ? `${esc(b.carro.nome)} · ${b.carro.cap} lugares` : 'nenhum'}</b></div><div>Celular <b>${b.celular ? esc(b.celular.faixa) : '—'}${b.defeitos ? ` · ${b.defeitos} defeito(s)` : ''}</b></div><div>Moradia <b>${esc(b.moradaNome)}</b></div><div>Imóveis <b>${b.imoveis ? `${b.imoveis} · ${brl4(b.imoveisValor)}` : 'nenhum'}</b></div>
    <div>Juros a pagar <b class="${b.jurosAFrente ? 'neg' : ''}">${brl4(b.jurosAFrente)}</b></div><div>CNH <b>${b.cnh ? 'sim' : 'não'}</b></div><div>Dado <b>${b.dado}</b></div><div>D20 / fila <b>${b.d20 ?? '—'}${k >= 0 ? ` · ${k + 1}º` : ''}</b></div></div>
   <div class="lin" style="margin-top:6px"><button class="b peq" id="gcnh">Dar CNH</button><select id="gcar">${Object.entries(CARROS).map(([m, c]) => `<option value="${m}">${esc(c.nome)} (${c.cap} lug.)</option>`).join('')}</select><button class="b peq" id="gdcar">Dar veículo</button>
    <select id="gcel">${CELULARES.map(c => `<option value="${c.ap}">${esc(c.faixa)} · ${brl4(c.preco)}</option>`).join('')}</select><button class="b peq" id="gdcel">Dar celular</button>${j.dadoTipo === 'd6' ? '' : '<button class="b peq" id="gevo">Liberar D6</button>'}${k >= 0 ? '<button class="b peq" id="gvez">Passar a vez para ele(a)</button>' : ''}</div>`; }
function posBens4(g, j) {
  g.querySelector('#gcnh').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'cnh' }, 'CNH liberada');
  g.querySelector('#gdcar').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'carro', m: g.querySelector('#gcar').value }, 'Veículo entregue');
  g.querySelector('#gdcel').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'celular', ap: g.querySelector('#gcel').value }, 'Celular entregue');
  const ev = g.querySelector('#gevo'); if (ev) ev.onclick = () => A({ tipo: 'evoluirDado', pid: j.id }, 'D6 liberado');
  const vz = g.querySelector('#gvez'); if (vz) vz.onclick = () => A({ tipo: 'vezDe', pid: j.id }, 'Vez passada');
}

// ======================= V5: modos de jogo, sala autônoma, telão por modo =======================
function usarModoM(m) { TBm = TABS5[m] || TABS5.vida; TIPOS3 = TBm.TIPOS; CAPITULOS = TBm.CAPITULOS; BIFURCACOES = TBm.BIFURCACOES; FINAL = TBm.FINAL; document.body.dataset.modo = m || 'vida'; }
const modoM = () => (M.estado && M.estado.modo) || 'vida';
const logoM = (id) => { const p = (M.estado && M.estado.pub[id]) || {}; return p.lg ? `/api/foto?c=${M.c}&k=${encodeURIComponent(p.lg)}` : null; };
const obraUrl = (k) => `/api/foto?c=${M.c}&k=${encodeURIComponent(k)}`;
function garantirMapa5() { if (!M.estado) return; const m = modoM(); if (M.mapa && M.mapaModo === m) return; M.mapaModo = m; usarModoM(m); assinM3 = '';
  M.mapa = M.criarMapa(); const f = document.createElement('div'); f.className = 'fila4'; f.id = 'fila4'; $('#mapa').appendChild(f); const t = document.createElement('div'); t.id = 'telao5'; t.className = 'telao5'; $('#mapa').appendChild(t); }
// ---------- criação da sala: modo, série, autônoma ----------
function blocoCriar5() { return `<label>Modo de jogo</label><div class="modos5">${Object.entries(MODOS_JOGO).map(([id, m], i) => `<label class="modo5" style="--mc:${m.cor}"><input type="radio" name="modo5" value="${id}" ${i === 0 ? 'checked' : ''}><b>${m.ic} ${esc(m.nome)}</b><small>${esc(m.sub)}</small></label>`).join('')}</div>
  <div class="g2"><div><label>Série (ajusta textos e dificuldade)</label><select id="serie5"><option value="1">1º ano</option><option value="2" selected>2º ano</option><option value="3">3º ano</option></select></div>
  <div><label>Professor na sala?</label><select id="auto5"><option value="">Com professor (eu conduzo)</option><option value="aula">Autônoma em aula (anda sozinha)</option><option value="livre">Autônoma livre (cada um no seu ritmo)</option></select></div></div>
  <p class="peq">Sala autônoma: começa sozinha quando entrarem 2 alunos, fecha o D20 em 40 s, passa a vez de quem demorar e solta eventos de mercado a cada 5 minutos.</p>`; }
// ---------- aba do modo ----------
const MODO_ABA = { primeiro: 'Galeria e Jobs', dev: 'Dev Life', log: 'Logística', vida: 'Sala' };
function rankingDevM(n = 10) { const ps = Object.entries((M.estado || {}).pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm);
  return { md: [...ps].sort((a, b) => (b[1].sc || 0) - (a[1].sc || 0)).slice(0, n), bt: [...ps].filter(([, p]) => p.val > 0).sort((a, b) => b[1].val - a[1].val).slice(0, n) }; }
function rankingLogM(n = 12) { return Object.entries((M.estado || {}).pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm && p.en).sort((a, b) => (b[1].val || 0) - (a[1].val || 0)).slice(0, n); }
const NIV = ['Estagiário(a)', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'];
function telaModo5() { const e = M.estado, m = modoM(), cfg = e.cfg || {}; const mk = e.mercado || {};
  let h = `<div class="cx"><h3>${MODOS_JOGO[m].ic} ${esc(MODOS_JOGO[m].nome)} · série ${e.serie || 2}</h3><p class="peq">${esc(MODOS_JOGO[m].sub)}</p>
    <div class="lin"><span>Sala autônoma:</span><select id="auto5m"><option value="" ${!cfg.auto ? 'selected' : ''}>desligada (professor conduz)</option><option value="aula" ${cfg.auto === 'aula' ? 'selected' : ''}>em aula</option><option value="livre" ${cfg.auto === 'livre' ? 'selected' : ''}>livre</option></select></div></div>`;
  if (m === 'primeiro') { const g = e.galeria || [];
    h += `<div class="cx"><h3>Galeria (${g.length})</h3><p class="peq">Dê estrelas: cada estrela vira bônus para o aluno. A galeria aparece no telão.</p><div class="galm5">${g.map(x => `<div class="gm"><img src="${obraUrl(x.chave)}" alt="" loading="lazy"><b>${esc(pri4(x.n))}</b><small>${esc(x.tit)} · nota ${x.nota} · ♥ ${(x.likes || []).length}</small><span>${[1, 2, 3, 4, 5].map(k => `<button class="est5 ${(x.est || 0) >= k ? 'on' : ''}" data-gid="${x.gid}" data-est="${k}">★</button>`).join('')}</span></div>`).join('') || '<p class="peq">Ainda vazia.</p>'}</div></div>`;
    h += `<div class="cx"><h3>Vice Jobs</h3><table class="t5"><tr><th>Aluno</th><th>Trampos</th><th>Ganhos</th></tr>${ativos().map(j => { const p = e.pub[j.id] || {}; return `<tr><td>${esc(j.nome)}</td><td>${p.jf || 0}</td><td>${brl4(p.jg || 0)}</td></tr>`; }).join('')}</table><button class="b" data-dar="2">+2 créditos de trampo para todos</button></div>`; }
  else if (m === 'dev') { const { md, bt } = rankingDevM();
    h += `<div class="cx"><h3>Mercado tech</h3><div class="lin"><span>Hype da IA: <b>${mk.hype ?? 45}</b></span><input type="range" min="0" max="100" value="${mk.hype ?? 45}" id="hype5"></div><p class="peq">Hype alto infla valuations; bolha pode estourar.</p><button class="b" data-ev5>Soltar evento de mercado agora</button> <button class="b" data-carta5>Dilema para todos</button></div>
      <div class="cx"><h3>🏆 Melhor Dev</h3>${md.map(([id, p], i) => `<div class="lin"><b>${i + 1}.</b> ${esc(p.n)} <span class="peq">${NIV[p.nv || 0]} · ${p.xp || 0} XP · rep ${p.rp || 0} · ★${p.os || 0}</span><b style="margin-left:auto">${p.sc || 0}</b></div>`).join('')}</div>
      <div class="cx"><h3>🚀 Big Tech</h3>${bt.map(([id, p], i) => `<div class="lin"><b>${i + 1}.</b> ${esc(p.n)} <span class="peq">${esc(p.su || '')}</span><b style="margin-left:auto">${brl4(p.val)}</b></div>`).join('') || '<p class="peq">Nenhuma startup ainda.</p>'}</div>`; }
  else if (m === 'log') { const r = rankingLogM(40);
    h += `<div class="cx"><h3>Mercado de frete</h3><div class="lin"><span>Diesel: <b>${(mk.diesel || 1).toFixed(2)}×</b></span><input type="range" min="50" max="200" value="${Math.round((mk.diesel || 1) * 100)}" id="diesel5"></div><div class="lin"><span>Demanda: <b>${(mk.demanda || 1).toFixed(2)}×</b></span><input type="range" min="50" max="200" value="${Math.round((mk.demanda || 1) * 100)}" id="dem5"></div><button class="b" data-ev5>Soltar evento de mercado</button> <button class="b" data-carta5>Carta da estrada para todos</button></div>
      <div class="cx"><h3>Ranking das transportadoras</h3>${r.map(([id, p], i) => `<div class="lin rkm5"><b>${i + 1}.</b><i class="lgm5" style="background:${p.lcor}">${logoM(id) ? `<img src="${logoM(id)}" alt="">` : ''}</i><span><b>${esc(p.en)}</b><br><small>${esc(p.n)} · ${p.fr} veíc. · ${p.ct} contratos · ${'★'.repeat(Math.round((p.rp || 0) / 20))}</small></span><b style="margin-left:auto">${brl4(p.val)}</b></div>`).join('') || '<p class="peq">Ninguém criou a empresa ainda.</p>'}</div>`; }
  return h; }
function posModo5(el) {
  const au = el.querySelector('#auto5m'); if (au) au.onchange = () => A({ tipo: 'autonomo', modo: au.value || null });
  el.querySelectorAll('[data-est]').forEach(b => b.onclick = () => A({ tipo: 'avaliarObra', gid: b.dataset.gid, estrelas: +b.dataset.est }));
  el.querySelectorAll('[data-dar]').forEach(b => b.onclick = async () => { for (const j of ativos()) await A({ tipo: 'dar', pid: j.id, creditos: +b.dataset.dar }); toast('Créditos entregues.'); });
  const hy = el.querySelector('#hype5'); if (hy) hy.onchange = () => A({ tipo: 'mercado', hype: +hy.value });
  const di = el.querySelector('#diesel5'); if (di) di.onchange = () => A({ tipo: 'mercado', diesel: +di.value / 100 });
  const de = el.querySelector('#dem5'); if (de) de.onchange = () => A({ tipo: 'mercado', demanda: +de.value / 100 });
  const ev = el.querySelector('[data-ev5]'); if (ev) ev.onclick = () => A({ tipo: 'eventoMundo' });
  const ca = el.querySelector('[data-carta5]'); if (ca) ca.onclick = () => A({ tipo: 'cartaModo', alvo: 'todos' }); }
// ---------- telão por modo (aparece por cima do mapa quando projetando) ----------
let assinTelao = '';
function renderTelao5() { const el = $('#telao5'); if (!el || !M.estado) return; const m = modoM(), e = M.estado; let h = '';
  if (m === 'dev') { const { md, bt } = rankingDevM(5); h = `<div class="tl5 neon"><h4>🏆 MELHOR DEV</h4>${md.map(([id, p], i) => `<p><b>${i + 1}</b> ${esc(pri4(p.n))}<em>${NIV[p.nv || 0]}</em><span>${p.sc || 0}</span></p>`).join('')}<h4>🚀 BIG TECH</h4>${bt.map(([id, p], i) => `<p><b>${i + 1}</b> ${esc(pri4(p.n))}<em>${esc(p.su || '')}</em><span>${brl4(p.val)}</span></p>`).join('') || '<p><em>sem startups</em></p>'}<div class="hype5">hype IA ${(e.mercado || {}).hype ?? 45}</div></div>`; }
  else if (m === 'log') h = `<div class="tl5"><h4>🚚 RANKING</h4>${rankingLogM(6).map(([id, p], i) => `<p><b>${i + 1}</b><i class="lgm5" style="background:${p.lcor}">${logoM(id) ? `<img src="${logoM(id)}" alt="">` : ''}</i>${esc(p.en)}<span>${brl4(p.val)}</span></p>`).join('') || '<p><em>criando empresas…</em></p>'}<div class="hype5">diesel ${((e.mercado || {}).diesel || 1).toFixed(2)}× · demanda ${((e.mercado || {}).demanda || 1).toFixed(2)}×</div></div>`;
  else if (m === 'primeiro') { const g = (e.galeria || []).slice(0, 6); h = g.length ? `<div class="tl5 gal"><h4>🖼 GALERIA</h4><div>${g.map(x => `<figure><img src="${obraUrl(x.chave)}" alt=""><figcaption>${esc(pri4(x.n))}${x.est ? ' ' + '★'.repeat(x.est) : ''}</figcaption></figure>`).join('')}</div></div>` : ''; }
  if (h !== assinTelao) { assinTelao = h; el.innerHTML = h; } }
// tempo no tabuleiro: idade na vida; "ano X · mês Y" na Logística; anos de carreira nos outros
function idadeM(x) { if (modoM() === 'vida') return `${x.idade} anos`; const c = TBm.CASAS[+x.para]; return c ? tempoCasa(TBm, c) : `${x.idade} anos`; }

// ---------------- boot ----------------
const s = JSON.parse(localStorage.getItem('vv5-mestre') || 'null');
const pc = new URLSearchParams(location.search).get('c');
if (s && (!pc || pc.toUpperCase() === s.c)) { M.c = s.c; M.t = s.t; iniciar(); } else telaInicio();
