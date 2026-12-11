// Dev Life: volta ao mundo tech. Regiões inspiradas em polos reais, empresas com nomes paródicos (sem logos reais).
// Cada casa EMPRESA aponta para uma empresa (tipo "empresa:gooble"); as sedes são desenhadas no mapa (mapa5.js).
import { construirTabuleiro } from './construir5.js';

export const NIVEIS_DEV = [
  { n: 0, id: 'estagio', nome: 'Estagiário(a)', xp: 0, sal: 1400 },
  { n: 1, id: 'junior', nome: 'Dev Júnior', xp: 120, sal: 3800 },
  { n: 2, id: 'pleno', nome: 'Dev Pleno', xp: 380, sal: 8200 },
  { n: 3, id: 'senior', nome: 'Dev Sênior', xp: 800, sal: 15500 },
  { n: 4, id: 'staff', nome: 'Staff / Tech Lead', xp: 1400, sal: 26000 },
  { n: 5, id: 'principal', nome: 'Principal Engineer', xp: 2200, sal: 42000 },
];
export const nivelDev = (xp) => [...NIVEIS_DEV].reverse().find(l => (xp || 0) >= l.xp) || NIVEIS_DEV[0];

// rodadas da startup: valuation mínimo para pedir a rodada, quanto entra e quanto do negócio você cede
export const RODADAS = [
  { id: 'bootstrap', nome: 'Bootstrap', val: 0, entra: 0, cede: 0 },
  { id: 'anjo', nome: 'Investidor-anjo', val: 300000, entra: 80000, cede: .10 },
  { id: 'seed', nome: 'Seed', val: 2000000, entra: 400000, cede: .15 },
  { id: 'a', nome: 'Série A', val: 12000000, entra: 2500000, cede: .18 },
  { id: 'b', nome: 'Série B', val: 60000000, entra: 12000000, cede: .15 },
  { id: 'ipo', nome: 'IPO na Bolsa de Vice', val: 400000000, entra: 60000000, cede: .12 },
];
export const BIGTECH_VAL = 1000000000; // R$ 1 bi: unicórnio = big tech no jogo

export const REGIOES_DEV = {
  varginha: { nome: 'Varginha · Vale do Café', pais: 'Brasil', cor: '#ffe082', x: 3500, y: 4150, visto: false, fuso: -3 },
  saopaulo: { nome: 'São Paulo · Faria Lima', pais: 'Brasil', cor: '#ffcc80', x: 3700, y: 4900, visto: false, fuso: -3 },
  lisboa: { nome: 'Lisboa · Baixa Tech', pais: 'Portugal', cor: '#c5e1a5', x: 5250, y: 2350, visto: true, fuso: 0 },
  londres: { nome: 'Londres · Silicon Roundabout', pais: 'Reino Unido', cor: '#b3e5fc', x: 5500, y: 1350, visto: true, fuso: 0 },
  berlim: { nome: 'Berlim · Kreuzberg', pais: 'Alemanha', cor: '#d1c4e9', x: 6350, y: 1450, visto: true, fuso: 1 },
  seattle: { nome: 'Seattle · Nuvem do Norte', pais: 'EUA', cor: '#b2dfdb', x: 1300, y: 1250, visto: true, fuso: -8 },
  vale: { nome: 'Vale do Silício', pais: 'EUA', cor: '#ffccbc', x: 1450, y: 2350, visto: true, fuso: -8 },
  telaviv: { nome: 'Tel Aviv · Silicon Wadi', pais: 'Israel', cor: '#fff59d', x: 7200, y: 2700, visto: true, fuso: 2 },
  bangalore: { nome: 'Bangalore · Jardim de Software', pais: 'Índia', cor: '#ffab91', x: 8350, y: 3400, visto: true, fuso: 5.5 },
  shenzhen: { nome: 'Shenzhen · Vale do Hardware', pais: 'China', cor: '#ef9a9a', x: 9500, y: 2650, visto: true, fuso: 8 },
  seul: { nome: 'Seul · Pangyo', pais: 'Coreia do Sul', cor: '#90caf9', x: 10150, y: 1650, visto: true, fuso: 9 },
  toquio: { nome: 'Tóquio · Shibuya', pais: 'Japão', cor: '#f8bbd0', x: 10900, y: 2100, visto: true, fuso: 9 },
  sandhill: { nome: 'Sand Hill · Rua dos Investidores', pais: 'EUA', cor: '#ffe0b2', x: 2300, y: 3000, visto: true, fuso: -8 },
};

// hq: desenho da sede (anel, torre, campus, galpao, cubo, domo, pagode, garagem, predio, esfera)
export const EMPRESAS_DEV = {
  etsis: { nome: 'ET Sistemas', reg: 'varginha', area: 'software local', hq: 'garagem', cor: '#43a047', nivel: 0, rep: 0, txt: 'Sistemas para cooperativas de café. O chefe jura que viu um ET em 1996.' },
  cafecode: { nome: 'Café Code Studio', reg: 'varginha', area: 'agência web', hq: 'predio', cor: '#6d4c41', nivel: 0, rep: 0, txt: 'Sites, apps e muito café coado. Paga pouco, ensina muito.' },
  nuvembank: { nome: 'Nuvembank', reg: 'saopaulo', area: 'fintech', hq: 'torre', cor: '#8e24aa', nivel: 1, rep: 10, txt: 'Banco digital roxo que odeia tarifa e ama deploy às sextas.' },
  ifomi: { nome: 'iFomi', reg: 'saopaulo', area: 'delivery', hq: 'cubo', cor: '#e53935', nivel: 1, rep: 10, txt: 'Comida em 30 minutos, incidentes em 3.' },
  livrinho: { nome: 'Mercado Livrinho Tech', reg: 'saopaulo', area: 'e-commerce', hq: 'galpao', cor: '#fdd835', nivel: 1, rep: 15, txt: 'O maior marketplace do continente, com fila de PR do tamanho da Marginal.' },
  farfetchy: { nome: 'Farfetchy', reg: 'lisboa', area: 'moda online', hq: 'predio', cor: '#212121', nivel: 1, rep: 20, txt: 'Luxo online, escritório com vista para o Tejo.' },
  summito: { nome: 'Web Summito', reg: 'lisboa', area: 'eventos', hq: 'domo', cor: '#00acc1', nivel: 1, rep: 15, txt: 'A conferência onde todo mundo é CEO de alguma coisa.' },
  deepmente: { nome: 'DeepMente', reg: 'londres', area: 'IA', hq: 'esfera', cor: '#1e88e5', nivel: 3, rep: 60, txt: 'Laboratório de IA que treina modelos para jogar xadrez, Go e, agora, código.' },
  revolutte: { nome: 'Revolutte', reg: 'londres', area: 'fintech', hq: 'torre', cor: '#3949ab', nivel: 2, rep: 35, txt: 'Banco global num app só. Entrevista com 7 etapas.' },
  zalandu: { nome: 'Zalandu', reg: 'berlim', area: 'e-commerce', hq: 'galpao', cor: '#ff7043', nivel: 2, rep: 25, txt: 'Moda e logística, sexta-feira tem cerveja sem álcool.' },
  n27: { nome: 'N27 Bank', reg: 'berlim', area: 'fintech', hq: 'cubo', cor: '#26a69a', nivel: 2, rep: 30, txt: 'Banco feito por devs; o compliance discorda.' },
  amazona: { nome: 'Amazona Web Services', reg: 'seattle', area: 'nuvem', hq: 'esfera', cor: '#ff9800', nivel: 2, rep: 45, txt: 'Metade da internet roda aqui. A outra metade está em incidente.' },
  microsofa: { nome: 'Microsofá', reg: 'seattle', area: 'software', hq: 'campus', cor: '#1976d2', nivel: 2, rep: 45, txt: 'Do sistema operacional à nuvem, agora com um copiloto em tudo.' },
  gooble: { nome: 'Gooble', reg: 'vale', area: 'busca e anúncios', hq: 'campus', cor: '#4285f4', nivel: 3, rep: 70, txt: 'Escorregador no escritório e prova de algoritmos na entrevista.' },
  maca: { nome: 'Maçã Computers', reg: 'vale', area: 'hardware', hq: 'anel', cor: '#9e9e9e', nivel: 3, rep: 75, txt: 'Sede em forma de anel. Ninguém sabe onde é a saída.' },
  metta: { nome: 'Metta Platforms', reg: 'vale', area: 'redes sociais', hq: 'campus', cor: '#1877f2', nivel: 3, rep: 65, txt: 'Rede social, óculos de realidade virtual e muita reunião sobre o metaverso.' },
  nvideo: { nome: 'Nvídeo', reg: 'vale', area: 'chips de IA', hq: 'domo', cor: '#76b900', nivel: 4, rep: 90, txt: 'Fazia placa de vídeo para game. Agora vende pá na corrida do ouro da IA.' },
  openai: { nome: 'AbertaIA', reg: 'vale', area: 'IA generativa', hq: 'predio', cor: '#10a37f', nivel: 4, rep: 95, txt: 'O chatbot que todo mundo usa e ninguém sabe quanto custa rodar.' },
  waize: { nome: 'Waize', reg: 'telaviv', area: 'mobilidade', hq: 'predio', cor: '#33ccff', nivel: 2, rep: 40, txt: 'O app que desvia do trânsito, comprado por uma gigante.' },
  wixi: { nome: 'Wixi', reg: 'telaviv', area: 'sites sem código', hq: 'torre', cor: '#fbc02d', nivel: 2, rep: 35, txt: 'Crie seu site arrastando blocos. Os devs arrastam o resto.' },
  infosis: { nome: 'Infosistemas', reg: 'bangalore', area: 'consultoria', hq: 'campus', cor: '#0d47a1', nivel: 1, rep: 30, txt: 'Campus gigante, 300 mil pessoas, projetos para o mundo inteiro.' },
  flipcarta: { nome: 'Flipcarta', reg: 'bangalore', area: 'e-commerce', hq: 'galpao', cor: '#2962ff', nivel: 2, rep: 35, txt: 'Varejo online para um bilhão de pessoas, e o Black Friday deles se chama Diwali.' },
  tencentavo: { nome: 'Tencentavo', reg: 'shenzhen', area: 'super app', hq: 'torre', cor: '#00b0ff', nivel: 3, rep: 60, txt: 'Um app com mensagem, pagamento, jogos e táxi. O chefe tem um app próprio.' },
  djdrone: { nome: 'DJ-Drone', reg: 'shenzhen', area: 'drones', hq: 'cubo', cor: '#37474f', nivel: 2, rep: 45, txt: 'Hardware, firmware e voo de teste no estacionamento.' },
  sonyx: { nome: 'Sonyx', reg: 'toquio', area: 'games e eletrônicos', hq: 'pagode', cor: '#263238', nivel: 3, rep: 60, txt: 'Consoles, câmeras e sensores. Reunião começa no minuto exato.' },
  nintenda: { nome: 'Nintenda', reg: 'toquio', area: 'games', hq: 'predio', cor: '#e60012', nivel: 3, rep: 70, txt: 'Faz jogos há mais de cem anos. Começou com baralho.' },
  samsong: { nome: 'Samsong', reg: 'seul', area: 'celulares e chips', hq: 'torre', cor: '#1428a0', nivel: 3, rep: 65, txt: 'Do chip ao celular dobrável. Prédio com 40 andares de engenharia.' },
  kakaw: { nome: 'Kakaw', reg: 'seul', area: 'mensageiro', hq: 'domo', cor: '#ffe812', nivel: 2, rep: 40, txt: 'Mensageiro amarelo que virou banco, táxi e estúdio de webtoon.' },
  sandvc: { nome: 'Sand Hill Ventures', reg: 'sandhill', area: 'capital de risco', hq: 'predio', cor: '#5d4037', nivel: 0, rep: 0, txt: 'Fundo de investimento: escuta seu pitch e pergunta do churn.' },
  yclube: { nome: 'Y Clube (aceleradora)', reg: 'sandhill', area: 'aceleradora', hq: 'garagem', cor: '#ff6f00', nivel: 0, rep: 0, txt: 'Três meses, um demo day e muito miojo.' },
};

export const TIPOS_DEV = {
  inicio: { nome: 'Primeiro commit', rot: 'START', cor: '#00e5ff', ic: '>' },
  final: { nome: 'Cúpula de Tecnologia', rot: 'FINAL', cor: '#ffd600', ic: '★' },
  escolha: { nome: 'Bifurcação', rot: 'ESCOLHA', cor: '#7c4dff', ic: '⇆' },
  pergunta: { nome: 'Pergunta', rot: 'PERGUNTA', cor: '#78909c', ic: '?' },
  empresa: { nome: 'Sede de empresa', rot: 'EMPRESA', cor: '#2979ff', ic: '▣' },
  minigame: { nome: 'Desafio de código', rot: 'CÓDIGO', cor: '#00c853', ic: '{}' },
  dilema: { nome: 'Dilema', rot: 'DILEMA', cor: '#ff1744', ic: '⚖' },
  entrevista: { nome: 'Entrevista', rot: 'ENTREVISTA', cor: '#2962ff', ic: '☎' },
  voo: { nome: 'Aeroporto', rot: 'VOO', cor: '#0091ea', ic: '✈' },
  opensource: { nome: 'Open source', rot: 'OPEN SRC', cor: '#64dd17', ic: '★' },
  curso: { nome: 'Curso e certificação', rot: 'CURSO', cor: '#3d5afe', ic: '✎' },
  freela: { nome: 'Freela', rot: 'FREELA', cor: '#ffab00', ic: '$' },
  hackathon: { nome: 'Hackathon', rot: 'HACKATHON', cor: '#d500f9', ic: '⚡' },
  investidor: { nome: 'Investidores', rot: 'PITCH', cor: '#ff6d00', ic: '▲' },
  startup: { nome: 'Startup', rot: 'STARTUP', cor: '#ff3d00', ic: '🚀' },
  layoff: { nome: 'Layoff', rot: 'LAYOFF', cor: '#b71c1c', ic: '▼' },
  burnout: { nome: 'Saúde mental', rot: 'BURNOUT', cor: '#ad1457', ic: '♥' },
  conferencia: { nome: 'Conferência', rot: 'PALESTRA', cor: '#00b8d4', ic: '🎤' },
  bug: { nome: 'Incidente em produção', rot: 'BUG', cor: '#ff5252', ic: '🐞' },
  pagamento: { nome: 'Dia do pagamento', rot: 'PAGAMENTO', cor: '#00c853', ic: '$' },
  sorte: { nome: 'Sorte', rot: 'SORTE', cor: '#69f0ae', ic: '☘' },
  reves: { nome: 'Revés', rot: 'REVÉS', cor: '#ff5252', ic: '↯' },
  vida: { nome: 'Vida fora da tela', rot: 'VIDA', cor: '#b388ff', ic: '☺' },
  social: { nome: 'Redes', rot: 'REDES', cor: '#ea80fc', ic: '#' },
  bolha: { nome: 'Bolha', rot: 'BOLHA', cor: '#ff9100', ic: '◎' },
  ia: { nome: 'Onda da IA', rot: 'IA', cor: '#18ffff', ic: '◉' },
};
export const CAPITULOS_DEV = [
  { n: 1, id: 'hello', nome: 'Hello, world', sub: 'estágio · 18 e 19 anos', cor: '#00e5ff' },
  { n: 2, id: 'junior', nome: 'Júnior', sub: '19 a 23 anos', cor: '#2979ff' },
  { n: 3, id: 'pleno', nome: 'Pleno e passaporte', sub: '23 a 28 anos', cor: '#00c853' },
  { n: 4, id: 'senior', nome: 'Sênior', sub: '28 a 33 anos', cor: '#ffab00' },
  { n: 5, id: 'escolha', nome: 'Melhor dev ou big tech', sub: '33 a 40 anos', cor: '#ff3d00' },
  { n: 6, id: 'legado', nome: 'Legado', sub: '40 a 45 anos', cor: '#d500f9' },
];
export const BIFURCACOES_DEV = {
  d1: { tit: 'Faculdade ou bootcamp?', txt: 'Ciência da Computação no campus (4 anos, base forte, estágio) ou bootcamp intensivo em São Paulo (6 meses, portfólio rápido, base mais rasa).', op: ['Faculdade', 'Bootcamp'] },
  d2: { tit: 'Europa ou Estados Unidos?', txt: 'Chegou proposta de fora. Europa: visto mais fácil, salário em euro, qualidade de vida. EUA: salários enormes, visto em sorteio, custo de vida alto. Dá também para trabalhar remoto de qualquer lugar.', op: ['Europa', 'Estados Unidos'] },
  d3: { tit: 'Melhor dev ou big tech?', txt: 'Dois jeitos de vencer. Trilha MELHOR DEV: Ásia, engenharia de ponta, open source e reputação. Trilha BIG TECH: Shenzhen e Sand Hill, abrir a startup, captar e crescer até virar big tech. Você pode trocar de objetivo depois no cyberdeck.', op: ['Melhor dev', 'Big tech'] },
};
// trechos pelo mundo: cada trecho é uma região; ligações longas são voos
const SEGS = [
  { id: 'D0', regiao: 'varginha', cap: 1, ia: 18, ib: 19, tipos: ['inicio', 'pergunta', 'empresa:etsis', 'minigame', 'freela', 'empresa:cafecode', 'vida', 'escolha'], pts: [[2950, 3950], [3500, 4180], [4100, 3980]], onda: 40, fork: 'd1', vai: ['D1a', 'D1b'] },
  { id: 'D1a', regiao: 'varginha', cap: 2, ia: 19, ib: 22, tipos: ['curso', 'minigame', 'opensource', 'hackathon', 'pagamento', 'dilema', 'minigame'], pts: [[3000, 4450], [3500, 4520], [4000, 4420]], onda: 30, vai: ['D2'] },
  { id: 'D1b', regiao: 'saopaulo', cap: 2, ia: 19, ib: 22, tipos: ['curso', 'freela', 'minigame', 'social', 'pagamento', 'ia', 'freela'], pts: [[4450, 4250], [4600, 4650]], onda: 30, vai: ['D2'] },
  { id: 'D2', regiao: 'saopaulo', cap: 2, ia: 22, ib: 23.5, tipos: ['entrevista', 'empresa:nuvembank', 'bug', 'empresa:ifomi', 'pagamento', 'dilema', 'empresa:livrinho', 'conferencia', 'minigame', 'voo', 'escolha'], pts: [[4300, 4950], [3700, 5150], [3050, 4950]], onda: 40, fork: 'd2', vai: ['E1', 'U1'] },
  { id: 'E1', regiao: 'lisboa', cap: 3, ia: 23.5, ib: 25, tipos: ['voo', 'empresa:farfetchy', 'vida', 'empresa:summito', 'minigame', 'pagamento'], pts: [[4950, 2550], [5300, 2350], [5600, 2500]], onda: 25, vai: ['E2'] },
  { id: 'E2', regiao: 'londres', cap: 3, ia: 25, ib: 26.5, tipos: ['entrevista', 'empresa:revolutte', 'dilema', 'empresa:deepmente', 'pagamento', 'bug'], pts: [[5150, 1250], [5550, 1150], [5850, 1350]], onda: 25, vai: ['E3'] },
  { id: 'E3', regiao: 'berlim', cap: 3, ia: 26.5, ib: 28, tipos: ['empresa:zalandu', 'opensource', 'empresa:n27', 'minigame', 'layoff', 'voo'], pts: [[6150, 1250], [6450, 1450], [6700, 1300]], onda: 25, vai: ['M3'] },
  { id: 'U1', regiao: 'seattle', cap: 3, ia: 23.5, ib: 25.5, tipos: ['voo', 'empresa:amazona', 'bug', 'empresa:microsofa', 'pagamento', 'burnout', 'minigame'], pts: [[950, 1050], [1350, 1200], [1750, 1100]], onda: 25, vai: ['U2'] },
  { id: 'U2', regiao: 'vale', cap: 3, ia: 25.5, ib: 28, tipos: ['entrevista', 'empresa:gooble', 'ia', 'empresa:metta', 'pagamento', 'dilema', 'empresa:maca', 'layoff', 'voo'], pts: [[1000, 2150], [1450, 2450], [1950, 2250]], onda: 30, vai: ['M3'] },
  { id: 'M3', regiao: 'telaviv', cap: 4, ia: 28, ib: 30.5, tipos: ['voo', 'empresa:waize', 'hackathon', 'empresa:wixi', 'pagamento', 'bolha', 'minigame'], pts: [[6900, 2600], [7250, 2800], [7550, 2650]], onda: 25, vai: ['M4'] },
  { id: 'M4', regiao: 'bangalore', cap: 4, ia: 30.5, ib: 33, tipos: ['empresa:infosis', 'dilema', 'empresa:flipcarta', 'pagamento', 'burnout', 'conferencia', 'ia', 'escolha'], pts: [[8000, 3300], [8350, 3550], [8750, 3350]], onda: 25, fork: 'd3', vai: ['A1', 'B1'] },
  { id: 'A1', regiao: 'seul', cap: 5, ia: 33, ib: 36.5, tipos: ['voo', 'empresa:samsong', 'minigame', 'opensource', 'empresa:kakaw', 'pagamento', 'conferencia', 'dilema'], pts: [[9800, 1500], [10150, 1700], [10450, 1550]], onda: 25, vai: ['A2'] },
  { id: 'A2', regiao: 'toquio', cap: 5, ia: 36.5, ib: 40, tipos: ['empresa:sonyx', 'opensource', 'minigame', 'empresa:nintenda', 'pagamento', 'hackathon', 'voo'], pts: [[10650, 1950], [10950, 2200], [11300, 2050]], onda: 25, vai: ['F1'] },
  { id: 'B1', regiao: 'shenzhen', cap: 5, ia: 33, ib: 36.5, tipos: ['voo', 'startup', 'empresa:djdrone', 'investidor', 'empresa:tencentavo', 'bolha', 'pagamento', 'startup'], pts: [[9150, 2700], [9500, 2900], [9850, 2700]], onda: 25, vai: ['B2'] },
  { id: 'B2', regiao: 'sandhill', cap: 5, ia: 36.5, ib: 40, tipos: ['voo', 'empresa:yclube', 'investidor', 'startup', 'empresa:sandvc', 'ia', 'investidor'], pts: [[1950, 2900], [2350, 3100], [2750, 2950]], onda: 25, vai: ['F1'] },
  { id: 'F1', regiao: 'varginha', cap: 6, ia: 40, ib: 45, tipos: ['voo', 'conferencia', 'opensource', 'investidor', 'pagamento', 'vida', 'final'], pts: [[4250, 3700], [3700, 3600], [3150, 3700]], onda: 25, vai: [] },
];
export const TAB_DEV = construirTabuleiro({ id: 'dev', nome: 'Dev Life', estilo: 'mundo', W: 12000, H: 6000, CASA_TAM: 150, TIPOS: TIPOS_DEV, CAPITULOS: CAPITULOS_DEV, BIFURCACOES: BIFURCACOES_DEV, REGIOES: REGIOES_DEV, SEGS, EMPRESAS: EMPRESAS_DEV });
