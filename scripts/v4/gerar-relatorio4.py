#!/usr/bin/env python3
"""Gera site/js/v4/relatorio4.js a partir do relatorio3.js (+ slides de bens). Não edite o gerado à mão."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]
s = (R / 'site/js/v3/relatorio3.js').read_text()
def troca(a, b):
    global s
    if a not in s: sys.exit('não achei: ' + a[:80])
    s = s.replace(a, b)
troca("import { estat3, svgRede, NOME_INTERACAO } from './estat3.js';", "import { svgRede, NOME_INTERACAO } from '../v3/estat3.js';\nimport { estat4 as estat3, NOME_MODO, NOME_MORADA } from './estat4.js';")
troca("import { CAPITULOS, BIFURCACOES } from './dados/tabuleiro3.js';", "import { CAPITULOS, BIFURCACOES } from './dados/tabuleiro4.js';")
troca("import { CARREIRAS, NIVEIS } from './dados/carreiras3.js';", "import { CARREIRAS, NIVEIS } from '../v3/dados/carreiras3.js';")
troca("'vv3-mestre'", "'vv4-mestre'")
troca('href="/v3/mestre"', 'href="/mestre"')
troca("j.v === 3)", "j.v === 4)")
BENS = r'''  { const B = estat3(lista, est).bens; const mx = (o) => Math.max(1, ...Object.values(o));
    sl.push(`<div class="slide"><h1>Carro, celular e casa</h1><div class="num-grande" style="grid-template-columns:repeat(4,1fr);gap:2vh"><div><b>${B.n - B.semCarro}</b><span>compraram veículo · ${B.cnh} tiraram CNH</span></div><div><b>${B.morada.propria || 0}</b><span>moram em casa própria · ${B.morada.aluguel || 0} no aluguel</span></div><div><b>${B.imoveis}</b><span>imóveis comprados · ${B.alugando} alugados para alguém</span></div><div><b class="neg">${brl(B.jurosAFrente)}</b><span>de juros contratados em financiamento, consórcio e crediário</span></div></div>
      <div class="duas" style="margin-top:3vh"><div><h2>Como pagaram o carro</h2>${Object.entries(B.modos).map(([k, n]) => barra(NOME_MODO[k] || k, n, B.n, n)).join('') || '<p>Ninguém comprou carro.</p>'}<h2>Veículos</h2>${Object.entries(B.carros).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => barra(k, n, mx(B.carros), n)).join('')}</div>
      <div><h2>Celulares no fim</h2>${Object.entries(B.celFaixa).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(B.celFaixa), n)).join('')}</div></div></div>`);
    const top = B.lista.filter(b => b.jurosAFrente > 0).slice(0, 8); const mxJ = Math.max(1, ...top.map(b => b.jurosAFrente));
    sl.push(`<div class="slide"><h1>O preço do parcelado</h1><div class="duas"><div>${top.map(b => barra(b.nome, b.jurosAFrente, mxJ, brl(b.jurosAFrente), 'neg')).join('') || '<p>Ninguém financiou nada. Turma à vista!</p>'}</div>
      <div><p>Carro financiado a 1,89% ao mês em 48 vezes sai quase 50% mais caro. Crediário de loja a 4,9% ao mês dobra o preço do celular em pouco mais de um ano. Financiamento de casa em 30 anos: os juros passam do valor do imóvel.</p><p>SAC começa com parcela alta e vai caindo; Price é fixa, mas paga mais juros no total.</p><p class="pergunta">Quando vale a pena financiar? E quando é melhor esperar e juntar?</p></div></div></div>`); }
'''
troca("  for (const d of S.decisoes.slice(0, 3)) {", BENS + "  for (const d of S.decisoes.slice(0, 3)) {")
s = "// GERADO por scripts/v4/gerar-relatorio4.py a partir de js/v3/relatorio3.js. Não edite à mão.\n" + s.replace("// Apresentação dos resultados da turma v3", "// Apresentação dos resultados da turma v4 (com bens)")
(R / 'site/js/v4/relatorio4.js').write_text(s); print('ok')
