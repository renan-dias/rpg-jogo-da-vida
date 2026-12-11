# Gera site/js/v5/celular5.js a partir de site/js/v4/celular4.js + bloco-cel5.js (rode da raiz do projeto)
import re, sys
s = open('site/js/v4/celular4.js').read()
bloco = open('scripts/v5/bloco-cel5.js').read()
def troca(velho, novo, n=1):
    global s
    if velho not in s: sys.exit('faltou: ' + velho[:90])
    s = s.replace(velho, novo) if n == 0 else s.replace(velho, novo, n)
troca('// Celular da v4 (PWA). Gerado por scripts/v4/gerar-celular4.py a partir do celular3.js: não edite à mão.',
      '// Celular da v5 (PWA). Gerado por scripts/v5/gerar-celular5.py a partir do celular4.js: não edite à mão.\n// Modos: Vida clássica, 1º ano (Vice Jobs), Dev Life (cyberdeck, mapa-múndi) e Logística (transportadoras).')
# imports (o arquivo mora em js/v5)
troca("import { instalarApps4, infoCasa4, ICONES4 } from './apps4.js';", "import { instalarApps4, ICONES4 } from '../v4/apps4.js';\nimport { instalarApps5, infoCasa5, modo5, criadorEmpresa, caminhaoPrevia } from './apps5.js';\nimport { imgUrl } from './desenho5.js';\nimport { tempoCasa } from './mapa5-comum.js';")
troca("import { CARROS, CELULARES } from './dados/bens4.js';", "import { CARROS, CELULARES } from '../v4/dados/bens4.js';")
troca("import { montarMapa4 } from './mapa4-ui.js';", "import { montarMapa5 } from './mapa5-ui.js';")
troca("import { CASAS4 as CASAS3, TIPOS4 as TIPOS3, CAPITULOS, proxima, adiante, ateBifurcacao, BIFURCACOES, REGIOES } from './dados/tabuleiro4.js';",
      "import { TABS5 } from './dados/tabs5.js';\n// tabuleiro do modo atual (troca quando o estado da sala chega)\nlet TB = TABS5.vida, CASAS3 = TB.CASAS, TIPOS3 = TB.TIPOS, CAPITULOS = TB.CAPITULOS, BIFURCACOES = TB.BIFURCACOES, REGIOES = TB.REGIOES;\nconst proxima = (...a) => TB.proxima(...a), adiante = (...a) => TB.adiante(...a), ateBifurcacao = (...a) => TB.ateBifurcacao(...a);")
troca('instalarApps2(); instalarApps3(); instalarApps4();', 'instalarApps2(); instalarApps3(); instalarApps4(); instalarApps5();')
troca("const chaveSessao = (c) => 'vv4:' + c;", "const chaveSessao = (c) => 'vv5:' + c;")
s = s.replace("'vv4-ultima'", "'vv5-ultima'").replace("'vv4-tut:'", "'vv5-tut:'")
troca("navigator.serviceWorker.register('/v4/sw.js', { scope: '/v4/' })", "navigator.serviceWorker.register('/v5/sw.js', { scope: '/v5/' })")
troca("const entrarCom = (c, r) => { if (r.v !== 4) { window.__vvSemConfirmar = true; const pre = { 5: 'vv5:', 3: 'vv3:', 2: 'vv2:' }[r.v] || 'vv:'; localStorage.setItem(pre + c, JSON.stringify({ pid: r.pid, t: r.token })); if (r.v === 3) localStorage.setItem('vv3-ultima', c); location.href = ({ 5: '/v5/c?c=', 3: '/v3/c?c=', 2: '/v2/c?c=' }[r.v] || '/v1/c?c=') + c; return; }",
      "const entrarCom = (c, r) => { if (r.v !== 5) { window.__vvSemConfirmar = true; const pre = { 4: 'vv4:', 3: 'vv3:', 2: 'vv2:' }[r.v] || 'vv:'; localStorage.setItem(pre + c, JSON.stringify({ pid: r.pid, t: r.token })); if (r.v === 3) localStorage.setItem('vv3-ultima', c); if (r.v === 4) localStorage.setItem('vv4-ultima', c); location.href = ({ 4: '/v4/c?c=', 3: '/v3/c?c=', 2: '/v2/c?c=' }[r.v] || '/v1/c?c=') + c; return; }")
# estado chegou: troca o tabuleiro e remonta o mapa se o modo mudou
troca("  if (d.estado) S.estado = d.estado;", "  if (d.estado) { S.estado = d.estado; if (usarModo5(d.estado.modo)) { MB = null; assinMapa = ''; const mb0 = $('#mapa-base'); if (mb0) { mb0.className = ''; mb0.innerHTML = ''; } } }")
# mapa
troca("MB = montarMapa4(el, { pubs, eu: S.pid, focar: +S.eu.pos, fotos: fotoDe, kInicial: .34,", "MB = montarMapa5(el, { B: TB, logos: logoDe5, pubs, eu: S.pid, focar: +S.eu.pos, fotos: fotoDe, kInicial: TB.estilo === 'mundo' ? .26 : .34,")
s = s.replace('infoCasa4(', 'infoCasa5(').replace("infoCasa5(c), {", "infoCasa5(c, TEXTO_CASA), {")
s = re.sub(r"\$\{Math\.floor\((\w+)\.idade\)\} anos", r"${tempoCasa(TB, \1)}", s)
troca("${r.idade} anos${tipo === 'bin'", "${tempoCasa(TB, c)}${tipo === 'bin'")
# textos do fim por modo
troca("toastEfeito(`🎉 65 anos! Você chegou à aposentadoria.`, 'rgba(202,138,4,.9)')", "toastEfeito(`🎉 ${fimTxt5().toast}`, 'rgba(202,138,4,.9)')")
troca("if (eu.chegou) return [false, 'Você chegou aos 65. Veja seu epílogo.'];", "if (eu.chegou) return [false, `Você chegou ${fimTxt5().fim}. Veja seu epílogo.`];")
troca("<b>Sua história aos 65</b>", "<b>Sua história ${fimTxt5().hist}</b>")
# chips do HUD por modo
s, n = re.subn(r'<div class="chips4">.*?</button></div>\n', '<div class="chips4">${chips5(eu, ng)}</div>\n', s, count=1, flags=re.S)
if n != 1: sys.exit('faltou: chips4')
troca("  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); S.cel = true; abrirApp(x.dataset.app); });",
      "  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); S.cel = true; abrirApp(x.dataset.app); if (x.dataset.sub) { S.sub = x.dataset.sub; renderApp(); } });\n  const cr5 = conteudo.querySelector('[data-criar5]'); if (cr5) cr5.onclick = () => criadorEmpresa(() => { assinMapa = ''; S.sinc && S.sinc.agora(); });")
# prévia da rota antes do dado
troca("  posFolha();\n  clearInterval(tRod);", "  posFolha(); previa5();\n  clearInterval(tRod);")
troca("  if (S.rolando) return; S.rolando = true; const cb = $('#cubo'); const tipo = tipoDado();", "  if (S.rolando) return; S.rolando = true; MB && MB.limparPrevia && MB.limparPrevia(); assinPrevia = ''; const cb = $('#cubo'); const tipo = tipoDado();")
# criador de empresa antes do tabuleiro (Logística)
troca("function verificarOverlays() {\n  const e = S.estado, eu = S.eu; if (!e || !eu || S.tela !== 'home') return;",
      "function verificarOverlays() {\n  const e = S.estado, eu = S.eu; if (!e || !eu || S.tela !== 'home') return;\n  if (modo5() === 'log' && eu.status === 'ok' && !eu.log && !$('#tut2')) criadorEmpresa(() => { assinMapa = ''; S.sinc && S.sinc.agora(); });")
# cartão do jogador e tutorial por modo
troca("function cartaoJogador(pid) {\n", "function cartaoJogador(pid) {\n  if (['dev', 'log'].includes(modo5())) return cartaoJogador5(pid);\n")
troca("const PASSOS_TUT = [", "const PASSOS_TUT_V4 = [")
s = s.replace("PASSOS_TUT.length", "passosTut().length").replace("PASSOS_TUT[k]", "passosTut()[k]")
s += '\nconst passosTut = () => TUT5[modo5()] || PASSOS_TUT_V4;\n' + bloco
troca("""<p class="peq">Sala ${S.c} · ${Object.values(S.estado.pub).filter(p => p.st === 'ok').length} jogador(es) prontos</p></div></div>`;
}""", """<p class="peq">Sala ${S.c} · ${Object.values(S.estado.pub).filter(p => p.st === 'ok').length} jogador(es) prontos</p></div>${lobby5()}</div>`;
  if (modo5() === 'log' && S.eu.status === 'ok' && !S.eu.log) criadorEmpresa(() => { S.sinc && S.sinc.agora(); setTimeout(() => { if (S.tela === 'lobby') renderLobby(); }, 1600); });
}""")
troca("} catch { s.querySelectorAll('.opcao').forEach(x => x.disabled = false); S.pendAberto = null; } });", "} catch { s.querySelectorAll('.opcao').forEach(x => { x.disabled = false; x.classList.remove('escolhida'); }); S.pendAberto = null; } });")
open('site/js/v5/celular5.js', 'w').write(s)
print('ok', len(s.split(chr(10))), 'linhas')
