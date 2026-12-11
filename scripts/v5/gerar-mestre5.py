#!/usr/bin/env python3
"""Gera site/js/v5/mestre5.js a partir do js/v4/mestre4.js + scripts/v5/bloco-mestre5.js.
Não edite mestre5.js à mão: edite este gerador ou o bloco e rode de novo."""
import pathlib, sys, re
R = pathlib.Path(__file__).resolve().parents[2]
s = (R / 'site/js/v4/mestre4.js').read_text()
bloco = (R / 'scripts/v5/bloco-mestre5.js').read_text()
def troca(a, b, n=1):
    global s
    c = s.count(a)
    if c < n: sys.exit(f'não achei ({c}x): {a[:90]}')
    s = s.replace(a, b)
s = s.replace('// GERADO por scripts/v4/gerar-mestre4.py a partir de js/v3/mestre3.js. Não edite à mão.', '// GERADO por scripts/v5/gerar-mestre5.py a partir de js/v4/mestre4.js. Não edite à mão.')
troca("import { montarMapa4 } from './mapa4-ui.js';", "import { montarMapa5 } from './mapa5-ui.js';\nimport { TABS5, MODOS as MODOS_JOGO } from './dados/tabs5.js';\nimport { tempoCasa } from './mapa5-comum.js';")
troca("import { TIPOS4 as TIPOS3, CAPITULOS, BIFURCACOES, FINAL } from './dados/tabuleiro4.js';", "let TBm = TABS5.vida, TIPOS3 = TBm.TIPOS, CAPITULOS = TBm.CAPITULOS, BIFURCACOES = TBm.BIFURCACOES, FINAL = TBm.FINAL;")
troca("import { CARROS, CELULARES } from './dados/bens4.js';", "import { CARROS, CELULARES } from '../v4/dados/bens4.js';")
troca("import { estat4, bensDe, NOME_MODO, NOME_MORADA } from './estat4.js';", "import { estat4, bensDe, NOME_MODO, NOME_MORADA } from '../v4/estat4.js';")
troca("const URL_ALUNO = '/c'; // /c abre a v4", "const URL_ALUNO = '/c'; // /c abre a v5")
s = s.replace("'vv4-mestre'", "'vv5-mestre'")
troca("v: 4, turma: $('#turma').value,", "v: 5, modo: (document.querySelector('[name=modo5]:checked') || {}).value || 'vida', serie: +$('#serie5').value, autonomo: $('#auto5').value || null, turma: $('#turma').value,")
troca("""      <div class="g2"><div><label>Jogadas por dia (modo livre)</label>""", """      ${blocoCriar5()}
      <div class="g2"><div><label>Jogadas por dia (modo livre)</label>""")
troca("if (d.estado.v !== 4) { const v = d.estado.v || 1;", "if (d.estado.v !== 5) { const v = d.estado.v || 1;")
troca("M.estado = d.estado; }", "M.estado = d.estado; garantirMapa5(); }")
troca("versões anteriores: <a href=\"/v3/mestre\">v3</a>", "versões anteriores: <a href=\"/v4/mestre\">v4</a> · <a href=\"/v3/mestre\">v3</a>")
troca("M.mapa = montarMapa4($('#mapa'), { pubs: {}, escala: 1.5, kInicial: .1, folga: 0,", "M.mapa = null; M.criarMapa = () => montarMapa5($('#mapa'), { B: TBm, logos: (id, q) => logoM(id), minimapa: false, pubs: {}, escala: 1.5, kInicial: .1, folga: 0,")
s = re.sub(r"\$\{Math\.floor\((\w+)\.idade\)\} anos", r"${tempoCasa(TBm, \1)}", s)
troca("  { const f = document.createElement('div'); f.className = 'fila4'; f.id = 'fila4'; $('#mapa').appendChild(f); }", "")
troca("setTimeout(() => M.mapa.verTudo(), 80); };", "setTimeout(() => M.mapa && M.mapa.verTudo(), 80); };")
troca("renderTopo(); renderMapa(); renderFila4(); renderAbas();", "renderTopo(); renderMapa(); renderFila4(); renderTelao5(); renderAbas();")
troca("const ABAS = { turma: 'Turma',", "const ABAS = { modo5: 'Modo', turma: 'Turma',")
troca("const VIVAS = ['turma', 'feed', 'estat', 'turnos', 'bens'];", "const VIVAS = ['turma', 'feed', 'estat', 'turnos', 'bens', 'modo5'];")
troca("TELAS.turnos = telaTurnos;", "TELAS.modo5 = telaModo5; POS.modo5 = posModo5; TELAS.turnos = telaTurnos;")
troca("window.open('/v4/relatorio?c='", "window.open('/v5/relatorio?c='")
s = s.replace("function renderMapa3() { if (!M.mapa) return;", "function renderMapa3() { if (!M.mapa) return;")
troca("· ${x.idade} anos`", "· ${idadeM(x)}`")
troca("(${x.idade} anos)`", "(${idadeM(x)})`")
troca("${f.idade ? ' · ' + f.idade + ' anos' : ''}", "${f.idade != null ? ' · ' + idadeM(f) : ''}")
s = s.replace("// ---------------- boot ----------------", bloco + "\n// ---------------- boot ----------------")
s = s.replace("// Painel do professor v4:", "// Painel do professor v5 (modos: vida, 1º ano, Dev Life, Logística; sala autônoma; telão por modo). Base v4:")
(R / 'site/js/v5/mestre5.js').write_text(s)
print('ok', len(s.splitlines()), 'linhas')
