import { sql, resposta } from './_lib/db.js';
// Polling: devolve só o que mudou desde (v = versão da sala, s = seq de jogadores, e = último evento, ps = seq de posts)
export default async function handler(req, res) {
  try {
    const u = new URL(req.url, 'http://x'); const q = (k, d = '0') => u.searchParams.get(k) ?? d;
    const int = (k, d = 0) => { const x = parseInt(q(k), 10); return Number.isFinite(x) ? x : d; };
    const c = q('c', '').toUpperCase(), t = q('t', ''), v = int('v', -1), s = int('s'), e = int('e'), ps = int('ps');
    const [sala, jog] = await sql.transaction([
      sql`SELECT versao, estado->>'tokenMestre' tm, CASE WHEN versao <> ${v} THEN estado END AS estado FROM salas WHERE codigo=${c}`,
      sql`SELECT id, seq, CASE WHEN seq > ${s} THEN dados END AS dados FROM jogadores WHERE sala=${c} AND token=${t}`,
    ]);
    if (!sala.length) return resposta(res, 404, { erro: 'Sala não encontrada' });
    const mestre = t && t === sala[0].tm;
    if (!mestre && !jog.length) return resposta(res, 403, { erro: 'Não autorizado' });
    let estado = sala[0].estado;
    if (estado && !mestre) { delete estado.tokenMestre; delete estado.pin; delete estado.fila; delete estado.log; delete estado.baralho; }
    const pid = mestre ? 'mestre' : jog[0].id;
    const consultas = [
      mestre ? sql`SELECT id, dados FROM eventos WHERE sala=${c} AND id > ${e} AND alvo='mestre' ORDER BY id DESC LIMIT 150`
             : sql`SELECT id, dados, alvo FROM eventos WHERE sala=${c} AND id > ${e} AND (alvo=${pid} OR alvo='todos') ORDER BY id LIMIT 300`,
      sql`SELECT id, app, autor, texto, imagem, curtidas, reposts, comentarios, apagado, extract(epoch from criado)*1000 AS ts, seq FROM posts WHERE sala=${c} AND seq > ${ps} ORDER BY seq LIMIT 80`,
    ];
    if (mestre) consultas.push(sql`SELECT id, seq, dados FROM jogadores WHERE sala=${c} AND seq > ${s} ORDER BY seq`);
    const [evs, posts, jogs] = await sql.transaction(consultas);
    const out = { v: sala[0].versao, estado, ev: mestre ? evs.reverse() : evs, posts, agora: Date.now() };
    if (mestre) { out.mestre = true; out.jogadores = jogs.map(r => ({ ...r.dados, token: undefined })); out.s = jogs.length ? Math.max(s, ...jogs.map(r => +r.seq)) : s; }
    else { const d = jog[0].dados; out.eu = d ? { ...d, token: undefined, tarefa: d.tarefa ? { t: d.tarefa.t, op: d.tarefa.op, area: d.tarefa.area, jog: d.tarefa.jog } : d.tarefa } : null; out.s = +jog[0].seq; }
    res.setHeader('Cache-Control', 'no-store');
    return resposta(res, 200, out);
  } catch (err) { console.error(err); return resposta(res, 500, { erro: err.message }); }
}
