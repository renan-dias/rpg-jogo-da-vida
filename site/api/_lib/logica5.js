// Motor da v5: modos de jogo sobre o motor da v4 (vez, D20, dado 0/1 → D6, bens).
//  vida     → Vida clássica (exatamente a v4, tabuleiro de 184 casas)
//  primeiro → 1º ano: dos 15 aos 25, mapa menor, mais eventos e o app Vice Jobs (arte, mídia, programação)
//  dev      → Dev Life: volta ao mundo tech; vitória por MELHOR DEV ou BIG TECH; cyberdeck e minigames
//  log      → Logística: cada jogador é uma transportadora; caminhões, contratos, CDs, cartas da estrada
// Também cuida da sala autônoma (anda sozinha sem o professor).
import { novoEstado4, novoJogador4, acaoJogador4, acaoMestre4 } from './logica4.js';
import { _int as I2 } from './logica2.js';
import { _cidade } from './logica3.js';
import { erro } from './logica.js';
import { brl, patrimonio } from '../../js/v2/regras.js';
import { TABS5, MODOS } from '../../js/v5/dados/tabs5.js';
import { JOBS, EMPRESAS_JOBS } from '../../js/v5/dados/jobs5.js';
import { FASES, executar, contarBlocos } from '../../js/v5/dados/blocos5.js';
import { EMPRESAS_DEV, NIVEIS_DEV, nivelDev, RODADAS, BIGTECH_VAL, REGIOES_DEV } from '../../js/v5/dados/dev5.js';
import { VEICULOS, ORDEM_FROTA, MARCAS_LOG, ESPECIALIDADES, SEDES } from '../../js/v5/dados/log5.js';
import { sortearQuiz, publico, corrigir } from './quiz5.js';
import { EVENTOS_PRIMEIRO, CENAS_PRIMEIRO, DILEMAS_DEV, CENAS_DEV, CARTAS_LOG, CENAS_LOG, REFLEXOES5 } from './cartas5.js';

const { rnd, mov, attr, perfil, log, idx, enfileirar, contratar, sairEmprego } = I2;
const pri = (s) => String(s || '').split(' ')[0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
const modoDe = (est) => (est && MODOS[est.modo] ? est.modo : 'vida');
const ativoJ = (j) => j && j.status === 'ok' && !j.removido;

// ======================= estado e jogador =======================
export function novoEstado5(codigo, a = {}) {
  const e = novoEstado4(codigo, a);
  e.v = 5; e.modo = MODOS[a.modo] ? a.modo : 'vida';
  e.serie = clamp(+a.serie || (e.modo === 'primeiro' ? 1 : 2), 1, 3);
  e.cfg.auto = ['aula', 'livre'].includes(a.autonomo) ? a.autonomo : null; // sala anda sozinha
  e.cfg.autoMin = clamp(+a.autoMin || 2, 1, 40); e.cfg.autoD20 = 40;
  if (e.cfg.auto && !e.cfg.timeoutVez) e.cfg.timeoutVez = 90;
  if (e.modo === 'log') e.cfg.autoEventos = false;
  e.galeria = []; e.mercado = { diesel: 1, hype: 45, demanda: 1, bolhas: 0, ult: Date.now() };
  e.auto = { ult: 0, ordemDesde: 0, evento: Date.now() };
  return e;
}
export function novoJogador5(estado) {
  const j = novoJogador4(estado); const m = modoDe(estado);
  j.v5 = 1; if (m !== 'vida') j.tab = m;
  if (m === 'primeiro') {
    Object.assign(j, { idade0: 15, dinheiro: 120 }); j.emprego = null; j.ctps = [];
    j.rendas = [...(j.rendas || []), { v: 150, meses: 36, nome: 'Mesada da família' }];
    j.jobs = { feitos: 0, ganhos: 0, creditos: 2, ativo: null, hist: [], areas: { arte: 0, midia: 0, prog: 0 } };
  } else if (m === 'dev') {
    j.emprego = null; j.ctps = []; j.dinheiro = 900;
    j.dev = { xp: 0, nivel: 0, rep: 0, os: 0, ia: 10, burn: 0, divida: 0, trilha: null, local: 'varginha', remoto: false, vistos: [], startup: null, minis: 0, creditos: 2, apostas: [] };
  } else if (m === 'log') {
    Object.assign(j, { idade0: 0, dinheiro: 0 }); j.emprego = null; j.ctps = []; j.rendas = [];
    j.log = null; // criado no Criador de Empresa
  }
  return j;
}
// resumo público por modo (vai para estado.pub, que todos leem)
function pub5(j) {
  const o = {};
  if (j.idade0 != null) o.i0 = j.idade0;
  if (j.jobs) Object.assign(o, { jf: j.jobs.feitos, jg: Math.round(j.jobs.ganhos) });
  if (j.dev) { const d = j.dev, su = d.startup; Object.assign(o, { xp: Math.round(d.xp), nv: d.nivel, rp: Math.round(d.rep), os: Math.round(d.os), tr: d.trilha || '', lc: d.local, bo: Math.round(d.burn),
    val: su && !su.quebrou ? Math.round(su.val) : 0, su: su ? su.nome : '', sc: scoreDev(j), em: j.emprego ? j.emprego.empresa : '' }); }
  if (j.log) { const L = j.log; const top = [...L.frota].sort((a, b) => ORDEM_FROTA.indexOf(b.t) - ORDEM_FROTA.indexOf(a.t))[0];
    Object.assign(o, { en: L.nome, sl: L.slogan, lg: L.logo || '', lcor: L.cor, esp: L.esp, fv: top ? top.t : 'moto', fr: L.frota.length, rp: Math.round(L.rep), ct: L.contratos.filter(c => c.meses > 0).length,
      val: valorEmpresa(j), cap: capacidade(j), ent: L.entregas, sede: L.sede, cds: L.cds.length }); }
  return o;
}
export const scoreDev = (j) => { const d = j.dev; if (!d) return 0; return Math.round(d.xp + d.rep * 6 + d.os * 4 + d.nivel * 150 - d.divida); };

// ======================= ganchos no motor =======================
function ganchos5(ctx) {
  const m = modoDe(ctx.estado); ctx.pub5 = pub5;
  ctx.encontro5 = m === 'log' ? (op) => ({ tit: `Lado a lado com a ${op.en || pri(op.n)}`, txt: `Os caminhões da ${op.en || pri(op.n)} e da sua empresa pararam juntos`, lugares: ['no mesmo pátio', 'na fila da balança', 'no posto da BR', 'na doca do CD', 'no pedágio'], op0: 'Pago o café e troco dicas de frete', op1: 'Só buzino e sigo' })
    : m === 'dev' ? (op) => ({ tit: `Você encontrou ${pri(op.n)}`, txt: `Mesma casa, mesma fase da carreira. Vocês se cruzaram`, lugares: ['no meetup', 'no coworking', 'na fila do aeroporto', 'no hackathon', 'na palestra sobre IA'], op0: 'Pago um café e faço networking', op1: 'Só um oi e sigo' })
    : m === 'primeiro' ? (op) => ({ tit: `Você encontrou ${pri(op.n)}`, txt: `Mesma casa do tabuleiro. Vocês se esbarraram`, lugares: ['no intervalo', 'na cantina', 'no ônibus da escola', 'na quadra', 'na biblioteca'], op0: 'Pago um lanche e coloco o papo em dia', op1: 'Só um oi e sigo' }) : null;
  if (m === 'primeiro') { ctx.cair5 = cairPrimeiro; ctx.cena5 = (n) => CENAS_PRIMEIRO[n] || null; }
  else if (m === 'dev') { ctx.cair5 = cairDev; ctx.cena5 = (n) => CENAS_DEV[n] || null; ctx.mes5 = mesDev; }
  else if (m === 'log') { ctx.semPerfil2 = true; ctx.cair5 = cairLog; ctx.cena5 = (n) => CENAS_LOG[n] || null; ctx.periodo5 = periodoLog;
    ctx.diretor5 = async (c, j, teve) => { if (!teve && Math.random() < .3) enfileirar(c, j, cartaEvento(c, j, CARTAS_LOG, 'vistosLog')); }; }
  if (REFLEXOES5[m]) ctx.parado5 = async (c, j) => { j.refl5 = j.refl5 || []; const l = REFLEXOES5[m].map((r, i) => i).filter(i => !j.refl5.includes(i));
    if (!l.length) { c.evento(j.id, { tipo: 'push', app: 'Vida', titulo: 'Dado 0', texto: 'Um mês passou. Você ficou na mesma casa.' }); return {}; }
    const i = sorteia(l); j.refl5.push(i); const r = REFLEXOES5[m][i]; enfileirar(c, j, { tipo: 'pergunta', tit: r.tit, txt: r.txt, op: r.op.map(([t, p]) => ({ t, p, r: 'Anotado no seu perfil.' })) }); return {}; };
}

// ======================= efeitos x5 das cartas =======================
async function aplicarX5(ctx, j, x, msgs) {
  const I = idx(ctx);
  if (x.parcela) j.rendas.push({ v: -Math.round(x.parcela.v * I), meses: x.parcela.n, nome: x.parcela.nome });
  if (x.renda) j.rendas.push({ v: Math.round(x.renda.v * I), meses: x.renda.meses, nome: x.renda.nome });
  if (x.volta) j.rendas.push({ v: Math.round(x.volta.v * I), meses: 1, nome: x.volta.nome });
  if (x.poupar) { const v = Math.round(x.poupar * I * 6); j.inv.poup = (j.inv.poup || 0) + Math.min(Math.max(0, j.dinheiro), v); mov(j, -Math.min(Math.max(0, j.dinheiro), v), 'Poupança (meta de guardar)', 'investimento'); }
  if (x.revenda) j.rendas.push({ v: Math.round(90 * I), meses: 6, nome: 'Revenda no intervalo' });
  if (x.seguidores) j.seguidores = (j.seguidores || 0) + x.seguidores;
  if (x.portfolio) j.portfolio = (j.portfolio || 0) + x.portfolio;
  if (x.medalha || x.ingles || x.diploma) { j.cv = j.cv || []; j.cv.push(x.medalha ? 'Menção honrosa em olimpíada' : x.ingles ? 'Inglês (certificado)' : 'Graduação EAD'); }
  if (x.relacao && j.relacao === 'solteiro') j.relacao = x.relacao;
  if (x.sorte) { if (Math.random() < x.sorte.p) { if (x.sorte.v || x.sorte.ganho) mov(j, (x.sorte.v || x.sorte.ganho) * I, x.sorte.txt || 'Sorte', 'extra'); if (x.sorte.dano && j.log) danificar(j, x.sorte.dano); if (x.sorte.txt) msgs.push(x.sorte.txt); } }
  // Dev Life
  if (j.dev) { const d = j.dev;
    if (x.xp) ganharXp(ctx, j, x.xp, msgs); if (x.rep) d.rep = clamp(d.rep + x.rep, -50, 200); if (x.os) d.os += x.os; if (x.ia) d.ia = clamp(d.ia + x.ia, 0, 100);
    if (x.burn) d.burn = clamp(d.burn + x.burn, 0, 100); if (x.divida) d.divida = clamp(d.divida + x.divida, 0, 300);
    if (x.vinculo && j.emprego) { const e = j.emprego; if (x.vinculo === 'pj' && e.tipo === 'clt') { e.tipo = 'pj'; e.salario = Math.round(e.salario * 1.4); } else if (x.vinculo === 'clt' && e.tipo === 'pj') { e.tipo = 'clt'; e.salario = Math.round(e.salario / 1.4); } }
    if (x.remoto) d.remoto = true; if (x.mudar && j.emprego) d.local = casaDe(j).regiao;
    if (x.visto) d.vistos.push(x.visto); if (x.sorteioVisto) { if (Math.random() < .3) { d.vistos.push('eua'); msgs.push('Sorteado(a)! Visto americano aprovado.'); } else msgs.push('Não foi dessa vez no sorteio do visto.'); }
    if (x.aposta) d.apostas.push({ v: x.aposta.v * I, m: j.mes }); if (x.reserva) { j.inv.cdb = (j.inv.cdb || 0) + Math.min(Math.max(0, j.dinheiro), x.reserva * I); mov(j, -Math.min(Math.max(0, j.dinheiro), x.reserva * I), 'Reserva no CDB', 'investimento'); }
    if (x.cripto) { if (Math.random() < .35) { mov(j, 30000 * I, 'Token da blockchain valorizou', 'extra'); msgs.push('O token subiu e você vendeu na hora certa.'); } else { msgs.push('A blockchain quebrou. Você perdeu 4 meses de salário em tokens.'); d.rep -= 3; } }
    if (x.risco && Math.random() < x.risco) { msgs.push('Descobriram o segundo emprego. Demissão por justa causa no principal.'); j.rendas = j.rendas.filter(r => !/escondido/.test(r.nome)); if (j.emprego) { sairEmprego(ctx, j); } d.rep -= 10; }
    if (x.su && d.startup) { const s = d.startup; s.users = Math.round(s.users * (x.su.users || 1)); s.caixa = Math.round(s.caixa * (1 + (x.su.caixa || 0))); if (x.su.produto) s.produto += x.su.produto; }
    if (x.fundar) fundarStartup(ctx, j, x.fundar, msgs);
    if (x.rodada) captar(ctx, j, msgs);
    if (x.contratarDev) contratarEmpresaDev(ctx, j, x.contratarDev, msgs);
    if (x.mini) novoMini(ctx, j, x.mini);
    if (x.suAcao && d.startup) acaoStartup(ctx, j, x.suAcao, msgs);
    if (x.trilha) { d.trilha = x.trilha; }
  }
  // Logística
  if (j.log) { const L = j.log;
    if (x.rep) L.rep = clamp(L.rep + x.rep, 0, 100); if (x.dano) danificar(j, x.dano); if (x.tec) L.tec = clamp(L.tec + x.tec, 0, 3);
    if (x.diesel) { ctx.estado.mercado.diesel = clamp(ctx.estado.mercado.diesel + x.diesel * .25, .7, 1.6); ctx.mudou(); L.dieselProprio = (L.dieselProprio || 0) + x.diesel * .75; }
    if (x.bonusFat) L.bonusFat = Math.max(L.bonusFat || 1, x.bonusFat);
    if (x.contrato) novoContrato(ctx, j, x.contrato, msgs);
    if (x.aporte) { const v = valorEmpresa(j) * x.aporte; mov(j, v, 'Venda de participação (sócio investidor)', 'extra'); L.socios = (L.socios || 0) + x.aporte; msgs.push(`Entraram ${brl(v)} no caixa por ${Math.round(x.aporte * 100)}% da empresa.`); }
    if (x.assinatura) L.assinaturas = (L.assinaturas || 0) + x.assinatura * I;
    if (x.veiculo) comprarVeiculo(ctx, j, x.veiculo, msgs);
    if (x.manut) { const c = custoManut(j, ctx) * x.manut; mov(j, -c, 'Oficina: revisão da frota', 'transporte'); for (const v of L.frota) v.saude = Math.min(100, v.saude + 45 * x.manut); msgs.push('Frota revisada.'); }
    if (x.equipe) { L.equipe = (L.equipe || 0) + x.equipe; msgs.push('Equipe reforçada.'); }
    if (x.treino) { L.treino = true; }
    if (x.emprestimo) { const v = x.emprestimo * I; mov(j, v, 'Capital de giro (banco)', 'credito'); j.rendas.push({ v: -Math.round(v * 1.32 / 24), meses: 24, nome: 'Parcela do capital de giro' }); msgs.push(`${brl(v)} no caixa, 24 parcelas de ${brl(v * 1.32 / 24)}.`); }
    if (x.filial) { L.filiais.push(x.filial); msgs.push(`Filial aberta: ${x.filial}.`); }
    if (x.cd) { if (!L.cds.includes(x.cd)) L.cds.push(x.cd); msgs.push(`Agora você é parceiro do CD ${MARCAS_LOG[x.cd].nome}.`); }
    if (x.nivelTec) { L.tec = Math.max(L.tec, x.nivelTec); }
    if (x.reneg) { mov(j, x.reneg, 'Renegociação: dívida do cheque especial vira parcelas', 'credito'); j.rendas.push({ v: -x.parc, meses: 36, nome: 'Parcela da renegociação' }); }
    if (x.venderMaior && L.frota.length > 1) { const v = [...L.frota].sort((a, b) => b.valor - a.valor)[0]; const r = venderVeiculo(ctx, j, v.id); msgs.push(...r.msgs); }
  }
}
const casaDe = (j) => I2.casaDe(j);

// ======================= 1º ANO =======================
function cartaEvento(ctx, j, lista, vistosK = 'vistos5') {
  j[vistosK] = j[vistosK] || []; let l = lista.map((c, i) => i).filter(i => !j[vistosK].includes(i)); if (!l.length) { j[vistosK] = []; l = lista.map((c, i) => i); }
  const i = sorteia(l); j[vistosK].push(i); const c = lista[i]; const I = idx(ctx);
  return { tipo: 'evento', tit: c.tit, txt: c.txt, op: c.op.map(o => ({ ...o, d: o.d ? Math.round(o.d * I) : undefined })) };
}
async function cairPrimeiro(ctx, j, casa) {
  switch (casa.tipo) {
    case 'evento': case 'escola': return cartaEvento(ctx, j, EVENTOS_PRIMEIRO);
    case 'jobs': { j.jobs.creditos = Math.min(5, j.jobs.creditos + 2);
      const ops = sugerirJobs(j, 3);
      return { tipo: 'jobs', tit: '✦ Vice Jobs: trampos novos', txt: `Chegaram trampos no app. Você ganhou 2 créditos de trampo (agora tem ${j.jobs.creditos}). Escolha um para fazer agora ou abra o app Vice Jobs depois.`,
        op: [...ops.map(jb => ({ t: `${EMPRESAS_JOBS[jb.emp].ic} ${jb.cargo} · ${EMPRESAS_JOBS[jb.emp].nome} (até ${brl(jb.paga * idx(ctx))})`, x5: { job: jb.id }, r: 'Abra o Vice Jobs para fazer a tarefa.' })), { t: 'Vejo depois no app', r: 'Os créditos ficam guardados.' }] }; }
    case 'final': return undefined;
  }
  return undefined;
}
function sugerirJobs(j, n) { const feitos = new Set(j.jobs.hist.map(h => h.id)); const por = {}; for (const jb of JOBS) if (!feitos.has(jb.id)) (por[jb.area] ||= []).push(jb);
  const out = []; for (const a of ['arte', 'midia', 'prog']) if (por[a] && por[a].length) out.push(sorteia(por[a])); while (out.length > n) out.pop(); return out; }
function jobPublico(ctx, j, jb) {
  const e = EMPRESAS_JOBS[jb.emp]; const base = { id: jb.id, cargo: jb.cargo, modo: jb.modo, area: jb.area, brief: jb.brief, paga: Math.round(jb.paga * idx(ctx)), emp: e };
  return base;
}
function aceitarJob(ctx, j, id) {
  const jb = JOBS.find(x => x.id === id); if (!jb) throw erro('Trampo não encontrado');
  if (j.jobs.ativo && j.jobs.ativo.id !== id) throw erro('Termine o trampo atual primeiro (ou desista dele).', 409);
  if (!j.jobs.ativo) { if (j.jobs.creditos <= 0) throw erro('Sem créditos de trampo. Você ganha 1 a cada jogada e 2 nas casas JOBS.', 409); j.jobs.creditos--; }
  const at = { id, t0: Date.now() };
  if (jb.modo === 'quiz') { const nv = ctx.estado.serie >= 2 ? 1 : 0; at.qs = sortearQuiz(nv, 4).map(q => q.id); }
  if (jb.modo === 'blocos') { const pool = FASES.slice(0, ctx.estado.serie >= 2 ? 8 : 6); at.fase = sorteia(pool).id; }
  j.jobs.ativo = at; ctx.sujo(j);
  return { job: jobPublico(ctx, j, jb), ...publicoAtivo(at) };
}
import { QUIZ } from './quiz5.js';
function publicoAtivo(at) { const o = {}; if (at.qs) o.quiz = at.qs.map(id => publico(QUIZ.find(q => q.id === id))); if (at.fase) o.fase = FASES.find(f => f.id === at.fase); return o; }
function notaDesenho(meta = {}) { const t = clamp(+meta.tracos || 0, 0, 999), c = clamp(+meta.cores || 0, 0, 20), s = clamp(+meta.seg || 0, 0, 3600); if (t < 5) return 15; return clamp(Math.round(40 + Math.min(25, t / 3) + Math.min(15, c * 5) + Math.min(20, s / 5)), 0, 100); }
function notaFoto(meta = {}, legenda = '') { const k = clamp(+meta.chk || 0, 0, 3); return clamp(Math.round(50 + k * 10 + Math.min(20, String(legenda).trim().length / 3)), 0, 100); }
function notaBlocos(fase, prog) { const r = executar(fase, prog || []); if (!r.ok) return { nota: 20, r, est: 0 }; const b = contarBlocos(prog); const est = b <= fase.max ? 3 : b <= fase.max + 3 ? 2 : 1; return { nota: [0, 65, 82, 100][est], r, est, blocos: b }; }
async function entregarJob(ctx, j, a) {
  const at = j.jobs.ativo; if (!at || at.id !== a.id) throw erro('Esse trampo não está ativo.', 409);
  const jb = JOBS.find(x => x.id === at.id); const I = idx(ctx); let nota = 0, extra = {};
  if (jb.modo === 'desenho') { if (!a.chave) throw erro('Envie o desenho.'); nota = notaDesenho(a.meta); }
  else if (jb.modo === 'foto') { if (!a.chave) throw erro('Envie a foto.'); nota = notaFoto(a.meta, a.legenda); }
  else if (jb.modo === 'quiz') { const c = corrigir(at.qs, a.resp || []); nota = Math.round(c.ok / c.tot * 100); extra = { acertos: c.ok, tot: c.tot, gab: c.gab }; }
  else if (jb.modo === 'blocos') { const f = FASES.find(x => x.id === at.fase); const nb = notaBlocos(f, a.prog); nota = nb.nota; extra = { ok: nb.r.ok, erro: nb.r.erro, estrelas: nb.est, blocos: nb.blocos }; }
  const fatorSerie = [1, 1, 1.15, 1.3][ctx.estado.serie || 1];
  const pago = Math.round(jb.paga * I * (.3 + .7 * nota / 100) * fatorSerie);
  mov(j, pago, `Vice Jobs: ${jb.cargo} (${EMPRESAS_JOBS[jb.emp].nome})`, 'salario');
  j.jobs.feitos++; j.jobs.ganhos += pago; j.jobs.areas[jb.area] = (j.jobs.areas[jb.area] || 0) + 1; j.jobs.ativo = null;
  j.jobs.hist.unshift({ id: jb.id, nota, pago, m: j.mes, chave: a.chave || null }); j.jobs.hist.length = Math.min(j.jobs.hist.length, 40);
  j.portfolio = (j.portfolio || 0) + (nota >= 80 ? 1 : 0); attr(ctx, j, { rep: nota >= 80 ? 2 : 0, est: jb.area === 'prog' ? 2 : 1, fel: nota >= 60 ? 2 : -1 });
  if (a.chave) galeriaAdd(ctx, j, { tipo: jb.modo === 'desenho' ? 'arte' : 'foto', chave: a.chave, tit: jb.cargo, emp: EMPRESAS_JOBS[jb.emp].nome, job: jb.id, brief: jb.brief, legenda: String(a.legenda || '').slice(0, 140), nota });
  ctx.evento('mestre', { tipo: 'job', pid: j.id, job: jb.id, nota, pago, area: jb.area });
  log(ctx, `${j.nome} fez um trampo no Vice Jobs: ${jb.cargo} (nota ${nota}, ${brl(pago)})`); ctx.sujo(j);
  return { nota, pago, ...extra };
}
function galeriaAdd(ctx, j, item) {
  const est = ctx.estado; const g = { gid: 'g' + I2.prox(ctx), pid: j.id, n: j.nome, ts: Date.now(), likes: [], est: 0, ...item };
  est.galeria = [g, ...(est.galeria || [])].slice(0, 80); ctx.mudou(); ctx.evento('todos', { tipo: 'galeria', gid: g.gid, n: pri(j.nome), tit: item.tit });
}

// ======================= DEV LIFE =======================
const FATOR_REG = { varginha: .7, saopaulo: 1, lisboa: 1.25, londres: 1.9, berlim: 1.6, seattle: 2.3, vale: 2.6, telaviv: 1.7, bangalore: .85, shenzhen: 1.2, seul: 1.4, toquio: 1.5, sandhill: 2.6 };
const precisaVisto = (reg) => !['varginha', 'saopaulo'].includes(reg);
const zonaVisto = (reg) => ['seattle', 'vale', 'sandhill'].includes(reg) ? 'eua' : ['lisboa', 'londres', 'berlim'].includes(reg) ? 'europa' : 'asia';
function ganharXp(ctx, j, v, msgs = []) {
  const d = j.dev; d.xp = Math.max(0, d.xp + v * (1 + d.ia / 400)); const nv = nivelDev(d.xp);
  if (nv.n > d.nivel) { d.nivel = nv.n; const txt = `Subiu de nível: ${nv.nome}!`; msgs.push(txt); ctx.evento(j.id, { tipo: 'push', app: 'Cyberdeck', titulo: 'LEVEL UP', texto: txt }); log(ctx, `${j.nome} agora é ${nv.nome}`);
    if (j.emprego && j.emprego.dev) { const e = j.emprego; const novo = Math.round(nv.sal * idx(ctx) * (FATOR_REG[e.reg] || 1) * (e.tipo === 'pj' ? 1.4 : 1) * (e.remoto ? .75 : 1)); if (novo > e.salario) { e.salario = novo; e.cargo = `${nv.nome}`; msgs.push(`Promoção na ${e.empresa}: salário ${brl(novo)}.`); } } }
}
function salarioDev(ctx, j, emp, tipo, remoto) { const nv = NIVEIS_DEV[j.dev.nivel]; return Math.round(nv.sal * (FATOR_REG[emp.reg] || 1) * (tipo === 'pj' ? 1.4 : 1) * (remoto ? .75 : 1)); }
function contratarEmpresaDev(ctx, j, { emp: id, tipo, remoto }, msgs) {
  const emp = EMPRESAS_DEV[id]; if (!emp) return; const d = j.dev;
  if (!remoto && precisaVisto(emp.reg) && !d.vistos.includes(zonaVisto(emp.reg))) { d.vistos.push(zonaVisto(emp.reg)); mov(j, -4500 * idx(ctx), `Visto e mudança para ${REGIOES_DEV[emp.reg].pais}`, 'outros'); msgs.push('A empresa patrocinou o visto. A mudança foi por sua conta.'); }
  const sal = salarioDev(ctx, j, emp, tipo, remoto); const nv = NIVEIS_DEV[d.nivel];
  contratar(ctx, j, { cargo: `${nv.nome}${remoto ? ' (remoto)' : ''}`, emp: emp.nome, sal, tipo: tipo === 'pj' ? 'pj' : d.nivel === 0 ? 'estagio' : 'clt', id: 'dev-' + id });
  Object.assign(j.emprego, { dev: id, reg: emp.reg, remoto: !!remoto, salario: Math.round(sal * idx(ctx)) });
  if (!remoto) d.local = emp.reg; d.remoto = !!remoto; d.rep += 3;
  msgs.push(`Contratado(a) na ${emp.nome}: ${brl(j.emprego.salario)} por mês${remoto ? ', remoto' : ` em ${REGIOES_DEV[emp.reg].nome}`}.`);
  ctx.evento('todos', { tipo: 'push', app: 'Fofocas Tech', titulo: 'Contratação', texto: `${pri(j.nome)} entrou na ${emp.nome}.`, silencioso: true });
}
function cartaEmpresaDev(ctx, j, ref) {
  const e = EMPRESAS_DEV[ref]; const d = j.dev; if (!e) return null; const R = REGIOES_DEV[e.reg];
  if (ref === 'sandvc' || ref === 'yclube') return cartaInvestidor(ctx, j, e);
  const ops = []; const exige = e.nivel; const nv = NIVEIS_DEV[d.nivel];
  if (j.emprego && j.emprego.dev === ref) ops.push({ t: 'Peço aumento mostrando resultados', x5: { mini: { tipo: 'quiz', origem: 'aumento', emp: ref } }, r: 'Desafio técnico aberto no cyberdeck.' });
  else if (d.nivel >= exige || d.rep >= e.rep) { ops.push({ t: `Aplico para a vaga (${nv.nome}, ~${brl(salarioDev(ctx, j, e, 'clt', false) * idx(ctx))})`, x5: { mini: { tipo: Math.random() < .5 ? 'quiz' : 'blocos', origem: 'entrevista', emp: ref } }, r: 'Entrevista técnica aberta no cyberdeck.' }); }
  else ops.push({ t: `Peço indicação (precisa de ${NIVEIS_DEV[exige].nome} ou reputação ${e.rep})`, x5: { rep: 2 }, r: 'Ficou no radar do recrutador.' });
  ops.push({ t: 'Visito a sede e faço networking', d: -Math.round(180 * idx(ctx)), x5: { rep: 3, xp: 8 }, ef: { net: 2 }, r: 'Crachá de visitante e três contatos novos.' });
  if (d.startup) ops.push({ t: `Proponho parceria para a ${d.startup.nome}`, x5: { su: { users: 1.25 } }, r: 'Integração anunciada. Usuários subiram.' });
  return { tipo: 'empresa', tit: `▣ ${e.nome} · ${R.nome}`, txt: `${e.txt} Área: ${e.area}. ${precisaVisto(e.reg) ? `Trabalhar lá exige visto (${R.pais}) ou acordo remoto.` : ''}`, emp: ref, op: ops };
}
function novoMini(ctx, j, m) {
  const d = j.dev; const nv = clamp(d.nivel >= 3 ? 3 : d.nivel >= 2 ? 2 : d.nivel >= 1 ? 1 : 0, 0, 3);
  const mini = { tipo: m.tipo, origem: m.origem || 'casa', emp: m.emp || null, premio: m.premio || 0, t0: Date.now() };
  if (m.tipo === 'quiz') mini.qs = sortearQuiz(nv, nv >= 2 ? 5 : 4).map(q => q.id); else mini.fase = sorteia(FASES.slice(Math.min(3, nv * 2), Math.min(8, 4 + nv * 2))).id;
  d.mini = mini; ctx.sujo(j); ctx.evento(j.id, { tipo: 'mini', origem: mini.origem });
}
async function entregarMini(ctx, j, a) {
  const d = j.dev, m = d.mini; if (!m) throw erro('Nenhum desafio aberto.', 409); const I = idx(ctx); const msgs = []; let nota = 0, extra = {};
  if (m.qs) { const c = corrigir(m.qs, a.resp || []); nota = Math.round(c.ok / c.tot * 100); extra = { acertos: c.ok, tot: c.tot, gab: c.gab }; }
  else { const f = FASES.find(x => x.id === m.fase); const nb = notaBlocos(f, a.prog); nota = nb.nota; extra = { ok: nb.r.ok, erro: nb.r.erro, estrelas: nb.est, blocos: nb.blocos }; }
  d.mini = null; d.minis++; ganharXp(ctx, j, Math.round(10 + nota / 3), msgs);
  if (m.origem === 'entrevista') { const e = EMPRESAS_DEV[m.emp];
    if (nota >= 60) { enfileirar(ctx, j, { tipo: 'oferta', tit: `📨 Oferta da ${e.nome}`, txt: `Você passou na entrevista (nota ${nota}). Como quer o contrato?`, op: [
      { t: `CLT presencial (${brl(salarioDev(ctx, j, e, 'clt', false) * I)})`, x5: { contratarDev: { emp: m.emp, tipo: 'clt', remoto: false } } },
      { t: `PJ presencial (${brl(salarioDev(ctx, j, e, 'pj', false) * I)})`, x5: { contratarDev: { emp: m.emp, tipo: 'pj', remoto: false } }, p: { ris: 1 } },
      { t: `Remoto do Brasil (${brl(salarioDev(ctx, j, e, 'pj', true) * I)}, PJ)`, x5: { contratarDev: { emp: m.emp, tipo: 'pj', remoto: true } } },
      { t: 'Recuso a proposta', x5: { rep: 1 } }] }); msgs.push('Passou! A proposta chegou no seu e-mail.'); }
    else { msgs.push(`Não passou desta vez (nota ${nota}). Estude e tente de novo.`); d.rep += 1; } }
  else if (m.origem === 'aumento') { if (nota >= 70 && j.emprego) { j.emprego.salario = Math.round(j.emprego.salario * 1.12); msgs.push(`Aumento de 12%: agora ${brl(j.emprego.salario)}.`); } else msgs.push('O gestor pediu para conversar de novo no próximo ciclo.'); }
  else { const premio = Math.round((m.premio || (m.origem === 'freela' ? 1800 : m.origem === 'hackathon' ? 3000 : 400)) * I * nota / 100); if (premio) mov(j, premio, m.origem === 'freela' ? 'Freela entregue' : m.origem === 'hackathon' ? 'Prêmio do hackathon' : 'Desafio de código', 'extra');
    if (m.origem === 'hackathon' && nota >= 80) d.rep += 6; if (m.origem === 'treino') d.rep += nota >= 80 ? 1 : 0; if (premio) msgs.push(`Recebeu ${brl(premio)}.`); }
  ctx.evento('mestre', { tipo: 'mini', pid: j.id, nota, origem: m.origem }); ctx.sujo(j);
  return { nota, msgs, ...extra };
}
const IDEIAS = {
  ia: { nome: 'IA para pequenos negócios', arpu: 90, hype: 1.6 }, fintech: { nome: 'Fintech de crédito', arpu: 40, hype: 1.1 }, edtech: { nome: 'App de estudos', arpu: 25, hype: 1 },
  agro: { nome: 'Agritech do café', arpu: 180, hype: .9 }, games: { nome: 'Estúdio de games', arpu: 15, hype: 1.1 }, log: { nome: 'Logística por app', arpu: 60, hype: 1 },
};
function fundarStartup(ctx, j, ideia, msgs) {
  const d = j.dev; if (d.startup && !d.startup.quebrou) return; const I = IDEIAS[ideia] || IDEIAS.ia; const nomes = ['Nuvio', 'Kodex', 'Trampolim', 'Grão', 'Pixelaria', 'Rotta', 'Lumi', 'Byteiro', 'Quanta', 'Sabiá'];
  d.startup = { id: ideia, nome: `${sorteia(nomes)} ${ideia === 'ia' ? 'AI' : ideia === 'fintech' ? 'Pay' : ideia === 'games' ? 'Games' : 'Tech'}`, ideia: I.nome, users: 50, produto: 20 + d.nivel * 10, equipe: 1, caixa: Math.round(Math.max(0, j.dinheiro) * .6), rodada: 0, equity: 1, val: 0, mrr: 0, mes0: j.mes, mkt: 0 };
  if (d.startup.caixa > 0) mov(j, -d.startup.caixa, `Capital inicial da ${d.startup.nome}`, 'investimento');
  if (j.emprego) sairEmprego(ctx, j); d.trilha = 'bigtech';
  msgs.push(`Startup fundada: ${d.startup.nome} (${I.nome}). Você saiu do emprego para tocar o negócio.`); log(ctx, `${j.nome} fundou a startup ${d.startup.nome}`);
  ctx.evento('todos', { tipo: 'push', app: 'Fofocas Tech', titulo: 'Nova startup', texto: `${pri(j.nome)} fundou a ${d.startup.nome}.` });
}
function acaoStartup(ctx, j, ac, msgs) { const s = j.dev.startup; const I = idx(ctx);
  if (ac === 'contratar') { s.equipe++; msgs.push(`Equipe agora com ${s.equipe} pessoas.`); }
  if (ac === 'marketing') { const v = Math.round(15000 * I); s.caixa -= v; s.users = Math.round(s.users * 1.35 + 200); msgs.push(`Campanha de ${brl(v)}: usuários ${s.users}.`); }
  if (ac === 'produto') { s.produto += 15; j.dev.burn = clamp(j.dev.burn + 8, 0, 100); msgs.push('Produto melhorou. Você dormiu menos.'); }
  if (ac === 'pivot') { s.users = Math.round(s.users * .5); s.produto += 25; msgs.push('Pivot: perdeu metade dos usuários, ganhou um produto melhor.'); }
}
function valStartup(s, hype) { const ide = Object.values(IDEIAS).find(i => i.nome === s.ideia) || IDEIAS.ia; const mult = 8 + hype / 6 * ide.hype; return Math.round(Math.max(s.mrr * 12 * mult, s.users * 30 * ide.hype, s.caixa)); }
function captar(ctx, j, msgs) {
  const s = j.dev.startup; if (!s) return; const prox = RODADAS[s.rodada + 1]; if (!prox) { msgs.push('Não há próxima rodada.'); return; } const I = idx(ctx);
  if (s.val < prox.val * I * .8) { msgs.push(`O fundo quer valuation perto de ${brl(prox.val * I)} para a rodada ${prox.nome}. Hoje: ${brl(s.val)}.`); return; }
  s.rodada++; s.caixa += Math.round(prox.entra * I); s.equity = +(s.equity * (1 - prox.cede)).toFixed(3); s.val = Math.round(s.val * 1.25);
  msgs.push(`${prox.nome} fechada! Entraram ${brl(prox.entra * I)}. Você ficou com ${Math.round(s.equity * 100)}% da empresa.`); log(ctx, `${j.nome}: ${s.nome} captou ${prox.nome}`);
  ctx.evento('todos', { tipo: 'push', app: 'Fofocas Tech', titulo: 'Rodada de investimento', texto: `${s.nome}, de ${pri(j.nome)}, fechou ${prox.nome}.` });
}
function cartaInvestidor(ctx, j, e) {
  const d = j.dev, s = d.startup;
  if (!s || s.quebrou) return { tipo: 'investidor', tit: `▲ ${e ? e.nome : 'Investidores'}`, txt: 'Fundos de investimento procuram fundadores. Você ainda não tem startup. Quer abrir uma? Você sai do emprego e vive do caixa até dar certo (ou não).',
    op: [...Object.entries(IDEIAS).slice(0, 3).map(([id, I]) => ({ t: `Fundar: ${I.nome}`, x5: { fundar: id }, p: { emp: 2, ris: 1 } })), { t: 'Invisto R$ 5 mil numa startup de amigo', d: -Math.round(5000 * idx(ctx)), x5: { aposta: { v: 5000 } } }, { t: 'Continuo na trilha de dev', x5: { xp: 5 } }] };
  const prox = RODADAS[s.rodada + 1];
  return { tipo: 'investidor', tit: `▲ Pitch para ${e ? e.nome : 'investidores'}`, txt: `${s.nome}: ${s.users} usuários, receita ${brl(s.mrr)}/mês, caixa ${brl(s.caixa)}, valuation ${brl(s.val)}. ${prox ? `Próxima rodada: ${prox.nome} (pede ~${brl(prox.val * idx(ctx))}, cede ${Math.round(prox.cede * 100)}%).` : 'Já abriu capital.'}`,
    op: [{ t: prox ? `Faço o pitch da ${prox.nome}` : 'Recompro ações', x5: { rodada: 1 }, p: { ris: 1 } }, { t: 'Contrato mais devs', x5: { suAcao: 'contratar' } }, { t: 'Campanha de marketing', x5: { suAcao: 'marketing' } }, { t: 'Foco no produto', x5: { suAcao: 'produto' } }] };
}
async function cairDev(ctx, j, casa) {
  const d = j.dev, I = idx(ctx), est = ctx.estado, M = est.mercado;
  switch (casa.tipo) {
    case 'empresa': return cartaEmpresaDev(ctx, j, casa.ref);
    case 'minigame': return { tipo: 'minigame', tit: '{} Desafio no terminal', txt: 'Um desafio apareceu no seu cyberdeck. Resolver dá XP e um troco.', op: [{ t: 'Quiz de lógica', x5: { mini: { tipo: 'quiz', origem: 'casa', premio: 500 } } }, { t: 'Programação por blocos', x5: { mini: { tipo: 'blocos', origem: 'casa', premio: 500 } } }, { t: 'Pulo', ef: {} }] };
    case 'freela': return { tipo: 'freela', tit: '$ Freela na mesa', txt: 'Uma loja do bairro quer um sistema simples. Pagamento depende da qualidade da entrega.', op: [{ t: 'Pego o freela', x5: { mini: { tipo: Math.random() < .5 ? 'quiz' : 'blocos', origem: 'freela', premio: 1800 }, burn: 4 } }, { t: 'Indico um colega júnior', x5: { rep: 2 } }] };
    case 'hackathon': return { tipo: 'hackathon', tit: '⚡ Hackathon de 24 horas', txt: 'Prêmio para o melhor projeto. Pizza e energético inclusos.', op: [{ t: 'Participo', x5: { mini: { tipo: 'blocos', origem: 'hackathon', premio: 3000 }, burn: 6 }, ef: { net: 3 } }, { t: 'Vou só para o networking', x5: { rep: 2 } }] };
    case 'entrevista': { const emps = Object.entries(EMPRESAS_DEV).filter(([id, e]) => e.reg === casa.regiao && !['sandvc', 'yclube'].includes(id));
      return { tipo: 'entrevista', tit: '☎ Recrutador(a) ligou', txt: `Empresas de ${REGIOES_DEV[casa.regiao].nome} querem conversar com você.`, op: [...emps.slice(0, 3).map(([id, e]) => ({ t: `Entrevista na ${e.nome}`, x5: { mini: { tipo: Math.random() < .5 ? 'quiz' : 'blocos', origem: 'entrevista', emp: id } } })), { t: 'Estou bem onde estou', ef: {} }] }; }
    case 'dilema': return cartaEvento(ctx, j, DILEMAS_DEV, 'vistosDev');
    case 'opensource': return { tipo: 'opensource', tit: '★ Open source', txt: `Seu projeto no GitHub tem ${Math.round(d.os)} estrelas. Contribuir dá reputação, mas come seu tempo livre.`, op: [{ t: 'Maratona de commits no fim de semana', x5: { os: 15 + rnd(30), xp: 20, burn: 6 }, r: 'Estrelas e issues novas.' }, { t: 'Escrevo a documentação', x5: { os: 8, rep: 3 }, r: 'Documentação é amor.' }, { t: 'Descanso', x5: { burn: -8 } }] };
    case 'curso': return { tipo: 'curso', tit: '✎ Cursos e certificações', txt: 'Qual curso agora?', op: [{ t: `IA aplicada (${brl(900 * I)})`, d: -900 * I, x5: { ia: 20, xp: 25 } }, { t: `Nuvem e DevOps (${brl(1200 * I)})`, d: -1200 * I, x5: { xp: 40 } }, { t: 'Curso gratuito online', x5: { xp: 15 }, ef: { est: 2 } }] };
    case 'conferencia': return { tipo: 'conferencia', tit: '🎤 Conferência', txt: 'Te chamaram para palestrar num evento de tecnologia.', op: [{ t: 'Palestro sobre meu projeto', x5: { rep: 8, xp: 10 }, d: -400 * I }, { t: 'Só assisto', x5: { xp: 8 } }] };
    case 'bug': return j.emprego ? { tipo: 'bug', tit: '🐞 Incidente em produção às 3h', txt: 'O sistema caiu e o alerta tocou no seu celular.', op: [{ t: 'Resolvo de madrugada', x5: { xp: 30, burn: 10 }, r: 'Herói(na) da madrugada.' }, { t: 'Resolvo e escrevo post-mortem sem culpados', x5: { xp: 25, rep: 5, burn: 6 }, r: 'Ninguém foi culpado, todo mundo aprendeu.' }, { t: 'Deixo para o plantão', x5: { rep: -3 } }] }
      : { tipo: 'bug', tit: '🐞 Bug no seu projeto pessoal', txt: 'Usuários do seu app reclamaram de um bug.', op: [{ t: 'Corrijo', x5: { xp: 15 } }, { t: 'Ignoro', x5: { rep: -2 } }] };
    case 'layoff': { if (!j.emprego) return { tipo: 'layoff', tit: '▼ Onda de layoffs', txt: 'Big techs demitiram milhares. Mais gente disputando as mesmas vagas.', op: [{ t: 'Estudo e reforço o portfólio', x5: { xp: 15, os: 5 } }, { t: 'Fico ansioso(a)', x5: { burn: 8 } }] };
      const risco = clamp(.25 + (M.hype - 50) / 200 - d.ia / 300 - d.rep / 400 - d.nivel * .03, .05, .6);
      if (Math.random() < risco) { const msgs = []; const emp = j.emprego.empresa; await I2.demitir(ctx, j, msgs); return { tipo: 'layoff', tit: `▼ Layoff na ${emp}`, txt: `Reunião de 15 minutos, câmera desligada. ${msgs.join(' ')} A justificativa: "eficiência com IA".`, op: [{ t: 'Atualizo o LinkedIn e sigo', x5: { rep: 2 }, ef: { fel: -4 } }, { t: 'Aproveito para fundar uma startup', x5: { fundar: 'ia' } }] }; }
      return { tipo: 'layoff', tit: '▼ Layoff: você ficou', txt: `A ${j.emprego.empresa} cortou 12% da equipe. Seu nome não estava na lista (sua habilidade com IA e sua reputação ajudaram).`, op: [{ t: 'Ajudo os colegas desligados com indicações', x5: { rep: 5 } }, { t: 'Trabalho dobrado em silêncio', x5: { burn: 12, xp: 15 } }] }; }
    case 'burnout': if (d.burn >= 60) return { tipo: 'burnout', tit: '♥ Seu corpo pediu pausa', txt: `Cansaço ${Math.round(d.burn)}%. Insônia, irritação, nada dá prazer.`, op: [{ t: 'Licença e terapia', x5: { burn: -50 }, d: -1200 * I, ef: { sau: 8 } }, { t: 'Férias curtas', x5: { burn: -25 }, d: -2500 * I }, { t: 'Ignoro', x5: { burn: 15 }, ef: { sau: -10 } }] };
      return { tipo: 'burnout', tit: '♥ Check-in de saúde mental', txt: `Seu cansaço está em ${Math.round(d.burn)}%. Uma pausa agora evita uma pausa forçada depois.`, op: [{ t: 'Academia e hobby fora da tela', x5: { burn: -15 }, ef: { sau: 4 } }, { t: 'Tô bem', ef: {} }] };
    case 'ia': M.hype = clamp(M.hype + 8, 0, 100); ctx.mudou(); ctx.evento('todos', { tipo: 'mercado', hype: M.hype, txt: 'Onda da IA: hype subiu.' });
      return { tipo: 'ia', tit: '◉ A onda da IA', txt: `Lançaram um modelo novo que escreve sistemas inteiros. Hype do mercado: ${M.hype}/100. Quem domina as ferramentas sobe; quem só copia fica para trás.`, op: [{ t: 'Viro especialista em IA', x5: { ia: 20, xp: 15 } }, { t: 'Foco nos fundamentos (algoritmos, arquitetura)', x5: { xp: 30 } }, { t: 'Crio um produto com IA', x5: d.startup ? { su: { users: 1.4 } } : { fundar: 'ia' }, p: { emp: 1 } }] };
    case 'bolha': return await bolha(ctx, j);
    case 'startup': if (!d.startup || d.startup.quebrou) return cartaInvestidor(ctx, j, null);
      return { tipo: 'startup', tit: `🚀 ${d.startup.nome}`, txt: `${d.startup.users} usuários, receita ${brl(d.startup.mrr)}/mês, caixa ${brl(d.startup.caixa)}, equipe ${d.startup.equipe}.`, op: [{ t: 'Contrato devs', x5: { suAcao: 'contratar' } }, { t: 'Marketing', x5: { suAcao: 'marketing' } }, { t: 'Produto', x5: { suAcao: 'produto' } }, { t: 'Pivot', x5: { suAcao: 'pivot' }, p: { ris: 1 } }] };
    case 'investidor': return cartaInvestidor(ctx, j, null);
    case 'voo': { const reg = casa.regiao, R = REGIOES_DEV[reg]; const v = precisaVisto(reg) && !d.vistos.includes(zonaVisto(reg));
      return { tipo: 'voo', tit: `✈ Aeroporto · ${R.nome}`, txt: `Você está em trânsito para ${R.nome} (${R.pais}). ${v ? 'Para morar e trabalhar lá precisa de visto.' : 'Sem problema de visto aqui.'} Fuso: UTC${R.fuso >= 0 ? '+' : ''}${R.fuso}.`,
        op: [{ t: `Viagem de networking (${brl(2500 * I)})`, d: -2500 * I, x5: { rep: 4, xp: 10 }, ef: { fel: 3 } }, ...(v ? [{ t: `Peço visto de trabalho (${brl(1800 * I)})`, d: -1800 * I, x5: { visto: zonaVisto(reg), xp: 5 } }] : []), { t: 'Continuo remoto, só olho pela janela do avião', x5: { remoto: 1 } }] }; }
    case 'final': return undefined;
  }
  return undefined;
}
async function bolha(ctx, j) {
  const est = ctx.estado, M = est.mercado; const estoura = M.hype > 70 && Math.random() < (M.hype - 55) / 60;
  if (!estoura) { M.hype = clamp(M.hype + 6, 0, 100); ctx.mudou(); return { tipo: 'bolha', tit: '◎ A bolha cresce', txt: `Valuations nas alturas, toda startup é "IA". Hype ${M.hype}/100. Quanto mais sobe, maior o tombo.`, op: [{ t: 'Aproveito para captar', x5: j.dev.startup ? { rodada: 1 } : { xp: 5 }, p: { ris: 1 } }, { t: 'Guardo caixa para o inverno', x5: { reserva: 3000 }, p: { cau: 1 } }] }; }
  M.hype = 25; M.bolhas++; ctx.mudou(); log(ctx, 'A bolha estourou: valuations despencaram');
  for (const o of (await ctx.todos()).filter(x => x.dev && ativoJ(x))) { const s = o.dev.startup; if (s && !s.quebrou) { s.val = Math.round(s.val * .45); s.users = Math.round(s.users * .8); ctx.sujo(o); }
    for (const a of o.dev.apostas || []) { if (!a.fim) { a.fim = 1; if (Math.random() < .15) { mov(o, a.v * 6, 'Startup do amigo sobreviveu à bolha e foi vendida', 'extra'); } } } ctx.sujo(o); }
  ctx.evento('todos', { tipo: 'mercado', hype: M.hype, txt: 'A BOLHA ESTOUROU: valuations caíram mais da metade.' });
  return { tipo: 'bolha', tit: '💥 A bolha estourou', txt: 'Fundos congelaram investimentos, startups demitiram, valuations caíram mais da metade. Quem tinha caixa e lucro sobrevive.', op: [{ t: 'Corto custos e sobrevivo', x5: j.dev.startup ? { su: { caixa: .1 } } : { xp: 10 } }, { t: 'Compro talentos demitidos (barato)', x5: j.dev.startup ? { suAcao: 'contratar' } : { rep: 3 } }] };
}
// mês do Dev Life: XP do trabalho, cansaço, startup
function mesDev(ctx, j, res) {
  const d = j.dev; if (!d) return false; const I = idx(ctx), M = ctx.estado.mercado;
  if (j.emprego) { ganharXp(ctx, j, 6 + d.nivel * 2 + d.ia / 25); d.burn = clamp(d.burn + 1.2, 0, 100); if (j.emprego.remoto) d.burn = clamp(d.burn - .4, 0, 100); }
  else d.burn = clamp(d.burn - 2, 0, 100);
  if (d.divida > 60 && Math.random() < .05) { d.burn += 5; if (res) res.push(['A dívida técnica cobrou: fim de semana de incidente', 0, null]); }
  const s = d.startup; if (s && !s.quebrou) { const ide = Object.values(IDEIAS).find(i => i.nome === s.ideia) || IDEIAS.ia;
    const g = .04 + s.produto / 1500 + (M.hype - 40) / 2000 + s.equipe * .006 + (d.xp / 50000); s.users = Math.round(s.users * (1 + clamp(g, -.05, .25)) + 10);
    s.mrr = Math.round(s.users * ide.arpu * .04 * I); const burn = Math.round((s.equipe * 9000 + 2500) * I); s.caixa += s.mrr - burn; s.val = valStartup(s, M.hype); d.burn = clamp(d.burn + 1.5, 0, 100);
    if (s.caixa < 0) { if (j.dinheiro > -s.caixa) { mov(j, s.caixa, `Aporte pessoal na ${s.nome}`, 'investimento', res); s.caixa = 0; } else { s.quebrou = true; s.val = 0; d.rep += 2; if (res) res.push([`A ${s.nome} ficou sem caixa e fechou. Aprendizado caro.`, 0, null]); log(ctx, `${j.nome}: a ${s.nome} quebrou`); ctx.evento(j.id, { tipo: 'push', app: 'Cyberdeck', titulo: 'Startup fechou', texto: `${s.nome} ficou sem caixa.` }); } }
    if (s.val >= BIGTECH_VAL * I && !s.bigtech) { s.bigtech = true; log(ctx, `${j.nome}: ${s.nome} virou BIG TECH (valuation ${brl(s.val)})`); ctx.evento('todos', { tipo: 'push', app: 'Fofocas Tech', titulo: 'Nasceu uma big tech', texto: `${s.nome}, de ${pri(j.nome)}, passou de R$ 1 bilhão.` }); }
    if (!s.bigtech && s.equity > 0) {} }
  if (d.burn >= 100) { d.burn = 70; j.preso = (j.preso || 0) + 1; attr(ctx, j, { sau: -10 }); ctx.evento(j.id, { tipo: 'push', app: 'Saúde', titulo: 'Burnout', texto: 'Afastamento médico: você perde a próxima jogada.' }); }
  return false;
}

// ======================= LOGÍSTICA =======================
const capacidade = (j) => (j.log ? j.log.frota.reduce((s, v) => s + VEICULOS[v.t].cap * (v.saude < 30 ? .5 : 1), 0) : 0);
const valorFrota = (j) => (j.log ? j.log.frota.reduce((s, v) => s + (v.valor || 0), 0) : 0);
export const valorEmpresa = (j) => { if (!j.log) return 0; const L = j.log; const contr = L.contratos.filter(c => c.meses > 0).reduce((s, c) => s + c.valor * Math.min(c.meses, 6) * .25, 0);
  return Math.round((patrimonio(j) + valorFrota(j) + contr + L.filiais.length * 60000 + L.cds.length * 40000 + L.tec * 30000) * (.7 + L.rep / 166) * (1 - (L.socios || 0))); };
function danificar(j, n) { for (const v of j.log.frota) v.saude = clamp(v.saude - n * (0.6 + Math.random() * .8), 0, 100); }
const custoManut = (j, ctx) => Math.round(j.log.frota.reduce((s, v) => s + VEICULOS[v.t].preco * .02, 0) * idx(ctx));
function criarEmpresa(ctx, j, a) {
  if (j.log) throw erro('Sua empresa já foi criada.', 409);
  const nome = String(a.nome || '').trim().slice(0, 28); if (nome.length < 2) throw erro('Dê um nome para a empresa.');
  const esp = ESPECIALIDADES[a.esp] ? a.esp : 'ecommerce'; const sede = SEDES[a.sede] ? a.sede : 'varginha'; const ini = a.veiculo === 'van' ? 'van' : 'moto'; const I = idx(ctx);
  j.log = { nome, slogan: String(a.slogan || '').trim().slice(0, 60), cor: /^#[0-9a-f]{6}$/i.test(a.cor || '') ? a.cor : '#1a73e8', esp, sede, logo: String(a.logo || '').slice(0, 80),
    frota: [{ id: 'v1', t: ini, nome: VEICULOS[ini].nome, saude: 100, valor: Math.round(VEICULOS[ini].preco * I * .9), m: j.mes }], contratos: [], rep: 50, entregas: 0, atrasos: 0, perdidas: 0, cds: [], filiais: [], tec: 0, equipe: 0, nv: 1, hist: [] };
  j.dinheiro = Math.round((ini === 'van' ? 9000 : 24000) * I);
  novoContrato(ctx, j, { marca: 'ifomi', lotes: 1, meses: 6, mult: 1 }, []);
  log(ctx, `${j.nome} fundou a transportadora ${nome} (${ESPECIALIDADES[esp].nome}, sede em ${SEDES[sede]})`);
  ctx.evento('todos', { tipo: 'push', app: 'Vice Log', titulo: 'Nova transportadora', texto: `${nome}${j.log.slogan ? ` — "${j.log.slogan}"` : ''}` });
  ctx.evento('mestre', { tipo: 'empresa', pid: j.id, nome, logo: j.log.logo }); ctx.sujo(j);
  return { ok: true, log: j.log };
}
function novoContrato(ctx, j, { marca, lotes, meses, mult = 1, neg = 0 }, msgs) {
  const L = j.log, M = MARCAS_LOG[marca]; if (!M) return; const I = idx(ctx);
  const bonusEsp = (ESPECIALIDADES[L.esp].bonus[M.seg] || 0); const parceiro = L.cds.includes(marca) ? .1 : 0;
  const valor = Math.round(lotes * 3000 * M.paga * mult * (1 + bonusEsp + parceiro + neg) * I * ctx.estado.mercado.demanda);
  const c = { id: 'c' + I2.prox(ctx), marca, lotes, meses, valor, sla: M.sla, ok: 0, atr: 0 }; L.contratos.push(c);
  msgs && msgs.push(`Contrato com ${M.nome}: ${lotes} lote(s) por mês, ${brl(valor)}/mês por ${meses} meses.`);
  ctx.evento('mestre', { tipo: 'contrato', pid: j.id, marca, valor });
}
function comprarVeiculo(ctx, j, { t, modo }, msgs) {
  const V = VEICULOS[t]; if (!V) throw erro('Veículo inválido'); const L = j.log; const I = idx(ctx); const P = Math.round(V.preco * I);
  if (V.nivel > (j.cap || 1)) throw erro(`${V.nome} libera no ano ${Math.max(1, V.nivel)} da empresa.`, 409);
  if (L.frota.length >= 12) throw erro('Frota máxima no jogo: 12 veículos.', 409);
  if (modo === 'vista') { if (j.dinheiro < P) throw erro(`Caixa insuficiente: precisa de ${brl(P)}.`, 409); mov(j, -P, `Compra: ${V.nome}`, 'transporte'); }
  else { const ent = Math.round(P * .2); if (j.dinheiro < ent) throw erro(`Entrada de ${brl(ent)} (20%) insuficiente.`, 409); mov(j, -ent, `Entrada: ${V.nome}`, 'transporte'); const fin = P - ent; const i = .015, n = 48; const parc = Math.round(fin * i / (1 - Math.pow(1 + i, -n)));
    j.rendas.push({ v: -parc, meses: n, nome: `Financiamento ${V.nome}` }); msgs.push(`Financiado: 48x de ${brl(parc)} (1,5% a.m., total ${brl(parc * n + ent)}).`); }
  L.frota.push({ id: 'v' + (L.frota.length + 1) + Math.random().toString(36).slice(2, 5), t, nome: V.nome, saude: 100, valor: Math.round(P * .9), m: j.mes });
  msgs.push(`${V.nome} na frota. Capacidade agora: ${capacidade(j)} lotes/mês.`); log(ctx, `${j.log.nome} comprou ${V.nome}`);
  ctx.evento('todos', { tipo: 'push', app: 'Vice Log', titulo: 'Frota nova', texto: `${j.log.nome} comprou ${V.nome}.`, silencioso: true });
}
function venderVeiculo(ctx, j, id) { const L = j.log; const k = L.frota.findIndex(v => v.id === id); if (k < 0) throw erro('Veículo não encontrado'); if (L.frota.length <= 1) throw erro('Você precisa de pelo menos um veículo.', 409);
  const v = L.frota[k]; const val = Math.round(v.valor * (.6 + v.saude / 250)); mov(j, val, `Venda: ${v.nome}`, 'extra'); L.frota.splice(k, 1); ctx.sujo(j); return { msgs: [`Vendido por ${brl(val)}.`] }; }
async function periodoLog(ctx, j, meses) {
  const L = j.log; if (!L) { j.mes += meses; return { meses, linhas: [], porCat: {}, saldoAntes: Math.round(j.dinheiro), saldoDepois: Math.round(j.dinheiro), plAntes: 0, pl: 0, msgs: ['Crie sua empresa no Criador de Empresa.'] }; }
  const res = [], msgs = [], din0 = j.dinheiro, v0 = valorEmpresa(j), I = idx(ctx), M = ctx.estado.mercado;
  for (let k = 0; k < meses; k++) {
    j.mes++;
    const ativos = L.contratos.filter(c => c.meses > 0); const dem = ativos.reduce((s, c) => s + c.lotes, 0); const cap = capacidade(j);
    const ratio = dem ? Math.min(1, cap / dem) : 1; const bonus = L.bonusFat || 1; L.bonusFat = 1;
    const saudeMed = L.frota.reduce((s, v) => s + v.saude, 0) / Math.max(1, L.frota.length);
    const pOk = clamp(.5 + .3 * ratio + .05 * L.tec + L.rep / 500 + (L.equipe || 0) * .02 + (saudeMed - 60) / 600 + (L.treino ? .03 : 0), .25, .99);
    let fat = 0; for (const c of ativos) { const v = c.valor * ratio * bonus; fat += v; c.meses--; const ent = Math.round(c.lotes * ratio * 10), ok = Math.round(ent * pOk); c.ok += ok; c.atr += ent - ok; L.entregas += ok; L.atrasos += ent - ok; L.perdidas += Math.round(c.lotes * (1 - ratio) * 10);
      if (c.meses === 0) { msgs.push(`Terminou o contrato com ${MARCAS_LOG[c.marca].nome}.`); if (c.ok / Math.max(1, c.ok + c.atr) * 100 >= c.sla && Math.random() < .55) { c.meses = 6; msgs.push(`${MARCAS_LOG[c.marca].nome} renovou por 6 meses (SLA cumprido).`); } } }
    const ocioso = Math.max(0, cap - dem); if (ocioso > 0) { const spot = ocioso * 3000 * .6 * M.demanda * I * (.6 + Math.random() * .5); fat += spot; L.entregas += Math.round(ocioso * 4); }
    if (fat) mov(j, fat, 'Faturamento (contratos + fretes avulsos)', 'salario', res);
    if (fat) mov(j, -fat * .08, 'Impostos sobre o faturamento (Simples)', 'impostos', res);
    const diesel = M.diesel * (1 + (L.dieselProprio || 0) * .0) * (1 - .06 * L.tec);
    const uso = dem ? Math.min(1, dem / Math.max(1, cap)) : .3;
    let op = 0, mot = 0; for (const v of L.frota) { const V = VEICULOS[v.t]; op += V.op * diesel * (.35 + .65 * uso); mot += V.motorista; v.saude = clamp(v.saude - (2 + Math.random() * 4) * (.5 + uso), 0, 100); v.valor = Math.round(v.valor * .992);
      if (v.saude < 25 && Math.random() < .25) { const c = Math.round(V.preco * .03 * I); mov(j, -c, `Quebra na estrada: ${v.nome}`, 'transporte', res); L.rep = clamp(L.rep - 2, 0, 100); } }
    mov(j, -op * I, 'Diesel, pneus e manutenção da frota', 'transporte', res); mov(j, -mot * 1.5 * I, 'Motoristas (salário + encargos)', 'empresa', res);
    mov(j, -(800 + L.filiais.length * 2500 + (L.equipe || 0) * 3800 + L.cds.length * 1200) * I - (L.assinaturas || 0), 'Escritório, equipe e CDs', 'empresa', res);
    for (const r of j.rendas) if (r.meses > 0) { r.meses--; mov(j, r.v, r.nome, r.v > 0 ? 'extra' : 'credito', res); } j.rendas = j.rendas.filter(r => r.meses > 0);
    if (j.dinheiro < 0) { const juros = -j.dinheiro * .03; mov(j, -juros, 'Juros do cheque especial empresarial', 'credito', res); L.rep = clamp(L.rep - .5, 0, 100); }
    const dRep = (pOk - .8) * 8 - (1 - ratio) * 4 + (L.rep < 30 ? .4 : 0); L.rep = clamp(L.rep + dRep, 0, 100);
    L.hist.push({ m: j.mes, fat: Math.round(fat), din: Math.round(j.dinheiro), rep: Math.round(L.rep), val: valorEmpresa(j) }); if (L.hist.length > 80) L.hist.shift();
  }
  if (j.dinheiro < -60000 * I && !(j.fila || []).some(c => c.tipo === 'rj') && !(j.pendente && j.pendente.tipo === 'rj')) {
    const div = -Math.round(j.dinheiro), parc = Math.round(div * .015 / (1 - Math.pow(1.015, -36)));
    enfileirar(ctx, j, { tipo: 'rj', tit: '⚠ Caixa no vermelho', txt: `A empresa deve ${brl(div)} no cheque especial (3% ao mês). Os bancos chamaram para conversar.`, op: [
      { t: `Renegocio em 36x de ${brl(parc)} (1,5% a.m.)`, x5: { reneg: div, parc }, r: 'Dívida parcelada: juros menores, mas 3 anos de parcela.' },
      ...(L.frota.length > 1 ? [{ t: 'Vendo o veículo mais caro', x5: { venderMaior: 1 } }] : []),
      { t: 'Vendo 30% da empresa para um sócio', x5: { aporte: .3 } }] }); }
  if (capacidade(j) < L.contratos.filter(c => c.meses > 0).reduce((s, c) => s + c.lotes, 0)) msgs.push('Frota pequena para os contratos: entregas perdidas e reputação caindo. Compre ou alugue veículos.');
  j.hist.push({ m: j.mes, id: j.mes, din: Math.round(j.dinheiro), pl: valorEmpresa(j), div: 0, inv: 0, sc: j.score, fel: j.attr.fel, rede: 0 }); if (j.hist.length > 80) j.hist.shift();
  const porCat = {}; for (const [, v, cat] of res) { if (!v) continue; const kk = cat || 'transf'; porCat[kk] = (porCat[kk] || 0) + v; }
  ctx.sujo(j);
  return { meses, linhas: res.filter(r => !r[1]).map(r => r[0]).slice(0, 6), porCat, saldoAntes: Math.round(din0), saldoDepois: Math.round(j.dinheiro), plAntes: v0, pl: valorEmpresa(j), msgs };
}
async function cairLog(ctx, j, casa) {
  const L = j.log, I = idx(ctx), M = ctx.estado.mercado; if (!L) return { tipo: 'aviso', tit: 'Crie sua empresa', txt: 'Abra o app Vice Log e use o Criador de Empresa antes de rodar o dado.', op: [{ t: 'Ok' }] };
  const estrelas = (L.rep / 20).toFixed(1);
  switch (casa.tipo) {
    case 'contrato': { const Mc = MARCAS_LOG[casa.ref]; const cap = capacidade(j), dem = L.contratos.filter(c => c.meses > 0).reduce((s, c) => s + c.lotes, 0);
      const lotes = clamp(Math.round((1 + (j.cap || 1) * 1.8) * (.7 + Math.random() * .6)), 1, 30); const meses = 6 + rnd(7); const val = Math.round(lotes * 3000 * Mc.paga * I);
      return { tipo: 'contrato', tit: `✍ Contrato: ${Mc.nome}`, txt: `${Mc.txt} Proposta: ${lotes} lote(s) por mês por ${meses} meses, cerca de ${brl(val)}/mês. SLA exigido: ${Mc.sla}% no prazo. Sua capacidade: ${cap} lotes, já comprometidos ${dem}.`, marca: casa.ref,
        op: [{ t: 'Assino', x5: { contrato: { marca: casa.ref, lotes, meses } }, p: { emp: 1 } }, { t: 'Negocio +12% no preço', x5: L.rep >= 55 || Math.random() < .4 ? { contrato: { marca: casa.ref, lotes, meses, neg: .12 } } : { rep: -1 }, r: L.rep >= 55 ? 'Aceitaram: sua reputação ajuda.' : 'Pode não colar…', p: { ris: 1 } }, { t: 'Recuso (frota não aguenta)', p: { cau: 1 } }] }; }
    case 'cd': { const Mc = MARCAS_LOG[casa.ref]; const ja = L.cds.includes(casa.ref);
      if (ja) return { tipo: 'cd', tit: `▦ CD ${Mc.nome}`, txt: 'Você já é parceiro deste CD. Chegou um contrato extra de transferência.', op: [{ t: 'Aceito o extra', x5: { contrato: { marca: casa.ref, lotes: 2 + (j.cap || 1), meses: 6, mult: 1.1 } } }, { t: 'Agora não' }] };
      return { tipo: 'cd', tit: `▦ Centro de distribuição · ${Mc.nome}`, txt: `O CD da ${Mc.nome} procura parceiros. Exige reputação de 2,8 estrelas ou mais (você tem ${estrelas}). Parceiros ganham +10% nos contratos da marca e contratos de transferência entre CDs.`,
        op: L.rep >= 56 ? [{ t: `Viro parceiro (taxa de ${brl(5000 * I)})`, d: -5000 * I, x5: { cd: casa.ref, contrato: { marca: casa.ref, lotes: 2 + (j.cap || 1), meses: 9, mult: 1.1 } } }, { t: 'Agora não' }] : [{ t: 'Entendido: melhorar a reputação', x5: { rep: 1 } }] }; }
    case 'carta': return cartaEvento(ctx, j, CARTAS_LOG, 'vistosLog');
    case 'faturamento': { const ativos = L.contratos.filter(c => c.meses > 0); const extra = Math.round(ativos.reduce((s, c) => s + c.valor, 0) * (L.rep / 200));
      return { tipo: 'faturamento', tit: '$ Fechamento do trimestre', txt: `Bônus de desempenho dos clientes: ${brl(extra)} (depende das estrelas: ${estrelas}★). Entregas no prazo: ${L.entregas}, com atraso: ${L.atrasos}. O que fazer com o lucro?`,
        op: [{ t: 'Reinvisto na frota (manutenção)', d: extra, x5: { manut: 1 } }, { t: 'Guardo no caixa', d: extra, p: { pou: 1 } }, { t: 'Bônus para a equipe', d: Math.round(extra * .6), x5: { rep: 4 }, ef: { fel: 2 } }] }; }
    case 'posto': { const c = Math.round(L.frota.reduce((s, v) => s + VEICULOS[v.t].op * .3, 0) * M.diesel * I);
      return { tipo: 'posto', tit: '⛽ Posto de diesel', txt: `Diesel a ${Math.round(M.diesel * 100)}% do preço normal. Encher a frota agora: ${brl(c)}.`, op: [{ t: `Encho tudo (${brl(c)})`, d: -c, x5: { rep: 1 } }, { t: `Cartão frota com desconto (${brl(c * .9)}, exige tecnologia)`, d: -Math.round(c * (L.tec >= 1 ? .9 : 1.05)), r: L.tec >= 1 ? 'Desconto aplicado.' : 'Sem sistema de rastreio, o cartão frota cobrou taxa.' }] }; }
    case 'pedagio': { const eixos = L.frota.reduce((s, v) => s + ({ moto: 0, van: 1, vuc: 2, truck: 3, carreta: 5, frio: 3 }[v.t] || 1), 0); const v = Math.round(eixos * 22 * I) || Math.round(8 * I);
      mov(j, -v, `Pedágio (${eixos} eixos na frota)`, 'transporte'); ctx.evento(j.id, { tipo: 'push', app: 'Banco', titulo: 'Pedágio', texto: `${brl(v)} (${eixos} eixos)` }); return null; }
    case 'oficina': { const c = custoManut(j, ctx); const med = Math.round(L.frota.reduce((s, v) => s + v.saude, 0) / L.frota.length);
      return { tipo: 'oficina', tit: '🔧 Oficina', txt: `Saúde média da frota: ${med}%. Abaixo de 30% os veículos quebram na estrada e carregam metade.`, op: [{ t: `Revisão completa (${brl(c)})`, x5: { manut: 1 }, p: { pla: 1 } }, { t: `Só o urgente (${brl(c / 2)})`, x5: { manut: .5 } }, { t: 'Depois', x5: { rep: 0 }, p: { ris: 1 } }] }; }
    case 'concessionaria': { const prox = ORDEM_FROTA.filter(t => VEICULOS[t].nivel <= (j.cap || 1)); const lst = [...new Set([...prox.slice(-2), ...(L.esp === 'frio' && (j.cap || 1) >= 2 ? ['frio'] : [])])];
      return { tipo: 'concessionaria', tit: '🚚 Feira de caminhões', txt: `Capacidade atual: ${capacidade(j)} lotes. Caixa: ${brl(j.dinheiro)}. Financiamento a 1,5% ao mês em 48x com 20% de entrada.`,
        op: [...lst.map(t => ({ t: `${VEICULOS[t].nome}: ${brl(VEICULOS[t].preco * I)} (+${VEICULOS[t].cap} lotes)${j.dinheiro >= VEICULOS[t].preco * I ? ' à vista' : ' financiado'}`, x5: { veiculo: { t, modo: j.dinheiro >= VEICULOS[t].preco * I ? 'vista' : 'fin' } } })), { t: 'Não agora', p: { cau: 1 } }] }; }
    case 'rh': return { tipo: 'rh', tit: '☺ Equipe', txt: 'Gente faz a diferença no prazo.', op: [{ t: `Contrato atendente/roteirizador (${brl(3800 * I)}/mês)`, x5: { equipe: 1 } }, { t: `Treinamento de direção defensiva (${brl(2500 * I)})`, d: -2500 * I, x5: { treino: 1, rep: 2 } }, { t: 'Seguimos assim' }] };
    case 'banco': return { tipo: 'banco', tit: '₿ Banco', txt: 'Capital de giro: dinheiro agora, parcelas depois (juros de ~32% no total em 24 meses).', op: [{ t: `Pego ${brl(60000 * I)}`, x5: { emprestimo: 60000 }, p: { ris: 1 } }, { t: `Pego ${brl(20000 * I)}`, x5: { emprestimo: 20000 } }, { t: 'Não preciso', p: { cau: 1 } }] };
    case 'balanca': { const dem = L.contratos.filter(c => c.meses > 0).reduce((s, c) => s + c.lotes, 0); if (dem > capacidade(j) * 1.05) { const m = Math.round(1600 * I); mov(j, -m, 'Multa por excesso de peso', 'impostos'); L.rep = clamp(L.rep - 3, 0, 100); return { tipo: 'balanca', tit: '⚖ Balança: excesso de peso', txt: `Você está levando mais carga do que a frota aguenta. Multa de ${brl(m)}.`, op: [{ t: 'Entendi' }] }; }
      L.rep = clamp(L.rep + 1, 0, 100); ctx.evento(j.id, { tipo: 'push', app: 'Vice Log', titulo: 'Balança', texto: 'Peso dentro do limite. Fiscal liberou.' }); return null; }
    case 'avaliacao': { const taxa = L.entregas / Math.max(1, L.entregas + L.atrasos); const d = taxa > .9 ? 6 : taxa > .8 ? 2 : -4; L.rep = clamp(L.rep + d, 0, 100);
      return { tipo: 'avaliacao', tit: `★ Avaliações: ${(L.rep / 20).toFixed(1)} estrelas`, txt: `No prazo: ${Math.round(taxa * 100)}%. ${d > 0 ? 'Clientes felizes viram indicação.' : 'Atrasos viram reclamação no Reclame Já.'}`, op: [{ t: d > 0 ? 'Divulgo as avaliações' : 'Respondo cada reclamação', x5: { rep: 2 } }] }; }
    case 'pico': return { tipo: 'pico', tit: '▲ Pico de demanda', txt: 'Data comemorativa: volume de pedidos lá em cima.', op: [{ t: `Alugo vans extras (${brl(3500 * I)})`, d: -3500 * I, x5: { bonusFat: 1.7, rep: 3 } }, { t: 'Atendo o que a frota aguenta', x5: { bonusFat: 1.25 } }] };
    case 'tecnologia': return { tipo: 'tecnologia', tit: '◉ Tecnologia', txt: `Nível tecnológico: ${['planilha', 'rastreamento', 'roteirizador', 'app + IA de rotas'][Math.floor(L.tec)]}. Tecnologia reduz diesel e atraso.`,
      op: [{ t: `Rastreamento em tempo real (${brl(8000 * I)})`, d: -8000 * I, x5: { nivelTec: 1 } }, { t: `Roteirizador inteligente (${brl(22000 * I)})`, d: -22000 * I, x5: { nivelTec: 2 } }, { t: `App do cliente com IA de rotas (${brl(60000 * I)})`, d: -60000 * I, x5: { nivelTec: 3 } }, { t: 'Planilha resolve', p: { cau: 1 } }] };
    case 'expansao': { const regs = ['Pouso Alegre', 'Campinas', 'São Paulo', 'Belo Horizonte', 'Rio de Janeiro', 'Santos'].filter(r => !L.filiais.includes(r));
      return { tipo: 'expansao', tit: '⌂ Expansão', txt: `Abrir filial custa ${brl(45000 * I)} e ${brl(2500 * I)}/mês, mas aumenta o valor da empresa e atrai contratos.`, op: [...regs.slice(0, 2).map(r => ({ t: `Filial em ${r}`, d: -45000 * I, x5: { filial: r, contrato: { marca: sorteia(Object.keys(MARCAS_LOG)), lotes: 3, meses: 9 } } })), { t: 'Cresço sem filial' }] }; }
    case 'final': return undefined;
  }
  return undefined;
}

// ======================= epílogos por modo =======================
async function epilogo5(ctx, j) {
  const m = modoDe(ctx.estado); if (m === 'vida' || !j.chegou || j.ep5) return; j.ep5 = 1; const I = idx(ctx);
  if (m === 'primeiro') { const top = Object.entries(j.jobs.areas).sort((a, b) => b[1] - a[1])[0];
    j.epilogo = { tit: `Aos 25: ${top && top[1] ? { arte: 'artista', midia: 'criador(a) de mídia', prog: 'programador(a)' }[top[0]] : 'a vida começou'}`, txt: `Você fez ${j.jobs.feitos} trampos no Vice Jobs e ganhou ${brl(j.jobs.ganhos)} com eles. Chegou aos 25 com patrimônio de ${brl(patrimonio(j))}${j.carro ? ` e um ${j.carro.nome}` : ''}.`, pl: patrimonio(j) }; }
  if (m === 'dev') { const d = j.dev; const s = d.startup; const nv = NIVEIS_DEV[d.nivel];
    j.epilogo = { tit: s && s.bigtech ? `Fundador(a) de big tech: ${s.nome}` : s && !s.quebrou ? `Fundador(a) da ${s.nome}` : nv.nome, txt: `XP ${Math.round(d.xp)}, reputação ${Math.round(d.rep)}, ${Math.round(d.os)} estrelas no open source.${s ? ` Startup ${s.nome}: ${s.quebrou ? 'fechou' : `valuation ${brl(s.val)}, você tem ${Math.round(s.equity * 100)}%`}.` : ''}`, pl: patrimonio(j), score: scoreDev(j), val: s && !s.quebrou ? s.val : 0 }; }
  if (m === 'log') { const L = j.log || { nome: '—', rep: 0, entregas: 0, frota: [] };
    j.epilogo = { tit: `${L.nome}: ${(L.rep / 20).toFixed(1)}★`, txt: `Cinco anos de estrada. Frota de ${L.frota.length} veículo(s), ${L.entregas} entregas no prazo, ${L.cds.length} parceria(s) de CD, ${L.filiais.length} filial(is). Valor da empresa: ${brl(valorEmpresa(j))}.`, pl: valorEmpresa(j) }; }
  ctx.sujo(j);
}

// ======================= sala autônoma =======================
async function autoTick(ctx) {
  const est = ctx.estado; if (!est.cfg.auto) return { auto: false }; const now = Date.now(); est.auto = est.auto || { ult: 0, ordemDesde: 0, evento: now };
  if (now - est.auto.ult < 4000) return { auto: true }; est.auto.ult = now; ctx.mudou();
  const ativos = Object.values(est.pub || {}).filter(p => p.st === 'ok' && !p.rm).length;
  if (est.modoSala === 'lobby' && ativos >= est.cfg.autoMin) { await acaoMestre4(ctx, { tipo: 'iniciar', modo: est.cfg.auto }); log(ctx, 'Sala autônoma: jogo iniciado sozinho'); }
  const T = est.turno;
  if (T && T.fase === 'ordem') { if (!est.auto.ordemDesde) est.auto.ordemDesde = now; if (now - est.auto.ordemDesde > est.cfg.autoD20 * 1000) { await acaoMestre4(ctx, { tipo: 'fecharOrdem' }); est.auto.ordemDesde = 0; } }
  else est.auto.ordemDesde = 0;
  if (T && T.fase === 'jogo') await acaoMestre4(ctx, { tipo: 'tick' });
  if (est.modoSala === 'aula' || est.modoSala === 'livre') { if (now - est.auto.evento > 5 * 60 * 1000) { est.auto.evento = now; await eventoMundo(ctx); } }
  return { auto: true };
}
async function eventoMundo(ctx) {
  const est = ctx.estado, m = modoDe(est), M = est.mercado;
  if (m === 'log') { const d = (Math.random() - .45) * .2; M.diesel = clamp(+(M.diesel + d).toFixed(2), .7, 1.6); M.demanda = clamp(+(M.demanda + (Math.random() - .45) * .15).toFixed(2), .7, 1.5); ctx.mudou();
    ctx.evento('todos', { tipo: 'mercado', diesel: M.diesel, demanda: M.demanda, txt: `Mercado: diesel ${Math.round(M.diesel * 100)}%, demanda ${Math.round(M.demanda * 100)}%.` }); log(ctx, `Mercado de fretes: diesel ${Math.round(M.diesel * 100)}%, demanda ${Math.round(M.demanda * 100)}%`); return; }
  if (m === 'dev') { M.hype = clamp(M.hype + Math.round((Math.random() - .4) * 14), 0, 100); ctx.mudou(); ctx.evento('todos', { tipo: 'mercado', hype: M.hype, txt: `Hype da IA: ${M.hype}/100.` }); log(ctx, `Hype da IA: ${M.hype}/100`); return; }
  try { await _cidade(ctx, null); } catch {}
}

// ======================= ações =======================
export async function acaoJogador5(ctx, j, a) {
  ganchos5(ctx); const est = ctx.estado; const m = modoDe(est);
  const aberta = () => { if (est.modoSala === 'fechada') throw erro('A sala foi encerrada pelo professor.', 409); };
  switch (a.tipo) {
    case 'auto': return await autoTick(ctx);
    case 'decidir': { aberta(); const c = j.pendente; const o = c && c.op[+a.op]; const msgs = [];
      if (o && o.x5) { if (o.x5.job) { try { const r = aceitarJob(ctx, j, o.x5.job); ctx._job = r; } catch (e) { if (!e.status) throw e; msgs.push(e.message); } } await aplicarX5(ctx, j, o.x5, msgs); }
      const r = await acaoJogador4(ctx, j, a); r.msgs = [...msgs, ...(r.msgs || [])]; if (ctx._job) r.job = ctx._job; if (j.dev && j.dev.mini) r.mini = true; return r; }
    case 'dado': { aberta(); if (m === 'log' && !j.log) throw erro('Crie sua empresa primeiro (app Vice Log).', 409);
      const r = await acaoJogador4(ctx, j, a);
      if (j.jobs) j.jobs.creditos = Math.min(5, j.jobs.creditos + 1); if (j.dev) j.dev.creditos = Math.min(5, (j.dev.creditos || 0) + 1);
      if (j.chegou) await epilogo5(ctx, j); ctx.sujo(j); return r; }
    // 1º ano: Vice Jobs
    case 'jobsLista': { if (!j.jobs) throw erro('Só no modo 1º ano.'); const feitos = new Set(j.jobs.hist.map(h => h.id));
      return { jobs: JOBS.map(jb => ({ ...jobPublico(ctx, j, jb), feito: feitos.has(jb.id) })), creditos: j.jobs.creditos, ativo: j.jobs.ativo ? { id: j.jobs.ativo.id, ...publicoAtivo(j.jobs.ativo) } : null }; }
    case 'jobAceitar': aberta(); if (!j.jobs) throw erro('Só no modo 1º ano.'); return aceitarJob(ctx, j, a.id);
    case 'jobDesistir': if (j.jobs && j.jobs.ativo) { j.jobs.ativo = null; ctx.sujo(j); } return { ok: true };
    case 'jobEntregar': aberta(); if (!j.jobs) throw erro('Só no modo 1º ano.'); return await entregarJob(ctx, j, a);
    case 'curtir': { const g = (est.galeria || []).find(x => x.gid === a.gid); if (!g) throw erro('Obra não encontrada'); if (g.pid === j.id) throw erro('Não vale curtir a própria obra 😉', 409);
      if (!g.likes.includes(j.id)) { g.likes.push(j.id); ctx.mudou(); const o = await ctx.jog(g.pid).catch(() => null); if (o) { attr(ctx, o, { rep: 1, fel: 1 }); ctx.sujo(o); ctx.evento(o.id, { tipo: 'push', app: 'Galeria', titulo: 'Curtiram sua obra', texto: `${pri(j.nome)} curtiu "${g.tit}".`, silencioso: true }); } } return { likes: g.likes.length }; }
    // Dev Life: cyberdeck
    case 'miniAtual': { if (!j.dev) throw erro('Só no Dev Life.'); const mi = j.dev.mini; return { mini: mi ? { tipo: mi.tipo, origem: mi.origem, emp: mi.emp ? EMPRESAS_DEV[mi.emp].nome : null, ...publicoAtivo(mi) } : null, creditos: j.dev.creditos }; }
    case 'miniTreino': { aberta(); if (!j.dev) throw erro('Só no Dev Life.'); if (j.dev.mini) throw erro('Termine o desafio aberto primeiro.', 409); if ((j.dev.creditos || 0) <= 0) throw erro('Sem energia de treino: ganhe 1 a cada jogada.', 409); j.dev.creditos--; novoMini(ctx, j, { tipo: a.modo === 'blocos' ? 'blocos' : 'quiz', origem: 'treino', premio: 150 }); const mi = j.dev.mini; return { mini: { tipo: mi.tipo, origem: mi.origem, ...publicoAtivo(mi) } }; }
    case 'miniEntregar': aberta(); if (!j.dev) throw erro('Só no Dev Life.'); return await entregarMini(ctx, j, a);
    case 'trilha': { if (!j.dev) throw erro('Só no Dev Life.'); j.dev.trilha = (a.tr || a.t) === 'bigtech' ? 'bigtech' : 'dev'; /* 'tr': o 't' é o token na API */ ctx.sujo(j); log(ctx, `${j.nome} mudou a trilha para ${j.dev.trilha === 'dev' ? 'Melhor Dev' : 'Big Tech'}`); return { trilha: j.dev.trilha }; }
    case 'startup': { aberta(); if (!j.dev) throw erro('Só no Dev Life.'); const msgs = []; if (a.fundar) fundarStartup(ctx, j, a.fundar, msgs); else if (j.dev.startup) { if (a.acao === 'captar') captar(ctx, j, msgs); else acaoStartup(ctx, j, a.acao, msgs); } ctx.sujo(j); return { msgs }; }
    // Logística: Vice Log
    case 'criarEmpresa': aberta(); if (m !== 'log') throw erro('Só no modo Logística.'); return criarEmpresa(ctx, j, a);
    case 'comprarVeiculo': { aberta(); if (!j.log) throw erro('Crie a empresa primeiro.'); const msgs = []; comprarVeiculo(ctx, j, { t: a.veic || a.t, modo: a.modo }, msgs); ctx.sujo(j); return { msgs }; } /* 'veic': o 't' é o token na API */
    case 'venderVeiculo': aberta(); if (!j.log) throw erro('Crie a empresa primeiro.'); return venderVeiculo(ctx, j, a.id);
    case 'manutencao': { aberta(); if (!j.log) throw erro('Crie a empresa primeiro.'); const msgs = []; await aplicarX5(ctx, j, { manut: a.parcial ? .5 : 1 }, msgs); ctx.sujo(j); return { msgs }; }
    default: return await acaoJogador4(ctx, j, a);
  }
}
export async function acaoMestre5(ctx, a) {
  ganchos5(ctx); const est = ctx.estado;
  switch (a.tipo) {
    case 'tick': { const r = await acaoMestre4(ctx, a); if (est.cfg.auto) await autoTick(ctx); return r; }
    case 'autonomo': est.cfg.auto = ['aula', 'livre'].includes(a.modo) ? a.modo : null; if (est.cfg.auto && !est.cfg.timeoutVez) est.cfg.timeoutVez = 90; ctx.mudou(); log(ctx, est.cfg.auto ? `Sala autônoma ligada (${est.cfg.auto})` : 'Sala autônoma desligada'); return { cfg: est.cfg };
    case 'avaliarObra': { const g = (est.galeria || []).find(x => x.gid === a.gid); if (!g) throw erro('Obra não encontrada'); const e = clamp(+a.estrelas || 0, 1, 5); const antes = g.est || 0; g.est = e; ctx.mudou();
      const jb = JOBS.find(x => x.id === g.job); const o = await ctx.jog(g.pid); const bonus = Math.round(((jb ? jb.paga : 150) * .12 * Math.max(0, e - antes)) * idx(ctx));
      if (bonus > 0) { mov(o, bonus, `Bônus do cliente: ${e} estrelas em "${g.tit}"`, 'extra'); ctx.sujo(o); } ctx.evento(o.id, { tipo: 'push', app: 'Vice Jobs', titulo: `${'★'.repeat(e)} do cliente`, texto: `"${g.tit}" recebeu ${e} estrela(s).${bonus ? ` Bônus de ${brl(bonus)}.` : ''}` }); return { ok: true, bonus }; }
    case 'cartaModo': { const js = !a.alvo || a.alvo === 'todos' ? (await ctx.todos()).filter(ativoJ) : [await ctx.jog(a.alvo)]; let n = 0;
      for (const j of js) { const c = modoDe(est) === 'primeiro' ? cartaEvento(ctx, j, EVENTOS_PRIMEIRO) : modoDe(est) === 'dev' ? (a.casa === 'bolha' ? await bolha(ctx, j) : a.casa ? await cairDev(ctx, j, { tipo: a.casa, regiao: I2.casaDe(j).regiao, ref: a.ref }) : cartaEvento(ctx, j, DILEMAS_DEV, 'vistosDev')) : modoDe(est) === 'log' ? (a.casa ? await cairLog(ctx, j, { tipo: a.casa, ref: a.ref }) : cartaEvento(ctx, j, CARTAS_LOG, 'vistosLog')) : null;
        if (c) { c.doMestre = true; enfileirar(ctx, j, c); n++; } } return { n }; }
    case 'mercado': { const M = est.mercado; if (a.diesel != null) M.diesel = clamp(+a.diesel, .5, 2); if (a.hype != null) M.hype = clamp(+a.hype, 0, 100); if (a.demanda != null) M.demanda = clamp(+a.demanda, .5, 2); ctx.mudou();
      ctx.evento('todos', { tipo: 'mercado', ...M, txt: 'O professor mexeu no mercado.' }); return { mercado: M }; }
    case 'eventoMundo': await eventoMundo(ctx); return { mercado: est.mercado };
    case 'dar': { const j = await ctx.jog(a.pid); if (a.creditos && j.jobs) j.jobs.creditos = clamp(j.jobs.creditos + (+a.creditos), 0, 9); if (a.creditos && j.dev) j.dev.creditos = clamp((j.dev.creditos || 0) + (+a.creditos), 0, 9); if (a.xp && j.dev) ganharXp(ctx, j, +a.xp); ctx.sujo(j); return { ok: true }; }
    default: return await acaoMestre4(ctx, a);
  }
}
export { MODOS };
