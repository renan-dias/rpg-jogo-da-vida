// Eventos das casas, vagas, cenários e eventos em massa
export const VAGAS = [
 {id:'V1',empresa:'Horizonte Tech',cargo:'Jovem Aprendiz',salario:1100,req:{}},
 {id:'V2',empresa:'Mercado Vice',cargo:'Auxiliar Administrativo',salario:1900,req:{est:20}},
 {id:'V3',empresa:'Horizonte Tech',cargo:'Técnico em Informática',salario:2600,req:{est:35}},
 {id:'V4',empresa:'Porto de Vice Logística',cargo:'Analista Júnior',salario:3400,req:{est:50,rep:40}},
 {id:'V5',empresa:'Clínica Vida',cargo:'Supervisor(a) de Atendimento',salario:4500,req:{est:45,rep:60}},
 {id:'V6',empresa:'Horizonte Tech',cargo:'Gerente de Projetos',salario:6500,req:{est:60,rep:75}},
];
export const DILEMAS = {
 'Custo de vida':{p:'Onde você vai morar agora?',o:[{t:'Continuar com a família',ef:{fel:-3,net:1}},{t:'Dividir república com amigos',ef:{fel:4},custoVida:250},{t:'Morar sozinho(a)',ef:{fel:8},custoVida:600}]},
 'Filhos?':{p:'Seu par quer ter um filho. E aí?',o:[{t:'Ter um filho agora',ef:{fel:12,sau:-3},filho:1,custoVida:350},{t:'Esperar estabilidade',ef:{fel:-2,est:1}},{t:'Adotar um pet primeiro',ef:{fel:6,d:-200}}]},
 'Investir?':{p:'Sobrou um dinheiro. O que fazer com R$ 500?',o:[{t:'Tesouro / CDB (seguro)',ef:{d:-500,est:2},investir:500},{t:'Ações (arriscado)',ef:{d:-500},sorte:{chance:.5,sim:{d:1100,fel:5},nao:{fel:-5,d:200}}},{t:'Viajar',ef:{d:-500,fel:10}}]},
 'Legado':{p:'Perto da Ilha da Liberdade: qual legado você quer deixar?',o:[{t:'Ajudar a família a comprar a casa',ef:{d:-1000,fel:10,net:3}},{t:'Mentorar jovens da escola',ef:{rep:8,net:6,fel:5}},{t:'Guardar tudo para a aposentadoria',ef:{est:3},investir:500}]},
 'Estágio ou bico?':{p:'Na faculdade: estágio ou bico?',o:[{t:'Estágio (R$ 900, aprende muito)',ef:{est:6,net:3},emprego:{empresa:'Horizonte Tech',cargo:'Estagiário(a)',salario:900}},{t:'Bico de fim de semana (+R$ 400 agora)',ef:{d:400,sau:-3}}]},
 'Expandir?':{p:'Seu negócio cresceu. Expandir?',o:[{t:'Abrir 2ª unidade (R$ 2.000)',ef:{d:-2000,rep:4,sau:-4},nivelNegocio:1},{t:'Contratar 1 funcionário (R$ 800)',ef:{d:-800,sau:4},nivelNegocio:1},{t:'Manter pequeno e seguro',ef:{fel:3}}]},
};
export const FAMILIA = [
 {t:'Casamento!',texto:'Você vai casar! A festa custa R$ 1.500. Os convidados dão presentes via Pix.',ef:{d:-1500,fel:12},pixDeTodos:50},
 {t:'Nasceu um bebê!',texto:'Chegou um bebê na família! Felicidade enorme, noites sem dormir e fraldas caras.',ef:{fel:12,sau:-4},filho:1,custoVida:300},
 {t:'Pais precisam de ajuda',texto:'Seu pai perdeu o emprego. Ajudar com R$ 500 por um tempo?',op:[{t:'Ajudar com R$ 500',ef:{d:-500,fel:5}},{t:'Ajudar com tempo, não dinheiro',ef:{fel:2,sau:-2}}]},
 {t:'Reunião de família',texto:'Churrasco no domingo! Todos perguntam do emprego, da faculdade e do namoro.',ef:{fel:6,net:2}},
 {t:'Aniversário da vó',texto:'Aniversário de 80 anos da vó. Vaquinha da festa: R$ 150.',op:[{t:'Contribuir R$ 150',ef:{d:-150,fel:6}},{t:'Só ir à festa',ef:{fel:2,net:-1}}]},
];
export const SOCIAL = [
 {t:'Seu vídeo viralizou!',ef:{seg:600,rep:4,fel:6}},
 {t:'Post polêmico...',ef:{seg:-150,rep:-6,fel:-4}},
 {t:'Uma marca quer parceria',ef:{d:400,seg:200}},
 {t:'Cancelado(a) por um print antigo',ef:{seg:-300,rep:-8,fel:-6}},
];
export const SHOPPING = {p:'Vice Mall: as vitrines te chamam...',o:[{t:'Celular novo (R$ 2.400, parcelado)',ef:{fel:8,d:-200},divida:2200,consertar:true},{t:'Tênis de marca (R$ 600)',ef:{d:-600,fel:6,rep:1}},{t:'Só olhar e tomar um café',ef:{d:-15,fel:2,est:1}}]};
export const HOSPITAL = {p:'Você passou mal e foi ao hospital.',o:[{t:'Particular (R$ 400) — ou grátis com plano',ef:{sau:10},custo:400,plano:true},{t:'SUS (gratuito, espera)',ef:{sau:6,fel:-4}}]};
export const CENARIOS = {
 normal:{nome:'Economia estável',sal:1,custo:1,texto:'Tudo normal em Vice Varginha.'},
 crise:{nome:'Crise econômica',sal:.8,custo:1.15,texto:'Crise! Empresas cortam vagas e salários caem 20%.'},
 boom:{nome:'Boom econômico',sal:1.2,custo:1.05,texto:'Economia aquecida! Salários sobem 20% e sobram vagas.'},
 inflacao:{nome:'Inflação alta',sal:1,custo:1.35,texto:'Inflação disparou: contas 35% mais caras.'},
 pandemia:{nome:'Surto de gripe',sal:.9,custo:1.1,texto:'Surto de gripe: home office, hospitais cheios.'},
 eleicao:{nome:'Ano de eleição',sal:1,custo:1,texto:'Eleições: cuidado com fake news nos grupos!'},
 feriadao:{nome:'Feriadão',sal:1,custo:1,texto:'Feriadão prolongado: praia lotada e comércio vendendo muito.'},
};
// Convite inicial (evento em massa). O servidor sorteia o canal de cada jogador.
export const CONVITE = {
 email:{de:'Horizonte Tech · Talentos <talentos@horizontetech.com.vc>',titulo:'Convite: Processo Seletivo Jovem Talento 2026',
  texto:'Olá, {nome}!\n\nTemos o prazer de convidá-lo(a) para a etapa presencial do Processo Seletivo Jovem Talento 2026 da Horizonte Tech.\n\n📍 Local: Torre Horizonte — Centro Financeiro de Vice Varginha (casa 0 do mapa)\n🕗 Horário: agora!\n📄 Leve: documento com foto (sua carteirinha gov.vc) e CTPS Digital.\n\nA etapa inclui dinâmica de grupo e entrevista individual.\n\nPor favor, confirme sua presença respondendo a este e-mail.\n\nAtenciosamente,\nMariana Lopes\nAnalista de Recrutamento e Seleção\nHorizonte Tech S.A.',
  op:[{t:'Confirmar presença',ef:{rep:3}},{t:'Não responder',ef:{rep:-2}}]},
 zap:'Oii {nome}, tudo bem? Aqui é a Mariana do RH da *Horizonte Tech* 😊 Você foi selecionado(a) pra etapa presencial do processo Jovem Talento! É hoje, na Torre Horizonte (Centro Financeiro). Traz sua carteirinha gov.vc e a CTPS Digital, tá? Consegue confirmar? 🙏',
};
export const QUIZ = [
 {p:'O que é reserva de emergência?',o:['Dinheiro guardado para imprevistos','Limite do cartão','Empréstimo pré-aprovado'],c:0},
 {p:'Qual destes NÃO é um direito da CLT?',o:['FGTS','13º salário','Participação obrigatória nos lucros'],c:2},
 {p:'O que significa MEI?',o:['Microempreendedor Individual','Média Empresa Independente','Mercado de Empregos Integrado'],c:0},
 {p:'Pagar só o mínimo do cartão...',o:['Gera juros altíssimos (rotativo)','É a forma mais econômica','Aumenta seu salário'],c:0},
 {p:'Um banco pode pedir sua senha por telefone?',o:['Nunca','Só se for urgente','Sim, com protocolo'],c:0},
 {p:'Rendimento "garantido" de 30% ao mês é sinal de...',o:['Golpe / pirâmide','Investimento seguro','Poupança'],c:0},
 {p:'Na regra 50-30-20, os 20% vão para...',o:['Poupança / investimentos','Lazer','Aluguel'],c:0},
 {p:'O que é FGTS?',o:['Fundo de Garantia do Tempo de Serviço','Fundo Geral de Tributos Sociais','Folha de Gastos Totais'],c:0},
 {p:'Quem paga o exame admissional na CLT?',o:['A empresa','O candidato','O governo'],c:0},
 {p:'Inflação alta significa que...',o:['O dinheiro compra menos','Os salários sobem sozinhos','Os juros somem'],c:0},
 {p:'O que é networking?',o:['Rede de contatos profissionais','Internet da empresa','Um tipo de contrato'],c:0},
 {p:'Pix agendado de "número novo" da mãe pedindo dinheiro: o que fazer?',o:['Ligar no número antigo para confirmar','Pagar rápido','Mandar a senha'],c:0},
 {p:'O DAS é...',o:['O imposto mensal do MEI','Um tipo de cartão','Um aplicativo de banco'],c:0},
 {p:'Juros compostos são...',o:['Juros sobre juros','Juros fixos','Desconto de imposto'],c:0},
 {p:'O que é 13º salário?',o:['Salário extra pago no fim do ano','Bônus por meta','Vale-alimentação'],c:0},
 {p:'Antes de abrir um negócio, é importante...',o:['Pesquisar clientes e concorrência','Gastar com decoração','Pedir empréstimo alto'],c:0},
 {p:'Seguro-desemprego é para quem...',o:['Foi demitido sem justa causa','Pediu demissão','Nunca trabalhou'],c:0},
 {p:'O que é um pitch?',o:['Apresentação curta de uma ideia','Contrato de sócio','Tipo de imposto'],c:0},
 {p:'Pagar boleto recebido por e-mail desconhecido...',o:['É arriscado: confira o beneficiário','É sempre seguro','Dá desconto'],c:0},
 {p:'Qual é o melhor jeito de sair das dívidas?',o:['Negociar e fazer um orçamento','Pegar outro empréstimo caro','Ignorar as cobranças'],c:0},
];
export const PROFISSOES = ['TECNICO','ANALISTA','MEDICO','PADEIRO','ENFERMEIRA','PROGRAMADOR','VENDEDOR','DESIGNER','ADVOGADO','MECANICO','PROFESSOR','CONTADOR','ELETRICISTA','GARCOM','MOTORISTA','PEDREIRO','CHEF','DENTISTA','JORNALISTA','BARBEIRO'];
