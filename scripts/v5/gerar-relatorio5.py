#!/usr/bin/env python3
"""Gera site/js/v5/relatorio5.js a partir do js/v4/relatorio4.js (+ slides de cada modo). Não edite o gerado à mão."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]
s = (R / 'site/js/v4/relatorio4.js').read_text()
def troca(a, b):
    global s
    if a not in s: sys.exit('não achei: ' + a[:80])
    s = s.replace(a, b)
troca("from './estat4.js';", "from '../v4/estat4.js';")
troca("from './dados/tabuleiro4.js';", "from '../v4/dados/tabuleiro4.js';\nimport { MODOS as MODOS_JOGO } from './dados/tabs5.js';")
troca("'vv4-mestre'", "'vv5-mestre'")
troca("j.v === 4)", "(j.v === 5 || j.v5))")
troca("  const S = estatisticas(lista); const sl = [];", "  const S = estatisticas(lista); const sl = []; const modo = est.modo || 'vida'; const vida = modo === 'vida';")
troca("fez com a própria vida</h2>", "fez com a própria vida</h2><p style=\"font-size:3vh;margin:0\">${MODOS_JOGO[modo].ic} ${esc(MODOS_JOGO[modo].nome)}</p>")
troca("  sl.push(`<div class=\"slide\"><h1>Trajetórias</h1>", "  if (vida) sl.push(`<div class=\"slide\"><h1>Trajetórias</h1>")
MODO = r'''  // ---------- slides de cada modo (v5) ----------
  { const P = Object.entries(est.pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm); const foto = (k) => `/api/foto?c=${ses.c}&k=${encodeURIComponent(k)}`;
    if (modo === 'dev') { const md = [...P].sort((a, b) => (b[1].sc || 0) - (a[1].sc || 0)).slice(0, 10); const bt = P.filter(([, p]) => p.val > 0).sort((a, b) => b[1].val - a[1].val).slice(0, 10);
      const NV = ['Estagiário(a)', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'];
      sl.push(`<div class="slide"><h1>Dois jeitos de vencer</h1><div class="duas"><div><h2>🏆 Melhor Dev</h2>${md.map(([, p], i) => barra(`${i + 1}. ${p.n} · ${NV[p.nv || 0]}`, p.sc || 0, Math.max(1, md[0][1].sc || 1), p.sc || 0, 'pos')).join('')}</div>
        <div><h2>🚀 Big Tech</h2>${bt.map(([, p], i) => barra(`${i + 1}. ${p.su} (${p.n})`, p.val, bt[0][1].val, brl(p.val), 'pos')).join('') || '<p>Ninguém abriu startup.</p>'}<p>Carreira estável ou risco de fundar: qual dos dois deixa você dormir em paz?</p></div></div></div>`); }
    if (modo === 'log') { const rk = P.filter(([, p]) => p.en).sort((a, b) => (b[1].val || 0) - (a[1].val || 0)); const mx = Math.max(1, ...rk.map(([, p]) => Math.abs(p.val || 0)));
      sl.push(`<div class="slide"><h1>As transportadoras</h1><div class="cards" style="grid-template-columns:repeat(4,1fr)">${rk.slice(0, 12).map(([, p], i) => `<div class="card"><b class="n">${i + 1}. ${esc(p.en)}</b>${p.lg ? `<img src="${foto(p.lg)}" alt="" style="width:9vh;height:9vh;border-radius:8px;float:right;background:${p.lcor}">` : ''}<span>${esc(p.n)}</span><br>${brl(p.val || 0)} · ${p.fr} veículos · ${p.ct} contratos · reputação ${p.rp}</div>`).join('')}</div></div>`);
      sl.push(`<div class="slide"><h1>Valor de mercado</h1>${rk.map(([, p], i) => barra(`${i + 1}. ${p.en}`, p.val || 0, mx, brl(p.val || 0), (p.val || 0) < 0 ? 'neg' : 'pos')).join('')}<p>Frota grande não é lucro: diesel, manutenção, parcela e prazo (SLA) comem a margem.</p></div>`); }
    const g = (est.galeria || []).slice().sort((a, b) => (b.est || 0) - (a.est || 0) || (b.likes || []).length - (a.likes || []).length).slice(0, 8);
    if (g.length) sl.push(`<div class="slide"><h1>Galeria do Vice Jobs</h1><div class="cards" style="grid-template-columns:repeat(4,1fr)">${g.map(x => `<div class="card" style="text-align:center"><img src="${foto(x.chave)}" alt="" style="width:100%;height:24vh;object-fit:contain"><b>${esc(x.n)}</b><br>${esc(x.tit)} · ${'★'.repeat(x.est || 0)} ♥${(x.likes || []).length}</div>`).join('')}</div></div>`); }
'''
troca("  sl.push(`<div class=\"slide\"><h1>Para conversar</h1>", MODO + "  sl.push(`<div class=\"slide\"><h1>Para conversar</h1>")
s = s.replace("// GERADO por scripts/v4/gerar-relatorio4.py a partir de js/v3/relatorio3.js. Não edite à mão.", "// GERADO por scripts/v5/gerar-relatorio5.py a partir de js/v4/relatorio4.js. Não edite à mão.")
(R / 'site/js/v5/relatorio5.js').write_text(s); print('ok')
