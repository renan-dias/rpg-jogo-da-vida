// Motor da v4: turnos por vez (D20 decide a ordem, dado de 0 ou 1 no começo, D6 depois), tabuleiro maior,
// compra de carro, celular e imóvel. Reaproveita o motor da v3 (que escolhe o tabuleiro pela versão da sala).
import { novoEstado3, novoJogador3, acaoJogador3, acaoMestre3, _jogarDado3, _decidir3, _coletivo, _interacao, _grupo } from './logica3.js';
import { _int as I2 } from './logica2.js';
import { erro } from './logica.js';
import { CASAS4, CAPITULOS, REGIOES } from '../../js/v4/dados/tabuleiro4.js';
import { CARROS, CELULARES, IMOVEIS, CNH, CONSERTO, TAXA_CDC, TAXA_ADM_CONSORCIO, TAXA_CREDIARIO, TAXA_IMOB, IPTU_ANO, CORRETAGEM, ADM_ALUGUEL, simular, parcelaPrice } from '../../js/v4/dados/bens4.js';
import { APARELHOS } from '../../js/dados/personagens.js';
import { brl } from '../../js/v2/regras.js';

const { rnd, mov, attr, conceito, log, idx, renda, enfileirar, novaDivida, cobrarCartao, limiteUsado } = I2;
const pri = (s) => String(s || '').split(' ')[0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const modeloAp = (ap) => (APARELHOS.find(a => a.id === ap) || {}).modelo || ap;

// ---------- estado ----------
export function novoEstado4(codigo, a = {}) {
  const e = novoEstado3(codigo, a);
  e.v = 4;
  e.turno = { fase: 'lobby', d20: {}, ordem: [], vez: 0, desde: 0, rodada: 0, empate: [], jogou: false, ult: null };
  e.cfg.d6Cap = a.d6Cap != null ? clamp(+a.d6Cap, 1, 7) : 2;            // capítulo em que o dado vira D6 (7 = nunca)
  e.cfg.timeoutVez = a.timeoutVez != null ? clamp(+a.timeoutVez, 0, 900) : 120; // segundos até pular quem não joga (0 = nunca)
  e.cfg.turnos = a.turnos === 'livre' ? 'livre' : 'vez';                  // na aula: um de cada vez
  if (!a.energiaDia) e.cfg.energiaDia = 10;
  return e;
}
export function novoJogador4(estado) {
  const j = novoJogador3(estado);
  Object.assign(j, { v: 4, carro: null, consorcio: null, cnh: false, imoveis: [], morada: null, bensValor: 0, d20: null, dadoTipo: 'bin', celular: null, compras4: [] });
  return j;
}
const turnoVez = (est) => est.modoSala === 'aula' && est.cfg.turnos !== 'livre';
const tipoDado = (est, j) => (j.forcaD6 || (j.cap || 1) >= (est.cfg.d6Cap || 2)) ? 'd6' : 'bin';
const ativo = (p) => p && p.st === 'ok' && !p.rm && !p.ch;
const nomeDe = (est, pid) => ((est.pub || {})[pid] || {}).n || 'alguém';

// ---------- D20: ordem dos jogadores ----------
function cmpD20(a, b) { for (let k = 0; k < Math.max(a.length, b.length); k++) { const x = a[k] ?? -1, y = b[k] ?? -1; if (x !== y) return y - x; } return 0; }
function resolverOrdem(ctx, forcar = false) {
  const est = ctx.estado, T = est.turno; const ids = Object.entries(est.pub || {}).filter(([, p]) => ativo(p)).map(([id]) => id);
  if (!ids.length) return;
  if (forcar) { for (const id of ids) if (!T.d20[id]) T.d20[id] = [1 + rnd(20)]; }
  if (!ids.every(id => T.d20[id])) return;
  if (!forcar && (T.empate || []).some(id => ids.includes(id))) return; // ainda falta alguém do empate girar de novo
  // empates: quem empatou gira de novo
  const grupos = {}; for (const id of ids) (grupos[T.d20[id].join('-')] ||= []).push(id);
  const empate = Object.values(grupos).filter(g => g.length > 1).flat();
  if (empate.length && !forcar) { T.empate = empate; ctx.mudou(); ctx.evento('todos', { tipo: 'empateD20', pids: empate, nomes: empate.map(id => nomeDe(est, id)) }); ctx.evento('mestre', { tipo: 'empateD20', pids: empate }); return; }
  if (empate.length) for (const id of empate) T.d20[id].push(Math.random());
  T.empate = []; T.ordem = ids.sort((a, b) => cmpD20(T.d20[a], T.d20[b])); T.fase = 'jogo'; T.vez = 0; T.rodada = 1; T.desde = Date.now(); T.jogou = false; ctx.mudou();
  log(ctx, `Ordem definida pelo D20: ${T.ordem.map(id => pri(nomeDe(est, id))).join(', ')}`);
  ctx.evento('todos', { tipo: 'ordemD20', ordem: T.ordem }); ctx.evento('mestre', { tipo: 'ordemD20', ordem: T.ordem });
  anunciarVez(ctx);
}
async function girarD20(ctx, j) {
  const est = ctx.estado, T = est.turno;
  const dentro = T.ordem.includes(j.id);
  if (T.fase === 'ordem') { if (T.d20[j.id] && !T.empate.includes(j.id)) throw erro('Você já girou. Aguarde os colegas.', 409); }
  else if (T.fase === 'jogo' && dentro) throw erro('A ordem já está definida.', 409);
  else if (T.fase === 'lobby' && j.d20) throw erro('Você já girou o D20.', 409);
  const v = 1 + rnd(20); T.d20[j.id] = [...(T.d20[j.id] || []), v]; if (!j.d20) j.d20 = v; T.empate = T.empate.filter(id => id !== j.id); ctx.sujo(j); ctx.mudou();
  ctx.evento('mestre', { tipo: 'd20', pid: j.id, v, desempate: T.d20[j.id].length > 1 });
  ctx.evento('todos', { tipo: 'd20', pid: j.id, n: j.nome, v });
  if (T.fase === 'jogo' && !dentro) { T.ordem.push(j.id); ctx.mudou(); log(ctx, `${j.nome} entrou na fila (D20 = ${v})`); return { d20: v, fila: T.ordem.length }; }
  if (T.fase === 'ordem') resolverOrdem(ctx);
  return { d20: v, empate: T.empate.includes(j.id), fase: T.fase };
}
// ---------- vez ----------
function anunciarVez(ctx) {
  const est = ctx.estado, T = est.turno, pid = T.ordem[T.vez]; if (!pid) return;
  const prox = T.ordem[(T.vez + 1) % T.ordem.length];
  ctx.evento('todos', { tipo: 'vez', pid, n: nomeDe(est, pid), rodada: T.rodada, prox });
  ctx.evento('mestre', { tipo: 'vez', pid, rodada: T.rodada });
  ctx.evento(pid, { tipo: 'suaVez', rodada: T.rodada });
}
function avancarVez(ctx, motivo) {
  const est = ctx.estado, T = est.turno, n = T.ordem.length; if (!n) return;
  const ant = T.ordem[T.vez];
  if (motivo === 'tempo' && !T.jogou) { log(ctx, `${nomeDe(est, ant)} perdeu a vez (não jogou a tempo)`); ctx.evento(ant, { tipo: 'push', app: 'Vez', titulo: 'Você perdeu a vez', texto: 'O tempo acabou. Na próxima rodada você joga de novo.' }); }
  if (motivo === 'pulado') log(ctx, `Professor pulou a vez de ${nomeDe(est, ant)}`);
  let k = T.vez;
  for (let t = 0; t < n; t++) { k = (k + 1) % n; if (k === 0) T.rodada++; if (ativo(est.pub[T.ordem[k]])) break; }
  if (!ativo(est.pub[T.ordem[k]])) { T.vez = k; T.jogou = false; ctx.mudou(); return; } // todos chegaram
  T.vez = k; T.jogou = false; T.desde = Date.now(); ctx.mudou(); anunciarVez(ctx);
}
async function talvezPassar(ctx, j) {
  const est = ctx.estado, T = est.turno; if (!turnoVez(est) || T.fase !== 'jogo') return;
  if (T.ordem[T.vez] === j.id && T.jogou && !j.pendente && !(j.fila || []).length) avancarVez(ctx, 'ok');
}
function checarVez(ctx) {
  const est = ctx.estado, T = est.turno; if (!T || !turnoVez(est) || T.fase !== 'jogo' || !T.ordem.length) return;
  const pid = T.ordem[T.vez];
  if (!ativo(est.pub[pid])) return avancarVez(ctx, 'saiu');
  const lim = (est.cfg.timeoutVez || 0) * 1000;
  if (lim && Date.now() - T.desde > lim * (T.jogou ? 2 : 1)) avancarVez(ctx, 'tempo');
}

// ---------- dado ----------
const REFLEXOES = [
  { tit: 'Ficou parado(a): o que você quer da vida?', txt: 'O dado deu 0. Um mês passou e você ficou pensando no futuro. Se tivesse que escolher uma prioridade para os próximos 5 anos?', op: [['Estudar e me qualificar', { pla: 2 }, { est: 2 }], ['Ganhar dinheiro logo', { imp: 1, emp: 1 }, { rep: 1 }], ['Curtir enquanto sou jovem', { imp: 2 }, { fel: 3 }], ['Ajudar minha família', { cau: 2 }, { fel: 1 }]] },
  { tit: 'Dado 0: conversa na cozinha', txt: 'Sua mãe pergunta quanto você já guardou este ano. Silêncio. O que você responde?', op: [['"Nada ainda, mas vou começar"', { pla: 1 }, {}], ['"Guardo um pouco todo mês"', { pou: 2 }, { fel: 1 }], ['"Dinheiro é para gastar"', { imp: 2 }, { fel: 1 }]] },
  { tit: 'Dado 0: o primeiro salário imaginário', txt: 'Você ficou na mesma casa. Imagine: caiu seu primeiro salário de R$ 1.800. O que sai primeiro?', op: [['Ajuda em casa e uma reserva', { pou: 2, cau: 1 }, { fel: 1 }], ['Um tênis novo e uma pizza', { imp: 2 }, { fel: 3 }], ['Um curso', { pla: 2 }, { est: 2 }]] },
  { tit: 'Dado 0: carro, moto ou ônibus?', txt: 'Na fila do ônibus, você faz as contas: carro dá liberdade, mas tem IPVA, seguro, gasolina e parcela. Qual seu plano?', op: [['Juntar e comprar à vista, mesmo que demore', { pou: 2 }, {}], ['Financiar assim que tiver emprego', { imp: 1 }, { fel: 1 }], ['Ônibus e bike por enquanto', { pou: 1, cau: 1 }, { sau: 2 }]] },
  { tit: 'Dado 0: o celular trincado', txt: 'A tela do seu celular trincou mais um pouco. Trocar agora em 12x ou aguentar mais?', op: [['Aguento e junto para comprar à vista', { pou: 2 }, {}], ['Parcelo um novo em 12x', { imp: 2 }, { fel: 2 }], ['Conserto só a tela', { pla: 1 }, {}]] },
  { tit: 'Dado 0: morar sozinho(a)?', txt: 'Um amigo vai dividir apartamento e te chamou. Aluguel, luz, internet, mercado. Você topa sair de casa já?', op: [['Ainda não, quero juntar primeiro', { pou: 2 }, {}], ['Topo, liberdade tem preço', { imp: 1 }, { fel: 3 }], ['Só quando tiver emprego fixo', { pla: 2 }, {}]] },
  { tit: 'Dado 0: o sonho', txt: 'Deitado(a), olhando o teto: qual é o sonho que você quer realizar até os 30?', op: [['Casa própria', { pou: 1, pla: 1 }, {}], ['Meu próprio negócio', { emp: 2 }, {}], ['Viajar o mundo', { imp: 1 }, { fel: 2 }], ['Uma carreira estável', { cau: 2 }, {}]] },
  { tit: 'Dado 0: crédito fácil', txt: 'Chegou SMS: "Você tem R$ 3.000 pré-aprovados, sem consulta!". O que você pensa?', op: [['Golpe ou juros altíssimos. Apago.', { cau: 2 }, {}], ['Vou ver as condições', { pla: 1 }, {}], ['Dinheiro na mão, já tenho onde gastar', { imp: 2, ris: 1 }, {}]] },
];
async function parado(ctx, j, casa) {
  j.reflexoes = j.reflexoes || []; const livres = REFLEXOES.map((r, i) => i).filter(i => !j.reflexoes.includes(i));
  if (!livres.length) { ctx.evento(j.id, { tipo: 'push', app: 'Vida', titulo: 'Dado 0', texto: 'Um mês passou. Você ficou na mesma casa.' }); return {}; }
  const i = livres[rnd(livres.length)]; j.reflexoes.push(i); const r = REFLEXOES[i];
  enfileirar(ctx, j, { tipo: 'pergunta', tit: r.tit, txt: r.txt, op: r.op.map(([t, p, ef]) => ({ t, p, ef, r: 'Anotado. Essa escolha conta no seu perfil.' })) });
  return {};
}
async function jogar(ctx, j) {
  const est = ctx.estado, T = est.turno; checarVez(ctx);
  if (turnoVez(est)) {
    if (T.fase !== 'jogo') throw erro(T.fase === 'ordem' ? 'Primeiro todo mundo gira o D20 para decidir a ordem.' : 'Aguarde o professor iniciar.', 409);
    if (!T.ordem.includes(j.id)) throw erro('Gire o D20 para entrar na fila.', 409);
    const atual = T.ordem[T.vez]; if (atual !== j.id) throw erro(`Agora é a vez de ${pri(nomeDe(est, atual))}. Aguarde a sua.`, 409);
    if (T.jogou) throw erro('Você já jogou nesta vez.', 409);
  }
  const tipo = tipoDado(est, j); const dado = tipo === 'bin' ? rnd(2) : 1 + rnd(6);
  const r = await _jogarDado3(ctx, j, { dado, parado: ctx.parado5 || parado });
  r.dadoTipo = tipo;
  if (turnoVez(est) && T.fase === 'jogo') { T.jogou = true; T.ult = { pid: j.id, dado: r.dado, tipo, para: r.para }; ctx.mudou(); ctx.evento('todos', { tipo: 'jogouVez', pid: j.id, n: j.nome, dado: r.dado, dt: tipo, para: r.para, cam: r.cam }); }
  // o dado evolui
  if (j.dadoTipo !== 'd6' && tipoDado(est, j) === 'd6') { j.dadoTipo = 'd6'; r.evoluiu = true; ctx.evento(j.id, { tipo: 'dadoEvoluiu' }); ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Dado', resposta: 'A vida acelerou: agora joga D6' }); log(ctx, `${j.nome}: o dado virou D6`); }
  r.dadoTipoDepois = j.dadoTipo; ctx.sujo(j);
  await talvezPassar(ctx, j);
  return r;
}

// ---------- bens: carro ----------
function recalcBens(j) { j.bensValor = Math.round(j.carro ? j.carro.valor : 0); j.imovel = Math.round((j.imoveis || []).reduce((s, i) => s + i.valor, 0)); }
function quitarDivida(j, id) { const d = (j.dividas || []).find(x => x.id === id); if (!d) return 0; j.dividas = j.dividas.filter(x => x !== d); return Math.round(d.saldo); }
const ultDivida = (j) => j.dividas[j.dividas.length - 1];
function comprarCarro(ctx, j, a) {
  const c = CARROS[a.m]; if (!c) throw erro('Modelo inválido');
  if (c.cnh && !j.cnh) throw erro('Para dirigir precisa de CNH. Tire na Autoescola (app Garagem).');
  if (j.consorcio && !j.consorcio.contemplado && a.modo === 'consorcio') throw erro('Você já tem um consórcio em andamento.');
  const I = idx(ctx), P = Math.round(c.preco * I); const msgs = [];
  // carro atual entra na troca
  let troca = 0; if (j.carro && a.modo !== 'consorcio') { troca = Math.round(j.carro.valor * .92); if (j.carro.fin) { const s = quitarDivida(j, j.carro.fin); troca -= s; if (troca < 0) { throw erro(`Seu ${j.carro.nome} vale menos do que falta pagar dele (${brl(s)}). Quite antes de trocar.`); } } msgs.push(`Seu ${j.carro.nome} entrou na troca por ${brl(troca)}.`); }
  const modo = a.modo || 'vista';
  if (modo === 'vista') { const falta = P - troca; if (j.dinheiro < falta) throw erro(`Faltam ${brl(falta - Math.max(0, j.dinheiro))} para pagar à vista.`); mov(j, -falta, `Compra à vista: ${c.nome}`, 'transporte'); msgs.push(`Pagou ${brl(falta)} à vista. Zero juros.`); }
  else if (modo === 'fin') {
    if (j.negativado) throw erro('Financiamento negado: nome negativado.');
    const n = clamp(+a.n || 48, 12, 60); const entrada = Math.max(Math.round(P * clamp(+a.entrada || .2, .2, .9)), 0); const doBolso = Math.max(0, entrada - troca);
    if (j.dinheiro < doBolso) throw erro(`Entrada de ${brl(entrada)} (mínimo 20%). Faltam ${brl(doBolso - Math.max(0, j.dinheiro))}.`);
    const fin = P - Math.max(entrada, troca); const s = simular(fin, TAXA_CDC, n);
    if (renda(j) < s.p1 / .3) throw erro(`O banco negou: a parcela de ${brl(s.p1)} passa de 30% da sua renda (${brl(renda(j))}).`);
    if (doBolso) mov(j, -doBolso, `Entrada: ${c.nome}`, 'transporte');
    if (fin > 0) { novaDivida(j, `Financiamento ${c.nome}`, fin, TAXA_CDC, n); conceito(ctx, j, 'parcelamento'); msgs.push(`Financiou ${brl(fin)} em ${n}x de ${brl(s.p1)} (1,89% ao mês). No fim, o carro terá custado ${brl(P - fin + s.total)}: ${brl(s.juros)} só de juros.`); }
  } else if (modo === 'consorcio') {
    if (j.negativado) throw erro('Consórcio negado: nome negativado.');
    const n = 60, total = Math.round(P * (1 + TAXA_ADM_CONSORCIO)); const parc = total / n; if (renda(j) < parc / .3) throw erro(`A parcela de ${brl(parc)} passa de 30% da sua renda.`);
    novaDivida(j, `Consórcio ${c.nome}`, total, 0, n); j.consorcio = { m: a.m, nome: c.nome, valor: P, total, n, desde: j.mes, contemplado: false, div: ultDivida(j).id, seguro: !!a.seguro };
    log(ctx, `${j.nome} entrou num consórcio: ${c.nome}`); ctx.sujo(j);
    return { msgs: [`Consórcio de ${n} meses: ${brl(parc)} por mês, sem juros, mas com ${Math.round(TAXA_ADM_CONSORCIO * 100)}% de taxa de administração (${brl(total - P)}).`, 'O carro só chega quando você for contemplado(a) por sorteio. Pode ser no mês que vem, pode ser no fim.'] };
  } else throw erro('Forma de pagamento inválida');
  const zero = /0 km/.test(c.cat); const valor = Math.round(P * (zero ? .88 : 1));
  j.carro = { m: a.m, nome: c.nome, forma: c.forma, cap: c.cap, valor, compra: P, seguro: !!a.seguro && c.seguro > 0, desde: j.mes, fin: modo === 'fin' && ultDivida(j) && /^Financiamento /.test(ultDivida(j).nome) ? ultDivida(j).id : null };
  if (zero) msgs.push(`Saiu da loja, desvalorizou: o ${c.nome} agora vale ${brl(valor)} na tabela.`);
  if (!j.carro.seguro && c.seguro) msgs.push('Sem seguro: se bater ou roubarem, o prejuízo é todo seu.');
  recalcBens(j); attr(ctx, j, { fel: 5, rep: c.preco > 150000 ? 3 : 1 }); j.compras4.push({ tipo: 'carro', nome: c.nome, v: P, modo, m: j.mes });
  log(ctx, `${j.nome} comprou ${c.nome} (${modo === 'fin' ? 'financiado' : 'à vista'})`); _grupo(ctx, `${pri(j.nome)} tá de ${c.forma === 'moto' ? 'moto' : c.forma === 'bike' ? 'bike' : 'carro'} novo: ${c.nome} 🚗`, null);
  ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Garagem', resposta: `Comprou ${c.nome} · ${modo === 'fin' ? 'financiado' : 'à vista'} · ${brl(P)}` });
  ctx.sujo(j); return { msgs, carro: j.carro };
}
function venderCarro(ctx, j) {
  const c = j.carro; if (!c) throw erro('Você não tem veículo.');
  let v = Math.round(c.valor * .92); const msgs = [];
  if (c.fin) { const s = quitarDivida(j, c.fin); v -= s; msgs.push(`Quitou o financiamento: ${brl(s)}.`); }
  mov(j, v, `Venda: ${c.nome}`, 'outros'); msgs.push(`Vendeu o ${c.nome}. ${v >= 0 ? `Sobrou ${brl(v)}.` : `Ainda pagou ${brl(-v)} do próprio bolso.`}`);
  j.carro = null; recalcBens(j); log(ctx, `${j.nome} vendeu o ${c.nome}`); ctx.sujo(j); return { msgs };
}
function tirarCNH(ctx, j, modo) {
  if (j.cnh) throw erro('Você já tem CNH.'); const I = idx(ctx), v = Math.round(CNH.paga * I);
  if (modo === 'social') { if (renda(j) > 2 * 1518 * I) throw erro('CNH Social é para renda de até 2 salários mínimos.'); if (j.cnhSocialTentou === j.cap) throw erro('Você já tentou o sorteio neste capítulo.'); j.cnhSocialTentou = j.cap; ctx.sujo(j);
    if (Math.random() < .4) { j.cnh = true; attr(ctx, j, { fel: 6 }); log(ctx, `${j.nome} ganhou a CNH Social`); return { msgs: ['Você foi sorteado(a) na CNH Social! Carteira de graça.'] }; }
    return { msgs: ['Não foi sorteado(a) desta vez. Dá para tentar de novo no próximo capítulo.'] }; }
  if (modo === 'cartao') cobrarCartao(ctx, j, v, 'Autoescola Vice', 10, 0, 'educacao');
  else { if (j.dinheiro < v) throw erro(`A autoescola custa ${brl(v)}. Saldo insuficiente.`); mov(j, -v, 'Autoescola: CNH A/B', 'educacao'); }
  j.cnh = true; attr(ctx, j, { fel: 4, rep: 1 }); log(ctx, `${j.nome} tirou a CNH`); ctx.sujo(j); return { msgs: ['Passou na prova prática de primeira. CNH na mão.'] };
}
// ---------- bens: celular ----------
function trocarCelular(ctx, j, a) {
  const m = CELULARES.find(c => c.ap === a.ap); if (!m) throw erro('Modelo inválido'); if (m.ap === j.aparelho) throw erro('Você já tem esse modelo.');
  const I = idx(ctx), P = Math.round(m.preco * I), nome = modeloAp(m.ap), msgs = [];
  const atual = CELULARES.find(c => c.ap === j.aparelho); const usado = Math.round((atual ? atual.preco : 400) * I * ((j.defeitos || []).length ? .08 : .2));
  const modo = a.modo || 'pix';
  if (modo === 'pix') { const v = Math.round(P * .95); if (j.dinheiro < v) throw erro(`No Pix sai ${brl(v)}. Saldo insuficiente.`); mov(j, -v, `${nome} (Pix com 5% off)`, 'compras'); msgs.push(`Pagou ${brl(v)} no Pix, com 5% de desconto.`); }
  else if (modo === 'cartao') { cobrarCartao(ctx, j, P, nome, 10, 0, 'compras'); msgs.push(`10x de ${brl(P / 10)} sem juros no cartão. A fatura dos próximos 10 meses já tem dono.`); }
  else if (modo === 'crediario') { if (j.negativado) throw erro('Crediário negado: nome negativado.'); const n = 12; const s = simular(P, TAXA_CREDIARIO, n); novaDivida(j, `Crediário ${nome}`, P, TAXA_CREDIARIO, n); conceito(ctx, j, 'parcelamento'); msgs.push(`Crediário: 12x de ${brl(s.p1)} (4,9% ao mês). Total ${brl(s.total)}: ${brl(s.juros)} de juros por um celular de ${brl(P)}.`); }
  else throw erro('Forma de pagamento inválida');
  if (usado > 0) { mov(j, usado, `Venda do celular antigo (${modeloAp(j.aparelho)})`, 'outros'); msgs.push(`Vendeu o antigo por ${brl(usado)}.`); }
  j.aparelho = m.ap; j.defeitos = []; j.celular = { ap: m.ap, des: m.des, cam: m.cam, desde: j.mes }; attr(ctx, j, { fel: 4 }); j.compras4.push({ tipo: 'celular', nome, v: P, modo, m: j.mes });
  ctx.evento(j.id, { tipo: 'novoCelular', ap: m.ap, nome }); log(ctx, `${j.nome} trocou de celular: ${nome}`); ctx.sujo(j); return { msgs };
}
function consertarCelular(ctx, j) {
  const d = j.defeitos || []; if (!d.length) throw erro('Seu celular não tem defeito.'); const I = idx(ctx);
  const v = Math.round(d.reduce((s, x) => s + (CONSERTO[x === 'trinca' ? 'tela' : x] || 300), 0) * I);
  if (j.dinheiro < v) throw erro(`O conserto sai ${brl(v)}. Saldo insuficiente.`); mov(j, -v, 'Assistência técnica: conserto do celular', 'compras');
  j.defeitos = []; ctx.evento(j.id, { tipo: 'consertar' }); ctx.sujo(j); return { msgs: [`Celular consertado por ${brl(v)}. Tela nova, bateria nova.`] };
}
// ---------- bens: imóveis ----------
function sairDoAluguel(ctx, j, msgs) { if (j.morada && j.morada.tipo === 'aluguel') { if (j.morada.caucao) { mov(j, j.morada.caucao, 'Devolução da caução', 'moradia'); msgs.push(`A caução de ${brl(j.morada.caucao)} voltou.`); } j.morada = null; } }
function alugarImovel(ctx, j, id) {
  const im = IMOVEIS.find(x => x.id === id); if (!im) throw erro('Imóvel inválido'); const I = idx(ctx), al = Math.round(im.aluguel * I), cond = Math.round(im.cond * I), msgs = [];
  if (j.morada && j.morada.id === id) throw erro('Você já mora aí.');
  const caucao = al * 3; let fiador = renda(j) >= (al + cond) * 3;
  if (!fiador && j.dinheiro < caucao) throw erro(`A imobiliária pede renda de 3x o aluguel (${brl((al + cond) * 3)}) ou caução de 3 aluguéis (${brl(caucao)}).`);
  sairDoAluguel(ctx, j, msgs); for (const x of j.imoveis) x.mora = false;
  if (!fiador) { mov(j, -caucao, `Caução: ${im.nome}`, 'moradia'); msgs.push(`Sem renda de 3x o aluguel: pagou ${brl(caucao)} de caução (volta quando você sair).`); }
  j.morada = { tipo: 'aluguel', id, nome: im.nome, regiao: im.regiao, aluguel: al, cond, caucao: fiador ? 0 : caucao, desde: j.mes }; j.moradia = 'aluguel4';
  conceito(ctx, j, 'aluguel'); attr(ctx, j, { fel: 4 }); log(ctx, `${j.nome} alugou: ${im.nome}`); msgs.push(`Contrato assinado: ${brl(al)} de aluguel${cond ? ` + ${brl(cond)} de condomínio` : ''} por mês.`);
  ctx.sujo(j); return { msgs };
}
function comprarImovel(ctx, j, a) {
  const im = IMOVEIS.find(x => x.id === a.id); if (!im) throw erro('Imóvel inválido'); const I = idx(ctx), P = Math.round(im.preco * I), msgs = [];
  if ((j.imoveis || []).some(x => x.id === im.id)) throw erro('Você já tem esse imóvel.');
  const itbi = Math.round(P * .04); const modo = a.modo || 'vista'; const fgts = a.fgts ? Math.min(j.fgts || 0, P) : 0;
  let divId = null;
  if (modo === 'vista') { const falta = P + itbi - fgts; if (j.dinheiro < falta) throw erro(`À vista: ${brl(P)} + ${brl(itbi)} de ITBI e cartório. Faltam ${brl(falta - Math.max(0, j.dinheiro))}.`); mov(j, -falta, `Compra à vista: ${im.nome} (com ITBI)`, 'moradia'); msgs.push(`Pagou à vista, sem um centavo de juros.`); }
  else if (modo === 'sac' || modo === 'price') {
    if (j.negativado) throw erro('Financiamento negado: nome negativado.');
    const n = clamp(+a.n || 360, 60, 420), entrada = Math.round(P * clamp(+a.entrada || .2, .2, .9)), doBolso = Math.max(0, entrada - fgts) + itbi;
    if (j.dinheiro < doBolso) throw erro(`Entrada de ${brl(entrada)} (20%) + ${brl(itbi)} de ITBI e cartório${fgts ? `, usando ${brl(fgts)} do FGTS` : ''}. Faltam ${brl(doBolso - Math.max(0, j.dinheiro))}.`);
    const fin = P - entrada; const s = simular(fin, TAXA_IMOB, n, modo);
    if (renda(j) < s.p1 / .3) throw erro(`O banco negou: a primeira parcela (${brl(s.p1)}) passa de 30% da sua renda (${brl(renda(j))}). Junte mais entrada ou aumente o prazo.`);
    mov(j, -doBolso, `Entrada + ITBI: ${im.nome}`, 'moradia');
    novaDivida(j, `Financiamento ${im.nome}`, fin, TAXA_IMOB, n); const d = ultDivida(j); divId = d.id;
    if (modo === 'sac') { d.sac = true; d.amort = fin / n; d.parcela = Math.round((d.amort + fin * TAXA_IMOB) * 100) / 100; }
    conceito(ctx, j, 'financiamento');
    msgs.push(`${modo === 'sac' ? 'SAC' : 'Tabela Price'}: ${n} parcelas, ${modo === 'sac' ? `começando em ${brl(s.p1)} e terminando em ${brl(s.pn)}` : `fixas de ${brl(s.p1)}`}. Total pago ao banco: ${brl(s.total)} (${brl(s.juros)} de juros).`);
  } else throw erro('Forma de pagamento inválida');
  if (fgts) { j.fgts = Math.round((j.fgts || 0) - fgts); msgs.push(`Usou ${brl(fgts)} do FGTS.`); }
  const morar = a.morar !== false;
  if (morar) { sairDoAluguel(ctx, j, msgs); for (const x of j.imoveis) x.mora = false; j.moradia = 'propria'; j.morada = { tipo: 'propria', id: im.id, nome: im.nome, regiao: im.regiao, desde: j.mes }; }
  j.imoveis.push({ iid: 'i' + I2.prox(ctx), id: im.id, nome: im.nome, regiao: im.regiao, valor: P, compra: P, fin: divId, mora: morar, alugado: false, aluguel: Math.round(im.aluguel * I), cond: Math.round(im.cond * I), desde: j.mes });
  recalcBens(j); attr(ctx, j, { fel: 10, rep: 3 }); j.compras4.push({ tipo: 'imovel', nome: im.nome, v: P, modo, m: j.mes });
  log(ctx, `${j.nome} comprou: ${im.nome} (${modo === 'vista' ? 'à vista' : modo.toUpperCase()})`);
  ctx.sujo(j); return { msgs, casaNova: true };
}
function venderImovel(ctx, j, iid) {
  const x = (j.imoveis || []).find(i => i.iid === iid); if (!x) throw erro('Imóvel não encontrado'); const msgs = [];
  let v = Math.round(x.valor * (1 - CORRETAGEM)); if (x.fin) { const s = quitarDivida(j, x.fin); v -= s; msgs.push(`Quitou o financiamento: ${brl(s)}.`); }
  mov(j, v, `Venda: ${x.nome} (menos 6% de corretagem)`, 'outros'); j.imoveis = j.imoveis.filter(i => i !== x);
  if (x.mora) { j.moradia = 'pais'; j.morada = null; msgs.push('Você voltou para a casa dos pais até achar outro lugar.'); }
  msgs.push(`Vendeu ${x.nome}. ${v >= 0 ? `Entraram ${brl(v)}.` : `Ainda faltou ${brl(-v)}.`}`); recalcBens(j); log(ctx, `${j.nome} vendeu ${x.nome}`); ctx.sujo(j); return { msgs };
}
function alugarProprio(ctx, j, iid, on) {
  const x = (j.imoveis || []).find(i => i.iid === iid); if (!x) throw erro('Imóvel não encontrado');
  if (on && x.mora) throw erro('Você mora nele. Mude antes de alugar para alguém.'); x.alugado = !!on; ctx.sujo(j);
  return { msgs: [on ? `Anunciado para alugar por ${brl(x.aluguel)}. A imobiliária fica com 10%.` : 'Imóvel retirado do aluguel.'] };
}
function morarEm(ctx, j, iid) {
  const x = (j.imoveis || []).find(i => i.iid === iid); if (!x) throw erro('Imóvel não encontrado'); const msgs = [];
  sairDoAluguel(ctx, j, msgs); for (const i of j.imoveis) i.mora = false; x.mora = true; x.alugado = false; j.moradia = 'propria'; j.morada = { tipo: 'propria', id: x.id, nome: x.nome, regiao: x.regiao, desde: j.mes };
  ctx.sujo(j); msgs.push(`Mudança feita: agora você mora em ${x.nome}.`); return { msgs };
}

// ---------- custos de cada mês ----------
function mesExtra(ctx, j, res) {
  const I = idx(ctx), anual = j.mes % 12 === 0;
  const c = j.carro;
  if (c) { const m = CARROS[c.m];
    mov(j, -(m.comb + m.manut) * I, `${c.nome}: combustível e manutenção`, 'transporte', res);
    if (c.seguro) mov(j, -m.preco * m.seguro * I / 12, `Seguro do ${c.nome}`, 'transporte', res);
    if (anual) { if (m.ipva) mov(j, -c.valor * m.ipva, `IPVA + licenciamento: ${c.nome}`, 'impostos', res); c.valor = Math.round(c.valor * (1 - m.depr)); }
    if (Math.random() < .004 && c.forma !== 'bike') { const pre = c.seguro ? Math.round(c.valor * .05) : Math.round(c.valor * .35); mov(j, -pre, c.seguro ? 'Batida: franquia do seguro' : 'Batida sem seguro: conserto', 'transporte', res); ctx.evento(j.id, { tipo: 'push', app: 'Garagem', titulo: 'Batida no trânsito', texto: c.seguro ? `O seguro cobriu. Você pagou só a franquia: ${brl(pre)}.` : `Sem seguro: ${brl(pre)} de conserto.` }); }
    const lugares = 1 + (j.relacao === 'casado' ? 1 : 0) + (j.filhos || 0);
    if (lugares > c.cap && !j.avisoCap) { j.avisoCap = 1; ctx.evento(j.id, { tipo: 'push', app: 'Garagem', titulo: 'Não cabe todo mundo', texto: `Sua família tem ${lugares} pessoas e o ${c.nome} leva ${c.cap}. Hora de pensar num carro maior?` }); }
  }
  if (j.consorcio && !j.consorcio.contemplado) { const k = j.consorcio; const meses = j.mes - k.desde; if (Math.random() < 1 / Math.max(2, k.n - meses) || meses >= k.n) { k.contemplado = true; const m = CARROS[k.m];
    j.carro = { m: k.m, nome: m.nome, forma: m.forma, cap: m.cap, valor: Math.round(k.valor * .88), compra: k.valor, seguro: k.seguro, desde: j.mes, fin: null }; recalcBens(j);
    ctx.evento(j.id, { tipo: 'push', app: 'Garagem', titulo: 'Contemplado(a) no consórcio!', texto: `Depois de ${meses} meses, o ${m.nome} é seu. As parcelas continuam até o fim.` }); log(ctx, `${j.nome} foi contemplado(a) no consórcio`); } }
  // moradia
  if (j.morada && j.morada.tipo === 'aluguel' && j.moradia !== 'aluguel4') j.morada = null; // mudou por outra carta
  if (j.morada && j.morada.tipo === 'propria' && j.moradia !== 'propria') { for (const x of j.imoveis) x.mora = false; j.morada = null; }
  if (j.moradia === 'aluguel4' && j.morada) mov(j, -(j.morada.aluguel + j.morada.cond), `Aluguel + condomínio: ${j.morada.nome}`, 'moradia', res);
  for (const x of j.imoveis || []) {
    if (anual) { mov(j, -x.valor * IPTU_ANO, `IPTU: ${x.nome}`, 'impostos', res); x.valor = Math.round(x.valor * 1.01); }
    if (x.cond && !x.alugado) mov(j, -x.cond, `Condomínio: ${x.nome}`, 'moradia', res);
    if (x.alugado) { if (Math.random() < .9) mov(j, x.aluguel * (1 - ADM_ALUGUEL), `Aluguel recebido: ${x.nome}`, 'extra', res); else if (res) res.push([`${x.nome} ficou vago este mês`, 0, null]); }
  }
  if (anual) recalcBens(j);
}

// ---------- casas novas do tabuleiro ----------
const TROCO = 'Agora não';
function opcoesCarro(ctx, j) {
  const I = idx(ctx), r = renda(j), din = Math.max(0, j.dinheiro);
  const lista = Object.entries(CARROS).filter(([id, c]) => id !== (j.carro || {}).m && (c.cnh ? j.cnh : true));
  const cabe = 1 + (j.relacao === 'casado' ? 1 : 0) + (j.filhos || 0);
  const pts = (c) => Math.abs(c.preco * I - Math.max(din * 1.5, r * 20)) + (c.cap < cabe ? 1e6 : 0);
  return lista.sort((a, b) => pts(a[1]) - pts(b[1])).slice(0, 3).map(([id, c]) => { const P = c.preco * I, s = simular(P * .8, TAXA_CDC, 48);
    return din >= P ? { t: `${c.nome} à vista (${brl(P)})`, x4: { carro: { m: id, modo: 'vista', seguro: true } } } : { t: `${c.nome}: entrada ${brl(P * .2)} + 48x ${brl(s.p1)} (total ${brl(P * .2 + s.total)})`, x4: { carro: { m: id, modo: 'fin', n: 48, entrada: .2, seguro: true } }, p: { imp: 1 } }; });
}
async function cair4(ctx, j, casa) {
  const I = idx(ctx);
  switch (casa.tipo) {
    case 'cnh': if (j.cnh) return j.carro ? { tipo: 'imprevisto', tit: '🚦 Multa no correio', txt: 'Radar na avenida: 20 km/h acima. Multa e 5 pontos na carteira.', op: [{ t: `Pago com desconto de 40% pelo app (${brl(156 * I)})`, d: -156 * I, p: { pla: 1 } }, { t: `Deixo vencer (${brl(260 * I)} depois)`, d: -260 * I, p: { imp: 1 } }] } : null;
      return { tipo: 'cnh', tit: '🚦 Autoescola', txt: `Com CNH dá para ter carro ou moto, e muita vaga pede carteira. Custa cerca de ${brl(CNH.paga * I)}. ${CNH.txt}`, c: 'parcelamento',
        op: [{ t: `Pago à vista (${brl(CNH.paga * I)})`, x4: { cnh: 'paga' }, p: { pla: 1 } }, { t: `Parcelo em 10x no cartão (${brl(CNH.paga * I / 10)})`, x4: { cnh: 'cartao' }, p: { imp: 1 } }, { t: 'Tento a CNH Social (sorteio)', x4: { cnh: 'social' }, p: { pla: 1 } }, { t: 'Por enquanto ônibus e bicicleta', r: 'Sem carro, sem IPVA. O ônibus não espera, mas também não cobra seguro.', p: { pou: 1 } }] };
    case 'concessionaria': {
      if (!j.cnh) return { tipo: 'concessionaria', tit: '🚗 Feirão de carros', txt: 'Feirão no estacionamento do mercado. Sem CNH você só pode olhar ou levar uma bicicleta. A autoescola fica na esquina.', op: [{ t: `Bicicleta urbana (${brl(CARROS.bike.preco * I)})`, x4: { carro: { m: 'bike', modo: 'vista' } }, ef: { sau: 3 } }, { t: `Matrícula na autoescola (${brl(CNH.paga * I)})`, x4: { cnh: 'paga' } }, { t: 'Só olhei', r: 'O vendedor anotou seu telefone. Vai ligar.' }] };
      return { tipo: 'concessionaria', tit: j.carro ? `🚗 Troca do ${j.carro.nome}?` : '🚗 Concessionária', txt: `${j.carro ? `Seu ${j.carro.nome} vale hoje ${brl(j.carro.valor)}. ` : ''}O vendedor mostra as opções. Financiamento a 1,89% ao mês, entrada mínima de 20%. Lembre: IPVA (4%), seguro, combustível e manutenção vêm todo mês.`, c: 'parcelamento',
        op: [...opcoesCarro(ctx, j), { t: j.carro ? 'Fico com o meu' : TROCO, r: 'Comparar com calma no app Garagem é sempre melhor que decidir no feirão.', p: { pla: 1 } }] }; }
    case 'oficina': if (!j.carro || j.carro.forma === 'bike') return null; { const m = CARROS[j.carro.m]; const rev = Math.round(m.manut * 3 * I);
      return { tipo: 'oficina', tit: `🔧 Revisão do ${j.carro.nome}`, txt: `Barulho estranho na suspensão. O mecânico diz: revisão completa por ${brl(rev)}, ou só o necessário agora.`, op: [{ t: `Revisão completa (${brl(rev)})`, d: -rev, r: 'Carro em dia. O valor de revenda agradece.', p: { pla: 1 }, x4: { revisao: 1 } }, { t: `Só o necessário (${brl(rev / 3)})`, d: -rev / 3, r: 'Resolvido por enquanto.', p: { pou: 1 } }, { t: 'Deixo para depois', r: 'Três meses depois, quebrou na estrada. Guincho + peça.', d: -rev * 1.8, p: { imp: 1 } }] }; }
    case 'lojacel': { const atual = CELULARES.find(c => c.ap === j.aparelho) || { preco: 500, des: 1 }; const din = Math.max(0, j.dinheiro);
      const ops = CELULARES.filter(c => c.ap !== j.aparelho).sort((a, b) => Math.abs(a.preco * I - Math.max(din * .5, 1200)) - Math.abs(b.preco * I - Math.max(din * .5, 1200))).slice(0, 2);
      const top = CELULARES.filter(c => c.ap !== j.aparelho && c.des === 5).sort((a, b) => b.preco - a.preco)[0];
      if (top && !ops.includes(top)) ops.push(top);
      const opc = ops.map(c => { const P = c.preco * I; const s = simular(P, TAXA_CREDIARIO, 12); return din >= P * .95 ? { t: `${modeloAp(c.ap)} no Pix (${brl(P * .95)})`, x4: { celular: { ap: c.ap, modo: 'pix' } } } : { t: `${modeloAp(c.ap)}: 12x ${brl(s.p1)} no crediário (total ${brl(s.total)})`, x4: { celular: { ap: c.ap, modo: 'crediario' } }, p: { imp: 2 } }; });
      if ((j.defeitos || []).length) opc.unshift({ t: 'Só conserto o meu', x4: { consertar: 1 }, p: { pou: 1 } });
      return { tipo: 'lojacel', tit: '📱 Loja de celular', txt: `Seu ${modeloAp(j.aparelho)}${(j.defeitos || []).length ? ' está com defeito' : ` está com ${['muito pouco', 'pouco', 'bom', 'ótimo', 'top'][atual.des - 1]} desempenho`}. O vendedor jura que o novo muda sua vida.`, c: 'parcelamento', op: [...opc, { t: 'Fico com o meu', r: 'Celular bom é celular pago.', p: { pou: 2 } }] }; }
    case 'imobiliaria': case 'moradia': return cartaImobiliaria(ctx, j, casa);
    case 'pedagio': { const v = Math.round((j.carro && j.carro.forma !== 'bike' ? 14 : 6) * I); mov(j, -v, j.carro ? 'Pedágio' : 'Passagem intermunicipal', 'transporte'); ctx.evento(j.id, { tipo: 'push', app: 'Banco', titulo: j.carro ? 'Pedágio' : 'Passagem', texto: `${brl(v)} ${j.carro ? 'na praça de pedágio' : 'no ônibus intermunicipal'}.` }); return null; }
    case 'presente': return await presenteDeTodos(ctx, j);
  }
  return undefined; // o resto fica com a v3
}
function cartaImobiliaria(ctx, j, casa) {
  const I = idx(ctx), reg = casa.regiao || casa.bairro; const din = Math.max(0, j.dinheiro) + (j.fgts || 0);
  const daqui = IMOVEIS.filter(i => i.regiao === reg); const outros = IMOVEIS.filter(i => i.regiao !== reg).sort((a, b) => a.preco - b.preco);
  const lista = [...daqui, ...outros].filter(i => !(j.morada && j.morada.id === i.id) && !(j.imoveis || []).some(x => x.id === i.id)).slice(0, 2);
  const ops = [];
  for (const im of lista) { const P = im.preco * I, s = simular(P * .8, TAXA_IMOB, 360, 'sac');
    ops.push({ t: `Alugar ${im.nome}: ${brl((im.aluguel + im.cond) * I)}/mês`, x4: { alugar: im.id } });
    if (din >= P * .2 + P * .04) ops.push({ t: `Financiar ${im.nome} (SAC 30 anos): entrada ${brl(P * .2)}, 1ª parcela ${brl(s.p1)}`, x4: { imovel: { id: im.id, modo: 'sac', n: 360, entrada: .2, fgts: true } }, p: { pla: 1 } }); }
  const meu = (j.imoveis || []).find(x => !x.mora && !x.alugado); if (meu) ops.push({ t: `Alugar o meu ${meu.nome} para alguém (${brl(meu.aluguel)}/mês)`, x4: { alugarMeu: meu.iid }, p: { pla: 1 } });
  return { tipo: 'imobiliaria', tit: `🏠 Imobiliária · ${(REGIOES[reg] || {}).nome || 'Vice Varginha'}`, txt: `Hoje você mora: ${j.morada ? j.morada.nome + (j.morada.tipo === 'propria' ? ' (sua)' : ' (aluguel)') : 'com a família'}. Financiamento a 0,95% ao mês, entrada mínima de 20% + 4% de ITBI e cartório. Comprar ou alugar? Compare no app Imóveis.`, c: 'aluguel', op: [...ops.slice(0, 4), { t: 'Fico onde estou', r: 'Sem mudança.', p: { pou: 1 } }] };
}
async function presenteDeTodos(ctx, j) {
  const I = idx(ctx), v = Math.round(100 * I); const outros = (await ctx.todos()).filter(o => o.id !== j.id && o.status === 'ok' && !o.removido && !o.chegou);
  let total = 0; for (const o of outros) { const x = Math.min(v, Math.max(0, Math.round(o.dinheiro))); if (!x) continue; mov(o, -x, `Presente para ${pri(j.nome)} (casa PRESENTE)`, 'presentes'); total += x; ctx.evento(o.id, { tipo: 'push', app: 'Turma', titulo: `🎁 ${pri(j.nome)} caiu na casa PRESENTE`, texto: `Todo mundo deu ${brl(x)}. Saiu da sua conta.` }); ctx.sujo(o); }
  if (total) { mov(j, total, `Presentes da turma (${outros.length} pessoas)`, 'presentes'); j.pres = j.pres || { dados: 0, recebidos: 0, de: {} }; j.pres.recebidos += total; }
  _interacao(ctx, 'presente', j, null, `recebeu presente de todos na casa PRESENTE`, total);
  ctx.evento(j.id, { tipo: 'presente', de: 'Turma toda', pid: null, v: total, ptipo: 'casa', col: 'presente' });
  ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Casa PRESENTE', resposta: `Recebeu ${brl(total)} da turma` });
  return { tipo: 'presente', tit: '🎁 Todo mundo te deu presente!', txt: `Como no Jogo da Vida: cada colega te deu ${brl(v)}. Entraram ${brl(total)} na sua conta. O que você faz com o dinheiro?`, op: [{ t: 'Guardo na poupança', x: { investir: Math.round(total * .9) }, p: { pou: 2 } }, { t: 'Pago um lanche para a turma', d: -Math.round(total * .3), ef: { fel: 4, net: 3 }, p: { soc: 2 } }, { t: 'Gasto comigo', ef: { fel: 3 }, p: { imp: 1 } }] };
}

// ---------- decisões com efeitos da v4 ----------
async function aplicarX4(ctx, j, x, msgs) {
  const run = (f) => { try { const r = f(); if (r && r.msgs) msgs.push(...r.msgs); return r; } catch (e) { if (!e.status) throw e; msgs.push(e.message); return null; } };
  if (x.carro) run(() => comprarCarro(ctx, j, x.carro));
  if (x.cnh) run(() => tirarCNH(ctx, j, x.cnh));
  if (x.celular) run(() => trocarCelular(ctx, j, x.celular));
  if (x.consertar) run(() => consertarCelular(ctx, j));
  if (x.alugar) run(() => alugarImovel(ctx, j, x.alugar));
  if (x.imovel) { const r = run(() => comprarImovel(ctx, j, x.imovel)); if (r && r.casaNova) ctx._festa = 'casanova'; }
  if (x.alugarMeu) run(() => alugarProprio(ctx, j, x.alugarMeu, true));
  if (x.revisao && j.carro) { j.carro.valor = Math.round(j.carro.valor * 1.02); recalcBens(j); }
}
async function decidir4(ctx, j, i) {
  const c = j.pendente; if (!c) throw erro('Nada para decidir agora.'); const o = c.op[+i]; if (!o) throw erro('Opção inválida');
  const msgs4 = [];
  if (o.x4) await aplicarX4(ctx, j, o.x4, msgs4);
  const r = await _decidir3(ctx, j, i); r.msgs = [...msgs4, ...(r.msgs || [])];
  if (ctx._festa) { const f = ctx._festa; ctx._festa = null; await _coletivo(ctx, j, f); }
  await talvezPassar(ctx, j); return r;
}

// ---------- ações ----------
function ganchos(ctx) {
  // v5: o modo pode tratar casas e meses antes (ctx.cair5 / ctx.mes5); o que ele não tratar cai na v4
  ctx.cairExtra = ctx.cair5 ? async (c, j, casa) => { const r = await ctx.cair5(c, j, casa); return r !== undefined ? r : cair4(c, j, casa); } : cair4;
  ctx.mesExtra = ctx.mes5 ? (c, j, res) => { if (!ctx.mes5(c, j, res)) mesExtra(c, j, res); } : mesExtra;
}
export async function acaoJogador4(ctx, j, a) {
  ganchos(ctx); const est = ctx.estado;
  const aberta = () => { if (est.modoSala === 'fechada') throw erro('A sala foi encerrada pelo professor.', 409); };
  switch (a.tipo) {
    case 'd20': aberta(); return await girarD20(ctx, j);
    case 'dado': aberta(); checarVez(ctx); return await jogar(ctx, j);
    case 'decidir': aberta(); return await decidir4(ctx, j, a.op);
    case 'comprarCarro': aberta(); { const r = comprarCarro(ctx, j, a); return r; }
    case 'venderCarro': aberta(); return venderCarro(ctx, j);
    case 'cnh': aberta(); return tirarCNH(ctx, j, a.modo);
    case 'trocarCelular': aberta(); return trocarCelular(ctx, j, a);
    case 'consertarCelular': aberta(); return consertarCelular(ctx, j);
    case 'alugarImovel': aberta(); return alugarImovel(ctx, j, a.id);
    case 'comprarImovel': aberta(); { const r = comprarImovel(ctx, j, a); if (r.casaNova) await _coletivo(ctx, j, 'casanova'); return r; }
    case 'venderImovel': aberta(); return venderImovel(ctx, j, a.iid);
    case 'alugarMeu': aberta(); return alugarProprio(ctx, j, a.iid, a.on !== false);
    case 'morarEm': aberta(); return morarEm(ctx, j, a.iid);
    case 'vez': checarVez(ctx); return { turno: est.turno };
    default: { const r = await acaoJogador3(ctx, j, a); return r; }
  }
}
export async function acaoMestre4(ctx, a) {
  ganchos(ctx); const est = ctx.estado, T = est.turno;
  switch (a.tipo) {
    case 'iniciar': case 'modoSala': { const r = await acaoMestre3(ctx, a); est.rolaram = []; if (est.modoSala === 'aula' && T.fase === 'lobby') { T.fase = 'ordem'; ctx.evento('todos', { tipo: 'pedirD20' }); log(ctx, 'Todos giram o D20 para decidir a ordem'); resolverOrdem(ctx); }
      else if (est.modoSala === 'aula' && T.fase === 'jogo') { T.desde = Date.now(); T.jogou = false; anunciarVez(ctx); } ctx.mudou(); return r; }
    case 'tick': checarVez(ctx); return { turno: T };
    case 'fecharOrdem': if (T.fase === 'jogo') throw erro('A ordem já está definida.'); T.fase = 'ordem'; resolverOrdem(ctx, true); return { turno: T };
    case 'refazerOrdem': T.fase = 'ordem'; T.d20 = {}; T.ordem = []; T.empate = []; T.vez = 0; for (const j of await ctx.todos()) { j.d20 = null; ctx.sujo(j); } ctx.mudou(); ctx.evento('todos', { tipo: 'pedirD20' }); log(ctx, 'Professor pediu um novo D20'); return { turno: T };
    case 'pularVez': if (T.fase !== 'jogo') throw erro('Ainda não há fila.'); avancarVez(ctx, 'pulado'); return { turno: T };
    case 'vezDe': { const k = T.ordem.indexOf(a.pid); if (k < 0) throw erro('Jogador fora da fila.'); T.vez = k; T.jogou = false; T.desde = Date.now(); ctx.mudou(); anunciarVez(ctx); return { turno: T }; }
    case 'moverNaFila': { const k = T.ordem.indexOf(a.pid); if (k < 0) throw erro('Jogador fora da fila.'); const atual = T.ordem[T.vez]; T.ordem.splice(k, 1); T.ordem.splice(clamp(k + (+a.d || 0), 0, T.ordem.length), 0, a.pid); T.vez = Math.max(0, T.ordem.indexOf(atual)); ctx.mudou(); return { turno: T }; }
    case 'turnoCfg': { if (a.d6Cap != null) est.cfg.d6Cap = clamp(+a.d6Cap, 1, 7); if (a.timeoutVez != null) est.cfg.timeoutVez = clamp(+a.timeoutVez, 0, 900); if (a.turnos) est.cfg.turnos = a.turnos === 'livre' ? 'livre' : 'vez';
      if (est.cfg.turnos === 'vez' && est.modoSala === 'aula' && T.fase === 'lobby') { T.fase = 'ordem'; ctx.evento('todos', { tipo: 'pedirD20' }); }
      ctx.mudou(); log(ctx, `Turnos: ${est.cfg.turnos === 'vez' ? 'um de cada vez' : 'livre'} · D6 a partir do capítulo ${est.cfg.d6Cap} · tempo da vez ${est.cfg.timeoutVez || 'sem limite'} s`); return { cfg: est.cfg }; }
    case 'evoluirDado': { const js = a.pid ? [await ctx.jog(a.pid)] : (await ctx.todos()).filter(j => j.status === 'ok'); for (const j of js) { if (j.dadoTipo === 'd6') continue; j.forcaD6 = true; j.dadoTipo = 'd6'; ctx.evento(j.id, { tipo: 'dadoEvoluiu' }); ctx.sujo(j); } log(ctx, `Professor liberou o D6 para ${a.pid ? js[0].nome : 'todos'}`); return { n: js.length }; }
    case 'darBem': { const j = await ctx.jog(a.pid); const msgs = [];
      if (a.bem === 'cnh') j.cnh = true; else if (a.bem === 'carro' && CARROS[a.m]) { const c = CARROS[a.m]; j.cnh = j.cnh || c.cnh; j.carro = { m: a.m, nome: c.nome, forma: c.forma, cap: c.cap, valor: Math.round(c.preco * idx(ctx)), compra: 0, seguro: true, desde: j.mes, fin: null }; recalcBens(j); }
      else if (a.bem === 'celular' && CELULARES.find(c => c.ap === a.ap)) { const c = CELULARES.find(c => c.ap === a.ap); j.aparelho = c.ap; j.defeitos = []; j.celular = { ap: c.ap, des: c.des, cam: c.cam, desde: j.mes }; ctx.evento(j.id, { tipo: 'novoCelular', ap: c.ap, nome: modeloAp(c.ap) }); }
      else throw erro('Bem inválido');
      ctx.evento(j.id, { tipo: 'push', app: 'Professor', titulo: 'Presente do professor', texto: a.bem === 'cnh' ? 'CNH liberada.' : a.bem === 'carro' ? `Um ${j.carro.nome} na sua garagem.` : `Celular novo: ${modeloAp(j.aparelho)}.` }); ctx.sujo(j); return { msgs }; }
    case 'cartaBem': { const js = a.alvo === 'todos' || !a.alvo ? (await ctx.todos()).filter(j => j.status === 'ok') : [await ctx.jog(a.alvo)]; let n = 0;
      for (const j of js) { const c = await cair4(ctx, j, { tipo: a.casa, regiao: CASAS4[+j.pos] ? CASAS4[+j.pos].regiao : 'centro' }); if (c) { c.doMestre = true; enfileirar(ctx, j, c); n++; } } return { n }; }
    default: return await acaoMestre3(ctx, a);
  }
}
export { CAPITULOS };
