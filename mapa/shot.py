import sys
from playwright.sync_api import sync_playwright
CH='/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
svg = open('mapa-completo.svg').read().replace('width="8010" height="3600"','width="2003" height="900"')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH); pg = b.new_page(viewport={'width':2003,'height':900})
    pg.set_content(f'<html><body style="margin:0">{svg}</body></html>'); pg.wait_for_timeout(800)
    pg.screenshot(path='previa.png'); b.close()
