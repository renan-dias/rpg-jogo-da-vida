# E2E da v5 por modo (mestre + 2 celulares de verdade + robôs): criação com modo/série, criador de empresa (log),
# D20, turnos com prévia de rota, apps do modo (Vice Jobs, Cyberdeck, Vice Log), aba do modo, telão e relatório.
# Uso: python3 e2e5.py MODO [BASE]   (MODO = vida | primeiro | dev | log)   capturas em capturas/v5/
import json, sys, time, urllib.request, os, random
from playwright.sync_api import sync_playwright
MODO=sys.argv[1] if len(sys.argv)>1 else 'log'
BASE=sys.argv[2] if len(sys.argv)>2 else 'http://localhost:4321'; EXE='/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
AQ=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(AQ,'..','capturas','v5'); os.makedirs(OUT,exist_ok=True)
def api(d, tent=4):
    try: r=urllib.request.urlopen(urllib.request.Request(BASE+'/api/acao',data=json.dumps(d).encode(),headers={'Content-Type':'application/json'}),timeout=30); return json.loads(r.read())
    except urllib.error.HTTPError as e: return {'erro':e.code,'msg':e.read().decode()[:200]}
    except (urllib.error.URLError, TimeoutError, ConnectionError) as e:  # rede do box oscila: tenta de novo
        if tent <= 1: raise
        time.sleep(2); return api(d, tent-1)
erros={}; R={'modo':MODO}; presos=[]
def vigiar(pg,n):
    erros[n]=[]; pg.on('console',lambda m: m.type=='error' and 'favicon' not in m.text and erros[n].append(m.text[:300])); pg.on('pageerror',lambda e: erros[n].append('PE '+str(e)[:300]))
def shot(pg,n): pg.screenshot(path=f'{OUT}/{MODO}-{n}.png')
def rabiscar(pg,sel,n=6):
    bx=pg.locator(sel).first.bounding_box(); random.seed(n)
    for k in range(n):
        x0=bx['x']+bx['width']*(.2+.6*random.random()); y0=bx['y']+bx['height']*(.2+.6*random.random()); pg.mouse.move(x0,y0); pg.mouse.down()
        for t in range(8): pg.mouse.move(x0+(t-4)*bx['width']*.05, y0+((t%3)-1)*bx['height']*.08, steps=2)
        pg.mouse.up()
def entrar(pg,C,nome,foto):
    pg.goto(BASE+'/c?c='+C); time.sleep(.5); pg.click('#entrar'); pg.wait_for_selector('.abertura2'); pg.click('#pular')
    pg.wait_for_selector('.gov',timeout=15000); pg.click('[data-g="1"]'); pg.fill('#nome',nome); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])',timeout=10000); pg.click('#ok2'); pg.set_input_files('#arq2',os.path.join(AQ,foto)); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]'); time.sleep(2)
def criador(pg,nome,slogan,i):
    pg.wait_for_selector('.criador5.on',timeout=20000); time.sleep(.6)
    if i==0: shot(pg,'02-criador-logo-vazio')
    rabiscar(pg,'.criador5 .pr-cv',7)
    for c in pg.query_selector_all('.criador5 .pr-paleta button')[2:4]: c.click(); rabiscar(pg,'.criador5 .pr-cv',3)
    if i==0: shot(pg,'03-criador-logo-desenhado')
    pg.click('.criador5 [data-prox]'); time.sleep(.5); pg.fill('#cn',nome); pg.fill('#cs',slogan)
    cs=pg.query_selector_all('.criador5 [data-cor]');
    if len(cs)>i+2: cs[i+2].click(); time.sleep(.3)
    if i==0: shot(pg,'04-criador-nome-caminhao')
    pg.click('.criador5 [data-prox]'); time.sleep(.4)
    if i==0: shot(pg,'05-criador-especialidade')
    pg.click('.criador5 [data-prox]'); time.sleep(.4)
    if i==1: pg.click('.criador5 [data-veic="van"]'); time.sleep(.3)
    if i==0: shot(pg,'06-criador-sede')
    pg.click('.criador5 [data-prox]'); pg.wait_for_selector('.criador5',state='detached',timeout=20000); time.sleep(1.5)
def limpar(pg,n=14):
    for k in range(n):
        if pg.query_selector('.oficina5.on:not(.criador5) .of-x'): pg.click('.oficina5.on .of-x'); time.sleep(.5); continue
        if pg.query_selector('.cap-tela3:not(.sai)'): pg.click('.cap-tela3'); time.sleep(.7); continue
        if pg.query_selector('.tut-card'): pg.click('.tut-card button'); time.sleep(.3); continue
        if pg.query_selector('.bloqueio'): pg.click('.bloqueio'); time.sleep(.8); continue
        if pg.query_selector('.acelerou4'): pg.click('#bora4'); time.sleep(.6); continue
        if pg.query_selector('#sheet.on'):
            for sel in ['#ok3','#okc','#seguir2','#okt','#fech3','#okr','#ok5']:
                if pg.query_selector(f'#sheet.on {sel}'): pg.click(f'#sheet.on {sel}'); time.sleep(.6); break
            else:
                if pg.query_selector('#sheet.on .opcao:not([disabled])'):
                    pg.click('#sheet.on .opcao:not([disabled]) >> nth=0')
                    try: pg.wait_for_selector('#seguir2',timeout=15000); pg.click('#seguir2')
                    except Exception:
                        presos.append(pg.evaluate("(document.querySelector('#sheet.on')||{}).innerText||''")[:300]); pg.screenshot(path=f'{OUT}/{MODO}-preso-{len(presos)}.png')
                    time.sleep(.6)
                elif pg.query_selector('#sheet.on .opcao[disabled]'): time.sleep(1.5); pg.go_back(); time.sleep(.4)
                else: pg.go_back(); time.sleep(.4)
            continue
        time.sleep(.5)
        if not pg.query_selector('#sheet.on, .tut-card, .bloqueio, .cap-tela3, .acelerou4, .oficina5.on:not(.criador5)'): return
def app(pg,a,sub=None):
    limpar(pg)
    for _ in range(3):
        if pg.query_selector(f'.chips4 [data-app="{a}"]'): break
        pg.click('.navbar'); time.sleep(1.2)
    sel=f'.chips4 [data-app="{a}"]'+(f'[data-sub="{sub}"]' if sub else ':not([data-sub])')
    if not pg.query_selector(sel): sel=f'.chips4 [data-app="{a}"]'
    pg.click(sel, timeout=8000); time.sleep(1.4)
def home(pg):
    for _ in range(3):
        if pg.is_visible('.mapa-eu'): return
        pg.click('.navbar'); time.sleep(1.2)
def bot_resolver(b):
    for k in range(6):
        if 'erro' in api({'c':C,'t':b['token'],'tipo':'decidir','op':0}): break
SERIE={'primeiro':1,'vida':2,'dev':3,'log':2}[MODO]
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required','--disable-gpu'])
    cm=br.new_context(viewport={'width':1440,'height':900}); pm=cm.new_page(); vigiar(pm,'mestre'); pm.on('dialog',lambda d:d.accept())
    pm.goto(BASE+'/mestre'); time.sleep(1); pm.fill('#turma',{'primeiro':'1º ano B','vida':'2º Administração','dev':'3º Informática','log':'2º Logística'}[MODO]+' · teste v5')
    pm.click(f'[name=modo5][value={MODO}]'); pm.select_option('#serie5',str(SERIE)); shot(pm,'00-mestre-criar-sala')
    pm.click('#criar'); pm.wait_for_selector('#mapa svg',timeout=30000); time.sleep(2)
    C=pm.evaluate('__M.c'); T=pm.evaluate('__M.t'); print('sala',C,MODO); M=lambda d: api({'c':C,'t':T,**d})
    R['estado_modo']=pm.evaluate('__M.estado.modo'); R['serie']=pm.evaluate('__M.estado.serie')
    devs=[('Pixel 7','Luana Prado','rosto0.jpg'),('iPhone 13','Davi Moreira','rosto1.jpg')]
    cels=[]
    for i,(d,n,f) in enumerate(devs):
        cx=br.new_context(**p.devices[d]); pg=cx.new_page(); vigiar(pg,f'cel{i+1}'); pg.on('dialog',lambda x:x.accept()); entrar(pg,C,n,f); cels.append(pg)
    if MODO=='log':
        for i,pg in enumerate(cels): criador(pg,['Rapidão do Sul','Leva&Traz'][i],['Chegou, tá entregue.','Do CD pra sua porta'][i],i)
        R['empresas']=[pg.evaluate('__S.eu.log && __S.eu.log.nome') for pg in cels]; R['logo']=[bool(pg.evaluate('__S.eu.log && __S.eu.log.logo')) for pg in cels]
    shot(cels[0],'01-cel-lobby')
    bots=[]
    for k,nome in enumerate(['Ana Beatriz','Caio Henrique','Júlia Souza','Rafael Costa','Mariana Alves','Thiago Rocha']):
        e=api({'tipo':'entrar','c':C}); api({'c':C,'t':e['token'],'tipo':'perfil','nome':nome}); bots.append(e)
        if MODO=='log': api({'c':C,'t':e['token'],'tipo':'criarEmpresa','nome':['TransVale','Cargo Minas','Entrega Já','Rota 381','Frete Bom','Café Express'][k],'cor':['#d93025','#f9ab00','#1e8e3e','#8430ce','#e8710a','#12b5cb'][k],'sede':['varginha','sp','bh','rj','curitiba','varginha'][k%6],'veiculo':'van' if k%2 else 'moto'})
    time.sleep(3); shot(pm,'07-mestre-lobby')
    # ---- D20 ----
    pm.click('[data-m="aula"]'); time.sleep(3)
    for pg in cels: pg.wait_for_selector('.bloqueio, .hud4, #d20-4',timeout=30000); limpar(pg)
    for b in bots: bot_resolver(b); api({'c':C,'t':b['token'],'tipo':'d20'})
    for pg in cels:
        if pg.query_selector('#girar20'): pg.click('#girar20'); time.sleep(.8)
    for volta in range(8):
        tk=M({'tipo':'tick'}).get('turno',{})
        if tk.get('fase')=='jogo': break
        for pg in cels:
            if pg.query_selector('#girar20'): pg.click('#girar20'); time.sleep(3)
        for b in bots:
            if b['pid'] in (tk.get('empate') or []): api({'c':C,'t':b['token'],'tipo':'d20'})
        time.sleep(2.5)
    R['fase']=tk.get('fase'); time.sleep(8)
    for pg in cels: limpar(pg)
    shot(cels[0],'08-cel-home'); shot(cels[1],'08b-cel2-home')
    # ---- turnos ----
    quem={pg.evaluate('__S.pid'):pg for pg in cels}; n_ui=0; R['previa']=[]; jog=0
    for volta in range(16):
        tk=M({'tipo':'tick'}).get('turno',{}); atual=tk['ordem'][tk['vez']]
        if atual in quem:
            pg=quem[atual]; limpar(pg); time.sleep(1.2)
            R['previa'].append(pg.evaluate("document.querySelectorAll('.prev5').length"))
            if n_ui==0: shot(pg,'09-cel-sua-vez-previa')
            pg.click('#dado',force=True); time.sleep(2.2)
            if n_ui<2: shot(pm,f'10-telao-andando-{n_ui}'); shot(pg,f'11-cel-andando-{n_ui}')
            try: pg.wait_for_selector('#ok3, #sheet.on',timeout=45000)
            except Exception: print('sem resumo',volta)
            if n_ui==0: time.sleep(1); shot(pg,'12-cel-casa')
            limpar(pg,18); n_ui+=1; jog+=1
        else:
            b=next(x for x in bots if x['pid']==atual); bot_resolver(b); r=api({'c':C,'t':b['token'],'tipo':'dado'}); bot_resolver(b); time.sleep(2.2); jog+=1
            if 'erro' in r: print('bot dado',r)
        t2=M({'tipo':'tick'}).get('turno',{})
        if t2['ordem'][t2['vez']]==atual: M({'tipo':'pularVez'}); print('pulei',volta)
    R['jogadas']=jog
    p1=cels[0]; pid1=p1.evaluate('__S.pid'); limpar(p1)
    # ---- apps do modo ----
    if MODO=='primeiro':
        M({'tipo':'dar','pid':pid1,'creditos':5}); time.sleep(3); app(p1,'jobs'); time.sleep(1.5); shot(p1,'13-vice-jobs-vagas')
        R['vagas']=p1.evaluate("document.querySelectorAll('.vaga5').length")
        def fazer(area_modo, nome):
            jid=p1.evaluate("(()=>{const r=window.__jobs5||null;return null})()")
            p1.click(f'[data-filtro="{area_modo}"]'); time.sleep(.8); p1.click('.vaga5:not(.feita) >> nth=0'); time.sleep(.8); shot(p1,f'14-{nome}-briefing'); p1.click('#acj'); time.sleep(1.5)
        fazer('arte','arte'); rabiscar(p1,'.oficina5.on .pr-cv',9); shot(p1,'15-arte-desenhando'); p1.click('#ent5'); time.sleep(3); shot(p1,'16-arte-nota'); limpar(p1)
        app(p1,'jobs'); time.sleep(1.2)
        p1.click('[data-filtro="prog"]') if p1.query_selector('[data-filtro="prog"]') else None; time.sleep(.6)
        quiz=p1.query_selector_all('.vaga5:not(.feita)')
        if quiz:
            quiz[0].click(); time.sleep(.8); p1.click('#acj'); time.sleep(1.5); shot(p1,'17-prog-trampo')
            for q in p1.query_selector_all('.oficina5.on .qz5 '): pass
            opts=p1.query_selector_all('.oficina5.on [data-q]')
            for o in opts[::4]: o.click()
            if p1.query_selector('.oficina5.on .blk-host'):
                for b in p1.query_selector_all('.oficina5.on [data-add]')[:3]: b.click(); time.sleep(.2)
            shot(p1,'18-prog-resolvendo'); p1.click('#ent5'); time.sleep(3); shot(p1,'19-prog-nota'); limpar(p1)
        if p1.query_selector('[data-filtro]') is None: app(p1,'jobs')
        M({'tipo':'dar','pid':cels[1].evaluate('__S.pid'),'creditos':3}); time.sleep(2); p2=cels[1]; app(p2,'jobs'); time.sleep(1.2); p2.click('[data-filtro="midia"]'); time.sleep(.6); p2.click('.vaga5:not(.feita) >> nth=0'); time.sleep(.6); p2.click('#acj'); time.sleep(2)
        if p2.query_selector('.oficina5.on input[type=file]'): p2.set_input_files('.oficina5.on input[type=file]',os.path.join(AQ,'rosto2.jpg')); time.sleep(1.5)
        for c in p2.query_selector_all('.oficina5.on [data-chk]'): c.check()
        if p2.query_selector('#leg5'): p2.fill('#leg5','Retrato para a campanha do Café')
        shot(p2,'20-midia-camera'); p2.click('#ent5'); time.sleep(3); shot(p2,'21-midia-nota'); limpar(p2)
        time.sleep(2); app(p1,'galeria5'); time.sleep(1.5); shot(p1,'22-galeria')
        R['galeria']=pm.evaluate('(__M.estado.galeria||[]).length')
    elif MODO=='dev':
        app(p1,'deck'); time.sleep(1.5); shot(p1,'13-cyberdeck-terminal')
        if p1.query_selector('[data-treino="quiz"]:not([disabled])'):
            p1.click('[data-treino="quiz"]'); time.sleep(2); shot(p1,'14-deck-quiz')
            for o in p1.query_selector_all('.oficina5.on [data-q]')[::4]: o.click()
            if p1.query_selector('#ent5'): p1.click('#ent5'); time.sleep(2.5); shot(p1,'15-deck-quiz-nota')
            limpar(p1); app(p1,'deck')
        if p1.query_selector('[data-sub="carreira"], [data-aba="carreira"]'): p1.click('[data-aba="carreira"]'); time.sleep(1); shot(p1,'16-deck-carreira')
        if p1.query_selector('[data-aba="startup"]'): p1.click('[data-aba="startup"]'); time.sleep(1); shot(p1,'17-deck-startup')
        if p1.query_selector('[data-aba="rank"]'): p1.click('[data-aba="rank"]'); time.sleep(1); shot(p1,'18-deck-ranking')
        limpar(p1); home(p1); time.sleep(1); shot(p1,'19-mapa-mundo')
    elif MODO=='log':
        app(p1,'vicelog'); time.sleep(1.5); shot(p1,'13-vicelog-empresa')
        for a in ['frota','contratos','rank']:
            if p1.query_selector(f'[data-aba="{a}"]'): p1.click(f'[data-aba="{a}"]'); time.sleep(1); shot(p1,f'14-vicelog-{a}')
        limpar(p1); home(p1); time.sleep(1); shot(p1,'15-mapa-estrada')
    else:
        home(p1); time.sleep(1); shot(p1,'13-mapa-vida')
    # ---- mestre: aba do modo, telão, relatório ----
    pm.click('[data-aba="modo5"]'); time.sleep(1.5); shot(pm,'30-mestre-aba-modo')
    if MODO=='primeiro' and pm.query_selector('[data-est="5"]'): pm.click('[data-est="5"] >> nth=0'); time.sleep(2); R['estrelas']=pm.evaluate('(__M.estado.galeria[0]||{}).est')
    if MODO in ('dev','log'): r=M({'tipo':'eventoMundo'}); R['eventoMundo']='erro' not in r; r=M({'tipo':'cartaModo','alvo':'todos'}); R['cartaModo']=r.get('n')
    pm.click('#proj3'); time.sleep(2.5); shot(pm,'31-telao')
    pm.evaluate('__M.mapa && __M.mapa.verTudo()'); time.sleep(1.5); shot(pm,'32-telao-tudo'); pm.click('#proj3'); time.sleep(.8)
    pr=cm.new_page(); vigiar(pr,'relatorio'); pr.goto(BASE+'/v5/relatorio?c='+C); time.sleep(4)
    R['slides']=pr.evaluate("document.querySelectorAll('.slide').length")
    for k in range(40):
        h=pr.evaluate("(document.querySelector('.slide.on h1')||{}).textContent||''")
        if any(x in h for x in ['Dois jeitos','transportadoras','Galeria do Vice']): shot(pr,'33-relatorio-modo'); break
        pr.keyboard.press('ArrowRight'); time.sleep(.2)
    for pg in cels: limpar(pg)
    R['erros_js']=erros; R['sheets_presos']=presos
    print(json.dumps(R,ensure_ascii=False,indent=1))
    open(os.path.join(OUT,f'e2e5-{MODO}-resultado.json'),'w').write(json.dumps({'base':BASE,'sala':C,**R},ensure_ascii=False,indent=1))
    br.close()
