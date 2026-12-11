import json, sys, time, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
def api(d):
    r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
sala = api({'tipo': 'criarSala', 'turma': 'teste'}); print(sala)
erros = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(**p.devices['Pixel 7']); ctx.on('response', lambda r: r.status >= 400 and erros.append(f'{r.status} {r.url}'))
    pg = ctx.new_page(); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text + ' @ ' + str(m.location))); pg.on('pageerror', lambda e: erros.append(str(e))); pg.on('response', lambda r: r.status == 404 and erros.append('404 ' + r.url))
    pg.goto(BASE + '/celular.html?c=' + sala['codigo'])
    pg.click('#entrar'); pg.wait_for_selector('.formatando'); pg.screenshot(path='/tmp/c1.png')
    pg.wait_for_selector('.gov', timeout=45000)
    pg.click('[data-g="1"]'); pg.fill('#nome', 'Teste Silva'); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])', timeout=10000); pg.screenshot(path='/tmp/c2.png'); pg.click('#ok2')
    pg.set_input_files('#arq2', 'rosto0.jpg'); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]')
    pg.wait_for_selector('.cnh', timeout=15000); time.sleep(1); pg.screenshot(path='/tmp/c3.png')
    api({'c': sala['codigo'], 't': sala['token'], 'tipo': 'iniciar'})
    pg.wait_for_selector('.bloqueio', timeout=20000); pg.screenshot(path='/tmp/c4.png'); pg.click('.bloqueio')
    pg.wait_for_selector('.home'); time.sleep(1); pg.screenshot(path='/tmp/c5.png')
    for app in ['zap', 'banco', 'email', 'piado', 'flash', 'jogos', 'vice', 'ajustes', 'ctps', 'gov', 'telefone', 'galeria', 'notas', 'sms']:
        pg.click(f'[data-app="{app}"]'); time.sleep(.5); pg.screenshot(path=f'/tmp/app-{app}.png'); pg.click('[data-voltar]'); time.sleep(.3)
    b.close()
print('ERROS', erros)
