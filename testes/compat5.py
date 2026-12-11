# Salas antigas depois da promoção da v5: salas v1–v4 abertas por /c e /mestre devem cair na própria versão;
# sala v5 aberta por /v4/c ou /v4/mestre deve cair na v5.
import json, sys, time, os, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas', 'v5')
def api(d):
    r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
res = {}; erros = []
salas = {1: api({'tipo': 'criarSala', 'turma': 'compat v1'})}
for v in (2, 3, 4): salas[v] = api({'tipo': 'criarSala', 'v': v, 'turma': f'compat v{v}'})
salas[5] = api({'tipo': 'criarSala', 'v': 5, 'modo': 'dev', 'turma': 'compat v5'})
scripts = "location.pathname + ' · ' + [...document.scripts].map(x=>x.src.replace(location.origin,'')).filter(Boolean).join(',')"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=EXE, args=['--disable-gpu'])
    for v in (1, 2, 3, 4):
        c = br.new_context(**p.devices['Pixel 7']); pg = c.new_page(); pg.on('pageerror', lambda x: erros.append(str(x)))
        pg.goto(BASE + '/c?c=' + salas[v]['codigo']); time.sleep(2)
        if pg.query_selector('#entrar'): pg.click('#entrar')
        time.sleep(4); res[f'aluno_sala_v{v}_por_/c'] = pg.evaluate(scripts); c.close()
    c = br.new_context(**p.devices['iPhone 13']); pg = c.new_page(); pg.on('pageerror', lambda x: erros.append(str(x)))
    pg.goto(BASE + '/v4/c?c=' + salas[5]['codigo']); time.sleep(2); pg.click('#entrar'); time.sleep(4)
    res['aluno_sala_v5_por_/v4/c'] = pg.evaluate(scripts); c.close()
    for v in (3, 4, 5):
        m = br.new_context(viewport={'width': 1280, 'height': 800}); pm = m.new_page(); pm.on('pageerror', lambda x: erros.append(str(x)))
        pm.goto(BASE + ('/mestre' if v != 5 else '/v4/mestre')); time.sleep(2); pm.fill('#rc', salas[v]['codigo']); pm.fill('#rp', salas[v]['pin']); pm.click('#retomar'); time.sleep(6)
        res[f'mestre_sala_v{v}'] = pm.evaluate(scripts); res[f'mestre_v{v}_abriu_painel'] = bool(pm.query_selector('#abas'))
        if v == 4: pm.screenshot(path=os.path.join(OUT, 'compat-mestre-sala-v4.png'))
        m.close()
    br.close()
res['erros_js'] = erros
ok = all(f'/v{v}/' in res[f'aluno_sala_v{v}_por_/c'] or (v == 1 and '/celular' in res[f'aluno_sala_v{v}_por_/c']) for v in (1, 2, 3, 4)) and '/v5/' in res['aluno_sala_v5_por_/v4/c']
res['ok'] = ok
print(json.dumps(res, ensure_ascii=False, indent=1))
open(os.path.join(OUT, 'compat5-resultado.json'), 'w').write(json.dumps(res, ensure_ascii=False, indent=1))
