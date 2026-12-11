# Vice Varginha · O Jogo da Vida (v2): tutorial do professor

**Painel do professor (PC/projetor):** https://rpg-jogo-da-vida.vercel.app/mestre
**Alunos (celular):** https://rpg-jogo-da-vida.vercel.app/c, digitando o código da sala ou lendo o QR Code (clique no código, no topo do painel).
**Mapa impresso (opcional):** https://rpg-jogo-da-vida.vercel.app/img/impressao/v2/mapa-vice-varginha-v2-9-folhas-A4.pdf (9 folhas A4 paisagem, montagem 3 × 3, casas 0 a 99, igual ao app)
**Versão 1:** continua em `/v1/mestre` e `/v1/c`.

## A ideia
Cada aluno vive dos 18 anos em diante em Vice Varginha. Cada jogada do dado = 3 meses de vida: entra salário (com INSS e IR), saem aluguel, mercado, contas, parcelas e juros, e o personagem cai numa casa do mapa. A casa e o bairro decidem a carta: vaga de emprego, Enem, SiSU/ProUni/FIES/faculdade particular, moradia, família, golpe, aposta, imposto, redes sociais, loja. Os preços mudam por bairro e pela economia que você controla.
No fim, cada aluno vê o patrimônio, o perfil (Poupador, Impulsivo, Planejador, Empreendedor, Arrojado, Social, Cauteloso) e **por que** chegou naquele resultado.

## Criar a sala
1. Abra `/mestre`, escreva a turma, escolha quantas jogadas por dia cada aluno tem no modo livre (padrão 6) e o tempo da rodada na aula (padrão 90 s). Clique em **Criar sala**.
2. **Anote o PIN** que aparece. Com código + PIN você retoma a sala em qualquer computador (**Retomar sala**).
3. Clique no código no topo para projetar o QR Code.

## Como os alunos entram
- Abrem `/c` (ou leem o QR), digitam o código e tocam em **Entrar**.
- Abertura em história (3 cenas do personagem, dá para pular), cadastro no gov.vc (nome e selfie) e carteira de identidade digital. Ela mostra o **código de volta** (4 números).
- **Instalar como app:** no Android, menu ⋮ → "Instalar app"/"Adicionar à tela inicial"; no iPhone, Compartilhar → "Adicionar à Tela de Início". Abre em tela cheia.
- Gestos não tiram mais do jogo: voltar do sistema, deslizar da borda e puxar para atualizar ficam dentro do app. Se tentarem fechar a aba, o navegador pede confirmação.
- **Trocou de celular?** Na entrada, "Já tenho personagem": código da sala + nome + código de volta. O progresso está no servidor. Você também vê o código de volta na ficha do aluno.

## Os dois modos
| | Aula ao vivo | Livre (assíncrono) |
|---|---|---|
| Botão no topo | **Aula ao vivo** | **Liberar (livre)** |
| Ritmo | Rodadas: cada aluno joga 1 vez; a próxima abre quando todos jogaram e decidiram, ou quando o tempo acaba. **Próxima rodada** força. | Cada um joga no seu tempo, com X jogadas por dia (horário de Brasília). |
| Uso | Durante a aula, com você comentando | Para a semana: libere e encerre na data combinada |

- **Pausar** congela tudo. **Encerrar** fecha a sala (ninguém joga) e abre as estatísticas finais. **Reabrir sala** volta ao modo livre. Dá para alternar: começar em aula e liberar no fim da aula, por exemplo.

## Abas do painel
- **Turma:** mapa com todos, tabela (casa, idade, patrimônio, dívidas, score, trabalho, perfil) e tags "decidindo", "negativado", "chegou". Clique num aluno para abrir a **ficha**: tudo sobre ele, os porquês, as últimas decisões, os conceitos já vistos e as ações (dar ou tirar dinheiro, devolver energia, enviar carta, contratar, demitir, mover de casa, destravar decisão).
- **Ao vivo:** cada dado e cada resposta, na hora.
- **Economia:** inflação, Selic, crise, economia aquecida, Black Friday... Vira notícia no Piado e muda preços, juros e vagas de todos.
- **Cartas e perguntas:** enviar telas especiais (vagas, SiSU/ProUni/FIES/particular, moradia, oferta de loja), sortear de um baralho, escolher uma carta específica ou mandar uma **pergunta sua** com até 4 opções.
- **Mensagens:** zapzap, e-mail, SMS, notificação, cobrança, post nas redes, ligações gravadas, áudios, dinheiro e atributos para a turma ou um aluno.
- **Estatísticas:** perfis, para onde foi o dinheiro da turma, juros pagos × rendimentos, ranking, trabalho, estudo, moradia, família, decisões que dividiram a turma e respostas de perfil. **Baixar planilha (CSV)** traz uma linha por aluno. **Apresentar resultados** abre os slides para o telão (setas, F = tela cheia, botão PDF).
- **Ajustes:** jogadas por dia, tempo da rodada, eventos automáticos, devolver energia, PIN.

## Roteiro sugerido
**Aula 1 (50 min), modo aula:** 10 min para entrar e criar o personagem · 30 min de rodadas (6 a 10 rodadas = 1,5 a 2,5 anos de vida), com 1 ou 2 eventos de economia e uma pergunta sua · 5 min com a aba Estatísticas no telão · no fim, **Liberar (livre)**.
**Durante a semana:** eles jogam em casa (6 jogadas por dia levam ao fim do mapa em 3 a 5 dias). Você pode mandar cartas e eventos a qualquer hora.
**Aula 2:** **Encerrar** → **Apresentar resultados** → conversa com as perguntas do último slide. A planilha fica para a sua avaliação.

## O que o jogo ensina (aparece no momento em que acontece, e fica no app "Aprenda")
Orçamento, reserva de emergência, juros compostos, rotativo do cartão, parcelamento, cheque especial, score e nome negativado, empréstimo, poupança, CDB e Tesouro Selic, inflação, Selic, CLT, PJ, MEI, estágio, jovem aprendiz, FGTS, seguro-desemprego, INSS e IR, malha fina, Enem, SiSU, ProUni, FIES, faculdade particular e EAD, curso técnico, aluguel × financiamento, custo de filho, golpes, apostas, imposto de importação, assinaturas e economia de criador de conteúdo.

## Limitações conhecidas
- Precisa de internet. O app instalado abre offline, mas não joga sem conexão.
- iPhone: tela cheia só com o app instalado na tela de início; a vibração não funciona no Safari.
- O tempo real é por consulta a cada 2 s: um evento pode levar até ~3 s para aparecer.
- Lojas, bancos, empresas e marcas são fictícios (paródias). Valores são aproximações didáticas de 2026, não consultoria financeira.
