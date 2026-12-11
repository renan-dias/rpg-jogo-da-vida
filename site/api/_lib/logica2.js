// Motor da v2: vida financeira. Cada jogada = 3 meses. Roda dentro de comSala() (transação com a sala travada).
import crypto from 'crypto';
import { CASAS2, BAIRRO } from '../../js/v2/dados/tabuleiro2.js';
import { CASAS3 } from '../../js/v3/dados/tabuleiro3.js';
import { CASAS4 } from '../../js/v4/dados/tabuleiro4.js';
import { TABS5 } from '../../js/v5/dados/tabs5.js';
const BAIRRO_V4 = { rural: 'cafezal', bairros: 'jardim', serra: 'orla' };
import { CARTAS, EVENTOS_MESTRE } from '../../js/v2/dados/cartas2.js';
import { SM, ECON_PADRAO, CENARIOS, MORADIAS, CONTAS, CUSTO_FILHO, PERGUNTAS, RENDA_PC, VAGAS, SISU, PARTICULARES, TECNICOS, CONCEITOS } from '../../js/v2/dados/conteudo2.js';
import { LOJAS, PRODUTOS } from '../../js/v2/dados/lojas2.js';
import { MESES_POR_JOGADA, parcelaPrice, patrimonio, dividaTotal, investido, hojeSP, brl } from '../../js/v2/regras.js';
import { novoEstado, novoJogador, acaoMestre as acaoMestre1, acaoJogador as acaoJogador1, erro, enviarLigacao, postSistema, aplicar } from './logica.js';
import { LIGACOES } from '../../js/dados/ligacoes.js';

const rnd = (n) => crypto.randomInt(n);
const rf = (a, b) => a + Math.random() * (b - a);
const ATR = ['fel', 'sau', 'est', 'rep', 'net'];
const STREAM = {
  vicetflix: { nome: 'Vicetflix (filmes e séries)', v: 39.9 }, spotifai: { nome: 'Spotifai (música)', v: 21.9 }, amazonasmais: { nome: 'Amazonas Mais', v: 19.9 },
  saude: { nome: 'Plano de saúde Vice Vida', v: 189, plano: 1 }, segurocel: { nome: 'Seguro do celular', v: 29.9, seguro: 1 }, academia2: { nome: 'Academia (mensal)', v: 99 },
};
const CAT_DECK = { imprevisto: 'imprevistos', vida: 'social', familia: 'social', golpe: 'golpes', aposta: 'apostas', banco: 'outros', social: 'outros', carta: 'outros', empreender: 'negocio', loja: 'compras' };
const ZAPS = [
  ['amigo', 'vc viu q a passagem subiu de novo? to indo de bike agora kkk'], ['amiga', 'consegui guardar 100 conto esse mês, primeira vez na vida'],
  ['amigo', 'mano entrei no rotativo do cartão e a fatura dobrou. alguém me explica isso'], ['amiga', 'tô pensando em fazer o técnico de enfermagem, é de graça na escola técnica'],
  ['amigo', 'meu primo ganhou 2 mil na bet e perdeu 5 na semana seguinte. nunca mais'], ['amiga', 'vc vai no aniversário da Yasmin? é rateio de 50'],
  ['amigo', 'cara a firma tá demitindo, ainda bem q eu tenho uma reserva'], ['amiga', 'abri meu MEI hoje!! agora emito nota'],
];

// ---------- estado e jogador ----------
export function novoEstado2(codigo, a = {}) {
  const e = novoEstado(codigo);
  Object.assign(e, { v: 2, turma: String(a.turma || '').slice(0, 40), modoSala: 'lobby', fase: 'lobby', econ: { ...ECON_PADRAO, indice: 1, hist: [] },
    cfg: { energiaDia: +a.energiaDia || 6, tempoRodada: +a.tempoRodada || 90, autoEventos: true }, rodada: 0, rolaram: [], rodadaIni: 0, noticias: [] });
  return e;
}
export function novoJogador2(estado) {
  const j = novoJogador(estado);
  const arq = j.arquetipo;
  Object.assign(j, { v: 2, pos: '0', mes: 0, livro: {}, hist: [], decisoes: [], perfil: {}, respostas: {}, conceitos: [], fila: [], pendente: null,
    cartao: { limite: 0, fatura: 0, rotativo: 0, parcelas: [], modo: 'total' }, dividas: [], inv: { poup: 0, cdb: 0, aporte: 0 }, score: 500, negativado: false, atrasos: 0, atrasado: 0, cheque: 0,
    moradia: 'pais', fatorAluguel: 1, imovel: 0, assin: [], rendas: [], relacao: 'solteiro', fgts: 0, seguroDesemp: 0, educ: { enem: null, enemMes: -99, curso: null, formado: [], fiesSaldo: 0 },
    creator: arq === 'influencer', itens: {}, entregas: [], compras: 0, energia: { dia: '', usadas: 0 }, codigoVolta: String(1000 + rnd(9000)), divida: 0, investido: 0 });
  j.livro = {}; j.emprego = null;
  const E = (cargo, empresa, salario, tipo, vaga, vr) => ({ cargo, empresa, salario, tipo, vaga, var: vr || 0, desde: 0, meses: 0 });
  if (arq === 'entregador') { j.emprego = E('Entregador(a) por app', 'Corre Entregas', 1900, 'autonomo', 'entregas', .45); novaDivida(j, 'Financiamento da moto', 1800, .025, 12); }
  if (arq === 'influencer') j.cartao = { limite: 2000, fatura: 0, rotativo: 900, parcelas: [], modo: 'total' };
  if (arq === 'gamer') j.emprego = E('Conserto de computadores (freela)', 'Clientes do bairro', 700, 'freela', 'freela-design', .6);
  if (arq === 'estagiario') { j.emprego = E('Estagiário(a)', 'Banco Lince', 1100, 'estagio', 'estagio-adm'); j.educ.curso = { id: 'unix-ead', nome: 'Administração EAD', inst: 'UniXis Digital', tipo: 'superior', mens: 289, meses: 42, via: 'paga' }; }
  if (arq === 'primeiro') j.educ.curso = { id: 'adm-fed', nome: 'Administração', inst: 'UFVV', tipo: 'superior', mens: 0, meses: 42, via: 'sisu' };
  if (arq === 'marmita') { j.negocio = { nome: 'Marmitas da casa', renda: 900 }; j.mei = true; }
  if (arq === 'artista') j.negocio = { nome: 'Tatuagens', renda: 800 };
  if (arq === 'herdeiro') j.emprego = E('Caixa da padaria (família)', 'Padaria Pão de Ouro', 1300, 'clt', 'repositor');
  if (j.emprego) j.ctps = [{ empresa: j.emprego.empresa, cargo: j.emprego.cargo, salario: j.emprego.salario, entrada: 'Mês 0', saida: null, tipo: tipoCtps(j.emprego.tipo) }];
  return j;
}
const tipoCtps = (t) => ({ clt: 'CLT', aprendiz: 'Aprendiz', estagio: 'Estágio', pj: 'PJ', autonomo: 'Autônomo', freela: 'Freela' }[t] || t);
function novaDivida(j, nome, valor, taxa, n) { const parcela = Math.round(parcelaPrice(valor, taxa, n) * 100) / 100; j.dividas.push({ id: Math.random().toString(36).slice(2, 8), nome, saldo: valor, taxa, parcela, rest: n }); return parcela; }

// ---------- utilidades ----------
function mov(j, v, desc, cat, res) {
  v = Math.round(v * 100) / 100; if (!v) return;
  j.dinheiro = Math.round((j.dinheiro + v) * 100) / 100;
  j.extrato.unshift({ ts: Date.now(), desc, valor: Math.round(v), m: j.mes }); j.extrato.length = Math.min(j.extrato.length, 80);
  if (cat) livro(j, cat, v);
  if (res) res.push([desc, v, cat]);
}
// saldos com juros limitados a 100% do principal (como a regra do rotativo de 2024)
function somaD(j, k, v) { j[k] = (j[k] || 0) + v; j[k + 'P'] = (j[k + 'P'] || 0) + v; }
function pagaD(j, k, v) { const s = j[k] || 0; if (s <= 0) return; const f = Math.max(0, (s - v) / s); j[k] = Math.max(0, s - v); j[k + 'P'] = (j[k + 'P'] || 0) * f; if (j[k] < 1) { j[k] = 0; j[k + 'P'] = 0; } }
function jurosD(j, k, taxa) { const s = j[k] || 0, P = j[k + 'P'] || s; if (s <= 0) return 0; const jr = Math.max(0, Math.min(s * taxa, 2 * P - s)); j[k] = s + jr; livro(j, 'juros', -jr); return jr; }
const livro = (j, cat, v) => { j.livro[cat] = Math.round(((j.livro[cat] || 0) + v) * 100) / 100; };
function attr(ctx, j, ef) { const dif = {}; for (const k of ATR) if (ef && ef[k]) { const a = j.attr[k]; j.attr[k] = Math.max(0, Math.min(100, a + ef[k])); dif[k] = j.attr[k] - a; } return dif; }
function perfil(j, p) { for (const k in p || {}) j.perfil[k] = (j.perfil[k] || 0) + p[k]; }
function conceito(ctx, j, id) { if (!id || !CONCEITOS[id] || j.conceitos.includes(id)) return; j.conceitos.push(id); ctx.evento(j.id, { tipo: 'conceito', id }); }
function log(ctx, txt) { const e = ctx.estado; e.log.unshift({ ts: Date.now(), txt }); e.log.length = Math.min(e.log.length, 200); ctx.mudou(); }
const idx = (ctx) => ctx.estado.econ.indice || 1;
const casaDe = (j) => { if (j.v === 4 && j.tab && TABS5[j.tab] && !TABS5[j.tab].v4) return TABS5[j.tab].CASAS[+j.pos] || TABS5[j.tab].CASAS[0]; if (j.v === 4) { const c = CASAS4[+j.pos] || CASAS4[0]; return BAIRRO_V4[c.bairro] ? { ...c, bairro: BAIRRO_V4[c.bairro] } : c; } return (j.v === 3 ? CASAS3 : CASAS2)[+j.pos] || CASAS2[0]; };
const renda = (j) => (j.emprego ? j.emprego.salario : 0) + (j.negocio ? j.negocio.renda : 0) + (j.relacao === 'casado' ? 1900 : 0);
const estudando = (j) => !!(j.educ && j.educ.curso);
const nomes = (j, s, outro) => String(s || '').replace(/\{amigo\}/g, j.identidade.amigo).replace(/\{amiga\}/g, j.identidade.amiga).replace(/\{crush\}/g, j.identidade.crush || 'Alguém especial').replace(/\{irmao\}/g, j.identidade.irmao).replace(/\{outro\}/g, outro || 'Alguém da turma');
function limiteUsado(j) { const c = j.cartao; return c.fatura + c.rotativo + c.parcelas.reduce((s, p) => s + p.saldo, 0); }

// ---------- ciclo mensal ----------
function salario(ctx, j, res) {
  const e = j.emprego; if (!e) { if (j.seguroDesemp > 0) { j.seguroDesemp--; mov(j, Math.min(2424, Math.max(SM, j.ultimoSal * .8 || SM)), 'Seguro-desemprego', 'seguro', res); } return; }
  e.meses = (e.meses || 0) + 1;
  if (e.tipo === 'clt' || e.tipo === 'aprendiz') {
    const s = e.salario; let inss = 0; const faixas = [[1518, .075], [2793.88, .09], [4190.83, .12], [8157.41, .14]]; let ant = 0;
    for (const [lim, al] of faixas) { if (s > ant) inss += (Math.min(s, lim) - ant) * al; ant = lim; }
    const ir = s > 7350 ? (s - 5000) * .15 : 0;
    mov(j, s, `Salário ${e.empresa}`, 'salario', res); mov(j, -inss, 'INSS (desconto em folha)', 'impostos', res); if (ir) mov(j, -ir, 'IR na fonte', 'impostos', res);
    j.fgts = Math.round((j.fgts || 0) + s * (e.tipo === 'aprendiz' ? .02 : .08));
  } else if (e.tipo === 'estagio') mov(j, e.salario, `Bolsa de estágio ${e.empresa}`, 'salario', res);
  else if (e.tipo === 'pj') { mov(j, e.salario, `Nota fiscal ${e.empresa}`, 'salario', res); mov(j, -e.salario * .06, 'Simples Nacional (imposto PJ)', 'impostos', res); }
  else { const fat = ctx.estado.econ.cenario === 'crise' ? .75 : ctx.estado.econ.cenario === 'boom' ? 1.15 : 1; mov(j, Math.max(0, e.salario * fat * (1 + rf(-e.var, e.var))), `${e.cargo}`, 'extra', res); j.informal = (j.informal || 0) + e.salario; }
}
function mes(ctx, j, res) {
  j.mes++; const I = idx(ctx), econ = ctx.estado.econ;
  // inflação do mês
  econ._m = econ._m || 0;
  // juros que correm sobre dívidas antigas
  jurosD(j, 'cheque', .08); jurosD(j, 'atrasado', .03);
  // entradas
  salario(ctx, j, res);
  if (j.negocio) { const f = econ.cenario === 'crise' ? .7 : econ.cenario === 'boom' ? 1.2 : 1; mov(j, j.negocio.renda * f * rf(.35, 1.5), `Lucro: ${j.negocio.nome}`, 'extra', res); if (!j.mei) j.informal = (j.informal || 0) + j.negocio.renda; }
  if (j.mei) mov(j, -81 * I, 'DAS do MEI', 'impostos', res);
  if (j.creator && j.seguidores >= 1000) { const v = j.seguidores / 1000 * 22 * rf(.1, 2.1); mov(j, v, 'Monetização e publis', 'extra', res); j.informal = (j.informal || 0) + v; }
  if (j.relacao === 'casado') mov(j, 1900 * I, 'Salário do(a) parceiro(a) (parte da casa)', 'familia', res);
  for (const r of j.rendas) if (r.meses > 0) { r.meses--; mov(j, r.v, r.nome, r.v > 0 ? 'extra' : 'outros', res); }
  j.rendas = j.rendas.filter(r => r.meses > 0);
  // sem renda nenhuma: bicos aparecem (informal)
  const temRenda = !!(j.emprego || j.negocio || j.seguroDesemp > 0 || j.relacao === 'casado' || (j.creator && j.seguidores >= 1000));
  if (!temRenda) { const b = Math.round(rf(350, 800) * I); mov(j, b, 'Bicos (diária, entrega, ajudante)', 'extra', res); j.informal = (j.informal || 0) + b; }
  // custos fixos
  const m = MORADIAS[j.moradia] || (j.moradia === 'propria' || j.moradia === 'aluguel4' ? { nome: '', custo: 0 } : MORADIAS.pais); // v4: aluguel e casa própria são cobrados no logica4
  if (j.moradia === 'financiado') mov(j, -260 * I, 'Condomínio e IPTU', 'moradia', res);
  else if (j.moradia !== 'pais' || temRenda) mov(j, -m.custo * I * (j.moradia === 'pais' ? 1 : j.fatorAluguel), j.moradia === 'pais' ? 'Ajuda em casa' : `Aluguel: ${m.nome}`, 'moradia', res);
  if (j.moradia !== 'pais') {
    const pessoas = (j.relacao === 'casado' ? 1 : 0) + (j.filhos || 0) * .6;
    for (const c of CONTAS) { let v = c.base + (c.porPessoa || 0) * pessoas; if (c.id === 'transporte' && j.itens.bike) v = 80; if (c.id === 'transporte' && j.carro && j.carro.forma !== 'bike') v = 0; mov(j, -v * I, c.nome, c.id === 'mercado' ? 'mercado' : c.id === 'transporte' ? 'transporte' : 'contas', res); }
  } else { mov(j, -45 * I, 'Plano do celular', 'contas', res); if (temRenda) { if (!(j.carro && j.carro.forma !== 'bike')) mov(j, -(j.itens.bike || j.carro ? 60 : 180) * I, 'Transporte', 'transporte', res); mov(j, -150 * I, 'Lanche, saídas e besteiras', 'outros', res); } }
  if (j.filhos > 0) mov(j, -CUSTO_FILHO * I * j.filhos, `Filhos (${j.filhos}): fralda, creche, roupa, remédio`, 'filhos', res);
  for (const s of j.assin) mov(j, -s.v, s.nome, s.id === 'escola' ? 'filhos' : s.id === 'saude' || s.id === 'terapia' ? 'saude' : 'assinaturas', res);
  // estudos
  const cu = j.educ.curso;
  if (cu) { cu.mesesCursados = (cu.mesesCursados || 0) + 1; let v = cu.mens || 0; if (cu.desc && cu.mesesCursados <= (cu.descMeses || 0)) v *= (1 - cu.desc);
    if (cu.via === 'fies') { j.educ.fiesSaldo += cu.mensCheia || 0; mov(j, -60, 'FIES: coparticipação', 'educacao', res); }
    else if (v > 0) mov(j, -v, `Mensalidade ${cu.inst}${cu.desc && cu.mesesCursados === (cu.descMeses || 0) + 1 ? ' (acabou o desconto!)' : ''}`, 'educacao', res); }
  // dívidas parceladas
  for (const d of j.dividas) {
    if (d.rest <= 0) continue; if (d.sac) d.parcela = Math.round((d.amort + d.saldo * d.taxa) * 100) / 100; const jr = d.saldo * d.taxa; d.saldo = Math.max(0, d.saldo + jr - d.parcela); d.rest--; livro(j, 'juros', -jr);
    if (j.dinheiro >= d.parcela) mov(j, -d.parcela, `Parcela ${d.nome}`, null, res); else { somaD(j, 'atrasado', d.parcela); res.push([`Parcela ${d.nome} ATRASADA`, 0, null]); j._atrasouMes = 1; conceito(ctx, j, 'nomesujo'); }
    if (d.rest <= 0) d.saldo = 0;
  }
  j.dividas = j.dividas.filter(d => d.rest > 0);
  // cartão de crédito
  const c = j.cartao;
  if (c.fatura > 0 || c.rotativo > 0 || c.parcelas.length) {
    const rotP = c.rotativoP || c.rotativo; const jrRot = Math.max(0, Math.min(c.rotativo * .14, 2 * rotP - c.rotativo)); livro(j, 'juros', -jrRot); let fat = c.fatura + c.rotativo + jrRot;
    for (const p of c.parcelas) { const jr = p.saldo * p.taxa; p.saldo = Math.max(0, p.saldo + jr - p.parcela); p.rest--; livro(j, 'juros', -jr); fat += p.parcela; if (p.rest <= 0) p.saldo = 0; }
    c.parcelas = c.parcelas.filter(p => p.rest > 0);
    const minimo = fat * .15, disp = Math.max(0, j.dinheiro);
    const paga = Math.min(disp, c.modo === 'minimo' ? minimo : fat);
    if (paga > 0) mov(j, -paga, 'Pagamento da fatura do cartão', null, res);
    const novoRot = Math.max(0, fat - paga); c.rotativoP = novoRot > 0 ? Math.min(novoRot, (c.rotativo > 0 ? Math.min(rotP, novoRot) : 0) + Math.max(0, novoRot - c.rotativo - jrRot)) : 0; c.rotativo = novoRot; c.fatura = 0;
    if (c.rotativo > 1) { conceito(ctx, j, 'rotativo'); j.score -= 25; res.push([`Rotativo do cartão: ${brl(c.rotativo)} a 14% ao mês`, 0, null]); }
    if (paga + 1 < minimo) j._atrasouMes = 1;
  }
  // cheque especial / pagamentos atrasados
  if (j.dinheiro < 0) { const lim = Math.max(800, renda(j)), cabe = Math.max(0, Math.min(-j.dinheiro, lim - j.cheque)); if (cabe > 0) { somaD(j, 'cheque', cabe); res.push([`Cheque especial: ${brl(cabe)} a 8% ao mês`, 0, null]); conceito(ctx, j, 'juros'); }
    const resto = -j.dinheiro - cabe; if (resto > 0) { somaD(j, 'atrasado', resto); j._atrasouMes = 1; res.push([`Contas sem pagar: ${brl(resto)}`, 0, null]); } j.dinheiro = 0; }
  else { if (j.cheque > 0) { const p = Math.min(j.dinheiro, j.cheque); pagaD(j, 'cheque', p); mov(j, -p, 'Cobertura do cheque especial', null, res); }
    if (j.atrasado > 0 && j.dinheiro > 0) { const p = Math.min(j.dinheiro, j.atrasado); pagaD(j, 'atrasado', p); mov(j, -p, 'Pagamento de contas atrasadas', null, res); } }
  // investimentos
  const iv = j.inv; const cdbM = econ.selic / 100 / 12, poupM = econ.selic > 8.5 ? .005 : econ.selic / 100 / 12 * .7;
  if (iv.cdb > 0) { const g = iv.cdb * cdbM * .825; iv.cdb += g; livro(j, 'rendimentos', g); }
  if (iv.poup > 0) { const g = iv.poup * poupM; iv.poup += g; livro(j, 'rendimentos', g); }
  if (iv.aporte > 0 && j.dinheiro >= iv.aporte + 150) { iv.cdb += iv.aporte; mov(j, -iv.aporte, 'Aporte automático no CDB', null, res); }
  // score e negativação
  if (j.cheque > 0) j.score -= 10;
  if (j._atrasouMes || j.atrasado > 0) { j.atrasos++; j.score -= 60; } else { j.atrasos = 0; j.score += (c.limite || j.dividas.length) ? 9 : 3; }
  delete j._atrasouMes;
  if (j.atrasos >= 3 && !j.negativado) { j.negativado = true; j.score = Math.min(j.score, 250); ctx.evento(j.id, { tipo: 'sms', de: 'SPC-VICE', txt: `Aviso: seu CPF foi incluído no cadastro de inadimplentes por dívida em atraso. Regularize para limpar seu nome.` }); log(ctx, `${j.nome} ficou com o nome negativado`); }
  if (j.negativado && j.atrasado <= 0 && j.cheque <= 0 && j.cartao.rotativo <= 0) { j.negativado = false; j.atrasos = 0; ctx.evento(j.id, { tipo: 'sms', de: 'SPC-VICE', txt: 'Seu nome foi retirado do cadastro de inadimplentes.' }); }
  j.score = Math.max(0, Math.min(1000, Math.round(j.score)));
}
function custoMensal(ctx, j) { const I = idx(ctx); let v = (MORADIAS[j.moradia] || MORADIAS.pais).custo * I; if (j.moradia !== 'pais') v += CONTAS.reduce((s, c) => s + c.base, 0) * I; else v += 375 * I; v += (j.filhos || 0) * CUSTO_FILHO * I + j.assin.reduce((s, a) => s + a.v, 0); return Math.round(v); }

// ---------- uma jogada (3 meses) ----------
function trimestre(ctx, j) {
  const res = [];
  const din0 = j.dinheiro, pl0 = patrimonio(j);
  for (let k = 0; k < MESES_POR_JOGADA; k++) mes(ctx, j, res);
  const e = j.emprego, econ = ctx.estado.econ, msgs = [];
  // carreira
  if (e) {
    if (e.meses >= 12 && e.meses % 12 < 3 && (e.tipo === 'clt' || e.tipo === 'aprendiz')) { const r = Math.max(0, (idx(ctx) / (e.idxReaj || 1) - 1) * .8); if (r > .001) { e.salario = Math.round(e.salario * (1 + r)); e.idxReaj = idx(ctx); msgs.push(`Reajuste anual: +${(r * 100).toFixed(1)}%. A inflação do período foi maior.`); conceito(ctx, j, 'inflacao'); } }
    if (e.meses >= 12 && j.attr.rep >= 45 && Math.random() < .25 && e.tipo !== 'freela') { e.salario = Math.round(e.salario * 1.12); msgs.push(`Promoção! Novo salário: ${brl(e.salario)}.`); attr(ctx, j, { fel: 5, rep: 2 }); ctx.evento(j.id, { tipo: 'email', de: `RH ${e.empresa}`, titulo: 'Parabéns pela promoção', texto: `Olá, ${j.nome.split(' ')[0]}.\n\nSeu desempenho foi reconhecido. A partir deste mês seu salário passa a ser ${brl(e.salario)}.\n\nEquipe de Pessoas` }); }
    const pDem = (econ.cenario === 'crise' ? .14 : econ.cenario === 'boom' ? .02 : .04) + (j.attr.rep < 25 ? .05 : 0);
    if ((e.tipo === 'clt' || e.tipo === 'pj') && Math.random() < pDem) { demitir(ctx, j, msgs); }
    if (e.tipo === 'estagio' && !estudando(j)) { msgs.push('Seu estágio acabou: estágio exige estar estudando.'); sairEmprego(ctx, j); }
  }
  // estudos
  const cu = j.educ.curso;
  if (cu) { attr(ctx, j, { est: 3, fel: -1 }); if (e && !cu.ead && e.tipo !== 'estagio') attr(ctx, j, { sau: -2 }); cu.meses -= MESES_POR_JOGADA;
    if (cu.meses <= 0) { j.educ.formado.push(cu.tipo === 'tecnico' ? 'técnico' : 'superior'); j.educ.curso = null; attr(ctx, j, { est: 10, rep: 6, fel: 8 }); msgs.push(`Formatura! ${cu.nome}.`);
      ctx.evento(j.id, { tipo: 'push', app: cu.inst, titulo: 'Diploma disponível', texto: `Você concluiu ${cu.nome}.` }); log(ctx, `${j.nome} se formou: ${cu.nome}`);
      if (cu.via === 'fies' && j.educ.fiesSaldo > 0) { novaDivida(j, 'FIES', j.educ.fiesSaldo, 0, 72); msgs.push(`Começam as parcelas do FIES: ${brl(j.educ.fiesSaldo / 72)} por mês por 6 anos.`); conceito(ctx, j, 'fies'); j.educ.fiesSaldo = 0; }
      if (j.emprego && Math.random() < .5) { j.emprego.salario = Math.round(j.emprego.salario * 1.15); msgs.push('Com o diploma, seu salário subiu 15%.'); } } }
  // despejo: aluguel atrasado demais
  if (j.atrasado > (MORADIAS[j.moradia] || MORADIAS.pais).custo * idx(ctx) * 3 && ['kitnet', 'apto', 'republica', 'financiado'].includes(j.moradia)) {
    if (j.moradia === 'financiado') { j.dividas = j.dividas.filter(d => d.nome !== 'Financiamento imobiliário'); j.imovel = 0; msgs.push('O banco retomou o apartamento por falta de pagamento.'); }
    else msgs.push('Despejo: com o aluguel atrasado, você voltou para a casa dos pais.');
    j.moradia = 'pais'; attr(ctx, j, { fel: -8, rep: -3 }); log(ctx, `${j.nome} perdeu a moradia por dívida`); ctx.evento(j.id, { tipo: 'sms', de: 'Imobiliária Lar Vice', txt: 'Comunicamos o encerramento do contrato por inadimplência. Favor desocupar o imóvel.' }); }
  // sem emprego: o Vice Empregos manda vagas
  if (!j.emprego && j.mes > 3 && Math.random() < .45 && !j.fila.some(c => c.tipo === 'vaga')) { const cv = cartaVagas(ctx, j); cv.tit = 'Vice Empregos: vagas para você'; ctx._depois = () => enfileirar(ctx, j, cv); }
  // vida
  if (j.filhos > 0) attr(ctx, j, { fel: 1, sau: -1 });
  if (j.relacao !== 'solteiro') attr(ctx, j, { fel: 1 });
  const dv = dividaTotal(j), rm = Math.max(1, renda(j));
  if (dv > rm * 3) { attr(ctx, j, { fel: -3, sau: -2 }); msgs.push('As dívidas estão tirando seu sono.'); }
  if (investido(j) >= custoMensal(ctx, j) * 3) attr(ctx, j, { fel: 2 });
  if (j.itens.notebook && cu) attr(ctx, j, { est: 1 });
  // entregas de compras internacionais
  for (const en of j.entregas) if (en.chega <= j.mes) { const p = PRODUTOS.find(x => x.id === en.prod); if (p) { attr(ctx, j, p.ef); usar(ctx, j, p); } ctx.evento(j.id, { tipo: 'push', app: en.loja, titulo: 'Pedido entregue', texto: `${en.nome} chegou.` }); }
  j.entregas = j.entregas.filter(en => en.chega > j.mes);
  j.custoMes = custoMensal(ctx, j);
  const pl = patrimonio(j);
  j.hist.push({ m: j.mes, din: Math.round(j.dinheiro), pl, div: dividaTotal(j), inv: investido(j), sc: j.score, fel: j.attr.fel });
  if (j.hist.length > 60) j.hist.shift();
  // resumo por categoria
  const porCat = {}; for (const [d, v, cat] of res) { if (!v) continue; const k = cat || 'transf'; porCat[k] = (porCat[k] || 0) + v; }
  return { linhas: res.filter(r => !r[1]).map(r => r[0]).slice(0, 6), porCat, saldoAntes: Math.round(din0), saldoDepois: Math.round(j.dinheiro), plAntes: pl0, pl, msgs };
}
function sairEmprego(ctx, j) { if (!j.emprego) return; if (j.ctps[0] && !j.ctps[0].saida) j.ctps[0].saida = `Mês ${j.mes}`; j.ultimoSal = j.emprego.salario; j.emprego = null; ctx.sujo(j); }
function demitir(ctx, j, msgs) {
  const e = j.emprego; if (!e) return; const clt = e.tipo === 'clt';
  sairEmprego(ctx, j); attr(ctx, j, { fel: -8 });
  if (clt) { const f = Math.round(j.fgts * 1.4); if (f > 0) mov(j, f, 'FGTS + multa de 40% (demissão sem justa causa)', 'seguro'); mov(j, e.salario, 'Verbas rescisórias', 'seguro'); j.fgts = 0;
    if (e.meses >= 12) { j.seguroDesemp = 4; msgs.push('Você foi demitido(a). Sacou o FGTS e tem direito a 4 parcelas de seguro-desemprego.'); conceito(ctx, j, 'seguro'); } else msgs.push('Você foi demitido(a) antes de 12 meses: sem seguro-desemprego.'); }
  else msgs.push('O contrato PJ foi encerrado. PJ não tem aviso prévio nem seguro-desemprego.');
  ctx.evento(j.id, { tipo: 'email', de: `RH ${e.empresa}`, titulo: 'Comunicado de desligamento', texto: `Prezado(a) ${j.nome},\n\nInformamos o encerramento do seu contrato. Agradecemos pela dedicação.\n\nDepartamento Pessoal` });
  log(ctx, `${j.nome} foi desligado(a) de ${e.empresa}`);
}
function contratar(ctx, j, v) {
  if (j.emprego) sairEmprego(ctx, j);
  const sal = Math.round(v.sal * idx(ctx));
  j.emprego = { cargo: v.cargo, empresa: v.emp, salario: sal, tipo: v.tipo, vaga: v.id, var: v.var || 0, desde: j.mes, meses: 0, idxReaj: idx(ctx) };
  j.ctps.unshift({ empresa: v.emp, cargo: v.cargo, salario: sal, entrada: `Mês ${j.mes}`, saida: null, tipo: tipoCtps(v.tipo) }); j.seguroDesemp = 0;
  conceito(ctx, j, v.c); log(ctx, `${j.nome} contratado(a): ${v.cargo} (${v.emp})`); ctx.sujo(j);
}

// ---------- cartas e casas ----------
function prox(ctx) { ctx.estado.seqCarta = (ctx.estado.seqCarta || 0) + 1; ctx.mudou(); return ctx.estado.seqCarta; }
function enfileirar(ctx, j, carta) { carta.id = carta.id || 'x'; carta.uid = prox(ctx); carta.m = j.mes; if (!j.pendente) j.pendente = carta; else j.fila.push(carta); ctx.sujo(j); ctx.evento(j.id, { tipo: 'carta2', uid: carta.uid, tit: carta.tit }); }
function cartaDeck(ctx, j, deck, bairro, outro) {
  let lista = (CARTAS[deck] || []).filter(c => okCarta(j, c));
  if (bairro) { const b = lista.filter(c => c.b === bairro); if (b.length) lista = b; }
  const novas = lista.filter(c => !(j.vistas || []).includes(c.id)); if (novas.length) lista = novas;
  if (!lista.length) return null;
  const c = lista[rnd(lista.length)]; j.vistas = [...(j.vistas || []), c.id].slice(-50);
  return { ...JSON.parse(JSON.stringify(c)), tipo: deck, tit: nomes(j, c.tit, outro), txt: nomes(j, c.txt, outro), op: c.op.map(o => ({ ...o, r: nomes(j, o.r, outro) })) };
}
function okCarta(j, c) {
  const rq = c.op[0].x && c.op[0].x.requer; if (rq) { if (rq.estudando && !estudando(j)) return false; if (rq.filhos && !(j.filhos > 0)) return false; if (rq.relacao && j.relacao === 'solteiro') return false; }
  const so = c.op[0].x && c.op[0].x.soMoradia; if (so && !so.includes(j.moradia)) return false;
  if (c.id === 'c-hora-extra' && !j.emprego) return false; if (c.id === 'b-renegocia' && !j.negativado && !j.atrasado) return false; if (c.id === 'b-cartao' && j.cartao.limite) return false;
  if (c.id === 'i-demissao' && !(j.emprego && j.emprego.tipo === 'clt')) return false; if (c.id === 'v-crush' && j.relacao !== 'solteiro') return false;
  if (c.id === 'f-morar' && j.relacao !== 'namorando') return false; if (c.id === 'f-casamento-festa' && j.relacao !== 'namorando') return false;
  if (c.id === 'f-surpresa' && (j.relacao === 'solteiro' || j.filhos >= 2)) return false; if (c.id === 'f-filho' && j.relacao !== 'casado') return false;
  if ((c.id === 's-publi' || c.id === 's-algoritmo') && j.seguidores < 800) return false;
  return true;
}
async function outroNome(ctx, j) { const o = Object.entries(ctx.estado.pub).filter(([id, p]) => id !== j.id && p.st === 'ok' && !p.rm); return o.length ? o[rnd(o.length)][1].n : null; }
function precoEm(ctx, j, p, loja) {
  const b = BAIRRO[casaDe(j).bairro]; const desc = ctx.estado.econ.desconto || 0;
  const fat = { shopii: .85, aliexpresso: .6, xein: .7, olex: .55, mercadolivro: 1, amazonas: 1, ifomi: 1 }[loja.id] || 1;
  return Math.round(p.preco * fat * (b ? b.preco : 1) * idx(ctx) * (1 - desc) * 100) / 100;
}
export function orcamento(ctx, j, prodId, lojaId, pag, n = 1) {
  const p = PRODUTOS.find(x => x.id === prodId), l = LOJAS.find(x => x.id === lojaId);
  if (!p || !l || !p.lojas.includes(l.id)) throw erro('Produto indisponível nessa loja');
  const base = precoEm(ctx, j, p, l); let frete = l.gratisAcima && base >= l.gratisAcima ? 0 : (l.frete || 0); if (l.taxa) frete += l.taxa;
  let imposto = 0; if (l.importado) { const ii = base * (base > 280 ? .6 : .2); imposto = Math.round((ii + (base + ii) * .17) * 100) / 100; }
  let total = base + frete + imposto; if (pag === 'pix' && l.id !== 'ifomi') total *= .95; if (pag === 'parcelado' && l.juros === 0) total *= 1.08;
  return { p, l, base, frete, imposto, total: Math.round(total * 100) / 100, n: pag === 'parcelado' ? Math.max(2, Math.min(12, +n || 10)) : 1, taxa: pag === 'parcelado' ? (l.juros || 0) : 0 };
}
function cobrarCartao(ctx, j, valor, nome, n, taxa, cat) {
  const c = j.cartao; if (!c.limite) throw erro('Você não tem cartão de crédito. Peça um no app do banco.');
  if (j.negativado) throw erro('Cartão bloqueado: nome negativado.');
  if (limiteUsado(j) + valor > c.limite + .5) throw erro(`Limite insuficiente. Disponível: ${brl(c.limite - limiteUsado(j))}`);
  if (n > 1) { const parcela = Math.round(parcelaPrice(valor, taxa, n) * 100) / 100; c.parcelas.push({ nome, saldo: valor, taxa, parcela, rest: n }); conceito(ctx, j, 'parcelamento'); }
  else c.fatura += valor;
  livro(j, cat || 'compras', -valor); j.extrato.unshift({ ts: Date.now(), desc: `Cartão: ${nome}${n > 1 ? ` (${n}x)` : ''}`, valor: 0, cartao: Math.round(valor), m: j.mes });
}
function usar(ctx, j, p) {
  if (p.u) j.itens[p.u] = true;
  if (p.u === 'celular') { j.defeitos = []; ctx.evento(j.id, { tipo: 'consertar' }); }
  if (p.assin) j.assin.push({ id: p.id, nome: p.assin.nome, v: p.assin.v });
}
function comprar(ctx, j, prodId, lojaId, pag, n) {
  const o = orcamento(ctx, j, prodId, lojaId, pag, n); const { p, l } = o;
  const nome = `${p.nome} (${l.nome})`;
  if (pag === 'pix' || pag === 'debito') { if (j.dinheiro < o.total) throw erro('Saldo insuficiente'); mov(j, -o.total, nome, l.id === 'ifomi' ? 'delivery' : 'compras'); }
  else cobrarCartao(ctx, j, o.total, nome, o.n, o.taxa, l.id === 'ifomi' ? 'delivery' : 'compras');
  j.compras++; perfil(j, { imp: p.imp || 0 }); if (o.imposto) conceito(ctx, j, 'importacao');
  let msg = `Compra aprovada: ${nome} por ${brl(o.total)}${o.n > 1 ? ` em ${o.n}x de ${brl(parcelaPrice(o.total, o.taxa, o.n))}` : ''}.`;
  if (Math.random() < (l.risco || 0)) { if (l.id === 'olex') { msg = 'O vendedor recebeu e sumiu. Golpe clássico de marketplace de usados.'; j.golpes.caiu++; livro(j, 'golpes', 0); conceito(ctx, j, 'golpe'); }
    else { msg += ' O vendedor não enviou o produto. A garantia da loja devolveu metade.'; mov(j, o.total / 2, 'Reembolso parcial', 'compras'); } }
  else if (l.prazo) { j.entregas.push({ prod: p.id, nome: p.nome, loja: l.nome, chega: j.mes + l.prazo * MESES_POR_JOGADA }); msg += ` Chega em cerca de ${l.prazo * 3} meses (jogadas: ${l.prazo}).`; }
  else { attr(ctx, j, p.ef); usar(ctx, j, p); }
  ctx.sujo(j); return { msg, total: o.total };
}

function cartaLoja(ctx, j) {
  const lojas = LOJAS.filter(l => l.tipo !== 'aposta');
  const l = lojas[rnd(lojas.length)]; const prods = PRODUTOS.filter(p => p.lojas.includes(l.id)); const p = prods[rnd(prods.length)];
  const o = orcamento(ctx, j, p.id, l.id, 'pix'); const op = orcamento(ctx, j, p.id, l.id, 'parcelado', 10);
  const black = ctx.estado.econ.cenario === 'blackfriday';
  return { tipo: 'loja', tit: `${l.nome}: ${black ? 'BLACK FRIDAY' : 'oferta relâmpago'}`, txt: `${p.nome}${p.txt ? ' — ' + p.txt : ''}. Termina em 00:14:59. ${l.importado ? 'Produto importado: imposto e ICMS no checkout.' : ''}`, loja: l.id, c: 'consumo',
    op: [{ t: `Comprar no Pix: ${brl(o.total)}`, x: { comprar: { p: p.id, l: l.id, pag: 'pix' } }, p: { imp: 2 } },
         { t: `Parcelar em 10x de ${brl(parcelaPrice(op.total, op.taxa, 10))}`, x: { comprar: { p: p.id, l: l.id, pag: 'parcelado', n: 10 } }, p: { imp: 2 } },
         { t: 'Coloco no carrinho e espero 24h', r: 'No outro dia, você nem lembrava mais.', p: { pou: 2, pla: 1 } }] };
}
function cartaVagas(ctx, j) {
  const el = VAGAS.filter(v => !j.emprego || v.id !== j.emprego.vaga); const out = [];
  while (out.length < 3 && el.length) out.push(el.splice(rnd(el.length), 1)[0]);
  return { tipo: 'vaga', tit: 'Vagas abertas no Vice Empregos', txt: 'Três vagas combinam com você. Escolha uma para se candidatar (entrevista na hora) ou siga.', c: 'clt',
    op: [...out.map(v => ({ t: `${v.cargo} · ${v.emp} · ${brl(v.sal * idx(ctx))} (${tipoCtps(v.tipo)})`, x: { candidatar: v.id } })), { t: 'Agora não', r: 'Vagas salvas no app Vice Empregos.' }] };
}
function cartaEntrevista(j, v) {
  return { tipo: 'entrevista', tit: `Entrevista: ${v.cargo}`, txt: `${v.emp}. A recrutadora sorri e pergunta: "${v.q.t}"`, op: v.q.op.map(([t, pts]) => ({ t, x: { entrevista: { vaga: v.id, pts } } })) };
}
function reqVaga(j, v) {
  const r = v.req || {}; if (r.estudando && !estudando(j)) return 'Essa vaga exige estar estudando (faculdade ou técnico).';
  if (r.curso === 'superior' && !j.educ.formado.includes('superior')) return 'Essa vaga exige curso superior completo.';
  if (r.curso === 'tecnico' && !j.educ.formado.length) return 'Essa vaga exige curso técnico ou superior completo.';
  if (r.est && j.attr.est < r.est) return `Essa vaga pede Estudo ${r.est} ou mais.`; return null;
}
function cartaEnem(ctx, j) {
  return { tipo: 'enem', tit: 'Enem 2026', txt: 'Dois domingos de prova. A inscrição é gratuita para quem estudou em escola pública. A nota abre portas para SiSU, ProUni e FIES.', c: 'enem',
    op: [{ t: 'Faço a prova', x: { enem: 1 }, p: { pla: 1 } }, { t: 'Não vou fazer', r: 'Fica para o ano que vem.', p: { cau: 1 } }] };
}
function rendaPC(j) { return (RENDA_PC[j.arquetipo] || 1.5); }
function opcoesFaculdade(ctx, j) {
  const n = j.educ.enem; const ops = [];
  if (n != null) for (const s of SISU) ops.push({ t: `SiSU: ${s.nome} (${s.inst}) · corte ${s.corte} ${n >= s.corte ? '✓' : '✗'}`, x: { matricular: { id: s.id, via: 'sisu' } } });
  const rpc = rendaPC(j);
  if (n != null && n >= 450 && rpc <= 3) for (const p of PARTICULARES.filter(p => !p.ead)) ops.push({ t: `ProUni ${rpc <= 1.5 ? 'integral' : 'parcial 50%'}: ${p.nome} (${p.inst})`, x: { matricular: { id: p.id, via: 'prouni' } } });
  if (n != null && n >= 450) ops.push({ t: `FIES: ${PARTICULARES[2].nome} (${PARTICULARES[2].inst}), paga depois de formado`, x: { matricular: { id: PARTICULARES[2].id, via: 'fies' } } });
  for (const p of PARTICULARES) ops.push({ t: `Particular: ${p.nome} · ${brl(p.mens)}/mês${p.desc ? ` (${p.desc * 100}% off nos ${p.descMeses} primeiros meses)` : ''}`, x: { matricular: { id: p.id, via: 'paga' } } });
  for (const t of TECNICOS) ops.push({ t: `Técnico: ${t.nome} · ${t.mens ? brl(t.mens) + '/mês' : 'gratuito'}`, x: { matricular: { id: t.id, via: 'tecnico' } } });
  return ops;
}
function cartaFaculdade(ctx, j) {
  const n = j.educ.enem;
  return { tipo: 'faculdade', tit: 'SiSU, ProUni, FIES ou particular?', txt: n != null ? `Sua nota no Enem: ${n}. Renda familiar por pessoa: ${rendaPC(j).toLocaleString('pt-BR')} salário mínimo. Escolha seu caminho.` : 'Você não fez o Enem: sem SiSU, ProUni e FIES. Ainda dá para particular ou técnico.', c: n != null ? 'sisu' : 'particular',
    op: [...(estudando(j) ? [] : opcoesFaculdade(ctx, j)), { t: estudando(j) ? `Continuo no meu curso (${j.educ.curso.nome})` : 'Agora não, foco no trabalho', r: 'Decisão tomada.' }] };
}
function cartaEducacao(ctx, j) {
  if (estudando(j)) return { tipo: 'educacao', tit: 'Semana de provas', txt: `Provas do curso ${j.educ.curso.nome}.`, op: [{ t: 'Estudo a semana toda', r: 'Notas boas.', ef: { est: 5, fel: -2, sau: -1 }, p: { pla: 1 } }, { t: 'Estudo na véspera', r: 'Passou raspando.', ef: { est: 1 } }, { t: 'Tranco o curso', x: { trancar: 1 }, r: 'Curso trancado.', p: { imp: 1 } }] };
  return { tipo: 'educacao', tit: 'Feira de cursos', txt: 'Estandes de técnicos gratuitos, EAD e faculdades. "Matrícula hoje sai com 50% de desconto!"', c: 'tecnico', op: [...opcoesFaculdade(ctx, j).filter(o => o.x.matricular.via !== 'sisu' && o.x.matricular.via !== 'prouni'), { t: 'Só pego os panfletos', r: 'Ok.' }] };
}
function cartaMoradia(ctx, j) {
  const b = BAIRRO[casaDe(j).bairro]; const I = idx(ctx);
  const ops = Object.entries(MORADIAS).filter(([id]) => id !== j.moradia).map(([id, m]) => ({ t: id === 'financiado' ? `Financiar apartamento (entrada ${brl(38000 * I)})` : id === 'pais' ? 'Voltar para a casa dos pais' : `${m.nome}: ${brl(m.custo * I * b.aluguel)}/mês + caução`, x: { mudar: id } }));
  return { tipo: 'moradia', tit: `Moradia · ${b.nome}`, txt: `Hoje você mora em: ${(MORADIAS[j.moradia] || {}).nome}. ${b.resumo}`, c: 'aluguel', op: [...ops, { t: 'Fico onde estou', r: 'Sem mudança.' }] };
}
function cartaImposto(ctx, j) {
  const inf = Math.round(j.informal || 0); j.informal = 0;
  if (j.emprego && j.emprego.tipo === 'clt' && inf < 1000) { const rest = 80 + rnd(400); return { tipo: 'imposto', tit: 'Declaração do Imposto de Renda', txt: 'Você declarou seus rendimentos de CLT.', c: 'imposto', op: [{ t: 'Ver resultado', d: rest, r: `Restituição de ${brl(rest)} caiu na conta.` }] }; }
  if (inf < 1000) return { tipo: 'imposto', tit: 'Leão', txt: 'Sua renda ficou abaixo da faixa de declaração. Nada a pagar.', c: 'imposto', op: [{ t: 'Ok', r: 'Nada a declarar.' }] };
  return { tipo: 'imposto', tit: 'O Leão chegou', txt: `Você recebeu cerca de ${brl(inf)} de renda informal (freela, redes, negócio) no período.`, c: 'imposto',
    op: [{ t: `Declaro e pago (${brl(inf * .05)})`, d: -inf * .05, cat: 'impostos', r: 'Tudo certo com a Receita.', p: { pla: 1 } }, { t: 'Não declaro', x: { malha: Math.round(inf * .12) }, r: 'Por enquanto, nada aconteceu...', p: { ris: 2 } }] };
}
function cartaPergunta(ctx, j, set) {
  if (ctx.semPerfil2) return null; // v5 Logística: perguntas de vida pessoal não entram
  const q = (PERGUNTAS[set] || []).find(q => j.respostas[q.id] === undefined); if (!q) return null;
  return { tipo: 'pergunta', tit: set === 'inicio' ? 'Antes de começar' : set === 'fim' ? 'Olhando para trás' : 'Uma pausa para pensar', txt: q.t, q: q.id, op: q.op.map(o => ({ t: o.t, p: o.p, r: 'Resposta registrada.' })) };
}
async function cair(ctx, j, casa) {
  const b = casa.bairro; const out = {}; let c = null;
  switch (casa.tipo) {
    case 'carta': c = cartaDeck(ctx, j, 'carta', b); break;
    case 'vida': c = cartaDeck(ctx, j, 'vida', null, await outroNome(ctx, j)); break;
    case 'familia': c = cartaDeck(ctx, j, 'familia') || cartaDeck(ctx, j, 'vida', null, await outroNome(ctx, j)); break;
    case 'imprevisto': case 'banco': case 'golpe': case 'aposta': case 'empreender': c = cartaDeck(ctx, j, casa.tipo) || cartaDeck(ctx, j, 'carta', b); break;
    case 'social': c = cartaDeck(ctx, j, 'social') || cartaDeck(ctx, j, 'carta', b); break;
    case 'loja': c = cartaLoja(ctx, j); break;
    case 'vaga': c = cartaVagas(ctx, j); break;
    case 'educacao': c = cartaEducacao(ctx, j); break;
    case 'enem': if (j.educ.enem == null) c = cartaEnem(ctx, j); break;
    case 'faculdade': c = cartaFaculdade(ctx, j); break;
    case 'moradia': c = cartaMoradia(ctx, j); break;
    case 'imposto': c = cartaImposto(ctx, j); break;
    case 'pergunta': c = cartaPergunta(ctx, j, +casa.n >= 90 ? 'fim' : 'meio') || cartaDeck(ctx, j, 'carta', b); break;
    case 'descanso': attr(ctx, j, { sau: 6, fel: 5 }); out.msg = 'Descanso: um fim de semana sem gastar nada. +Saúde +Felicidade.'; break;
    case 'final': if (!j.chegou) { j.chegou = true; j.ordemChegada = ++ctx.estado.chegadas; log(ctx, `${j.nome} chegou à Ilha da Liberdade (${j.ordemChegada}º)`);
        if (!ctx.semPerfil2) for (const q of PERGUNTAS.fim) if (j.respostas[q.id] === undefined) enfileirar(ctx, j, { tipo: 'pergunta', tit: 'Olhando para trás', txt: q.t, q: q.id, op: q.op.map(o => ({ t: o.t, p: o.p, r: 'Resposta registrada.' })) });
        ctx.evento(j.id, { tipo: 'fimJogo' }); ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Chegada', resposta: `Chegou à Ilha da Liberdade com patrimônio de ${brl(patrimonio(j))}` }); }
      break;
  }
  if (c) enfileirar(ctx, j, c);
  return out;
}

// ---------- decisão ----------
function aplicarX(ctx, j, x, o, msgs) {
  if (!x) return;
  if (x.parcelar) { try { cobrarCartao(ctx, j, x.parcelar.v, o.t, x.parcelar.n, .0299, 'compras'); } catch { novaDivida(j, 'Crediário da loja', x.parcelar.v, .045, x.parcelar.n); livro(j, 'compras', -x.parcelar.v); msgs.push('Sem cartão disponível: virou crediário da loja (4,5% ao mês).'); conceito(ctx, j, 'parcelamento'); } }
  if (x.divida) { const pr = Math.round(x.divida.v / 1.5); novaDivida(j, x.divida.nome, pr, .032, x.divida.n); livro(j, 'compras', -pr); conceito(ctx, j, 'juros'); }
  if (x.emprestimo) { if (j.negativado) msgs.push('Banco recusou: nome negativado.'); else { const p = novaDivida(j, 'Empréstimo pessoal', x.emprestimo, .065, x.emprestimo > 10000 ? 36 : 12); mov(j, x.emprestimo, 'Empréstimo pessoal (crédito)', null); msgs.push(`Parcela: ${brl(p)} por ${x.emprestimo > 10000 ? 36 : 12} meses.`); conceito(ctx, j, 'emprestimo'); } }
  if (x.cartao) { if (j.negativado) msgs.push('Cartão negado: nome negativado.'); else j.cartao.limite = Math.max(j.cartao.limite, x.cartao); conceito(ctx, j, 'rotativo'); }
  if (x.limite && j.cartao.limite) j.cartao.limite *= x.limite;
  if (x.investir) { const v = Math.min(x.investir, Math.max(0, j.dinheiro)); if (v > 0) { mov(j, -v, 'Aplicação CDB', null); j.inv.cdb += v; } else msgs.push('Sem saldo para investir.'); conceito(ctx, j, 'cdb'); }
  if (x.aporte) { j.inv.aporte = x.aporte; conceito(ctx, j, 'juros'); }
  if (x.golpe) { j.golpes.caiu++; if (o.d) livro(j, 'golpes', 0); log(ctx, `${j.nome} caiu num golpe`); }
  if (x.evitou) j.golpes.evitou++;
  if (x.relacao) { j.relacao = x.relacao; if (x.relacao === 'casado') { log(ctx, `${j.nome} casou`); ctx.posts.push({ app: 'flash', autor: { tipo: 'jogador', pid: j.id }, texto: 'Casamos! Simples, do nosso jeito.' }); } }
  if (x.filho) { j.filhos = (j.filhos || 0) + 1; log(ctx, `${j.nome} vai ter um filho`); ctx.posts.push({ app: 'flash', autor: { tipo: 'jogador', pid: j.id }, texto: 'A família vai crescer. Chega daqui a uns meses.' }); ctx.evento('todos', { tipo: 'push', app: 'Flashgram', titulo: j.nome, texto: 'contou que vai ter um filho', silencioso: true }); conceito(ctx, j, 'filhos'); }
  if (x.assinatura && !j.assin.find(a => a.id === x.assinatura.id)) j.assin.push({ ...x.assinatura });
  if (x.seguidores) j.seguidores = Math.max(0, j.seguidores + x.seguidores);
  if (x.creator) j.creator = true;
  if (x.rendaCreator) j.informal = (j.informal || 0) + x.rendaCreator;
  if (x.negocio) j.negocio = { ...x.negocio };
  if (x.mei) { j.mei = true; conceito(ctx, j, 'mei'); }
  if (x.renda) j.rendas.push({ ...x.renda });
  if (x.reajuste && j.emprego && j.emprego.tipo === 'clt') j.emprego.salario = Math.round(j.emprego.salario * (1 + x.reajuste));
  if (x.defeito && !(j.defeitos || []).includes(x.defeito)) { j.defeitos = [...(j.defeitos || []), x.defeito]; ctx.evento(j.id, { tipo: 'danificar', dano: x.defeito }); }
  if (x.conserto) { j.defeitos = []; ctx.evento(j.id, { tipo: 'consertar' }); }
  if (x.demitir) demitir(ctx, j, msgs);
  if (x.renegociar && (j.atrasado > 0 || j.cartao.rotativo > 0 || j.cheque > 0)) { const tot = j.atrasado + j.cartao.rotativo + j.cheque; const novo = tot * .5; j.atrasado = 0; j.atrasadoP = 0; j.cartao.rotativo = 0; j.cartao.rotativoP = 0; j.cheque = 0; j.chequeP = 0; livro(j, 'juros', tot - novo); novaDivida(j, 'Acordo de renegociação', novo, .019, 12); j.negativado = false; j.atrasos = 0; msgs.push(`Dívidas de ${brl(tot)} viraram acordo de ${brl(novo)} em 12x.`); }
  if (x.aposta) { livro(j, 'apostas', 0); j.apostas = (j.apostas || 0) + x.aposta; conceito(ctx, j, 'aposta'); }
  if (x.malha) j.malha = (j.malha || 0) + x.malha;
  if (x.comprar) { const r = comprar(ctx, j, x.comprar.p, x.comprar.l, x.comprar.pag, x.comprar.n); msgs.push(r.msg); }
  if (x.candidatar) { const v = VAGAS.find(v => v.id === x.candidatar); const falta = reqVaga(j, v); if (falta) { msgs.push(falta); attr(ctx, j, { fel: -2 }); } else enfileirar(ctx, j, cartaEntrevista(j, v)); }
  if (x.entrevista) { const v = VAGAS.find(v => v.id === x.entrevista.vaga); const e = ctx.estado.econ.cenario;
    const nota = j.attr.est * .3 + j.attr.rep * .3 + j.attr.net * .25 + x.entrevista.pts * 12 + rnd(25) + (e === 'boom' ? 10 : e === 'crise' ? -12 : 0) + (j.negativado ? -5 : 0);
    if (nota >= 42) { contratar(ctx, j, v); msgs.push(`Aprovado(a)! ${v.cargo} na ${v.emp}, ${brl(j.emprego.salario)}.`); attr(ctx, j, { fel: 6 }); ctx.evento(j.id, { tipo: 'email', de: `${v.emp} <rh@vagas.vc>`, titulo: 'Resultado: aprovado(a)', texto: `Olá, ${j.nome.split(' ')[0]}.\n\nVocê foi aprovado(a) para ${v.cargo}. Salário: ${brl(j.emprego.salario)} (${tipoCtps(v.tipo)}).\n\nBem-vindo(a)!` }); }
    else { msgs.push('Não foi dessa vez. Estudo, reputação e network contam na entrevista.'); attr(ctx, j, { fel: -3, est: 1 }); ctx.evento(j.id, { tipo: 'email', de: `${v.emp} <naoresponda@vagas.vc>`, titulo: 'Retorno do processo seletivo', texto: `Olá, ${j.nome.split(' ')[0]}.\n\nAgradecemos sua participação. Seguiremos com outros candidatos.\n\nSeu currículo fica no nosso banco de talentos.` }); } }
  if (x.enem) { const nota = Math.round(Math.max(300, Math.min(880, 360 + j.attr.est * 4.3 + (j.itens.enem ? 25 : 0) + (j.assin.find(a => a.id === 'cursinho') ? 35 : 0) + rnd(80) - 30)));
    j.educ.enem = nota; j.educ.enemMes = j.mes; msgs.push(`Sua nota no Enem: ${nota}.`); log(ctx, `${j.nome} fez o Enem: ${nota}`); }
  if (x.matricular) msgs.push(matricular(ctx, j, x.matricular.id, x.matricular.via));
  if (x.trancar && j.educ.curso) { msgs.push(`Curso ${j.educ.curso.nome} trancado.`); j.educ.curso = null; }
  if (x.mudar) msgs.push(mudar(ctx, j, x.mudar));
  if (x.coberturaPlano && j.assin.find(a => a.id === 'saude') && o.d < 0) { mov(j, -o.d, 'Plano de saúde cobriu', 'saude'); msgs.push('O plano de saúde cobriu a despesa.'); }
}
function matricular(ctx, j, id, via) {
  if (estudando(j)) throw erro('Você já está matriculado(a) em um curso.');
  const I = idx(ctx), n = j.educ.enem;
  if (via === 'sisu') { const s = SISU.find(s => s.id === id); if (n == null || n < s.corte) { attr(ctx, j, { fel: -3 }); return `Sua nota (${n ?? 'sem Enem'}) ficou abaixo do corte de ${s.corte}. Tente outro curso, ProUni, FIES ou o Enem do ano que vem.`; }
    j.educ.curso = { id, nome: s.nome, inst: s.inst, tipo: 'superior', mens: 0, meses: 48, via }; conceito(ctx, j, 'sisu'); log(ctx, `${j.nome} passou no SiSU: ${s.nome}`); return `Aprovado(a) no SiSU: ${s.nome} na ${s.inst}. Sem mensalidade.`; }
  if (via === 'tecnico') { const t = TECNICOS.find(t => t.id === id); j.educ.curso = { id, nome: t.nome, inst: t.inst, tipo: 'tecnico', mens: Math.round(t.mens * I), meses: t.meses, via }; conceito(ctx, j, 'tecnico'); return `Matriculado(a): ${t.nome}.`; }
  const p = PARTICULARES.find(p => p.id === id); if (!p) throw erro('Curso inválido');
  const mens = Math.round(p.mens * I);
  if (via === 'prouni') { const rpc = rendaPC(j); if (n == null || n < 450) return 'ProUni exige pelo menos 450 pontos no Enem.'; if (rpc > 3) return 'ProUni exige renda familiar de até 3 salários mínimos por pessoa.';
    const integral = rpc <= 1.5; j.educ.curso = { id, nome: p.nome, inst: p.inst, tipo: 'superior', mens: integral ? 0 : Math.round(mens / 2), meses: 48, via, bolsa: integral ? 'integral' : 'parcial' }; conceito(ctx, j, 'prouni'); log(ctx, `${j.nome} ganhou bolsa ProUni ${integral ? 'integral' : 'parcial'}`); return `Bolsa ProUni ${integral ? 'integral (100%)' : 'parcial (50%)'}: ${p.nome}.`; }
  if (via === 'fies') { if (n == null || n < 450) return 'FIES exige pelo menos 450 pontos no Enem.'; j.educ.curso = { id, nome: p.nome, inst: p.inst, tipo: 'superior', mens: 0, mensCheia: mens, meses: 48, via }; conceito(ctx, j, 'fies'); return `Contrato FIES assinado: ${p.nome}. Você paga R$ 60 de coparticipação agora e o resto depois de formado(a).`; }
  if (j.dinheiro < p.matr * I) return `Matrícula custa ${brl(p.matr * I)}. Saldo insuficiente.`;
  mov(j, -p.matr * I, `Matrícula ${p.inst}`, 'educacao');
  j.educ.curso = { id, nome: p.nome, inst: p.inst, tipo: 'superior', mens, desc: p.desc, descMeses: p.descMeses, meses: p.ead ? 48 : 48, via: 'paga', ead: p.ead }; conceito(ctx, j, p.ead ? 'ead' : 'particular');
  return `Matriculado(a): ${p.nome}. Mensalidade de ${brl(mens)}${p.desc ? `, com ${p.desc * 100}% de desconto só nos ${p.descMeses} primeiros meses` : ''}.`;
}
function mudar(ctx, j, id) {
  const m = MORADIAS[id]; if (!m) throw erro('Moradia inválida'); const I = idx(ctx), b = BAIRRO[casaDe(j).bairro];
  if (j.moradia === 'financiado') { const fin = j.dividas.find(d => d.nome === 'Financiamento imobiliário'); const liq = j.imovel * .94 - (fin ? fin.saldo : 0); j.dividas = j.dividas.filter(d => d !== fin); mov(j, liq, 'Venda do apartamento (líquido)', 'outros'); j.imovel = 0; }
  if (id === 'financiado') { const valor = 190000 * I, entrada = valor * .2; if (j.negativado) return 'Financiamento negado: nome negativado.'; if (renda(j) < 4000 * I) return `O banco exige renda de pelo menos ${brl(4000 * I)} para esse financiamento.`;
    if (j.dinheiro < entrada) return `Entrada de ${brl(entrada)} (20%). Saldo insuficiente. Dá para usar o FGTS se tiver: ${brl(j.fgts || 0)}.`;
    mov(j, -entrada, 'Entrada do apartamento', null); j.imovel = valor; novaDivida(j, 'Financiamento imobiliário', valor - entrada, .009, 360); conceito(ctx, j, 'financiamento'); j.moradia = id; log(ctx, `${j.nome} financiou um apartamento`); return 'Chaves na mão. 360 parcelas pela frente.'; }
  if (id !== 'pais' && id !== 'republica') { const cau = m.custo * I * b.aluguel * 2; mov(j, -cau, `Caução (2 aluguéis) + mudança`, 'moradia'); conceito(ctx, j, 'aluguel'); }
  j.moradia = id; j.fatorAluguel = b.aluguel; attr(ctx, j, { fel: m.fel || 0 }); log(ctx, `${j.nome} mudou: ${m.nome}`);
  return `Mudou para: ${m.nome}. ${m.txt}`;
}
function decidir(ctx, j, i) {
  const c = j.pendente; if (!c) throw erro('Nada para decidir agora.');
  const o = c.op[+i]; if (!o) throw erro('Opção inválida');
  const msgs = []; const din0 = j.dinheiro;
  if (o.d) mov(j, o.d, c.tit, o.d > 0 ? (o.cat || (c.tipo === 'imposto' ? 'impostos' : 'extra')) : (o.cat || CAT_DECK[c.tipo] || 'outros'));
  const dif = attr(ctx, j, o.ef); perfil(j, o.p);
  if (c.q) j.respostas[c.q] = +i;
  aplicarX(ctx, j, o.x, o, msgs);
  conceito(ctx, j, o.c || c.c);
  j.decisoes.push({ m: j.mes, tit: c.tit, t: o.t, tipo: c.tipo, d: Math.round(j.dinheiro - din0) }); if (j.decisoes.length > 80) j.decisoes.shift();
  ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: c.tit, resposta: o.t, golpe: !!(o.x && o.x.golpe) });
  j.pendente = j.fila.shift() || null; ctx.sujo(j);
  return { r: o.r || '', msgs, dif, d: Math.round(j.dinheiro - din0) };
}

// ---------- rodadas e energia ----------
function ativos(js) { return js.filter(j => j.status === 'ok' && !j.chegou && !j.removido); }
async function verificarRodada(ctx, forcar) {
  const est = ctx.estado; if (est.modoSala !== 'aula') return;
  const js = ativos(await ctx.todos());
  const todos = js.length && js.every(j => est.rolaram.includes(j.id) && !j.pendente);
  const tempo = est.rodadaIni && Date.now() - est.rodadaIni > est.cfg.tempoRodada * 1000;
  if (forcar || todos || tempo || !est.rodada) abrirRodada(ctx);
}
function abrirRodada(ctx) { const est = ctx.estado; est.rodada++; est.rolaram = []; est.rodadaIni = Date.now(); ctx.mudou(); ctx.evento('todos', { tipo: 'rodada', n: est.rodada }); log(ctx, `Rodada ${est.rodada}`); }
function podeJogar(ctx, j) {
  const est = ctx.estado;
  if (est.modoSala === 'fechada') return 'A sala foi encerrada pelo professor.';
  if (est.modoSala === 'pausada' || est.modoSala === 'lobby') return est.modoSala === 'lobby' ? 'Aguarde o professor iniciar o jogo.' : 'Jogo pausado pelo professor.';
  if (j.chegou) return 'Você já chegou à Ilha da Liberdade.';
  if (j.pendente) return 'Resolva a decisão pendente primeiro.';
  if (est.modoSala === 'aula' && est.rolaram.includes(j.id)) return 'Você já jogou nesta rodada. Aguarde a próxima.';
  if (est.modoSala === 'livre') { const h = hojeSP(); if (j.energia.dia !== h) j.energia = { dia: h, usadas: 0 }; if (j.energia.usadas >= est.cfg.energiaDia) return `Sua energia de hoje acabou (${est.cfg.energiaDia} jogadas por dia). Volte amanhã.`; }
  return null;
}
function autoEventos(ctx, j) {
  if (!ctx.estado.cfg.autoEventos) return;
  const r = Math.random();
  if (r < .1) { const l = LIGACOES[rnd(LIGACOES.length)]; enviarLigacao(ctx, j.id, l); }
  else if (r < .3) { const [q, t] = ZAPS[rnd(ZAPS.length)]; ctx.evento(j.id, { tipo: 'zap', de: q, nome: j.identidade[q], txt: t }); }
  if (j.malha && Math.random() < .35) { mov(j, -j.malha * 1.5, 'Malha fina: imposto + multa', 'impostos'); ctx.evento(j.id, { tipo: 'email', de: 'Receita Vice <naoresponda@receita.gov.vc>', titulo: 'Você caiu na malha fina', texto: `Identificamos rendimentos não declarados. Valor devido com multa: ${brl(j.malha * 1.5)}. O débito foi lançado.` }); j.malha = 0; conceito(ctx, j, 'imposto'); }
}
async function jogarDado(ctx, j) {
  const motivo = podeJogar(ctx, j); if (motivo) throw erro(motivo, 409);
  const est = ctx.estado;
  if (est.modoSala === 'aula') { est.rolaram.push(j.id); ctx.mudou(); } else j.energia.usadas++;
  const resumo = trimestre(ctx, j);
  const dado = 1 + rnd(6), de = +j.pos; let para = Math.min(99, de + dado);
  // paradas obrigatórias: Enem e SiSU/ProUni/FIES e chegada
  for (const parada of [19, 23]) if (de < parada && para > parada && !(j.paradas || []).includes(parada)) { para = parada; break; }
  if (para === 19 || para === 23) j.paradas = [...(j.paradas || []), para];
  j.pos = String(para);
  const casa = CASAS2[para]; const out = await cair(ctx, j, casa);
  if (ctx._depois) { ctx._depois(); ctx._depois = null; }
  autoEventos(ctx, j);
  for (const m of resumo.msgs) ctx.evento(j.id, { tipo: 'push', app: 'Vida', titulo: 'Neste trimestre', texto: m, silencioso: true });
  ctx.evento('mestre', { tipo: 'jogada', pid: j.id, dado, para, tipoCasa: casa.tipo });
  ctx.sujo(j);
  if (est.modoSala === 'aula') await verificarRodada(ctx);
  return { dado, de, para, casa: { n: casa.n, tipo: casa.tipo, bairro: casa.bairro }, resumo, msg: out.msg || null, pendente: j.pendente };
}

// ---------- ações ----------
export async function acaoJogador2(ctx, j, a) {
  const est = ctx.estado;
  const bloqueia = () => { if (est.modoSala === 'fechada') throw erro('A sala foi encerrada pelo professor.', 409); };
  switch (a.tipo) {
    case 'perfil': { j.nome = String(a.nome || '').trim().slice(0, 28) || 'Sem Nome'; j.status = 'ok'; if (a.foto) j.fotoV = (j.fotoV || 0) + 1;
      if (!j.inicioOk) { j.inicioOk = true; if (!ctx.semPerfil2) for (const q of PERGUNTAS.inicio) enfileirar(ctx, j, { tipo: 'pergunta', tit: 'Antes de começar', txt: q.t, q: q.id, op: q.op.map(o => ({ t: o.t, p: o.p, r: 'Resposta registrada.' })) }); }
      ctx.sujo(j); log(ctx, `${j.nome} entrou no jogo`); return { codigoVolta: j.codigoVolta }; }
    case 'dado': bloqueia(); return await jogarDado(ctx, j);
    case 'decidir': bloqueia(); { const r = decidir(ctx, j, a.op); if (est.modoSala === 'aula') await verificarRodada(ctx); return r; }
    case 'orcamento': { const o = orcamento(ctx, j, a.p, a.l, a.pag, a.n); return { base: o.base, frete: o.frete, imposto: o.imposto, total: o.total, n: o.n, parcela: o.n > 1 ? parcelaPrice(o.total, o.taxa, o.n) : o.total, taxa: o.taxa }; }
    case 'comprar': bloqueia(); return comprar(ctx, j, a.p, a.l, a.pag, a.n);
    case 'apostar': { bloqueia(); const v = Math.round(+a.valor); if (!(v >= 5)) throw erro('Aposta mínima R$ 5'); if (j.dinheiro < v) throw erro('Saldo insuficiente');
      j.apostasN = (j.apostasN || 0) + 1; const ganhou = Math.random() < (j.apostasN <= 2 ? .6 : .4); const g = ganhou ? Math.round(v * 1.9) : 0;
      mov(j, -v, 'Apostou! depósito', 'apostas'); if (g) mov(j, g, 'Apostou! prêmio', 'apostas'); perfil(j, { ris: 1, imp: 1 }); conceito(ctx, j, 'aposta'); ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Apostou!', resposta: `apostou ${brl(v)} e ${g ? 'ganhou ' + brl(g) : 'perdeu'}` }); ctx.sujo(j);
      return { ganhou: !!g, premio: g, saldoApostas: Math.round(j.livro.apostas || 0) }; }
    case 'pedirCartao': { if (j.cartao.limite) throw erro('Você já tem cartão.'); if (j.negativado) throw erro('Pedido negado: nome negativado.'); if (j.score < 400) throw erro(`Pedido negado: score ${j.score} (mínimo 400).`); const r = renda(j); if (!r) throw erro('Pedido negado: sem renda comprovada.');
      j.cartao.limite = Math.round(Math.max(300, Math.min(8000, r * .5)) / 50) * 50; conceito(ctx, j, 'rotativo'); ctx.sujo(j); return { limite: j.cartao.limite }; }
    case 'modoFatura': j.cartao.modo = a.modo === 'minimo' ? 'minimo' : 'total'; if (a.modo === 'minimo') { perfil(j, { imp: 1 }); conceito(ctx, j, 'rotativo'); } ctx.sujo(j); return {};
    case 'pagarRotativo': { const v = Math.min(j.cartao.rotativo, Math.round(+a.valor || j.cartao.rotativo)); if (j.dinheiro < v) throw erro('Saldo insuficiente'); mov(j, -v, 'Pagamento do rotativo', null); const f = (j.cartao.rotativo - v) / j.cartao.rotativo; j.cartao.rotativo -= v; j.cartao.rotativoP = (j.cartao.rotativoP || 0) * f; ctx.sujo(j); return {}; }
    case 'emprestimo': { bloqueia(); if (j.negativado) throw erro('Crédito negado: nome negativado.'); if (j.score < 350) throw erro(`Crédito negado: score ${j.score}.`); const v = Math.round(+a.valor), n = [6, 12, 24, 36].includes(+a.n) ? +a.n : 12; const max = Math.max(1000, renda(j) * 4);
      if (!(v >= 100) || v > max) throw erro(`Valor entre R$ 100 e ${brl(max)}`); const taxa = Math.max(.025, Math.min(.09, .035 + (700 - j.score) / 10000)); const p = novaDivida(j, 'Empréstimo pessoal', v, taxa, n); mov(j, v, 'Empréstimo pessoal (crédito)', null); perfil(j, { ris: 1 }); conceito(ctx, j, 'emprestimo'); ctx.sujo(j); return { parcela: p, taxa, n }; }
    case 'simular': { const v = Math.round(+a.valor), n = +a.n || 12; const taxa = Math.max(.025, Math.min(.09, .035 + (700 - j.score) / 10000)); const p = parcelaPrice(v, taxa, n); return { parcela: p, taxa, total: p * n }; }
    case 'quitar': { const d = j.dividas.find(d => d.id === a.id); if (!d) throw erro('Dívida não encontrada'); const v = Math.round(d.saldo); if (j.dinheiro < v) throw erro(`Para quitar precisa de ${brl(v)}`); mov(j, -v, `Quitação: ${d.nome}`, null); j.dividas = j.dividas.filter(x => x !== d); perfil(j, { pla: 1 }); ctx.sujo(j); return { ok: true }; }
    case 'investir': { const v = Math.round(+a.valor), t = a.inv === 'poup' ? 'poup' : 'cdb'; if (!(v > 0) || j.dinheiro < v) throw erro('Saldo insuficiente'); mov(j, -v, t === 'poup' ? 'Depósito na poupança' : 'Aplicação CDB / Tesouro Selic', null); j.inv[t] += v; perfil(j, { pou: 1 }); conceito(ctx, j, t === 'poup' ? 'poupanca' : 'cdb'); ctx.sujo(j); return {}; }
    case 'resgatar': { const t = a.inv === 'poup' ? 'poup' : 'cdb'; const v = Math.min(j.inv[t], Math.round(+a.valor)); if (!(v > 0)) throw erro('Nada para resgatar'); j.inv[t] -= v; mov(j, v, 'Resgate de investimento', null); ctx.sujo(j); return {}; }
    case 'aporte': j.inv.aporte = Math.max(0, Math.round(+a.valor || 0)); if (j.inv.aporte) { perfil(j, { pou: 1, pla: 1 }); conceito(ctx, j, 'juros'); } ctx.sujo(j); return {};
    case 'renegociar': { const msgs = []; aplicarX(ctx, j, { renegociar: 1 }, {}, msgs); ctx.sujo(j); return { msgs }; }
    case 'candidatar': { bloqueia(); if (j.candMes === j.mes) throw erro('Você já se candidatou neste trimestre. Jogue o dado e tente de novo.'); const v = VAGAS.find(v => v.id === a.vaga); if (!v) throw erro('Vaga inválida');
      const falta = reqVaga(j, v); if (falta) throw erro(falta); j.candMes = j.mes; enfileirar(ctx, j, cartaEntrevista(j, v)); return { ok: true }; }
    case 'pedirDemissao': { if (!j.emprego) throw erro('Você não tem emprego.'); log(ctx, `${j.nome} pediu demissão de ${j.emprego.empresa}`); sairEmprego(ctx, j); attr(ctx, j, { fel: 2 }); return { msg: 'Pedido de demissão: sem multa do FGTS e sem seguro-desemprego.' }; }
    case 'enem': { if (j.educ.enem != null && j.mes - j.educ.enemMes < 12) throw erro('O próximo Enem é só daqui a um ano de jogo.'); const msgs = []; aplicarX(ctx, j, { enem: 1 }, {}, msgs); conceito(ctx, j, 'enem'); ctx.sujo(j); return { msgs, nota: j.educ.enem }; }
    case 'matricular': bloqueia(); { const m = matricular(ctx, j, a.id, a.via); ctx.sujo(j); return { msg: m }; }
    case 'trancar': if (j.educ.curso) { j.educ.curso = null; ctx.sujo(j); } return {};
    case 'mudar': bloqueia(); { if (j.mudouMes === j.mes) throw erro('Uma mudança por trimestre.'); const m = mudar(ctx, j, a.id); j.mudouMes = j.mes; ctx.sujo(j); return { msg: m }; }
    case 'assinar': { const s = STREAM[a.id]; if (!s) throw erro('Serviço inválido'); if (!j.assin.find(x => x.id === a.id)) j.assin.push({ id: a.id, nome: s.nome, v: s.v }); if (s.plano) j.plano = true; if (s.seguro) j.seguro = true; ctx.sujo(j); return {}; }
    case 'cancelar': { j.assin = j.assin.filter(x => x.id !== a.id); if (a.id === 'saude') j.plano = false; if (a.id === 'segurocel') j.seguro = false; perfil(j, { pla: 1 }); ctx.sujo(j); return {}; }
    case 'mei': if (!j.mei) { j.mei = true; conceito(ctx, j, 'mei'); attr(ctx, j, { rep: 3 }); log(ctx, `${j.nome} abriu MEI`); } ctx.sujo(j); return {};
    case 'conteudo': { bloqueia(); if (j.conteudoMes === j.mes) throw erro('Você já criou conteúdo neste trimestre.'); j.conteudoMes = j.mes; const g = Math.round((60 + j.attr.net * 4 + j.attr.rep * 2 + (j.itens.creator ? 180 : 0)) * rf(.2, 2.6));
      j.seguidores += g; j.creator = true; attr(ctx, j, { sau: -1, net: 1 }); perfil(j, { emp: 1 }); conceito(ctx, j, 'creator');
      ctx.posts.push({ app: a.app === 'piado' ? 'piado' : 'flash', autor: { tipo: 'jogador', pid: j.id }, texto: String(a.texto || '').slice(0, 280) || 'Novo vídeo no ar.', imagem: a.imagem || null }); ctx.sujo(j); return { ganho: g, seguidores: j.seguidores }; }
    case 'conceitoVisto': return {};
    default: return await acaoJogador1(ctx, j, a);
  }
}
export async function acaoMestre2(ctx, a) {
  const est = ctx.estado;
  const alvos = async (al) => al === 'todos' || !al ? (await ctx.todos()).filter(j => j.status === 'ok') : await Promise.all((Array.isArray(al) ? al : [al]).map(id => ctx.jog(id)));
  switch (a.tipo) {
    case 'iniciar': case 'modoSala': { const m = ['aula', 'livre', 'pausada'].includes(a.modo) ? a.modo : 'aula'; est.modoSala = m; est.fase = 'jogo'; est.iniciado = true; ctx.mudou();
      ctx.evento('todos', { tipo: 'modo', modo: m }); log(ctx, `Modo: ${m}`); if (m === 'aula') abrirRodada(ctx); return {}; }
    case 'fechar': est.modoSala = 'fechada'; est.fase = 'final'; est.fim = Date.now(); ctx.mudou(); ctx.evento('todos', { tipo: 'fim' }); log(ctx, 'Sala encerrada'); return {};
    case 'reabrir': est.modoSala = 'livre'; est.fase = 'jogo'; ctx.mudou(); ctx.evento('todos', { tipo: 'modo', modo: 'livre' }); log(ctx, 'Sala reaberta (livre)'); return {};
    case 'cfg': for (const k of ['energiaDia', 'tempoRodada']) if (a[k] != null) est.cfg[k] = Math.max(1, Math.min(k === 'energiaDia' ? 40 : 600, +a[k])); if (a.autoEventos != null) est.cfg.autoEventos = !!a.autoEventos; ctx.mudou(); return { cfg: est.cfg };
    case 'tick': await verificarRodada(ctx); return { rodada: est.rodada };
    case 'proximaRodada': abrirRodada(ctx); return {};
    case 'econ': { const ec = est.econ; let tit = 'Economia', txt = '';
      if (a.evento) { const e = EVENTOS_MESTRE.find(e => e.id === a.evento); if (!e) throw erro('Evento inválido'); tit = e.tit; txt = e.txt;
        if (e.econ.inflacao) ec.inflacao = +(ec.inflacao + e.econ.inflacao).toFixed(2); if (e.econ.selic) ec.selic = Math.max(2, +(ec.selic + e.econ.selic).toFixed(2)); if (e.econ.cenario) ec.cenario = e.econ.cenario; if (e.econ.desconto != null) ec.desconto = e.econ.desconto; }
      for (const k of ['inflacao', 'selic', 'desconto']) if (a[k] != null) ec[k] = +a[k]; if (a.cenario && CENARIOS[a.cenario]) ec.cenario = a.cenario;
      if (!txt) txt = `Inflação ${ec.inflacao}% ao mês · Selic ${ec.selic}% ao ano · ${CENARIOS[ec.cenario].nome}`;
      ec.hist.push({ ts: Date.now(), tit, inflacao: ec.inflacao, selic: ec.selic, cenario: ec.cenario }); ctx.mudou();
      ctx.evento('todos', { tipo: 'econ', tit, txt }); postSistema(ctx, 'piado', 'vicenoticias', `${tit.toUpperCase()}: ${txt}`); log(ctx, `Economia: ${tit}`);
      for (const j of await alvos('todos')) { if (/selic/i.test(tit)) conceito(ctx, j, 'selic'); if (/infla/i.test(tit)) conceito(ctx, j, 'inflacao'); ctx.sujo(j); }
      return { econ: ec }; }
    case 'carta2': { const js = await alvos(a.alvo); let n = 0; for (const j of js) { let c;
        if (a.id === 'loja') c = cartaLoja(ctx, j); else if (a.id === 'vagas') c = cartaVagas(ctx, j); else if (a.id === 'faculdade') c = cartaFaculdade(ctx, j); else if (a.id === 'moradia') c = cartaMoradia(ctx, j);
        else if (a.id) { for (const d in CARTAS) { const x = CARTAS[d].find(c => c.id === a.id); if (x) { c = { ...JSON.parse(JSON.stringify(x)), tipo: d }; c.tit = nomes(j, c.tit); c.txt = nomes(j, c.txt); break; } } }
        else c = cartaDeck(ctx, j, a.deck || 'carta');
        if (c) { c.doMestre = true; enfileirar(ctx, j, c); n++; } }
      log(ctx, `Carta ${a.id || a.deck} → ${a.alvo === 'todos' ? 'todos' : n + ' jogador(es)'}`); return { n }; }
    case 'pergunta': { const js = await alvos(a.alvo); const op = (a.op || []).filter(Boolean).slice(0, 4); if (!a.texto || op.length < 2) throw erro('Escreva a pergunta e pelo menos 2 opções');
      for (const j of js) enfileirar(ctx, j, { tipo: 'mestre', tit: 'O professor pergunta', txt: a.texto, op: op.map(t => ({ t, r: 'Resposta enviada.' })), doMestre: true }); log(ctx, `Pergunta: ${a.texto}`); return {}; }
    case 'dinheiro': { for (const j of await alvos(a.alvo)) { mov(j, +a.valor, a.motivo || 'Ajuste do professor', 'mestre'); ctx.evento(j.id, { tipo: 'push', app: 'Banco', titulo: +a.valor > 0 ? 'Crédito na conta' : 'Débito na conta', texto: `${brl(+a.valor)} · ${a.motivo || 'Ajuste do professor'}` }); ctx.sujo(j); } return {}; }
    case 'energia': { for (const j of await alvos(a.alvo)) { j.energia = { dia: hojeSP(), usadas: 0 }; ctx.sujo(j); } return {}; }
    case 'contratar': { const j = await ctx.jog(a.pid); const v = VAGAS.find(v => v.id === a.vaga); if (!v) throw erro('Vaga inválida'); contratar(ctx, j, v); ctx.evento(j.id, { tipo: 'push', app: 'Vice Empregos', titulo: 'Contratado(a)!', texto: `${v.cargo} · ${v.emp}` }); return {}; }
    case 'demitir': { const j = await ctx.jog(a.pid); const msgs = []; demitir(ctx, j, msgs); return { msgs }; }
    case 'mover': { const j = await ctx.jog(a.pid); const n = Math.max(0, Math.min(99, +a.casa)); j.pos = String(n); if (a.efeito) await cair(ctx, j, CASAS2[n]); ctx.sujo(j); return {}; }
    case 'limparPendente': { const j = await ctx.jog(a.pid); j.pendente = j.fila.shift() || null; ctx.sujo(j); return {}; }
    case 'iniciar1': return await acaoMestre1(ctx, { ...a, tipo: 'iniciar' });
    default: return await acaoMestre1(ctx, a);
  }
}
export { patrimonio };
// internos reaproveitados pela v3 (logica3.js)
export const _int = { rnd, rf, STREAM, CAT_DECK, ZAPS, tipoCtps, novaDivida, mov, somaD, pagaD, jurosD, livro, attr, perfil, conceito, log, idx, casaDe, renda, estudando, nomes, limiteUsado,
  salario, mes, custoMensal, trimestre, sairEmprego, demitir, contratar, prox, enfileirar, cartaDeck, okCarta, outroNome, precoEm, cobrarCartao, usar, comprar,
  cartaLoja, cartaVagas, cartaEntrevista, reqVaga, cartaEnem, rendaPC, opcoesFaculdade, cartaFaculdade, cartaEducacao, cartaMoradia, cartaImposto, cartaPergunta,
  cair, aplicarX, matricular, mudar, decidir, ativos, verificarRodada, abrirRodada, podeJogar, autoEventos };
