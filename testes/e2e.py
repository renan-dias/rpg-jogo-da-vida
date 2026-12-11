# Teste ponta a ponta: 1 mestre (desktop) + N celulares em paralelo
import json, sys, time, os, traceback
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4321'
N = int(sys.argv[2]) if len(sys.argv) > 2 else 5
CAP = '/workspace/rpg-jogo-da-vida/capturas'; os.makedirs(CAP, exist_ok=True)
EXE = '/home/box/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome'
R = []; ERROS = []
def ok(nome, cond, det=''):
    R.append((nome, bool(cond), str(det))); print(('✅' if cond else '❌'), nome, det, flush=True)
def passo(nome):
    def deco(f):
        def w(*a, **k):
            try: return f(*a, **k)
            except Exception as e: ok(nome, False, 'EXCEÇÃO: ' + str(e).split('\n')[0][:200]); traceback.print_exc()
        return w
    return deco
DEV = ['iPhone 15 Pro', 'Pixel 7', 'Galaxy S9+', 'iPhone SE', 'Pixel 5', 'iPhone 12', 'Galaxy S8']
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=EXE, args=['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream'])
    mctx = b.new_context(viewport={'width': 1680, 'height': 1000}); mestre = mctx.new_page()
    mestre.on('pageerror', lambda e: ERROS.append('mestre: ' + str(e)))
    ev = lambda pg, js: pg.evaluate(js)
    # ---------- mestre cria a sala ----------
    mestre.goto(BASE + '/mestre'); mestre.fill('#turma', '3º Técnico — Teste Playwright'); mestre.click('#criar')
    mestre.wait_for_function('window.__M && __M.estado'); C = ev(mestre, '__M.c'); PIN = ev(mestre, '__M.estado.pin'); ok('Criação de sala', len(C) == 5, f'código {C} PIN {PIN}')
    # ---------- celulares ----------
    fones = []
    for i in range(N):
        ctx = b.new_context(**p.devices[DEV[i % len(DEV)]]); pg = ctx.new_page(); pg.on('pageerror', lambda e, i=i: ERROS.append(f'fone{i}: {e}'))
        pg.goto(BASE + '/c?c=' + C); pg.click('#entrar'); fones.append(pg)
    for pg in fones: pg.wait_for_selector('.formatando', timeout=15000)
    ok('Entrar pelo código (todos)', True, f'{N} celulares'); fones[0].wait_for_timeout(5000); fones[0].screenshot(path=f'{CAP}/01-celular-formatando.png')
    tf = time.time()
    for pg in fones: pg.wait_for_selector('.gov', timeout=60000)
    ok('Animação de formatação ~30 s', True, f'terminou {time.time()-tf+5:.0f}s após início')
    NOMES = ['Ana Clara Souza', 'Bruno Henrique', 'Camila Ribeiro', 'Diego Martins', 'Eduarda Lima', 'Felipe Rocha', 'Gabi Torres']
    for i, pg in enumerate(fones):
        pg.click('[data-g="1"]'); pg.fill('#nome', NOMES[i]); pg.click('[data-g="2"]')
    for i, pg in enumerate(fones):
        pg.wait_for_selector('#ok2:not([disabled])', timeout=15000)
        if i == 0: pg.screenshot(path=f'{CAP}/02-govvc-dados-sorteados.png')
        pg.click('#ok2'); pg.set_input_files('#arq2', f'rosto{i % 5}.jpg'); pg.wait_for_selector('.oval img'); pg.click('[data-g="4"]')
    for pg in fones: pg.wait_for_selector('.cnh', timeout=20000)
    fones[0].wait_for_timeout(1200); fones[0].screenshot(path=f'{CAP}/03-carteirinha-identidade.png')
    ok('Criação de personagem com foto + carteirinha', all(pg.query_selector('.cnh img.foto') for pg in fones), 'foto na carteirinha de todos')
    mestre.wait_for_function(f'Object.values(__M.jog).filter(j=>j.status==="ok").length=={N}', timeout=15000); mestre.wait_for_timeout(1500)
    mestre.screenshot(path=f'{CAP}/04-mestre-lobby.png')
    # ---------- iniciar ----------
    mestre.click('#iniciar')
    for pg in fones: pg.wait_for_selector('.bloqueio', timeout=25000)
    fones[1].screenshot(path=f'{CAP}/05-celular-bloqueio.png')
    for pg in fones: pg.click('.bloqueio'); pg.wait_for_selector('.home')
    PIDS = [ev(pg, '__S.pid') for pg in fones]; APS = [ev(pg, '__S.eu.aparelho') for pg in fones]; SOS = [ev(pg, "document.querySelector('.aparelho').className") for pg in fones]
    ok('Início: celulares ligam (boot) com aparelhos diferentes', len(set(APS)) >= min(N, 3), f'{APS} {SOS}')
    @passo('Fase de apresentação')
    def apresentacao():
        mestre.click('[data-aba="apresentacao"]'); mestre.click(f'[data-ap="{PIDS[0]}"]')
        fones[0].wait_for_selector('.ov-dinamica #cron', timeout=10000); rep0 = ev(fones[0], '__S.eu.attr.rep')
        fones[0].wait_for_timeout(1500); fones[0].screenshot(path=f'{CAP}/06-celular-apresentacao-roteiro.png')
        mestre.wait_for_selector('#crono-ap'); mestre.click('[data-q="otima"]'); mestre.click('[data-d="est"][data-v="3"]')
        fones[0].wait_for_function(f'__S.eu.attr.rep > {rep0}', timeout=10000); fones[0].wait_for_selector('.toast-efeito', timeout=8000)
        ok('Apresentação: roteiro + cronômetro no celular, mestre ajusta atributos e aluno é notificado', True, f'rep {rep0} → {ev(fones[0], "__S.eu.attr.rep")}')
        mestre.click('[data-q="fim"]'); fones[0].wait_for_function("!document.querySelector('.ov-dinamica')", timeout=10000)
    apresentacao()
    @passo('Convite')
    def convite():
        mestre.click('[data-aba="eventos"]'); mestre.click('#convite'); time.sleep(4)
        canais = []
        for pg in fones:
            pg.wait_for_function("__S.emails.some(e=>e.convite) || Object.keys(__S.chats).some(k=>k.includes('RH'))", timeout=15000)
            canais.append(ev(pg, "(__S.emails.find(e=>e.convite)||{}).pasta || 'zap'"))
        ok('Convite em massa por e-mail / spam / zapzap', True, str(canais))
        # cada um responde pelo canal certo
        for i, pg in enumerate(fones):
            c = canais[i]; pg.click('[data-app="zap"]' if c == 'zap' else '[data-app="email"]')
            if c == 'zap': pg.click("[data-chat*='RH']"); pg.wait_for_selector('.bolha .ops button', timeout=8000); 
            else:
                if c == 'spam': pg.click('[data-pasta="spam"]')
                pg.click('.mail-item >> nth=0')
            if i == 0: pg.screenshot(path=f'{CAP}/07-convite-{c}.png')
            btn = pg.query_selector('.bolha .ops button') if c == 'zap' else pg.query_selector('.opcao[data-ev]')
            if btn: btn.click(); pg.wait_for_timeout(800)
            pg.click('[data-voltar]'); 
            if pg.query_selector('[data-voltar]'): pg.click('[data-voltar]')
        mestre.click('[data-aba="log"]'); mestre.wait_for_timeout(2500)
        n = ev(mestre, "__M.respostas.filter(r=>r.tipo==='resposta').length"); ok('Mestre vê as respostas dos alunos', n >= 1, f'{n} respostas')
    convite()
    def home(pg):
        for _ in range(3):
            if pg.query_selector('#sheet.on .opcao'): pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_timeout(700)
            if pg.query_selector('[data-voltar]'): pg.click('[data-voltar]'); pg.wait_for_timeout(200)
    @passo('Carta para jogador específico')
    def carta():
        A = lambda d: mestre.evaluate("d => fetch('/api/acao',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({c:__M.c,t:__M.t,...d})}).then(r=>r.json())", d)
        globals()['A'] = A
        A({'tipo': 'carta', 'pid': PIDS[1], 'id': 'C35'})
        fones[1].wait_for_selector('#sheet.on .opcao', timeout=12000); fones[1].screenshot(path=f'{CAP}/08-carta-golpe-celular.png')
        outros = [pg.query_selector('#sheet.on') is not None for pg in fones[2:]]
        fones[1].click('#sheet.on .opcao >> nth=0'); fones[1].wait_for_timeout(1500)
        ok('Carta (golpe C35) só para um jogador + resposta', not any(outros), f'golpes caídos: {ev(fones[1], "__S.eu.golpes")}')
    carta()
    @passo('Pix entre jogadores')
    def pix():
        home(fones[0]); s1 = ev(fones[1], '__S.eu.dinheiro'); s0 = ev(fones[0], '__S.eu.dinheiro')
        fones[0].click('[data-app="banco"]'); fones[0].click('[data-sub="pix"]'); fones[0].select_option('#pix-para', PIDS[1]); fones[0].fill('#pix-valor', '50'); fones[0].fill('#pix-desc', 'valeu pelo lanche')
        fones[0].click('#pix-env'); fones[0].click('#sheet.on #sim'); fones[1].wait_for_function(f'__S.eu.dinheiro === {s1}+50', timeout=12000)
        fones[0].wait_for_function(f'__S.eu.dinheiro === {s0}-50', timeout=12000); fones[0].wait_for_timeout(1000); fones[0].screenshot(path=f'{CAP}/09-banco-pix.png'); fones[1].wait_for_timeout(1500); fones[1].screenshot(path=f'{CAP}/10-pix-recebido.png')
        ok('Pix entre jogadores', True, f'{s0}→{s0-50} e {s1}→{s1+50}'); home(fones[0])
    pix()
    @passo('Emprego, salário e imposto')
    def salario():
        A({'tipo': 'emprego', 'pid': PIDS[2], 'vaga': 'V2'}); fones[2].wait_for_function('__S.eu.emprego', timeout=10000); s = ev(fones[2], '__S.eu.dinheiro')
        A({'tipo': 'salarioTodos'}); fones[2].wait_for_function(f'__S.eu.dinheiro > {s}', timeout=10000); s2 = ev(fones[2], '__S.eu.dinheiro')
        A({'tipo': 'impostoTodos'}); fones[2].wait_for_function(f'__S.eu.dinheiro < {s2}', timeout=10000); s3 = ev(fones[2], '__S.eu.dinheiro')
        home(fones[2]); fones[2].click('[data-app="ctps"]'); fones[2].wait_for_timeout(500); fones[2].screenshot(path=f'{CAP}/11-ctps-digital.png'); home(fones[2])
        ok('CTPS + salário (líquido INSS) + imposto (Leão)', s2 > s and s3 < s2, f'{s} → salário {s2} → imposto {s3}')
    salario()
    @passo('Prisão e fiança')
    def prisao():
        A({'tipo': 'pix', 'para': PIDS[3], 'valor': 600, 'desc': 'teste'}); fones[3].wait_for_timeout(2500)
        A({'tipo': 'prender', 'pid': PIDS[3], 'rodadas': 2}); home(fones[3]); fones[3].wait_for_selector('.ov-preso', timeout=12000); fones[3].wait_for_timeout(800)
        fones[3].screenshot(path=f'{CAP}/12-celular-preso.png'); mestre.wait_for_timeout(2000); mestre.screenshot(path=f'{CAP}/13-mestre-jogador-preso.png')
        fones[3].click('#fianca'); fones[3].wait_for_function('__S.eu.preso === 0', timeout=12000); ok('Prisão + fiança no banco', True, 'preso → pagou R$ 500 → solto')
    prisao()
    @passo('Ajuste de atributo pelo mestre')
    def atributo():
        mestre.click('[data-aba="jogadores"]'); mestre.click(f'[data-sel="{PIDS[4 % N]}"]'); f0 = ev(fones[4 % N], '__S.eu.attr.fel')
        mestre.click('[data-d="fel"][data-v="5"]'); fones[4 % N].wait_for_function(f'__S.eu.attr.fel !== {f0}', timeout=10000)
        ok('Mudança de atributo (painel do mestre → celular)', True, f'fel {f0} → {ev(fones[4 % N], "__S.eu.attr.fel")}'); mestre.screenshot(path=f'{CAP}/14-mestre-controles-jogador.png')
    atributo()
    @passo('Ligações')
    def ligacoes():
        for pg in fones: home(pg)
        A({'tipo': 'ligar', 'alvo': PIDS[0], 'id': 'L03'}); A({'tipo': 'ligar', 'alvo': PIDS[1], 'id': 'L10'})
        fones[0].wait_for_selector('.chamada [data-a="atender"]', timeout=15000); fones[0].screenshot(path=f'{CAP}/15-ligacao-recebida.png')
        fones[0].click('[data-a="atender"]'); fones[0].wait_for_timeout(3500)
        t = ev(fones[0], 'window.__chamadaAtual ? __chamadaAtual.currentTime : -1'); fones[0].click('[data-b="leg"]'); fones[0].screenshot(path=f'{CAP}/16-em-chamada-legenda.png')
        ok('Ligação: toque, atender, áudio gravado tocando, cronômetro', t > 1, f'currentTime={t:.1f}s duração={ev(fones[0], "__chamadaAtual.duration"):.1f}s')
        fones[0].click('[data-a="desligar"]'); fones[0].wait_for_selector('#sheet.on .opcao', timeout=8000); fones[0].click('#sheet.on .opcao >> nth=0'); fones[0].wait_for_timeout(1200)
        fones[1].wait_for_selector('.chamada [data-a="recusar"]', timeout=15000); fones[1].click('[data-a="recusar"]'); fones[1].wait_for_timeout(1000)
        ok('Ligação com escolha depois + ligação recusada', ev(fones[0], f'Object.keys(__S.eu.resp).length') > 0, 'ok')
        A({'tipo': 'ligar', 'alvo': 'todos', 'id': 'L01'})
        for pg in fones: pg.wait_for_selector('.chamada', timeout=15000)
        ok('Ligação em massa (todos)', True, f'{N} celulares tocando')
        for pg in fones: pg.click('[data-a="recusar"]'); pg.wait_for_timeout(300)
    ligacoes()
    @passo('Áudios de zapzap')
    def audios():
        pg = fones[0]; home(pg); A({'tipo': 'audio', 'alvo': PIDS[0], 'id': 'A05'}); pg.wait_for_timeout(5000)
        pg.click('[data-app="zap"]'); pg.click('[data-chat="mae"]'); pg.wait_for_timeout(2500)
        n = len(pg.query_selector_all('.audio')); pg.click('.audio >> nth=-1 >> .play'); pg.wait_for_timeout(1500); pg.click('.audio >> nth=-1 >> .vel'); pg.wait_for_timeout(1500)
        t = ev(pg, '__zapAudio.currentTime'); rate = ev(pg, '__zapAudio.playbackRate'); pg.screenshot(path=f'{CAP}/17-zapzap-audio-player.png')
        ok('Áudio de zap (disparado pelo mestre) toca com velocidade', t > .5 and rate == 1.5, f'{n} áudios no chat, currentTime={t:.1f}s, velocidade {rate}x')
        pg.click('.audio >> nth=0 >> .play'); pg.wait_for_timeout(1200); ok('Áudio pré-gerado do histórico toca', ev(pg, '__zapAudio.currentTime') > .3, ev(pg, '__zapAudio.src').split('/')[-1])
        pg.click('.audio >> nth=0 >> .play'); pg.click('[data-voltar]'); pg.wait_for_timeout(300); pg.screenshot(path=f'{CAP}/18-zapzap-lista.png'); home(pg)
    audios()
    @passo('Redes sociais')
    def redes():
        a, bb, c = fones[0], fones[1], fones[2]
        a.click('[data-app="piado"]'); a.click('#novo-post'); a.fill('#txt-post', 'Primeiro dia na entrevista da Horizonte Tech! Deseja sorte 🙏 #JovemTalento2026'); a.click('#publicar'); a.wait_for_timeout(1500)
        bb.click('[data-app="piado"]'); bb.wait_for_function("[...document.querySelectorAll('.post .txt')].some(e=>e.textContent.includes('Primeiro dia'))", timeout=12000)
        pid_post = ev(bb, "[...__S.posts.values()].find(p=>p.texto.includes('Primeiro dia')).id")
        bb.click(f'[data-curtir="{pid_post}"]'); bb.click(f'[data-repost="{pid_post}"]'); bb.click(f'[data-coment="{pid_post}"]'); bb.fill(f'#cm-{pid_post}', 'boa sorte!! 🍀'); bb.click(f'[data-comentar="{pid_post}"]')
        bb.click(f'[data-seguir="{PIDS[0]}"] >> nth=0'); bb.wait_for_timeout(2500); bb.screenshot(path=f'{CAP}/19-piado-feed.png')
        a.wait_for_function(f"(p=>p && p.curtidas.length && p.comentarios.length && p.reposts.length)(__S.posts.get({pid_post}))", timeout=12000)
        ok('Piado: post real + curtir/repost/comentar/seguir em tempo real', True, f'seguidores de A: {ev(a, "__S.eu.seguidores")}')
        c.click('[data-app="flash"]'); c.click('#fl-novo'); c.set_input_files('#fl-gal', 'rosto2.jpg'); c.wait_for_timeout(800); c.fill('#fl-leg', 'look da entrevista ✨'); c.click('#fl-pub'); c.wait_for_timeout(2000)
        a.click('[data-voltar]'); a.click('[data-app="flash"]'); a.wait_for_function("[...__S.posts.values()].some(p=>p.app==='flash' && p.imagem)", timeout=12000); a.wait_for_timeout(1500); a.screenshot(path=f'{CAP}/20-flashgram-feed.png')
        ok('Flashgram: post com foto aparece para outros', True, '')
        mestre.click('[data-aba="redes"]'); mestre.select_option('#r-perfil', 'vicenoticias'); mestre.fill('#r-txt', 'URGENTE: Mestre avisa que a Horizonte Tech abriu mais 50 vagas! #empregos'); mestre.click('#r-ok')
        bb.wait_for_function("[...__S.posts.values()].some(p=>p.texto.includes('mais 50 vagas'))", timeout=12000); ok('Mestre posta como perfil (Vice Notícias)', True, '')
        mestre.wait_for_selector(f'[data-del="{pid_post}"]', timeout=8000); mestre.click(f'[data-del="{pid_post}"]')
        bb.wait_for_function(f"__S.posts.get({pid_post}).apagado", timeout=12000); ok('Mestre modera/apaga post (some nos celulares)', True, '')
        auto = ev(bb, "[...__S.posts.values()].filter(p=>p.autor.tipo==='perfil').map(p=>p.texto.slice(0,40))"); ok('Eventos geram posts automáticos', len(auto) >= 2, str(auto)[:200])
        mestre.screenshot(path=f'{CAP}/21-mestre-redes-moderacao.png')
        for pg in (a, bb, c): home(pg)
    redes()
    @passo('Minigames')
    def jogos():
        pg = fones[3]; home(pg); pg.click('[data-app="jogos"]'); pg.click('[data-jogo="quiz"]')
        for _ in range(5):
            pg.wait_for_selector('.opcao[data-k]'); q = pg.inner_text('.cartao h3')
            k = pg.evaluate("q => import('/js/dados/eventos.js').then(m => m.QUIZ.find(x => x.p === q).c)", q); pg.click(f'.opcao[data-k="{k}"]'); pg.wait_for_timeout(1100)
        pg.wait_for_selector('#de-novo', timeout=8000); g = ev(pg, '__ultimoMinigame'); pg.screenshot(path=f'{CAP}/22-minigame-quiz.png')
        ok('Minigame Quiz Financeiro dá moedas', g['ganho'] > 0, str(g))
        for jogo in ['snake', '2048', 'flappy', 'caca']:
            pg.click('#menu-j') if pg.query_selector('#menu-j') else pg.click('[data-voltar]'); pg.click(f'[data-jogo="{jogo}"]'); pg.wait_for_timeout(1500)
            if jogo == 'flappy': pg.click('canvas'); pg.wait_for_timeout(300)
            if jogo == '2048': pg.keyboard.press('ArrowLeft'); pg.keyboard.press('ArrowUp')
            if jogo == 'caca':
                pos = ev(pg, '__caca'); w, (x0, y0, x1, y1) = next(iter(pos.items())); pg.click(f'[data-x="{x0}"][data-y="{y0}"]'); pg.click(f'[data-x="{x1}"][data-y="{y1}"]'); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{CAP}/23-minigame-{jogo}.png')
            ok(f'Minigame {jogo} abre e roda', pg.query_selector('canvas, [data-x], #de-novo') is not None, '')
            pg.wait_for_timeout(4000) if jogo in ('snake', 'flappy') else None
            if pg.query_selector('#desistir'): pg.click('#desistir')
            elif jogo == '2048': pg.click('text=Encerrar e receber prêmio')
            pg.wait_for_selector('#de-novo', timeout=12000)
        pg.click('#menu-j')
        mestre.click('[data-aba="eventos"]'); mestre.click('#jogos'); pg.wait_for_selector('.bloqueado', timeout=12000); pg.screenshot(path=f'{CAP}/24-jogos-bloqueados.png')
        ok('Mestre bloqueia jogos', True, ''); mestre.click('#jogos'); pg.wait_for_function("!document.querySelector('.bloqueado')", timeout=12000); home(pg)
    jogos()
    @passo('Dinâmica real com avaliação')
    def dinamica():
        for pg in fones: home(pg)
        mestre.click('[data-aba="dinamicas"]'); mestre.select_option('#alvo', 'todos'); mestre.click('[data-din="D02"]')
        for pg in fones: pg.wait_for_selector('.ov-dinamica #cron', timeout=12000)
        fones[2].wait_for_timeout(1500); fones[2].screenshot(path=f'{CAP}/25-dinamica-celular.png')
        bl = ev(fones[0], '__S.estado.jogosBloqueados'); r0 = ev(fones[0], '__S.eu.dinheiro')
        mestre.wait_for_selector('[data-nota]'); mestre.click(f'[data-nota="5"][data-pid="{PIDS[0]}"]'); mestre.click(f'[data-nota="3"][data-pid="{PIDS[1]}"]'); mestre.screenshot(path=f'{CAP}/26-mestre-dinamica-notas.png')
        fones[0].wait_for_function(f'__S.eu.dinheiro > {r0}', timeout=12000)
        ok('Dinâmica: instrução + cronômetro, jogos bloqueados, nota muda atributos e dinheiro', bl, f'dinheiro {r0} → {ev(fones[0], "__S.eu.dinheiro")}')
        mestre.click('#fim-din'); fones[0].wait_for_function("!document.querySelector('.ov-dinamica')", timeout=12000)
    dinamica()
    @passo('Rodadas com dado')
    def rodadas():
        for rnd in range(3):
            mestre.wait_for_selector('#rodada', timeout=10000); mestre.click('#rodada'); time.sleep(2.5)
            for pg in fones:
                home(pg); pg.wait_for_selector('#dado.pulsa', timeout=12000); pg.click('#dado'); pg.wait_for_timeout(1300)
                for _ in range(4):
                    if pg.query_selector('#sheet.on .opcao'): pg.click('#sheet.on .opcao >> nth=0'); pg.wait_for_timeout(800)
                    if pg.query_selector('.chamada [data-a="atender"]'): pg.click('[data-a="recusar"]'); pg.wait_for_timeout(500)
            mestre.wait_for_timeout(2000)
            if mestre.query_selector('#fila-tudo'): mestre.click('#fila-tudo'); mestre.wait_for_timeout(2500)
            if mestre.query_selector('#fim-din'): mestre.click('#fim-din')
            if mestre.query_selector('#fechar'): mestre.click('#fechar')
            mestre.wait_for_timeout(1500)
        pos = ev(mestre, 'Object.values(__M.jog).map(j=>j.pos)'); ok('3 rodadas de dado: fichas andam no mapa', any(x != '0' for x in pos), str(pos))
        mestre.click('[data-aba="jogadores"]'); mestre.wait_for_timeout(1500); mestre.screenshot(path=f'{CAP}/27-mestre-mapa-fichas.png')
    rodadas()
    @passo('Tela trincando durante o jogo')
    def trinca():
        A({'tipo': 'danificar', 'pid': PIDS[2], 'dano': 'trinca'}); A({'tipo': 'danificar', 'pid': PIDS[1], 'dano': 'linhas'})
        fones[2].wait_for_selector('.defeitos svg', timeout=12000); fones[1].wait_for_selector('.linhas-verdes', timeout=12000)
        for pg in fones: home(pg)
        fones[2].wait_for_timeout(1500); fones[2].screenshot(path=f'{CAP}/28-celular-trincado.png'); fones[1].screenshot(path=f'{CAP}/29-celular-linhas-verdes.png'); fones[0].screenshot(path=f'{CAP}/30-celular-home-A.png'); fones[3].screenshot(path=f'{CAP}/31-celular-home-B.png')
        ok('Tela trinca / linhas verdes durante a partida', True, '')
    trinca()
    @passo('Salvar e retomar sala')
    def salvar():
        mestre.click('#salvar'); mestre.wait_for_timeout(1500)
        c2 = b.new_context(viewport={'width': 1680, 'height': 1000}); m2 = c2.new_page(); m2.goto(BASE + '/mestre'); m2.fill('#rc', C); m2.fill('#rp', PIN); m2.click('#retomar')
        m2.wait_for_function(f'window.__M && Object.values(__M.jog).filter(j=>j.status==="ok").length=={N}', timeout=20000); m2.wait_for_timeout(2000)
        ok('Salvar e retomar a sala em outro navegador (código + PIN)', ev(m2, '__M.estado.rodada') == ev(mestre, '__M.estado.rodada'), f'rodada {ev(m2, "__M.estado.rodada")}, {N} jogadores')
        m2.screenshot(path=f'{CAP}/32-mestre-retomado.png'); c2.close()
    salvar()
    @passo('Relatório final')
    def relatorio():
        A({'tipo': 'comentario', 'pid': PIDS[0], 'texto': 'Ótima postura na apresentação e liderança na dinâmica em grupo.'})
        mestre.on('dialog', lambda d: d.accept())
        with mctx.expect_page() as nova: mestre.click('#encerrar')
        rel = nova.value; rel.set_viewport_size({'width': 1320, 'height': 760}); rel.wait_for_selector('.podio', timeout=20000); rel.wait_for_timeout(2500)
        sl = rel.query_selector_all('.slide'); ok('Relatório final em slides', len(sl) >= 6 + N, f'{len(sl)} slides')
        for i, nome in [(0, 'capa'), (1, 'podio'), (3, 'numeros'), (5, 'atributos'), (6, 'jogador'), (len(sl) - 1, 'final')]:
            sl[i].screenshot(path=f'{CAP}/33-relatorio-{i:02d}-{nome}.png')
        for pg in fones: pg.wait_for_timeout(500)
        fones[0].screenshot(path=f'{CAP}/34-celular-fim.png')
    relatorio()
    b.close()
print('\n==== RESUMO ====')
print(f'{sum(1 for r in R if r[1])}/{len(R)} verificações OK em {time.time()-t0:.0f}s')
for r in R:
    if not r[1]: print('FALHOU:', r[0], r[2])
print('Erros JS:', ERROS[:20])
json.dump({'base': BASE, 'n': N, 'res': R, 'erros': ERROS, 'seg': time.time() - t0}, open(f'/workspace/rpg-jogo-da-vida/testes/resultado-{"prod" if "vercel" in BASE else "local"}.json', 'w'), ensure_ascii=False, indent=1)
