// Motor da v3: tabuleiro com bifurcações, idade presa à casa (18 → 65), carreiras com níveis,
// diretor de eventos, eventos coletivos (presentes), interações entre jogadores, capítulos e epílogo.
// Reaproveita o ciclo financeiro mensal da v2 (logica2._int).
import { _int as I2, novoEstado2, novoJogador2, acaoJogador2, acaoMestre2 } from './logica2.js';
import { erro, postSistema, enviarLigacao } from './logica.js';
import { CASAS3, BIFURCACOES as BIF3, CAPITULOS as CAPS3, caminhar as caminhar3, FINAL as FINAL3 } from '../../js/v3/dados/tabuleiro3.js';
import { TAB4 } from '../../js/v4/dados/tabuleiro4.js';
// tabuleiro pela versão (sala v4 usa o tabuleiro maior)
const TAB3 = { CASAS: CASAS3, BIFURCACOES: BIF3, CAPITULOS: CAPS3, caminhar: caminhar3, FINAL: FINAL3 };
import { TABS5 } from '../../js/v5/dados/tabs5.js';
const TB = (x) => (x && x.v === 4 ? (x.tab && TABS5[x.tab]) || TAB4 : TAB3);
import { CARREIRAS, AVULSOS, CONCURSOS, RAMOS, NIVEIS } from '../../js/v3/dados/carreiras3.js';
import { gerarTarefa } from '../../js/v3/dados/tarefas3.js';
import { EVENTOS, CIDADE } from '../../js/v3/dados/eventos3.js';
import { COLETIVOS } from '../../js/v3/dados/coletivos3.js';
import { cenaCapitulo, recadoNPC, epilogo } from '../../js/v3/dados/historia3.js';
import { SM, CENARIOS, MORADIAS } from '../../js/v2/dados/conteudo2.js';
import { patrimonio, dividaTotal, investido, brl, hojeSP } from '../../js/v2/regras.js';
import { LIGACOES } from '../../js/dados/ligacoes.js';

const { rnd, rf, mov, attr, perfil, conceito, log, idx, renda, estudando, enfileirar, sairEmprego, demitir, novaDivida, tipoCtps } = I2;
const pri = (s) => String(s || '').split(' ')[0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NOMES_BEBE = ['Lara', 'Davi', 'Helena', 'Theo', 'Maitê', 'Gael', 'Lívia', 'Bento', 'Aurora', 'Ravi', 'Cecília', 'Noah', 'Antônia', 'Heitor', 'Zoe', 'Benício'];
const DIRETOR_P = [0, .18, .33, .5];               // chance de evento extra por jogada
const DIRETOR_MS = [0, 9 * 60e3, 4 * 60e3, 2 * 60e3]; // intervalo dos eventos da cidade (modo aula)

// ---------- estado e jogador ----------
export function novoEstado3(codigo, a = {}) {
  const e = novoEstado2(codigo, a);
  Object.assign(e, { v: 3, coletivos: [], emprestimos: [], desafios: [], interacoes: [], cidade: [], diretorProx: 0 });
  e.cfg.diretor = a.diretor != null ? clamp(+a.diretor, 0, 3) : 2;
  return e;
}
export function novoJogador3(estado) {
  const j = novoJogador2(estado);
  Object.assign(j, { v: 3, pos: '0', rota: {}, cap: 1, memo: {}, rel: {}, pres: { dados: 0, recebidos: 0, de: {} }, inssMeses: 0, somaSal: 0, mesesSal: 0,
    portfolio: 0, jogadas: 0, tarefaJog: -1, extraJog: -1, filhosNomes: [], vistos3: [], cv: [] });
  if (j.emprego) {
    const e = j.emprego; e.desemp = 50; e.mesesNivel = 0; e.mesesFerias = 0;
    if (e.vaga === 'entregas') e.area = 'apps'; else if (e.vaga === 'freela-design') e.area = 'adm'; else if (e.vaga === 'estagio-adm') e.area = 'adm';
    else if (e.vaga === 'repositor') { e.carreira = 'comercio'; e.nivel = 0; e.area = 'comercio'; e.chefe = 'Seu Abílio (dono da padaria)'; e.colega = 'Kel do caixa'; }
  }
  return j;
}

// ---------- utilidades da v3 ----------
function nomes3(j, s, outro) {
  const e = j.emprego || {};
  s = String(s || '').replace(/\{mae\}/g, pri(j.identidade.mae) || 'Sua mãe').replace(/\{chefe\}/g, e.chefe || 'Sua chefe').replace(/\{colega\}/g, e.colega || 'Um colega')
    .replace(/\{empresa\}/g, e.empresa || 'a empresa').replace(/\{filho\}/g, (j.filhosNomes || [])[0] || 'Seu filho');
  return I2.nomes(j, s, outro);
}
function relAdd(ctx, a, b, n) {
  if (!a || !b || a.id === b.id || !n) return;
  a.rel = a.rel || {}; b.rel = b.rel || {};
  a.rel[b.id] = clamp((a.rel[b.id] || 0) + n, -100, 100); b.rel[a.id] = clamp((b.rel[a.id] || 0) + n, -100, 100);
  if (n > 0) { attr(ctx, a, { net: n >= 8 ? 1 : 0 }); attr(ctx, b, { net: n >= 8 ? 1 : 0 }); }
  ctx.sujo(a); ctx.sujo(b);
}
const rede = (j) => Object.values(j.rel || {}).filter(v => v >= 20).length;
function grupo(ctx, texto, j) { ctx.posts.push({ app: 'grupo', autor: j ? { tipo: 'jogador', pid: j.id } : { tipo: 'perfil', perfil: 'turma' }, texto: String(texto).slice(0, 300) }); }
function interacao(ctx, tipo, a, b, txt, v) { const e = ctx.estado; e.interacoes = e.interacoes || []; e.interacoes.unshift({ ts: Date.now(), tipo, a: a && a.id, an: a && a.nome, b: b && b.id, bn: b && b.nome, txt, v: v || 0 }); e.interacoes.length = Math.min(e.interacoes.length, 300); ctx.mudou(); }
const ativosOk = async (ctx) => (await ctx.todos()).filter(x => x.status === 'ok' && !x.removido);
function cartaDe(j, ev, outro) {
  const I = 1; // valores das cartas já estão em reais de 2026
  return { id: ev.id, tipo: ev.cat || 'evento', cat: ev.cat, tit: nomes3(j, ev.tit, outro), txt: nomes3(j, ev.txt, outro),
    op: ev.op.map(o => ({ ...JSON.parse(JSON.stringify(o)), t: nomes3(j, o.t, outro), r: nomes3(j, o.r || '', outro), d: o.d ? Math.round(o.d * I) : undefined })) };
}
async function sortearEvento(ctx, j, cats) {
  const cap = j.cap || 1; const vistos = j.vistos3 || [];
  let lista = EVENTOS.filter(e => (!cats || cats.includes(e.cat)) && (!e.cap || (cap >= e.cap[0] && cap <= e.cap[1])) && (!e.quando || e.quando(j)));
  const novos = lista.filter(e => !vistos.includes(e.id)); if (novos.length) lista = novos;
  if (!lista.length) return null;
  const ev = lista[rnd(lista.length)]; j.vistos3 = [...vistos, ev.id].slice(-45);
  return cartaDe(j, ev, await I2.outroNome(ctx, j));
}
const salMinimo = (ctx) => Math.round(SM * idx(ctx));
const idadeDe = (j) => Math.floor((j.idade0 ?? 18) + (j.mes || 0) / 12);

// ---------- trabalho ----------
function cargoTexto(e) { return e ? `${e.cargo}${e.empresa ? ' · ' + e.empresa : ''}` : 'Sem trabalho'; }
function reqOk(j, req) { if (!req) return true; const f = (j.educ && j.educ.formado) || []; return req === 'tecnico' ? f.length > 0 : f.includes('superior'); }
function contratar3(ctx, j, d) {
  // d: { car, nivel } | { avulso } | { publico: concurso } | { patrao, emp, sal, cargo }
  if (j.emprego) sairEmprego(ctx, j);
  const I = idx(ctx), reg = j.bonusRegiao || 1; let e;
  if (d.car) { const c = CARREIRAS[d.car], n = clamp(d.nivel || 0, 0, 3);
    e = { cargo: c.cargos[n], empresa: c.emp, salario: Math.round(c.sal[n] * I * reg), tipo: c.tipo, vaga: d.car, var: c.var || 0, carreira: d.car, nivel: n, area: c.area, chefe: c.chefe, colega: c.colega }; }
  else if (d.avulso) { const a = AVULSOS[d.avulso]; e = { cargo: a.nome, empresa: a.emp, salario: Math.round(a.sal * I * reg), tipo: a.tipo, vaga: d.avulso, var: a.var || 0, area: a.area, custo: a.custo || 0 }; if (d.avulso === 'creator') j.creator = true; }
  else if (d.publico) { const c = CONCURSOS.find(x => x.id === d.publico); e = { cargo: c.nome, empresa: c.org, salario: Math.round(c.sal * I), tipo: 'clt', publico: true, vaga: 'concurso-' + c.id, var: 0, area: 'adm', chefe: 'Chefe de seção', colega: 'Colega de repartição' }; j.concursado = true; }
  else if (d.patrao) { e = { cargo: d.cargo || 'Funcionário(a)', empresa: d.emp, salario: Math.round(d.sal), tipo: 'clt', patrao: d.patrao, vaga: 'empresa-jogador', var: 0, area: 'empresa', chefe: d.patraoNome, colega: 'Equipe da ' + d.emp }; }
  Object.assign(e, { desde: j.mes, meses: 0, idxReaj: I, desemp: 50, mesesNivel: 0, mesesFerias: 0 });
  j.emprego = e; j.seguroDesemp = 0;
  j.ctps.unshift({ empresa: e.empresa, cargo: e.cargo, salario: e.salario, entrada: `${idadeDe(j)} anos`, saida: null, tipo: e.publico ? 'Servidor(a)' : tipoCtps(e.tipo) });
  j.cv = [...(j.cv || []), { cargo: e.cargo, emp: e.empresa, idade: idadeDe(j) }].slice(-12);
  conceito(ctx, j, e.tipo === 'clt' ? 'clt' : 'pj'); log(ctx, `${j.nome} começou: ${e.cargo} (${e.empresa})`); ctx.sujo(j);
  return e;
}
function cartaVagas3(ctx, j, tit) {
  const I = idx(ctx), ops = [], reg = j.bonusRegiao || 1;
  const cars = Object.entries(CARREIRAS).sort(() => Math.random() - .5);
  for (const [id, c] of cars) {
    if (ops.length >= 3) break; if (j.emprego && j.emprego.carreira === id) continue;
    // nível de entrada: júnior; com diploma certo e portfólio, já entra pleno
    let n = 0; if (reqOk(j, c.req[1]) && (j.portfolio || 0) >= 3) n = 1;
    if (!reqOk(j, c.req[n])) continue;
    ops.push({ t: `${c.cargos[n]} · ${c.emp} · ${brl(c.sal[n] * I * reg)} (CLT)`, x3: { candidatar: { car: id, nivel: n } } });
  }
  const av = Object.entries(AVULSOS).filter(([id]) => !(j.emprego && j.emprego.vaga === id)); const [aid, a] = av[rnd(av.length)];
  ops.push({ t: `${a.nome} · ${a.emp} · cerca de ${brl(a.sal * I)} (sem carteira)`, x3: { avulso: aid }, r: a.txt });
  return { tipo: 'vaga', tit: tit || 'Vice Empregos: vagas para você', txt: `Seu currículo: ${(j.cv || []).length ? j.cv.slice(-2).map(c => c.cargo).join(', ') : 'primeiro emprego'}. Estudo ${j.attr.est}, reputação ${j.attr.rep}, rede ${j.attr.net}. Escolha uma vaga para a entrevista.`, c: 'clt',
    op: [...ops, { t: 'Agora não', r: 'As vagas ficam salvas no app Trabalho.' }] };
}
function cartaEntrevista3(ctx, j, car, nivel, indicado) {
  const c = CARREIRAS[car];
  return { tipo: 'entrevista', tit: `Entrevista: ${c.cargos[nivel]}`, txt: `${c.emp}. ${c.chefe.split(' (')[0]} lê seu currículo${indicado ? ' (com a indicação de um amigo em cima)' : ''} e pergunta: "${c.q.t}"`,
    op: c.q.op.map(([t, pts]) => ({ t, x3: { entrevista: { car, nivel, pts, indicado: indicado || null } } })) };
}
async function entrevista3(ctx, j, x, msgs) {
  const c = CARREIRAS[x.car], ec = ctx.estado.econ.cenario;
  const nota = j.attr.est * .3 + j.attr.rep * .3 + j.attr.net * .25 + x.pts * 12 + (j.portfolio || 0) * 2.5 + (x.indicado ? 14 : 0) + rnd(25) + (ec === 'boom' ? 10 : ec === 'crise' ? -12 : 0) + (j.negativado ? -5 : 0) - x.nivel * 6;
  if (nota >= 42) {
    const e = contratar3(ctx, j, { car: x.car, nivel: x.nivel }); msgs.push(`Aprovado(a)! ${e.cargo} na ${e.empresa}, ${brl(e.salario)}.`); attr(ctx, j, { fel: 6 });
    ctx.evento(j.id, { tipo: 'email', de: `${c.emp} <rh@vagas.vc>`, titulo: 'Resultado: aprovado(a)', texto: `Olá, ${pri(j.nome)}.\n\nVocê foi aprovado(a) para ${e.cargo}. Salário: ${brl(e.salario)}.\nSua liderança será ${c.chefe}.\n\nBem-vindo(a)!` });
    if (x.indicado) { const q = await ctx.jog(x.indicado).catch(() => null); if (q) { attr(ctx, q, { rep: 2 }); relAdd(ctx, j, q, 10); ctx.evento(q.id, { tipo: 'push', app: 'Trabalho', titulo: 'Sua indicação deu certo', texto: `${j.nome} foi contratado(a) na ${c.emp}.` }); interacao(ctx, 'indicacao', q, j, `indicou para ${c.emp} e deu certo`); } }
    grupo(ctx, `${pri(j.nome)} começou como ${e.cargo} na ${e.empresa} 👏`);
  } else { msgs.push('Não foi dessa vez. Estudo, reputação, rede e portfólio contam na entrevista.'); attr(ctx, j, { fel: -3, est: 1 }); }
}
function promover(ctx, j, msgs, forcar) {
  const e = j.emprego; if (!e || !e.carreira || e.nivel >= 3) return false; const c = CARREIRAS[e.carreira];
  if (!forcar) { if (e.desemp < 70 || e.mesesNivel < 18) return false; if (!reqOk(j, c.req[e.nivel + 1])) { msgs.push(`Seu desempenho é de promoção, mas ${c.cargos[e.nivel + 1]} exige ${c.req[e.nivel + 1] === 'superior' ? 'curso superior' : 'curso técnico'}.`); return false; } }
  e.nivel++; e.cargo = c.cargos[e.nivel]; e.salario = Math.round(Math.max(e.salario * 1.15, c.sal[e.nivel] * idx(ctx) * (j.bonusRegiao || 1))); e.mesesNivel = 0; e.desemp = 55;
  j.ctps.unshift({ empresa: e.empresa, cargo: e.cargo, salario: e.salario, entrada: `${idadeDe(j)} anos`, saida: null, tipo: 'CLT (promoção)' });
  attr(ctx, j, { fel: 8, rep: 4 }); msgs.push(`Promoção! Agora você é ${e.cargo}: ${brl(e.salario)}.`);
  ctx.evento(j.id, { tipo: 'email', de: `${e.chefe || 'RH'} <${e.carreira}@${e.empresa.toLowerCase().replace(/[^a-z]/g, '')}.vc>`, titulo: 'Parabéns pela promoção', texto: `${pri(j.nome)},\n\nVocê foi promovido(a) a ${e.cargo}. Novo salário: ${brl(e.salario)}.\n\nMerecido.\n${e.chefe || ''}` });
  ctx.evento(j.id, { tipo: 'promocao', cargo: e.cargo, nivel: NIVEIS[e.nivel] });
  grupo(ctx, `${pri(j.nome)} foi promovido(a) a ${e.cargo} 🎉`); log(ctx, `${j.nome} promovido(a): ${e.cargo}`); return true;
}
async function demitir3(ctx, j, msgs, motivo) {
  const e = j.emprego; if (!e) return; const pat = e.patrao;
  demitir(ctx, j, msgs); if (motivo) msgs.push(motivo);
  if (pat) { const o = await ctx.jog(pat).catch(() => null); if (o && o.empresa) { o.empresa.func = (o.empresa.func || []).filter(f => f.pid !== j.id); ctx.evento(o.id, { tipo: 'push', app: 'Empresa', titulo: 'Funcionário desligado', texto: `${j.nome} saiu da ${o.empresa.nome}.` }); ctx.sujo(o); } }
  grupo(ctx, `${pri(j.nome)} está procurando emprego. Alguém sabe de vaga? 🙏`, j);
}
function aposentadoria(ctx, j) {
  if ((j.inssMeses || 0) < 180) return 0;
  const media = j.mesesSal ? j.somaSal / j.mesesSal : SM * idx(ctx); const anos = j.inssMeses / 12;
  return Math.round(clamp(media * (.6 + .02 * Math.max(0, anos - 20)), SM * idx(ctx), 8157 * idx(ctx)));
}

// ---------- período (vários meses por jogada) ----------
async function periodo3(ctx, j, meses) {
  if (ctx.periodo5) { const r5 = await ctx.periodo5(ctx, j, meses); if (r5) return r5; }
  const res = [], msgs = [], din0 = j.dinheiro, pl0 = patrimonio(j), I = idx(ctx), econ = ctx.estado.econ;
  let decimo = 0;
  for (let k = 0; k < meses; k++) {
    I2.mes(ctx, j, res);
    if (ctx.mesExtra) ctx.mesExtra(ctx, j, res);
    // valores do jogo são "em reais de hoje": a inflação corrói o rendimento nominal dos investimentos
    { const inf = (econ.inflacao || 0) / 100, iv = j.inv; for (const t of ['cdb', 'poup']) if (iv[t] > 0) { const p = iv[t] * inf; iv[t] -= p; I2.livro(j, 'rendimentos', -p); } }
    const e = j.emprego;
    // INSS: carteira, PJ, MEI ou carnê voluntário
    let contrib = 0;
    if (e && (e.tipo === 'clt' || e.tipo === 'aprendiz' || e.tipo === 'pj')) contrib = e.salario;
    else if (j.mei) contrib = SM * I;
    else if (j.inssVol) { mov(j, -SM * I * .11, 'Carnê do INSS (autônomo)', 'impostos', res); contrib = SM * I; }
    if (contrib) { j.inssMeses = (j.inssMeses || 0) + 1; j.somaSal = (j.somaSal || 0) + contrib; j.mesesSal = (j.mesesSal || 0) + 1; }
    if (e) { e.mesesNivel = (e.mesesNivel || 0) + 1; e.mesesFerias = (e.mesesFerias || 0) + 1;
      // 13º em dezembro (CLT)
      if (j.mes % 12 === 11 && e.tipo === 'clt') { const v = e.salario * Math.min(12, e.meses) / 12; mov(j, v, '13º salário', 'salario', res); decimo += v; j.fgts = Math.round((j.fgts || 0) + v * .08); }
      if (e.custo) mov(j, -e.custo * I, 'Custos do carro (combustível, manutenção)', 'transporte', res);
      // desempenho escorrega se ninguém faz nada; estudo segura
      e.desemp = clamp((e.desemp ?? 50) + (j.attr.est - 40) / 80 + (j.attr.sau < 30 ? -.8 : 0) - .15, 0, 100);
      // demissão: crise pesa, desempenho protege, servidor público não é demitido
      if (!e.publico && (e.tipo === 'clt' || e.tipo === 'pj')) {
        const p = (econ.cenario === 'crise' ? .012 : econ.cenario === 'boom' ? .002 : .005) + (e.desemp < 30 ? .02 : 0) - (e.desemp > 75 ? .003 : 0);
        if (Math.random() < p) { await demitir3(ctx, j, msgs, e.desemp < 30 ? `${e.chefe || 'A chefia'} citou o desempenho baixo.` : 'Corte de custos: sua área foi reduzida.'); }
      }
      // reajuste anual pela inflação (CLT) e progressão do servidor
      if (j.emprego && e.meses > 0 && e.meses % 12 === 0 && e.tipo === 'clt') { const r = Math.max(0, (I / (e.idxReaj || 1) - 1) * (e.publico ? 1 : .8)) + (e.publico && e.meses % 36 === 0 ? .05 : 0); if (r > .001) { e.salario = Math.round(e.salario * (1 + r)); e.idxReaj = I; } }
    }
    // sua empresa: folha dos funcionários (jogadores) e parte dos sócios
    if (j.empresa) { const em = j.empresa;
      for (const f of em.func || []) mov(j, -f.sal * 1.35, `Folha + encargos: ${f.n}`, 'empresa', res);
      em.meses = (em.meses || 0) + 1; }
  }
  // sócios recebem parte do lucro (calculado no período)
  if (j.empresa && (j.empresa.socios || []).length && j.negocio) {
    for (const s of j.empresa.socios) { const v = Math.round(j.negocio.renda * s.pct * meses); const o = await ctx.jog(s.pid).catch(() => null); if (!o || v <= 0) continue;
      mov(j, -v, `Lucro do sócio ${pri(o.nome)}`, 'empresa', res); mov(o, v, `Lucro como sócio(a) da ${j.empresa.nome}`, 'extra'); ctx.sujo(o); ctx.evento(o.id, { tipo: 'push', app: 'Banco', titulo: 'Lucro de sociedade', texto: `${brl(v)} da ${j.empresa.nome}` }); }
  }
  // funcionários-jogadores fazem a empresa render mais
  if (j.empresa && j.negocio) j.negocio.renda = Math.round(j.empresa.base * idx(ctx) * (1 + .35 * (j.empresa.func || []).length) * (econ.cenario === 'crise' ? .8 : 1));
  if (decimo) msgs.push(`Caiu o 13º: ${brl(decimo)}.`);
  if (j.emprego && j.emprego.carreira) promover(ctx, j, msgs);
  // estudos
  const cu = j.educ.curso;
  if (cu) { attr(ctx, j, { est: Math.min(6, meses), fel: -1 }); cu.meses -= meses;
    if (cu.meses <= 0) { j.educ.formado.push(cu.tipo === 'tecnico' ? 'técnico' : 'superior'); j.educ.curso = null; attr(ctx, j, { est: 10, rep: 6, fel: 8 }); msgs.push(`Formatura! ${cu.nome}.`); j.portfolio = (j.portfolio || 0) + 2;
      ctx.evento(j.id, { tipo: 'push', app: cu.inst, titulo: 'Diploma disponível', texto: `Você concluiu ${cu.nome}.` }); log(ctx, `${j.nome} se formou: ${cu.nome}`);
      if (cu.via === 'fies' && j.educ.fiesSaldo > 0) { novaDivida(j, 'FIES', j.educ.fiesSaldo, 0, 72); msgs.push(`Começam as parcelas do FIES: ${brl(j.educ.fiesSaldo / 72)} por mês por 6 anos.`); conceito(ctx, j, 'fies'); j.educ.fiesSaldo = 0; }
      j.formaturaPendente = cu.nome; } }
  if (j.emprego && j.emprego.tipo === 'estagio' && !estudando(j)) { msgs.push('Seu estágio acabou: estágio exige estar estudando.'); sairEmprego(ctx, j); }
  // empréstimos entre amigos: juros correm para quem deve
  for (const em of ctx.estado.emprestimos || []) if (em.dev === j.id && em.saldo > 0 && em.juros) { em.saldo = Math.round(em.saldo * Math.pow(1 + em.juros, meses)); ctx.mudou(); }
  // despejo
  if (j.atrasado > (MORADIAS[j.moradia] || MORADIAS.pais).custo * I * 3 && ['kitnet', 'apto', 'republica'].includes(j.moradia)) { msgs.push('Despejo: com o aluguel atrasado, você voltou para a casa dos pais.'); j.moradia = 'pais'; attr(ctx, j, { fel: -8, rep: -3 }); log(ctx, `${j.nome} foi despejado(a)`); }
  // vida
  if (j.filhos > 0) attr(ctx, j, { fel: 2, sau: -1 });
  if (j.relacao !== 'solteiro') attr(ctx, j, { fel: 1 });
  const dv = dividaTotal(j), rm = Math.max(1, renda(j));
  if (dv > rm * 3) { attr(ctx, j, { fel: -3, sau: -2 }); msgs.push('As dívidas estão tirando seu sono.'); }
  if (investido(j) >= I2.custoMensal(ctx, j) * 3) attr(ctx, j, { fel: 2 });
  if (idadeDe(j) >= 50) attr(ctx, j, { sau: -1 });
  j.custoMes = I2.custoMensal(ctx, j);
  const pl = patrimonio(j);
  j.hist.push({ m: j.mes, id: idadeDe(j), din: Math.round(j.dinheiro), pl, div: dividaTotal(j), inv: investido(j), sc: j.score, fel: j.attr.fel, rede: rede(j) }); if (j.hist.length > 80) j.hist.shift();
  const porCat = {}; for (const [d, v, cat] of res) { if (!v) continue; const k = cat || 'transf'; porCat[k] = (porCat[k] || 0) + v; }
  return { meses, linhas: res.filter(r => !r[1]).map(r => r[0]).slice(0, 6), porCat, saldoAntes: Math.round(din0), saldoDepois: Math.round(j.dinheiro), plAntes: pl0, pl, msgs };
}

// ---------- eventos coletivos ----------
async function dispararColetivo(ctx, autor, tipo, extra = {}) {
  const C = COLETIVOS[tipo]; if (!C) throw erro('Evento coletivo inválido'); const I = idx(ctx), est = ctx.estado;
  const id = 'k' + I2.prox(ctx);
  const reg = { id, tipo, nome: C.nome, ic: C.icone, autor: autor.id, n: autor.nome, ts: Date.now(), pres: [], total: 0, txt: extra.txt || '' };
  est.coletivos = [reg, ...(est.coletivos || [])].slice(0, 60); ctx.mudou();
  const conv = (extra.txt ? extra.txt + ' ' : '') + C.convite.replace('{autor}', pri(autor.nome));
  let n = 0;
  for (const o of await ativosOk(ctx)) {
    if (o.id === autor.id || o.chegou) continue;
    const ja = (o.pres && o.pres.de && o.pres.de[autor.id]) || 0, deu = (autor.pres && autor.pres.de && autor.pres.de[o.id]) || 0;
    const memoria = deu > 0 ? ` ${pri(autor.nome)} já te deu ${brl(deu)} em presentes.` : (o.rel && o.rel[autor.id] <= -15 ? ` Vocês andam meio estremecidos.` : '');
    enfileirar(ctx, o, { tipo: 'coletivo', col: tipo, colId: id, de: autor.id, tit: `${C.icone} ${C.nome} de ${pri(autor.nome)}`, txt: conv + memoria,
      op: C.op.map(op => ({ t: `${op.t}${op.v ? ' · ' + brl(op.v * I) : ''}`, x3: { presente: { colId: id, para: autor.id, v: Math.round(op.v * I), rel: op.rel, rep: op.rep || 0, fel: op.fel || 0, tipo: op.id } }, r: op.v ? 'Presente entregue.' : op.id === 'nao' ? 'Você não foi.' : 'Feito.' })) });
    ctx.evento(o.id, { tipo: 'convite', col: tipo, de: autor.nome, pid: autor.id, ic: C.icone, nome: C.nome }); n++;
    void ja;
  }
  ctx.posts.push({ app: 'grupo', autor: { tipo: 'jogador', pid: autor.id }, texto: C.post });
  ctx.evento('mestre', { tipo: 'coletivo', id, col: tipo, pid: autor.id, n: autor.nome, convidados: n });
  ctx.evento(autor.id, { tipo: 'push', app: 'Turma', titulo: `${C.icone} ${C.nome}`, texto: `${n} pessoa(s) da turma foram convidadas.` });
  log(ctx, `${C.icone} ${C.nome} de ${autor.nome}: ${n} convidados`);
  return { id, convidados: n };
}
async function darPresente(ctx, j, p, msgs) {
  const autor = await ctx.jog(p.para).catch(() => null); if (!autor) return;
  const reg = (ctx.estado.coletivos || []).find(c => c.id === p.colId);
  if (p.v > 0) { mov(j, -p.v, `Presente: ${reg ? reg.nome : 'evento'} de ${pri(autor.nome)}`, 'presentes'); mov(autor, p.v, `Presente de ${pri(j.nome)}`, 'presentes');
    j.pres.dados += p.v; autor.pres = autor.pres || { dados: 0, recebidos: 0, de: {} }; autor.pres.recebidos += p.v; autor.pres.de[j.id] = (autor.pres.de[j.id] || 0) + p.v;
    if (j.dinheiro < 0) msgs.push('Você deu um presente que não cabia no bolso. O cheque especial vai cobrar.'); }
  attr(ctx, j, { rep: p.rep || 0, fel: p.fel || 0 }); relAdd(ctx, j, autor, p.rel || 0);
  if (p.rel > 0) attr(ctx, autor, { fel: 1 });
  if (reg) { reg.pres.push({ pid: j.id, n: j.nome, v: p.v, tipo: p.tipo }); reg.total += p.v; ctx.mudou(); }
  ctx.evento(autor.id, { tipo: 'presente', de: j.nome, pid: j.id, v: p.v, ptipo: p.tipo, col: reg && reg.tipo });
  interacao(ctx, 'presente', j, autor, `${p.tipo === 'nao' ? 'não foi' : 'presente'} (${reg ? reg.nome : ''})`, p.v);
  ctx.sujo(autor);
}

// ---------- casas da v3 ----------
function cartaPagamento(ctx, j) {
  const e = j.emprego, msgs = [];
  if (!e && !j.empresa) return cartaVagas3(ctx, j, 'Dia do pagamento… de quem tem emprego');
  if (j.empresa && !e) return { tipo: 'pagamento', tit: `Dia do pagamento · ${j.empresa.nome}`, txt: `Você é o patrão: paga a folha primeiro (${(j.empresa.func || []).length} funcionário(s) jogador(es)) e depois vê o que sobra. Lucro estimado: ${brl((j.negocio || {}).renda || 0)} por mês.`,
    op: [{ t: 'Tiro um pró-labore e reinvisto o resto', r: 'Empresa saudável, dono(a) com salário fixo.', d: Math.round(((j.negocio || {}).renda || 0) * .3), p: { pla: 1 }, c: 'mei' }, { t: 'Tiro tudo que der', r: 'Dinheiro no bolso. Caixa da empresa vazio.', d: Math.round(((j.negocio || {}).renda || 0) * .8), x3: { empresaCaixa: -1 } }] };
  const bonus = e.carreira && e.desemp >= 70 ? Math.round(e.salario * .6) : e.carreira && e.desemp >= 55 ? Math.round(e.salario * .25) : 0;
  const prom = promover(ctx, j, msgs);
  return { tipo: 'pagamento', tit: '💰 Dia do pagamento', txt: `Holerite de ${e.cargo}: ${brl(e.salario)}. Avaliação de desempenho: ${Math.round(e.desemp)}/100.${bonus ? ` PLR (participação nos lucros): ${brl(bonus)}.` : ' Sem PLR desta vez.'}${prom ? ' ' + msgs.join(' ') : msgs.length ? ' ' + msgs.join(' ') : ''}`,
    op: [{ t: bonus ? `Guardo a PLR no CDB` : 'Ok', r: bonus ? 'PLR investida.' : 'Mês que vem tem mais.', d: bonus, x: bonus ? { investir: bonus } : undefined, p: bonus ? { pou: 1 } : undefined }, ...(bonus ? [{ t: 'Gasto a PLR com a família', r: 'Pizza, cinema e roupa nova para todo mundo.', d: bonus, ef: { fel: 6 }, x3: { gastar: bonus } }] : [])] };
}
function cartaConcurso(ctx, j) {
  const ops = CONCURSOS.filter(c => reqOk(j, c.req)).map(c => ({ t: `${c.nome} · ${c.org} · ${brl(c.sal * idx(ctx))} (inscrição R$ 120)`, d: -120, x3: { concurso: c.id } }));
  return { tipo: 'concurso', tit: 'Edital aberto', txt: 'Concurso público: estabilidade, salário que sobe com o tempo e aposentadoria. A prova é difícil e a nota de corte é alta. Estudo conta muito.', c: 'clt',
    op: [...ops, { t: 'Não vou prestar', r: 'Fica para o próximo edital.' }] };
}
function cartaEmpresa(ctx, j) {
  const I = idx(ctx);
  if (j.empresa) return { tipo: 'empresa', tit: `${j.empresa.nome}: hora de crescer?`, txt: `Sua empresa tem ${(j.empresa.func || []).length} funcionário(s) da turma e lucra cerca de ${brl((j.negocio || {}).renda || 0)} por mês. Dá para contratar gente da turma pelo app Empresa.`,
    op: [{ t: 'Invisto R$ 8 mil em reforma e marketing', d: -8000 * I, x3: { empresaBase: .25 }, r: 'Fachada nova, movimento maior.', p: { emp: 1, ris: 1 } }, { t: 'Seguro o caixa', r: 'Prudência.', p: { cau: 1 } }] };
  return { tipo: 'empresa', tit: 'Abrir a própria empresa', txt: `Chegou a hora. ${j.mei ? 'Você já é MEI, ' : ''}dá para abrir um negócio de verdade, com CNPJ, funcionários e risco. Investimento à vista ou com empréstimo do banco.`, c: 'mei',
    op: [...RAMOS.slice().sort(() => Math.random() - .5).slice(0, 3).map(r => ({ t: `${r.nome} · investimento ${brl(r.inv * I)} · lucro esperado ${brl(r.base * I)}/mês`, x3: { abrirEmpresa: r.id }, r: r.txt })), { t: 'Desisto, sigo como estou', r: 'Nem todo mundo precisa ser patrão.' }] };
}
function cartaBlitz(ctx, j) {
  const pend = j.malha > 0 || j.negativado || (j.dividas || []).some(d => /Lauro/.test(d.nome));
  if (!pend) return { tipo: 'prisao', tit: '🚓 Blitz na avenida', txt: 'Documento em dia, nada no seu nome. O policial devolve a carteira: "pode seguir".', op: [{ t: 'Seguir', r: 'Liberado(a).', ef: { fel: 1 } }] };
  return { tipo: 'prisao', tit: '🚓 Blitz na avenida', txt: `O sistema acusou pendência no seu CPF${j.malha ? ' (imposto não declarado)' : j.negativado ? ' (nome negativado e documento do carro atrasado)' : ' (cobrança de agiota com processo)'}. O carro foi para o pátio.`,
    op: [{ t: 'Pago a multa e a liberação (R$ 900)', d: -900, r: 'Liberou, mas perdeu o dia inteiro.', ef: { fel: -3 } }, { t: 'Não tenho como pagar agora', r: 'Você fica uma jogada parado(a) resolvendo a burocracia.', x3: { preso: 1 }, ef: { fel: -5 } }] };
}
function cartaHospital(ctx, j) {
  const plano = !!(j.assin || []).find(a => a.id === 'saude'); const v = Math.round((2500 + rnd(5000)) * idx(ctx));
  return { tipo: 'hospital', tit: '🏥 Pronto-socorro', txt: `${['Apendicite', 'Braço quebrado no futebol', 'Pedra no rim', 'Pneumonia'][rnd(4)]}. Internação de 3 dias.${plano ? ' Você tem plano de saúde.' : ` Particular sai uns ${brl(v)}. O SUS atende, com mais espera.`}`,
    op: plano ? [{ t: 'Uso o plano', r: 'O plano cobriu. Para isso que se paga todo mês.', ef: { sau: 6 } }]
      : [{ t: 'SUS', r: 'Espera longa, atendimento bom. Saiu curado(a) e sem conta.', ef: { sau: 3, fel: -3 }, c: 'reserva' }, { t: `Particular (${brl(v)})`, d: -v, r: 'Quarto individual e conta salgada.', ef: { sau: 7 } },
         { t: 'Particular e peço vaquinha para a turma', d: -v, r: 'A vaquinha foi aberta no grupo da turma.', ef: { sau: 7 }, x3: { vaquinha: v } }] };
}
function cartaCasamento(ctx, j) {
  const I = idx(ctx);
  if (j.relacao === 'casado') return { tipo: 'casamento', tit: '💍 Bodas', txt: 'Aniversário de casamento. Jantar fora ou viagem de fim de semana?', op: [{ t: 'Viagem de fim de semana (R$ 1.400)', d: -1400 * I, ef: { fel: 8 } }, { t: 'Jantar em casa, feito por mim', ef: { fel: 5 }, p: { pou: 1 } }] };
  const par = j.identidade.crush || 'Sua pessoa';
  return { tipo: 'casamento', tit: '💍 Casamento', txt: `${j.relacao === 'namorando' ? `Você e ${par} decidiram: vai ter casamento.` : `Você reencontrou ${par} e as coisas andaram rápido. Muito rápido.`} Agora é decidir o tamanho da festa. A turma inteira vai ser convidada e vai levar presente.`, c: 'orcamento',
    op: [{ t: `Civil + almoço para a família (${brl(3000 * I)})`, d: -3000 * I, x: { relacao: 'casado' }, x3: { coletivo: 'casamento' }, ef: { fel: 10 }, p: { pla: 1 } },
         { t: `Festão com 200 convidados (${brl(32000 * I)} em 24x no banco)`, x: { relacao: 'casado', emprestimo: Math.round(32000 * I) }, d: -Math.round(32000 * I), x3: { coletivo: 'casamento' }, ef: { fel: 14 }, p: { imp: 2 } },
         { t: 'Juntar as escovas de dente, sem festa', x: { relacao: 'casado' }, ef: { fel: 7 }, p: { pou: 2 } },
         { t: 'Ainda não é a hora', r: 'Fica para depois.', x: { relacao: j.relacao === 'solteiro' ? 'namorando' : j.relacao } }] };
}
function cartaFilho(ctx, j) {
  const I = idx(ctx);
  if (j.relacao === 'solteiro') return { tipo: 'filho', tit: '👶 Virou tio(a)!', txt: `${j.identidade.irmao} teve um bebê. Chá de bebê no domingo.`, op: [{ t: `Dou um carrinho (${brl(600 * I)})`, d: -600 * I, ef: { fel: 5, net: 2 } }, { t: 'Levo um pacote de fraldas', d: -90 * I, ef: { fel: 3 } }] };
  return { tipo: 'filho', tit: '👶 Teste positivo', txt: `Duas listras. ${j.filhos ? `Mais um(a) a caminho. ${(j.filhosNomes || [])[0]} vai ganhar um irmão(ã).` : 'Vocês vão ter um bebê.'} Um filho custa em média ${brl(950 * I)} por mês nos primeiros anos.`, c: 'filhos',
    op: [{ t: 'Chá de bebê com a turma toda', x: { filho: 1 }, x3: { coletivo: 'filho', nomeBebe: 1 }, ef: { fel: 12 } }, { t: 'Comemorar só em família', x: { filho: 1 }, x3: { nomeBebe: 1 }, ef: { fel: 10 }, p: { pou: 1 } },
         ...(j.filhos ? [] : [{ t: 'Alarme falso. E foi um alívio', r: 'Planejamento familiar também é decisão financeira.', ef: { fel: 1 }, p: { pla: 1 } }])] };
}
function cartaAniversario(ctx, j) {
  const I = idx(ctx);
  return { tipo: 'aniversario', tit: `🎂 ${idadeDe(j)} anos`, txt: 'Seu aniversário. Festa grande, churrasco ou só um bolo?',
    op: [{ t: `Festa no salão, turma toda (${brl(1500 * I)})`, d: -1500 * I, x3: { coletivo: 'aniversario' }, ef: { fel: 8, net: 4 }, p: { soc: 2 } }, { t: `Churrasco em casa (${brl(400 * I)})`, d: -400 * I, x3: { coletivo: 'aniversario' }, ef: { fel: 6, net: 2 }, p: { soc: 1 } }, { t: 'Só bolo com a família', d: -60 * I, ef: { fel: 3 }, p: { pou: 1 } }] };
}
function cartaFormatura(ctx, j) {
  if (j.formaturaPendente && !j.colouGrau) return { tipo: 'formatura', tit: '🎓 Colação de grau', txt: `${j.formaturaPendente}: diploma na mão. A comissão de formatura cobra R$ 2.800 pelo baile.`, c: 'orcamento',
    op: [{ t: 'Baile + convite para a turma', d: -2800 * idx(ctx), x3: { coletivo: 'formatura', colou: 1 }, ef: { fel: 9 } }, { t: 'Só a colação (grátis) e convido a turma', x3: { coletivo: 'formatura', colou: 1 }, ef: { fel: 6 }, p: { pou: 1 } }] };
  if (estudando(j)) return { tipo: 'formatura', tit: 'Formatura dos veteranos', txt: 'Você foi ajudar na formatura do pessoal do último ano. Daqui a pouco é você.', op: [{ t: 'Bora', r: 'Motivação renovada.', ef: { est: 2, fel: 2, net: 2 } }] };
  return { tipo: 'formatura', tit: 'Fotos de formatura no Flashgram', txt: 'Metade da sua timeline está de beca hoje.', op: [{ t: 'Curto todas', r: 'Bateu uma vontade de voltar a estudar.', ef: { fel: -1 } }, { t: 'Procuro um curso técnico', x: {}, r: 'Abra o app Estudos para ver os cursos.', ef: { est: 1 } }] };
}
function cartaViagem(ctx, j) {
  const I = idx(ctx);
  return { tipo: 'viagem', tit: '✈️ Férias', txt: 'Você tem uns dias livres. Para onde?', c: 'orcamento',
    op: [{ t: `Mochilão pelo Chile e Peru (${brl(7500 * I)})`, d: -7500 * I, ef: { fel: 14, net: 4 } }, { t: `Praia em Ubatuba (${brl(1800 * I)})`, d: -1800 * I, ef: { fel: 9, sau: 3 } }, { t: 'Fico e invisto o dinheiro da viagem', x: { investir: Math.round(2000 * I) }, ef: { fel: -2 }, p: { pou: 2 } }] };
}
function cartaBifurcacao(j, casa) {
  const b = TB(j).BIFURCACOES[casa.fork];
  return { tipo: 'escolha', tit: `🔀 ${b.tit}`, txt: b.txt, fork: casa.fork, op: b.op.map((t, i) => ({ t, x3: { rota: { f: casa.fork, v: i } }, r: `Caminho escolhido: ${t}.` })) };
}
async function cair3(ctx, j, casa) {
  const out = {}; let c = null; const b = casa.bairro;
  if (ctx.cairExtra) { const cx = await ctx.cairExtra(ctx, j, casa); if (cx !== undefined) { if (cx) enfileirar(ctx, j, cx); return out; } }
  switch (casa.tipo) {
    case 'escolha': c = cartaBifurcacao(j, casa); break;
    case 'pagamento': c = cartaPagamento(ctx, j); break;
    case 'carreira': c = j.emprego ? (await sortearEvento(ctx, j, ['trabalho'])) || cartaPagamento(ctx, j) : cartaVagas3(ctx, j); break;
    case 'vaga': c = cartaVagas3(ctx, j); break;
    case 'concurso': c = cartaConcurso(ctx, j); break;
    case 'empresa': c = cartaEmpresa(ctx, j); break;
    case 'oportunidade': c = await sortearEvento(ctx, j, ['oportunidade', 'trabalho']); break;
    case 'sorte': c = await sortearEvento(ctx, j, ['sorte']); break;
    case 'reves': c = await sortearEvento(ctx, j, ['reves', 'saude', 'clima']); break;
    case 'crise': c = await sortearEvento(ctx, j, ['crise']); break;
    case 'hospital': c = cartaHospital(ctx, j); break;
    case 'prisao': c = cartaBlitz(ctx, j); break;
    case 'casamento': c = cartaCasamento(ctx, j); break;
    case 'filho': c = cartaFilho(ctx, j); break;
    case 'aniversario': c = cartaAniversario(ctx, j); break;
    case 'formatura': c = cartaFormatura(ctx, j); break;
    case 'viagem': c = cartaViagem(ctx, j); break;
    case 'festa': c = await sortearEvento(ctx, j, ['vida']); break;
    case 'vida': case 'familia': if (Math.random() < .5) c = await sortearEvento(ctx, j, casa.tipo === 'vida' ? ['vida', 'cidade'] : ['familia']); break;
    case 'final': return await chegar(ctx, j);
    case 'inicio': break;
  }
  if (c) enfileirar(ctx, j, c);
  else if (['vida', 'familia', 'imprevisto', 'banco', 'golpe', 'social', 'loja', 'educacao', 'enem', 'faculdade', 'moradia', 'imposto', 'pergunta'].includes(casa.tipo)) return await I2.cair(ctx, j, { ...casa, bairro: b });
  return out;
}
async function chegar(ctx, j) {
  if (j.chegou) return {};
  const est = ctx.estado; j.chegou = true; j.ordemChegada = ++est.chegadas;
  const apos = aposentadoria(ctx, j); j.aposentadoria = apos;
  if (j.emprego) { sairEmprego(ctx, j); }
  const todos = await ativosOk(ctx); const melhorId = Object.entries(j.rel || {}).sort((a, b) => b[1] - a[1])[0];
  const mo = melhorId && melhorId[1] > 0 ? todos.find(o => o.id === melhorId[0]) : null;
  const topo = (j.ctps || []).filter(c => c.cargo).sort((a, b) => (b.salario || 0) - (a.salario || 0))[0];
  j.epilogo = epilogo(j, { patrimonio: patrimonio(j), aposentadoria: apos, melhorAmigo: mo ? { n: mo.nome, rel: melhorId[1] } : null, carreira: topo ? `${topo.cargo} (${topo.empresa})` : null, presentesDados: j.pres.dados, presentesRecebidos: j.pres.recebidos });
  log(ctx, `${j.nome} chegou aos 65 anos (${j.ordemChegada}º)`);
  ctx.evento(j.id, { tipo: 'epilogo' }); ctx.evento(j.id, { tipo: 'fimJogo' });
  ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Aos 65', resposta: `${j.epilogo.tit}. Patrimônio ${brl(patrimonio(j))}${apos ? `, aposentadoria ${brl(apos)}/mês` : ', sem aposentadoria'}` });
  await dispararColetivo(ctx, j, 'aposentadoria');
  return { msg: 'Você chegou aos 65 anos.' };
}

// ---------- efeitos especiais da v3 nas decisões ----------
async function aplicarX3(ctx, j, x, o, msgs, carta) {
  const I = idx(ctx);
  if (x.memo) { const [k, v] = String(x.memo).split('='); j.memo = j.memo || {}; j.memo[k] = v == null ? 1 : v; }
  if (x.portfolio) j.portfolio = (j.portfolio || 0) + x.portfolio;
  if (x.desempenho && j.emprego) j.emprego.desemp = clamp((j.emprego.desemp ?? 50) + x.desempenho, 0, 100);
  if (x.rota) { j.rota = j.rota || {}; if (j.rota[x.rota.f] == null) { j.rota[x.rota.f] = x.rota.v; const nome = TB(j).BIFURCACOES[x.rota.f].op[x.rota.v];
      log(ctx, `${j.nome} escolheu: ${nome}`); ctx.evento('mestre', { tipo: 'bifurcacao', pid: j.id, f: x.rota.f, v: x.rota.v, nome });
      if (x.rota.f === 'f1' && x.rota.v === 0 && !estudando(j)) enfileirar(ctx, j, I2.cartaFaculdade(ctx, j));
      if (x.rota.f === 'f1' && x.rota.v === 1 && !j.emprego) enfileirar(ctx, j, cartaVagas3(ctx, j));
      if (x.rota.f === 'f2') { const cid = x.rota.v === 0; j.bonusRegiao = cid ? 1.15 : .92; j.fatorAluguel = (j.fatorAluguel || 1) * (cid ? 1.35 : .75); if (j.emprego) j.emprego.salario = Math.round(j.emprego.salario * j.bonusRegiao); attr(ctx, j, cid ? { net: 4, sau: -2 } : { fel: 3, sau: 3 });
        msgs.push(cid ? 'Cidade grande: salários 15% maiores, aluguel 35% mais caro.' : 'Interior: salários 8% menores, aluguel 25% mais barato, vida mais calma.'); }
      if (x.rota.f === 'f3' && x.rota.v === 0 && j.relacao === 'solteiro') { j.relacao = 'namorando'; msgs.push(`Você começou a namorar ${j.identidade.crush || 'alguém especial'}.`); }
    } }
  if (x.candidatar) { if (!reqOk(j, CARREIRAS[x.candidatar.car].req[x.candidatar.nivel])) msgs.push('Você não tem a formação que essa vaga pede.'); else enfileirar(ctx, j, cartaEntrevista3(ctx, j, x.candidatar.car, x.candidatar.nivel, x.candidatar.indicado)); }
  if (x.entrevista) await entrevista3(ctx, j, x.entrevista, msgs);
  if (x.avulso) { const e = contratar3(ctx, j, { avulso: x.avulso }); msgs.push(`Começou: ${e.cargo}. Renda variável, cerca de ${brl(e.salario)} por mês.`); }
  if (x.concurso) { const c = CONCURSOS.find(k => k.id === x.concurso); const nota = Math.round(j.attr.est * .75 + (j.portfolio || 0) + rnd(30)); msgs.push(`Sua nota: ${nota}. Corte: ${c.corte}.`);
    if (nota >= c.corte) { contratar3(ctx, j, { publico: c.id }); msgs.push(`Aprovado(a) no concurso! ${c.nome} na ${c.org}.`); grupo(ctx, `${pri(j.nome)} passou no concurso da ${c.org}! 🏛️`); attr(ctx, j, { fel: 10, rep: 5 }); }
    else { attr(ctx, j, { fel: -3, est: 2 }); msgs.push('Não passou desta vez. Estudo conta muito em concurso.'); } }
  if (x.abrirEmpresa) { const r = RAMOS.find(k => k.id === x.abrirEmpresa); const inv = Math.round(r.inv * I);
    if (j.dinheiro >= inv) mov(j, -inv, `Investimento: ${r.nome}`, 'negocio'); else { const falta = Math.round(inv - Math.max(0, j.dinheiro)); if (j.negativado) { msgs.push('Banco negou o empréstimo: nome negativado. Empresa não aberta.'); return; } if (j.dinheiro > 0) mov(j, -j.dinheiro, `Investimento: ${r.nome}`, 'negocio'); novaDivida(j, `Capital da ${r.nome}`, falta, .025, 36); msgs.push(`Faltou ${brl(falta)}: virou empréstimo de 36 meses a 2,5% ao mês.`); }
    const nome = `${r.nome} ${pri(j.nome)}`; j.empresa = { nome, ramo: r.id, base: r.base, risco: r.risco, func: [], socios: [], desde: j.mes, meses: 0 }; j.empresaFoi = nome;
    j.negocio = { nome, renda: Math.round(r.base * I) }; if (!j.mei) j.mei = true; conceito(ctx, j, 'mei'); attr(ctx, j, { rep: 4, fel: 4 });
    if (j.emprego && !j.emprego.publico) { sairEmprego(ctx, j); msgs.push('Você saiu do emprego para cuidar da empresa.'); }
    log(ctx, `${j.nome} abriu: ${nome}`); await dispararColetivo(ctx, j, 'inauguracao'); }
  if (x.empresaBase && j.empresa) { j.empresa.base = Math.round(j.empresa.base * (1 + x.empresaBase)); }
  if (x.empresaCaixa && j.empresa) { if (x.empresaCaixa < 0 && Math.random() < .3) { j.empresa.base = Math.round(j.empresa.base * .85); msgs.push('Sem caixa, a empresa perdeu fôlego: lucro caiu.'); } }
  if (x.pdv && j.emprego) { const s = j.emprego.salario; const ms = []; await demitir3(ctx, j, ms); mov(j, s * x.pdv, 'Incentivo do PDV', 'seguro'); msgs.push(...ms, `PDV: ${brl(s * x.pdv)} de incentivo.`); }
  if (x.divorcio) { const v = Math.round(Math.max(0, investido(j)) / 2); if (v > 0) { j.inv.cdb = Math.max(0, j.inv.cdb - v); msgs.push(`Partilha de bens: ${brl(v)} dos investimentos foram para o ex.`); } }
  if (x.preso) j.preso = 1;
  if (x.inssVoluntario) { j.inssVol = true; conceito(ctx, j, 'inss'); }
  if (x.gastar) { /* dinheiro entrou pelo d e sai em consumo */ mov(j, -x.gastar, 'Pizza, cinema e roupa nova', 'compras'); }
  if (x.nomeBebe) { const n = NOMES_BEBE[rnd(NOMES_BEBE.length)]; j.filhosNomes = [...(j.filhosNomes || []), n]; msgs.push(`O nome vai ser ${n}.`); ctx.evento(j.id, { tipo: 'bebe', nome: n }); }
  if (x.colou) j.colouGrau = 1;
  if (x.coletivo) await dispararColetivo(ctx, j, x.coletivo);
  if (x.vaquinha) await dispararColetivo(ctx, j, 'vaquinha', { txt: `Conta de ${brl(x.vaquinha)}.` });
  if (x.presente) await darPresente(ctx, j, x.presente, msgs);
  if (x.pagarPara) { const o = await ctx.jog(x.pagarPara.pid).catch(() => null); if (o) { mov(j, -x.pagarPara.v, `Café com ${pri(o.nome)}`, 'social'); relAdd(ctx, j, o, x.pagarPara.rel || 4); ctx.evento(o.id, { tipo: 'push', app: 'Turma', titulo: j.nome, texto: x.pagarPara.msg || 'pagou um café para você ☕' }); interacao(ctx, 'encontro', j, o, 'pagou um café', x.pagarPara.v); } }
  if (x.oi) { const o = await ctx.jog(x.oi).catch(() => null); if (o) relAdd(ctx, j, o, 1); }
  // respostas a convites de outros jogadores
  if (x.emprestimoResp) await respEmprestimo(ctx, j, x.emprestimoResp, msgs);
  if (x.cobranca) await respCobranca(ctx, j, x.cobranca, msgs);
  if (x.socioResp) { const dono = await ctx.jog(x.socioResp.de).catch(() => null); if (dono && dono.empresa) { const v = x.socioResp.v;
      mov(j, -v, `Entrada como sócio(a): ${dono.empresa.nome}`, 'negocio'); mov(dono, v, `Aporte do sócio ${pri(j.nome)}`, 'empresa'); dono.empresa.socios = [...(dono.empresa.socios || []).filter(s => s.pid !== j.id), { pid: j.id, n: j.nome, pct: x.socioResp.pct || .2, v }];
      dono.empresa.base = Math.round(dono.empresa.base * 1.2); j.socioDe = { pid: dono.id, emp: dono.empresa.nome }; relAdd(ctx, j, dono, 10); ctx.evento(dono.id, { tipo: 'push', app: 'Empresa', titulo: 'Novo sócio', texto: `${j.nome} entrou com ${brl(v)}.` }); interacao(ctx, 'socio', j, dono, `virou sócio(a) da ${dono.empresa.nome}`, v); ctx.sujo(dono); } }
  if (x.vagaJogador) { const dono = await ctx.jog(x.vagaJogador.de).catch(() => null); if (dono && dono.empresa) { const e = contratar3(ctx, j, { patrao: dono.id, patraoNome: dono.nome, emp: dono.empresa.nome, sal: x.vagaJogador.sal, cargo: x.vagaJogador.cargo });
      dono.empresa.func = [...(dono.empresa.func || []).filter(f => f.pid !== j.id), { pid: j.id, n: j.nome, sal: e.salario }]; relAdd(ctx, j, dono, 6); ctx.evento(dono.id, { tipo: 'push', app: 'Empresa', titulo: 'Contratação aceita', texto: `${j.nome} agora trabalha na ${dono.empresa.nome}.` }); interacao(ctx, 'contrato', dono, j, `contratou na ${dono.empresa.nome}`, e.salario); msgs.push(`Você agora trabalha na ${dono.empresa.nome}, de ${pri(dono.nome)}.`); ctx.sujo(dono); } }
  if (x.desafioResp) { const a = await ctx.jog(x.desafioResp.de).catch(() => null); if (a) { const v = x.desafioResp.v; mov(j, -v, `Desafio da reserva com ${pri(a.nome)}`, 'social'); mov(a, -v, `Desafio da reserva com ${pri(j.nome)}`, 'social');
      ctx.estado.desafios = [...(ctx.estado.desafios || []), { id: 'd' + Date.now().toString(36), a: a.id, an: a.nome, b: j.id, bn: j.nome, v, ia: investido(a), ib: investido(j), ja: a.jogadas || 0, jb: j.jogadas || 0, fim: 0 }]; ctx.mudou();
      ctx.evento(a.id, { tipo: 'push', app: 'Turma', titulo: 'Desafio aceito', texto: `${j.nome} topou. Quem guardar mais em 3 jogadas leva ${brl(2 * v)}.` }); interacao(ctx, 'desafio', a, j, 'desafio da reserva', v); ctx.sujo(a); } }
  if (x.casaResp) { const a = await ctx.jog(x.casaResp.de).catch(() => null); if (a) { for (const p of [a, j]) { if (p.moradia !== 'apto') I2.mudar(ctx, p, 'apto'); p.fatorAluguel = (p.fatorAluguel || 1) * .5; p.divideCom = (p === a ? j : a).id; ctx.sujo(p); }
      relAdd(ctx, a, j, 8); msgs.push(`Agora você divide apartamento com ${pri(a.nome)}: aluguel pela metade.`); ctx.evento(a.id, { tipo: 'push', app: 'Turma', titulo: 'Casa dividida', texto: `${j.nome} aceitou dividir o apartamento.` }); interacao(ctx, 'casa', a, j, 'dividem apartamento'); } }
  if (x.indicacaoResp) enfileirar(ctx, j, cartaEntrevista3(ctx, j, x.indicacaoResp.car, 0, x.indicacaoResp.de));
  if (x.recusou) { const a = await ctx.jog(x.recusou).catch(() => null); if (a) { relAdd(ctx, j, a, -2); ctx.evento(a.id, { tipo: 'push', app: 'Turma', titulo: j.nome, texto: x.msgRecusa || 'recusou seu convite' }); } }
  void carta; void o;
}
async function respEmprestimo(ctx, j, x, msgs) {
  const dev = await ctx.jog(x.de).catch(() => null); if (!dev) return;
  if (j.dinheiro < x.v) { msgs.push('Você não tinha esse dinheiro na conta. O pedido foi recusado.'); ctx.evento(dev.id, { tipo: 'push', app: 'Turma', titulo: j.nome, texto: 'queria ajudar, mas não tinha o dinheiro' }); return; }
  mov(j, -x.v, `Empréstimo para ${pri(dev.nome)}`, 'amigos'); mov(dev, x.v, `Empréstimo de ${pri(j.nome)}`, 'amigos');
  const em = { id: 'e' + Date.now().toString(36) + rnd(99), cred: j.id, cn: j.nome, dev: dev.id, dn: dev.nome, v: x.v, saldo: x.v, juros: x.juros || 0, vence: (dev.mes || 0) + (x.meses || 6), st: 'aberto', ts: Date.now() };
  ctx.estado.emprestimos = [em, ...(ctx.estado.emprestimos || [])].slice(0, 200); ctx.mudou();
  relAdd(ctx, j, dev, 6); attr(ctx, j, { rep: 1 }); conceito(ctx, j, 'juros');
  ctx.evento(dev.id, { tipo: 'push', app: 'Banco', titulo: 'Pix recebido', texto: `${j.nome} te emprestou ${brl(x.v)}${x.juros ? ` a ${(x.juros * 100).toFixed(0)}% ao mês` : ' sem juros'}. Prazo: ${x.meses || 6} meses.` });
  interacao(ctx, 'emprestimo', j, dev, `emprestou${x.juros ? ' com juros' : ''}`, x.v); ctx.sujo(dev);
}
async function respCobranca(ctx, j, x, msgs) {
  const em = (ctx.estado.emprestimos || []).find(e => e.id === x.id); if (!em || em.saldo <= 0) return; const dev = await ctx.jog(em.dev).catch(() => null); if (!dev) return;
  if (x.modo === 'perdoar') { em.st = 'perdoado'; relAdd(ctx, j, dev, 15); attr(ctx, j, { rep: 2, fel: 2 }); livro(j, 'amigos', 0); msgs.push(`Você perdoou ${brl(em.saldo)}. ${pri(dev.nome)} nunca vai esquecer.`); ctx.evento(dev.id, { tipo: 'zap', de: 'turma', nome: j.nome, txt: 'esquece aquela dívida. amigo é pra essas coisas.' }); em.saldo = 0; }
  else if (x.modo === 'juizado') { em.st = 'juizado'; const pago = Math.min(Math.max(0, dev.dinheiro), em.saldo); if (pago > 0) { mov(dev, -pago, `Juizado: pagamento a ${pri(j.nome)}`, 'amigos'); mov(j, pago, `Juizado: recebido de ${pri(dev.nome)}`, 'amigos'); }
    const resto = Math.round(em.saldo - pago); if (resto > 0) { novaDivida(dev, `Acordo judicial com ${pri(j.nome)}`, resto, .01, 12); j.rendas.push({ nome: `Acordo judicial (${pri(dev.nome)})`, v: Math.round(resto * 1.06 / 12), meses: 12 }); }
    mov(dev, -150 * idx(ctx), 'Custas do processo', 'juros'); relAdd(ctx, j, dev, -30); attr(ctx, dev, { rep: -4, fel: -4 }); em.saldo = 0; msgs.push(`O juiz mandou ${pri(dev.nome)} pagar: ${brl(pago)} agora${resto > 0 ? ` e ${brl(resto)} em 12 parcelas` : ''}.`);
    ctx.evento(dev.id, { tipo: 'email', de: 'Juizado Especial Cível de Vice <naoresponda@tjvice.jus.vc>', titulo: 'Sentença: cobrança de dívida', texto: `Processo movido por ${j.nome}.\n\nFica determinado o pagamento de ${brl(pago + resto)}${resto > 0 ? `, sendo ${brl(resto)} em acordo de 12 parcelas` : ''}, além das custas.\n\nVara do Juizado Especial` }); }
  else { em.st = 'cobrado'; relAdd(ctx, j, dev, -5); ctx.evento(dev.id, { tipo: 'zap', de: 'turma', nome: j.nome, txt: `e aquele dinheiro? já venceu. faltam ${brl(em.saldo)}` }); msgs.push('Mensagem de cobrança enviada.'); em.vence = (dev.mes || 0) + 3; em.avisado = 0; }
  interacao(ctx, 'cobranca', j, dev, x.modo, em.saldo); ctx.mudou(); ctx.sujo(dev);
}
const livro = (j, c, v) => I2.livro(j, c, v);

// ---------- diretor de eventos ----------
async function eventoCidade(ctx, id) {
  const est = ctx.estado; const usados = (est.cidade || []).slice(0, 8).map(c => c.id);
  let ev = id ? CIDADE.find(c => c.id === id) : null; if (id && !ev) throw erro('Evento da cidade inválido');
  if (!ev) { const l = CIDADE.filter(c => !usados.includes(c.id)); ev = l[rnd(l.length)] || CIDADE[rnd(CIDADE.length)]; }
  const ef = ev.efeito, I = idx(ctx);
  est.cidade = [{ id: ev.id, tit: ev.tit, txt: ev.txt, ts: Date.now() }, ...(est.cidade || [])].slice(0, 30); ctx.mudou();
  if (ef.econ) { const ec = est.econ; if (ef.econ.cenario && CENARIOS[ef.econ.cenario]) ec.cenario = ef.econ.cenario; if (ef.econ.selic) ec.selic = Math.max(2, +(ec.selic + ef.econ.selic).toFixed(2)); if (ef.econ.inflacao) ec.inflacao = +(ec.inflacao + ef.econ.inflacao).toFixed(2); if (ef.econ.desconto != null) ec.desconto = ef.econ.desconto; ec.hist.push({ ts: Date.now(), tit: ev.tit, inflacao: ec.inflacao, selic: ec.selic, cenario: ec.cenario }); }
  const js = (await ativosOk(ctx)).filter(o => !o.chegou);
  for (const o of js) {
    if (ef.todos) { if (ef.todos.d) mov(o, ef.todos.d * I, ev.tit, 'imprevistos'); attr(ctx, o, ef.todos.ef); }
    if (ef.moradores && o.moradia !== 'pais' && Math.random() < .5) { mov(o, ef.moradores.d * I, ev.tit, 'imprevistos'); attr(ctx, o, ef.moradores.ef); ctx.evento(o.id, { tipo: 'push', app: 'Defesa Civil', titulo: ev.tit, texto: 'Sua casa foi atingida.' }); }
    if (ef.semEmprego === 'vagas' && !o.emprego && !o.empresa && !o.pendente) enfileirar(ctx, o, cartaVagas3(ctx, o, ev.tit));
    if (ef.layoff && o.emprego && !o.emprego.publico && o.emprego.tipo === 'clt' && Math.random() < ef.layoff) { const ms = []; await demitir3(ctx, o, ms, ev.tit); }
    if (ef.carta && Math.random() < (ef.chance || 1)) { const e = EVENTOS.find(k => k.id === ef.carta); if (e) enfileirar(ctx, o, cartaDe(o, e)); }
    ctx.sujo(o);
  }
  if (ef.coletivoSorteado && js.length) { const a = js[rnd(js.length)]; mov(a, -1500 * I, `Perdas: ${ev.tit}`, 'imprevistos'); attr(ctx, a, { fel: -6 }); await dispararColetivo(ctx, a, ef.coletivoSorteado, { txt: `${pri(a.nome)} perdeu móveis e documentos na enchente.` }); }
  ctx.evento('todos', { tipo: 'cidade', id: ev.id, tit: ev.tit, txt: ev.txt, cat: ev.cat });
  postSistema(ctx, 'piado', 'vicenoticias', `${ev.tit.toUpperCase()}: ${ev.txt}`);
  est.noticias = [{ ts: Date.now(), tit: ev.tit, txt: ev.txt }, ...(est.noticias || [])].slice(0, 30);
  log(ctx, `Cidade: ${ev.tit}`); return ev;
}
async function diretor(ctx, j, teveCarta) {
  if (ctx.diretor5) return await ctx.diretor5(ctx, j, teveCarta);
  const est = ctx.estado, d = est.cfg.diretor ?? 2; if (!d) return;
  // evento individual extra
  if (!teveCarta && Math.random() < DIRETOR_P[d]) { const c = await sortearEvento(ctx, j, null); if (c) enfileirar(ctx, j, c); }
  // recado de personagem fixo
  if (Math.random() < .22 + d * .04) { const r = recadoNPC(j); ctx.evento(j.id, { tipo: 'zap', de: r.papel, nome: r.nome, txt: r.txt }); }
  // eventos da cidade (por tempo)
  const intervalo = DIRETOR_MS[d] * (est.modoSala === 'livre' ? 8 : 1);
  if (!est.diretorProx) { est.diretorProx = Date.now() + intervalo; ctx.mudou(); }
  else if (Date.now() >= est.diretorProx) { est.diretorProx = Date.now() + intervalo * rf(.7, 1.3); ctx.mudou(); await eventoCidade(ctx); }
}
async function checarDesafios(ctx, j) {
  for (const d of ctx.estado.desafios || []) { if (d.fim || (d.a !== j.id && d.b !== j.id)) continue;
    const a = await ctx.jog(d.a).catch(() => null), b = await ctx.jog(d.b).catch(() => null); if (!a || !b) continue;
    if ((a.jogadas || 0) >= d.ja + 3 && (b.jogadas || 0) >= d.jb + 3) {
      const ga = investido(a) - d.ia, gb = investido(b) - d.ib; const venc = ga === gb ? null : ga > gb ? a : b; d.fim = Date.now(); d.venc = venc ? venc.id : null; d.ga = Math.round(ga); d.gb = Math.round(gb); ctx.mudou();
      if (venc) { mov(venc, 2 * d.v, 'Prêmio do desafio da reserva', 'social'); attr(ctx, venc, { fel: 4 }); } else { mov(a, d.v, 'Desafio empatado', 'social'); mov(b, d.v, 'Desafio empatado', 'social'); }
      for (const p of [a, b]) { ctx.evento(p.id, { tipo: 'push', app: 'Turma', titulo: 'Resultado do desafio', texto: venc ? `${venc.nome} guardou mais (${brl(Math.max(ga, gb))}) e levou ${brl(2 * d.v)}.` : 'Empate! Cada um recebeu o seu de volta.' }); ctx.sujo(p); }
      grupo(ctx, venc ? `🏆 ${pri(venc.nome)} venceu o desafio da reserva contra ${pri((venc === a ? b : a).nome)}` : `Desafio da reserva entre ${pri(a.nome)} e ${pri(b.nome)} empatou`);
    } }
}
async function checarDividas(ctx, j) {
  for (const em of ctx.estado.emprestimos || []) { if (em.dev !== j.id || em.saldo <= 0 || em.avisado || (j.mes || 0) <= em.vence) continue;
    em.avisado = 1; ctx.mudou(); const cred = await ctx.jog(em.cred).catch(() => null); if (!cred) continue;
    enfileirar(ctx, cred, { tipo: 'cobranca', tit: `${pri(j.nome)} não pagou`, txt: `O prazo do empréstimo de ${brl(em.v)} venceu. Ainda faltam ${brl(em.saldo)}. O que você faz?`, c: 'juros',
      op: [{ t: 'Mando mensagem cobrando', x3: { cobranca: { id: em.id, modo: 'cobrar' } } }, { t: 'Perdoo a dívida', x3: { cobranca: { id: em.id, modo: 'perdoar' } } }, { t: 'Entro no Juizado de Pequenas Causas', x3: { cobranca: { id: em.id, modo: 'juizado' } } }] });
    ctx.evento(j.id, { tipo: 'push', app: 'Turma', titulo: 'Dívida vencida', texto: `O prazo para pagar ${pri(cred.nome)} venceu. Pague pelo app Amigos.` }); ctx.sujo(cred); }
}

// ---------- jogada ----------
async function jogarDado3(ctx, j, opts = {}) {
  if (j.chegou) throw erro('Você já chegou aos 65. Veja seu epílogo no celular.', 409);
  const motivo = I2.podeJogar(ctx, j); if (motivo) throw erro(motivo, 409);
  const est = ctx.estado, de = +j.pos, T = TB(j), c0 = T.CASAS[de] || T.CASAS[0];
  if (c0.fork && (j.rota || {})[c0.fork] == null) throw erro('Escolha seu caminho na encruzilhada primeiro.', 409);
  const turnos = est.v >= 4; // v4: a vez é controlada pelo logica4
  if (turnos) { if (est.modoSala !== 'aula') j.energia.usadas++; } else if (est.modoSala === 'aula') { est.rolaram.push(j.id); ctx.mudou(); } else j.energia.usadas++;
  j.jogadas = (j.jogadas || 0) + 1;
  if (j.preso > 0) { j.preso--; const resumo = await periodo3(ctx, j, 3); ctx.evento(j.id, { tipo: 'push', app: 'Vida', titulo: 'Jogada perdida', texto: 'Você passou esses meses resolvendo a pendência.' }); ctx.sujo(j); if (est.modoSala === 'aula' && !turnos) await I2.verificarRodada(ctx);
    return { dado: 0, preso: true, de, para: de, cam: [], meses: 3, idade: idadeDe(j), casa: { n: de, tipo: c0.tipo, cap: c0.cap }, resumo, pendente: j.pendente }; }
  const dado = opts.dado != null ? opts.dado : 1 + rnd(6); const cam = T.caminhar(de, dado, j.rota || {}); const para = cam.length ? cam[cam.length - 1] : de; const casa = T.CASAS[para];
  const meses = Math.max(1, Math.round((casa.idade - c0.idade) * 12));
  const resumo = await periodo3(ctx, j, meses);
  j.pos = String(para);
  const passouPag = cam.slice(0, -1).filter(n => T.CASAS[n].tipo === 'pagamento').length;
  // capítulo novo
  const antes = j.pendente ? 1 : 0;
  if (casa.cap > (j.cap || 1)) { j.cap = casa.cap; const cena = ctx.cena5 ? ctx.cena5(casa.cap, j) : cenaCapitulo(casa.cap, j); if (cena) enfileirar(ctx, j, { ...cena, tipo: 'capitulo', cap: casa.cap });
    const C = T.CAPITULOS[casa.cap - 1]; ctx.evento(j.id, { tipo: 'capitulo', n: C.n, nome: C.nome, sub: C.sub }); ctx.evento('mestre', { tipo: 'capitulo', pid: j.id, n: C.n, nome: C.nome }); log(ctx, `${j.nome} entrou no capítulo ${C.n}: ${C.nome}`); }
  const fila0 = (j.fila || []).length + (j.pendente ? 1 : 0);
  const out = dado === 0 && cam.length === 0 && opts.parado ? await opts.parado(ctx, j, casa) : await cair3(ctx, j, casa);
  if (ctx._depois) { ctx._depois(); ctx._depois = null; }
  const teveCarta = (j.fila || []).length + (j.pendente ? 1 : 0) > fila0;
  // encontro na mesma casa
  const outros = Object.entries(est.pub || {}).filter(([id, p]) => id !== j.id && p.st === 'ok' && !p.rm && String(p.pos) === String(para) && !p.ch);
  if (outros.length && casa.tipo !== 'final') { const [oid, op] = outros[rnd(outros.length)];
    const E5 = ctx.encontro5 ? ctx.encontro5(op) : null; const L5 = E5 ? E5.lugares : ['na fila do banco', 'no ponto de ônibus', 'no mercado', 'na padaria', 'no posto de saúde'];
    enfileirar(ctx, j, { tipo: 'encontro', tit: E5 ? E5.tit : `Você encontrou ${pri(op.n)}`, txt: E5 ? `${E5.txt} ${L5[rnd(L5.length)]}.` : `Mesma casa do tabuleiro, mesmo momento da vida. ${pri(op.n)} está ${L5[rnd(L5.length)]} também.`,
      op: [{ t: `${E5 ? E5.op0 : 'Pago um café e coloco o papo em dia'} (${brl(25 * idx(ctx))})`, x3: { pagarPara: { pid: oid, v: Math.round(25 * idx(ctx)), rel: 6 } }, ef: { fel: 2, net: 1 } }, { t: E5 ? E5.op1 : 'Só um oi e sigo', x3: { oi: oid } }] }); }
  const cruzou = Object.entries(est.pub || {}).filter(([id, p]) => id !== j.id && p.st === 'ok' && cam.slice(0, -1).includes(+p.pos)).map(([, p]) => p.n);
  await diretor(ctx, j, teveCarta || antes);
  await checarDividas(ctx, j); await checarDesafios(ctx, j);
  I2.autoEventos(ctx, j);
  if (j.formaturaPendente && !j.colouGrau && casa.tipo !== 'formatura' && Math.random() < .5) enfileirar(ctx, j, cartaFormatura(ctx, j));
  for (const m of resumo.msgs) ctx.evento(j.id, { tipo: 'push', app: 'Vida', titulo: `Nestes ${meses} meses`, texto: m, silencioso: true });
  ctx.evento('mestre', { tipo: 'jogada', pid: j.id, dado, para, cam, tipoCasa: casa.tipo, idade: idadeDe(j) });
  ctx.sujo(j);
  if (est.modoSala === 'aula' && !turnos) await I2.verificarRodada(ctx);
  return { dado, de, para, cam, meses, idade: idadeDe(j), passouPag, cruzou, casa: { n: casa.n, tipo: casa.tipo, cap: casa.cap, fork: casa.fork }, resumo, msg: out.msg || null, pendente: j.pendente };
}
async function decidir3(ctx, j, i) {
  const c = j.pendente; if (!c) throw erro('Nada para decidir agora.');
  const o = c.op[+i]; if (!o) throw erro('Opção inválida');
  const msgs3 = [];
  if (o.x3) await aplicarX3(ctx, j, o.x3, o, msgs3, c);
  if (j.pendente !== c) { /* x3 não deve trocar a carta atual */ }
  const r = I2.decidir(ctx, j, i);
  r.msgs = [...msgs3, ...(r.msgs || [])];
  return r;
}

// ---------- ações do jogador ----------
async function alvoValido(ctx, j, pid) { if (!pid || pid === j.id) throw erro('Escolha outra pessoa da turma.'); const o = await ctx.jog(pid); if (o.status !== 'ok' || o.removido) throw erro('Jogador indisponível.'); return o; }
export async function acaoJogador3(ctx, j, a) {
  const est = ctx.estado;
  const bloqueia = () => { if (est.modoSala === 'fechada') throw erro('A sala foi encerrada pelo professor.', 409); };
  const umaPorJogada = (campo, msg) => { if (j[campo] === j.jogadas) throw erro(msg); j[campo] = j.jogadas; };
  switch (a.tipo) {
    case 'perfil': { const novo = !j.inicioOk; const r = await acaoJogador2(ctx, j, a); if (novo) { const cena = ctx.cena5 ? ctx.cena5(1, j) : cenaCapitulo(1, j); if (cena) enfileirar(ctx, j, { ...cena, tipo: 'capitulo', cap: 1 }); ctx.evento(j.id, { tipo: 'capitulo', n: 1, nome: TB(j).CAPITULOS[0].nome, sub: TB(j).CAPITULOS[0].sub }); } return r; }
    case 'dado': bloqueia(); return await jogarDado3(ctx, j);
    case 'decidir': bloqueia(); { const r = await decidir3(ctx, j, a.op); if (est.modoSala === 'aula') await I2.verificarRodada(ctx); return r; }
    // trabalho
    case 'tarefa': { bloqueia(); const area = j.empresa && !j.emprego ? 'empresa' : j.emprego ? (j.emprego.area || 'adm') : null; if (!area) throw erro('Sem trabalho, sem tarefa. Procure vagas.');
      if (j.tarefa && j.tarefa.jog === j.jogadas) return { tarefa: { t: j.tarefa.t, op: j.tarefa.op, area: j.tarefa.area } };
      if (j.tarefaJog === j.jogadas) throw erro('Tarefa desta jogada já feita. Jogue o dado para a próxima.');
      const t = gerarTarefa(area); j.tarefa = { ...t, jog: j.jogadas }; ctx.sujo(j); return { tarefa: { t: t.t, op: t.op, area } }; }
    case 'responderTarefa': { bloqueia(); const t = j.tarefa; if (!t || t.jog !== j.jogadas) throw erro('Peça uma tarefa primeiro.'); const ok = +a.op === t.certa; j.tarefa = null; j.tarefaJog = j.jogadas;
      j.tarefasFeitas = (j.tarefasFeitas || 0) + 1; if (ok) j.tarefasCertas = (j.tarefasCertas || 0) + 1;
      if (j.emprego) j.emprego.desemp = clamp((j.emprego.desemp ?? 50) + (ok ? 9 : -4), 0, 100); if (j.empresa && !j.emprego && ok) j.empresa.base = Math.round(j.empresa.base * 1.02);
      if (ok) attr(ctx, j, { rep: 1 }); ctx.sujo(j);
      return { ok, certa: t.op[t.certa], desemp: j.emprego ? Math.round(j.emprego.desemp) : null }; }
    case 'horaExtra': { bloqueia(); const e = j.emprego; if (!e || e.tipo !== 'clt') throw erro('Hora extra paga só para quem é CLT.'); umaPorJogada('extraJog', 'Uma hora extra por jogada. Seu corpo agradece.');
      const v = Math.round(e.salario / 220 * 1.5 * 20); mov(j, v, 'Horas extras (20 h a 50%)', 'salario'); attr(ctx, j, { sau: -3, fel: -1 }); e.desemp = clamp(e.desemp + 3, 0, 100); conceito(ctx, j, 'clt'); ctx.sujo(j); return { v }; }
    case 'ferias': { const e = j.emprego; if (!e || e.tipo !== 'clt') throw erro('Férias remuneradas são direito de quem tem carteira assinada.'); if ((e.mesesFerias || 0) < 12) throw erro(`Férias depois de 12 meses de trabalho. Faltam ${12 - (e.mesesFerias || 0)}.`);
      const v = Math.round(e.salario / 3); mov(j, v, 'Adicional de 1/3 de férias', 'salario'); e.mesesFerias = 0; attr(ctx, j, { sau: 8, fel: 8 }); ctx.sujo(j); return { v }; }
    case 'pedirAumento': { const e = j.emprego; if (!e || !e.carreira) throw erro('Peça aumento em um emprego de carreira.'); if ((e.ultAumento ?? -99) > j.mes - 12) throw erro('Você já pediu aumento há menos de um ano.'); e.ultAumento = j.mes;
      if (e.desemp >= 65) { e.salario = Math.round(e.salario * 1.08); attr(ctx, j, { fel: 4 }); ctx.sujo(j); return { ok: true, msg: `${e.chefe}: "Merecido." Salário: ${brl(e.salario)}.` }; }
      e.desemp = clamp(e.desemp - 3, 0, 100); ctx.sujo(j); return { ok: false, msg: `${e.chefe}: "Vamos ver isso na próxima avaliação." (Desempenho ${Math.round(e.desemp)}/100)` }; }
    case 'pedirDemissao': { if (!j.emprego) throw erro('Você não tem emprego.'); const pat = j.emprego.patrao; log(ctx, `${j.nome} pediu demissão de ${j.emprego.empresa}`); sairEmprego(ctx, j); attr(ctx, j, { fel: 2 });
      if (pat) { const o = await ctx.jog(pat).catch(() => null); if (o && o.empresa) { o.empresa.func = (o.empresa.func || []).filter(f => f.pid !== j.id); ctx.evento(o.id, { tipo: 'push', app: 'Empresa', titulo: 'Pedido de demissão', texto: `${j.nome} saiu da ${o.empresa.nome}.` }); ctx.sujo(o); } }
      return { msg: 'Pedido de demissão: sem multa do FGTS e sem seguro-desemprego.' }; }
    case 'vagas': { bloqueia(); if (j.vagasJog === j.jogadas) throw erro('Você já olhou as vagas nesta jogada.'); j.vagasJog = j.jogadas; enfileirar(ctx, j, cartaVagas3(ctx, j)); return { ok: true }; }
    case 'concurso': { bloqueia(); if (j.concJog === j.jogadas) throw erro('Um edital por jogada.'); j.concJog = j.jogadas; enfileirar(ctx, j, cartaConcurso(ctx, j)); return { ok: true }; }
    case 'abrirEmpresa': { bloqueia(); if (j.empresa) throw erro('Você já tem uma empresa.'); if ((j.cap || 1) < 3) throw erro('Abrir empresa libera a partir do capítulo 3 (22 anos). Até lá, dá para ser MEI.'); enfileirar(ctx, j, cartaEmpresa(ctx, j)); return { ok: true }; }
    case 'fecharEmpresa': { if (!j.empresa) throw erro('Você não tem empresa.'); for (const f of j.empresa.func || []) { const o = await ctx.jog(f.pid).catch(() => null); if (o && o.emprego && o.emprego.patrao === j.id) { const ms = []; await demitir3(ctx, o, ms, `A ${j.empresa.nome} fechou.`); ctx.sujo(o); } }
      log(ctx, `${j.nome} fechou ${j.empresa.nome}`); j.empresa = null; j.negocio = null; ctx.sujo(j); return { msg: 'Empresa fechada. CNPJ baixado.' }; }
    case 'inss': j.inssVol = !!a.on; if (a.on) conceito(ctx, j, 'inss'); ctx.sujo(j); return { on: j.inssVol };
    // interações entre jogadores
    case 'pedirEmprestimo': { bloqueia(); const o = await alvoValido(ctx, j, a.pid); const v = Math.round(+a.valor), m = clamp(+a.meses || 6, 1, 24), jr = [0, .01, .02].includes(+a.juros) ? +a.juros : 0;
      if (!(v >= 20 && v <= 20000)) throw erro('Valor entre R$ 20 e R$ 20.000.'); if ((est.emprestimos || []).some(e => e.dev === j.id && e.cred === o.id && e.saldo > 0)) throw erro(`Você ainda deve para ${pri(o.nome)}. Pague antes de pedir de novo.`);
      enfileirar(ctx, o, { tipo: 'amigo', tit: `💸 ${pri(j.nome)} pediu dinheiro`, txt: `"${String(a.msg || 'Tô apertado(a), me ajuda?').slice(0, 140)}"\n\n${brl(v)} para pagar em ${m} meses${jr ? `, oferecendo ${(jr * 100).toFixed(0)}% ao mês` : ', sem juros'}.${(o.rel || {})[j.id] ? ` Relação de vocês: ${o.rel[j.id] > 0 ? '+' : ''}${o.rel[j.id]}.` : ''}`, c: 'juros',
        op: [{ t: `Empresto ${brl(v)}`, x3: { emprestimoResp: { de: j.id, v, meses: m, juros: jr } } }, { t: 'Não posso agora', x3: { recusou: j.id, msgRecusa: 'não pôde emprestar agora' }, r: 'Recusar também é cuidar do seu orçamento.', p: { pla: 1 } }] });
      ctx.evento(o.id, { tipo: 'push', app: 'Turma', titulo: j.nome, texto: `pediu ${brl(v)} emprestado` }); interacao(ctx, 'pedido', j, o, 'pediu emprestado', v); return { ok: true }; }
    case 'pagarAmigo': { const em = (est.emprestimos || []).find(e => e.id === a.id && e.dev === j.id); if (!em || em.saldo <= 0) throw erro('Dívida não encontrada.'); const v = Math.min(em.saldo, Math.round(+a.valor || em.saldo)); if (!(v > 0) || j.dinheiro < v) throw erro('Saldo insuficiente.');
      const cred = await ctx.jog(em.cred); mov(j, -v, `Pagamento a ${pri(cred.nome)}`, 'amigos'); mov(cred, v, `${pri(j.nome)} pagou o empréstimo`, 'amigos'); em.saldo = Math.round(em.saldo - v); if (em.saldo <= 0) { em.st = 'pago'; relAdd(ctx, j, cred, 8); attr(ctx, j, { rep: 2 }); }
      ctx.evento(cred.id, { tipo: 'push', app: 'Banco', titulo: 'Pix recebido', texto: `${j.nome} pagou ${brl(v)}${em.saldo > 0 ? `. Falta ${brl(em.saldo)}.` : '. Dívida quitada!'}` }); interacao(ctx, 'pagamento', j, cred, 'pagou empréstimo', v); ctx.mudou(); ctx.sujo(cred); ctx.sujo(j); return { saldo: em.saldo }; }
    case 'indicar': { bloqueia(); const e = j.emprego; if (!e || !e.carreira) throw erro('Indicação só para quem tem emprego de carreira.'); if ((e.desemp ?? 50) < 45) throw erro('Seu desempenho está baixo para indicar alguém agora.'); const o = await alvoValido(ctx, j, a.pid);
      j.indicou = j.indicou || []; if (j.indicou.includes(o.id)) throw erro(`Você já indicou ${pri(o.nome)}.`); j.indicou.push(o.id);
      enfileirar(ctx, o, { tipo: 'amigo', tit: `🤝 ${pri(j.nome)} te indicou`, txt: `Vaga de ${CARREIRAS[e.carreira].cargos[0]} na ${e.empresa}. Com indicação, a entrevista fica mais fácil (mas sua fama também vira a de quem indicou).`,
        op: [{ t: 'Quero a entrevista', x3: { indicacaoResp: { de: j.id, car: e.carreira } } }, { t: 'Agradeço, agora não', x3: { recusou: j.id, msgRecusa: 'agradeceu a indicação, mas não quis' } }] });
      interacao(ctx, 'indicou', j, o, `indicou para ${e.empresa}`); return { ok: true }; }
    case 'convidarSocio': { bloqueia(); if (!j.empresa) throw erro('Abra uma empresa primeiro.'); const o = await alvoValido(ctx, j, a.pid); const v = Math.round(+a.valor || 5000), pct = clamp(+a.pct || .2, .05, .45);
      enfileirar(ctx, o, { tipo: 'amigo', tit: `🏢 Convite de sociedade`, txt: `${j.nome} quer você como sócio(a) da ${j.empresa.nome}. Você entra com ${brl(v)} e recebe ${Math.round(pct * 100)}% do lucro todo mês. Se a empresa for mal, você perde junto.`, c: 'mei',
        op: [{ t: `Topo e entro com ${brl(v)}`, x3: { socioResp: { de: j.id, v, pct } }, p: { emp: 1, ris: 1 } }, { t: 'Não misturo amizade e dinheiro', x3: { recusou: j.id, msgRecusa: 'recusou a sociedade' }, p: { cau: 1 } }] });
      interacao(ctx, 'convite-socio', j, o, 'convidou para sociedade', v); return { ok: true }; }
    case 'contratarJogador': { bloqueia(); if (!j.empresa) throw erro('Abra uma empresa primeiro.'); const o = await alvoValido(ctx, j, a.pid); const sal = Math.round(+a.salario || 2200); if (sal < SM * idx(ctx)) throw erro(`Salário mínimo é ${brl(SM * idx(ctx))}.`);
      enfileirar(ctx, o, { tipo: 'amigo', tit: `📄 Proposta de emprego`, txt: `${j.nome} quer te contratar na ${j.empresa.nome}: ${String(a.cargo || 'Atendente').slice(0, 40)}, ${brl(sal)} com carteira assinada.${o.emprego ? ` Você sai do emprego atual (${o.emprego.cargo}).` : ''}`, c: 'clt',
        op: [{ t: 'Aceito', x3: { vagaJogador: { de: j.id, sal, cargo: String(a.cargo || 'Atendente').slice(0, 40) } } }, { t: 'Recuso', x3: { recusou: j.id, msgRecusa: 'recusou a proposta de emprego' } }] });
      interacao(ctx, 'proposta', j, o, 'ofereceu emprego', sal); return { ok: true }; }
    case 'demitirJogador': { if (!j.empresa) throw erro('Sem empresa.'); const o = await ctx.jog(a.pid); if (!o.emprego || o.emprego.patrao !== j.id) throw erro('Essa pessoa não trabalha para você.'); const ms = []; await demitir3(ctx, o, ms, `Desligamento pela ${j.empresa.nome}.`); j.empresa.func = j.empresa.func.filter(f => f.pid !== o.id); relAdd(ctx, j, o, -10); ctx.sujo(o); interacao(ctx, 'demissao', j, o, 'demitiu'); return { ok: true }; }
    case 'desafio': { bloqueia(); const o = await alvoValido(ctx, j, a.pid); const v = clamp(Math.round(+a.valor || 100), 20, 1000); if ((est.desafios || []).some(d => !d.fim && [d.a, d.b].includes(j.id))) throw erro('Você já está em um desafio.');
      enfileirar(ctx, o, { tipo: 'amigo', tit: '🏆 Desafio da reserva', txt: `${j.nome} te desafiou: cada um põe ${brl(v)} na mesa. Quem aumentar mais os investimentos (poupança + CDB) nas próximas 3 jogadas leva tudo.`, c: 'reserva',
        op: [{ t: `Aceito (${brl(v)})`, x3: { desafioResp: { de: j.id, v } }, p: { pou: 1 } }, { t: 'Passo', x3: { recusou: j.id, msgRecusa: 'não aceitou o desafio' } }] }); return { ok: true }; }
    case 'dividirCasa': { bloqueia(); const o = await alvoValido(ctx, j, a.pid); if (j.divideCom) throw erro('Você já divide a casa com alguém.');
      enfileirar(ctx, o, { tipo: 'amigo', tit: '🏠 Dividir apartamento?', txt: `${j.nome} propôs dividir um apartamento: cada um paga metade do aluguel. Menos privacidade, mais dinheiro sobrando.`, c: 'aluguel',
        op: [{ t: 'Topo', x3: { casaResp: { de: j.id } } }, { t: 'Prefiro morar sozinho(a)', x3: { recusou: j.id, msgRecusa: 'prefere morar sozinho(a)' } }] }); return { ok: true }; }
    case 'presentear': { bloqueia(); const o = await alvoValido(ctx, j, a.pid); const v = Math.round(+a.valor); if (!(v >= 5 && v <= 5000)) throw erro('Valor entre R$ 5 e R$ 5.000.'); if (j.dinheiro < v) throw erro('Saldo insuficiente.');
      mov(j, -v, `Pix para ${pri(o.nome)}`, 'presentes'); mov(o, v, `Pix de ${pri(j.nome)}`, 'presentes'); j.pres.dados += v; o.pres = o.pres || { dados: 0, recebidos: 0, de: {} }; o.pres.recebidos += v; o.pres.de[j.id] = (o.pres.de[j.id] || 0) + v; relAdd(ctx, j, o, v >= 100 ? 6 : 3);
      ctx.evento(o.id, { tipo: 'push', app: 'Banco', titulo: 'Pix recebido', texto: `${j.nome} te mandou ${brl(v)}${a.msg ? ': ' + String(a.msg).slice(0, 60) : ''}` }); interacao(ctx, 'pix', j, o, 'mandou Pix', v); ctx.sujo(o); return { ok: true }; }
    case 'zapGrupo': { const t = String(a.texto || '').trim().slice(0, 240); if (!t) throw erro('Mensagem vazia'); if (j.ultZap && Date.now() - j.ultZap < 2500) throw erro('Calma, espera um pouco.'); j.ultZap = Date.now(); ctx.posts.push({ app: 'grupo', autor: { tipo: 'jogador', pid: j.id }, texto: t }); ctx.sujo(j); return { ok: true }; }
    case 'curtir': case 'comentar': case 'repost': { const r = await acaoJogador2(ctx, j, a);
      const q = await ctx.cli.query('SELECT autor, curtidas FROM posts WHERE sala=$1 AND id=$2', [ctx.codigo, a.post]).catch(() => ({ rows: [] }));
      const p = q.rows[0]; if (p && p.autor && p.autor.tipo === 'jogador' && p.autor.pid !== j.id) { const au = await ctx.jog(p.autor.pid).catch(() => null); if (au) { const liked = a.tipo !== 'curtir' || (p.curtidas || []).includes(j.id);
        if (liked) { relAdd(ctx, j, au, a.tipo === 'comentar' ? 2 : 1); au.likesRec = (au.likesRec || 0) + 1; if (au.likesRec % 4 === 0) attr(ctx, au, { rep: 1 }); ctx.sujo(au); } } }
      return r; }
    case 'post': { const r = await acaoJogador2(ctx, j, a); if (/bet|aposta|golpe/i.test(String(a.texto || ''))) attr(ctx, j, { rep: -1 }); return r; }
    default: return await acaoJogador2(ctx, j, a);
  }
}

// ---------- ações do mestre ----------
export async function acaoMestre3(ctx, a) {
  const est = ctx.estado;
  switch (a.tipo) {
    case 'iniciar': case 'modoSala': { const r = await acaoMestre2(ctx, a); est.diretorProx = Date.now() + (DIRETOR_MS[est.cfg.diretor ?? 2] || 3e5); ctx.mudou(); return r; }
    case 'diretor': est.cfg.diretor = clamp(+a.nivel, 0, 3); ctx.mudou(); log(ctx, `Diretor de eventos: ${['desligado', 'calmo', 'normal', 'agitado'][est.cfg.diretor]}`); return { cfg: est.cfg };
    case 'cidade': { const ev = await eventoCidade(ctx, a.id || null); return { ev: ev.id }; }
    case 'coletivo': { const j = await ctx.jog(a.pid); if (!COLETIVOS[a.col]) throw erro('Tipo inválido');
      if (a.col === 'filho') { j.filhos = (j.filhos || 0) + 1; const n = NOMES_BEBE[rnd(NOMES_BEBE.length)]; j.filhosNomes = [...(j.filhosNomes || []), n]; if (j.relacao === 'solteiro') j.relacao = 'namorando'; ctx.evento(j.id, { tipo: 'bebe', nome: n }); }
      if (a.col === 'casamento') j.relacao = 'casado';
      ctx.sujo(j); return await dispararColetivo(ctx, j, a.col, { txt: a.txt ? String(a.txt).slice(0, 120) : '' }); }
    case 'cena': { const js = a.alvo === 'todos' || !a.alvo ? (await ativosOk(ctx)) : [await ctx.jog(a.alvo)]; if (!a.texto) throw erro('Escreva a cena.');
      for (const j of js) enfileirar(ctx, j, { tipo: 'capitulo', tit: String(a.titulo || 'Enquanto isso…').slice(0, 60), txt: String(a.texto).slice(0, 600), op: [{ t: String(a.op1 || 'Continuar').slice(0, 60), r: '' }, ...(a.op2 ? [{ t: String(a.op2).slice(0, 60), r: '' }] : [])], doMestre: true });
      log(ctx, `Cena: ${a.titulo || ''}`); return { n: js.length }; }
    case 'promover': { const j = await ctx.jog(a.pid); const msgs = []; if (!promover(ctx, j, msgs, true)) throw erro('Sem carreira para promover (ou já está no topo).'); ctx.sujo(j); return { msgs }; }
    case 'demitir': { const j = await ctx.jog(a.pid); const msgs = []; await demitir3(ctx, j, msgs, a.motivo || null); ctx.sujo(j); return { msgs }; }
    case 'contratar': { const j = await ctx.jog(a.pid); if (a.car && CARREIRAS[a.car]) contratar3(ctx, j, { car: a.car, nivel: +a.nivel || 0 }); else if (a.avulso && AVULSOS[a.avulso]) contratar3(ctx, j, { avulso: a.avulso }); else throw erro('Carreira inválida');
      ctx.evento(j.id, { tipo: 'push', app: 'Trabalho', titulo: 'Contratado(a)!', texto: cargoTexto(j.emprego) }); return {}; }
    case 'desempenho': { const j = await ctx.jog(a.pid); if (!j.emprego) throw erro('Sem emprego'); j.emprego.desemp = clamp(+a.valor, 0, 100); ctx.sujo(j); return {}; }
    case 'mover': { const j = await ctx.jog(a.pid); const T = TB(j), CS = T.CASAS; const n = clamp(+a.casa, 0, T.FINAL); j.pos = String(n); if (CS[n].cap > (j.cap || 1)) j.cap = CS[n].cap; j.mes = Math.max(j.mes || 0, Math.round((CS[n].idade - 18) * 12)); if (a.efeito) { if (CS[n].fork && j.rota) delete j.rota[CS[n].fork]; /* professor mandou de volta à encruzilhada: escolhe de novo */ await cair3(ctx, j, CS[n]); } ctx.sujo(j); return {}; }
    default: return await acaoMestre2(ctx, a);
  }
}
export { aposentadoria, periodo3 as _periodo3, dispararColetivo as _coletivo, eventoCidade as _cidade, jogarDado3 as _jogarDado3, decidir3 as _decidir3, cartaVagas3 as _cartaVagas3, sortearEvento as _sortearEvento, interacao as _interacao, grupo as _grupo, relAdd as _relAdd, cartaFilho as _cartaFilho, cartaCasamento as _cartaCasamento };
