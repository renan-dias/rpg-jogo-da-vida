// Apps da v5 por modo: Vice Jobs + Galeria (1º ano), Cyberdeck (Dev Life), Vice Log + Criador de empresa (Logística),
// além da descrição de cada casa ao tocar no mapa. Telas de trabalho (prancheta, câmera, quiz, blocos) abrem em
// "oficina" por cima do app, fora do ciclo de re-render da sincronização, para não perder o que o aluno está fazendo.
import { S, UI } from '../app/estado.js';
import { brl, esc } from '../app/api.js';
import { som, vibrar } from '../app/sons.js';
import { registrarApps, renderApp, cab } from '../app/apps.js';
import { appsDaVida4 } from '../v4/apps4.js';
import { TABS5, MODOS } from './dados/tabs5.js';
import { AREAS_JOBS } from './dados/jobs5.js';
import { NIVEIS_DEV, RODADAS, EMPRESAS_DEV, REGIOES_DEV, BIGTECH_VAL } from './dados/dev5.js';
import { VEICULOS, ORDEM_FROTA, MARCAS_LOG, ESPECIALIDADES, SEDES } from './dados/log5.js';
import { montarDesenho, enviarImagem, imgUrl, montarCamera } from './desenho5.js';
import { montarBlocos } from './blocos5-ui.js';
import { caminhaoSVG } from './peoes5.js';
import { tempoCasa } from './mapa5-comum.js';

export const modo5 = () => (S.estado && S.estado.modo) || 'vida';
export const TB5 = () => TABS5[modo5()] || TABS5.vida;
const pri = (s) => String(s || '').split(' ')[0];
const acao = (d) => UI.acao(d);
const linha = (k, v, cls = '') => `<div class="lin2 ${cls}"><span>${k}</span><b>${v}</b></div>`;
const tabs = (lista, atual) => `<div class="abas2 abas4 abas5">${lista.map(([id, n]) => `<button data-aba="${id}" class="${atual === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const ligarAbas = (r) => r.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { som('clique'); S.sub = b.dataset.aba; renderApp(); });
const barra = (v, max, cor) => `<div class="barra5"><i style="width:${Math.max(0, Math.min(100, v / max * 100)).toFixed(0)}%;background:${cor}"></i></div>`;
const ic = (p, c = '#fff') => `<svg viewBox="0 0 32 32" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ICONES5 = {
  jobs: { nome: 'Vice Jobs', c1: '#0b57d0', c2: '#e8710a', svg: ic('<rect x="5" y="10" width="22" height="15" rx="3"/><path d="M12 10V7h8v3M5 16h22"/>') },
  galeria5: { nome: 'Galeria', c1: '#d01884', c2: '#8430ce', svg: ic('<rect x="5" y="6" width="22" height="20" rx="3"/><circle cx="12" cy="13" r="2.5"/><path d="m6 24 7-7 5 5 3-3 6 5"/>') },
  deck: { nome: 'Cyberdeck', c1: '#001018', c2: '#00e5ff', svg: ic('<rect x="4" y="7" width="24" height="16" rx="2"/><path d="m9 13 3 2-3 2M15 17h6M2 26h28"/>', '#00e5ff') },
  vicelog: { nome: 'Vice Log', c1: '#0b8043', c2: '#f9c802', svg: ic('<path d="M3 20V9h15v11M18 13h6l4 4v3h-25"/><circle cx="9" cy="22" r="2.5"/><circle cx="23" cy="22" r="2.5"/>') },
};
// ---------- descrição das casas (toque no mapa) ----------
const DESC5 = {
  evento: 'Carta de evento: escola, família, amigos e dinheiro.', jobs: 'Ganha 2 créditos de trampo no Vice Jobs.', escola: 'Acontece algo na escola.',
  empresa: 'Sede de empresa: dá para se candidatar e fazer a entrevista no terminal.', minigame: 'Desafio no terminal: XP e um troco.', dilema: 'Dilema da carreira: IA, layoffs, CLT ou PJ, bolha…', entrevista: 'Entrevista numa empresa desta região.', voo: 'Aeroporto: mudar de país pede visto; dá para trabalhar remoto.', opensource: 'Open source: reputação e estrelas no seu projeto.', curso: 'Curso ou certificação: XP.', freela: 'Freela: um desafio pago.', hackathon: 'Hackathon: prêmio para o melhor projeto.', investidor: 'Investidores: pitch e rodada para a sua startup.', startup: 'Startup: fundar ou tocar a sua.', layoff: 'Onda de demissões no setor.', burnout: 'Cansaço alto cobra a conta.', conferencia: 'Conferência: palestrar dá reputação.', bug: 'Incidente em produção de madrugada.', ia: 'Onda da IA: o hype sobe para todo mundo.', bolha: 'Bolha tech: valuations podem despencar.',
  contrato: 'Contrato com marca: lotes por mês, prazo (SLA) e multa por atraso.', cd: 'CD de uma marca: vire parceiro e ganhe 10% em todos os contratos dela.', carta: 'Carta da estrada: greve, chuva, Black Friday, multa, roubo, contrato grande…', faturamento: 'Faturamento: bônus pela reputação.', posto: 'Posto: abastece a frota toda (preço do diesel varia).', pedagio: 'Pedágio cobrado por eixo.', oficina: 'Oficina: manutenção da frota.', concessionaria: 'Concessionária: veículo novo para a frota.', rh: 'Equipe e treinamento de motoristas.', banco: 'Banco: capital de giro (com juros).', balanca: 'Balança: multa se estiver carregando acima da capacidade.', avaliacao: 'Avaliação dos clientes: estrelas sobem ou caem.', pico: 'Pico de demanda: dá para faturar mais.', tecnologia: 'Tecnologia: rastreio, roteirizador, IA de rotas.', expansao: 'Expansão: abrir filial em outra cidade.',
};
export function infoCasa5(c, textoV4 = {}) { const B = TB5(); const t = B.TIPOS[c.tipo] || { nome: c.tipo }; const C = B.CAPITULOS[(c.cap || 1) - 1] || B.CAPITULOS[0]; const R = B.REGIOES[c.regiao] || {};
  const aqui = Object.values(S.estado.pub).filter(p => p.pos === String(c.n) && p.st === 'ok').map(p => pri(p.en || p.n));
  const ref = c.ref && ((B.EMPRESAS && B.EMPRESAS[c.ref]) || (B.MARCAS && B.MARCAS[c.ref])); const desc = DESC5[c.tipo] || textoV4[c.tipo] || '';
  return `<b>Casa ${c.n} · ${esc(t.nome)}</b><span>${esc(tempoCasa(B, c))} · ${esc(R.nome || '')} · Cap. ${C.n}${ref ? ` · <b>${esc(ref.nome)}</b>` : ''}${desc ? `<br>${esc(desc)}` : ''}${c.fork ? `<br>Encruzilhada: ${esc(B.BIFURCACOES[c.fork].tit)}` : ''}${aqui.length ? `<br>Aqui: ${aqui.map(esc).join(', ')}` : ''}</span>`; }

// ---------- oficina (tela cheia por cima do app) ----------
function oficina(titulo, cor, corpo, { onFechar = null, cls = '' } = {}) {
  const o = document.createElement('div'); o.className = 'oficina5 ' + cls; o.style.setProperty('--of', cor);
  o.innerHTML = `<div class="of-cab"><button class="of-x" aria-label="Fechar">‹</button><h3>${titulo}</h3></div><div class="of-corpo">${corpo}</div>`;
  document.querySelector('.tela').appendChild(o); requestAnimationFrame(() => o.classList.add('on'));
  const fechar = () => { o.classList.remove('on'); setTimeout(() => o.remove(), 260); onFechar && onFechar(); };
  o.querySelector('.of-x').onclick = () => { som('clique'); fechar(); }; return { o, fechar }; }
function resultado(html, ok = null) { UI.sheet(`${html}<button class="btn bloco" id="okr5">Ok</button>`, (s) => s.querySelector('#okr5').onclick = () => { UI.fecharSheet(); ok && ok(); }); }
const notaCor = (n) => n >= 80 ? '#188038' : n >= 60 ? '#e8710a' : '#d93025';
// quiz (1º ano e Dev Life)
function htmlQuiz(qs) { return `<div class="quiz5">${qs.map((q, i) => `<div class="qz" data-q="${i}"><p><b>${i + 1}.</b> ${esc(q.q)}</p>${q.op.map((o, k) => `<button data-op="${k}">${esc(o)}</button>`).join('')}</div>`).join('')}</div>`; }
function ligarQuiz(r, qs) { const resp = qs.map(() => null); r.querySelectorAll('.qz').forEach(z => z.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { som('clique'); const i = +z.dataset.q; resp[i] = +b.dataset.op; z.querySelectorAll('[data-op]').forEach(x => x.classList.toggle('on', x === b)); })); return () => resp; }
function gabaritoHTML(qs, resp, gab) { if (!gab) return ''; return `<div class="gab5">${qs.map((q, i) => { const ok = resp[i] === gab[i]; return `<p class="${ok ? 'ok' : 'erro'}">${ok ? '✓' : '✗'} ${esc(q.q)}<br><small>Resposta: ${esc(q.op[gab[i]])}</small></p>`; }).join('')}</div>`; }

// ======================= 1º ano: Vice Jobs =======================
let cacheJobs = null, buscandoJobs = false;
async function carregarJobs(forcar = false) { if (buscandoJobs || (!forcar && cacheJobs && Date.now() - cacheJobs.t < 25000)) return; buscandoJobs = true;
  try { const r = await acao({ tipo: 'jobsLista' }); cacheJobs = { ...r, t: Date.now() }; if (S.app === 'jobs') renderApp(); } catch {} finally { buscandoJobs = false; } }
function telaJobs() {
  const eu = S.eu, J = eu.jobs || { creditos: 0, feitos: 0, ganhos: 0, hist: [] }; const aba = S.sub || 'vagas'; const filtro = S.filtroJobs || 'todas';
  let h = cab('Vice Jobs', 'linear-gradient(90deg,#0b57d0,#e8710a)', `<span class="cred5">⚡ ${J.creditos} crédito${J.creditos === 1 ? '' : 's'}</span>`) + `<div class="corpo-app jobs5">`;
  h += tabs([['vagas', 'Vagas'], ['feitos', `Meus trampos (${J.feitos})`], ['galeria', 'Galeria']], aba);
  if (aba === 'vagas') {
    h += `<p class="peq">Trampos de verdade para empresas da cidade: arte, mídia e programação. A paga depende da nota da entrega. Você ganha 1 crédito por jogada e 2 nas casas <b>JOBS</b>.</p>`;
    if (J.ativo) h += `<button class="pend4 jobs-ativo" data-continuar><b>Trampo em andamento</b><span>Toque para continuar</span></button>`;
    h += `<div class="chips5">${[['todas', 'Todas'], ...Object.entries(AREAS_JOBS).map(([id, a]) => [id, `${a.ic} ${a.nome}`])].map(([id, n]) => `<button data-filtro="${id}" class="${filtro === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    if (!cacheJobs) h += '<p class="peq">Carregando vagas…</p>';
    else { const l = cacheJobs.jobs.filter(j => filtro === 'todas' || j.area === filtro);
      h += `<div class="vagas5">${l.map(j => { const A = AREAS_JOBS[j.area]; return `<button class="vaga5 ${j.feito ? 'feita' : ''}" data-job="${j.id}"><i style="background:${j.emp.cor}">${esc(j.emp.ic || '★')}</i><span><b>${esc(j.cargo)}</b><small>${esc(j.emp.nome)} · ${esc(j.emp.ramo || '')}</small><em>${esc(j.brief)}</em></span><strong>até ${brl(j.paga)}<small style="color:${A.cor}">${A.ic} ${A.nome}${j.feito ? ' · feito' : ''}</small></strong></button>`; }).join('')}</div>`; }
  } else if (aba === 'feitos') {
    h += `<div class="cartao4 claro4">${linha('Trampos feitos', J.feitos)}${linha('Ganhos', brl(J.ganhos))}${Object.entries(AREAS_JOBS).map(([id, a]) => linha(`${a.ic} ${a.nome}`, (J.areas || {})[id] || 0)).join('')}</div>`;
    h += `<div class="hist5">${(J.hist || []).map(x => `<div class="lin2"><span>${esc(x.id)} · ${x.chave ? `<img src="${imgUrl(S.c, x.chave)}" alt="" loading="lazy">` : ''}</span><b style="color:${notaCor(x.nota)}">nota ${x.nota} · ${brl(x.pago)}</b></div>`).join('') || '<p class="peq">Nenhum trampo ainda.</p>'}</div>`;
  } else h += galeriaHTML();
  return h + '</div>';
}
function posJobs(r) { ligarAbas(r); carregarJobs();
  r.querySelectorAll('[data-filtro]').forEach(b => b.onclick = () => { som('clique'); S.filtroJobs = b.dataset.filtro; renderApp(); });
  r.querySelectorAll('[data-job]').forEach(b => b.onclick = () => { som('clique'); const j = cacheJobs.jobs.find(x => x.id === b.dataset.job); detalheJob(j); });
  const c = r.querySelector('[data-continuar]'); if (c) c.onclick = async () => { const at = cacheJobs && cacheJobs.ativo; const j = at && cacheJobs.jobs.find(x => x.id === at.id); if (j) abrirTrampo(j, at); else { await carregarJobs(true); } };
  ligarGaleria(r); }
function detalheJob(j) { const A = AREAS_JOBS[j.area]; const ativo = S.eu.jobs && S.eu.jobs.ativo;
  const como = { desenho: 'Desenhe no app seguindo o briefing. Conta: capricho (traços), cores e tempo dedicado.', foto: 'Tire uma foto com a câmera (ou envie um arquivo), marque o checklist e escreva a legenda.', quiz: 'Responda 4 perguntas de lógica. A nota é a porcentagem de acertos.', blocos: 'Programe o robô com blocos até a bandeira. Menos blocos, nota maior.' }[j.modo];
  UI.sheet(`<div class="peq" style="color:${A.cor}">${A.ic} ${A.nome.toUpperCase()} · ${esc(j.emp.nome)}</div><h3>${esc(j.cargo)}</h3><p class="brief5">“${esc(j.brief)}”</p><p class="peq">${esc(como)}</p>${linha('Paga (nota 100)', brl(j.paga))}${linha('Paga mínima', brl(Math.round(j.paga * .3)))}
    <button class="btn bloco" id="acj">${ativo && ativo.id === j.id ? 'Continuar' : ativo ? 'Termine o trampo atual' : 'Aceitar (1 crédito)'}</button>${ativo && ativo.id !== j.id ? '<button class="btn sec bloco" id="desj">Desistir do trampo atual</button>' : ''}`, (s) => {
    s.querySelector('#acj').onclick = async () => { if (ativo && ativo.id !== j.id) return; try { const r = await acao({ tipo: 'jobAceitar', id: j.id }); UI.fecharSheet(); cacheJobs = null; carregarJobs(true); abrirTrampo(j, r); } catch {} };
    const d = s.querySelector('#desj'); if (d) d.onclick = async () => { await acao({ tipo: 'jobDesistir' }); UI.fecharSheet(); cacheJobs = null; carregarJobs(true); }; }); }
function abrirTrampo(j, at) { const A = AREAS_JOBS[j.area];
  const topo = `<div class="brief5 cab5"><i style="background:${j.emp.cor}">${esc(j.emp.ic || '★')}</i><div><b>${esc(j.emp.nome)} · ${esc(j.cargo)}</b><p>“${esc(j.brief)}”</p></div></div>`;
  if (j.modo === 'desenho') { const { o, fechar } = oficina(`${A.ic} Prancheta`, A.cor, `${topo}<div class="pr-host"></div><button class="btn bloco" id="ent5">Entregar desenho</button>`);
    const P = montarDesenho(o.querySelector('.pr-host'), { fundo: 'papel' });
    o.querySelector('#ent5').onclick = async (e) => { if (P.meta().tracos < 3) { UI.toast('Desenhe um pouco mais antes de entregar.'); return; } e.target.disabled = true; e.target.textContent = 'Enviando…';
      try { const chave = await enviarImagem(S, P.exportar('jpeg', 512), 'obra'); const r = await acao({ tipo: 'jobEntregar', id: j.id, chave, meta: P.meta() }); fechar(); fimTrampo(j, r); } catch (err) { e.target.disabled = false; e.target.textContent = 'Entregar desenho'; UI.toast(err.message || 'Falhou. Tente de novo.'); } }; }
  else if (j.modo === 'foto') { let dados = null; const { o, fechar } = oficina(`${A.ic} Câmera`, A.cor, `${topo}<div class="cam-host"></div><div class="chk5"><label><input type="checkbox" data-chk> Enquadramento: o assunto está inteiro e centralizado</label><label><input type="checkbox" data-chk> Luz: dá para ver bem, sem contraluz</label><label><input type="checkbox" data-chk> Combina com o briefing</label></div><textarea id="leg5" maxlength="140" placeholder="Legenda para o post da empresa (até 140 letras)"></textarea><button class="btn bloco" id="ent5">Entregar foto</button>`, { onFechar: () => cam.parar() });
    const cam = montarCamera(o.querySelector('.cam-host'), { onFoto: (d) => { dados = d; } });
    o.querySelector('#ent5').onclick = async (e) => { if (!dados) { UI.toast('Tire ou envie uma foto primeiro.'); return; } e.target.disabled = true; e.target.textContent = 'Enviando…';
      try { const chave = await enviarImagem(S, dados, 'obra'); const chk = o.querySelectorAll('[data-chk]:checked').length; const r = await acao({ tipo: 'jobEntregar', id: j.id, chave, meta: { chk }, legenda: o.querySelector('#leg5').value }); cam.parar(); fechar(); fimTrampo(j, r); } catch (err) { e.target.disabled = false; e.target.textContent = 'Entregar foto'; UI.toast(err.message || 'Falhou.'); } }; }
  else if (j.modo === 'quiz') { const qs = at.quiz || []; const { o, fechar } = oficina(`${A.ic} Lógica`, A.cor, `${topo}${htmlQuiz(qs)}<button class="btn bloco" id="ent5">Entregar respostas</button>`); const resp = ligarQuiz(o, qs);
    o.querySelector('#ent5').onclick = async (e) => { if (resp().some(x => x == null) && !confirm('Tem pergunta sem resposta. Entregar assim mesmo?')) return; e.target.disabled = true; try { const rr = resp(); const r = await acao({ tipo: 'jobEntregar', id: j.id, resp: rr }); fechar(); fimTrampo(j, r, gabaritoHTML(qs, rr, r.gab)); } catch { e.target.disabled = false; } }; }
  else { const f = at.fase; const { o, fechar } = oficina(`${A.ic} Blocos`, A.cor, `${topo}<div class="blk-host"></div><button class="btn bloco" id="ent5">Entregar programa</button>`); const E = montarBlocos(o.querySelector('.blk-host'), f);
    o.querySelector('#ent5').onclick = async (e) => { if (!E.blocos()) { UI.toast('Monte o programa primeiro.'); return; } e.target.disabled = true; try { const r = await acao({ tipo: 'jobEntregar', id: j.id, prog: E.prog() }); fechar(); fimTrampo(j, r, r.ok ? `<p>${'★'.repeat(r.estrelas || 0)}${'☆'.repeat(3 - (r.estrelas || 0))} · ${r.blocos} blocos</p>` : `<p>O robô não chegou: ${esc(r.erro || '')}</p>`); } catch { e.target.disabled = false; } }; } }
function fimTrampo(j, r, extra = '') { cacheJobs = null; carregarJobs(true); som(r.nota >= 60 ? 'conquista' : 'efeito'); vibrar([40, 30, 80]);
  resultado(`<div class="peq">TRAMPO ENTREGUE</div><div class="nota5" style="--c:${notaCor(r.nota)}"><b>${r.nota}</b><small>nota</small></div><h3 style="text-align:center">+ ${brl(r.pago)}</h3><p class="peq" style="text-align:center">${esc(j.emp.nome)} pagou pela entrega${j.modo === 'desenho' || j.modo === 'foto' ? ' e a obra foi para a galeria da turma' : ''}.</p>${extra}`); }
// ---------- Galeria (1º ano; também aparece no telão) ----------
function galeriaHTML() { const g = (S.estado.galeria || []); if (!g.length) return '<p class="peq">A galeria da turma ainda está vazia. Faça um trampo de arte ou mídia!</p>';
  return `<div class="gal5">${g.map(x => `<button data-gid="${x.gid}"><img src="${imgUrl(S.c, x.chave)}" alt="${esc(x.tit)}" loading="lazy"><span><b>${esc(pri(x.n))}</b>${x.est ? ` ${'★'.repeat(x.est)}` : ''}<em>♥ ${(x.likes || []).length}</em></span></button>`).join('')}</div>`; }
function ligarGaleria(r) { r.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => { som('clique'); const x = (S.estado.galeria || []).find(g => g.gid === b.dataset.gid); if (!x) return; const curti = (x.likes || []).includes(S.pid);
  UI.sheet(`<img class="gal5-big" src="${imgUrl(S.c, x.chave)}" alt=""><h3>${esc(x.tit)}</h3><p class="peq">${esc(x.n)} · ${esc(x.emp || '')} · nota ${x.nota}${x.est ? ` · professor: ${'★'.repeat(x.est)}` : ''}</p>${x.legenda ? `<p>“${esc(x.legenda)}”</p>` : ''}${x.brief ? `<p class="peq">Briefing: ${esc(x.brief)}</p>` : ''}${x.pid !== S.pid ? `<button class="btn bloco" id="curtir5">${curti ? '♥ Curtido' : '♡ Curtir'}</button>` : ''}`, (s) => { const c = s.querySelector('#curtir5'); if (c) c.onclick = async () => { try { await acao({ tipo: 'curtir', gid: x.gid }); som('efeito'); UI.fecharSheet(); } catch {} }; }); }); }
function telaGaleria() { return cab('Galeria da turma', 'linear-gradient(90deg,#d01884,#8430ce)') + `<div class="corpo-app">${galeriaHTML()}</div>`; }

// ======================= Dev Life: Cyberdeck =======================
let cacheMini = null;
async function carregarMini() { try { const r = await acao({ tipo: 'miniAtual' }); cacheMini = { ...r, t: Date.now() }; if (S.app === 'deck') renderApp(); } catch {} }
const nivelDe = (xp) => { let n = NIVEIS_DEV[0]; for (const x of NIVEIS_DEV) if (xp >= x.xp) n = x; return n; };
function rankingDev() { const pubs = Object.entries(S.estado.pub).filter(([, p]) => p.st === 'ok' && !p.rm);
  const md = [...pubs].sort((a, b) => (b[1].sc || 0) - (a[1].sc || 0)).slice(0, 10), bt = [...pubs].filter(([, p]) => p.val > 0).sort((a, b) => b[1].val - a[1].val).slice(0, 10);
  const lin = ([id, p], i, v) => `<div class="rk5 ${id === S.pid ? 'eu' : ''}"><b>${i + 1}</b><span>${esc(p.n)}<small>${esc((NIVEIS_DEV[p.nv || 0] || {}).nome || '')}${p.em ? ' · ' + esc(p.em) : ''}${p.su ? ' · 🚀 ' + esc(p.su) : ''}</small></span><em>${v}</em></div>`;
  return `<h4>🏆 Melhor Dev</h4>${md.map((x, i) => lin(x, i, `${x[1].sc || 0} pts`)).join('')}<h4>🚀 Big Tech (valuation)</h4>${bt.map((x, i) => lin(x, i, brl(x[1].val))).join('') || '<p class="peq">Nenhuma startup ainda.</p>'}<p class="peq">Meta Big Tech: ${brl(BIGTECH_VAL)} de valuation.</p>`; }
function telaDeck() {
  const d = S.eu.dev || {}; const nv = nivelDe(d.xp || 0), prox = NIVEIS_DEV[nv.n + 1]; const aba = S.sub || 'term'; const R = REGIOES_DEV[d.local] || {};
  let h = cab('<span class="mono5">&gt;_ cyberdeck</span>', '#001018') + `<div class="corpo-app deck5">`;
  h += `<div class="deck-st"><div><small>NÍVEL</small><b>${esc(nv.nome)}</b></div><div><small>XP</small><b>${Math.round(d.xp || 0)}${prox ? `<i>/${prox.xp}</i>` : ''}</b></div><div><small>REP</small><b>${Math.round(d.rep || 0)}</b></div><div><small>★ OSS</small><b>${Math.round(d.os || 0)}</b></div></div>`;
  h += prox ? barra((d.xp || 0) - nv.xp, prox.xp - nv.xp, '#00e5ff') : ''; h += `<div class="deck-l"><span>burnout</span>${barra(d.burn || 0, 100, (d.burn || 0) > 60 ? '#ff1744' : '#ffab00')}<span>${Math.round(d.burn || 0)}%</span></div><div class="deck-l"><span>skill IA</span>${barra(d.ia || 0, 100, '#18ffff')}<span>${Math.round(d.ia || 0)}</span></div>`;
  h += `<p class="mono5 peq">📍 ${esc(R.nome || '—')}${d.remoto ? ' · remoto' : ''} · trilha: <b>${d.trilha === 'bigtech' ? 'BIG TECH' : 'MELHOR DEV'}</b>${S.eu.emprego ? ` · ${esc(S.eu.emprego.cargo || '')} @ ${esc(S.eu.emprego.empresa || '')}` : ' · sem emprego'}</p>`;
  h += tabs([['term', 'terminal'], ['carreira', 'carreira'], ['startup', 'startup'], ['rank', 'ranking']], aba);
  if (aba === 'term') { const m = cacheMini && cacheMini.mini;
    if (m) h += `<button class="term5 alerta" data-mini><b>$ desafio_aberto --${m.tipo}</b><span>${m.origem === 'entrevista' ? `Entrevista na ${esc(m.emp || '')}` : m.origem}: toque para resolver</span></button>`;
    h += `<div class="term5 log5"><p>$ treino --energia ${d.creditos || 0}</p><p class="peq">Ganhe 1 energia por jogada. Treinar dá XP (sem prêmio em dinheiro).</p><div class="row5"><button class="btn" data-treino="quiz" ${(d.creditos || 0) <= 0 || m ? 'disabled' : ''}>quiz de lógica</button><button class="btn" data-treino="blocos" ${(d.creditos || 0) <= 0 || m ? 'disabled' : ''}>blocos</button></div></div>`;
    h += `<p class="peq mono5">minis resolvidos: ${d.minis || 0}</p>`; }
  else if (aba === 'carreira') { h += `<div class="trilha5"><button data-trilha="dev" class="${d.trilha !== 'bigtech' ? 'on' : ''}"><b>🏆 Melhor Dev</b><small>XP, senioridade, reputação e open source.</small></button><button data-trilha="bigtech" class="${d.trilha === 'bigtech' ? 'on' : ''}"><b>🚀 Big Tech</b><small>Startup, investimento e valuation de ${brl(BIGTECH_VAL)}.</small></button></div>`;
    h += `<div class="cartao4">${linha('Salário', S.eu.emprego ? brl(S.eu.emprego.salario) : '—')}${linha('Vistos', (d.vistos || []).join(', ') || 'nenhum')}${linha('Dívida', brl(d.divida || 0))}</div><h4>Níveis</h4>${NIVEIS_DEV.map(n => linha(`${n.n <= nv.n ? '✓' : '·'} ${n.nome}`, `${n.xp} XP · ${brl(n.sal)}`)).join('')}`; }
  else if (aba === 'startup') { const su = d.startup;
    if (!su || su.quebrou) { h += `<p class="peq">${su && su.quebrou ? 'Sua startup quebrou. Dá para tentar de novo.' : 'Fundar uma startup muda sua trilha para Big Tech e você sai do emprego.'}</p><div class="ideias5">${[['ia', 'IA para pequenos negócios'], ['fintech', 'Fintech de crédito'], ['edtech', 'App de estudos'], ['agro', 'Agritech do café'], ['games', 'Estúdio de games'], ['log', 'Logística por app']].map(([id, n]) => `<button data-fundar="${id}">${esc(n)}</button>`).join('')}</div>`; }
    else { const pr = RODADAS[su.rodada + 1]; h += `<div class="cartao4">${linha('Startup', esc(su.nome))}${linha('Ideia', esc(su.ideia))}${linha('Usuários', su.users.toLocaleString('pt-BR'))}${linha('Receita/mês', brl(su.mrr || 0))}${linha('Caixa', brl(su.caixa))}${linha('Equipe', su.equipe)}${linha('Produto', su.produto)}${linha('Sua parte', Math.round(su.equity * 100) + '%')}${linha('Valuation', brl(su.val || 0))}${linha('Rodada', RODADAS[su.rodada].nome)}</div>`;
      h += `<div class="row5 wrap5"><button class="btn" data-su="produto">Melhorar produto</button><button class="btn" data-su="marketing">Marketing</button><button class="btn" data-su="contratar">Contratar</button><button class="btn sec" data-su="pivot">Pivotar</button>${pr ? `<button class="btn" data-su="captar">Captar ${esc(pr.nome)}</button>` : ''}</div>`; } }
  else h += rankingDev();
  return h + '</div>'; }
function posDeck(r) { ligarAbas(r); if (!cacheMini || Date.now() - cacheMini.t > 15000) carregarMini();
  r.querySelectorAll('[data-treino]').forEach(b => b.onclick = async () => { try { await acao({ tipo: 'miniTreino', modo: b.dataset.treino }); await carregarMini(); abrirMini(); } catch {} });
  const m = r.querySelector('[data-mini]'); if (m) m.onclick = () => abrirMini();
  r.querySelectorAll('[data-trilha]').forEach(b => b.onclick = async () => { try { await acao({ tipo: 'trilha', tr: b.dataset.trilha }); som('efeito'); } catch {} });
  r.querySelectorAll('[data-fundar]').forEach(b => b.onclick = async () => { if (!confirm('Fundar a startup? Você sai do emprego e 60% do seu dinheiro vira caixa da empresa.')) return; try { const x = await acao({ tipo: 'startup', fundar: b.dataset.fundar }); resultado((x.msgs || []).map(t => `<p>${esc(t)}</p>`).join('')); } catch {} });
  r.querySelectorAll('[data-su]').forEach(b => b.onclick = async () => { try { const x = await acao({ tipo: 'startup', acao: b.dataset.su }); resultado((x.msgs || []).map(t => `<p>${esc(t)}</p>`).join('') || '<p>Feito.</p>'); } catch {} }); }
export async function abrirMini() { if (!cacheMini || !cacheMini.mini) await carregarMini(); const m = cacheMini && cacheMini.mini; if (!m) { UI.toast('Nenhum desafio aberto.'); return; }
  const tit = m.origem === 'entrevista' ? `☎ Entrevista · ${esc(m.emp || '')}` : m.tipo === 'quiz' ? '$ quiz --logica' : '$ robo --blocos';
  if (m.quiz) { const { o, fechar } = oficina(tit, '#00e5ff', `<p class="mono5 peq">Responda e envie. Nota ≥ 60 numa entrevista = oferta de emprego.</p>${htmlQuiz(m.quiz)}<button class="btn bloco" id="ent5">enviar</button>`, { cls: 'deck-of' }); const resp = ligarQuiz(o, m.quiz);
    o.querySelector('#ent5').onclick = async (e) => { e.target.disabled = true; try { const rr = resp(); const r = await acao({ tipo: 'miniEntregar', resp: rr }); fechar(); cacheMini = null; fimMini(r, gabaritoHTML(m.quiz, rr, r.gab)); } catch { e.target.disabled = false; } }; }
  else { const nv = (S.eu.dev || {}).nivel || 0; const { o, fechar } = oficina(tit, '#00e5ff', `<div class="blk-host"></div><button class="btn bloco" id="ent5">compilar e enviar</button>`, { cls: 'deck-of' }); const E = montarBlocos(o.querySelector('.blk-host'), m.fase, { seLivre: nv >= 2, tema: 'neon' });
    o.querySelector('#ent5').onclick = async (e) => { if (!E.blocos()) { UI.toast('Monte o programa.'); return; } e.target.disabled = true; try { const r = await acao({ tipo: 'miniEntregar', prog: E.prog() }); fechar(); cacheMini = null; fimMini(r, r.ok ? `<p>${'★'.repeat(r.estrelas || 0)} · ${r.blocos} blocos</p>` : `<p>Falhou: ${esc(r.erro || '')}</p>`); } catch { e.target.disabled = false; } }; } }
function fimMini(r, extra) { som((r.nota || 0) >= 60 ? 'conquista' : 'efeito'); resultado(`<div class="peq mono5">BUILD ${r.nota >= 60 ? 'PASSOU' : 'FALHOU'}</div><div class="nota5" style="--c:${notaCor(r.nota || 0)}"><b>${r.nota ?? 0}</b><small>nota</small></div>${(r.msgs || []).map(t => `<p>${esc(t)}</p>`).join('')}${extra || ''}`); }

// ======================= Logística: Vice Log =======================
const logoUrl = (p) => p && p.lg ? imgUrl(S.c, p.lg) : null;
export function caminhaoPrevia(q, logo, tam = 220) { return `<svg viewBox="-260 -130 520 260" width="${tam}" height="${tam / 2}">${caminhaoSVG({ ...q, vez: 0 }, 'prev' + (q.fv || 'x'), { logo, ang: 0 }).replace(/<text y="[^"]*" text-anchor="middle" font-size="34"[^>]*>[^<]*<\/text>/, '')}</svg>`; }
function rankingLog() { const pubs = Object.entries(S.estado.pub).filter(([, p]) => p.st === 'ok' && !p.rm && p.en).sort((a, b) => (b[1].val || 0) - (a[1].val || 0));
  return `<div class="rklog5">${pubs.map(([id, p], i) => `<div class="rk5 ${id === S.pid ? 'eu' : ''}"><b>${i + 1}</b><i class="lg5" style="background:${p.lcor}">${logoUrl(p) ? `<img src="${logoUrl(p)}" alt="">` : esc((p.en || '?')[0])}</i><span>${esc(p.en)}<small>${esc(pri(p.n))} · ${p.fr} veíc. · ${'★'.repeat(Math.round((p.rp || 0) / 20))}${'☆'.repeat(5 - Math.round((p.rp || 0) / 20))}</small></span><em>${brl(p.val || 0)}</em></div>`).join('') || '<p class="peq">Nenhuma transportadora ainda.</p>'}</div>`; }
function telaVicelog() {
  const L = S.eu.log; if (!L) return cab('Vice Log', '#0b8043') + `<div class="corpo-app"><p>Você ainda não criou a sua transportadora.</p><button class="btn bloco" data-criar>Abrir o Criador de empresa</button></div>`;
  const p = S.estado.pub[S.pid] || {}; const aba = S.sub || 'empresa'; const est = Math.round(L.rep / 20);
  let h = cab(esc(L.nome), L.cor) + `<div class="corpo-app vlog5">`;
  h += `<div class="vlog-topo" style="--lc:${L.cor}"><div class="caixa5 mini">${L.logo ? `<img src="${imgUrl(S.c, L.logo)}" alt="logo">` : ''}</div><div><b>${esc(L.nome)}</b><small>${esc(L.slogan || '')}</small><span>${'★'.repeat(est)}${'☆'.repeat(5 - est)} · ${esc(ESPECIALIDADES[L.esp].nome)} · ${esc(SEDES[L.sede] || '')}</span></div></div>`;
  h += tabs([['empresa', 'Painel'], ['frota', `Frota (${L.frota.length})`], ['contratos', 'Contratos'], ['rank', 'Ranking']], aba);
  if (aba === 'empresa') { const dem = L.contratos.filter(c => c.meses > 0).reduce((s, c) => s + c.lotes, 0);
    h += `<div class="kpi5"><div><small>Caixa</small><b class="${S.eu.dinheiro < 0 ? 'neg' : ''}">${brl(S.eu.dinheiro)}</b></div><div><small>Valor da empresa</small><b>${brl(p.val || 0)}</b></div><div><small>Capacidade</small><b>${p.cap || 0} lotes</b></div><div><small>Contratada</small><b class="${dem > (p.cap || 0) ? 'neg' : ''}">${dem} lotes</b></div><div><small>Entregas</small><b>${L.entregas}</b></div><div><small>Atrasos</small><b>${L.atrasos}</b></div></div>`;
    h += `<div class="cartao4 claro4">${linha('Reputação (SLA)', `${Math.round(L.rep)}/100`)}${linha('CDs parceiros', L.cds.map(m => MARCAS_LOG[m].nome).join(', ') || 'nenhum')}${linha('Filiais', L.filiais.join(', ') || 'só a sede')}${linha('Tecnologia', ['planilha', 'rastreamento', 'roteirizador', 'app + IA de rotas'][Math.floor(L.tec)] || '')}${linha('Equipe de escritório', L.equipe || 0)}</div>`;
    h += `<p class="peq">Contratada acima da capacidade = atraso, multa e reputação caindo. Capacidade ociosa vira frete avulso (paga menos).</p>`; }
  else if (aba === 'frota') { h += L.frota.map(v => { const V = VEICULOS[v.t]; return `<div class="veic5"><div class="vprev">${caminhaoPrevia({ fv: v.t, lcor: L.cor, en: L.nome }, L.logo ? imgUrl(S.c, L.logo) : null, 120)}</div><div><b>${esc(v.nome)}</b><small>${V.cap} lotes · ${brl(V.op)}/mês + motorista</small>${barra(v.saude, 100, v.saude > 60 ? '#188038' : v.saude > 30 ? '#f29900' : '#d93025')}<small>saúde ${Math.round(v.saude)}% · vale ${brl(v.valor)}</small></div><button class="btn sec mini5" data-vender="${v.id}">Vender</button></div>`; }).join('');
    h += `<div class="row5"><button class="btn" data-manut="1">Revisão completa</button><button class="btn sec" data-manut="0.5">Revisão parcial</button></div><h4>Comprar veículo</h4>`;
    h += [...ORDEM_FROTA, 'frio'].map(t => { const V = VEICULOS[t]; const lib = V.nivel <= (S.eu.cap || 1); const I = ((S.estado.econ || {}).indice || 1); return `<div class="veic5 ${lib ? '' : 'trava'}"><div class="vprev">${caminhaoPrevia({ fv: t, lcor: L.cor, en: L.nome }, L.logo ? imgUrl(S.c, L.logo) : null, 120)}</div><div><b>${esc(V.nome)}</b><small>${V.cap} lotes/mês · ${esc(V.desc)}</small><small>${brl(V.preco * I)} · custo ${brl(V.op * I)}/mês + motorista</small></div>${lib ? `<div class="col5"><button class="btn mini5" data-comprar="${t}" data-modo="vista">À vista</button><button class="btn sec mini5" data-comprar="${t}" data-modo="fin">Financiar</button></div>` : `<span class="peq">ano ${V.nivel}</span>`}</div>`; }).join(''); }
  else if (aba === 'contratos') { const at = L.contratos.filter(c => c.meses > 0); h += at.map(c => { const M = MARCAS_LOG[c.marca]; return `<div class="ctr5" style="--m:${M.cor};--m2:${M.cor2}"><i>${esc(M.nome[0])}</i><div><b>${esc(M.nome)}</b><small>${c.lotes} lote(s)/mês · faltam ${c.meses} meses · prazo ${c.sla}%</small></div><em>${brl(c.valor)}/mês</em></div>`; }).join('') || '<p class="peq">Sem contratos ativos. Caia nas casas de contrato e CD para fechar novos.</p>'; }
  else h += rankingLog();
  return h + '</div>'; }
function posVicelog(r) { ligarAbas(r); const c = r.querySelector('[data-criar]'); if (c) c.onclick = () => criadorEmpresa();
  r.querySelectorAll('[data-comprar]').forEach(b => b.onclick = async () => { const V = VEICULOS[b.dataset.comprar]; if (!confirm(`${b.dataset.modo === 'vista' ? 'Comprar à vista' : 'Financiar (20% de entrada, 48x a 1,5% a.m.)'}: ${V.nome}?`)) return; try { const x = await acao({ tipo: 'comprarVeiculo', veic: b.dataset.comprar, modo: b.dataset.modo }); som('conquista'); resultado((x.msgs || []).map(t => `<p>${esc(t)}</p>`).join('')); } catch {} });
  r.querySelectorAll('[data-vender]').forEach(b => b.onclick = async () => { if (!confirm('Vender este veículo?')) return; try { const x = await acao({ tipo: 'venderVeiculo', id: b.dataset.vender }); resultado(((x && x.msgs) || ['Vendido.']).map(t => `<p>${esc(t)}</p>`).join('')); } catch {} });
  r.querySelectorAll('[data-manut]').forEach(b => b.onclick = async () => { try { const x = await acao({ tipo: 'manutencao', parcial: b.dataset.manut !== '1' }); resultado((x.msgs || []).map(t => `<p>${esc(t)}</p>`).join('')); } catch {} }); }
// ---------- Criador de empresa (antes do tabuleiro) ----------
const CORES_LOG = ['#0b8043', '#1a73e8', '#d93025', '#f29900', '#8430ce', '#00897b', '#202124', '#e91e63', '#6d4c41', '#fbbc04'];
export function criadorEmpresa(onPronto = null) { if (document.querySelector('.criador5')) return;
  const st = { passo: 0, nome: '', slogan: '', cor: CORES_LOG[0], esp: 'ecommerce', sede: 'varginha', veic: 'moto', logo: null };
  const { o, fechar } = oficina('Criador de empresa', '#0b8043', `<div class="cri-passos">${['Logo', 'Nome', 'Ramo', 'Sede'].map((n, i) => `<span data-p="${i}">${i + 1}. ${n}</span>`).join('')}</div><div class="cri-corpo"></div><div class="cri-nav"><button class="btn sec" data-ant>Voltar</button><button class="btn" data-prox>Próximo</button></div>`, { cls: 'criador5' });
  o.querySelector('.of-x').style.visibility = 'hidden'; const corpo = o.querySelector('.cri-corpo'); let P = null;
  const prev = () => `<div class="cri-prev">${caminhaoPrevia({ fv: st.veic === 'van' ? 'van' : 'truck', lcor: st.cor, en: st.nome || 'SUA MARCA' }, st.logo, 260)}<b style="color:${st.cor}">${esc(st.nome || 'Sua transportadora')}</b><small>${esc(st.slogan || '')}</small></div>`;
  const pintar = () => { o.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('on', +x.dataset.p === st.passo)); o.querySelector('[data-ant]').style.visibility = st.passo ? 'visible' : 'hidden'; o.querySelector('[data-prox]').textContent = st.passo === 3 ? 'Fundar a empresa 🚚' : 'Próximo';
    if (st.passo === 0) { corpo.innerHTML = `<p>Desenhe a <b>logo</b> da sua transportadora na caixa. Ela vai aparecer no baú do caminhão, no telão e no ranking.</p><div class="pr-host"></div>`; P = montarDesenho(corpo.querySelector('.pr-host'), { fundo: 'caixa' }); }
    else if (st.passo === 1) { corpo.innerHTML = `${prev()}<label>Nome da empresa<input id="cn" maxlength="28" value="${esc(st.nome)}" placeholder="Ex.: Rapidão do Sul"></label><label>Slogan<input id="cs" maxlength="60" value="${esc(st.slogan)}" placeholder="Ex.: Chegou, tá entregue."></label><div class="cores5">${CORES_LOG.map(c => `<button data-cor="${c}" style="background:${c}" class="${st.cor === c ? 'on' : ''}" aria-label="cor"></button>`).join('')}</div>`;
      corpo.querySelector('#cn').oninput = (e) => { st.nome = e.target.value; corpo.querySelector('.cri-prev').outerHTML = prev(); }; corpo.querySelector('#cs').oninput = (e) => { st.slogan = e.target.value; };
      corpo.querySelectorAll('[data-cor]').forEach(b => b.onclick = () => { st.cor = b.dataset.cor; pintar(); }); }
    else if (st.passo === 2) corpo.innerHTML = `<p>Especialidade (dá bônus em contratos do mesmo tipo):</p><div class="esp5">${Object.entries(ESPECIALIDADES).map(([id, E]) => `<button data-esp="${id}" class="${st.esp === id ? 'on' : ''}"><b>${esc(E.nome)}</b><small>${esc(E.txt)}</small></button>`).join('')}</div>`;
    else corpo.innerHTML = `${prev()}<p>Cidade-sede:</p><div class="chips5">${Object.entries(SEDES).map(([id, n]) => `<button data-sede="${id}" class="${st.sede === id ? 'on' : ''}">${esc(n)}</button>`).join('')}</div><p>Primeiro veículo:</p><div class="esp5"><button data-veic="moto" class="${st.veic === 'moto' ? 'on' : ''}"><b>Moto baú</b><small>Barata. Sobra mais caixa (${brl(24000)}).</small></button><button data-veic="van" class="${st.veic === 'van' ? 'on' : ''}"><b>Van de carga</b><small>Carrega 5 lotes. Começa com pouco caixa (${brl(9000)}).</small></button></div>`;
    corpo.querySelectorAll('[data-esp]').forEach(b => b.onclick = () => { st.esp = b.dataset.esp; pintar(); }); corpo.querySelectorAll('[data-sede]').forEach(b => b.onclick = () => { st.sede = b.dataset.sede; pintar(); }); corpo.querySelectorAll('[data-veic]').forEach(b => b.onclick = () => { st.veic = b.dataset.veic; pintar(); }); };
  o.querySelector('[data-ant]').onclick = () => { st.passo = Math.max(0, st.passo - 1); pintar(); };
  o.querySelector('[data-prox]').onclick = async (e) => { som('clique');
    if (st.passo === 0) { if (P.vazio()) { UI.toast('Desenhe a logo primeiro (pode ser simples!).'); return; } st.logoDados = P.exportar('png', 256); st.logo = st.logoDados; }
    if (st.passo === 1 && st.nome.trim().length < 2) { UI.toast('Dê um nome para a empresa.'); return; }
    if (st.passo < 3) { st.passo++; pintar(); return; }
    e.target.disabled = true; e.target.textContent = 'Fundando…';
    try { const chave = await enviarImagem(S, st.logoDados, 'logo'); await acao({ tipo: 'criarEmpresa', nome: st.nome.trim(), slogan: st.slogan.trim(), cor: st.cor, esp: st.esp, sede: st.sede, veiculo: st.veic, logo: chave });
      som('conquista'); vibrar([60, 40, 160]); fechar(); onPronto && onPronto(); }
    catch (err) { e.target.disabled = false; e.target.textContent = 'Fundar a empresa 🚚'; UI.toast(err.message || 'Falhou.'); } };
  pintar(); }

// ---------- registro ----------
export function appsDoModo5() { const m = modo5(); const base = appsDaVida4();
  if (m === 'primeiro') return ['maps', 'jobs', 'galeria5', ...base.filter(a => a !== 'maps' && a !== 'imoveis')];
  if (m === 'dev') return ['maps', 'deck', ...base.filter(a => !['maps', 'imoveis', 'galeria'].includes(a))];
  if (m === 'log') return ['maps', 'vicelog', 'banco', 'turma', 'zap', 'telefone', 'email', 'camera', 'historia', 'notas', 'ajustes'];
  return base; }
export function instalarApps5() {
  registrarApps({ jobs: { tela: telaJobs, pos: posJobs, icone: ICONES5.jobs }, galeria5: { tela: telaGaleria, pos: ligarGaleria, icone: ICONES5.galeria5 }, deck: { tela: telaDeck, pos: posDeck, icone: ICONES5.deck }, vicelog: { tela: telaVicelog, pos: posVicelog, icone: ICONES5.vicelog } });
  UI.apps = appsDoModo5; }
export { MODOS };
