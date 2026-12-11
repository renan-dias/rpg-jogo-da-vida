// Teste de carga da v3 por HTTP: N alunos-robô entram, respondem, jogam e interagem (grupo, Pix, tarefa, empréstimo, festas) ao mesmo tempo, com sync rodando como no celular.
// Uso: node carga3.mjs BASE [N=30] [JOGADAS=6] [modo=livre] [codigo token]  (sem código, cria a sala)
const [BASE = 'http://localhost:4321', N = '30', J = '6', MODO = 'livre', C0, T0] = process.argv.slice(2);
const api = async (d) => { const t0 = Date.now(); const r = await fetch(BASE + '/api/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); const x = await r.json().catch(() => ({})); lat.push(Date.now() - t0); if (r.status >= 500) erros5.push(r.status + ' ' + (x.erro || '')); if (!r.ok) throw Object.assign(new Error(x.erro || r.status), { status: r.status }); return x; };
const lat = [], latSync = [], erros5 = [], neg = {};
let sala = { codigo: C0, token: T0 };
if (!C0) { sala = await api({ tipo: 'criarSala', v: 3, turma: 'carga ' + N, energiaDia: +J + 2 }); console.log('sala', sala.codigo, 'pin', sala.pin); }
const M = (d) => api({ c: sala.codigo, t: sala.token, ...d });
let parar = false;
async function syncLoop(pid, t) { const st = { v: -1, s: 0, e: 0, ps: 0 }; while (!parar) { const t0 = Date.now(); try { const r = await fetch(`${BASE}/api/sync?c=${sala.codigo}&t=${t}&v=${st.v}&s=${st.s}&e=${st.e}&ps=${st.ps}`); const d = await r.json(); latSync.push(Date.now() - t0); if (r.status >= 500) erros5.push('sync ' + r.status + ' ' + (d.erro || '')); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (d.erro || '')); st.v = d.v; st.s = d.s ?? st.s; if (d.ev && d.ev.length) st.e = Math.max(st.e, ...d.ev.map(x => +x.id)); if (d.posts && d.posts.length) st.ps = Math.max(st.ps, ...d.posts.map(x => +x.seq)); } catch (e) { erros5.push('sync ' + e.message); } await new Promise(r => setTimeout(r, 2000 + Math.random() * 500)); } }
const bots = [];
const t0 = Date.now();
await Promise.all(Array.from({ length: +N }, async (_, i) => { await new Promise(r => setTimeout(r, i * 120)); const e = await api({ tipo: 'entrar', c: sala.codigo }); const b = { i, pid: e.pid, t: e.token }; bots.push(b);
  await api({ c: sala.codigo, t: b.t, tipo: 'perfil', nome: 'Robô ' + String(i + 1).padStart(2, '0') }); syncLoop(b.pid, b.t); }));
console.log(`${bots.length} entraram em ${Date.now() - t0} ms`);
await M({ tipo: 'iniciar', modo: MODO });
const resolver = async (b) => { for (let k = 0; k < 12; k++) { let ok = false; const ops = [0, 1, 2, 3, 4].sort(() => Math.random() - .5);
  for (const op of ops) { try { await api({ c: sala.codigo, t: b.t, tipo: 'decidir', op }); ok = true; break; } catch (e) { if (/Nada para decidir/.test(e.message)) return; if (e.status >= 500) return; } }
  if (!ok) { neg['decisão sem opção possível'] = (neg['decisão sem opção possível'] || 0) + 1; return; } } };
let jogadas = 0;
const t1 = Date.now();
await Promise.all(bots.map(async (b) => { await resolver(b); for (let k = 0; k < +J; k++) { await new Promise(r => setTimeout(r, 300 + Math.random() * 900));
  try { await api({ c: sala.codigo, t: b.t, tipo: 'dado' }); jogadas++; } catch (e) { neg[e.message] = (neg[e.message] || 0) + 1; }
  await resolver(b); if (Math.random() < .3) await api({ c: sala.codigo, t: b.t, tipo: 'investir', inv: 'cdb', valor: 100 }).catch(e => neg[e.message] = (neg[e.message] || 0) + 1);
  const outro = bots[Math.floor(Math.random() * bots.length)]; const ign = (e) => { neg[e.message] = (neg[e.message] || 0) + 1; };
  const r = Math.random();
  if (r < .25) await api({ c: sala.codigo, t: b.t, tipo: 'zapGrupo', texto: 'bora ' + k }).catch(ign);
  else if (r < .4 && outro !== b) await api({ c: sala.codigo, t: b.t, tipo: 'presentear', pid: outro.pid, valor: 20 }).catch(ign);
  else if (r < .55) { const t = await api({ c: sala.codigo, t: b.t, tipo: 'tarefa' }).catch(ign); if (t && t.tarefa) await api({ c: sala.codigo, t: b.t, tipo: 'responderTarefa', op: Math.floor(Math.random() * 4) }).catch(ign); }
  else if (r < .62 && outro !== b) await api({ c: sala.codigo, t: b.t, tipo: 'pedirEmprestimo', pid: outro.pid, valor: 200, meses: 3, juros: 0 }).catch(ign);
  if (Math.random() < .04) await M({ tipo: 'coletivo', pid: b.pid, col: ['filho', 'aniversario', 'casamento'][Math.floor(Math.random() * 3)] }).catch(ign);
  if (MODO === 'aula') await M({ tipo: 'tick' }).catch(() => {}); } }));
const dur = Date.now() - t1;
await M({ tipo: 'econ', evento: 'm-selic-sobe' }); await M({ tipo: 'cidade' });
await M({ tipo: 'carta2', alvo: 'todos', deck: 'golpe' });
await new Promise(r => setTimeout(r, 3000)); parar = true;
const p = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length * q)] || 0; };
console.log(JSON.stringify({ sala: sala.codigo, bots: bots.length, jogadas, duracao_ms: dur, acoes: lat.length, acao_p50: p(lat, .5), acao_p95: p(lat, .95), acao_max: Math.max(...lat), syncs: latSync.length, sync_p50: p(latSync, .5), sync_p95: p(latSync, .95), erros_5xx: erros5.length, exemplos_5xx: erros5.slice(0, 5), respostas_de_regra: neg }, null, 1));
process.exit(erros5.length ? 1 : 0);
