# Gera site/js/v4/celular4.js a partir de site/js/v3/celular3.js + bloco-home4.js (rode da raiz do projeto)
import re, sys
src = open('site/js/v3/celular3.js').read().split('\n')
bloco = open('scripts/v4/bloco-home4.js').read()
def idx(pref):
    for i, l in enumerate(src):
        if l.startswith(pref): return i
    sys.exit('não achei: ' + pref)
a = idx('function podeRolar() {'); b = idx('// ---------- papel de parede'); c = idx('// ---------- dado 3D'); d = idx("let ultimoHome2 = '';")
manter = '\n'.join(src[b + 1:c])
novo = src[:a] + [bloco.replace('__MANTER__', manter)] + src[d:]
s = '\n'.join(novo)
def troca(velho, novo_, n=1):
    global s
    if velho not in s: sys.exit('faltou: ' + velho[:80])
    s = s.replace(velho, novo_) if n == 0 else s.replace(velho, novo_, n)
troca('// Celular da v3 (PWA). O tabuleiro é a tela principal; o celular sobe por cima do mapa.', '// Celular da v4 (PWA). Gerado por scripts/v4/gerar-celular4.py a partir do celular3.js: não edite à mão.\n// A tela principal é o Vice Maps: mapa estilo app de mapas, carros com passageiros, vez de cada um, D20, dado 0/1 e D6.')
troca("import { instalarApps3, infoCasa, epilogoHTML } from './apps3.js';", "import { instalarApps3, epilogoHTML } from '../v3/apps3.js';\nimport { instalarApps4, infoCasa4, ICONES4 } from './apps4.js';\nimport { CARROS, CELULARES } from './dados/bens4.js';")
troca("import { montarMapa3 } from './mapa3-ui.js';", "import { montarMapa4 } from './mapa4-ui.js';")
troca("import { CASAS3, TIPOS3, CAPITULOS, proxima } from './dados/tabuleiro3.js';", "import { CASAS4 as CASAS3, TIPOS4 as TIPOS3, CAPITULOS, proxima, adiante, ateBifurcacao, BIFURCACOES, REGIOES } from './dados/tabuleiro4.js';")
troca('instalarApps2(); instalarApps3();', 'instalarApps2(); instalarApps3(); instalarApps4();')
troca("const chaveSessao = (c) => 'vv3:' + c;", "const chaveSessao = (c) => 'vv4:' + c;")
s = s.replace("'vv3-ultima'", "'vv4-ultima'").replace("'vv3-tut:'", "'vv4-tut:'")
troca("navigator.serviceWorker.register('/v3/sw.js', { scope: '/v3/' })", "navigator.serviceWorker.register('/v4/sw.js', { scope: '/v4/' })")
troca("const entrarCom = (c, r) => { if (r.v !== 3) { window.__vvSemConfirmar = true; const v = r.v || 1; localStorage.setItem((v >= 2 ? 'vv' + v + ':' : 'vv:') + c, JSON.stringify({ pid: r.pid, t: r.token })); location.href = `/v${v}/c?c=` + c; return; }",
      "const entrarCom = (c, r) => { if (r.v !== 4) { window.__vvSemConfirmar = true; const pre = { 5: 'vv5:', 3: 'vv3:', 2: 'vv2:' }[r.v] || 'vv:'; localStorage.setItem(pre + c, JSON.stringify({ pid: r.pid, t: r.token })); if (r.v === 3) localStorage.setItem('vv3-ultima', c); location.href = ({ 5: '/v5/c?c=', 3: '/v3/c?c=', 2: '/v2/c?c=' }[r.v] || '/v1/c?c=') + c; return; }")
# eventos novos
troca("    case 'suaVez': if (novo) { som('alarme'); banner({ ic: '🎲', cor: '#ff2e88', titulo: 'Sua vez!', texto: 'Role o dado agora.' }); } break;",
"""    case 'suaVez': if (novo) { som('alarme'); vibrar([200, 80, 200]); flashVez(); } break;
    case 'vez': if (novo && d.pid !== S.pid && d.prox === S.pid) { vibrar([40]); banner({ ic: '⏭', cor: '#1a73e8', titulo: 'Você é o próximo', texto: `Agora joga ${pri(d.n)}. Prepare-se.`, ms: 3500 }); } break;
    case 'jogouVez': if (novo && d.pid !== S.pid) { setTimeout(() => bolhaPid(d.pid, `🎲 <b>${esc(pri(d.n))}</b> tirou ${d.dado}${d.dado === 0 ? ' e ficou' : ''}`, { cor: '#1a73e8', ms: 3200 }), 900); } break;
    case 'd20': if (novo && d.pid !== S.pid) { const o = $('#d20-4'); if (o) { delete o.dataset.assin; } } break;
    case 'empateD20': if (novo && (d.pids || []).includes(S.pid)) { som('alarme'); vibrar([100, 60, 100]); } break;
    case 'ordemD20': case 'pedirD20': if (novo) { const o = $('#d20-4'); if (o && d.tipo === 'pedirD20') o.remove(); setTimeout(telaD20, 300); } break;
    case 'dadoEvoluiu': if (novo) enfileirar(() => cenaAcelerou().then(() => setTimeout(proximaFila, 200))); break;
    case 'novoCelular': if (novo) { banner({ ic: '📱', cor: '#202124', titulo: 'Celular novo', texto: d.nome, ms: 4000 }); if (S.tela === 'home') setTimeout(() => { S.cel = false; S.app = null; iniciarBoot(); }, 1200); } break;""")
troca("if (S.tela === 'home') { if (S.app) renderApp(true); else if (S.cel) renderCel(true); else renderHome(true); atualizarMapa(); verificarOverlays(); proximaFila(); verificarPendente(); }",
      "if (S.tela === 'home') { if (S.app) renderApp(true); else if (S.cel) renderCel(true); else renderHome(true); atualizarMapa(); verificarOverlays(); telaD20(); proximaFila(); verificarPendente(); }")
troca("  const mb = $('#mapa-base'); if (mb) { mb.classList.toggle('on', S.tela === 'home'); mb.classList.toggle('atras', S.tela === 'home' && (!!S.app || !!S.cel)); }",
      "  const mb = $('#mapa-base'); if (mb) { mb.classList.toggle('on', S.tela === 'home'); mb.classList.toggle('atras', S.tela === 'home' && (!!S.app || !!S.cel)); }\n  tela.classList.toggle('mapa-on', S.tela === 'home' && !S.app && !S.cel);")
troca("  renderDefeitos();\n}", "  renderDefeitos();\n  const sp = CELULARES.find(c => c.ap === ap.id) || { des: 2, cam: 2 }; document.body.dataset.des = sp.des; document.body.dataset.cam = sp.cam;\n}")
s = s.replace("document.querySelector('.cap-tela3')", "document.querySelector('.cap-tela3, .acelerou4, #d20-4')")
troca("|| $('#tut2') || $('.cap-tela3')) return;", "|| $('#tut2') || $('.cap-tela3') || $('.acelerou4') || $('#d20-4')) return;")
troca("${r.preso ? 'Você ficou parado(a) resolvendo a pendência' : `Dado ${r.dado}: casa ${r.para}`}", "${r.preso ? 'Você ficou parado(a) resolvendo a pendência' : r.dado === 0 ? `Dado 0: ficou na casa ${r.para}` : `Dado ${r.dado}: casa ${r.para}`}")
# tutorial v4
a2 = s.index('const PASSOS_TUT = ['); b2 = s.index('];', a2) + 2
s = s[:a2] + """const PASSOS_TUT = [
  ['Este é o Vice Maps', 'O mapa é a sua vida, dos 18 aos 65. Seu carro (ou você a pé) aparece no mapa com quem estiver com você: cônjuge e filhos. Toque em qualquer carro para ver de quem é.'],
  ['Cada um na sua vez', 'Primeiro todo mundo gira o D20: maior número começa. Depois a fila aparece no alto da tela. Quando for a sua vez, o celular vibra e o botão do dado acende.'],
  ['Começo devagar', 'No começo o dado é 0 ou 1. Tirou 0? Fica na casa e responde uma pergunta sobre você. Cada casa vem explicada. No capítulo 2 a vida acelera e o dado vira D6.'],
  ['Comprar carro, celular e casa', 'Use Garagem, Vice Store e Imóveis (nos botões do alto). Dá para pagar à vista, financiar, fazer consórcio ou parcelar. O app mostra os juros e quanto tudo custa no fim.'],
  ['Painel de baixo', 'Puxe o painel branco para cima: próximas casas, a rota até a encruzilhada e quem está na estrada. O botão de mira volta o mapa para você. Pinça para zoom.'],
];""" + s[b2:]
s = s.replace('montarMapa3(', 'montarMapa4(')
open('site/js/v4/celular4.js', 'w').write(s)
print('ok', len(s.split(chr(10))), 'linhas')
