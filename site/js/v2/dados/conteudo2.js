// Conteúdo fixo da v2: economia, conceitos, perguntas de perfil, abertura, vagas e cursos.
export const SM = 1518; // salário mínimo de referência (R$)
export const ECON_PADRAO = { inflacao: 0.4, selic: 14.25, cenario: 'normal', desconto: 0, desemprego: 0.03 };
export const CENARIOS = {
  normal: { nome: 'Normal', txt: 'Economia andando de lado.' },
  crise: { nome: 'Crise', txt: 'Demissões em alta, vendas caindo, crédito mais caro.' },
  boom: { nome: 'Aquecida', txt: 'Muita vaga aberta, comércio vendendo, salários subindo um pouco.' },
  blackfriday: { nome: 'Black Friday', txt: 'Lojas com desconto e propaganda em todo lugar.' },
};
// custos mensais base (multiplicados pelo índice de inflação acumulada e pelo bairro)
export const MORADIAS = {
  pais: { nome: 'Casa dos pais', custo: 300, txt: 'Ajuda em casa com R$ 300 e divide o quarto com o irmão.', fel: -1 },
  republica: { nome: 'República no Campus', custo: 520, txt: 'Quarto dividido com mais três. Barato, barulhento.', fel: 0 },
  kitnet: { nome: 'Kitnet alugada', custo: 900, txt: 'Seu canto. Aluguel, água e condomínio pequeno.', fel: 2 },
  apto: { nome: 'Apartamento alugado', custo: 1450, txt: 'Dois quartos, condomínio e garagem.', fel: 3 },
  financiado: { nome: 'Apartamento financiado', custo: 1650, txt: 'Parcela do financiamento de 30 anos. Cada parcela vira patrimônio.', fel: 3 },
};
export const CONTAS = [
  { id: 'mercado', nome: 'Mercado', base: 420, porPessoa: 330 },
  { id: 'luz', nome: 'Energia (Vice Luz)', base: 95 },
  { id: 'internet', nome: 'Internet fibra', base: 99 },
  { id: 'celular', nome: 'Plano do celular', base: 45 },
  { id: 'transporte', nome: 'Transporte (ônibus)', base: 230 },
];
export const CUSTO_FILHO = 950; // fralda, creche, remédio, roupa (média)
export const CONCEITOS = {
  orcamento: { t: 'Orçamento', x: 'Anotar quanto entra e quanto sai no mês. Sem isso, o dinheiro "some" e você nem sabe onde.' },
  reserva: { t: 'Reserva de emergência', x: 'Dinheiro guardado para imprevisto, de 3 a 6 meses do seu custo de vida, num lugar que dá para sacar no mesmo dia.' },
  juros: { t: 'Juros compostos', x: 'Juros sobre juros. Trabalham a seu favor quando você investe e contra você quando deve. 14% ao mês viram mais de 380% ao ano.' },
  rotativo: { t: 'Rotativo do cartão', x: 'Quando você paga menos que o total da fatura, o resto vira dívida com um dos maiores juros do país. Pagar o mínimo é a armadilha.' },
  parcelamento: { t: 'Parcelamento', x: 'Dividir parece barato, mas as parcelas somam e travam a renda dos próximos meses. "Sem juros" muitas vezes já tem o juro embutido no preço.' },
  score: { t: 'Score de crédito', x: 'Nota de 0 a 1000 que os bancos usam para decidir se emprestam e com qual juro. Sobe pagando em dia; cai com atraso.' },
  nomesujo: { t: 'Nome negativado', x: 'Dívida atrasada vai para o cadastro de inadimplentes. Fica difícil conseguir cartão, crediário e até alugar imóvel.' },
  emprestimo: { t: 'Empréstimo pessoal', x: 'Dinheiro na hora, pago em parcelas com juros. Olhe sempre o CET (custo efetivo total), não só a parcela.' },
  poupanca: { t: 'Poupança', x: 'Simples e segura, mas rende pouco: cerca de 0,5% ao mês. Muitas vezes perde para a inflação.' },
  cdb: { t: 'CDB e Tesouro Selic', x: 'Investimentos de renda fixa que seguem a taxa Selic. Rendem mais que a poupança, com Imposto de Renda sobre o lucro.' },
  inflacao: { t: 'Inflação', x: 'Os preços sobem com o tempo. Se seu salário e seus investimentos não acompanham, você fica mais pobre sem perceber.' },
  selic: { t: 'Taxa Selic', x: 'Juro básico do país, definido pelo Banco Central. Quando sobe, empréstimo fica mais caro e investimento rende mais.' },
  clt: { t: 'CLT', x: 'Carteira assinada: férias, 13º, FGTS, INSS e seguro-desemprego. O salário vem com descontos.' },
  pj: { t: 'PJ', x: 'Você presta serviço como empresa. Ganha mais no bruto, mas sem férias, 13º ou FGTS. Precisa guardar para os meses ruins.' },
  mei: { t: 'MEI', x: 'Microempreendedor Individual. Paga uma guia mensal (DAS) de cerca de R$ 80 e ganha CNPJ, nota fiscal e INSS.' },
  estagio: { t: 'Estágio', x: 'Vaga para quem está estudando. Paga bolsa (não salário), sem carteira assinada, mas abre portas.' },
  aprendiz: { t: 'Jovem Aprendiz', x: 'Contrato de 14 a 24 anos com carteira assinada, meio período, junto com um curso.' },
  inss: { t: 'INSS e IR na fonte', x: 'Descontos do salário CLT. O INSS garante aposentadoria e auxílios. Desde 2026, quem ganha até R$ 5 mil por mês não paga Imposto de Renda.' },
  seguro: { t: 'Seguro-desemprego', x: 'Quem é demitido sem justa causa depois de pelo menos 12 meses de CLT recebe algumas parcelas enquanto procura outro emprego.' },
  enem: { t: 'Enem', x: 'Prova nacional usada para entrar na faculdade pelo SiSU, ProUni e FIES. Quanto mais você estuda, maior a nota.' },
  sisu: { t: 'SiSU', x: 'Usa a nota do Enem para vagas em universidades públicas. Cada curso tem uma nota de corte; passou dela, a vaga é sua. Não tem mensalidade.' },
  prouni: { t: 'ProUni', x: 'Bolsas em faculdades particulares. Integral para renda familiar até 1,5 salário mínimo por pessoa; parcial (50%) até 3.' },
  fies: { t: 'FIES', x: 'Financiamento estudantil do governo. Você estuda agora e paga depois de formado, em parcelas, com juro baixo. Ainda é dívida.' },
  particular: { t: 'Faculdade particular', x: 'Mensalidade + matrícula. O "desconto de 50%" costuma valer só para o primeiro semestre: leia o contrato.' },
  ead: { t: 'EAD', x: 'Ensino a distância. Mais barato e flexível, exige disciplina. O diploma vale igual.' },
  tecnico: { t: 'Curso técnico', x: 'Curso de 1 a 2 anos, focado em profissão. Muitos são gratuitos e aumentam o salário rápido.' },
  imposto: { t: 'Imposto de Renda', x: 'Quem ganha acima da faixa de isenção declara uma vez por ano. Renda de freela e de redes sociais também conta.' },
  importacao: { t: 'Taxa de importação', x: 'Compras do exterior pagam imposto de importação e ICMS. Aquele produto de R$ 100 chega custando bem mais.' },
  golpe: { t: 'Golpes digitais', x: 'Loja com preço bom demais, link no zap, "pague por fora", falso funcionário do banco. Desconfie de pressa e de Pix para desconhecido.' },
  aposta: { t: 'Apostas', x: 'Casas de aposta são desenhadas para a banca ganhar no longo prazo. Não é renda, não é investimento, e pode viciar.' },
  filhos: { t: 'Custo de um filho', x: 'Fralda, creche, roupa, remédio e tempo. Em média, cerca de R$ 1.000 por mês nos primeiros anos.' },
  financiamento: { t: 'Financiamento imobiliário', x: 'Precisa de entrada (cerca de 20%) e dura até 30 anos. No fim você paga bem mais que o preço do imóvel, mas o imóvel é seu.' },
  aluguel: { t: 'Aluguel', x: 'Não vira patrimônio, mas dá mobilidade. A regra de bolso: aluguel até 30% da renda.' },
  creator: { t: 'Renda de criador de conteúdo', x: 'Publi e parceria pagam bem em alguns meses e nada em outros. Algoritmo muda. Trate como renda variável.' },
  consumo: { t: 'Compra por impulso', x: 'Promoção relâmpago, contador regressivo, "só hoje". A técnica mais simples: esperar 24 horas antes de comprar.' },
};
// perfis (pontuação acumulada em p: imp, pou, ris, emp, pla, soc)
export const PERFIS = {
  pou: { nome: 'Poupador(a)', txt: 'Guarda antes de gastar e pensa no mês que vem.' },
  imp: { nome: 'Impulsivo(a)', txt: 'Decide rápido e compra pela emoção do momento.' },
  emp: { nome: 'Empreendedor(a)', txt: 'Vê oportunidade em tudo e prefere criar o próprio caminho.' },
  ris: { nome: 'Arrojado(a)', txt: 'Topa arriscar para ganhar mais, às vezes demais.' },
  pla: { nome: 'Planejador(a)', txt: 'Estuda as opções, lê o contrato e faz conta antes de decidir.' },
  soc: { nome: 'Social', txt: 'Decide pensando nos amigos, na família e no que os outros vão achar.' },
  cau: { nome: 'Cauteloso(a)', txt: 'Evita risco. Prefere menos, mas garantido.' },
};
export const PERGUNTAS = {
  inicio: [
    { id: 'q1', t: 'Caiu R$ 200 de presente de aniversário. O que você faz primeiro?', op: [
      { t: 'Compro aquele tênis que eu estava olhando', p: { imp: 2 } }, { t: 'Guardo quase tudo', p: { pou: 2, cau: 1 } },
      { t: 'Compro material para revender', p: { emp: 2, ris: 1 } }, { t: 'Saio com os amigos', p: { soc: 2 } }] },
    { id: 'q2', t: 'Você sabe quanto gastou no mês passado?', op: [
      { t: 'Sei, anoto tudo', p: { pla: 2 } }, { t: 'Mais ou menos', p: { pla: 1 } }, { t: 'Não faço ideia', p: { imp: 1 } }] },
    { id: 'q3', t: 'Um amigo diz que dobra seu dinheiro em 30 dias. Você:', op: [
      { t: 'Coloco um pouco para testar', p: { ris: 2 } }, { t: 'Pergunto como funciona antes', p: { pla: 2 } }, { t: 'Nem respondo', p: { cau: 2 } }] },
    { id: 'q4', t: 'Daqui a 10 anos, o que mais importa para você?', op: [
      { t: 'Estabilidade e casa própria', p: { cau: 1, pou: 1 } }, { t: 'Ter meu negócio', p: { emp: 2 } },
      { t: 'Viajar e aproveitar', p: { imp: 1, soc: 1 } }, { t: 'Família por perto', p: { soc: 2 } }] },
  ],
  meio: [
    { id: 'q5', t: 'Depois de alguns anos de jogo: o que mais pesou nas suas decisões até agora?', op: [
      { t: 'O preço', p: { pou: 1 } }, { t: 'A vontade na hora', p: { imp: 2 } }, { t: 'O que os outros iam achar', p: { soc: 2 } }, { t: 'O que eu tinha planejado', p: { pla: 2 } }] },
    { id: 'q6', t: 'Se você perdesse a renda amanhã, quantos meses conseguiria se manter?', op: [
      { t: 'Nenhum', p: { imp: 1 } }, { t: '1 ou 2', p: {} }, { t: '3 ou mais', p: { pou: 2, pla: 1 } }] },
    { id: 'q7', t: 'Parcelar no cartão para você é:', op: [
      { t: 'Normal, todo mundo faz', p: { imp: 1 } }, { t: 'Só quando não tem juros e cabe no mês', p: { pla: 2 } }, { t: 'Evito ao máximo', p: { cau: 2 } }] },
  ],
  fim: [
    { id: 'q8', t: 'Olhando para trás, qual decisão você mudaria?', op: [
      { t: 'Uma compra que eu fiz', p: { imp: 1 } }, { t: 'Não ter guardado antes', p: { pou: 1 } }, { t: 'Não ter arriscado mais', p: { ris: 1, emp: 1 } }, { t: 'Nenhuma', p: { pla: 1 } }] },
    { id: 'q9', t: 'Na vida real, o que você pretende fazer a partir desta semana?', op: [
      { t: 'Anotar meus gastos', p: { pla: 2 } }, { t: 'Começar uma reserva, mesmo pequena', p: { pou: 2 } },
      { t: 'Pesquisar Enem, SiSU, ProUni', p: { pla: 1 } }, { t: 'Nada por enquanto', p: {} }] },
    { id: 'q10', t: 'Qual frase mais combina com você agora?', op: [
      { t: '"Dinheiro é para gastar"', p: { imp: 2 } }, { t: '"Primeiro me pago, depois gasto"', p: { pou: 2 } },
      { t: '"Quem não arrisca não petisca"', p: { ris: 2 } }, { t: '"Tudo tem seu tempo"', p: { pla: 1, cau: 1 } }] },
  ],
};
// abertura cinematográfica por arquétipo (curta: 3 telas)
export const ABERTURA = {
  entregador: ['Seis e quarenta da manhã. A moto não pega de primeira.', 'Faltam 14 parcelas dela, e sua mãe acabou de mandar áudio: "o gás acabou, filho".', 'Hoje você faz 18 anos. O app de entrega já tocou três vezes.'],
  influencer: ['O vídeo de ontem bateu 30 mil visualizações.', 'A fatura do cartão chegou junto: R$ 1.940, vence sexta. Você tem R$ 800.', 'Uma marca de roupa chamou no direct. "Bora fechar uma publi?"'],
  gamer: ['Três notebooks esperando conserto em cima da cama.', 'Um cliente quer pagar "semana que vem". O campeonato online é sábado, inscrição R$ 60.', 'Você faz 18 e ninguém em casa entende o que você faz o dia inteiro no computador.'],
  paijovem: ['O Theo tem febre desde a madrugada.', 'A creche liga às sete: "hoje não dá para ficar com ele". Você tem prova e entrevista de emprego.', '18 anos, um filho de 2, e o dia nem começou.'],
  primeiro: ['A lista saiu. Seu nome está lá.', 'Sua mãe chora no portão, seu pai finge que não. O ônibus para o campus leva uma hora e meia.', 'O primeiro da família na faculdade. Ninguém sabe ainda quanto isso vai custar.'],
  marmita: ['Quarenta marmitas prontas às onze da manhã.', 'Dois clientes pagaram, cinco "depois acerto". O dinheiro do mercado e o do negócio estão na mesma conta.', 'Você é MEI, tem 18 anos e nunca viu um balanço.'],
  herdeiro: ['O cheiro de pão às quatro da manhã é o cheiro da sua infância.', 'Seu pai quer que você assuma a padaria. Você quer outra coisa e ainda não sabe o quê.', 'No caixa, um bilhete: "conversa comigo hoje à noite".'],
  atleta: ['O médico olha a ressonância e balança a cabeça.', '"Seis meses parado, e ainda pode não voltar como antes." O contrato com o Vice FC vence em dezembro.', 'Pela primeira vez, você precisa de um plano B.'],
  estagiario: ['Seu crachá do Banco Lince diz ESTAGIÁRIO em letras grandes.', 'Você passa o dia explicando juros para clientes e chega em casa com R$ 3 no bolso.', 'A bolsa é R$ 1.100. A passagem consome R$ 260.'],
  artista: ['A agenda de tatuagem está cheia em dezembro e vazia em março. Todo ano.', 'O estúdio emprestado vai fechar. Abrir o seu custa R$ 9 mil.', 'Você desenha melhor que ninguém. Falta saber cobrar.'],
  concurseiro: ['Seis horas de estudo por dia, apostila em cima de apostila.', 'Seus pais pagam tudo, mas a pergunta no almoço é sempre a mesma: "e aí, saiu o edital?"', 'Hoje saiu. Uma vaga para cada 312 candidatos.'],
  cafe: ['Geada de madrugada. O cafezal amanheceu queimado.', 'Seu pai olha o terreiro em silêncio. A safra deste ano era para pagar o trator.', 'Todo mundo espera que você faça Agronomia. Ninguém perguntou o que você quer.'],
};
export const ABERTURA_FINAL = 'Vice Varginha, 2026. Você tem 18 anos, um celular, alguns reais e muitas escolhas pela frente. Cada jogada é um mês da sua vida.';
// renda familiar per capita (em salários mínimos) usada pelo ProUni
export const RENDA_PC = { entregador: 0.9, influencer: 2.6, gamer: 1.4, paijovem: 0.8, primeiro: 0.7, marmita: 1.2, herdeiro: 3.4, atleta: 1.6, estagiario: 1.3, artista: 1.5, concurseiro: 2.2, cafe: 2.0 };
// vagas de emprego (empresas fictícias)
export const VAGAS = [
  { id: 'aprendiz', cargo: 'Jovem Aprendiz administrativo', emp: 'Cooperativa Café Sul', tipo: 'aprendiz', sal: 820, req: {}, bairro: 'industrial', c: 'aprendiz', q: { t: 'Por que você quer essa vaga?', op: [['Quero aprender e ter carteira assinada', 2], ['Preciso de dinheiro, qualquer coisa serve', 0], ['Minha mãe mandou', -1]] } },
  { id: 'repositor', cargo: 'Repositor(a) de mercado', emp: 'Supermercado Bom Preço Vice', tipo: 'clt', sal: 1610, req: {}, bairro: 'centro', c: 'clt', q: { t: 'Chegou um cliente nervoso porque o produto acabou. O que você faz?', op: [['Procuro no estoque e explico com calma', 2], ['Falo que não é comigo', -1], ['Chamo o gerente na hora', 1]] } },
  { id: 'operador', cargo: 'Operador(a) de produção', emp: 'Metalúrgica Vale Vice', tipo: 'clt', sal: 2150, req: {}, bairro: 'industrial', c: 'clt', q: { t: 'O turno é de 6h às 14h, inclusive sábado alternado. Tudo bem?', op: [['Tudo bem, consigo me organizar', 2], ['Só se não tiver sábado', 0], ['Prefiro horário flexível', -1]] } },
  { id: 'entregas', cargo: 'Entregador(a) por app', emp: 'Corre Entregas', tipo: 'autonomo', sal: 1900, var: .45, req: {}, bairro: 'centro', c: 'pj', q: { t: 'Você tem moto ou bike?', op: [['Bike, por enquanto', 1], ['Moto financiada', 1], ['Vou dar um jeito', 0]] } },
  { id: 'atendente', cargo: 'Atendente de telemarketing', emp: 'ConectaVice Call Center', tipo: 'clt', sal: 1650, req: {}, bairro: 'financeiro', c: 'clt', q: { t: 'Um cliente quer cancelar o plano. Sua meta é reter. E aí?', op: [['Ouço o motivo e ofereço algo que resolva', 2], ['Faço de tudo para ele não cancelar', 0], ['Cancelo, é direito dele', 1]] } },
  { id: 'estagio-ti', cargo: 'Estagiário(a) de TI', emp: 'ValeSoft Sistemas', tipo: 'estagio', sal: 1300, req: { estudando: 1, est: 40 }, bairro: 'campus', c: 'estagio', q: { t: 'O sistema caiu e o chefe saiu. O que você faz?', op: [['Registro o erro e aviso o suporte', 2], ['Tento consertar sozinho no servidor', 0], ['Espero ele voltar', -1]] } },
  { id: 'estagio-adm', cargo: 'Estagiário(a) administrativo', emp: 'Prefeitura de Vice Varginha', tipo: 'estagio', sal: 1100, req: { estudando: 1 }, bairro: 'campus', c: 'estagio', q: { t: 'O que você sabe de planilha?', op: [['Sei fazer fórmula e filtro', 2], ['O básico', 1], ['Nada, mas aprendo rápido', 1]] } },
  { id: 'vendedor', cargo: 'Vendedor(a) de loja de celular', emp: 'Fone & Cia', tipo: 'clt', sal: 1700, com: .35, req: {}, bairro: 'centro', c: 'clt', q: { t: 'O cliente quer um celular barato. A loja quer que você venda o seguro junto.', op: [['Explico o seguro e deixo ele decidir', 2], ['Coloco o seguro sem falar', -2], ['Nem ofereço', 0]] } },
  { id: 'tecnico-ind', cargo: 'Técnico(a) em mecatrônica', emp: 'Metalúrgica Vale Vice', tipo: 'clt', sal: 3400, req: { curso: 'tecnico' }, bairro: 'industrial', c: 'clt', q: { t: 'A máquina parou e a produção está atrasada.', op: [['Sigo o procedimento de segurança antes de mexer', 2], ['Mexo com ela ligada para ganhar tempo', -2]] } },
  { id: 'analista', cargo: 'Analista júnior', emp: 'Cooperativa Café Sul', tipo: 'clt', sal: 4300, req: { curso: 'superior' }, bairro: 'financeiro', c: 'clt', q: { t: 'Onde você se vê em 5 anos?', op: [['Liderando uma equipe pequena', 2], ['Ganhando bem, tanto faz onde', 0], ['Não sei', 0]] } },
  { id: 'dev-pj', cargo: 'Desenvolvedor(a) PJ', emp: 'Startup Pão de Queijo Labs', tipo: 'pj', sal: 5200, req: { curso: 'superior', est: 55 }, bairro: 'criativo', c: 'pj', q: { t: 'É PJ: sem férias e sem 13º. Como você se organiza?', op: [['Guardo 20% todo mês para os meses sem trabalho', 2], ['Gasto e vejo depois', -1]] } },
  { id: 'enfermagem', cargo: 'Técnico(a) de enfermagem', emp: 'Hospital Regional Vice', tipo: 'clt', sal: 2900, req: { curso: 'tecnico' }, bairro: 'jardim', c: 'clt', q: { t: 'Plantão de 12x36. Você aguenta a rotina?', op: [['Sim, já me organizei', 2], ['Vou tentar', 1]] } },
  { id: 'freela-design', cargo: 'Freela de design (por projeto)', emp: 'Clientes variados', tipo: 'freela', sal: 1400, var: .7, req: { est: 30 }, bairro: 'criativo', c: 'pj', q: { t: 'O cliente pediu a 7ª alteração de graça.', op: [['Explico que alteração extra é cobrada', 2], ['Faço de novo, fazer o quê', 0]] } },
];
// cursos e faculdades
export const SISU = [
  { id: 'ads-fed', nome: 'Análise e Desenvolvimento de Sistemas', inst: 'Universidade Federal de Vice (UFVV)', corte: 640 },
  { id: 'adm-fed', nome: 'Administração', inst: 'UFVV', corte: 680 },
  { id: 'enf-fed', nome: 'Enfermagem', inst: 'UFVV', corte: 710 },
  { id: 'eng-fed', nome: 'Engenharia de Produção', inst: 'UFVV', corte: 735 },
  { id: 'dir-fed', nome: 'Direito', inst: 'UFVV', corte: 770 },
  { id: 'agro-fed', nome: 'Agronomia', inst: 'Instituto Federal Sul de Minas', corte: 620 },
];
export const PARTICULARES = [
  { id: 'unix-pres', nome: 'Administração presencial', inst: 'Faculdade UniXis', mens: 1190, matr: 300, desc: .5, descMeses: 6, ead: false },
  { id: 'unix-ead', nome: 'Administração EAD', inst: 'UniXis Digital', mens: 289, matr: 99, desc: 0, descMeses: 0, ead: true },
  { id: 'vtech-ads', nome: 'Análise de Sistemas presencial', inst: 'Centro Universitário Vice Tech', mens: 980, matr: 250, desc: .4, descMeses: 6, ead: false },
  { id: 'vtech-enf', nome: 'Enfermagem presencial', inst: 'Centro Universitário Vice Tech', mens: 1490, matr: 400, desc: .3, descMeses: 6, ead: false },
];
export const TECNICOS = [
  { id: 'tec-meca', nome: 'Técnico em Mecatrônica', inst: 'Escola Técnica Vice (gratuita)', mens: 0, meses: 18 },
  { id: 'tec-enf', nome: 'Técnico em Enfermagem', inst: 'Instituto Saber Saúde', mens: 390, meses: 24 },
  { id: 'tec-info', nome: 'Técnico em Informática para Internet', inst: 'Escola Técnica Vice (gratuita)', mens: 0, meses: 18 },
];
