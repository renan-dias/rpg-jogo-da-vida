// Cartas da v2. Cada opção: t (botão), r (o que aconteceu), d (R$), ef (atributos), p (perfil), x (efeito especial), c (conceito).
// Placeholders: {amigo} {amiga} {crush} {irmao} {outro} (outro jogador da sala).
export const CARTAS = {
carta: [
 { id: 'c-feira', b: 'cafezal', tit: 'Feira de domingo', txt: 'Dona Cida da banca de pastel precisa de ajuda no domingo. Paga R$ 120 e um pastel.', op: [
   { t: 'Aceito', r: 'Acordou cedo, voltou cheirando a óleo e com R$ 120.', d: 120, ef: { sau: -2, net: 2 }, p: { emp: 1 } }, { t: 'Domingo é sagrado', r: 'Dormiu até meio-dia.', ef: { fel: 3, sau: 2 } }] },
 { id: 'c-irmao', b: 'cafezal', tit: '{irmao} pediu emprestado', txt: '"Me empresta R$ 150? Te devolvo dia 10, juro." É a terceira vez este ano.', op: [
   { t: 'Empresto', r: 'Dia 10 passou. Dia 20 também.', d: -150, ef: { net: 2 }, p: { soc: 2 } }, { t: 'Explico que não dá', r: 'Ficou um clima, mas passou.', ef: { fel: -2 }, p: { pla: 1 } }, { t: 'Empresto metade', r: 'Ele devolveu R$ 50 depois de dois meses.', d: -25, p: { soc: 1, pla: 1 } }] },
 { id: 'c-curso-gratis', b: 'cafezal', tit: 'Curso gratuito na associação', txt: 'A associação do bairro abriu turma de Excel à noite. Grátis, 8 semanas.', op: [
   { t: 'Me inscrevo', r: 'Saiu sabendo PROCV e com certificado.', ef: { est: 6, net: 3, fel: -1 }, p: { pla: 1 } }, { t: 'Não tenho cabeça agora', r: 'Fica para a próxima.', ef: { fel: 1 } }] },
 { id: 'c-hora-extra', b: 'industrial', tit: 'Hora extra no sábado', txt: 'A fábrica precisa de gente no sábado. Hora extra paga 50% a mais. Só vale se você estiver empregado(a).', op: [
   { t: 'Topo', r: 'Mais dinheiro, menos descanso.', d: 260, ef: { sau: -4, rep: 2 }, x: { precisaEmprego: 1 } }, { t: 'Preciso descansar', r: 'Sábado de sofá.', ef: { sau: 3, fel: 2 } }] },
 { id: 'c-epi', b: 'industrial', tit: 'Sem bota de segurança', txt: 'A bota rasgou. O supervisor diz que a empresa troca, mas demora uma semana.', op: [
   { t: 'Espero a troca e aviso o técnico de segurança', r: 'Ficou uma semana no almoxarifado, mas inteiro(a).', ef: { rep: 2 }, p: { cau: 1 } }, { t: 'Compro uma de R$ 180', r: 'Resolvido no dia.', d: -180, p: { imp: 1 } }, { t: 'Trabalho assim mesmo', r: 'Torceu o pé na escada.', d: -90, ef: { sau: -10 }, p: { ris: 2 } }] },
 { id: 'c-sindicato', b: 'industrial', tit: 'Assembleia do sindicato', txt: 'O sindicato chama assembleia sobre o reajuste. Vai ter votação.', op: [
   { t: 'Vou e voto', r: 'Reajuste aprovado: 5% no salário de quem é CLT.', x: { reajuste: .05 }, ef: { net: 3 }, p: { soc: 1 } }, { t: 'Não vou', r: 'Ficou sabendo do resultado pelo grupo.', ef: {} }] },
 { id: 'c-vitrine', b: 'centro', tit: 'Vitrine do Centro', txt: 'Uma jaqueta linda, R$ 349 ou 10x de R$ 39,90 "sem juros".', c: 'parcelamento', op: [
   { t: 'Levo em 10x', r: 'A jaqueta é linda. A parcela vai te acompanhar por 10 meses.', x: { parcelar: { v: 399, n: 10 } }, ef: { fel: 4 }, p: { imp: 2 } }, { t: 'Levo à vista no Pix com 10% off', r: 'Pagou R$ 314 e acabou.', d: -314, ef: { fel: 4 }, p: { pla: 1 } }, { t: 'Volto amanhã se ainda quiser', r: 'No dia seguinte, a vontade passou.', ef: { fel: -1 }, p: { pou: 2 }, c: 'consumo' }] },
 { id: 'c-camelo', b: 'centro', tit: 'Carregador do camelô', txt: 'Carregador "original" por R$ 25. Na loja oficial custa R$ 140.', op: [
   { t: 'Compro o do camelô', r: 'Esquentou na primeira semana e estragou a bateria do celular.', d: -25, x: { defeito: 'bateria' }, p: { imp: 1, ris: 1 } }, { t: 'Compro o oficial', r: 'Caro, mas funciona.', d: -140, p: { cau: 1 } }, { t: 'Peço emprestado o da {amiga}', r: 'Ela empresta, mas quer de volta amanhã.', ef: { net: 1 } }] },
 { id: 'c-crediario', b: 'centro', tit: 'Crediário da loja', txt: 'A Lojas Vice Lar oferece crediário: geladeira nova em 18x de R$ 189. À vista: R$ 2.290.', c: 'juros', op: [
   { t: 'Faço o crediário', r: '18 x R$ 189 = R$ 3.402. Você pagou R$ 1.112 de juros.', x: { divida: { v: 3402, n: 18, nome: 'Crediário Vice Lar' } }, ef: { fel: 3 }, p: { imp: 1 } }, { t: 'Junto dinheiro e compro depois', r: 'Mais 6 meses com a geladeira velha.', p: { pou: 2, pla: 1 } }, { t: 'Compro uma usada na OLÉX', r: 'R$ 900, funcionando.', d: -900, p: { pla: 1 } }] },
 { id: 'c-cursinho', b: 'campus', tit: 'Cursinho popular', txt: 'O cursinho popular do campus abriu vagas para o Enem. R$ 50 por mês, aulas à noite.', c: 'enem', op: [
   { t: 'Me matriculo', r: 'Estudo garantido até a prova.', ef: { est: 8, fel: -2 }, x: { assinatura: { id: 'cursinho', nome: 'Cursinho popular', v: 50 } }, p: { pla: 2 } }, { t: 'Estudo sozinho(a) pelo celular', r: 'Videoaula grátis, quando dá.', ef: { est: 4 } }, { t: 'Não vou fazer Enem', r: 'Tudo bem, tem outros caminhos.', ef: {} }] },
 { id: 'c-republica', b: 'campus', tit: 'Festa da república', txt: 'Festa na república sexta. "Rateio" de R$ 40.', op: [
   { t: 'Vou', r: 'Conheceu metade do curso. A outra metade conheceu você.', d: -40, ef: { fel: 5, net: 5, sau: -3 }, p: { soc: 2 } }, { t: 'Fico estudando', r: 'Prova boa na segunda.', ef: { est: 4, fel: -2 } }] },
 { id: 'c-monitoria', b: 'campus', tit: 'Monitoria remunerada', txt: 'Um professor oferece monitoria com bolsa de R$ 400. Exige estar estudando e ter nota boa.', op: [
   { t: 'Quero', r: 'Bolsa de R$ 400 por alguns meses e uma carta de recomendação.', x: { requer: { estudando: 1 }, renda: { nome: 'Bolsa monitoria', v: 400, meses: 6 } }, ef: { est: 4, rep: 4 } }, { t: 'Não tenho tempo', r: 'Passou para outro.', ef: {} }] },
 { id: 'c-gerente', b: 'financeiro', tit: 'Seu gerente ligou', txt: '"Temos um título de capitalização especial para você, R$ 100 por mês. Ajuda a guardar dinheiro!"', c: 'cdb', op: [
   { t: 'Aceito', r: 'Título de capitalização devolve menos do que você pôs se sair antes. Não é investimento.', x: { assinatura: { id: 'capitaliza', nome: 'Título de capitalização', v: 100 } }, p: { soc: 1 } }, { t: 'Prefiro um CDB de liquidez diária', r: 'Rende mais e você saca quando quiser.', x: { investir: 100 }, p: { pla: 2, pou: 1 } }, { t: 'Não, obrigado', r: 'Desligou educadamente.', ef: {} }] },
 { id: 'c-limite', b: 'financeiro', tit: 'Aumento de limite', txt: 'O banco aumentou seu limite do cartão sem você pedir. Agora é o dobro.', c: 'score', op: [
   { t: 'Ótimo, mais poder de compra', r: 'Limite não é renda. Cuidado.', x: { limite: 2 }, p: { imp: 1 } }, { t: 'Peço para voltar ao limite antigo', r: 'Menos tentação.', p: { cau: 2, pla: 1 } }] },
 { id: 'c-consorcio', b: 'financeiro', tit: 'Consórcio de moto', txt: 'Consórcio de moto, R$ 280 por mês por 60 meses. "Você pode ser sorteado já no mês que vem!"', op: [
   { t: 'Entro', r: 'Você paga R$ 280 por mês e espera a sorte.', x: { assinatura: { id: 'consorcio', nome: 'Consórcio de moto', v: 280 } }, p: { ris: 1 } }, { t: 'Não agora', r: 'Fica para quando sobrar dinheiro.', p: { cau: 1 } }] },
 { id: 'c-condominio', b: 'jardim', tit: 'Taxa extra do condomínio', txt: 'O condomínio aprovou obra no telhado. Taxa extra de R$ 220 para quem mora em apartamento.', op: [
   { t: 'Pago', r: 'Telhado novo, conta menor.', d: -220, x: { soMoradia: ['apto', 'financiado'] } }] },
 { id: 'c-escola', b: 'jardim', tit: 'Escola particular', txt: 'Os vizinhos colocaram os filhos numa escola particular de R$ 1.200. Se você tem filhos, a pressão chega.', op: [
   { t: 'Matriculo meu filho também', r: 'Mais R$ 1.200 por mês, por anos.', x: { requer: { filhos: 1 }, assinatura: { id: 'escola', nome: 'Escola particular', v: 1200 } }, p: { soc: 2 } }, { t: 'Escola pública boa resolve', r: 'A escola estadual do bairro tem nota boa no Ideb.', p: { pla: 1 } }] },
 { id: 'c-pet', b: 'jardim', tit: 'Um cachorro na porta', txt: 'Um vira-lata caramelo segue você até em casa.', op: [
   { t: 'Adoto', r: 'Ração, vacina e muito amor: R$ 120 por mês.', ef: { fel: 8 }, x: { assinatura: { id: 'pet', nome: 'Cachorro (ração e vacina)', v: 120 } }, p: { soc: 1 } }, { t: 'Levo para a ONG', r: 'Ele foi adotado por uma família.', ef: { fel: 2 } }] },
 { id: 'c-cowork', b: 'criativo', tit: 'Mesa no coworking', txt: 'Mesa fixa no coworking da Vila Café: R$ 350 por mês, café incluso, muita gente interessante.', op: [
   { t: 'Alugo', r: 'Contatos novos toda semana.', ef: { net: 8 }, x: { assinatura: { id: 'cowork', nome: 'Coworking', v: 350 } }, p: { emp: 2 } }, { t: 'Trabalho de casa', r: 'Silêncio e economia.', p: { pou: 1 } }] },
 { id: 'c-foodtruck', b: 'criativo', tit: 'Food truck à venda', txt: 'Um food truck equipado por R$ 18 mil. O dono diz que fatura R$ 6 mil por mês.', c: 'mei', op: [
   { t: 'Compro com empréstimo', r: 'Agora você é dono(a) de um food truck e de uma dívida.', x: { emprestimo: 18000, negocio: { nome: 'Food truck', renda: 2200 } }, p: { emp: 2, ris: 2 } }, { t: 'Peço para ver as notas fiscais antes', r: 'O faturamento real era metade. Você desistiu a tempo.', ef: { est: 2 }, p: { pla: 2 } }, { t: 'Não é para mim', r: 'Segue o baile.', p: { cau: 1 } }] },
 { id: 'c-farol', b: 'orla', tit: 'Fim de semana na Orla', txt: 'A turma vai passar o fim de semana na pousada do Farol. R$ 480 por pessoa.', op: [
   { t: 'Vou no Pix', r: 'Três dias que você vai lembrar por anos.', d: -480, ef: { fel: 10 }, p: { soc: 1 } }, { t: 'Vou no cartão em 3x', r: 'A lembrança fica. A parcela também.', x: { parcelar: { v: 480, n: 3 } }, ef: { fel: 10 }, p: { imp: 1, soc: 1 } }, { t: 'Fico, estou juntando', r: 'Viu as fotos no Flashgram.', ef: { fel: -4 }, p: { pou: 2 } }] },
 { id: 'c-aposentar', b: 'orla', tit: 'Conversa com o seu Zé do Farol', txt: '"Trabalhei 35 anos e me aposentei com um salário mínimo. Se eu pudesse voltar, guardava desde os 20."', c: 'juros', op: [
   { t: 'Começo a investir todo mês', r: 'R$ 150 por mês num CDB, automático.', x: { aporte: 150 }, p: { pou: 2, pla: 1 } }, { t: 'Ainda sou novo(a) para isso', r: 'O tempo é o maior aliado dos juros compostos.', ef: {} }] },
],
vida: [
 { id: 'v-filho-amigo', tit: '{amigo} vai ser pai', txt: '{amigo} mandou foto do ultrassom no grupo. "Chá de bebê sábado, traz fralda!"', c: 'filhos', op: [
   { t: 'Levo um pacote de fraldas (R$ 70)', r: 'Ele ficou emocionado.', d: -70, ef: { net: 3, fel: 2 }, p: { soc: 1 } }, { t: 'Mando um Pix de R$ 30', r: 'Ajudou.', d: -30, ef: { net: 1 } }, { t: 'Não vou', r: 'Ele reparou.', ef: { net: -3 } }] },
 { id: 'v-casamento', tit: 'Convite de casamento', txt: '{amiga} vai casar e chamou você para ser padrinho/madrinha. Roupa, presente e despedida: uns R$ 600.', op: [
   { t: 'Aceito, claro', r: 'Chorou no altar. Não era nem seu casamento.', d: -600, ef: { fel: 6, net: 5 }, p: { soc: 2 } }, { t: 'Vou só como convidado(a)', r: 'Presente da lista: R$ 150.', d: -150, ef: { fel: 3 } }] },
 { id: 'v-crush', tit: 'Mensagem de {crush}', txt: '"Tá fazendo o que sábado?"', op: [
   { t: 'Chamo para um açaí', r: 'Conversaram três horas.', d: -45, ef: { fel: 6 }, x: { relacao: 'namorando' }, p: { soc: 1 } }, { t: 'Estou focado(a) em mim agora', r: 'Respondeu com figurinha.', ef: { fel: -1, est: 2 } }] },
 { id: 'v-aniversario', tit: 'Seu aniversário', txt: 'Mais um ano. Seus amigos querem saber se vai ter churrasco.', op: [
   { t: 'Faço churrasco em casa (R$ 300)', r: 'Casa cheia, pia cheia.', d: -300, ef: { fel: 7, net: 4 }, p: { soc: 2 } }, { t: 'Bolo com a família', r: 'Simples e bom.', d: -60, ef: { fel: 4 } }, { t: 'Passo em branco', r: 'Recebeu 47 "parabéns" no zap.', ef: { fel: 1 } }] },
 { id: 'v-mae', tit: 'Sua mãe ligou', txt: 'A geladeira de casa queimou. Ela não pediu nada, mas você ouviu a voz dela.', op: [
   { t: 'Ajudo com R$ 500', r: 'Ela agradeceu chorando.', d: -500, ef: { fel: 4 }, p: { soc: 2 } }, { t: 'Ajudo com R$ 200', r: 'Ela juntou com o resto.', d: -200, ef: { fel: 2 }, p: { soc: 1 } }, { t: 'Agora não consigo', r: 'Ela entendeu. Você ficou mal.', ef: { fel: -4 } }] },
 { id: 'v-academia', tit: 'Academia do bairro', txt: 'Plano anual da academia por R$ 89 por mês. Mensal sai R$ 129.', op: [
   { t: 'Plano anual', r: 'Foi 3 semanas. A cobrança foi 12 meses.', x: { assinatura: { id: 'academia', nome: 'Academia (anual)', v: 89 } }, ef: { sau: 5 }, p: { imp: 1 } }, { t: 'Corro na praça de graça', r: 'Saúde em dia.', ef: { sau: 6 }, p: { pou: 1 } }, { t: 'Agora não', r: 'Fica para segunda-feira.', ef: {} }] },
 { id: 'v-terapia', tit: 'Cansaço', txt: 'Você anda dormindo mal e irritado(a). {amiga} sugere procurar ajuda.', op: [
   { t: 'Procuro o CAPS / UBS (gratuito)', r: 'Conseguiu acompanhamento pelo SUS.', ef: { sau: 6, fel: 4 }, p: { pla: 1 } }, { t: 'Terapia particular R$ 160 por mês', r: 'Ajuda muito.', x: { assinatura: { id: 'terapia', nome: 'Terapia', v: 160 } }, ef: { sau: 8, fel: 6 } }, { t: 'Vai passar', r: 'Não passou.', ef: { sau: -5, fel: -4 } }] },
 { id: 'v-filho-outro', tit: 'Notícia no grupo da turma', txt: '{outro} contou no grupo que vai ter um filho. Todo mundo mandando figurinha.', op: [
   { t: 'Mando parabéns e um presente (R$ 50)', r: 'Rede de apoio importa.', d: -50, ef: { net: 2, fel: 1 } }, { t: 'Só parabéns', r: 'Já é alguma coisa.', ef: { net: 1 } }] },
 { id: 'v-churras', tit: 'Churrasco da firma', txt: 'O pessoal do trabalho marcou churrasco. Cota de R$ 60.', op: [
   { t: 'Vou', r: 'Conversou com o chefe sobre futebol. Ponto pra você.', d: -60, ef: { net: 4, rep: 2, fel: 3 } }, { t: 'Não vou', r: 'Ficou de fora das fotos.', ef: { net: -1 } }] },
],
familia: [
 { id: 'f-morar', tit: 'Morar junto?', txt: 'Vocês estão juntos há um tempo. {crush} pergunta: "e se a gente morasse junto?"', op: [
   { t: 'Vamos casar no civil e morar junto', r: 'Casamento simples no cartório (R$ 450). A renda e as contas agora são da casa.', d: -450, x: { relacao: 'casado' }, ef: { fel: 8 }, p: { soc: 1 } }, { t: 'Ainda não', r: 'Cada um no seu canto por enquanto.', ef: { fel: -2 }, p: { cau: 1 } }] },
 { id: 'f-filho', tit: 'Filhos?', txt: 'A conversa apareceu no jantar: "você quer ter filhos? Quando?"', c: 'filhos', op: [
   { t: 'Quero agora', r: 'Daqui a nove meses, a vida muda. Em média R$ 950 por mês.', x: { filho: 1 }, ef: { fel: 8, sau: -3 }, p: { soc: 1 } }, { t: 'Daqui uns anos, com reserva', r: 'Planejar ajuda muito.', p: { pla: 2 } }, { t: 'Não quero ter filhos', r: 'Decisão válida e sua.', p: { pla: 1 } }] },
 { id: 'f-surpresa', tit: 'Notícia inesperada', txt: 'O teste deu positivo. Ninguém estava planejando.', c: 'filhos', op: [
   { t: 'Vamos encarar juntos', r: 'Medo e alegria misturados. Mais R$ 950 por mês.', x: { filho: 1, requer: { relacao: 1 } }, ef: { fel: 4, sau: -4 } }] },
 { id: 'f-casamento-festa', tit: 'Festa de casamento', txt: 'Família quer festa para 150 pessoas: R$ 28 mil. Ou cartório e almoço: R$ 1.500.', op: [
   { t: 'Festa, faço empréstimo', r: 'A festa durou uma noite. O empréstimo, três anos.', x: { emprestimo: 28000, requer: { relacao: 1 } }, ef: { fel: 10 }, p: { soc: 2, imp: 2 } }, { t: 'Cartório e almoço', r: 'Simples, lindo e pago.', d: -1500, x: { requer: { relacao: 1 } }, ef: { fel: 6 }, p: { pla: 2 } }] },
 { id: 'f-creche', tit: 'Vaga na creche', txt: 'Saiu a vaga na creche municipal! Mas só para quem tem filho, e é no meio do expediente.', op: [
   { t: 'Aceito a vaga', r: 'Economiza R$ 400 por mês com creche.', x: { requer: { filhos: 1 }, renda: { nome: 'Economia com creche municipal', v: 400, meses: 12 } }, ef: { fel: 3 } }] },
 { id: 'f-separa', tit: 'Briga feia', txt: 'Dinheiro virou assunto de toda discussão em casa.', op: [
   { t: 'Sentamos e fazemos orçamento juntos', r: 'Planilha na geladeira. Menos briga.', ef: { fel: 3 }, p: { pla: 2 }, c: 'orcamento' }, { t: 'Cada um cuida do seu', r: 'Funcionou mais ou menos.', ef: { fel: -2 } }, { t: 'Separação', r: 'Divisão das coisas e um recomeço caro.', d: -1200, x: { relacao: 'solteiro' }, ef: { fel: -10 } }] },
],
imprevisto: [
 { id: 'i-dente', tit: 'Dor de dente', txt: 'Canal: R$ 900 no particular. No SUS, fila de 3 meses.', op: [
   { t: 'Pago o particular', r: 'Resolvido em uma semana.', d: -900, ef: { sau: 4 }, x: { coberturaPlano: 1 } }, { t: 'Espero o SUS', r: 'Três meses de remédio para dor.', ef: { sau: -8, fel: -4 } }] },
 { id: 'i-celular', tit: 'O celular caiu', txt: 'Tela trincada. Troca: R$ 450.', op: [
   { t: 'Troco a tela', r: 'Novo de novo.', d: -450, x: { conserto: 1 } }, { t: 'Uso trincado mesmo', r: 'Ponta do dedo sofrendo.', x: { defeito: 'trinca' }, ef: { fel: -2 } }] },
 { id: 'i-hospital', tit: 'Pronto-socorro', txt: 'Uma virose forte. Exames e remédios: R$ 680 se não tiver plano.', op: [
   { t: 'Vou ao particular', r: 'Atendido em 1 hora.', d: -680, ef: { sau: 6 }, x: { coberturaPlano: 1 } }, { t: 'UPA do SUS', r: 'Esperou 5 horas, foi bem atendido(a).', ef: { sau: 3, fel: -2 } }] },
 { id: 'i-moto', tit: 'Pneu furado e corrente', txt: 'Bicicleta/moto quebrou no caminho do trabalho. Conserto R$ 260.', op: [
   { t: 'Conserto', r: 'Chegou atrasado(a), mas chegou.', d: -260, ef: { rep: -1 } }] },
 { id: 'i-geladeira', tit: 'A geladeira parou', txt: 'Tudo descongelando. Conserto R$ 380 ou nova R$ 2.300.', op: [
   { t: 'Conserto', r: 'Mais uns anos de vida pra ela.', d: -380 }, { t: 'Compro nova em 12x', r: 'Parcela de R$ 230 todo mês.', x: { parcelar: { v: 2760, n: 12 } }, p: { imp: 1 } }] },
 { id: 'i-enchente', tit: 'Chuva forte', txt: 'A chuva alagou a rua e entrou água em casa.', op: [
   { t: 'Limpo e perco o que molhou', r: 'Perdeu móveis e uma semana de paz.', d: -700, ef: { fel: -5 } }] },
 { id: 'i-multa', tit: 'Multa', txt: 'Uma multa de trânsito de R$ 195 chegou pelo correio.', op: [
   { t: 'Pago com desconto de 40% no app', r: 'Pagou R$ 117.', d: -117, p: { pla: 1 } }, { t: 'Deixo para depois', r: 'Virou dívida ativa com juros.', d: -260 }] },
 { id: 'i-demissao', tit: 'Corte na empresa', txt: 'A empresa vai demitir 20% da equipe. Seu nome está na lista.', c: 'seguro', op: [
   { t: 'Recebo a rescisão e procuro outra vaga', r: 'Rescisão, FGTS e, se tiver 12 meses de CLT, seguro-desemprego.', x: { demitir: 1 }, ef: { fel: -8 } }] },
 { id: 'i-roubo', tit: 'Celular roubado', txt: 'Na saída do ônibus, levaram seu celular. Você está com o reserva antigo.', op: [
   { t: 'Bloqueio o banco e faço B.O.', r: 'Conseguiu bloquear tudo a tempo.', ef: { fel: -6 }, p: { pla: 1 } }, { t: 'Deixo para amanhã', r: 'Fizeram 3 Pix de madrugada.', d: -800, ef: { fel: -8 }, x: { golpe: 1 } }] },
],
banco: [
 { id: 'b-cartao', tit: 'Cartão de crédito aprovado', txt: 'O Banco Capivara aprovou um cartão com limite de R$ 800. Anuidade grátis no 1º ano.', c: 'rotativo', op: [
   { t: 'Aceito e uso com cuidado', r: 'Limite liberado. Lembre: pague sempre o total da fatura.', x: { cartao: 800 }, p: { pla: 1 } }, { t: 'Não quero cartão agora', r: 'Débito e Pix resolvem.', p: { cau: 2 } }] },
 { id: 'b-emprestimo', tit: 'Empréstimo pré-aprovado', txt: '"Você tem R$ 3.000 pré-aprovados! Cai na conta agora." Juros de 6,5% ao mês, 12 parcelas.', c: 'emprestimo', op: [
   { t: 'Pego', r: '12 x R$ 367 = R$ 4.404. Você pagará R$ 1.404 de juros.', x: { emprestimo: 3000 }, p: { imp: 1, ris: 1 } }, { t: 'Não preciso', r: 'Dinheiro emprestado não é dinheiro seu.', p: { pla: 1 } }] },
 { id: 'b-renegocia', tit: 'Feirão Limpa Nome', txt: 'Feirão de renegociação: dívidas com até 90% de desconto à vista ou parceladas.', c: 'nomesujo', op: [
   { t: 'Renegocio minhas dívidas', r: 'Desconto aplicado. Score volta a subir aos poucos.', x: { renegociar: 1 }, p: { pla: 2 } }, { t: 'Não tenho dívida', r: 'Ótimo.', ef: {} }] },
 { id: 'b-cdb', tit: 'CDB 110% do CDI', txt: 'Um banco digital oferece CDB de 110% do CDI com liquidez diária.', c: 'cdb', op: [
   { t: 'Invisto R$ 300', r: 'Rendendo todo mês.', x: { investir: 300 }, p: { pou: 2 } }, { t: 'Invisto R$ 1.000', r: 'Rendendo todo mês.', x: { investir: 1000 }, p: { pou: 2 } }, { t: 'Agora não', r: 'Fica pra depois.', ef: {} }] },
 { id: 'b-cripto', tit: 'Moeda nova', txt: 'Um grupo jura que a moeda $VICE vai subir 1.000%.', c: 'golpe', op: [
   { t: 'Coloco R$ 500', r: 'Subiu 40% numa semana. Depois o site sumiu.', d: -500, x: { golpe: 1 }, p: { ris: 3 } }, { t: 'Pesquiso antes', r: 'Era pirâmide. Você saiu do grupo.', x: { evitou: 1 }, p: { pla: 2 } }] },
 { id: 'b-pix-parcelado', tit: 'Pix parcelado', txt: 'O app do banco oferece "Pix parcelado": pague um boleto em 6x com 5,9% ao mês.', c: 'juros', op: [
   { t: 'Uso para pagar as contas do mês', r: 'Resolveu agora. Daqui a 6 meses, mais caro.', x: { emprestimo: 1000 }, p: { imp: 1 } }, { t: 'Corto gastos em vez disso', r: 'Mês apertado, mas sem dívida.', ef: { fel: -2 }, p: { pou: 1, pla: 1 } }] },
],
golpe: [
 { id: 'g-falsa-loja', tit: 'Promoção imperdível', txt: 'Anúncio no Flashgram: tênis de R$ 700 por R$ 129, "últimas unidades", só Pix.', c: 'golpe', op: [
   { t: 'Compro', r: 'A loja sumiu. O Pix não volta.', d: -129, x: { golpe: 1 }, p: { imp: 2 } }, { t: 'Pesquiso o CNPJ e a reputação', r: 'Site criado há 3 dias. Golpe evitado.', x: { evitou: 1 }, p: { pla: 2 } }] },
 { id: 'g-falso-banco', tit: 'Ligação do "banco"', txt: '"Aqui é da central do seu banco. Detectamos compra suspeita. Confirme o código que chegou por SMS."', c: 'golpe', op: [
   { t: 'Passo o código', r: 'Clonaram seu zap e pediram dinheiro para seus contatos.', d: -600, x: { golpe: 1 }, ef: { rep: -4 } }, { t: 'Desligo e ligo no número do cartão', r: 'O banco nunca tinha ligado. Golpe evitado.', x: { evitou: 1 }, p: { pla: 1 } }] },
 { id: 'g-vaga-falsa', tit: 'Vaga de emprego no zap', txt: '"Trabalhe curtindo vídeos e ganhe R$ 300 por dia. Pague R$ 80 de cadastro."', c: 'golpe', op: [
   { t: 'Pago o cadastro', r: 'Nunca teve trabalho nenhum.', d: -80, x: { golpe: 1 }, p: { ris: 1, imp: 1 } }, { t: 'Denuncio e bloqueio', r: 'Empresa séria não cobra para você trabalhar.', x: { evitou: 1 } }] },
 { id: 'g-olx', tit: 'Venda na OLÉX', txt: 'Você anunciou um videogame. O comprador manda "comprovante" de Pix e pede para enviar logo.', c: 'golpe', op: [
   { t: 'Envio', r: 'O comprovante era falso.', d: -900, x: { golpe: 1 } }, { t: 'Confiro no app do banco antes', r: 'Não tinha caído nada. Golpe evitado.', x: { evitou: 1 }, p: { pla: 1 } }] },
 { id: 'g-parente', tit: '"Mãe, troquei de número"', txt: 'Um número novo com a foto do seu irmão: "preciso de R$ 450 pra pagar um boleto, te devolvo hoje".', c: 'golpe', op: [
   { t: 'Mando', r: 'Seu irmão estava dormindo. Não era ele.', d: -450, x: { golpe: 1 } }, { t: 'Ligo para o número antigo', r: 'Ele atendeu. Golpe evitado.', x: { evitou: 1 }, p: { pla: 1 } }] },
],
social: [
 { id: 's-viral', tit: 'Vídeo viralizou', txt: 'Um vídeo seu passou de 200 mil visualizações. Chegaram 3 mil seguidores.', c: 'creator', op: [
   { t: 'Aproveito e posto todo dia', r: 'O algoritmo gostou. Você está exausto(a).', x: { seguidores: 4000, creator: 1 }, ef: { sau: -4, fel: 3 }, p: { emp: 1 } }, { t: 'Curto o momento', r: 'Ganhou seguidores e paz.', x: { seguidores: 2500 } }] },
 { id: 's-publi', tit: 'Proposta de publi', txt: 'Uma marca de energético quer um vídeo seu por R$ 600. Você nem gosta do produto.', c: 'creator', op: [
   { t: 'Faço e aviso que é publi', r: 'Transparência mantém o público.', d: 600, x: { rendaCreator: 600 }, ef: { rep: 1 }, p: { emp: 1 } }, { t: 'Faço sem avisar', r: 'Seguidores perceberam. Choveu crítica.', d: 600, x: { rendaCreator: 600, seguidores: -800 }, ef: { rep: -6 } }, { t: 'Recuso', r: 'Coerência também é marca.', ef: { rep: 3 } }] },
 { id: 's-hate', tit: 'Comentário maldoso', txt: 'Um perfil fake começou a atacar você nos comentários.', op: [
   { t: 'Bloqueio e sigo a vida', r: 'Melhor coisa.', ef: { fel: -1 }, p: { pla: 1 } }, { t: 'Respondo à altura', r: 'Virou treta pública.', ef: { fel: -5, rep: -3 }, x: { seguidores: 300 }, p: { imp: 1 } }] },
 { id: 's-curso-creator', tit: 'Curso "Seja Influencer"', txt: 'Um guru promete 100 mil seguidores em 30 dias. R$ 997 ou 12x.', op: [
   { t: 'Compro em 12x', r: 'Era um PDF de 40 páginas.', x: { parcelar: { v: 1200, n: 12 } }, p: { imp: 2, ris: 1 } }, { t: 'Aprendo de graça com tutoriais', r: 'Conteúdo bom existe de graça.', ef: { est: 3 }, p: { pla: 1 } }] },
 { id: 's-algoritmo', tit: 'O algoritmo mudou', txt: 'Seu alcance caiu 70% de um dia para o outro.', c: 'creator', op: [
   { t: 'Diversifico: faço freela também', r: 'Renda variável precisa de plano B.', ef: { est: 2 }, p: { pla: 2 } }, { t: 'Compro seguidores (R$ 150)', r: 'Seguidores fantasmas. Engajamento despencou.', d: -150, x: { seguidores: 2000 }, ef: { rep: -5 }, p: { imp: 1 } }] },
],
empreender: [
 { id: 'e-mei', tit: 'Abrir MEI', txt: 'Você está fazendo bicos. Abrir um MEI custa zero e o DAS é cerca de R$ 81 por mês.', c: 'mei', op: [
   { t: 'Abro meu MEI', r: 'CNPJ na mão, nota fiscal e INSS garantidos.', x: { mei: 1 }, ef: { rep: 3 }, p: { emp: 2, pla: 1 } }, { t: 'Continuo informal', r: 'Sem nota, sem INSS, sem cliente grande.', ef: {} }] },
 { id: 'e-brecho', tit: 'Brechó online', txt: 'Você podia vender roupas usadas da família e dos vizinhos no Flashgram.', op: [
   { t: 'Começo com R$ 200 de estoque', r: 'Vendeu tudo em 3 semanas. Lucro de R$ 180.', d: -20, x: { negocio: { nome: 'Brechó online', renda: 250 } }, ef: { net: 3 }, p: { emp: 2 } }, { t: 'Não tenho tempo', r: 'Ok.', ef: {} }] },
 { id: 'e-socio', tit: 'Proposta de sociedade', txt: '{amigo} quer abrir uma hamburgueria e precisa de R$ 5 mil seus. "Sem contrato, é amizade."', op: [
   { t: 'Entro sem contrato', r: 'Seis meses depois, ele fechou e ninguém sabe do dinheiro.', d: -5000, ef: { net: -4 }, p: { ris: 2, soc: 1 } }, { t: 'Entro com contrato e plano de negócio', r: 'Sociedade formalizada. Renda extra pequena e estável.', d: -5000, x: { negocio: { nome: 'Hamburgueria (sócio)', renda: 450 } }, p: { emp: 2, pla: 2 } }, { t: 'Não entro', r: 'A amizade segue.', p: { cau: 1 } }] },
],
aposta: [
 { id: 'a-bet', tit: 'Apostou!', txt: 'Um influencer famoso posta: "ganhei R$ 8 mil hoje no Apostou!". Primeiro depósito com bônus.', c: 'aposta', op: [
   { t: 'Deposito R$ 100 "só para testar"', r: 'Ganhou R$ 60 no primeiro dia. Depois perdeu R$ 340 tentando recuperar.', d: -340, x: { aposta: 340 }, ef: { fel: -4 }, p: { ris: 2, imp: 2 } }, { t: 'Não aposto', r: 'A casa sempre ganha. Você também, nessa.', ef: { fel: 1 }, p: { cau: 2 } }] },
],
};
// eventos que o mestre pode disparar (economia e situações) — também sorteados no modo automático
export const EVENTOS_MESTRE = [
  { id: 'm-inflacao', tit: 'Inflação disparou', txt: 'Mercado, luz e aluguel subiram de uma vez.', econ: { inflacao: 1.2 } },
  { id: 'm-selic-sobe', tit: 'Banco Central sobe a Selic', txt: 'Empréstimo mais caro, investimento rende mais.', econ: { selic: 2 } },
  { id: 'm-selic-cai', tit: 'Banco Central corta a Selic', txt: 'Crédito mais barato, renda fixa rende menos.', econ: { selic: -2 } },
  { id: 'm-crise', tit: 'Crise econômica', txt: 'Empresas cortando vagas. Quem tem reserva dorme melhor.', econ: { cenario: 'crise' } },
  { id: 'm-boom', tit: 'Economia aquecida', txt: 'Muitas vagas abertas e comércio cheio.', econ: { cenario: 'boom' } },
  { id: 'm-black', tit: 'Black Friday', txt: 'Descontos em todas as lojas do celular. Cuidado com a "Black Fraude".', econ: { cenario: 'blackfriday', desconto: .3 } },
  { id: 'm-normal', tit: 'Economia estável', txt: 'As coisas voltaram ao normal.', econ: { cenario: 'normal', desconto: 0 } },
];
