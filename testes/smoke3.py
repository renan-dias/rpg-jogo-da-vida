# Smoke da v3 no celular: entrada → gov → lobby → mapa (HUD) → tutorial → capítulo → dado com caminhada → celular → apps → interação com bots.
# Uso: python3 testes/smoke3.py BASE
import json, sys, time, urllib.request, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(__file__), '..', 'capturas', 'v3'); os.makedirs(OUT, exist_ok=True)
def api(d):
    try:
        r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
    except urllib.error.HTTPError as e: return {'erro': e.code, 'msg': e.read().decode()[:200]}
sala = api({'tipo': 'criarSala', 'turma': 'smoke v3', 'v': 3}); print('sala', sala.get('codigo'))
C, T = sala['codigo'], sala['token']
M = lambda d: api({'c': C, 't': T, **d})
bots = []
for nome in ['Ana Beatriz', 'Caio Henrique']:
    e = api({'tipo': 'entrar', 'c': C}); api({'c': C, 't': e['token'], 'tipo': 'perfil', 'nome': nome}); bots.append(e)
erros = []
def shot(pg, n): pg.screenshot(path=f'{OUT}/{n}.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(**p.devices['Pixel 7'])
    pg = ctx.new_page(); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text)); pg.on('pageerror', lambda e: erros.append('PAGEERROR ' + str(e)))
    pg.goto(BASE + '/v3/c?c=' + C); time.sleep(.5)
    pg.click('#entrar'); pg.wait_for_selector('.abertura2'); pg.click('#pular')
    pg.wait_for_selector('.gov', timeout=15000)
    pg.click('[data-g="1"]'); pg.fill('#nome', 'Renan Teste'); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])', timeout=10000); pg.click('#ok2')
    pg.set_input_files('#arq2', os.path.join(os.path.dirname(__file__), 'rosto0.jpg')); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]')
    pg.wait_for_selector('.cnh', timeout=15000); time.sleep(1)
    print('iniciar', M({'tipo': 'iniciar', 'modo': 'livre'}))
    pg.wait_for_selector('.bloqueio', timeout=20000); time.sleep(.5); shot(pg, 'cel-01-bloqueio'); pg.click('.bloqueio')
    pg.wait_for_selector('.hud3', timeout=10000); time.sleep(1.5); shot(pg, 'cel-02-mapa-hud')
    def resolver(tirar=None):
        for k in range(20):
            if pg.query_selector('.cap-tela3'):
                if tirar: shot(pg, tirar + '-capitulo')
                pg.click('.cap-tela3', timeout=2000) if pg.query_selector('.cap-tela3:not(.sai)') else None; time.sleep(.8); continue
            if pg.query_selector('.tut-card'):
                if tirar and not os.path.exists(f'{OUT}/cel-03-tutorial.png'): shot(pg, 'cel-03-tutorial')
                pg.click('.tut-card button'); time.sleep(.3); continue
            try: pg.wait_for_selector('#sheet.on, .cap-tela3, .tut-card', timeout=2500)
            except Exception: return
            if pg.query_selector('.cap-tela3') or pg.query_selector('.tut-card'): continue
            if tirar and k < 3: shot(pg, f'{tirar}-sheet{k}')
            if pg.query_selector('#sheet.on #ok3'): pg.click('#ok3'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on #okc'): pg.click('#okc'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on #seguir2'): pg.click('#seguir2'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on #fech3'): pg.click('#fech3'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on .opcao'):
                pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_selector('#seguir2, #sheet:not(.on), #okt', timeout=15000)
                if pg.query_selector('#seguir2'): pg.click('#seguir2')
                if pg.query_selector('#okt'): pg.click('#okt')
                time.sleep(.7); continue
            pg.go_back(); time.sleep(.6)
    time.sleep(1)
    if pg.query_selector('.tut-card'): shot(pg, 'cel-03-tutorial')
    resolver('cel-04')
    for j in range(4):
        resolver()
        pg.click('#dado', force=True); time.sleep(1.4)
        if j == 0: shot(pg, 'cel-05-dado-rolando')
        time.sleep(1.6)
        if j == 0: shot(pg, 'cel-06-caminhada')
        pg.wait_for_selector('#ok3', timeout=40000); time.sleep(.3)
        if j == 0: shot(pg, 'cel-07-resumo')
        pg.click('#ok3'); time.sleep(.8)
        resolver(f'cel-08-j{j}' if j < 2 else None)
    shot(pg, 'cel-09-mapa-depois')
    # bots interagem: grupo, coletivo (bebê de Ana), pix, pedido de empréstimo
    pid = pg.evaluate('window.__S.pid')
    api({'c': C, 't': bots[0]['token'], 'tipo': 'zapGrupo', 'texto': 'Gente, alguém vai na festa sábado?'})
    print('coletivo', M({'tipo': 'coletivo', 'pid': bots[0]['pid'], 'col': 'filho'}))
    api({'c': C, 't': bots[1]['token'], 'tipo': 'presentear', 'pid': pid, 'valor': 50, 'msg': 'tamo junto'})
    print('emprestimo', api({'c': C, 't': bots[1]['token'], 'tipo': 'pedirEmprestimo', 'pid': pid, 'valor': 300, 'meses': 3, 'juros': 0.01, 'msg': 'o carro quebrou'}))
    time.sleep(3.2); shot(pg, 'cel-10-convite-no-mapa')
    resolver('cel-11-coletivo')
    # celular
    pg.click('#abrir-cel'); time.sleep(.8); shot(pg, 'cel-12-celular-aberto')
    for app in ['trabalho', 'turma', 'historia', 'vida', 'familia', 'banco', 'zap', 'mapa']:
        if not pg.query_selector(f'#cel3 [data-app="{app}"]'):
            if not pg.query_selector('#cel3'): pg.click('#abrir-cel'); time.sleep(.6)
        if not pg.query_selector(f'[data-app="{app}"]'): print('sem app', app); continue
        pg.click(f'[data-app="{app}"] >> nth=0'); time.sleep(.9); shot(pg, f'cel-app-{app}')
        if app == 'turma':
            for aba in ['pessoas', 'dividas', 'festas']: pg.click(f'[data-aba="{aba}"]'); time.sleep(.5); shot(pg, f'cel-app-turma-{aba}')
            pg.click('[data-aba="pessoas"]'); time.sleep(.4); pg.click('[data-p] >> nth=0'); time.sleep(.6); shot(pg, 'cel-app-turma-perfil'); pg.click('#fech3'); time.sleep(.4)
        if app == 'trabalho':
            for aba in ['carreira', 'vagas', 'cv']: pg.click(f'[data-aba="{aba}"]'); time.sleep(.4); shot(pg, f'cel-app-trabalho-{aba}')
        for _ in range(3):
            pg.go_back(); time.sleep(.6)
            if pg.query_selector('#cel3'): break
    pg.go_back(); time.sleep(.6); shot(pg, 'cel-13-voltou-mapa')
    print('URL', pg.url, 'hud?', bool(pg.query_selector('.hud3')), 'cel?', bool(pg.query_selector('#cel3')))
    # cidade
    print('cidade', M({'tipo': 'cidade'})); time.sleep(3); shot(pg, 'cel-14-cidade')
    b.close()
print('ERROS', erros)
