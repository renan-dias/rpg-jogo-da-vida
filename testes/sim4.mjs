// Simulação da v4 sem banco: N jogadores, D20 com empates, turnos por vez, dado 0/1 → D6, compras de carro, celular e imóvel.
// Uso: node testes/sim4.mjs [N] [aula|livre]
import { novoEstado4, novoJogador4, acaoJogador4, acaoMestre4 } from '../site/api/_lib/logica4.js';
import { patrimonio } from '../site/js/v2/regras.js';
import { CASAS4 } from '../site/js/v4/dados/tabuleiro4.js';
import { CARROS, IMOVEIS, CELULARES } from '../site/js/v4/dados/bens4.js';
const N = +process.argv[2] || 6, modo = process.argv[3] || 'aula';
const estado = novoEstado4('TESTE', { diretor: 2 });
const js = new Map(); const tiposEv = {}; const evTodos = [];
const ctx = { estado, js, codigo: 'TESTE', jog: async id => { const j = js.get(id); if (!j) throw Object.assign(new Error('Jogador não encontrado'), { status: 404 }); return j; }, todos: async () => [...js.values()],
  sujo(j) { const p = estado.pub[j.id] || {}; estado.pub[j.id] = { ...p, n: j.nome, st: j.status, pos: j.pos, ch: j.chegou ? 1 : 0, rm: j.removido ? 1 : 0 }; }, mudou() {},
  evento(a, d) { tiposEv[d.tipo] = (tiposEv[d.tipo] || 0) + 1; if (a === 'todos') evTodos.push(d); }, posts: { push() {} }, cli: { query: async () => ({ rows: [] }) } };
const nomes = ['Ana', 'Bruno', 'Carla', 'Davi', 'Elis', 'Fábio', 'Gabi', 'Heitor'];
for (let i = 0; i < N; i++) { const j = novoJogador4(estado); delete j._novo; js.set(j.id, j); await acaoJogador4(ctx, j, { tipo: 'perfil', nome: nomes[i % 8] + ' ' + i }); ctx.sujo(j); }
const erros = {}; const nErr = (e) => { erros[e.message] = (erros[e.message] || 0) + 1; if (!e.status) { console.error(e); process.exit(1); } };
const resolver = async (j) => { let k = 0; while (j.pendente && k++ < 20) await acaoJogador4(ctx, j, { tipo: 'decidir', op: Math.floor(Math.random() * j.pendente.op.length) }).catch(nErr); };
await acaoMestre4(ctx, { tipo: 'iniciar', modo });
const T = estado.turno; console.log('fase depois de iniciar:', T.fase);
// D20 (força um empate: os dois primeiros com o mesmo valor)
let empates = 0;
if (modo === 'aula') {
  const lst = [...js.values()]; const orig = Math.random; let k = 0; Math.random = () => (k++ < 2 ? .5 : orig()); // 1º e 2º tiram o mesmo
  for (const j of lst) { if (!T.d20[j.id]) await acaoJogador4(ctx, j, { tipo: 'd20' }); }
  Math.random = orig;
  while (T.fase === 'ordem') { empates++; for (const id of [...T.empate]) await acaoJogador4(ctx, js.get(id), { tipo: 'd20' }); if (empates > 10) break; }
  console.log('D20:', Object.fromEntries(Object.entries(T.d20).map(([id, v]) => [js.get(id).nome, v.join('→')])), '| rodadas de desempate:', empates);
  console.log('ordem:', T.ordem.map(id => js.get(id).nome).join(', '));
  // jogar fora da vez deve falhar
  const fora = js.get(T.ordem[1]); try { await acaoJogador4(ctx, fora, { tipo: 'dado' }); console.log('ERRO: jogou fora da vez'); process.exit(1); } catch (e) { console.log('fora da vez →', e.message); }
}
let jogadas = 0, bin = 0, d6 = 0, zeros = 0, evol = 0, pulos = 0, compras = { carro: 0, celular: 0, imovel: 0, aluguel: 0, cnh: 0, consorcio: 0 }, seq = [];
for (let t = 0; t < 6000; t++) {
  const vivos = [...js.values()].filter(j => !j.chegou); if (!vivos.length) break;
  let j;
  if (modo === 'aula') { j = js.get(T.ordem[T.vez]); if (!j || j.chegou) { await acaoMestre4(ctx, { tipo: 'pularVez' }); continue; }
    if (Math.random() < .03) { estado.turno.desde -= 999e3; await acaoMestre4(ctx, { tipo: 'tick' }); pulos++; continue; } } // ausente: tempo acaba
  else { j = vivos[Math.floor(Math.random() * vivos.length)]; j.energia = { dia: j.energia.dia, usadas: 0 }; }
  await resolver(j);
  // compras aleatórias
  const r = Math.random();
  try {
    if (r < .03 && !j.cnh) { await acaoJogador4(ctx, j, { tipo: 'cnh', modo: 'paga' }); compras.cnh++; }
    else if (r < .06 && j.cnh && !j.carro) { const m = ['usado', 'popular', 'moto', 'seminovo', 'minivan'][Math.floor(Math.random() * 5)]; const md = ['vista', 'fin', 'consorcio'][Math.floor(Math.random() * 3)]; await acaoJogador4(ctx, j, { tipo: 'comprarCarro', m, modo: md, n: 48, entrada: .3, seguro: Math.random() < .6 }); md === 'consorcio' ? compras.consorcio++ : compras.carro++; }
    else if (r < .08) { const c = CELULARES[Math.floor(Math.random() * CELULARES.length)]; await acaoJogador4(ctx, j, { tipo: 'trocarCelular', ap: c.ap, modo: ['pix', 'crediario', 'cartao'][Math.floor(Math.random() * 3)] }); compras.celular++; }
    else if (r < .1 && !j.morada) { await acaoJogador4(ctx, j, { tipo: 'alugarImovel', id: IMOVEIS[Math.floor(Math.random() * 4)].id }); compras.aluguel++; }
    else if (r < .12 && !(j.imoveis || []).length) { await acaoJogador4(ctx, j, { tipo: 'comprarImovel', id: IMOVEIS[Math.floor(Math.random() * IMOVEIS.length)].id, modo: Math.random() < .5 ? 'sac' : 'price', n: 360, entrada: .2, fgts: true }); compras.imovel++; }
    else if (r < .125 && j.carro) await acaoJogador4(ctx, j, { tipo: 'venderCarro' });
    else if (r < .13 && (j.imoveis || []).length > 0 && Math.random() < .3) await acaoJogador4(ctx, j, { tipo: 'venderImovel', iid: j.imoveis[0].iid });
  } catch (e) { nErr(e); }
  try { const res = await acaoJogador4(ctx, j, { tipo: 'dado' }); jogadas++; res.dadoTipo === 'bin' ? bin++ : d6++; if (res.dadoTipo === 'bin' && res.dado === 0) zeros++; if (res.evoluiu) evol++; if (seq.length < 14 && modo === 'aula') seq.push(j.nome.split(' ')[0] + ':' + res.dado); }
  catch (e) { nErr(e); }
  await resolver(j);
  if (modo === 'aula' && T.ordem[T.vez] === j.id && !j.pendente && T.jogou) { console.log('ERRO: vez não passou', j.nome, T.jogou, erros); process.exit(1); }
  if (t === 40) await acaoMestre4(ctx, { tipo: 'coletivo', pid: [...js.keys()][0], col: 'filho' });
}
const nan = [...js.values()].filter(j => !Number.isFinite(j.dinheiro) || !Number.isFinite(patrimonio(j)));
console.log({ jogadas, bin, d6, zeros, evol, pulos, chegaram: [...js.values()].filter(j => j.chegou).length + '/' + N, rodadas: T.rodada, NaN: nan.length });
console.log('primeiras jogadas (sequência de vez):', seq.join(' '));
console.log('compras', compras); console.log('respostas de regra', erros);
for (const j of js.values()) console.log(j.nome.padEnd(9), 'casa', String(j.pos).padStart(3), '| carro', j.carro ? j.carro.nome : (j.consorcio ? 'consórcio' : '—'), '| cnh', j.cnh ? 's' : 'n', '| imóveis', (j.imoveis || []).map(i => i.nome.split(' ')[0]).join(',') || '—', '| mora', j.morada ? j.morada.tipo : j.moradia, '| PL', Math.round(patrimonio(j)), '| cel', j.aparelho);
console.log('eventos', JSON.stringify(Object.fromEntries(Object.entries(tiposEv).filter(([k]) => ['d20', 'empateD20', 'ordemD20', 'vez', 'suaVez', 'jogouVez', 'dadoEvoluiu', 'novoCelular', 'coletivo', 'presente'].includes(k)))));
if (process.env.LIVRO) for (const j of js.values()) console.log(j.nome, JSON.stringify(Object.fromEntries(Object.entries(j.livro).sort((a, b) => a[1] - b[1]).slice(0, 7).map(([k, v]) => [k, Math.round(v)]))), 'dívida', Math.round(require_div(j)));
function require_div(j) { return (j.dividas || []).reduce((s, d) => s + d.saldo, 0) + (j.atrasado || 0) + (j.cheque || 0) + ((j.cartao || {}).rotativo || 0); }
