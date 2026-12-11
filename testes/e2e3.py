# Teste ponta a ponta da v3: mestre + 2 celulares reais (Pixel 7 e iPhone) + robôs por API.
# Cobre: aula e livre, evento coletivo (filho → presentes), promoção e demissão, bifurcação, capítulo, epílogo, projetor, relatório.
# Uso: python3 testes/e2e3.py BASE
import json, sys, time, urllib.request, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, '..', 'capturas', 'v3'); os.makedirs(OUT, exist_ok=True)
def api(d):
    try:
        r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
    except urllib.error.HTTPError as e: return {'erro': e.code, 'msg': e.read().decode()[:200]}
erros = {}; res = {}; falhas = []
def vigiar(pg, nome):
    erros[nome] = []
    pg.on('console', lambda m: m.type == 'error' and erros[nome].append(m.text)); pg.on('pageerror', lambda e: erros[nome].append('PAGEERROR ' + str(e)))
def shot(pg, n): pg.screenshot(path=f'{OUT}/{n}.png')
def entrar(pg, C, nome, foto):
    pg.goto(BASE + '/v3/c?c=' + C); time.sleep(.5)
    pg.click('#entrar'); pg.wait_for_selector('.abertura2'); pg.click('#pular')
    pg.wait_for_selector('.gov', timeout=15000)
    pg.click('[data-g="1"]'); pg.fill('#nome', nome); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])', timeout=10000); pg.click('#ok2')
    pg.set_input_files('#arq2', os.path.join(AQUI, foto)); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]')
    pg.wait_for_selector('.cnh', timeout=15000)
def resolver(pg, prefixo=None, escolha=0, max_=20):
    vistos = []
    for k in range(max_):
        if pg.query_selector('.cap-tela3:not(.sai)'):
            if prefixo: shot(pg, f'{prefixo}-capitulo')
            try: pg.click('.cap-tela3', timeout=1500)
            except Exception: pass
            time.sleep(.8); continue
        if pg.query_selector('.tut-card'): pg.click('.tut-card button'); time.sleep(.3); continue
        if pg.query_selector('.bloqueio'): pg.click('.bloqueio'); time.sleep(.8); continue
        try: pg.wait_for_selector('#sheet.on, .cap-tela3, .tut-card', timeout=2500)
        except Exception: return vistos
        if not pg.query_selector('#sheet.on'): continue
        t = pg.inner_text('#sheet.on')[:140].replace('\n', ' | '); vistos.append(t)
        if prefixo and k < 4: shot(pg, f'{prefixo}-{k}')
        for sel in ['#ok3', '#okc', '#seguir2', '#okt', '#fech3']:
            if pg.query_selector(f'#sheet.on {sel}'): pg.click(f'#sheet.on {sel}'); time.sleep(.6); break
        else:
            if pg.query_selector('#sheet.on .opcao'):
                n = len(pg.query_selector_all('#sheet.on .opcao')); pg.click(f'#sheet.on .opcao >> nth={min(escolha, n - 1)}')
                try: pg.wait_for_selector('#seguir2, #sheet:not(.on), #okt', timeout=15000)
                except Exception:
                    falhas.append({'carta': t, 'banners': pg.evaluate("[...document.querySelectorAll('.banner')].map(b=>b.innerText)")}); shot(pg, f'falha-{len(falhas)}')
                    if len(falhas) > 6: raise
                    time.sleep(2); continue
                for sel in ['#seguir2', '#okt']:
                    if pg.query_selector(sel): pg.click(sel)
                time.sleep(.7)
            else: pg.go_back(); time.sleep(.5)
    return vistos
def rolar(pg, prefixo=None):
    resolver(pg); ao_mapa(pg)
    pg.wait_for_selector('#dado', timeout=10000); pg.click('#dado', force=True)
    try: pg.wait_for_selector('#ok3', timeout=45000)
    except Exception: return None
    if prefixo: shot(pg, prefixo)
    pg.click('#ok3'); time.sleep(.8); return resolver(pg)
eu = lambda pg: pg.evaluate('window.__S.eu')
def ao_mapa(pg):
    for _ in range(5):
        if pg.query_selector('.hud3') and not pg.query_selector('#sheet.on'): return
        pg.go_back(); time.sleep(.5)
def abrir_app(pg, app):
    resolver(pg); ao_mapa(pg); pg.click('#abrir-cel'); time.sleep(.6); pg.click(f'#cel3 [data-app="{app}"]'); time.sleep(.8)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    cm = br.new_context(viewport={'width': 1600, 'height': 900}); pm = cm.new_page(); vigiar(pm, 'mestre')
    pm.on('dialog', lambda d: d.accept())
    pm.goto(BASE + '/v3/mestre'); pm.fill('#turma', '3º Técnico (teste v3)'); pm.click('#criar'); pm.wait_for_selector('#topo .cod', timeout=15000); time.sleep(1)
    C = pm.evaluate('window.__M.c'); T = pm.evaluate('window.__M.t'); print('sala', C)
    M = lambda d: api({'c': C, 't': T, **d})
    M({'tipo': 'cfg', 'energiaDia': 40, 'tempoRodada': 120})
    c1 = br.new_context(**p.devices['Pixel 7']); p1 = c1.new_page(); vigiar(p1, 'cel1')
    c2 = br.new_context(**p.devices['iPhone 13']); p2 = c2.new_page(); vigiar(p2, 'cel2')
    entrar(p1, C, 'Luana Prado', 'rosto0.jpg'); entrar(p2, C, 'Davi Moreira', 'rosto1.jpg' if os.path.exists(os.path.join(AQUI, 'rosto1.jpg')) else 'rosto0.jpg')
    bots = []
    for nome in ['Ana Beatriz', 'Caio Henrique', 'Júlia Ramos', 'Pedro Lucas']:
        e = api({'tipo': 'entrar', 'c': C}); api({'c': C, 't': e['token'], 'tipo': 'perfil', 'nome': nome}); bots.append(e)
    time.sleep(2); shot(pm, 'mestre-01-lobby')
    # ---- aula ao vivo
    pm.click('[data-m="aula"]'); time.sleep(3)
    for pg in (p1, p2):
        pg.wait_for_selector('.bloqueio, .hud3', timeout=20000); resolver(pg)
    pid1 = p1.evaluate('window.__S.pid'); pid2 = p2.evaluate('window.__S.pid')
    shot(p1, 'aula-01-cel-sua-vez')
    for b in bots:
        for op in range(4):
            r = api({'c': C, 't': b['token'], 'tipo': 'decidir', 'op': 0})
            if 'erro' in r: break
        api({'c': C, 't': b['token'], 'tipo': 'dado'})
    rolar(p1, 'aula-02-resumo'); time.sleep(.5); shot(pm, 'mestre-02-aula-mapa')
    rolar(p2); time.sleep(2)
    res['aula_rodada'] = pm.evaluate('window.__M.estado.rodada'); shot(p2, 'aula-03-cel2-esperando')
    # ---- livre
    pm.click('[data-m="livre"]'); time.sleep(3); resolver(p1); resolver(p2)
    for k in range(2): rolar(p1); rolar(p2)
    shot(pm, 'mestre-03-livre-mapa')
    # ---- coletivo: filho de Luana -> Davi dá presente
    din0 = eu(p1)['dinheiro']
    pm.click('[data-aba="vida"]'); time.sleep(.6); pm.select_option('#colp', pid1); pm.click('[data-col="filho"]'); time.sleep(.6); shot(pm, 'mestre-04-vida-coletiva')
    p2.wait_for_selector('#sheet.on', timeout=15000); time.sleep(.5); shot(p2, 'coletivo-01-convite-davi')
    txt = p2.inner_text('#sheet.on'); res['convite_texto'] = txt[:120]
    p2.click('#sheet.on .opcao >> nth=1'); p2.wait_for_selector('#seguir2'); shot(p2, 'coletivo-02-presente-dado'); p2.click('#seguir2'); time.sleep(.5)
    for b in bots:
        r = api({'c': C, 't': b['token'], 'tipo': 'decidir', 'op': 2})
    time.sleep(4); shot(p1, 'coletivo-03-luana-recebe'); resolver(p1, 'coletivo-04-luana')
    din1 = eu(p1)['dinheiro']; res['coletivo_luana_recebeu'] = round(din1 - din0, 2)
    res['coletivo_registro'] = pm.evaluate('(window.__M.estado.coletivos||[])[0]')
    # ---- carreira: contratar, promover, demitir
    pm.click('[data-aba="carreiras"]'); time.sleep(.6)
    pm.select_option('#kp', pid1); pm.select_option('#kc', 'c:ti'); pm.select_option('#kn', '0'); pm.click('#kok'); time.sleep(2.5)
    M({'tipo': 'desempenho', 'pid': pid1, 'valor': 95}); time.sleep(2); pm.click('[data-aba="carreiras"]'); time.sleep(.6); shot(pm, 'mestre-05-carreiras')
    nv0 = (eu(p1).get('emprego') or {}).get('nivel'); pm.click(f'[data-prom="{pid1}"]'); time.sleep(4); shot(p1, 'carreira-01-promocao')
    e1 = eu(p1); res['promocao'] = {'antes': nv0, 'depois': (e1.get('emprego') or {}).get('nivel'), 'cargo': (e1.get('emprego') or {}).get('cargo')}
    resolver(p1)
    abrir_app(p1, 'trabalho'); shot(p1, 'carreira-02-app-trabalho')
    p1.click('[data-t="tarefa"]'); p1.wait_for_selector('#sheet.on #opt3'); shot(p1, 'carreira-03-tarefa'); p1.click('#opt3 .opcao >> nth=0'); p1.wait_for_selector('#okt'); shot(p1, 'carreira-04-tarefa-resultado'); p1.click('#okt'); time.sleep(.5)
    ao_mapa(p1)
    pm.click('[data-aba="carreiras"]'); time.sleep(.6); pm.click(f'[data-dem="{pid1}"]'); time.sleep(4); resolver(p1)
    res['demissao_emprego_depois'] = eu(p1).get('emprego'); shot(p1, 'carreira-05-demitida')
    # ---- bifurcação: Davi vai para a casa 9 (faculdade ou trabalho)
    M({'tipo': 'mover', 'pid': pid2, 'casa': 9, 'efeito': True}); time.sleep(3.5)
    p2.wait_for_selector('#sheet.on', timeout=15000); shot(p2, 'fork-01-encruzilhada'); res['fork_carta'] = p2.inner_text('#sheet.on')[:100]
    res['fork_vistos'] = resolver(p2, escolha=1); time.sleep(3); res['fork_rota'] = eu(p2).get('rota')
    rolar(p2, 'fork-02-depois'); res['fork_pos_depois'] = eu(p2)['pos']
    # ---- capítulo e epílogo: Luana perto do fim
    M({'tipo': 'mover', 'pid': pid1, 'casa': 114}); time.sleep(3); resolver(p1)
    cap_vista = False
    for k in range(14):
        v = rolar(p1)
        if p1.query_selector('.cap-tela3'): cap_vista = True
        if eu(p1).get('chegou'): break
        if eu(p1).get('cap', 1) >= 6 and not cap_vista: cap_vista = True
    time.sleep(3)
    try: p1.wait_for_selector('.epi3', timeout=15000); shot(p1, 'fim-01-epilogo')
    except Exception: pass
    res['epilogo'] = (eu(p1).get('epilogo') or {}).get('tit'); res['chegou'] = eu(p1).get('chegou'); res['cap_final'] = eu(p1).get('cap')
    resolver(p1)
    abrir_app(p1, 'historia'); shot(p1, 'fim-02-minha-historia')
    # ---- mestre: rede, capítulos, projetor, relatório
    for aba in ['rede', 'capitulos', 'turma', 'feed']: pm.click(f'[data-aba="{aba}"]'); time.sleep(.8); shot(pm, f'mestre-06-{aba}')
    pm.click('#proj3'); time.sleep(1); M({'tipo': 'cidade'}); M({'tipo': 'coletivo', 'pid': pid2, 'col': 'casamento'})
    api({'c': C, 't': bots[0]['token'], 'tipo': 'dado'}); time.sleep(4); shot(pm, 'mestre-07-projetor')
    pm.click('#proj3'); time.sleep(.5)
    pr = cm.new_page(); vigiar(pr, 'relatorio'); pr.goto(BASE + '/v3/relatorio?c=' + C); time.sleep(3)
    nsl = pr.evaluate("document.querySelectorAll('.slide').length"); res['slides'] = nsl
    tit = pr.evaluate("[...document.querySelectorAll('.slide h1')].map(h=>h.textContent)")
    for i, t in enumerate(tit):
        if t in ('Trajetórias', 'Carreiras', 'A turma jogou junta', 'Festas, presentes e vaquinhas', 'Aos 65'):
            pr.evaluate(f"(()=>{{const s=document.querySelectorAll('.slide');s.forEach((x,k)=>x.classList.toggle('on',k==={i}))}})()"); time.sleep(.4); shot(pr, f'relatorio-{i:02d}')
    res['titulos_slides'] = tit
    br.close()
res['erros_js'] = erros; res['falhas'] = falhas
print(json.dumps(res, ensure_ascii=False, indent=1, default=str))
