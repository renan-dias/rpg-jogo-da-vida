// Painel do professor v3: o tabuleiro no centro, vida coletiva, carreiras, rede da turma, capítulos e diretor de eventos.
import { acao, sincronizar, esc, fotoUrl, ATRIB } from '../app/api.js';
import { desbloquear, som } from '../app/sons.js';
import { montarMapa3 } from './mapa3-ui.js';
import { TIPOS3, CAPITULOS, BIFURCACOES } from './dados/tabuleiro3.js';
import { CARREIRAS, NIVEIS, AVULSOS } from './dados/carreiras3.js';
import { estat3, svgRede } from './estat3.js';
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
const URL_ALUNO = '/v3/c'; // a v4 virou a principal em /c
const MODOS = { lobby: 'Aguardando', aula: 'Aula ao vivo', livre: 'Livre (assíncrono)', pausada: 'Pausada', fechada: 'Encerrada' };

// ---------------- início ----------------
function telaInicio(msg = '') {
  app.innerHTML = `<div class="inicio"><div>
   <div class="marca">Vice<br>Varginha</div><p style="margin:10px 0 0;font-size:17px">O Jogo da Vida · finanças, vida e escolhas · <b>painel do professor</b></p>
   <div class="duas">
    <div class="cx"><h3>Nova sala</h3>
      <label>Turma</label><input id="turma" placeholder="Ex.: 2º Técnico em Administração">
      <div class="g2"><div><label>Jogadas por dia (modo livre)</label><input id="en" type="number" min="1" max="40" value="6"></div><div><label>Tempo da rodada na aula (s)</label><input id="tr" type="number" min="20" max="600" value="90"></div></div>
      <button class="b p" id="criar" style="width:100%;margin-top:12px;padding:12px">Criar sala</button>
      <p class="peq">Gera um código para os alunos entrarem pelo celular e um PIN para você retomar a sala em outro computador.</p></div>
    <div class="cx"><h3>Retomar sala</h3>
      <label>Código da sala</label><input id="rc" maxlength="5" style="text-transform:uppercase">
      <label>PIN do professor</label><input id="rp" maxlength="4" inputmode="numeric">
      <button class="b" id="retomar" style="width:100%;margin-top:12px;padding:12px">Retomar</button>
      <p class="peq">A sala fica salva no servidor. Os alunos continuam de onde pararam.</p></div>
   </div><p class="neg" style="text-align:center">${esc(msg)}</p>
   <p class="peq" style="text-align:center">Prática Profissional Empreendedora · E. E. Deputado Domingos de Figueiredo · versões anteriores: <a href="/v2/mestre">v2</a> · <a href="/v1/mestre">v1</a></p></div></div>`;
  $('#criar').onclick = async () => { desbloquear(); try {
    const r = await acao({ tipo: 'criarSala', v: 3, turma: $('#turma').value, energiaDia: +$('#en').value, tempoRodada: +$('#tr').value });
    salvar(r.codigo, r.token); toast(`Sala ${r.codigo} criada. PIN do professor: ${r.pin}. Anote!`, 15000); iniciar(); } catch (e) { telaInicio(e.message); } };
  $('#retomar').onclick = async () => { desbloquear(); try { const c = $('#rc').value.trim().toUpperCase(); const r = await acao({ tipo: 'retomar', c, pin: $('#rp').value.trim() }); salvar(c, r.token); iniciar(); } catch (e) { telaInicio(e.message); } };
}
function salvar(c, t) { M.c = c; M.t = t; localStorage.setItem('vv3-mestre', JSON.stringify({ c, t })); history.replaceState(null, '', '?c=' + c); }

// ---------------- layout ----------------
function iniciar() {
  app.innerHTML = `<div class="topo" id="topo"></div><div class="corpo"><div class="esq"><div class="mapa-box" id="mapa"></div><div class="ticker-m3" id="ticker3"></div><button class="b proj3" id="proj3" title="Tela cheia com o tabuleiro para projetar">Projetar tabuleiro</button></div>
    <div class="dir"><div class="abas" id="abas"></div><div class="aba" id="aba"></div></div></div>`;
  M.mapa = montarMapa3($('#mapa'), { pubs: {}, escala: 1.6, kInicial: .12, fotos: (id) => { const j = M.jog[id]; return j && j.fotoV ? fotoUrl(M.c, id, j.fotoV) : null; }, onCasa: (c) => { const aqui = ativos().filter(j => +j.pos === c.n); const T = TIPOS3[c.tipo] || {}; M.mapa.bolha(c.n, `<b>Casa ${c.n} · ${esc(T.nome || '')}</b> · ${Math.floor(c.idade)} anos${aqui.length ? '<br>' + aqui.map(j => esc(j.nome)).join(', ') : ''}`, { cor: '#14171c', ms: 4000 }); if (aqui.length === 1) abrirJogador(aqui[0].id); } });
  $('#proj3').onclick = () => { document.body.classList.toggle('projetor'); $('#proj3').textContent = document.body.classList.contains('projetor') ? 'Voltar ao painel' : 'Projetar tabuleiro'; setTimeout(() => M.mapa.verTudo(), 80); };
  document.body.addEventListener('click', () => desbloquear(), { once: true });
  M.sinc = sincronizar({ c: M.c, t: M.t, intervalo: 1500, aoReceber, aoErro: (e) => { if (e.status === 404 || e.status === 403) { localStorage.removeItem('vv3-mestre'); telaInicio('Sala não encontrada ou acesso negado.'); } } });
  clearInterval(M.tickIt); M.tickIt = setInterval(() => { if (M.estado && M.estado.modoSala === 'aula') acao({ c: M.c, t: M.t, tipo: 'tick' }).catch(() => {}); renderTempo(); }, 5000);
  setInterval(renderTempo, 1000);
}
let primeira = true;
function aoReceber(d) {
  M.offset = d.agora - Date.now();
  if (d.estado) { if (d.estado.v !== 3) { const v = d.estado.v || 1; localStorage.setItem(v >= 2 ? 'vv' + v + '-mestre' : 'vv-mestre', JSON.stringify({ c: M.c, t: M.t })); localStorage.removeItem('vv3-mestre'); location.href = `/v${v}/mestre?c=` + M.c; return; } M.estado = d.estado; }
  for (const j of d.jogadores || []) { const novo = !M.jog[j.id] || (M.jog[j.id].status !== 'ok' && j.status === 'ok'); M.jog[j.id] = j; if (novo && j.status === 'ok' && !primeira) toast(`${j.nome} entrou no jogo`); }
  for (const ev of d.ev || []) { const x = ev.dados; x.evId = +ev.id; x.ts = x.ts || Date.now(); if (M.feed.some(r => r.evId === x.evId)) continue; M.feed.unshift(x);
    if (!primeira && x.tipo === 'resposta' && M.aba !== 'feed') toast(`${nomeDe(x.pid)} · ${x.titulo}: ${x.resposta}`);
    eventoNoMapa(x, !primeira); }
  M.feed.length = Math.min(M.feed.length, 400);
  if (!M.estado) return;
  primeira = false;
  if (M.estado.modoSala === 'fechada' && !M.vistoFechada) { M.vistoFechada = true; M.aba = 'estat'; }
  renderTopo(); renderMapa(); renderAbas(); renderAba(true); if (M.sel) renderGaveta(true);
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
const ABAS = { turma: 'Turma', vida: 'Vida coletiva', carreiras: 'Carreiras', rede: 'Rede', capitulos: 'Capítulos', feed: 'Ao vivo', economia: 'Economia', cartas: 'Cartas', falar: 'Mensagens', estat: 'Estatísticas', ajustes: 'Ajustes' };
const VIVAS = ['turma', 'feed', 'estat'];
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
    ? `<div><span class="q">${hora(f.ts)}</span><b>${esc(nomeDe(f.pid))}</b> tirou ${f.dado} e foi para a casa ${f.para} <span class="peq">(${esc((TIPOS3[f.tipoCasa] || {}).nome || f.tipoCasa || '')}${f.idade ? ' · ' + f.idade + ' anos' : ''})</span></div>`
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
  const rel = el.querySelector('#rel'); if (rel) rel.onclick = () => window.open('/v3/relatorio?c=' + M.c, '_blank');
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
  el.querySelector('#sair').onclick = () => { localStorage.removeItem('vv3-mestre'); location.href = '/v3/mestre'; };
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
   <div class="lin" style="margin-top:6px"><input id="gcasa" type="number" min="0" max="128" value="${r.casa}" style="width:80px"><button class="b peq" id="gmov">Mover para a casa</button><label class="peq"><input type="checkbox" id="gmovef"> com efeito da casa</label></div>
   <h4>Por que está assim</h4><ul class="porques">${porquesDe(j).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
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
  const gp = $('#gpend'); if (gp) gp.onclick = () => A({ tipo: 'limparPendente', pid: j.id }, 'Destravado');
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
TELAS.vida = telaVida; POS.vida = posVida; TELAS.carreiras = telaCarreiras; POS.carreiras = posCarreiras; TELAS.rede = telaRede; POS.rede = posRede; TELAS.capitulos = telaCapitulos;
VIVAS.push('rede', 'capitulos', 'carreiras');

// ---------- mapa protagonista: animação das jogadas e balões ----------
const posMestre = {}; let fila3 = Promise.resolve();
function eventoNoMapa(x, novo) {
  if (!novo || !M.mapa) return; const j = M.jog[x.pid];
  if (x.tipo === 'jogada' && x.cam && x.cam.length) { if (posDesenhada[x.pid] != null && posMestre[x.pid] == null) posMestre[x.pid] = posDesenhada[x.pid];
    fila3 = fila3.then(() => M.mapa.andar(x.cam, x.pid, { seguir: false, passo: 200 })).then(() => { delete posMestre[x.pid]; renderMapa3(); const T = TIPOS3[x.tipoCasa] || {}; M.mapa.bolha(x.para, `<b>${esc(nomeDe(x.pid).split(' ')[0])}</b> ${esc(T.nome || '')} · ${x.idade} anos`, { cor: T.cor || '#111827', ms: 4200 }); tickerAdd(`${nomeDe(x.pid)} tirou ${x.dado} e foi para ${T.nome || 'a casa ' + x.para} (${x.idade} anos)`); }); return; }
  if (x.tipo === 'coletivo' && j) { const C = COLS.find(c => c[0] === x.col); M.mapa.bolha(+j.pos, `<b>${esc(C ? C[1] : x.col)}</b> de ${esc(j.nome.split(' ')[0])}<br>${x.convidados} convidados`, { cor: '#db2777', ms: 9000, cls: 'festa' }); tickerAdd(`${C ? C[1] : x.col} de ${j.nome}: a turma toda foi convidada`); som('push'); }
  if (x.tipo === 'capitulo' && j) { const C = CAPITULOS[x.n - 1]; M.mapa.bolha(+j.pos, `<b>Capítulo ${x.n}</b> ${esc(C.nome)}`, { cor: C.cor, ms: 6000 }); tickerAdd(`${j.nome} entrou no capítulo ${x.n}: ${C.nome}`); }
}
function tickerAdd(t) { const el = $('#ticker3'); if (!el) return; const d = document.createElement('div'); d.textContent = t; el.prepend(d); while (el.children.length > 6) el.lastChild.remove(); }
const posDesenhada = {}; let assinM3 = '';
function renderMapa3() { if (!M.mapa) return; const pub = (M.estado && M.estado.pub) || {}; const pubs = {};
  for (const j of ativos()) { const q = pub[j.id] || {}; pubs[j.id] = { st: 'ok', pos: posMestre[j.id] != null ? posMestre[j.id] : String(j.pos), c: j.cor, n: j.nome, fi: j.filhos || 0, rel: j.relacao, foto: j.fotoV }; void q; }
  const a = JSON.stringify(pubs); if (a === assinM3) return; assinM3 = a; for (const [id, p] of Object.entries(pubs)) posDesenhada[id] = p.pos; M.mapa.desenhar(pubs, null); }

// ---------------- boot ----------------
const s = JSON.parse(localStorage.getItem('vv3-mestre') || 'null');
const pc = new URLSearchParams(location.search).get('c');
if (s && (!pc || pc.toUpperCase() === s.c)) { M.c = s.c; M.t = s.t; iniciar(); } else telaInicio();
