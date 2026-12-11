import { neon, Client, neonConfig } from '@neondatabase/serverless';
import ws from 'ws';
import { patrimonio } from '../../js/v2/regras.js';
neonConfig.webSocketConstructor = ws;
export const sql = neon(process.env.DATABASE_URL);

// Executa fn dentro de uma transação com a sala travada (FOR UPDATE): serializa as ações da sala.
export async function comSala(codigo, fn) {
  const cli = new Client(process.env.DATABASE_URL);
  await cli.connect();
  try {
    await cli.query('BEGIN');
    const r = await cli.query('SELECT estado FROM salas WHERE codigo=$1 FOR UPDATE', [codigo]);
    if (!r.rows.length) { await cli.query('ROLLBACK'); const e = new Error('Sala não encontrada'); e.status = 404; throw e; }
    const ctx = criarCtx(cli, codigo, r.rows[0].estado);
    const resp = await fn(ctx);
    await gravar(ctx);
    await cli.query('COMMIT');
    return resp;
  } catch (e) { try { await cli.query('ROLLBACK'); } catch {} throw e; }
  finally { cli.end().catch(() => {}); }
}
function criarCtx(cli, codigo, estado) {
  const ctx = { cli, codigo, estado, sujoEstado: false, js: new Map(), sujos: new Set(), eventos: [], posts: [], todosCarregados: false };
  ctx.jog = async (id) => {
    if (ctx.js.has(id)) return ctx.js.get(id);
    const r = await cli.query('SELECT dados FROM jogadores WHERE sala=$1 AND id=$2', [codigo, id]);
    if (!r.rows.length) { const e = new Error('Jogador não encontrado'); e.status = 404; throw e; }
    ctx.js.set(id, r.rows[0].dados); return r.rows[0].dados;
  };
  ctx.todos = async () => {
    if (!ctx.todosCarregados) {
      const r = await cli.query('SELECT id, dados FROM jogadores WHERE sala=$1', [codigo]);
      for (const row of r.rows) if (!ctx.js.has(row.id)) ctx.js.set(row.id, row.dados);
      ctx.todosCarregados = true;
    }
    return [...ctx.js.values()].filter(j => !j.removido);
  };
  ctx.sujo = (j) => ctx.sujos.add(j.id);
  ctx.evento = (alvo, dados) => ctx.eventos.push([alvo, dados]);
  ctx.mudou = () => { ctx.sujoEstado = true; };
  return ctx;
}
async function gravar(ctx) {
  for (const id of ctx.sujos) {
    const j = ctx.js.get(id);
    if (j._novo) { delete j._novo; await ctx.cli.query('INSERT INTO jogadores (sala,id,token,dados) VALUES ($1,$2,$3,$4)', [ctx.codigo, id, j.token, j]); }
    else await ctx.cli.query("UPDATE jogadores SET dados=$3, seq=nextval('seqg') WHERE sala=$1 AND id=$2", [ctx.codigo, id, j]);
    // resumo público no estado (posição etc.)
    const pub = ctx.estado.pub[id] || {};
    const novo = { n: j.nome || '...', c: j.cor, pos: j.pos, st: j.status, foto: j.fotoV || 0, preso: j.preso || 0, ap: j.aparelho, arq: j.arquetipo, ch: j.chegou ? j.ordemChegada : 0, seg: j.seguidores, rm: j.removido ? 1 : 0 };
    if (ctx.estado.v >= 2) Object.assign(novo, { pl: patrimonio(j), m: j.mes || 0, fi: j.filhos || 0, rel: j.relacao, ng: j.negativado ? 1 : 0 });
    if (ctx.estado.v >= 3) Object.assign(novo, { cap: j.cap || 1, car: j.emprego ? j.emprego.cargo : (j.empresa ? 'Dono(a): ' + j.empresa.nome : ''), niv: j.emprego && j.emprego.carreira ? j.emprego.nivel : -1, emp: j.empresa ? j.empresa.nome : '', rede: Object.values(j.rel || {}).filter(v => v >= 20).length, rota: j.rota || {} });
    if (ctx.estado.v >= 4) Object.assign(novo, { cm: j.carro ? j.carro.m : '', cn: j.carro ? j.carro.nome : '', cnh: j.cnh ? 1 : 0, im: (j.imoveis || []).length, mo: j.morada ? j.morada.tipo : '', dt: j.dadoTipo || 'bin', d20: j.d20 || 0 });
    if (ctx.estado.v >= 5 && ctx.pub5) Object.assign(novo, ctx.pub5(j));
    if (JSON.stringify(pub) !== JSON.stringify(novo)) { ctx.estado.pub[id] = novo; ctx.sujoEstado = true; }
  }
  if (ctx.sujoEstado) await ctx.cli.query('UPDATE salas SET estado=$2, versao=versao+1, atualizado=now() WHERE codigo=$1', [ctx.codigo, ctx.estado]);
  for (const [alvo, dados] of ctx.eventos) await ctx.cli.query('INSERT INTO eventos (sala, alvo, dados) VALUES ($1,$2,$3)', [ctx.codigo, alvo, dados]);
  for (const p of ctx.posts) {
    let img = p.imagem || null;
    if (img && img.startsWith('data:')) { const k = 'p' + Math.random().toString(36).slice(2, 10); await ctx.cli.query('INSERT INTO fotos (sala, chave, dados) VALUES ($1,$2,$3)', [ctx.codigo, k, img]); img = `/api/foto?c=${ctx.codigo}&k=${k}`; }
    await ctx.cli.query('INSERT INTO posts (sala, app, autor, texto, imagem) VALUES ($1,$2,$3,$4,$5)', [ctx.codigo, p.app, p.autor, p.texto, img]);
  }
}
export function resposta(res, status, obj) { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }
export async function lerCorpo(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let s = ''; for await (const ch of req) s += ch; try { return JSON.parse(s || '{}'); } catch { return {}; }
}
