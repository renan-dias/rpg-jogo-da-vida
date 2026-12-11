import { sql, resposta, lerCorpo } from './_lib/db.js';
export default async function handler(req, res) {
  try {
    if (req.method === 'POST') {
      const a = await lerCorpo(req); const c = String(a.c || '').toUpperCase();
      if (!a.dados || !String(a.dados).startsWith('data:image/') || a.dados.length > 400000) return resposta(res, 400, { erro: 'Imagem inválida' });
      const j = await sql`SELECT id, dados->>'fotoV' fv FROM jogadores WHERE sala=${c} AND token=${a.t || ''}`;
      if (!j.length) return resposta(res, 403, { erro: 'Não autorizado' });
      // v5: obras (desenho, foto de trampo, logo da empresa) usam chave própria e não trocam o avatar
      const tipo = ['obra', 'logo'].includes(a.tipo) ? a.tipo : null;
      const k = tipo ? `${tipo}-${j[0].id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}` : `a-${j[0].id}-${(+j[0].fv || 0) + 1}`;
      await sql`INSERT INTO fotos (sala, chave, dados) VALUES (${c}, ${k}, ${a.dados}) ON CONFLICT (sala, chave) DO UPDATE SET dados=EXCLUDED.dados`;
      return resposta(res, 200, { chave: k });
    }
    const u = new URL(req.url, 'http://x'); const c = (u.searchParams.get('c') || '').toUpperCase(), k = u.searchParams.get('k') || '';
    const r = await sql`SELECT dados FROM fotos WHERE sala=${c} AND chave=${k}`;
    if (!r.length) { res.statusCode = 404; return res.end(); }
    const m = r[0].dados.match(/^data:(image\/[a-z+]+);base64,(.*)$/);
    res.setHeader('Content-Type', m[1]); res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(Buffer.from(m[2], 'base64'));
  } catch (e) { console.error(e); return resposta(res, 500, { erro: e.message }); }
}
