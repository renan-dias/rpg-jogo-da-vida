<div align="center">

# Vice Varginha · O Jogo da Vida

### Um RPG de tabuleiro sobre finanças, vida e escolhas: o professor projeta o mapa, a turma joga pelo celular.

Jogo pedagógico para a disciplina de **Prática Profissional Empreendedora (PPE)** do curso técnico, com quatro modos de jogo,
painel do professor, telão, app instalável no celular e apresentação dos resultados da turma.

[![Jogar](https://img.shields.io/badge/jogar-rpg--jogo--da--vida.vercel.app-e85d2a?style=for-the-badge)](https://rpg-jogo-da-vida.vercel.app)
[![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-2ea44f)](LICENSE)
[![Vercel](https://img.shields.io/badge/hospedagem-Vercel-000000?logo=vercel)](https://vercel.com)
[![Neon](https://img.shields.io/badge/banco-Neon%20Postgres-00e599)](https://neon.tech)
[![PWA](https://img.shields.io/badge/celular-PWA%20instal%C3%A1vel-5a0fc8)](https://rpg-jogo-da-vida.vercel.app/c)

<img src="docs/capturas/01-telao-vida-classica.webp" alt="Telão do modo Vida clássica, com o mapa de Vice Varginha e a fila da vez" width="880">

</div>

---

## Sobre o projeto

Cada aluno vive um personagem que percorre um tabuleiro inspirado no Jogo da Vida, numa cidade fictícia chamada **Vice Varginha**.
A cada jogada do dado passam meses de vida: entra salário, saem contas, parcelas e impostos, e cada casa traz uma decisão
(emprego, estudo, moradia, família, golpes, investimentos). O professor acompanha tudo pelo painel no computador ou no projetor,
e os alunos jogam pelo celular, que simula um smartphone dentro do jogo, com aplicativos de mensagens, banco, redes sociais e minigames.

O projeto evoluiu em cinco versões, todas mantidas no ar: salas antigas continuam abrindo na versão em que foram criadas.

| Endereço | Para quem |
|---|---|
| [`/c`](https://rpg-jogo-da-vida.vercel.app/c) | alunos, no celular (redireciona para a versão 5) |
| [`/mestre`](https://rpg-jogo-da-vida.vercel.app/mestre) | professor, no PC ou projetor (redireciona para a versão 5) |
| `/v5/relatorio` | apresentação dos resultados da turma, aberta pelo painel |
| `/v4/...`, `/v3/...`, `/v2/...`, `/v1/...` | versões anteriores |

## Capturas

| Professor: criar sala | Celular: Vida clássica |
|---|---|
| <img src="docs/capturas/02-professor-criar-sala.webp" alt="Criação de sala com os quatro modos"> | <img src="docs/capturas/03-celular-vida-classica.webp" alt="Celular do aluno no modo Vida clássica"> |
| **1º ano: Vice Jobs** | **1º ano: tarefa de desenho** |
| <img src="docs/capturas/04-primeiro-ano-vice-jobs.webp" alt="Vagas do app Vice Jobs"> | <img src="docs/capturas/05-primeiro-ano-desenho.webp" alt="Tarefa de desenho a partir de um briefing"> |
| **Logística: criador de empresa** | **Logística: telão** |
| <img src="docs/capturas/08-logistica-criador-empresa.webp" alt="Criador de empresa com logo desenhada na caixa"> | <img src="docs/capturas/10-logistica-telao.webp" alt="Telão do modo Logística"> |
| **Dev Life: cyberdeck** | **Dev Life: mapa-múndi tech** |
| <img src="docs/capturas/11-devlife-cyberdeck.webp" alt="Cyberdeck do modo Dev Life"> | <img src="docs/capturas/12-devlife-mapa-mundi.webp" alt="Mapa-múndi do modo Dev Life"> |

Mais capturas em [`docs/capturas/`](docs/capturas/). Os nomes que aparecem nelas são personagens de teste.

## Modos de jogo (versão 5)

Escolhidos ao criar a sala, junto com a **série** (1º, 2º ou 3º ano), que ajusta textos e dificuldade.

- **Vida clássica**: a versão 4 inteira, com o mapa novo. São 184 casas numa estrada que serpenteia pela cidade, dos 18 aos 65 anos,
  com capítulos, encruzilhadas (faculdade ou trabalho, casar ou ficar solteiro...), carreira, família e vida em turma.
- **1º ano**: tabuleiro menor (78 casas, dos 15 aos 25 anos) com mais eventos. O app **Vice Jobs** traz 41 vagas em 39 empresas fictícias,
  com tarefas de **arte** (desenhar a partir de um briefing), **mídia** (foto pela câmera ou arquivo) e **programação**
  (quiz de lógica e programação por blocos). A paga depende do desempenho; os trabalhos vão para a galeria da turma, com curtidas e estrelas do professor.
- **Logística**: cada aluno é uma transportadora. Antes do tabuleiro há um **criador de empresa** (logo desenhada numa caixa de papelão, nome, slogan,
  especialidade, sede e primeiro veículo). Os peões são caminhões que evoluem (moto, van, VUC, truck, carreta); há centros de distribuição,
  contratos, custos mensais, SLA e reputação, 22 cartas da estrada e ranking com as logos.
- **Dev Life**: mapa-múndi tech com 13 regiões e sedes desenhadas de empresas-paródia, ligadas por voos. A carreira vai de estagiário a principal,
  com 20 dilemas (IA, layoffs, burnout, CLT ou PJ...), o celular vira um **cyberdeck** com minigames de lógica e blocos, e há duas formas de vencer:
  **Melhor Dev** ou **Big Tech**.

## Recursos

- **Celular do aluno como app instalável (PWA)**, em tela cheia ao entrar. Simula um smartphone com mensagens e áudios, ligações com voz,
  banco e Pix, redes sociais, carteira de trabalho, câmera e minigames.
- **Mapa novo em todos os modos**: arrastar e pinçar com inércia, peão andando casa a casa, câmera que segue quem está na vez,
  minimapa, legenda e prévia da rota antes de rolar o dado.
- **Turnos por vez na aula**: todos giram um D20 para definir a ordem. No começo o dado é binário (0 ou 1), de propósito lento,
  e depois vira D6 na cena "A vida acelerou".
- **Compras com juros de verdade**: garagem (à vista, financiado ou consórcio), loja de celulares (Pix, cartão ou crediário)
  e imóveis (aluguel, compra à vista ou financiamento pela tabela SAC ou Price).
- **Sala com ou sem professor**: aula ao vivo, modo livre durante a semana, ou sala autônoma que começa sozinha e mantém o próprio relógio.
- **Painel do professor e telão**: QR code para entrar, fila da vez, fichas dos alunos, aba do modo (mercado, eventos, cartas, estrelas),
  telão por modo com rankings ou galeria e **apresentação dos resultados** em slides.
- **Áudios gerados por síntese de voz** para ligações e mensagens (68 ligações e 56 áudios na primeira versão).
- **Mapas para imprimir** em folhas A4, com a mesma numeração de casas do app.

## Como usar em aula

1. O professor abre [`/mestre`](https://rpg-jogo-da-vida.vercel.app/mestre), escreve a turma e escolhe o modo, a série e se a sala terá professor.
2. Cria a sala e anota o **PIN** (código + PIN retomam a sala em qualquer computador).
3. Projeta o QR code. Os alunos abrem [`/c`](https://rpg-jogo-da-vida.vercel.app/c), entram com o código e criam o personagem.
4. A turma joga por turnos; o professor acompanha, solta eventos e, no fim, abre **Apresentar resultados**.

O passo a passo completo está em [`docs/TUTORIAL-PROFESSOR.md`](docs/TUTORIAL-PROFESSOR.md) (versão 5) e os das versões anteriores em [`docs/tutoriais/`](docs/tutoriais/).
Roteiro sugerido: 50 minutos (5 para entrar, 30 de jogo, 10 de resultados, 5 de conversa).

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | HTML, CSS e JavaScript (módulos ES), sem etapa de build; SVG para mapas e ícones; Canvas para desenho; Web Audio para sons |
| App do aluno | PWA com manifest e service worker por versão |
| Back-end | Funções serverless Node.js na Vercel (`site/api/`), com o motor de regras versionado por `estado.v` |
| Banco de dados | Neon Postgres (salas em JSON com versão; fotos, posts, eventos e jogadores) |
| Tempo real | Consulta curta (polling) com versões incrementais |
| Áudios | edge-tts e Piper, com filtro de telefone em ffmpeg (`audio-gen/`) |
| Testes | Playwright (ponta a ponta, PWA e gestos), simulações do motor sem banco e testes de carga com robôs |

```
site/                 projeto publicado na Vercel
├── index.html        página inicial (aluno, professor, mapa para imprimir)
├── v2/ … v5/         páginas de cada versão: celular (c), professor (mestre), relatório
├── celular.html, mestre.html, relatorio.html   versão 1
├── api/              funções serverless (acao, sync, foto)
│   └── _lib/         banco e motores de regras (logica.js … logica5.js, cartas5.js, quiz5.js)
├── js/               código do celular, do professor e dados do jogo, por versão
├── css/, fonts/, img/, audio/
└── scripts/          servidor de desenvolvimento e criação das tabelas
scripts/              geradores dos arquivos da v4 e da v5 a partir da versão anterior
mapa/                 geradores do tabuleiro e dos mapas para impressão
audio-gen/            geração dos áudios de ligações e mensagens
testes/               testes automatizados (Playwright, simulação, carga)
docs/                 tutoriais do professor, registro de progresso e capturas
```

## Rodar localmente

Requisitos: Node.js 20 ou mais recente e um banco Neon Postgres.

```sh
git clone https://github.com/renan-dias/rpg-jogo-da-vida.git
cd rpg-jogo-da-vida/site
npm install
cp .env.example .env.local      # preencha com a URL do seu banco
node scripts/schema.mjs         # cria as tabelas
node scripts/schema2.mjs        # tabela de jogadores
node scripts/dev.mjs            # http://localhost:4321
```

Variável de ambiente (somente o nome):

| Variável | Para que serve |
|---|---|
| `DATABASE_URL` | conexão com o Neon Postgres |

Arquivos gerados: depois de mexer na v4 ou nos blocos da v5, rode `python3 scripts/v5/gerar-celular5.py`,
`python3 scripts/v5/gerar-mestre5.py` e `python3 scripts/v5/gerar-relatorio5.py`.

Testes (a partir da raiz do repositório):

```sh
node testes/sim5.mjs todos 6 aula                 # motor sem banco
python3 testes/e2e5.py vida http://localhost:4321 # ponta a ponta por modo: vida, primeiro, dev, log
node testes/carga5.mjs http://localhost:4321 30 1 vida
```

## Publicar na Vercel

1. Crie um projeto na Vercel com a pasta `site/` como raiz (site estático com funções em `api/`).
2. Conecte um banco Neon Postgres ao projeto; a variável `DATABASE_URL` é criada pela integração.
3. Crie as tabelas uma vez com `node scripts/schema.mjs` e `node scripts/schema2.mjs`.
4. Publique: `cd site && vercel --prod`.

## Limitações conhecidas

- A foto do Vice Jobs usa a câmera do navegador; sem permissão, o aluno envia um arquivo da galeria.
- A nota do desenho é automática (traços, cores e tempo) e não avalia a qualidade artística; por isso existem as estrelas do professor.
- Com 30 alunos jogando um de cada vez, a rodada leva de 8 a 12 minutos; para turmas grandes, use duplas ou o modo livre.
- Pendências registradas no desenvolvimento: a idade final do modo 1º ano aparece como 26, o hype do Dev Life sobe rápido
  e o nome curto do app instalado ainda é "Vice Maps".
- Alguns scripts de teste e de impressão apontam para caminhos do computador onde foram usados; ajuste-os antes de rodar em outro ambiente.

## Créditos

- Fontes **Anton**, **Barlow Condensed**, **Inter** e **Pacifico**, sob a SIL Open Font License 1.1.
- QR codes gerados pelo serviço api.qrserver.com; imagens ilustrativas das redes sociais vêm do Lorem Picsum.
- Áudios gerados com edge-tts (vozes neurais) e Piper.
- Marcas e empresas citadas no jogo são fictícias ou paródias, sem relação com as empresas reais.
- Inspirado no clássico jogo de tabuleiro Jogo da Vida. Projeto independente.

## Licença

Código sob a licença [MIT](LICENSE). As fontes seguem a SIL OFL 1.1.

## Autor

**Renan Barbono** · PEB - Téc. Desenvolvimento de Sistemas · E. E. Deputado Domingos de Figueiredo, Varginha, MG

[GitHub · renan-dias](https://github.com/renan-dias) · [X · @progidyoo](https://x.com/progidyoo) · [Jogar](https://rpg-jogo-da-vida.vercel.app)
