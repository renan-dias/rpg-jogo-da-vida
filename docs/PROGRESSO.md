# PROGRESSO — RPG "Jogo da Vida" (Prática Profissional Empreendedora)

Pedido: t249u, t250u + extras t251u (Liquid Glass, ligações ≥60), t252u (mensagens realistas), t253u (mais ligações),
t254u (≥50 áudios zapzap c/ player 1x/1.5x/2x), t255u (apresentação inicial + ≥20 dinâmicas reais), t256u (minigames,
rede social estilo X e estilo IG funcionais), t257u (sons WebAudio + vibração, volume/silencioso, toque p/ desbloquear áudio).

## Arquitetura
- site/ = projeto Vercel (estático HTML/JS + funções /api Node). Banco: Neon Postgres (integração Vercel) com polling ~2s.
- mapa/ = gerador do mapa A4 x6 (usa site/js/dados/tabuleiro.js). audio-gen/ = TTS edge-tts + piper.
- testes/ = Playwright e2e. capturas/ = prints.

## Status
- [ ] Projeto Vercel + Neon
- [x] Projeto Vercel `rpg-jogo-da-vida` linkado em site/ (.vercel) + Neon `rpg-jogo-da-vida-db` (env em site/.env.local). Schema: site/scripts/schema.mjs (salas, eventos, fotos, posts) — falta tabela jogadores.
- [x] site/js/dados/ligacoes.js (68 ligações) e audios.js (56 áudios zap)
- [x] audio-gen/: exportar.mjs -> lista.json; gerar.py (edge-tts + piper, filtro telefone) -> site/audio/{lig,zap}; meta.py -> js/dados/audio-meta.js
- [ ] mapa/: caminho.mjs (distribuir). Ring [[600,3150],[600,430],[6650,430],[6650,3150],[1700,3150]] 48 casas, pitch ~350 (unid=0,1mm, tela 8010x3600)
- [x] mapa/gerar-tabuleiro.mjs -> site/js/dados/tabuleiro.js (74 casas: 0-59, F1-F6, E1-E7, P). mapa/arte.mjs (SVG), imprimir.mjs + pdf.py -> mapa/saida/ (PDF 6 folhas + folha-N.png). shot.py = prévia
- [x] Dados: cartas.js (66), dinamicas.js (24 + NOTA_EFEITO + ROTEIRO_APRESENTACAO), eventos.js (VAGAS, DILEMAS, FAMILIA, SOCIAL, SHOPPING, HOSPITAL, CENARIOS, CONVITE, QUIZ, PROFISSOES), personagens.js (12 arquétipos, 11 aparelhos, gerarPersonagem), conteudo-celular.js (chats/notas/emails/sms pré-gerados), social.js (PERFIS, PIADO 20, FLASH 10)
- [x] Áudios gerados: 68 ligações + 56 zap (site/audio), audio-meta.js
- [x] Tabela jogadores + sequence seqg (schema2.mjs)
- [ ] API: api/_lib/{db,logica}.js, api/acao.js, api/sync.js, api/foto.js
- [x] API: api/_lib/db.js (comSala tx FOR UPDATE, gravar), api/_lib/logica.js (regras), api/acao.js, api/sync.js, api/foto.js, vercel.json. Testada local (scripts/dev.mjs na porta 4321)
- [ ] Front: index.html, celular.html (+js/app/celular.js, sons.js, minigames.js), mestre.html (+mestre.js), relatorio.html


## Retomada (24/11)
- [x] css/base.css, css/celular.css, js/app/api.js, sons.js, icones.js, estado.js
- [x] celular.html + js/app/celular.js (entrada, formatação 30s, gov.vc, carteirinha, boot, bloqueio, home, eventos, ligações, overlays)
- [x] js/app/apps.js (zap c/ player de áudio 1x/1.5x/2x, telefone, banco/pix, e-mail/spam, sms, galeria, câmera, notas, ctps, gov, vice, ajustes, app do arquétipo)
- [x] js/app/social-ui.js (Piado + Flashgram), js/app/minigames.js (5 jogos)
- [ ] testar celular local; mestre.html/mestre.js; relatorio.html; index.html; docs; deploy; e2e
- [x] mestre.html/js, relatorio.html, index.html, rewrites /c e /mestre
- [x] testes/e2e.py local: 29/30 ok (falha redes: id de post vinha como string → corrigido p.id=+p.id); onda do áudio corrigida
- [ ] rodar e2e local de novo, docs, deploy, e2e produção
- [x] Deploy produção: https://rpg-jogo-da-vida.vercel.app (/mestre, /c). .vercelignore exclui .env* e scripts
- [x] README.md e TUTORIAL-PROFESSOR.md (estimativa + roteiro 45–50 min)
- [x] e2e produção 5 celulares + mestre: 34/34 OK em 282 s, 0 erros JS (testes/resultado-prod.json); capturas em capturas/ (42 arquivos). CONCLUÍDO.

# ===================== VERSÃO 2 (pedido t262–t267) =====================
Regra: v1 continua no ar (/c, /mestre) até a v2 estar testada. A v2 mora em /v2/* no MESMO projeto
(mesmo banco, mesmas tabelas; salas v2 têm estado.v=2). Depois do teste: rewrites / , /c, /mestre → v2
e a v1 fica em /v1/c e /v1/mestre.

## Arquitetura v2
- API: reaproveita api/acao.js (roteia por estado.v), sync.js e foto.js. Motor novo: api/_lib/logica2.js
  (economia, trabalho, educação, família, lojas, perfil, modos aula/assíncrono). Ações genéricas
  (ligar, áudio, mensagem, postar, redes, pix, minigame) delegam para a logica.js da v1.
- Dados v2: site/js/v2/dados/*.js (tabuleiro2 100 casas em 8 bairros, cartas por bairro, vagas, cursos,
  lojas/produtos, conceitos (glossário), perguntas de perfil, abertura narrativa).
- Front v2: site/v2/c.html (PWA, scope /v2/), site/v2/mestre.html, site/v2/relatorio.html, manifest, sw.js, ícones.
  js em site/js/v2/: celular2.js (fork do v1) + apps2.js (mapa, banco, lojas, vagas, educação, imobiliária,
  aprenda, perfil) + reaproveita apps.js/social-ui/minigames/sons da v1. Visual novo (celular2.css): menos
  gradiente roxo, menos emoji, tipografia editorial.
- Mapa: site/js/v2/mapa2.js (SVG gerado; usado no app com pinça/arrasto, no mestre e na impressão
  mapa/v2/ → PDF 6 folhas A4 + PNGs em mapa/saida/v2/).

## Etapas (marcar [x])
- [x] E1 dados v2 (tabuleiro2, bairros, cartas, vagas, cursos, lojas, conceitos, perguntas, abertura)
- [x] E2 logica2.js + roteamento acao.js + teste de API local
- [x] E3 mapa2.js (SVG) + impressão 9 folhas A4 (mapa/saida/v2/)
- [x] E4 celular v2 (PWA, gestos, abertura, tutorial, mapa, apps novos) — smoke local `python3 testes/smoke2.py` 0 erros (capturas/v2/smoke-*)
- [x] E5 mestre v2 → site/v2/mestre.html + js/v2/mestre2.js + css/v2/mestre2.css; relatório site/v2/relatorio.html + js/v2/relatorio2.js (modos aula/assíncrono, liberar/pausar/fechar, economia, interação) + relatório/estatísticas v2
- [x] E6 deploy em /v2 (v1 intacta) + e2e Playwright produção (aula + assíncrono) + PWA/Lighthouse + gestos + carga 30
- [x] E7 promover v2 para / , /c , /mestre ; v1 em /v1 ; README + TUTORIAL ; relatório final

  - E1/E2 feitos: site/js/v2/dados/{tabuleiro2,conteudo2,cartas2,lojas2}.js, site/js/v2/regras.js, site/api/_lib/logica2.js; acao.js roteia v===2 e tem 'voltar' (nome+código de volta); db.js pub ganha pl,m,fi,rel,ng. Teste do motor sem banco: `node testes/sim2.mjs 30 livre bom|aleatorio`.


### Notas E5 (24/11)
- estat2.js (estatísticas, CSV ; com BOM), mestre2.js (abas Turma/Ao vivo/Economia/Cartas/Mensagens/Estatísticas/Ajustes + ficha do aluno), relatorio2.js (slides).
- Testes locais: testes/smoke2.py (celular), testes/mestre2_e2e.py BASE N (painel + robôs), testes/carga2.mjs BASE N JOGADAS modo (carga HTTP).
- Corrigido: dividaTotal com parcelas {saldo} (dava NaN), sync com parâmetros inválidos (NaN → 500), sincronizar() criava laços paralelos a cada ação.
- Redirecionamentos: celular v1 ↔ v2 e mestre v1 ↔ v2 conforme estado.v da sala.
- PRÓXIMO: E6 deploy + testes em produção.

### Notas E6 (25/11)
- Deploy /v2 feito (v1 intacta em /c, /mestre e também /v1/c, /v1/mestre). Rotas 200 conferidas.
- Carga produção: 30 robôs, 180 jogadas, 1044 ações, 0 erros 5xx, ação p95 746 ms, sync p95 392 ms.
- PWA produção: manifest ok, SW escopo /v2/ controlando, voltar 3x/borda/puxar = continua no jogo, beforeunload ok. Corrigido gestos.js (touch sem changedTouches).
- Falta: redeploy com gestos.js corrigido, smoke2 + mestre2_e2e em produção, E7.

### E6/E7 concluídos (25/11)
- Produção: /c → /v2/c e /mestre → /v2/mestre (redirect 307); v1 em /v1/c e /v1/mestre; index.html novo; favicon; PDF do mapa v2 em /img/impressao/v2/.
- Testes em produção, todos sem erro JS: smoke2 (celular), pwa_gestos2 (instalável, SW, gestos, beforeunload; resultado em capturas/v2/resultado-pwa-gestos.json), assinc2 (energia, pausa, retomar em outro celular, encerrar/reabrir; capturas/v2/resultado-assincrono.json), mestre2_e2e via /mestre com 10 robôs (CSV, 17 slides), carga 30 robôs livre (0 erros 5xx, p95 746 ms) e 12 robôs em aula (rodadas ok).
- README.md e TUTORIAL-PROFESSOR.md reescritos para v2 (tutorial v1 em TUTORIAL-PROFESSOR-v1.md).
- v2 PRONTA.

---
## VERSÃO 3 (pedido t268u, 27/11) — plano
Pedido: celular mais imersivo, mais interação entre jogadores, mais eventos aleatórios, sistema de trabalho reformulado, storytelling ao longo do jogo, cara de Jogo da Vida (filho → todos pagam presente), MAPA CENTRAL.
Regras: v2 continua em /v2 (salas v2 seguem no motor v2); v3 nasce em /v3/c e /v3/mestre; só vira padrão em /c e /mestre depois de testada. estado.v = 3 roteia para logica3.

Arquitetura v3:
- Tabuleiro em grafo com bifurcações (js/v3/dados/tabuleiro3.js): Faculdade × Trabalho, Cidade grande × Interior, Casar × Solteiro, Empresa própria × Carreira. Idade presa à casa (18 na largada → 65 na chegada); cada jogada passa os meses correspondentes (vida acelera nos capítulos finais).
- Motor (api/_lib/logica3.js) reaproveita logica2 via export `_int` (mov, mes, decidir, cartas...). Novo: período variável, carreiras com níveis, diretor de eventos, eventos coletivos (presentes), interações entre jogadores, capítulos/NPCs/epílogo.
- Celular (js/v3/celular3.js, fork do celular2): tela principal = mapa (carrinhos com pinos da família), dado animado, câmera seguindo; celular abre por cima (puxar/botão). Apps novos: Trabalho (minitarefas), Amigos (relações, empréstimo, indicar, sócio, desafio), Bebê, Empresa.
- Mestre (js/v3/mestre3.js): mapa protagonista com eventos em balões; abas novas: Eventos coletivos, Carreiras, História/capítulos, diretor (frequência).
- Estatísticas/slides: interações, presentes, empréstimos, trajetória, epílogos.

Etapas:
- [x] V1 dados: tabuleiro3 (grafo + idades + capítulos), carreiras3, eventos3 (diretor, ~60), coletivos3, historia3 (capítulos, NPCs, epílogo), tarefas3 (minitarefas)
- [x] V2 motor logica3 + acao.js (v===3) + sim3.mjs (simulação sem banco, 30 jogadores, interações)
- [x] V3 mapa3 SVG (app + impressão PDF v3)
- [x] V4 celular3 (mapa central, camada do celular, apps novos, capítulos, epílogo) + PWA /v3
- [x] V5 mestre3 + estat3 + relatorio3
- [x] V6 deploy /v3 + testes produção (2 modos, coletivo filho→presente, carreira promoção/demissão, bifurcação, capítulo/epílogo, PWA/gestos, carga 30, 0 erros JS) capturas/v3/
- [x] V7 promover v3 para /c e /mestre (v2 em /v2, v1 em /v1), README + TUTORIAL, relatório

Notas V1/V2 (27/11):
- Tabuleiro 129 casas (13 segmentos, 4 bifurcações f1..f4), idade por casa, bairro por segmento (reaproveita cartas/lojas da v2).
- logica2 exporta `_int`; casaDe usa CASAS3 quando j.v===3. regras.CATS ganhou presentes/amigos/empresa.
- logica3: periodo3 (meses variáveis, 13º, INSS, folha da empresa, sócios, inflação corrói investimentos = valores em reais de hoje), carreiras com desempenho/promoção/demissão, tarefas (uma por jogada; sync esconde a resposta), coletivos com presentes (dinheiro vai para o autor), empréstimos entre amigos (estado.emprestimos; cobrança/perdão/juizado), indicação, sócio, contratar jogador, desafio da reserva, dividir casa, Pix, grupo da turma (posts app 'grupo'), encontro na mesma casa, diretor (cfg.diretor 0..3: eventos individuais, recados de NPC, eventos da cidade por tempo), capítulos com cena, epílogo aos 65 com aposentadoria (180 meses de INSS).
- acao.js/db.js/sync.js roteiam v===3; pub v3 com cap, car, niv, emp, rede, rota.
- testes/sim3.mjs: 20 jogadores até os 65 sem erro, ~27 jogadas por jogador, 0 NaN.

Notas V4/V5 (27/11):
- celular3.js (fork do celular2): tela principal = tabuleiro (#mapa-base persistente) + HUD (capítulo, idade, saldo, notícia, decisão pendente, dado 3D, botões Celular/Turma). O celular sobe por cima (camada .cel3); apps abrem por cima dele. Voltar: app → celular → mapa.
- Dado 3D (cubo CSS) → número grande → carro anda casa a casa com câmera seguindo, balões "Dia do pagamento", balão da casa, depois resumo "N meses depois · idade".
- Outros jogadores andam no mapa (caminho calculado com proxima/rota), mensagens do grupo e convites viram balões sobre o carro de quem mandou.
- Eventos novos no celular: capitulo (tela de cinema), convite, presente, promocao, bebe, cidade (banner + tremor do mapa + faixa de notícia), epilogo.
- apps3.js: Trabalho (hoje/carreira/vagas/currículo, tarefa, hora extra, férias, aumento, demissão, INSS), Turma (grupo, pessoas + perfil com Pix/empréstimo/indicação/desafio/emprego/sócio/dividir casa, dívidas, festas), Família, Minha Empresa, Minha História (capítulos, encruzilhadas, linha do tempo, epílogo), Minha Vida v3, Tabuleiro. Lista de apps muda com a vida.
- sons novos: passo, festa, capitulo. PWA /v3 (manifest, sw), vercel.json e dev.mjs com rotas /v3.
- mestre3.js (fork do mestre2): mapa v3 grande com fotos, jogadas animadas, balões de festa/capítulo, faixa de acontecimentos, botão Projetar; abas novas Vida coletiva (diretor, coletivos, notícia, cena), Carreiras (promover/demitir/contratar), Rede (grafo + interações), Capítulos (fases, encruzilhadas, epílogos). Gaveta do aluno com carreiras v3 e coletivos.
- estat3.js + relatorio3.js: slides novos Trajetórias, Carreiras, A turma jogou junta (rede), Festas e presentes, Aos 65.
- Testes locais: smoke3.py ok (0 erros JS), pwa_gestos3.py ok (instalável, SW, voltar/borda/puxar bloqueados).

Notas V6/V7 (27/11):
- e2e3 local rodou completo com 0 erros JS (mestre, cel1, cel2, relatório). Coletivo: Luana recebeu R$ 150. Promoção nível 0→1, demissão ok, capítulo 6 e epílogo ok.
- BUG achado: relatório v3 e aba estatísticas do mestre mostravam "Ninguém jogou" (jogadoresValidos filtrava v === 2). Corrigido para v >= 2.
- BUG achado: professor movendo aluno para uma encruzilhada já escolhida mostrava a carta, mas a escolha nova era ignorada. Agora 'mover' com efeito apaga a escolha daquela bifurcação (o aluno escolhe de novo).
- Produção (https://rpg-jogo-da-vida.vercel.app), todos com 0 erros JS:
  - e2e3: aula + livre, chá de bebê (Luana recebeu R$ 150 do Davi), promoção júnior nível 0→1, demissão, bifurcação f1=1 (trabalhar já → casa 23), capítulo 6 + epílogo, mestre rede/capítulos/projetor, relatório com 21 slides.
  - smoke3 OK (sem app família para quem é solteiro sem filhos, esperado). pwa_gestos3 OK (instalável, SW controla /v3/, voltar 3x, puxar e deslizar bloqueados).
  - carga3 30 robôs livre: 1534 ações, p50 681 ms, p95 1255 ms, sync p95 463 ms, 0 erros 5xx. Aula: 1046 ações, p95 1015 ms, 0 erros 5xx.
- V7: /c → /v3/c e /mestre → /v3/mestre (307). v2 em /v2/c e /v2/mestre (painel v2 agora mostra /v2/c), v1 em /v1/c e /v1/mestre (painel v1 mostra /v1/c). Sala v2 aberta por /c cai sozinha em /v2/c (testado em produção).
- Capturas: capturas/v3/ (64 imagens).

## VERSÃO 4 (pedido t270u, 27/11) — plano
Pedido: tabuleiro maior com cara de Jogo da Vida; comprar carro, trocar celular, comprar casa; turnos por vez (D20 decide a ordem, dado binário 0/1 nas primeiras etapas, depois evolui para D6; começo lento); tabuleiro no app Maps estilo Google Maps com carros e passageiros.
Regras: v3 segue em /v3 (salas v3 no motor v3), v2 em /v2, v1 em /v1. v4 nasce em /v4/c e /v4/mestre; vira padrão em /c e /mestre só depois de testada. estado.v = 4 roteia para logica4 (que estende logica3 com o tabuleiro por versão).

Arquitetura v4:
- tabuleiro4.js: ~180 casas, estrada sinuosa, 5 bifurcações, regiões (centro, campus, bairros, indústria, rural, praia, serra), pontes/montanhas/prédios, tipos novos (compra-carro, concessionaria, imobiliaria, loja-celular, casa-propria...). Mesma interface do tabuleiro3 (CASAS, BIFURCACOES, CAPITULOS, caminhar, proxima, FINAL).
- logica3 passa a pegar o tabuleiro pela versão (tab(ctx)), para v3 continuar igual.
- logica4.js: turnos (fase ordem: D20 por jogador, empate regira; fase jogo: vez atual, fila, timeout/pular, assíncrono = rodadas com ordem, quem está na vez joga e quem não está pode jogar se "livre"), dado binário 0/1 até o marco (cfg.evolui: capítulo), cena "a vida acelerou", D6 depois. Bens: carros (modelos, à vista/financiado/consórcio, IPVA/seguro/manutenção/combustível, capacidade de passageiros), celulares (modelos, parcelado/à vista, conserto), imóveis (aluguel/SAC/Price/à vista, entrada, IPTU, condomínio, vender/alugar). Custo total e juros mostrados.
- Celular v4: app Maps (mapa urbano estilizado, pins, zoom/pan, minha localização, painel inferior com casa atual/próximas/rota até bifurcação, carros com passageiros, tocar no carro mostra jogador), app Garagem/Concessionária, Loja de celulares, Imóveis; aparência do celular muda com o modelo; HUD de turno (quem joga, fila), D20 3D, moeda 0/1, D6.
- Mestre v4: tabuleiro grande estilo Maps com carros e passageiros, fila de turnos, configurar evolução do dado e timeout, pular vez.
- Estatísticas/slides: bens (carros, casas, celulares), financiamentos.
- PDF de impressão v4 com a mesma numeração.

Etapas:
- [x] W1 dados: tabuleiro4 + bens4 (carros, celulares, imóveis) + tabuleiro por versão no logica2/logica3
- [x] W2 motor logica4 (turnos D20/binário/D6, compras, passageiros) + roteamento acao/db/sync + sim4
- [x] W3 mapa4 estilo Maps (SVG) + PDF impressão v4
- [x] W4 celular4 (app Maps, turnos, dados, compras, aparência do celular) + PWA /v4
  - Testado local (/tmp/t4cel.py e /tmp/t4b.py): D20 + empate, turnos em sequência, moeda 0/1, evoluirDado → cena "a vida acelerou" → D6,
    Garagem (vista/financiado/consórcio) comprou Spin-off, Vice Store crediário 12x + boot do celular novo, Imóveis SAC×Price (banco nega >30% renda; com 60% entrada comprou),
    casamento + 2 filhos → pinos no carro. 0 erros JS.
  - Correções: select do prazo invisível (.campo4 select), zoom/eu FAB por cima dos apps (escondidos quando #mapa-base.atras / .cab-app / .cel3.on),
    botões +/− dão zoom no centro visível (dyEu) para não perder o próprio carro.
  - #conteudo bloqueava toques no mapa (casas/carros): .tela.mapa-on #conteudo{pointer-events:none}. Toque no carro → cartaoJogador OK.
  - lim() do mapa agora permite 45% de folga nas bordas (Largada fica no canto; antes o carro ficava sob o HUD). dyEu considera .vez4.
- [x] W5 mestre4 (projetor Maps, fila de turnos, config) + estat/relatório com bens
  - GERADOS: site/js/v4/mestre4.js (scripts/v4/gerar-mestre4.py + bloco-mestre4.js), site/js/v4/relatorio4.js (gerar-relatorio4.py). estat4.js novo. css/v4/mestre4.css. v4/mestre.html, v4/relatorio.html.
  - Abas novas: "Turnos e dado" (modo vez/livre, D6 a partir do capítulo, tempo da vez, fechar ordem, pular, passar vez, ↑↓, D6 por aluno/todos) e "Bens" (resumo, cartas de compra, tabela por aluno).
  - Telão: fila .fila4 (D20 de cada um / vez + próximos + relógio), D20 3D grande a cada giro, câmera segue a vez no modo projetor, carros com passageiros (pub completo).
  - Ficha do aluno: bloco Bens e dado (dar CNH/veículo/celular, liberar D6, passar a vez). Relatório: slides "Carro, celular e casa" e "O preço do parcelado" (19 slides no teste).
  - Redirecionamentos v1/v2/v3 (celular e mestre) agora genéricos: sala v4 vai para /v4/...
  - Teste local /tmp/t4m.py: mestre + 2 celulares + 2 bots, 0 erros JS. montarMapa4 ganhou opção folga (mestre usa 0).
- [x] W6 deploy /v4 + testes produção (mestre + 4-6 celulares, D20 com empate, turnos, binário→D6, Maps carros/passageiros, compras, PWA/gestos, carga 30, 0 erros JS) capturas/v4/
- [x] W7 promover v4 para /c e /mestre, README + TUTORIAL, relatório
  - W6 feito: _t4.html apagado; deploy; HTTP 200 em /v4/c, /v4/mestre, /v4/relatorio, PDF v4; 404 em _t4.html, scripts, .env.local.
  - Produção: testes/e2e4.py (mestre + 4 celulares UI + 8 robôs): empate natural no D20 (6 empatados), 14 vezes na ordem certa, acelerou → D6 nos 4, compras pela UI (Spin-off financiado, iFone 15 crediário, casa SAC), cartão do carro OK, 20 slides, 0 erros JS. capturas/v4/01..35 + e2e4-resultado.json.
  - pwa_gestos4.py em produção: instalável, SW /v4/, voltar/borda/puxar presos, 0 erros. carga4.mjs 30 robôs: 0 erros 5xx, ação p95 ~0,7 s (capturas/v4/carga4-producao.txt).
  - Correções pós-teste: juros SAC no estat4 (antes superestimava), controles do mapa escondidos no boot do celular novo, sw vv4-2.
  - e2e4 repetido em produção depois das correções (sala ECN4M): mesmos resultados, empate com 4 alunos, 0 erros JS; capturas/v4 atualizadas.
  - W7: vercel.json /c → /v4/c, /mestre → /v4/mestre; dev.mjs idem; mestre3 URL_ALUNO '/v3/c'. Redirecionamentos genéricos por versão. testes/compat4.py em produção: sala v3 por /c → v3, sala v4 por /v3/c → v4, mestre v3 por /mestre → v3. README e TUTORIAL v4 (v3 em TUTORIAL-PROFESSOR-v3.md).

Notas W1/W2 (27/11):
- tabuleiro4.js: 184 casas (13 trechos, f1..f4), ~126 casas por rota, estrada em curva (Catmull-Rom + ondulação), 11 regiões; tipos novos cnh, concessionaria, oficina, lojacel, imobiliaria, pedagio, presente. Capítulo 1 = 10 casas (fase do dado 0/1).
- bens4.js: 8 veículos (bike, moto, usado, popular, seminovo, minivan 7 lugares, SUV, picape), 11 celulares (mesmos aparelhos do jogo + ficha), 9 imóveis por região; simular() Price/SAC.
- logica3 agora escolhe o tabuleiro pela versão (TB(j)); ganchos ctx.cairExtra / ctx.mesExtra; jogarDado3 aceita {dado, parado}. logica2: SAC (d.sac), carro zera ônibus, moradia 'propria'/'aluguel4'. v3 continua igual (sim3 ok).
- logica4.js: turno {fase lobby/ordem/jogo, d20, ordem, vez, rodada, empate, jogou}; D20 com desempate (só fecha quando todos do empate giraram de novo); vez passa quando o jogador jogou e não tem decisão; tempo da vez (cfg.timeoutVez, padrão 120 s; o dobro se já jogou e está decidindo); dado 0/1 até cfg.d6Cap (padrão capítulo 2), dado 0 = reflexão; evento dadoEvoluiu. Livre: sem vez, energia por dia (padrão 10). Compras: carro (vista/fin 1,89%/consórcio 16% adm), CNH (paga/cartão/social), celular (Pix -5%/10x cartão/crediário 4,9%), conserto, imóvel (alugar com renda 3x ou caução, comprar à vista/SAC/Price com ITBI 4% e FGTS, vender -6%, alugar para terceiros, morar). Custos mensais: combustível, manutenção, seguro, IPVA anual, depreciação, batida, consórcio contemplado, aluguel, condomínio, IPTU, aluguel recebido. Casa PRESENTE: todos dão R$ 100.
- Mestre v4: tick, fecharOrdem, refazerOrdem, pularVez, vezDe, moverNaFila, turnoCfg, evoluirDado, darBem, cartaBem.
- acao.js (v===4), db.js pub v4 (cm, cn, cnh, im, mo, dt, d20). testes/sim4.mjs ok (aula: empate D20, fora da vez bloqueado, sequência de vez, 0 NaN; livre ok). API local ok.
- W3 ok: site/js/v4/mapa4.js (svgMapa4 estilo app de mapas: quadras, prédios, torres, indústria, campos, serra com curvas de nível, rio com pontes giradas, Lago de Furnas, avenidas, POIs, placas azuis das encruzilhadas, marcos de capítulo, pinos numerados; svgLegenda4). mapa4-ui.js (montarMapa4: carros por modelo com assentos, motorista com foto, pinos cônjuge/filhos, '+N a pé', seta da vez, a pé = ponto azul; rota azul até a encruzilhada; onCarro; botão minha localização; api.dyEu para descontar a folha de baixo). css/v4/mapa4.css. PDF: mapa/v4 (imprimir.mjs, pdf.py) -> mapa/saida/v4 e site/img/impressao/v4 (13 págs: legenda + 12 folhas). Página de teste site/_t4.html (APAGAR antes do deploy).

---------------------------------------------------------------------------------------------------
# V5 (pedido t274 + t275 + t276, iniciado 01/12/2026)
Pedido: modos de jogo + turma na criação da sala: (a) Vida clássica = v4; (b) 1º ano (mapa menor, mais eventos, app de vagas
com dezenas de empresas: arte = desenhar no canvas, mídia = fotos com câmera/galeria, programação = quiz de lógica + lógica simples;
pagamento pelo desempenho; galeria para o mestre/telão; mantém o carro); (c) Logística (cada jogador é uma empresa: frota, rotas e
entregas no mapa, contratos, combustível/manutenção/pessoal, eventos de mercado, investimento/expansão, reputação/SLA, ranking);
(d) Dev Life (júnior→pleno→sênior, startup/empresa, dilemas IA/bolha/layoff/burnout/ética/freela×CLT×PJ/dívida técnica/open source/
investidor; celular = cyberdeck neon; minigames de lógica e programação por blocos com XP e dinheiro).
Mais visual/dinâmico; jogar com ou sem professor (sala autônoma). t275: celular mais fluido, ao abrir fica em tela cheia.
t276: mapa melhor em todos os modos (inércia pan/pinch, carro andando pela estrada, câmera seguindo a vez + recentrar, LOD e legenda,
toque na casa explica, minimapa, rota/preview do destino antes de rolar, 30 carros fluidos; mapa por modo: menor no 1º ano,
rede de rotas/depósitos na Logística, cidade tech no Dev Life).
t277 (Dev Life): mapa diferente = MAPA-MÚNDI TECH (Varginha, São Paulo, Vale do Silício, Seattle, Londres, Berlim, Bangalore,
Shenzhen, Tóquio, Seul, Tel Aviv, Lisboa — nomes paródicos), sedes de empresas tech fictícias desenhadas em SVG; empresas são casas
(aplicar/entrevista/contratação); entre regiões: rota aérea, visto ou remoto. Duas vitórias: Melhor Dev (XP, senioridade, reputação,
open source) e Big Tech (startup → investimento → valuation → big tech); jogador escolhe/alterna; telão com mapa-múndi + ranking das duas.
t278 (Logística): também é TABULEIRO estilo Jogo da Vida num mundo compartilhado; peões = CAMINHÕES (frota evolui: moto/van → VUC →
truck → carreta); CDs/hubs/casas de contrato de paródias (Amazon, Mercado Livre, Shopee, Correios, Magalu, Loggi, Total Express) sem logos
reais; todos começam simples + baralho aleatório (greve, chuva, Black Friday, multa, roubo de carga, contrato grande, diesel, pedágio, 5★).
CRIADOR DE EMPRESA antes do tabuleiro: logo desenhada num canvas em forma de caixa de papelão (REAPROVEITAR o canvas de desenho do 1º ano),
nome, slogan, cor, especialidade (e-commerce, frigorificada, mudanças, última milha...), cidade-sede. Logo aparece no caminhão, telão, ranking.
Regras: não quebrar v1–v4 (motor versionado por estado.v → logica5.js); editar geradores scripts/v5; marcas fictícias; pt-BR; PWA.
Deploy só depois dos testes; /c e /mestre → v5; v4 em /v4.

Arquitetura v5:
- estado.v = 5, estado.modo ∈ vida|primeiro|logistica|devlife, estado.turma (texto) + estado.serie (1|2|3|tec) que ajusta textos/dificuldade.
- api/_lib/logica5.js: roteia por modo. vida → logica4 inteiro. primeiro/devlife → logica4 com tabuleiro do modo + ganchos (vagas/tarefas, dilemas).
  logistica → motor próprio logica5-log.js (empresa, frota, contratos, rodada = mês).
- Tabuleiros por modo: site/js/v5/dados/tabuleiro5.js (reaproveita geometria do tabuleiro4; 1º ano = só capítulos 1–3 mais curto e com
  mais casas de evento; devlife = mesmos traços com tipos/regiões tech; logística = grafo de depósitos/rotas).
- Celular: site/js/v5/celular5.js GERADO por scripts/v5/gerar-celular5.py a partir do celular4.js + blocos scripts/v5/*.js.
- Mestre: site/js/v5/mestre5.js GERADO por scripts/v5/gerar-mestre5.py a partir do mestre4.js + bloco.
- Mapa: site/js/v5/mapa5-ui.js (novo motor de câmera/inércia/LOD/minimapa/caminhada pela estrada) usado pelo celular e mestre v5.

Etapas V5:
- [x] W1 plano + logica5 (v5, modo, turma/serie, autônomo) + acao.js/db.js + criar sala com turma e modo (API)
- [x] W2 mapa5-ui: inércia, LOD, legenda, minimapa, câmera da vez + recentrar, preview de destino, carro anda pela estrada, desempenho 30 carros; mapas por modo
- [x] W3 1º ano: tabuleiro menor + mais eventos; app Vice Jobs (≥36 empresas/≥40 vagas) com tarefas arte/mídia/programação; pagamento por desempenho; galeria
- [x] W4 Dev Life: carreira dev, startup, dilemas, cyberdeck (tema), minigames lógica + blocos (XP/dinheiro)
- [x] W5 Logística: motor de empresas, frota, contratos, rotas no mapa, custos, eventos de mercado, expansão, SLA/reputação, ranking
- [x] W6 celular5: tela cheia ao abrir o celular, transições fluidas, feedback; sala autônoma (avança sem mestre)
- [x] W7 mestre5: criar sala (turma + modo + autônomo), telão vivo por modo, galeria, ranking logística, aba do modo; relatório
- [x] W8 testes locais: e2e por modo, PWA, carga 30, compat salas antigas; capturas/v5
- [x] W9 deploy, testes em produção, promover /c e /mestre → v5, README + TUTORIAL (seção por modo)

Registro V5 (01/12/2026):
- W1–W5 feitos: logica5.js (modos, série, sala autônoma cfg.auto, ganchos diretor5/parado5, reflexões do dado 0, rebalanço da Logística,
  carta "Caixa no vermelho"), mapas por modo (mapa5-cidade/mundo/estrada + mapa5-ui com inércia, LOD, legenda, minimapa, prévia, seguir),
  Vice Jobs (arte/mídia/programação), cyberdeck, Vice Log, criador de empresa (canvas desenho5 em fundo "caixa"). sim5: 6/6 por modo, NaN 0.
- W6 celular5 gerado (scripts/v5/gerar-celular5.py + bloco-cel5.js); /c e /mestre → v5 no dev.mjs. Criador de empresa abre já no lobby (log).
  Defeitos do aparelho (trinca/linhas) escondidos em log/dev e esmaecidos nas telas de trabalho.
- W7 mestre5 gerado (scripts/v5/gerar-mestre5.py + bloco-mestre5.js): criar sala com modo/série/autônoma, aba "Modo" (galeria com estrelas,
  mercado hype/diesel/demanda, evento de mercado, carta para todos, rankings), telão por modo (rankings Dev, ranking com logos, galeria),
  mapa remontado por modo. relatorio5 (scripts/v5/gerar-relatorio5.py) com slides por modo. Páginas v5/mestre.html e v5/relatorio.html.
- W8 em andamento: testes/e2e5.py MODO. log: OK (criador nos 2 celulares, logos, D20, 16 jogadas, Vice Log, telão, relatório 21 slides, 0 erros JS).
- W8 (01/12, tarde): e2e5 vida/primeiro/dev/log OK, 0 erros JS (primeiro: 41 vagas, arte+quiz+foto entregues, galeria 2, estrelas 5;
  dev: cyberdeck, quiz, carreira, startup, ranking, mapa-múndi; log: criador nos 2 celulares, logos, Vice Log). Prévia da rota visível (.prev5).
  pwa_gestos5 OK (instalável, SW /v5/, voltar/puxar/borda não saem, beforeunload). compat5 OK (v1–v4 por /c caem na própria versão;
  sala v5 por /v4/c → /v5/c após corrigir o entrarCom da v4 no gerador scripts/v4/gerar-celular4.py, diff só nessas 2 linhas).
  Correções: parâmetro 't' (token) colidia em comprarVeiculo/trilha → 'veic'/'tr'; janelas dos apps v5 opacas e com texto escuro;
  checklist da câmera; ticker do telão usa "ano X · mês Y" na Logística; vercel.json com /v5 + redirects /c e /mestre → /v5.
  Visto 1x e não reproduzido: no e2e de log, uma pergunta de perfil ficou com a opção marcada sem o botão "Seguir" (15 s).
- W9: README e TUTORIAL-PROFESSOR.md (seção por modo) reescritos; v4 em TUTORIAL-PROFESSOR-v4.md.
- Correções de conteúdo (01/12): na Logística não entram mais a cena "Capítulo 1 · Dezoito" (logica3 'perfil' agora usa ctx.cena5),
  as perguntas de perfil de vida da v2 (ctx.semPerfil2) nem o "encontro" com texto de vida (ctx.encontro5: pátio/balança/posto na Log,
  meetup/coworking no Dev, intervalo/cantina no 1º ano). Escolha que falha por rede volta a ficar clicável sem a marca "escolhida".
  sim5 todos 6/6, NaN 0; sim4 e sim3 seguem rodando.
- Carga local (dev server do box → Neon): dev e log, 30 robôs, 30 jogadas, 30 distintos na 1ª volta, ação p50 ~170 ms, p95 ~2,5 s,
  máx ~70 s e 1 erro 5xx no log — todos por quedas de websocket do box para o Neon (close 1006/TLS), não do motor. Medir em produção.
- W8 concluída (01/12 ~13h): e2e5 dos 4 modos passam (vida, primeiro, dev, log: 0 erros de código; os únicos erros vistos foram 500 por
  queda de rede do box para o Neon, com a UI se recuperando), pwa_gestos5 OK, compat5 OK, carga local OK com ressalva de rede. Capturas em capturas/v5/.
- W9 iniciada: deploy em produção.
- W9: deploy feito (vercel --prod). Produção: /c → 307 /v5/c, /mestre → 307 /v5/mestre; 200 em /v5/c, /v5/mestre, /v5/relatorio, sw, manifest,
  /v4/c, /v4/mestre, /v3/c, /v2/c, /v1/c; 404 em v5-mapa-teste.html, .env.local, scripts. pwa_gestos5 e compat5 OK em produção.
- Produção (01/12 ~13h30): e2e5 log e primeiro OK, 0 erros JS (capturas/v5/ agora são de produção nesses modos).
  carga5 30 robôs: log → 30 jogadas, 30 distintos, ação p50 390 ms / p95 926 ms / máx 2,2 s, 1 erro 5xx não identificado em ~2.500 requisições;
  dev → p50 386 ms / p95 866 ms / máx 2,5 s, 0 erros 5xx (capturas/v5/carga5-producao-*.txt).
- Produção: e2e5 dev e vida também OK (0 erros JS). V5 CONCLUÍDA e no ar em 01/12/2026 (~14h, horário de Brasília).
  Pendências conhecidas: 1 erro 5xx isolado na carga de Logística (não reproduzido na carga do Dev Life); idade final do 1º ano mostra 26;
  hype do Dev Life sobe rápido; 1º ano lento no zoom máximo afastado em render por software (headless); short_name do PWA ainda "Vice Maps".
