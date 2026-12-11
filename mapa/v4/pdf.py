from playwright.sync_api import sync_playwright
import os, shutil
CH='/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
os.makedirs('saida/v4', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    pg = b.new_page(viewport={'width':1123,'height':794}, device_scale_factor=2)
    pg.goto('file://' + os.path.abspath('v4/mapa-impressao.html')); pg.wait_for_timeout(1500)
    pdf='saida/v4/vice-maps-jogo-da-vida-v4-12-folhas-A4.pdf'
    pg.pdf(path=pdf, print_background=True, prefer_css_page_size=True)
    secs = pg.query_selector_all('.pg')
    for i, s in enumerate(secs): s.screenshot(path=f'saida/v4/{"legenda" if i==0 else "folha-"+str(i)}.png')
    b.close()
dst='../site/img/impressao/v4'; os.makedirs(dst, exist_ok=True)
for f in os.listdir('saida/v4'): shutil.copy(os.path.join('saida/v4',f), dst)
print('ok')
