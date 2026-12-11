// Simulação sem banco: N jogadores jogando até o fim com decisões aleatórias. Uso: node sim2.mjs [N] [modo]
import { novoEstado2, novoJogador2, acaoJogador2, acaoMestre2 } from '../site/api/_lib/logica2.js';
import { patrimonio, perfilDominante, porques, dividaTotal } from '../site/js/v2/regras.js';
const N = +process.argv[2] || 10, modo = process.argv[3] || 'livre', estrat = process.argv[4] || 'aleatorio';
function escolher(j) { const op = j.pendente.op; if (estrat !== 'bom') return Math.floor(Math.random() * op.length);
  let best = 0, bs = -1e9; op.forEach((o, i) => { let s = (o.d || 0) / 100; const x = o.x || {}; if (x.emprestimo || x.parcelar || x.divida || x.golpe || x.aposta || x.comprar || x.assinatura || x.filho || x.malha) s -= 50; if (x.candidatar) s += 30; if (x.entrevista) s += x.entrevista.pts * 10; if (x.enem) s += 20; if (x.matricular) s += (x.matricular.via === 'sisu' && j.educ.enem >= 640) || x.matricular.via === 'tecnico' && x.matricular.id !== 'tec-enf' ? 25 : -5; if (x.mudar) s -= 20; if (x.evitou) s += 10; if (x.investir) s += 5; if (s > bs) { bs = s; best = i; } }); return best; }
const estado = novoEstado2('TESTE', { energiaDia: 999 });
const js = new Map(); let evs = 0, posts = 0;
const ctx = { estado, js, codigo: 'TESTE', jog: async id => js.get(id), todos: async () => [...js.values()], sujo() {}, mudou() {}, evento() { evs++; }, posts: { push() { posts++; } } };
for (let i = 0; i < N; i++) { const j = novoJogador2(estado); delete j._novo; js.set(j.id, j); estado.pub[j.id] = { n: 'J' + i, st: 'ok' }; await acaoJogador2(ctx, j, { tipo: 'perfil', nome: 'Jogador ' + i }); }
await acaoMestre2(ctx, { tipo: 'iniciar', modo });
const erros = {}; let jogadas = 0;
for (let t = 0; t < 400; t++) {
  for (const j of js.values()) {
    if (j.chegou && !j.pendente) continue;
    try {
      while (j.pendente) await acaoJogador2(ctx, j, { tipo: 'decidir', op: escolher(j) });
      if (estrat === 'bom' && j.dinheiro > 3000) await acaoJogador2(ctx, j, { tipo: 'investir', inv: 'cdb', valor: Math.round(j.dinheiro - 2000) });
      if (estrat !== 'bom' && Math.random() < .15) await acaoJogador2(ctx, j, { tipo: 'comprar', p: 'fone', l: 'shopii', pag: 'pix' }).catch(e => { erros[e.message] = (erros[e.message] || 0) + 1; });
      if (Math.random() < .1) await acaoJogador2(ctx, j, { tipo: 'investir', inv: 'cdb', valor: 200 }).catch(() => {});
      if (Math.random() < .05) await acaoJogador2(ctx, j, { tipo: 'pedirCartao' }).catch(() => {});
      if (!j.chegou) { await acaoJogador2(ctx, j, { tipo: 'dado' }); jogadas++; }
    } catch (e) { erros[e.message] = (erros[e.message] || 0) + 1; if (!e.status) { console.error(e); process.exit(1); } }
  }
  if (modo === 'aula') await acaoMestre2(ctx, { tipo: 'proximaRodada' });
  if (t === 5) await acaoMestre2(ctx, { tipo: 'econ', evento: 'm-crise' });
  if ([...js.values()].every(j => j.chegou && !j.pendente)) break;
}
const lista = [...js.values()];
console.log('jogadas', jogadas, 'eventos', evs, 'posts', posts, 'erros', erros);
for (const j of lista.slice(0, 6)) console.log(j.arquetipo.padEnd(12), 'mes', j.mes, 'din', Math.round(j.dinheiro), 'pl', patrimonio(j), 'div', dividaTotal(j), 'score', j.score, j.negativado ? 'NEG' : '', 'emp', j.emprego && j.emprego.cargo, '| educ', j.educ.enem, j.educ.formado.join(','), '|', perfilDominante(j).nome, '| filhos', j.filhos, j.relacao, j.moradia);
console.log(porques(lista[0]).join('\n'));
const pls = lista.map(patrimonio).sort((a, b) => a - b); console.log('patrimônio min/med/max', pls[0], pls[pls.length >> 1], pls[pls.length - 1]);
console.log('meses médios', Math.round(lista.reduce((s, j) => s + j.mes, 0) / lista.length));
for (const j of lista.filter(j => patrimonio(j) < -30000).slice(0, 4)) console.log(j.arquetipo, 'cheque', Math.round(j.cheque), 'atrasado', Math.round(j.atrasado), 'rot', Math.round(j.cartao.rotativo), 'dividas', j.dividas.map(d => d.nome + ':' + Math.round(d.saldo)).join(','), 'livro', JSON.stringify(Object.fromEntries(Object.entries(j.livro).map(([k, v]) => [k, Math.round(v)]))));
if (process.env.SIM_JSON) { const fs = await import('fs'); fs.writeFileSync(process.env.SIM_JSON, JSON.stringify(lista.map(j => ({ ...j, status: j.status || 'ok', nome: j.nome || ('Aluno ' + j.id.slice(0, 3)) })))); console.log('JSON salvo em', process.env.SIM_JSON); }
