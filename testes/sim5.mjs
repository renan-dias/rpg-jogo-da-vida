// Simulação da v5 sem banco, por modo: node testes/sim5.mjs [vida|primeiro|dev|log|todos] [N] [aula|livre]
import { novoEstado5, novoJogador5, acaoJogador5, acaoMestre5, scoreDev, valorEmpresa } from '../site/api/_lib/logica5.js';
import { patrimonio } from '../site/js/v2/regras.js';
import { JOBS } from '../site/js/v5/dados/jobs5.js';
import { FASES } from '../site/js/v5/dados/blocos5.js';
import { QUIZ } from '../site/api/_lib/quiz5.js';
const arg = process.argv[2] || 'todos', N = +process.argv[3] || 6, modoSala = process.argv[4] || 'aula';
const SOL = { b1: [{ t: 'frente' }, { t: 'frente' }], b3: [{ t: 'repetir', n: 6, c: [{ t: 'frente' }] }] };
async function rodar(modo) {
  const estado = novoEstado5('T' + modo, { modo, serie: 1, autonomo: modo === 'dev' ? 'aula' : null });
  const js = new Map(); const tiposEv = {};
  const ctx = { estado, js, codigo: 'T', jog: async id => js.get(id), todos: async () => [...js.values()], mudou() {}, posts: { push() {} }, cli: { query: async () => ({ rows: [] }) },
    sujo(j) { const p = estado.pub[j.id] || {}; estado.pub[j.id] = { ...p, n: j.nome, st: j.status, pos: j.pos, ch: j.chegou ? 1 : 0, rm: j.removido ? 1 : 0, ...(ctx.pub5 ? ctx.pub5(j) : {}) }; },
    evento(a, d) { tiposEv[d.tipo] = (tiposEv[d.tipo] || 0) + 1; } };
  const erros = {}; const nErr = (e) => { erros[e.message] = (erros[e.message] || 0) + 1; if (!e.status) { console.error(modo, e); process.exit(1); } };
  for (let i = 0; i < N; i++) { const j = novoJogador5(estado); delete j._novo; js.set(j.id, j); await acaoJogador5(ctx, j, { tipo: 'perfil', nome: 'Aluno ' + i }); ctx.sujo(j);
    if (modo === 'log') await acaoJogador5(ctx, j, { tipo: 'criarEmpresa', nome: 'Transp ' + i, slogan: 'chega rápido', cor: '#ff0000', esp: ['ecommerce', 'frio', 'mudancas'][i % 3], sede: 'varginha', veiculo: i % 2 ? 'van' : 'moto', logo: 'logo-x' }); }
  if (modo === 'dev') { const any = [...js.values()][0]; await acaoJogador5(ctx, any, { tipo: 'auto' }); console.log('  auto iniciou:', estado.modoSala, estado.turno.fase); estado.auto.ordemDesde = 1; estado.auto.ult = 0; }
  else await acaoMestre5(ctx, { tipo: 'iniciar', modo: modoSala });
  const T = estado.turno;
  if (modoSala === 'aula') { for (const j of js.values()) await acaoJogador5(ctx, j, { tipo: 'd20' }).catch(nErr); let k = 0; while (T.fase === 'ordem' && k++ < 10) for (const id of [...T.empate]) await acaoJogador5(ctx, js.get(id), { tipo: 'd20' }).catch(nErr); if (T.fase === 'ordem') await acaoMestre5(ctx, { tipo: 'fecharOrdem' }); }
  const resolver = async (j) => { let k = 0; while (j.pendente && k++ < 20) { await acaoJogador5(ctx, j, { tipo: 'decidir', op: Math.floor(Math.random() * j.pendente.op.length) }).catch(nErr); await mini(j); } };
  const st = { jobs: 0, notaJobs: 0, minis: 0, compras: 0 };
  const mini = async (j) => {
    if (j.jobs && j.jobs.ativo) { const at = j.jobs.ativo; const jb = JOBS.find(x => x.id === at.id); const a = { tipo: 'jobEntregar', id: at.id };
      if (jb.modo === 'desenho' || jb.modo === 'foto') Object.assign(a, { chave: 'obra-teste', meta: { tracos: 40, cores: 3, seg: 90, chk: 2 }, legenda: 'Minha foto com luz lateral' });
      if (jb.modo === 'quiz') a.resp = at.qs.map(id => Math.random() < .7 ? QUIZ.find(q => q.id === id).r : 0);
      if (jb.modo === 'blocos') a.prog = SOL[at.fase] || [{ t: 'frente' }];
      const r = await acaoJogador5(ctx, j, a).catch(nErr); if (r) { st.jobs++; st.notaJobs += r.nota; } }
    if (j.dev && j.dev.mini) { const m = j.dev.mini; const a = { tipo: 'miniEntregar' }; if (m.qs) a.resp = m.qs.map(id => Math.random() < .75 ? QUIZ.find(q => q.id === id).r : 0); else a.prog = SOL[m.fase] || [{ t: 'frente' }]; await acaoJogador5(ctx, j, a).catch(nErr); st.minis++; }
  };
  for (let t = 0; t < 5000; t++) {
    const vivos = [...js.values()].filter(j => !j.chegou); if (!vivos.length) break;
    let j; if (modoSala === 'aula') { j = js.get(T.ordem[T.vez]); if (!j || j.chegou) { await acaoMestre5(ctx, { tipo: 'pularVez' }); continue; } } else { j = vivos[t % vivos.length]; j.energia = { dia: j.energia.dia, usadas: 0 }; }
    await resolver(j);
    try { if (j.jobs && Math.random() < .5 && j.jobs.creditos > 0 && !j.jobs.ativo) { const l = await acaoJogador5(ctx, j, { tipo: 'jobsLista' }); const livre = l.jobs.filter(x => !x.feito); if (livre.length) { await acaoJogador5(ctx, j, { tipo: 'jobAceitar', id: livre[Math.floor(Math.random() * livre.length)].id }); await mini(j); } }
      if (j.dev && Math.random() < .3 && j.dev.creditos > 0 && !j.dev.mini) { await acaoJogador5(ctx, j, { tipo: 'miniTreino', modo: Math.random() < .5 ? 'quiz' : 'blocos' }); await mini(j); }
      if (j.log && Math.random() < .15) { await acaoJogador5(ctx, j, { tipo: 'comprarVeiculo', t: ['van', 'vuc', 'truck'][Math.floor(Math.random() * 3)], modo: Math.random() < .5 ? 'vista' : 'fin' }); st.compras++; }
      if (j.log && Math.random() < .05) await acaoJogador5(ctx, j, { tipo: 'manutencao' });
    } catch (e) { nErr(e); }
    await acaoJogador5(ctx, j, { tipo: 'dado' }).catch(nErr);
    await resolver(j);
    if (t % 25 === 0 && modo !== 'vida') await acaoMestre5(ctx, { tipo: 'cartaModo', alvo: j.id });
    if (t % 40 === 0) await acaoMestre5(ctx, { tipo: 'eventoMundo' });
  }
  if (estado.galeria.length) await acaoMestre5(ctx, { tipo: 'avaliarObra', gid: estado.galeria[0].gid, estrelas: 5 });
  const nan = [...js.values()].filter(j => !Number.isFinite(j.dinheiro) || !Number.isFinite(patrimonio(j)));
  console.log(`== ${modo}: chegaram ${[...js.values()].filter(j => j.chegou).length}/${N}, rodadas ${T.rodada}, NaN ${nan.length}, galeria ${estado.galeria.length}, jobs ${st.jobs} (nota média ${st.jobs ? Math.round(st.notaJobs / st.jobs) : '-'}), minis ${st.minis}, mercado ${JSON.stringify(estado.mercado)}`);
  console.log('   regras:', JSON.stringify(erros).slice(0, 400));
  for (const j of js.values()) {
    const p = estado.pub[j.id];
    if (modo === 'dev') console.log('  ', j.nome, '| idade', Math.floor((j.idade0 ?? 18) + j.mes / 12), '| xp', p.xp, 'nv', p.nv, 'rep', p.rp, 'os', p.os, '| startup', p.su || '—', p.val, '| emp', p.em || '—', '| score', scoreDev(j), '|', j.epilogo && j.epilogo.tit);
    else if (modo === 'log') console.log('  ', p.en, '| frota', j.log.frota.map(v => v.t).join(','), '| rep', p.rp, '| contratos', p.ct, '| caixa', Math.round(j.dinheiro), '| valor', valorEmpresa(j), '|', j.epilogo && j.epilogo.tit);
    else console.log('  ', j.nome, '| idade', Math.floor((j.idade0 ?? 18) + j.mes / 12), '| pos', j.pos, '| din', Math.round(j.dinheiro), '| jobs', p.jf, p.jg, '|', j.epilogo && j.epilogo.tit);
  }
}
for (const m of arg === 'todos' ? ['vida', 'primeiro', 'dev', 'log'] : [arg]) await rodar(m);
