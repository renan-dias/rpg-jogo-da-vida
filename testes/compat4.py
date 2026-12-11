# Salas antigas depois da promoção da v4: sala v3 aberta por /c e /mestre deve cair na v3; sala v4 aberta por /v3/c deve cair na v4.
import json, sys, time, os, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas', 'v4')
def api(d):
    r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
res = {}; erros = []
s3 = api({'tipo': 'criarSala', 'v': 3, 'turma': 'compat v3'}); s4 = api({'tipo': 'criarSala', 'v': 4, 'turma': 'compat v4'})
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE)
    c = br.new_context(**p.devices['Pixel 7']); pg = c.new_page(); pg.on('pageerror', lambda x: erros.append(str(x)))
    pg.goto(BASE + '/c?c=' + s3['codigo']); time.sleep(2); pg.click('#entrar'); time.sleep(4)
    res['aluno_sala_v3_por_/c'] = pg.evaluate("location.pathname + ' · ' + [...document.scripts].map(x=>x.src.replace(location.origin,'')).filter(Boolean).join(',')")
    c2 = br.new_context(**p.devices['iPhone 13']); pg2 = c2.new_page(); pg2.on('pageerror', lambda x: erros.append(str(x)))
    pg2.goto(BASE + '/v3/c?c=' + s4['codigo']); time.sleep(2); pg2.click('#entrar'); time.sleep(4)
    res['aluno_sala_v4_por_/v3/c'] = pg2.evaluate("location.pathname + ' · ' + [...document.scripts].map(x=>x.src.replace(location.origin,'')).filter(Boolean).join(',')")
    m = br.new_context(viewport={'width': 1280, 'height': 800}); pm = m.new_page(); pm.on('pageerror', lambda x: erros.append(str(x)))
    pm.goto(BASE + '/mestre'); time.sleep(2); pm.fill('#rc', s3['codigo']); pm.fill('#rp', s3['pin']); pm.click('#retomar'); time.sleep(6)
    res['mestre_sala_v3_por_/mestre'] = pm.evaluate("location.pathname + ' · ' + [...document.scripts].map(x=>x.src.replace(location.origin,'')).filter(Boolean).join(',')"); res['mestre_v3_abriu_painel'] = bool(pm.query_selector('#abas'))
    pm.screenshot(path=os.path.join(OUT, 'compat-mestre-sala-v3.png'))
    br.close()
res['erros_js'] = erros
print(json.dumps(res, ensure_ascii=False, indent=1))
