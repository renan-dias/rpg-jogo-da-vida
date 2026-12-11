# E2E da v4 (mestre + 4 celulares + 8 robôs): D20 com empate, turnos, binário → D6, compras, Maps com carros e passageiros, relatório.
# Uso: python3 e2e4.py [BASE]   capturas em capturas/v4/
import json, sys, time, urllib.request, os
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4321'; EXE='/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
AQ=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(AQ,'..','capturas','v4'); os.makedirs(OUT,exist_ok=True)
def api(d):
    try: r=urllib.request.urlopen(urllib.request.Request(BASE+'/api/acao',data=json.dumps(d).encode(),headers={'Content-Type':'application/json'})); return json.loads(r.read())
    except urllib.error.HTTPError as e: return {'erro':e.code,'msg':e.read().decode()[:200]}
erros={}
def vigiar(pg,n):
    erros[n]=[]; pg.on('console',lambda m: m.type=='error' and erros[n].append(m.text)); pg.on('pageerror',lambda e: erros[n].append('PE '+str(e)))
def shot(pg,n): pg.screenshot(path=f'{OUT}/{n}.png')
def entrar(pg,C,nome,foto):
    pg.goto(BASE+'/v4/c?c='+C); time.sleep(.5); pg.click('#entrar'); pg.wait_for_selector('.abertura2'); pg.click('#pular')
    pg.wait_for_selector('.gov',timeout=15000); pg.click('[data-g="1"]'); pg.fill('#nome',nome); pg.click('[data-g="2"]')
    pg.wait_for_selector('#ok2:not([disabled])',timeout=10000); pg.click('#ok2'); pg.set_input_files('#arq2',os.path.join(AQ,foto)); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]'); pg.wait_for_selector('.cnh',timeout=15000)
def limpar(pg,n=12):
    for k in range(n):
        if pg.query_selector('.cap-tela3:not(.sai)'): pg.click('.cap-tela3'); time.sleep(.7); continue
        if pg.query_selector('.tut-card'): pg.click('.tut-card button'); time.sleep(.3); continue
        if pg.query_selector('.bloqueio'): pg.click('.bloqueio'); time.sleep(.8); continue
        if pg.query_selector('.acelerou4'): pg.click('#bora4'); time.sleep(.6); continue
        if pg.query_selector('#sheet.on'):
            for sel in ['#ok3','#okc','#seguir2','#okt','#fech3','#okr']:
                if pg.query_selector(f'#sheet.on {sel}'): pg.click(f'#sheet.on {sel}'); time.sleep(.6); break
            else:
                if pg.query_selector('#sheet.on .opcao'): pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_selector('#seguir2',timeout=15000); pg.click('#seguir2'); time.sleep(.6)
                else: pg.go_back(); time.sleep(.4)
            continue
        time.sleep(.5)
        if not pg.query_selector('#sheet.on, .tut-card, .bloqueio, .cap-tela3, .acelerou4'): return

# ---------------- e2e v4: mestre + 4 celulares de verdade (UI) + 8 robôs ----------------
def tick(): return api({'c':C,'t':T,'tipo':'tick'}).get('turno',{})
def app(pg,a):
    limpar(pg)
    for _ in range(3):
        if pg.query_selector(f'.chips4 [data-app="{a}"]'): break
        pg.click('.navbar'); time.sleep(1.2)
    pg.click(f'.chips4 [data-app="{a}"]', timeout=8000); time.sleep(1.4)
def home(pg):
    for _ in range(3):
        if pg.is_visible('.mapa-eu'): return
        pg.click('.navbar'); time.sleep(1.2)
R={}
def bot_resolver(b):
    for k in range(6):
        if 'erro' in api({'c':C,'t':b['token'],'tipo':'decidir','op':0}): break
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=EXE,args=['--autoplay-policy=no-user-gesture-required'])
    cm=br.new_context(viewport={'width':1440,'height':900}); pm=cm.new_page(); vigiar(pm,'mestre'); pm.on('dialog',lambda d:d.accept())
    pm.goto(BASE+'/v4/mestre'); pm.fill('#turma','2º Téc. Administração · teste v4'); pm.click('#criar'); pm.wait_for_selector('#mapa .mapa-cv',timeout=30000); time.sleep(2)
    C=pm.evaluate('__M.c'); T=pm.evaluate('__M.t'); print('sala',C); M=lambda d: api({'c':C,'t':T,**d})
    devs=[('Pixel 7','Luana Prado','rosto0.jpg'),('iPhone 13','Davi Moreira','rosto1.jpg'),('Galaxy S9+','Bianca Reis','rosto2.jpg'),('iPhone SE','Pedro Lima','rosto3.jpg')]
    cels=[]
    for i,(d,n,f) in enumerate(devs):
        cx=br.new_context(**p.devices[d]); pg=cx.new_page(); vigiar(pg,f'cel{i+1}'); pg.on('dialog',lambda x:x.accept()); entrar(pg,C,n,f); cels.append(pg)
    bots=[]
    for nome in ['Ana Beatriz','Caio Henrique','Júlia Souza','Rafael Costa','Mariana Alves','Thiago Rocha','Lara Mendes','Vitor Hugo']:
        e=api({'tipo':'entrar','c':C}); api({'c':C,'t':e['token'],'tipo':'perfil','nome':nome}); bots.append(e)
    time.sleep(3); shot(pm,'01-mestre-lobby')
    # ---- D20 ----
    pm.click('[data-m="aula"]'); time.sleep(3)
    for pg in cels: pg.wait_for_selector('.bloqueio, .hud4, #d20-4',timeout=30000); limpar(pg)
    shot(cels[0],'02-cel-d20-girar'); pm.click('#proj3'); time.sleep(1)
    cels[0].click('#girar20'); time.sleep(2.0); shot(pm,'03-telao-d20-girando'); time.sleep(1.4); shot(pm,'04-telao-d20-valor'); shot(cels[0],'05-cel-d20-girou')
    for b in bots: bot_resolver(b); api({'c':C,'t':b['token'],'tipo':'d20'})
    for pg in cels[1:]: pg.click('#girar20'); time.sleep(.8)
    time.sleep(5); shot(pm,'06-telao-fila-d20')
    empates=[]; tie_shot=False
    for volta in range(8):
        tk=tick()
        if tk.get('fase')=='jogo': break
        if tk.get('empate'): empates.append(list(tk['empate']))
        for pg in cels:
            if pg.query_selector('#d20-4[data-estado="empate"]') and not tie_shot: shot(pg,'07-cel-d20-empate'); tie_shot=True
            if pg.query_selector('#girar20'): pg.click('#girar20'); time.sleep(3)
        for b in bots:
            if b['pid'] in (tk.get('empate') or []): api({'c':C,'t':b['token'],'tipo':'d20'})
        time.sleep(2.5)
    tk=tick(); R['d20']={'fase':tk.get('fase'),'empates':empates,'valores':{k:v for k,v in tk.get('d20',{}).items()},'ordem':tk.get('ordem')}
    print('D20', json.dumps(R['d20'])[:600])
    time.sleep(3); shot(cels[0],'08-cel-ordem'); time.sleep(6)
    for pg in cels: limpar(pg)
    shot(pm,'09-telao-vez')
    # ---- turnos ----
    quem={pg.evaluate('__S.pid'):pg for pg in cels}; seq=[]; n_ui=0
    for volta in range(14):
        tk=tick(); atual=tk['ordem'][tk['vez']]; seq.append(atual)
        if atual in quem:
            pg=quem[atual]; limpar(pg); time.sleep(1)
            if n_ui==0:
                shot(pg,'10-cel-sua-vez'); outro=[q for q in cels if q is not pg][0]; shot(outro,'11-cel-vez-de-outro')
            pg.click('#dado',force=True); time.sleep(1.0)
            if n_ui==0: shot(pg,'12-cel-moeda-girando')
            time.sleep(1.5)
            if n_ui<2: shot(pm,f'13-telao-andando-{n_ui}')
            try: pg.wait_for_selector('#ok3',timeout=45000)
            except Exception: print('sem resumo',volta)
            if n_ui==0: shot(pg,'14-cel-resumo-binario')
            limpar(pg,16); n_ui+=1
        else:
            b=next(x for x in bots if x['pid']==atual); bot_resolver(b); api({'c':C,'t':b['token'],'tipo':'dado'}); bot_resolver(b); time.sleep(2.5)
        t2=tick()
        if t2['ordem'][t2['vez']]==atual: M({'tipo':'pularVez'}); print('pulei',volta)
    ordem=tk['ordem']; esperado=[ordem[(ordem.index(seq[0])+i)%len(ordem)] for i in range(len(seq))]
    R['turnos']={'jogadas':len(seq),'na_ordem':seq==esperado}
    print('turnos',R['turnos'])
    pm.click('#proj3'); time.sleep(1)
    # ---- D6 ----
    pm.click('[data-aba="turnos"]'); time.sleep(1.2); shot(pm,'15-mestre-aba-turnos')
    pm.click('#tevo'); time.sleep(4)
    try: cels[0].wait_for_selector('.acelerou4',timeout=12000); time.sleep(2.4); shot(cels[0],'16-cel-a-vida-acelerou'); R['acelerou']=True
    except Exception: R['acelerou']=False
    for pg in cels: limpar(pg)
    R['dados']=[pg.evaluate('__S.eu.dadoTipo') for pg in cels]
    shot(cels[0],'17-cel-botao-d6')
    # ---- compras pela UI (Luana) ----
    p1=cels[0]; pid1=p1.evaluate('__S.pid')
    M({'tipo':'dinheiro','alvo':pid1,'valor':420000,'motivo':'Herança da tia'}); M({'tipo':'contratar','pid':pid1,'car':'ti','nivel':3}); M({'tipo':'darBem','pid':pid1,'bem':'cnh'}); time.sleep(4); limpar(p1)
    app(p1,'garagem'); p1.click('[data-aba="loja"]'); time.sleep(.8); shot(p1,'18-garagem-concessionaria')
    p1.click('[data-carro="minivan"]'); time.sleep(.8); p1.click('#sheet [data-modo="fin"]'); time.sleep(.5); shot(p1,'19-garagem-financiado')
    p1.click('#sheet [data-modo="consorcio"]'); time.sleep(.5); shot(p1,'20-garagem-consorcio')
    p1.click('#sheet [data-modo="fin"]'); time.sleep(.3); p1.click('#comprar4'); time.sleep(2.5); shot(p1,'21-garagem-comprou'); p1.click('#okr'); time.sleep(.6)
    app(p1,'vicestore'); p1.click('[data-aba="loja"]'); time.sleep(.7); shot(p1,'22-vicestore-loja')
    p1.click('[data-cel="ifone15"]'); time.sleep(.6); p1.click('.op4[data-m="crediario"]'); time.sleep(.3); shot(p1,'23-vicestore-crediario'); p1.click('#comprar4'); time.sleep(2.5); p1.click('#okr'); time.sleep(3); shot(p1,'24-celular-novo-boot'); time.sleep(6); limpar(p1)
    app(p1,'imoveis'); p1.click('[data-aba="comprar"]'); time.sleep(.7); p1.click('[data-comprar="casa-jardim"]'); time.sleep(.6); p1.click('#sheet [data-modo="sac"]'); time.sleep(.4)
    p1.evaluate("(()=>{const r=document.querySelector('#sheet input[type=range]');r.value=60;r.dispatchEvent(new Event('input',{bubbles:true}))})()"); time.sleep(.5); shot(p1,'25-imoveis-sac-price')
    p1.click('#comprar4'); time.sleep(2.5); shot(p1,'26-imoveis-comprou'); p1.click('#okr'); time.sleep(.6)
    eu=p1.evaluate('__S.eu'); R['compras']={'carro':(eu.get('carro') or {}).get('nome'),'aparelho':eu.get('aparelho'),'morada':(eu.get('morada') or {}).get('tipo')}
    # ---- família no carro ----
    M({'tipo':'coletivo','pid':pid1,'col':'casamento'}); time.sleep(3); limpar(p1,20); M({'tipo':'coletivo','pid':pid1,'col':'filho'}); time.sleep(3); limpar(p1,20); M({'tipo':'coletivo','pid':pid1,'col':'filho'}); time.sleep(4); limpar(p1,20)
    M({'tipo':'darBem','pid':bots[0]['pid'],'bem':'carro','m':'suv'}); M({'tipo':'darBem','pid':cels[1].evaluate('__S.pid'),'bem':'carro','m':'moto'}); M({'tipo':'coletivo','pid':bots[0]['pid'],'col':'filho'}); time.sleep(4)
    for pg in cels: limpar(pg,20)
    home(p1); p1.click('.mapa-eu'); time.sleep(1.5)
    for k in range(2): p1.click('[data-z="+"]'); time.sleep(.3)
    time.sleep(.8); shot(p1,'27-maps-carro-com-familia')
    xy=p1.evaluate("(()=>{const g=document.querySelector('.carro-pos[data-pid=\"'+__S.pid+'\"]');const r=g.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    p1.mouse.click(*xy); time.sleep(1.3); shot(p1,'28-maps-toque-no-carro'); R['cartao_carro']=p1.evaluate("!!document.querySelector('#sheet.on')")
    limpar(p1)
    p1.click('#busca4'); time.sleep(.8); shot(p1,'29-maps-busca'); limpar(p1)
    if p1.query_selector('#rota4'): p1.click('#rota4'); time.sleep(1.2); shot(p1,'30-maps-rota'); limpar(p1)
    # ---- mestre: bens, telão, ficha, estatística, relatório ----
    pm.click('[data-aba="bens"]'); time.sleep(1.5); shot(pm,'31-mestre-aba-bens')
    pm.click('#proj3'); time.sleep(1.2); pos=pm.evaluate('__M.jog[%r].pos'%pid1); pm.evaluate(f'__M.mapa.centrar({pos}, .5, false)'); time.sleep(1.2); shot(pm,'32-telao-carros-passageiros'); pm.click('#proj3'); time.sleep(.8)
    pm.click('[data-aba="turma"]'); time.sleep(1); pm.click(f'tr.j[data-pid="{pid1}"]'); time.sleep(1.2); shot(pm,'33-mestre-ficha-bens'); pm.click('#gx'); time.sleep(.4)
    pr=cm.new_page(); vigiar(pr,'relatorio'); pr.goto(BASE+'/v4/relatorio?c='+C); time.sleep(4)
    for k in range(30):
        h=pr.evaluate("(document.querySelector('.slide.on h1')||{}).textContent||''")
        if 'Carro, celular' in h: shot(pr,'34-slide-bens'); pr.keyboard.press('ArrowRight'); time.sleep(.4); shot(pr,'35-slide-juros'); break
        pr.keyboard.press('ArrowRight'); time.sleep(.25)
    R['slides']=pr.evaluate("document.querySelectorAll('.slide').length")
    R['erros_js']=erros
    print(json.dumps(R,ensure_ascii=False,indent=1))
    open(os.path.join(OUT,'e2e4-resultado.json'),'w').write(json.dumps({'base':BASE,'sala':C,**R},ensure_ascii=False,indent=1))
    br.close()
