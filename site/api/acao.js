import crypto from 'crypto';
import { sql, comSala, resposta, lerCorpo } from './_lib/db.js';
import { novoEstado, acaoMestre, acaoJogador, novoJogador } from './_lib/logica.js';
import { novoEstado2, novoJogador2, acaoMestre2, acaoJogador2 } from './_lib/logica2.js';
import { novoEstado3, novoJogador3, acaoMestre3, acaoJogador3 } from './_lib/logica3.js';
import { novoEstado4, novoJogador4, acaoMestre4, acaoJogador4 } from './_lib/logica4.js';
import { novoEstado5, novoJogador5, acaoMestre5, acaoJogador5 } from './_lib/logica5.js';
const ALFA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export default async function handler(req, res) {
  if (req.method !== 'POST') return resposta(res, 405, { erro: 'Use POST' });
  const a = await lerCorpo(req);
  try {
    if (a.tipo === 'criarSala') {
      let codigo; for (let k = 0; k < 6; k++) { codigo = Array.from({ length: 5 }, () => ALFA[crypto.randomInt(ALFA.length)]).join(''); const r = await sql`SELECT 1 FROM salas WHERE codigo=${codigo}`; if (!r.length) break; }
      const est = a.v === 5 ? novoEstado5(codigo, a) : a.v === 4 ? novoEstado4(codigo, a) : a.v === 3 ? novoEstado3(codigo, a) : a.v === 2 ? novoEstado2(codigo, a) : novoEstado(codigo); est.turma = String(a.turma || '').slice(0, 40);
      await sql`INSERT INTO salas (codigo, estado) VALUES (${codigo}, ${JSON.stringify(est)})`;
      return resposta(res, 200, { codigo, token: est.tokenMestre, pin: est.pin });
    }
    const c = String(a.c || '').toUpperCase().trim();
    if (a.tipo === 'retomar') {
      const r = await sql`SELECT estado->>'pin' pin, estado->>'tokenMestre' tm FROM salas WHERE codigo=${c}`;
      if (!r.length) return resposta(res, 404, { erro: 'Sala não encontrada' });
      if (r[0].pin !== String(a.pin)) return resposta(res, 403, { erro: 'PIN incorreto' });
      return resposta(res, 200, { codigo: c, token: r[0].tm });
    }
    if (a.tipo === 'voltar') { // v2: recuperar personagem em outro aparelho (nome + código de volta)
      const r = await sql`SELECT id, token, dados->>'nome' nome, dados->>'codigoVolta' cv FROM jogadores WHERE sala=${c}`;
      const nm = String(a.nome || '').trim().toLowerCase();
      const j = r.find(x => x.cv && x.cv === String(a.codigo || '').trim() && (x.nome || '').trim().toLowerCase() === nm);
      if (!j) return resposta(res, 403, { erro: 'Nome ou código de volta não conferem.' });
      return resposta(res, 200, { pid: j.id, token: j.token });
    }
    if (a.tipo === 'entrar') {
      const out = await comSala(c, async (ctx) => {
        if (ctx.estado.fase === 'final') throw Object.assign(new Error('Esta partida já terminou.'), { status: 409 });
        const j = ctx.estado.v === 5 ? novoJogador5(ctx.estado) : ctx.estado.v === 4 ? novoJogador4(ctx.estado) : ctx.estado.v === 3 ? novoJogador3(ctx.estado) : ctx.estado.v === 2 ? novoJogador2(ctx.estado) : novoJogador(ctx.estado); ctx.js.set(j.id, j); ctx.sujo(j);
        return { pid: j.id, token: j.token, v: ctx.estado.v || 1 };
      });
      return resposta(res, 200, out);
    }
    const out = await comSala(c, async (ctx) => {
      if (a.t && a.t === ctx.estado.tokenMestre) return ctx.estado.v === 5 ? await acaoMestre5(ctx, a) : ctx.estado.v === 4 ? await acaoMestre4(ctx, a) : ctx.estado.v === 3 ? await acaoMestre3(ctx, a) : ctx.estado.v === 2 ? await acaoMestre2(ctx, a) : await acaoMestre(ctx, a);
      const r = await ctx.cli.query('SELECT id FROM jogadores WHERE sala=$1 AND token=$2', [c, a.t || '']);
      if (!r.rows.length) throw Object.assign(new Error('Não autorizado'), { status: 403 });
      const j = await ctx.jog(r.rows[0].id);
      return ctx.estado.v === 5 ? await acaoJogador5(ctx, j, a) : ctx.estado.v === 4 ? await acaoJogador4(ctx, j, a) : ctx.estado.v === 3 ? await acaoJogador3(ctx, j, a) : ctx.estado.v === 2 ? await acaoJogador2(ctx, j, a) : await acaoJogador(ctx, j, a);
    });
    return resposta(res, 200, out || {});
  } catch (e) {
    if (!e.status) console.error(e);
    return resposta(res, e.status || 500, { erro: e.message || 'Erro' });
  }
}
