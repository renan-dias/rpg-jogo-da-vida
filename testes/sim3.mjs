// Simulação da v3 sem banco: N jogadores até os 65, com decisões, tarefas e interações aleatórias.
// Uso: node testes/sim3.mjs [N] [aula|livre]   (SIM_JSON=arquivo.json salva os jogadores)
import { novoEstado3, novoJogador3, acaoJogador3, acaoMestre3 } from '../site/api/_lib/logica3.js';
import { patrimonio, dividaTotal } from '../site/js/v2/regras.js';
import { CASAS3 } from '../site/js/v3/dados/tabuleiro3.js';
const N = +process.argv[2] || 12, modo = process.argv[3] || 'livre';
const estado = novoEstado3('TESTE', { energiaDia: 999, diretor: 3 });
const js = new Map(); let evs = 0; const tiposEv = {}, posts = [];
const ctx = { estado, js, codigo: 'TESTE', jog: async id => { const j = js.get(id); if (!j) throw Object.assign(new Error('Jogador não encontrado'), { status: 404 }); return j; }, todos: async () => [...js.values()],
  sujo(j) { const p = estado.pub[j.id] || {}; estado.pub[j.id] = { ...p, n: j.nome, st: j.status, pos: j.pos, ch: j.chegou ? 1 : 0 }; }, mudou() {}, evento(a, d) { evs++; tiposEv[d.tipo] = (tiposEv[d.tipo] || 0) + 1; }, posts: { push(p) { posts.push(p); } }, cli: { query: async () => ({ rows: [] }) } };
for (let i = 0; i < N; i++) { const j = novoJogador3(estado); delete j._novo; js.set(j.id, j); await acaoJogador3(ctx, j, { tipo: 'perfil', nome: ['Ana', 'Bruno', 'Carla', 'Davi', 'Elis', 'Fábio', 'Gabi', 'Heitor', 'Iara', 'João', 'Kauã', 'Lívia'][i % 12] + ' ' + i }); ctx.sujo(j); }
await acaoMestre3(ctx, { tipo: 'iniciar', modo });
const erros = {}, nErr = (e) => { erros[e.message] = (erros[e.message] || 0) + 1; if (!e.status) { console.error(e); process.exit(1); } };
let jogadas = 0; const lista = () => [...js.values()]; const outro = (j) => { const o = lista().filter(x => x.id !== j.id); return o[Math.floor(Math.random() * o.length)]; };
const forks = {};
for (let t = 0; t < 300; t++) {
  for (const j of js.values()) {
    try {
      while (j.pendente) { const c = j.pendente; if (c.tipo === 'escolha') { const v = Math.floor(Math.random() * c.op.length); forks[c.fork + ':' + v] = (forks[c.fork + ':' + v] || 0) + 1; await acaoJogador3(ctx, j, { tipo: 'decidir', op: v }); } else await acaoJogador3(ctx, j, { tipo: 'decidir', op: Math.floor(Math.random() * c.op.length) }); }
      if (j.chegou) continue;
      const r = Math.random(), o = outro(j);
      if (j.emprego || j.empresa) { try { const t1 = await acaoJogador3(ctx, j, { tipo: 'tarefa' }); await acaoJogador3(ctx, j, { tipo: 'responderTarefa', op: Math.random() < .6 ? 0 : Math.floor(Math.random() * 4) }); void t1; } catch (e) { nErr(e); } }
      if (r < .06) await acaoJogador3(ctx, j, { tipo: 'pedirEmprestimo', pid: o.id, valor: 300 + Math.floor(Math.random() * 1500), meses: 3, juros: [0, .01, .02][Math.floor(Math.random() * 3)] }).catch(nErr);
      else if (r < .09) await acaoJogador3(ctx, j, { tipo: 'indicar', pid: o.id }).catch(nErr);
      else if (r < .11) await acaoJogador3(ctx, j, { tipo: 'desafio', pid: o.id, valor: 100 }).catch(nErr);
      else if (r < .14) await acaoJogador3(ctx, j, { tipo: 'presentear', pid: o.id, valor: 50 }).catch(nErr);
      else if (r < .17) await acaoJogador3(ctx, j, { tipo: 'horaExtra' }).catch(nErr);
      else if (r < .19) await acaoJogador3(ctx, j, { tipo: 'ferias' }).catch(nErr);
      else if (r < .21 && j.empresa) await acaoJogador3(ctx, j, { tipo: 'contratarJogador', pid: o.id, salario: 2500, cargo: 'Atendente' }).catch(nErr);
      else if (r < .23 && j.empresa) await acaoJogador3(ctx, j, { tipo: 'convidarSocio', pid: o.id, valor: 3000, pct: .2 }).catch(nErr);
      else if (r < .25) await acaoJogador3(ctx, j, { tipo: 'zapGrupo', texto: 'bora' }).catch(nErr);
      else if (r < .27) await acaoJogador3(ctx, j, { tipo: 'vagas' }).catch(nErr);
      else if (r < .28) await acaoJogador3(ctx, j, { tipo: 'dividirCasa', pid: o.id }).catch(nErr);
      for (const em of estado.emprestimos) if (em.dev === j.id && em.saldo > 0 && j.dinheiro > em.saldo && Math.random() < .5) await acaoJogador3(ctx, j, { tipo: 'pagarAmigo', id: em.id }).catch(nErr);
      if (!j.pendente) { await acaoJogador3(ctx, j, { tipo: 'dado' }); jogadas++; }
    } catch (e) { nErr(e); }
  }
  if (modo === 'aula') await acaoMestre3(ctx, { tipo: 'proximaRodada' });
  if (t === 3) await acaoMestre3(ctx, { tipo: 'coletivo', pid: lista()[0].id, col: 'filho' });
  if (t % 4 === 0) await acaoMestre3(ctx, { tipo: 'cidade' });
  if (t === 8) { await acaoMestre3(ctx, { tipo: 'promover', pid: lista().find(j => j.emprego && j.emprego.carreira)?.id }).catch(nErr); }
  if (lista().every(j => j.chegou && !j.pendente)) { console.log('todos chegaram na volta', t); break; }
}
const L = lista(); const nan = L.filter(j => !Number.isFinite(patrimonio(j)) || !Number.isFinite(j.dinheiro));
console.log('jogadas', jogadas, 'eventos', evs, 'posts', posts.length, 'NaN', nan.length);
console.log('erros', erros);
console.log('tipos de evento', tiposEv);
console.log('bifurcações', forks);
console.log('coletivos', estado.coletivos.length, estado.coletivos.slice(0, 5).map(c => `${c.nome}/${c.n}: ${c.pres.length} presentes, R$ ${c.total}`));
console.log('empréstimos', estado.emprestimos.length, [...new Set(estado.emprestimos.map(e => e.st))], 'desafios', estado.desafios.length, 'cidade', estado.cidade.length, 'interações', estado.interacoes.length);
const it = {}; for (const i of estado.interacoes) it[i.tipo] = (it[i.tipo] || 0) + 1; console.log('interações por tipo', it);
for (const j of L.slice(0, 8)) console.log((j.nome || '').padEnd(10), 'idade', Math.floor(18 + j.mes / 12), 'cap', j.cap, 'pos', j.pos, 'pl', patrimonio(j), 'div', dividaTotal(j), 'emp', j.emprego ? `${j.emprego.cargo}(${Math.round(j.emprego.desemp)})` : '-', 'empresa', j.empresa ? j.empresa.nome : '-', 'filhos', j.filhos, j.relacao, 'inss', Math.round((j.inssMeses || 0) / 12), 'apos', j.aposentadoria, 'rota', JSON.stringify(j.rota), 'rel+', Object.values(j.rel).filter(v => v >= 20).length);
const ep = L.find(j => j.epilogo); if (ep) console.log(ep.epilogo);
const pls = L.map(patrimonio).sort((a, b) => a - b); console.log('patrimônio min/med/max', pls[0], pls[pls.length >> 1], pls[pls.length - 1]);
const carreiras = {}; for (const j of L) for (const c of j.ctps) carreiras[c.tipo] = (carreiras[c.tipo] || 0) + 1; console.log('ctps', carreiras);
console.log('média de jogadas por jogador', (jogadas / N).toFixed(1));
if (process.env.SIM_JSON) { const fs = await import('fs'); fs.writeFileSync(process.env.SIM_JSON, JSON.stringify({ estado, jogadores: L })); console.log('JSON salvo em', process.env.SIM_JSON); }
