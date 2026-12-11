# v5 · PWA (modo Dev Life) (manifest, service worker, instalabilidade via CDP) e gestos que não podem tirar o aluno do jogo.
import json, sys, time, os, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas', 'v5')
def api(d):
    r = urllib.request.urlopen(urllib.request.Request(BASE + '/api/acao', data=json.dumps(d).encode(), headers={'Content-Type': 'application/json'})); return json.loads(r.read())
res = {}; erros = []
sala = api({'tipo': 'criarSala', 'turma': 'pwa', 'v': 5, 'modo': 'dev'})
e = api({'tipo': 'entrar', 'c': sala['codigo']}); api({'c': sala['codigo'], 't': e['token'], 'tipo': 'perfil', 'nome': 'Gesto Teste'})
api({'c': sala['codigo'], 't': sala['token'], 'tipo': 'iniciar', 'modo': 'livre'})
with sync_playwright() as p:
    import tempfile
    ctx = p.chromium.launch_persistent_context(tempfile.mkdtemp(), executable_path=EXE, **{k: v for k, v in p.devices['Pixel 7'].items() if k != 'default_browser_type'})
    b = ctx
    ctx.add_init_script(f"localStorage.setItem('vv5:{sala['codigo']}', JSON.stringify({{pid:'{e['pid']}', t:'{e['token']}'}})); localStorage.setItem('vv-fmt:{sala['codigo']}{e['pid']}','1'); localStorage.setItem('vv5-tut:{sala['codigo']}{e['pid']}','1');")
    pg = ctx.pages[0] if ctx.pages else ctx.new_page(); pg.on('pageerror', lambda x: erros.append(str(x))); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text))
    pg.goto(BASE + '/v5/c?c=' + sala['codigo']); time.sleep(4)
    # manifest + SW
    man = pg.evaluate("fetch(document.querySelector('link[rel=manifest]').href).then(r=>r.json())")
    res['manifest'] = {k: man.get(k) for k in ['name', 'short_name', 'display', 'start_url', 'scope', 'theme_color']}; res['icones'] = [i['sizes'] + ' ' + i.get('purpose', 'any') for i in man['icons']]
    pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(()=>true)", timeout=15000)
    res['sw_escopo'] = pg.evaluate("navigator.serviceWorker.ready.then(r=>r.scope)")
    pg.reload(); time.sleep(3)
    res['sw_controla_pagina'] = pg.evaluate("!!navigator.serviceWorker.controller")
    cdp = ctx.new_cdp_session(pg)
    inst = cdp.send('Page.getInstallabilityErrors'); res['erros_instalabilidade'] = inst.get('installabilityErrors', [])
    try: res['manifest_cdp'] = cdp.send('Page.getAppManifest').get('errors', [])
    except Exception as x: res['manifest_cdp'] = str(x)
    # gestos
    url0 = pg.url
    if pg.query_selector('#continuar'): pg.click('#continuar')
    pg.wait_for_selector('.bloqueio, .hud4', timeout=20000)
    if pg.query_selector('.bloqueio'): pg.click('.bloqueio'); time.sleep(1)
    pg.wait_for_selector('.hud4', timeout=15000)
    for _ in range(6):
        if pg.query_selector('#sheet.on .opcao'): pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_selector('#seguir2, #okc'); pg.click('#seguir2, #okc'); time.sleep(.6)
    for _ in range(3): pg.go_back(); time.sleep(.6)
    res['voltar_3x_continua_no_jogo'] = pg.url.startswith(BASE + '/v5/c') and bool(pg.query_selector('.hud4, .janela, #sheet.on'))
    # pull-to-refresh: touchmove para baixo no topo deve ser bloqueado
    res['puxar_para_atualizar_bloqueado'] = pg.evaluate("""() => { const t = document.querySelector('.hud4') || document.body; const mk = (y) => new Touch({identifier: 1, target: t, clientX: 200, clientY: y});
      t.dispatchEvent(new TouchEvent('touchstart', {touches: [mk(10)], bubbles: true, cancelable: true}));
      const ev = new TouchEvent('touchmove', {touches: [mk(200)], bubbles: true, cancelable: true}); t.dispatchEvent(ev); t.dispatchEvent(new TouchEvent('touchend', {bubbles: true, cancelable: true})); return ev.defaultPrevented; }""")
    # deslizar da borda esquerda (voltar do sistema) não sai
    pg.evaluate("""() => { const t = document.body; const mk = (x) => new Touch({identifier: 2, target: t, clientX: x, clientY: 400});
      t.dispatchEvent(new TouchEvent('touchstart', {touches: [mk(4)], bubbles: true, cancelable: true})); t.dispatchEvent(new TouchEvent('touchmove', {touches: [mk(160)], bubbles: true, cancelable: true})); t.dispatchEvent(new TouchEvent('touchend', {changedTouches: [mk(160)], bubbles: true, cancelable: true})); }""")
    time.sleep(.6); res['deslizar_borda_continua_no_jogo'] = pg.url.startswith(BASE + '/v5/c')
    res['overscroll_css'] = pg.evaluate("getComputedStyle(document.body).overscrollBehaviorY || getComputedStyle(document.documentElement).overscrollBehavior")
    pg.screenshot(path=f'{OUT}/pwa-gestos5.png')
    # beforeunload: fechar/recarregar pede confirmação
    dlg = []
    def _d(d):
        dlg.append(d.type)
        try: d.dismiss()
        except Exception: pass
    pg.on('dialog', _d)
    pg.mouse.click(200, 400); time.sleep(.3)
    pg.close(run_before_unload=True); time.sleep(1.5)
    res['confirmacao_ao_sair'] = dlg
    b.close()
res['erros_js'] = erros
open(os.path.join(OUT, 'pwa5-resultado.json'), 'w').write(json.dumps(res, ensure_ascii=False, indent=1))
print(json.dumps(res, ensure_ascii=False, indent=1))
