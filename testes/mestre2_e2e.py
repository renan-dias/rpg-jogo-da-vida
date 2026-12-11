# Painel do professor v2: cria sala pela interface, robôs jogam (carga2.mjs), testa abas, ações, encerrar, estatísticas, CSV e relatório.
# Uso: python3 mestre2_e2e.py BASE [N robôs]
import json, sys, time, os, subprocess
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
N = sys.argv[2] if len(sys.argv) > 2 else '6'
PATH_M = sys.argv[3] if len(sys.argv) > 3 else '/v2/mestre'
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capturas', 'v2'); os.makedirs(OUT, exist_ok=True)
erros = []
def shot(pg, n): pg.screenshot(path=f'{OUT}/{n}.png')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE)
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    pg = ctx.new_page(); pg.on('console', lambda m: m.type == 'error' and erros.append(m.text)); pg.on('pageerror', lambda e: erros.append(str(e)))
    pg.goto(BASE + PATH_M); pg.wait_for_selector('#criar'); time.sleep(.5); shot(pg, 'mestre-01-inicio')
    pg.fill('#turma', 'Teste automatizado'); pg.fill('#en', '8'); pg.click('#criar')
    pg.wait_for_selector('#cod'); time.sleep(2)
    s = pg.evaluate("JSON.parse(localStorage.getItem('vv2-mestre'))"); print('sala', s['c'])
    shot(pg, 'mestre-02-sala-vazia')
    pg.click('#cod'); time.sleep(1); shot(pg, 'mestre-03-qr'); pg.click('.qr')
    robos = subprocess.Popen(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'carga2.mjs'), BASE, N, '5', 'livre', s['c'], s['t']], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    time.sleep(12); shot(pg, 'mestre-04-turma')
    pg.click('[data-aba="feed"]'); time.sleep(1); shot(pg, 'mestre-05-aovivo')
    pg.click('[data-aba="economia"]'); time.sleep(.5); pg.click('[data-ev="m-inflacao"]'); time.sleep(2); shot(pg, 'mestre-06-economia')
    pg.click('[data-aba="cartas"]'); time.sleep(.5); pg.click('[data-esp="vagas"]'); time.sleep(.5)
    pg.fill('#pq', 'Você guardaria 10% do salário todo mês?'); pg.fill('#po1', 'Sim'); pg.fill('#po2', 'Não'); pg.click('#penv'); time.sleep(1); shot(pg, 'mestre-07-cartas')
    pg.click('[data-aba="falar"]'); time.sleep(.5); pg.fill('#mx', 'Oi {nome}, passa na coordenação depois.'); pg.click('#menv'); time.sleep(.5)
    pg.fill('#rtx', 'Feira de empregos na praça amanhã!'); pg.click('#renv'); time.sleep(.5); pg.click('#lenv'); time.sleep(.5); pg.click('#dmais'); time.sleep(1); shot(pg, 'mestre-08-mensagens')
    pg.click('[data-aba="ajustes"]'); time.sleep(.5); shot(pg, 'mestre-09-ajustes')
    out = robos.communicate(timeout=300)[0]; print(out[-900:])
    pg.click('[data-aba="turma"]'); time.sleep(3); shot(pg, 'mestre-10-turma-depois')
    pg.click('tr.j >> nth=0'); time.sleep(1); shot(pg, 'mestre-11-ficha')
    pg.click('.gaveta [data-din="500"]'); time.sleep(1); pg.click('#gx')
    pg.click('[data-m="aula"]'); time.sleep(3); shot(pg, 'mestre-12-aula')
    pg.once('dialog', lambda d: d.accept()); pg.click('[data-m="fechar"]'); time.sleep(3)
    pg.wait_for_selector('#csv'); shot(pg, 'mestre-13-estatisticas')
    pg.evaluate("document.querySelector('#aba').scrollTop = 1200"); time.sleep(.5); shot(pg, 'mestre-14-estatisticas2')
    with pg.expect_download() as dl: pg.click('#csv')
    d = dl.value; caminho = f'{OUT}/turma-exemplo.csv'; d.save_as(caminho); linhas = open(caminho, encoding='utf-8-sig').read().count('\n'); print('CSV linhas', linhas)
    with ctx.expect_page() as np: pg.click('#rel')
    rel = np.value; rel.on('pageerror', lambda e: erros.append('rel: ' + str(e))); rel.on('console', lambda m: m.type == 'error' and erros.append('rel: ' + m.text))
    rel.wait_for_selector('.slide.on'); time.sleep(1); n = rel.evaluate("document.querySelectorAll('.slide').length"); print('slides', n)
    for i in range(n):
        rel.screenshot(path=f'{OUT}/relatorio-{i+1:02d}.png'); rel.keyboard.press('ArrowRight'); time.sleep(.25)
    # reabrir
    pg.click('[data-m="reabrir"]'); time.sleep(2); print('modo depois de reabrir:', pg.evaluate("__M.estado.modoSala"))
    b.close()
print('ERROS', erros)
