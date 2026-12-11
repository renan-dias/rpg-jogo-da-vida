# Modo assíncrono: energia diária, progresso salvo, retomar em outro celular (nome + código de volta), pausa e encerramento.
import json, sys, time, os, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas', 'v2')
def api(d):
    try: r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
    except urllib.error.HTTPError as e: return {'erro': json.loads(e.read()).get('erro'), 'status': e.code}
res = {}; erros = []
sala = api({'tipo': 'criarSala', 'turma': 'assinc', 'v': 2, 'energiaDia': 2}); C, T = sala['codigo'], sala['token']
e = api({'tipo': 'entrar', 'c': C}); per = api({'c': C, 't': e['token'], 'tipo': 'perfil', 'nome': 'Ana Retomada'}); volta = per['codigoVolta']
api({'c': C, 't': T, 'tipo': 'iniciar', 'modo': 'livre'})
def resolver(t):
    for _ in range(15):
        ok = False
        for op in range(5):
            r = api({'c': C, 't': t, 'tipo': 'decidir', 'op': op})
            if 'erro' not in r: ok = True; break
            if 'Nada para decidir' in (r['erro'] or ''): return
        if not ok: return
resolver(e['token'])
rol = []
for k in range(3): r = api({'c': C, 't': e['token'], 'tipo': 'dado'}); rol.append(r.get('erro') or 'ok'); resolver(e['token'])
res['jogadas_com_energia_2'] = rol
api({'c': C, 't': T, 'tipo': 'modoSala', 'modo': 'pausada'}); res['jogar_pausado'] = api({'c': C, 't': e['token'], 'tipo': 'dado'}).get('erro')
api({'c': C, 't': T, 'tipo': 'energia', 'alvo': 'todos'}); api({'c': C, 't': T, 'tipo': 'modoSala', 'modo': 'livre'})
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE); ctx = b.new_context(**p.devices['Pixel 7'])  # "outro celular": sem sessão salva
    pg = ctx.new_page(); pg.on('pageerror', lambda x: erros.append(str(x))); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text))
    pg.goto(BASE + '/v2/c?c=' + C); pg.wait_for_selector('#entrar')
    pg.click('summary'); pg.fill('#vnome', 'ana retomada'); pg.fill('#vcod', '0000'); pg.click('#recuperar'); time.sleep(2)
    res['codigo_errado'] = pg.inner_text('.erro2') if pg.query_selector('.erro2') else ''
    pg.click('summary'); pg.fill('#vnome', 'ana retomada'); pg.fill('#vcod', str(volta)); pg.click('#recuperar')
    pg.wait_for_selector('.bloqueio, .home2', timeout=30000)
    if pg.query_selector('.bloqueio'): pg.click('.bloqueio')
    pg.wait_for_selector('.home2', timeout=15000); time.sleep(2)
    if pg.query_selector('.tut-card'):
        for _ in range(5):
            if pg.query_selector('.tut-card button'): pg.click('.tut-card button'); time.sleep(.3)
    pg.screenshot(path=f'{OUT}/assinc-retomado.png')
    res['retomou_mesma_pessoa'] = pg.evaluate("__S.pid") == e['pid']
    res['casa_no_celular'] = pg.evaluate("__S.eu && __S.eu.pos"); res['mes'] = pg.evaluate("__S.eu && __S.eu.mes")
    api({'c': C, 't': T, 'tipo': 'fechar'}); time.sleep(4); pg.screenshot(path=f'{OUT}/assinc-sala-encerrada.png')
    res['jogar_encerrado'] = api({'c': C, 't': e['token'], 'tipo': 'dado'}).get('erro')
    api({'c': C, 't': T, 'tipo': 'reabrir'}); res['jogar_reaberto'] = api({'c': C, 't': e['token'], 'tipo': 'dado'}).get('erro') or 'ok'
    b.close()
res['erros_js'] = erros
print(json.dumps(res, ensure_ascii=False, indent=1))
