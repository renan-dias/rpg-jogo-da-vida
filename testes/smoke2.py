# Smoke da v2 no celular: entrada → abertura → gov → lobby → home → tutorial → perguntas → dado → apps. Uso: python3 smoke2.py BASE
import json, sys, time, urllib.request, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(__file__), '..', 'capturas', 'v2'); os.makedirs(OUT, exist_ok=True)
def api(d):
    r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
sala = api({'tipo': 'criarSala', 'turma': 'smoke v2', 'v': 2}); print(sala)
erros = []
def shot(pg, n): pg.screenshot(path=f'{OUT}/{n}.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(**p.devices['Pixel 7'])
    pg = ctx.new_page(); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text)); pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.goto(BASE + '/v2/c?c=' + sala['codigo']); time.sleep(.5); shot(pg, 'smoke-01-entrada')
    pg.click('#entrar'); pg.wait_for_selector('.abertura2'); time.sleep(1.5); shot(pg, 'smoke-02-abertura')
    pg.click('#ab'); time.sleep(1); shot(pg, 'smoke-03-abertura2'); pg.click('#pular')
    pg.wait_for_selector('.gov', timeout=15000)
    pg.click('[data-g="1"]'); pg.fill('#nome', 'Teste Silva'); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])', timeout=10000); pg.click('#ok2')
    pg.set_input_files('#arq2', os.path.join(os.path.dirname(__file__), 'rosto0.jpg')); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]')
    pg.wait_for_selector('.cnh', timeout=15000); time.sleep(1.5); shot(pg, 'smoke-04-lobby')
    api({'c': sala['codigo'], 't': sala['token'], 'tipo': 'iniciar', 'modo': 'livre'})
    pg.wait_for_selector('.bloqueio', timeout=20000); pg.click('.bloqueio')
    pg.wait_for_selector('.home2'); time.sleep(1)
    pg.wait_for_selector('.tut-card', timeout=8000); shot(pg, 'smoke-05-tutorial')
    for k in range(5): pg.click('.tut-card button'); time.sleep(.3)
    # perguntas iniciais
    for k in range(6):
        try: pg.wait_for_selector('#sheet.on .opcao', timeout=4000)
        except: break
        shot(pg, f'smoke-06-pergunta{k}') if k == 0 else None
        pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_selector('#seguir2, #okc'); pg.click('#seguir2, #okc'); time.sleep(.6)
    shot(pg, 'smoke-07-home')
    def resolver(tirar=False):
        for k in range(15):
            try: pg.wait_for_selector('#sheet.on', timeout=2500)
            except Exception: return
            if tirar and k == 0: shot(pg, 'smoke-10-carta')
            if pg.query_selector('#sheet.on #ok3'): pg.click('#ok3'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on #okc'): pg.click('#okc'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on #seguir2'): pg.click('#seguir2'); time.sleep(.6); continue
            if pg.query_selector('#sheet.on .opcao'):
                pg.click('#sheet.on .opcao >> nth=-1'); pg.wait_for_selector('#seguir2, #sheet:not(.on)', timeout=15000)
                if pg.query_selector('#seguir2'): pg.click('#seguir2')
                time.sleep(.7); continue
            pg.go_back(); time.sleep(.6)
    for j in range(3):
        resolver()
        pg.click('#dado', force=True); time.sleep(1.2); shot(pg, f'smoke-08-mapa{j}') if j == 0 else None
        pg.wait_for_selector('#ok3', timeout=30000); time.sleep(.3); shot(pg, f'smoke-09-trimestre{j}') if j == 0 else None; pg.click('#ok3'); time.sleep(.8)
        resolver(j == 0)
    shot(pg, 'smoke-11-home2')
    for app in ['vida', 'mapa', 'banco', 'empregos', 'estudar', 'imobiliaria', 'aprenda', 'shopii', 'aliexpresso', 'apostou', 'creator', 'zap', 'piado']:
        pg.click(f'[data-app="{app}"] >> nth=0'); time.sleep(.8); shot(pg, f'smoke-app-{app}')
        if app == 'banco':
            for aba in ['cartao', 'credito', 'investir', 'assin']: pg.click(f'[data-aba="{aba}"]'); time.sleep(.4); shot(pg, f'smoke-app-banco-{aba}')
        if app == 'shopii': pg.click('[data-p] >> nth=0'); time.sleep(1.2); shot(pg, 'smoke-app-checkout'); pg.click('#esperar'); time.sleep(.5)
        for _ in range(4):
            pg.go_back(); time.sleep(.6)
            if not pg.query_selector('.janela, #sheet.on'): break
    shot(pg, 'smoke-12-depois-voltar')
    print('URL depois do voltar:', pg.url, 'home?', bool(pg.query_selector('.home2')))
    b.close()
print('ERROS', erros)
