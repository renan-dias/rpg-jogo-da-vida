// Teste de carga da v5 por HTTP (por modo): N alunos-robô entram, giram o D20 (com empates), jogam um de cada vez por R rodadas
// e, enquanto esperam a vez, compram carro/celular/casa e conversam, com sync rodando como no celular.
// Uso: node carga5.mjs BASE [N=30] [RODADAS=2] [MODO=log|dev|primeiro|vida]
const [BASE = 'http://localhost:4321', N = '30', J = '2', MJ = 'log', C0, T0] = process.argv.slice(2); const MODO = 'aula';
let falhasRede = 0;
const fetchR = async (u, o, k = 4) => { try { return await fetch(u, o); } catch (e) { falhasRede++; if (k <= 1) throw e; await new Promise(r => setTimeout(r, 1500)); return fetchR(u, o, k - 1); } }; // rede do box oscila
const api = async (d) => { const t0 = Date.now(); const r = await fetchR(BASE + '/api/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); const x = await r.json().catch(() => ({})); lat.push(Date.now() - t0); if (r.status >= 500) erros5.push(r.status + ' ' + (x.erro || '')); if (!r.ok) throw Object.assign(new Error(x.erro || r.status), { status: r.status }); return x; };
const lat = [], latSync = [], erros5 = [], neg = {};
let sala = { codigo: C0, token: T0 };
if (!C0) { sala = await api({ tipo: 'criarSala', v: 5, modo: MJ, turma: 'carga v5 ' + MJ + ' ' + N }); console.log('sala', sala.codigo, 'pin', sala.pin); }
const M = (d) => api({ c: sala.codigo, t: sala.token, ...d });
let parar = false;
async function syncLoop(pid, t) { const st = { v: -1, s: 0, e: 0, ps: 0 }; while (!parar) { const t0 = Date.now(); try { const r = await fetch(`${BASE}/api/sync?c=${sala.codigo}&t=${t}&v=${st.v}&s=${st.s}&e=${st.e}&ps=${st.ps}`); const d = await r.json(); latSync.push(Date.now() - t0); if (r.status >= 500) erros5.push('sync ' + r.status + ' ' + (d.erro || '')); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + (d.erro || '')); st.v = d.v; st.s = d.s ?? st.s; if (d.ev && d.ev.length) st.e = Math.max(st.e, ...d.ev.map(x => +x.id)); if (d.posts && d.posts.length) st.ps = Math.max(st.ps, ...d.posts.map(x => +x.seq)); } catch (e) { erros5.push('sync ' + e.message); } await new Promise(r => setTimeout(r, 2000 + Math.random() * 500)); } }
const bots = [];
const t0 = Date.now();
await Promise.all(Array.from({ length: +N }, async (_, i) => { await new Promise(r => setTimeout(r, i * 120)); const e = await api({ tipo: 'entrar', c: sala.codigo }); const b = { i, pid: e.pid, t: e.token }; bots.push(b);
  await api({ c: sala.codigo, t: b.t, tipo: 'perfil', nome: 'Robô ' + String(i + 1).padStart(2, '0') });
  if (MJ === 'log') await api({ c: sala.codigo, t: b.t, tipo: 'criarEmpresa', nome: 'Transp ' + (i + 1), cor: '#1a73e8', veiculo: i % 2 ? 'van' : 'moto' }); syncLoop(b.pid, b.t); }));
console.log(`${bots.length} entraram em ${Date.now() - t0} ms`);
await M({ tipo: 'turnoCfg', timeoutVez: 0 }); await M({ tipo: 'iniciar', modo: MODO });
const resolver = async (b) => { for (let k = 0; k < 12; k++) { let ok = false; const ops = [0, 1, 2, 3, 4].sort(() => Math.random() - .5);
  for (const op of ops) { try { await api({ c: sala.codigo, t: b.t, tipo: 'decidir', op }); ok = true; break; } catch (e) { if (/Nada para decidir/.test(e.message)) return; if (e.status >= 500) return; } }
  if (!ok) { neg['decisão sem opção possível'] = (neg['decisão sem opção possível'] || 0) + 1; return; } } };
// D20: todos giram; empatados giram de novo
const t20 = Date.now(); let giros = 0;
for (let volta = 0; volta < 8; volta++) { const tk = (await M({ tipo: 'tick' })).turno; if (tk.fase === 'jogo') break;
  const quem = volta === 0 ? bots : bots.filter(b => (tk.empate || []).includes(b.pid));
  await Promise.all(quem.map(async b => { await resolver(b); try { await api({ c: sala.codigo, t: b.t, tipo: 'd20' }); giros++; } catch (e) { neg['d20: ' + e.message] = (neg['d20: ' + e.message] || 0) + 1; } }));
  await new Promise(r => setTimeout(r, 600)); }
let tk = (await M({ tipo: 'tick' })).turno; if (tk.fase !== 'jogo') { await M({ tipo: 'fecharOrdem' }); tk = (await M({ tipo: 'tick' })).turno; }
console.log(`D20: ${giros} giros em ${Date.now() - t20} ms · fase ${tk.fase} · ${tk.ordem.length} na fila`);
const porPid = Object.fromEntries(bots.map(b => [b.pid, b]));
let jogadas = 0, compras = 0; const seq = [];
const t1 = Date.now(); let fimCompras = false;
// enquanto a fila anda, os outros mexem no celular
const paralelo = Promise.all(bots.map(async (b) => { let k = 0; while (!fimCompras) { await new Promise(r => setTimeout(r, 4000 + Math.random() * 6000)); const ign = (e) => { neg[e.message] = (neg[e.message] || 0) + 1; };
  const r = Math.random(); k++;
  if (MJ === 'log') { if (r < .2) await api({ c: sala.codigo, t: b.t, tipo: 'comprarVeiculo', veic: 'van', modo: 'fin' }).then(() => compras++).catch(ign); else if (r < .3) await api({ c: sala.codigo, t: b.t, tipo: 'manutencao' }).catch(ign); else if (r < .5) await api({ c: sala.codigo, t: b.t, tipo: 'zapGrupo', texto: 'frete ' + k }).catch(ign); }
  else if (MJ === 'dev') { if (r < .3) await api({ c: sala.codigo, t: b.t, tipo: 'miniAtual' }).catch(ign); else if (r < .4) await api({ c: sala.codigo, t: b.t, tipo: 'trilha', tr: Math.random() < .5 ? 'dev' : 'bigtech' }).catch(ign); else if (r < .5) await api({ c: sala.codigo, t: b.t, tipo: 'zapGrupo', texto: 'deploy ' + k }).catch(ign); }
  else if (MJ === 'primeiro') { if (r < .4) await api({ c: sala.codigo, t: b.t, tipo: 'jobsLista' }).catch(ign); else if (r < .5) await api({ c: sala.codigo, t: b.t, tipo: 'zapGrupo', texto: 'bora ' + k }).catch(ign); }
  else if (r < .15) await api({ c: sala.codigo, t: b.t, tipo: 'comprarCarro', m: Math.random() < .5 ? 'bike' : 'moto', modo: 'vista' }).then(() => compras++).catch(ign);
  else if (r < .3) await api({ c: sala.codigo, t: b.t, tipo: 'trocarCelular', ap: 'nokya', modo: 'pix' }).then(() => compras++).catch(ign);
  else if (r < .4) await api({ c: sala.codigo, t: b.t, tipo: 'alugarImovel', id: 'kit-centro' }).then(() => compras++).catch(ign);
  else if (r < .6) await api({ c: sala.codigo, t: b.t, tipo: 'zapGrupo', texto: 'bora ' + k }).catch(ign);
  else if (r < .65) await M({ tipo: 'coletivo', pid: b.pid, col: 'filho' }).catch(ign); } }));
for (let i = 0; i < +J * bots.length; i++) { tk = (await M({ tipo: 'tick' })).turno; const pid = tk.ordem[tk.vez]; const b = porPid[pid]; seq.push(pid);
  for (let tent = 0; tent < 4; tent++) { await resolver(b); try { await api({ c: sala.codigo, t: b.t, tipo: 'dado' }); jogadas++; break; } catch (e) { neg['dado: ' + e.message] = (neg['dado: ' + e.message] || 0) + 1; if (!/pendente/.test(e.message)) break; await new Promise(r => setTimeout(r, 400)); } }
  await resolver(b); await new Promise(r => setTimeout(r, 150)); if (i % 5 === 4) console.log(`vez ${i + 1}: ${Date.now() - t1} ms`);
  const t2 = (await M({ tipo: 'tick' })).turno; if (t2.ordem[t2.vez] === pid) { await M({ tipo: 'pularVez' }).catch(() => {}); neg['vez travada (pulada)'] = (neg['vez travada (pulada)'] || 0) + 1; } }
fimCompras = true; await paralelo;
const dur = Date.now() - t1;
await M({ tipo: 'evoluirDado' }); if (MJ === 'vida') await M({ tipo: 'cartaBem', alvo: 'todos', casa: 'concessionaria' }); else { await M({ tipo: 'eventoMundo' }); await M({ tipo: 'cartaModo', alvo: 'todos' }); }
await new Promise(r => setTimeout(r, 3000)); parar = true;
const p = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length * q)] || 0; };
const distintos = new Set(seq.slice(0, bots.length)).size;
console.log(JSON.stringify({ falhas_de_rede_do_cliente: falhasRede, sala: sala.codigo, bots: bots.length, jogadas, compras, distintos_na_primeira_volta: distintos, duracao_ms: dur, acoes: lat.length, acao_p50: p(lat, .5), acao_p95: p(lat, .95), acao_max: Math.max(...lat), syncs: latSync.length, sync_p50: p(latSync, .5), sync_p95: p(latSync, .95), erros5xx: erros5.length, erros5_lista: erros5.slice(0, 5), recusas: neg }, null, 1));
process.exit(erros5.length ? 1 : 0);
