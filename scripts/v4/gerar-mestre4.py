#!/usr/bin/env python3
"""Gera site/js/v4/mestre4.js a partir do mestre3.js + scripts/v4/bloco-mestre4.js.
Não edite mestre4.js à mão: edite este gerador ou o bloco e rode de novo."""
import pathlib, sys
R = pathlib.Path(__file__).resolve().parents[2]
s = (R / 'site/js/v3/mestre3.js').read_text()
bloco = (R / 'scripts/v4/bloco-mestre4.js').read_text()
def troca(a, b, n=1):
    global s
    c = s.count(a)
    if c < n: sys.exit(f'não achei ({c}x): {a[:90]}')
    s = s.replace(a, b)
troca("import { montarMapa3 } from './mapa3-ui.js';", "import { montarMapa4 } from './mapa4-ui.js';")
troca("import { TIPOS3, CAPITULOS, BIFURCACOES } from './dados/tabuleiro3.js';", "import { TIPOS4 as TIPOS3, CAPITULOS, BIFURCACOES, FINAL } from './dados/tabuleiro4.js';\nimport { CARROS, CELULARES } from './dados/bens4.js';\nimport { estat4, bensDe, NOME_MODO, NOME_MORADA } from './estat4.js';")
troca("import { CARREIRAS, NIVEIS, AVULSOS } from './dados/carreiras3.js';", "import { CARREIRAS, NIVEIS, AVULSOS } from '../v3/dados/carreiras3.js';")
troca("import { estat3, svgRede } from './estat3.js';", "import { svgRede } from '../v3/estat3.js';\nconst estat3 = estat4;")
s = s.replace("from '../", "from '../").replace("'../v2/", "'../v2/")
troca("const URL_ALUNO = '/v3/c'; // a v4 virou a principal em /c", "const URL_ALUNO = '/c'; // /c abre a v4")
troca("'vv3-mestre'", "'vv4-mestre'", 1)
troca("v: 3, turma:", "v: 4, turma:")
troca("if (d.estado.v !== 3) { const v = d.estado.v || 1;", "if (d.estado.v !== 4) { const v = d.estado.v || 1;")
troca("versões anteriores: <a href=\"/v2/mestre\">v2</a>", "versões anteriores: <a href=\"/v3/mestre\">v3</a> · <a href=\"/v2/mestre\">v2</a>")
# layout: mapa Maps + fila
troca("M.mapa = montarMapa3($('#mapa'), { pubs: {}, escala: 1.6, kInicial: .12,", "M.mapa = montarMapa4($('#mapa'), { pubs: {}, escala: 1.5, kInicial: .1, folga: 0,")
troca("{ cor: '#14171c', ms: 4000 }); if (aqui.length === 1) abrirJogador(aqui[0].id); } });", "{ cor: '#202124', ms: 4000 }); if (aqui.length === 1) abrirJogador(aqui[0].id); }, onCarro: (pid) => abrirJogador(pid) });\n  { const f = document.createElement('div'); f.className = 'fila4'; f.id = 'fila4'; $('#mapa').appendChild(f); } $('#mapa').addEventListener('pointerdown', () => { M.mapaMexeu = true; clearTimeout(M.mexT); M.mexT = setTimeout(() => M.mapaMexeu = false, 20000); });")
troca("setInterval(renderTempo, 1000);", "setInterval(() => { renderTempo(); renderFila4(); }, 1000);")
troca("renderTopo(); renderMapa(); renderAbas();", "renderTopo(); renderMapa(); renderFila4(); renderAbas();")
# relógio do topo: no modo vez não tem rodada cronometrada
troca("""  if (e.modoSala === 'aula') { const fim""", """  if (e.modoSala === 'aula' && (e.cfg || {}).turnos !== 'livre') { const T = TURNO(); el.innerHTML = T.fase === 'jogo' ? `Rodada <b>${T.rodada || 1}</b> · vez de <b>${esc(pri4(nomeDe(T.ordem[T.vez])))}</b> <button class="b peq" id="prox" style="margin-left:6px">Pular a vez</button>` : T.fase === 'ordem' ? 'D20 em andamento' : ''; const p = $('#prox'); if (p) p.onclick = () => A({ tipo: 'pularVez' }, 'Vez pulada'); return; }
  if (e.modoSala === 'aula') { const fim""")
# abas novas
troca("const ABAS = { turma: 'Turma',", "const ABAS = { turma: 'Turma', turnos: 'Turnos e dado', bens: 'Bens',")
troca("const VIVAS = ['turma', 'feed', 'estat'];", "const VIVAS = ['turma', 'feed', 'estat', 'turnos', 'bens'];")
troca("TELAS.vida = telaVida;", "TELAS.turnos = telaTurnos; POS.turnos = posTurnos; TELAS.bens = telaBens; POS.bens = posBens; TELAS.vida = telaVida;")
# ficha do aluno
troca("<h4>Por que está assim</h4>", "${blocoBens4(j)}<h4>Por que está assim</h4>")
troca("const gp = $('#gpend'); if (gp)", "posBens4(g, j); const gp = $('#gpend'); if (gp)")
troca('max="128"', 'max="${FINAL}"')
# estatísticas com bens
troca("""   <div class="cx"><h3>Perfis da turma</h3>""", """   ${(() => { const B = estat4(Object.values(M.jog), M.estado).bens; return `<div class="cx"><h3>Carro, celular e casa</h3><div class="num-grande"><div><b>${B.n - B.semCarro}</b><span>com veículo</span></div><div><b>${B.morada.propria || 0}</b><span>casa própria</span></div><div><b>${B.imoveis}</b><span>imóveis comprados</span></div><div><b class="neg">${brl(B.jurosAFrente)}</b><span>juros contratados em bens</span></div></div><p class="peq">Detalhes na aba Bens.</p></div>`; })()}
   <div class="cx"><h3>Perfis da turma</h3>""")
troca("window.open('/v3/relatorio?c='", "window.open('/v4/relatorio?c='")
troca("location.href = '/v3/mestre'; };", "location.href = '/mestre'; };")
# mapa: carros com modelo, passageiros e a vez
troca("""pubs[j.id] = { st: 'ok', pos: posMestre[j.id] != null ? posMestre[j.id] : String(j.pos), c: j.cor, n: j.nome, fi: j.filhos || 0, rel: j.relacao, foto: j.fotoV }; void q; }""",
 """pubs[j.id] = { ...q, st: 'ok', pos: posMestre[j.id] != null ? posMestre[j.id] : String(j.pos), c: j.cor, n: j.nome, fi: j.filhos || 0, rel: j.relacao, foto: j.fotoV }; }
  { const T = TURNO(); if (M.estado && M.estado.modoSala === 'aula' && (M.estado.cfg || {}).turnos !== 'livre' && T.fase === 'jogo' && pubs[T.ordem[T.vez]]) pubs[T.ordem[T.vez]].vez = 1; }""")
troca("eventoNoMapa(x, !primeira); }", "eventoNoMapa(x, !primeira); eventoNoMapa4(x, !primeira); }")
troca("M.mapa.andar(x.cam, x.pid, { seguir: false, passo: 200 })", "M.mapa.andar(x.cam, x.pid, { seguir: document.body.classList.contains('projetor') && !M.mapaMexeu, passo: x.cam.length <= 2 ? 650 : 260 })")
# boot
s = s.replace("// ---------------- boot ----------------", bloco + "\n// ---------------- boot ----------------")
s = s.replace("// Painel do professor v3: o tabuleiro no centro, vida coletiva, carreiras, rede da turma, capítulos e diretor de eventos.", "// Painel do professor v4: Vice Maps no telão (carros e passageiros), turnos com D20, dado 0/1 → D6, bens (carro, celular, casa) + tudo da v3.")
s = "// GERADO por scripts/v4/gerar-mestre4.py a partir de js/v3/mestre3.js. Não edite à mão.\n" + s
(R / 'site/js/v4/mestre4.js').write_text(s)
print('ok', len(s.splitlines()), 'linhas')
