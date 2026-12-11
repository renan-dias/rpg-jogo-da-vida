from playwright.sync_api import sync_playwright
import os
CH='/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
os.makedirs('saida/v2', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH)
    pg = b.new_page(viewport={'width':1123,'height':794}, device_scale_factor=2.2)
    pg.goto('file://' + os.path.abspath('v2/mapa-impressao.html')); pg.wait_for_timeout(1500)
    pg.pdf(path='saida/v2/mapa-vice-varginha-v2-9-folhas-A4.pdf', landscape=True, format='A4', print_background=True, prefer_css_page_size=True)
    secs = pg.query_selector_all('.pg')
    for i, s in enumerate(secs): s.screenshot(path=f'saida/v2/folha-{i+1}.png')
    b.close()
