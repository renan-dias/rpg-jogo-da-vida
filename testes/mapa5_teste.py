# Teste visual e de desempenho dos mapas da v5 (página v5-mapa-teste.html): 30 peões, pan, zoom, legenda, minimapa, prévia e andar.
import sys, asyncio, json
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'testes/tmp5'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--disable-gpu'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        res = {}
        for modo in ['primeiro', 'dev', 'log', 'vida']:
            await pg.goto(f'{BASE}/v5-mapa-teste.html?modo={modo}&n=30'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'{OUT}/mapa-{modo}-perto.png')
            await pg.evaluate("M.verTudo()"); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'{OUT}/mapa-{modo}-longe.png')
            await pg.evaluate("M.irEu()"); await pg.wait_for_timeout(700)
            prev = await pg.evaluate("M.previa(0, {}, 'd6').map(o=>o.n)")
            await pg.screenshot(path=f'{OUT}/mapa-{modo}-previa.png')
            await pg.evaluate("M.limparPrevia()")
            # andar 6 casas com câmera seguindo e medir fps
            fps = await pg.evaluate("""async()=>{let fr=0,ok=true;const t0=performance.now();const l=()=>{fr++;if(ok)requestAnimationFrame(l)};requestAnimationFrame(l);
              const cam=B.caminhar(+pubs.p0.pos,6,{0:0}); await M.andar(cam,'p0',{seguir:true,passo:300}); ok=false; return Math.round(fr/((performance.now()-t0)/1000));}""")
            await pg.screenshot(path=f'{OUT}/mapa-{modo}-andou.png')
            await pg.click('[data-z="leg"]'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/mapa-{modo}-legenda.png')
            await pg.click('.mapa-leg .leg-cab button')
            # arrasto com inércia
            box = await pg.evaluate("[M.estado.x, M.estado.y]")
            await pg.mouse.move(200, 400); await pg.mouse.down(); 
            for i in range(8): await pg.mouse.move(200 - i * 25, 400 - i * 10); await pg.wait_for_timeout(12)
            await pg.mouse.up(); await pg.wait_for_timeout(600)
            box2 = await pg.evaluate("[M.estado.x, M.estado.y, document.querySelector('.mapa5').classList.contains('solto')]")
            res[modo] = {'previa': prev, 'fps_andando': fps, 'arrasto': [box, box2], 'peoes': await pg.evaluate("document.querySelectorAll('.peao-pos').length")}
        print(json.dumps(res, ensure_ascii=False)); print('erros', erros)
        await b.close()
asyncio.run(main())
