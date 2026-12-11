// Modo Logística: cada jogador é uma transportadora. Tabuleiro estilo Jogo da Vida num mapa rodoviário compartilhado,
// peões são caminhões (a frota evolui), casas de contrato e CDs de marcas paródicas, baralho de cartas aleatórias.
import { construirTabuleiro } from './construir5.js';

// veículos: capacidade em lotes, custo por "mês" de operação, preço e o que exige
export const VEICULOS = {
  moto: { nome: 'Moto baú', forma: 'moto', cap: 2, preco: 16000, op: 500, motorista: 1800, vel: 1.3, nivel: 0, desc: 'Última milha, centro da cidade, chuva na cara.' },
  van: { nome: 'Van de carga', forma: 'van', cap: 5, preco: 98000, op: 2600, motorista: 2600, vel: 1.1, nivel: 0, desc: 'O começo de toda transportadora.' },
  vuc: { nome: 'VUC (caminhão urbano)', forma: 'vuc', cap: 9, preco: 230000, op: 4800, motorista: 3200, vel: 1, nivel: 1, desc: 'Entra no centro em horário de restrição.' },
  truck: { nome: 'Caminhão truck', forma: 'truck', cap: 16, preco: 450000, op: 8200, motorista: 3800, vel: .95, nivel: 2, desc: 'Rodovia, CD a CD, carga fechada.' },
  carreta: { nome: 'Carreta', forma: 'carreta', cap: 30, preco: 820000, op: 14500, motorista: 4600, vel: .9, nivel: 3, desc: 'Longa distância. Pedágio por eixo dói.' },
  frio: { nome: 'Truck refrigerado', forma: 'frio', cap: 13, preco: 560000, op: 10400, motorista: 4000, vel: .95, nivel: 2, desc: 'Vacina, carne, sorvete. Se o frio falha, a carga vira prejuízo.' },
};
export const ORDEM_FROTA = ['moto', 'van', 'vuc', 'truck', 'carreta'];
export const ESPECIALIDADES = {
  ecommerce: { nome: 'E-commerce', txt: 'Pacotes pequenos, muito volume, prazo apertado.', bonus: { ecommerce: .15 } },
  ultima: { nome: 'Última milha', txt: 'Do CD até a porta do cliente, com foto da entrega.', bonus: { ultima: .2 } },
  frio: { nome: 'Frigorificada', txt: 'Cadeia do frio: alimentos e remédios.', bonus: { frio: .25 } },
  mudancas: { nome: 'Mudanças', txt: 'Sofá na escada, caixa frágil e cliente ansioso.', bonus: { mudancas: .25 } },
  granel: { nome: 'Carga pesada', txt: 'Café, grãos e indústria. Carreta na estrada.', bonus: { carga: .2 } },
  expressa: { nome: 'Expressa', txt: 'Documento e peça urgente: entrega no mesmo dia.', bonus: { expressa: .2 } },
};
export const SEDES = { varginha: 'Varginha', tres: 'Três Corações', pouso: 'Pouso Alegre', lavras: 'Lavras', alfenas: 'Alfenas' };

// marcas paródicas (nada de logo real): aparecem como CDs, hubs e casas de contrato
export const MARCAS_LOG = {
  amazonia: { nome: 'Amazônia Prime', cor: '#232f3e', cor2: '#ff9900', seg: 'ecommerce', txt: 'Entrega em 1 dia ou seu dinheiro de volta (a culpa é sua).', paga: 1.15, sla: 92 },
  livrinho: { nome: 'Mercado Livrinho', cor: '#ffe600', cor2: '#2d3277', seg: 'ecommerce', txt: 'Marketplace gigante. Exige rastreio em tempo real.', paga: 1.05, sla: 90 },
  shopii: { nome: 'Shopii', cor: '#ee4d2d', cor2: '#fff', seg: 'ecommerce', txt: 'Volume absurdo, frete baratinho, pico no 11/11 e no 12/12.', paga: .85, sla: 80 },
  kurreios: { nome: 'Kurreios', cor: '#ffd200', cor2: '#0051a2', seg: 'ultima', txt: 'Estatal das cartas. Paga em dia, mas é licitação.', paga: .95, sla: 85 },
  magaluz: { nome: 'Magaluz', cor: '#0086ff', cor2: '#fff', seg: 'ecommerce', txt: 'Varejo com loja física e app. Geladeira é carga especial.', paga: 1.0, sla: 88 },
  logui: { nome: 'Logui', cor: '#00baff', cor2: '#fff', seg: 'ultima', txt: 'Plataforma de entregadores. Quer parceiros com frota própria.', paga: .9, sla: 85 },
  totalx: { nome: 'Total Expressinho', cor: '#d50000', cor2: '#fff', seg: 'expressa', txt: 'Expresso nacional, cobra prazo com cronômetro.', paga: 1.1, sla: 93 },
  jadlogo: { nome: 'JadLogo', cor: '#e30613', cor2: '#fff', seg: 'expressa', txt: 'Franquias pelo Brasil, precisa de transferência entre CDs.', paga: 1.0, sla: 88 },
  aliespresso: { nome: 'AliEspresso', cor: '#ff4747', cor2: '#fff', seg: 'ecommerce', txt: 'Importados: chega no porto, alguém tem que levar.', paga: .9, sla: 75 },
  bahiana: { nome: 'Casas Bahiana', cor: '#0033a0', cor2: '#ffd100', seg: 'mudancas', txt: 'Móveis e eletros. Entrega com montagem.', paga: 1.05, sla: 85 },
  coopcafe: { nome: 'Cooperativa Café Sul', cor: '#5d4037', cor2: '#fff', seg: 'carga', txt: 'Sacas de café do Sul de Minas para o porto.', paga: 1.2, sla: 85 },
  vacivida: { nome: 'VaciVida Farma', cor: '#00897b', cor2: '#fff', seg: 'frio', txt: 'Remédios e vacinas: temperatura entre 2 e 8 °C.', paga: 1.35, sla: 95 },
  ifomi: { nome: 'iFomi Mercado', cor: '#ea1d2c', cor2: '#fff', seg: 'ultima', txt: 'Mercado em 30 minutos. Moto é rei aqui.', paga: .9, sla: 90 },
  mudafacil: { nome: 'MudaFácil', cor: '#7b1fa2', cor2: '#fff', seg: 'mudancas', txt: 'App de mudanças: cliente avalia de 1 a 5 estrelas.', paga: 1.1, sla: 85 },
};

export const REGIOES_LOG = {
  sul: { nome: 'Sul de Minas', cor: '#e8f5e9', tipo: 'rural' },
  fernao: { nome: 'Rodovia Fernão Dias', cor: '#fff8e1', tipo: 'rodovia' },
  campinas: { nome: 'Campinas · Hub Aéreo', cor: '#e3f2fd', tipo: 'industria' },
  saopaulo: { nome: 'Grande São Paulo', cor: '#fde7e9', tipo: 'torres' },
  santos: { nome: 'Porto de Santos', cor: '#e1f5fe', tipo: 'porto' },
  bh: { nome: 'Belo Horizonte', cor: '#f3e5f5', tipo: 'centro' },
  rio: { nome: 'Rio de Janeiro', cor: '#e0f7fa', tipo: 'praia' },
  vale: { nome: 'Vale do Paraíba', cor: '#f1f8e9', tipo: 'industria' },
  triangulo: { nome: 'Triângulo Mineiro', cor: '#fff3e0', tipo: 'rural' },
};
export const TIPOS_LOG = {
  inicio: { nome: 'Garagem de casa', rot: 'LARGADA', cor: '#202124', ic: '⚑' },
  final: { nome: 'Balanço de 5 anos', rot: 'BALANÇO', cor: '#b06000', ic: '★' },
  escolha: { nome: 'Encruzilhada', rot: 'ESCOLHA', cor: '#3c4043', ic: '⇆' },
  contrato: { nome: 'Contrato', rot: 'CONTRATO', cor: '#1a73e8', ic: '✍' },
  cd: { nome: 'Centro de distribuição', rot: 'CD', cor: '#0b8043', ic: '▦' },
  carta: { nome: 'Carta da estrada', rot: 'CARTA', cor: '#e8710a', ic: '🂠' },
  faturamento: { nome: 'Faturamento', rot: 'FATURA', cor: '#188038', ic: '$' },
  posto: { nome: 'Posto de diesel', rot: 'DIESEL', cor: '#5f6368', ic: '⛽' },
  pedagio: { nome: 'Pedágio', rot: 'PEDÁGIO', cor: '#827717', ic: '⛔' },
  oficina: { nome: 'Oficina', rot: 'OFICINA', cor: '#6d4c41', ic: '🔧' },
  concessionaria: { nome: 'Feira de caminhões', rot: 'FROTA', cor: '#ef6c00', ic: '🚚' },
  rh: { nome: 'Contratação', rot: 'EQUIPE', cor: '#8430ce', ic: '☺' },
  banco: { nome: 'Banco', rot: 'BANCO', cor: '#00796b', ic: '₿' },
  balanca: { nome: 'Balança / fiscalização', rot: 'BALANÇA', cor: '#455a64', ic: '⚖' },
  avaliacao: { nome: 'Avaliação do cliente', rot: '★★★★★', cor: '#f9ab00', ic: '★' },
  pico: { nome: 'Pico de demanda', rot: 'PICO', cor: '#d93025', ic: '▲' },
  tecnologia: { nome: 'Tecnologia', rot: 'TECNOLOGIA', cor: '#129eaf', ic: '◉' },
  expansao: { nome: 'Expansão', rot: 'EXPANSÃO', cor: '#2e7d32', ic: '⌂' },
};
export const CAPITULOS_LOG = [
  { n: 1, id: 'garagem', nome: 'Da garagem de casa', sub: 'ano 1', cor: '#e8710a' },
  { n: 2, id: 'estrada', nome: 'Pé na estrada', sub: 'ano 2', cor: '#1a73e8' },
  { n: 3, id: 'cd', nome: 'Primeiro CD', sub: 'ano 3', cor: '#00897b' },
  { n: 4, id: 'nacional', nome: 'Rede regional', sub: 'ano 4', cor: '#c2185b' },
  { n: 5, id: 'gigante', nome: 'Gigante da estrada', sub: 'ano 5', cor: '#3c4043' },
];
export const BIFURCACOES_LOG = {
  l1: { tit: 'Capital ou interior?', txt: 'Entrar na Grande São Paulo (muito volume, trânsito, roubo de carga) ou crescer pelo interior de Minas (menos volume, estrada mais tranquila, contratos de café).', op: ['Rumo à capital', 'Interior de Minas'] },
  l2: { tit: 'Porto ou e-commerce?', txt: 'O Porto de Santos tem contêiner e carreta. O Rio e o Vale do Paraíba têm e-commerce, última milha e muito pacote.', op: ['Porto de Santos', 'Rio e e-commerce'] },
};
const SEGS = [
  { id: 'L0', regiao: 'sul', cap: 1, ia: 0, ib: 1, tipos: ['inicio', 'contrato:ifomi', 'carta', 'faturamento', 'posto', 'contrato:kurreios', 'carta', 'avaliacao', 'concessionaria', 'contrato:coopcafe', 'carta', 'faturamento', 'rh', 'escolha'], pts: [[600, 3700], [1700, 3900], [2700, 3500], [3400, 3700]], onda: 60, fork: 'l1', vai: ['A1', 'B1'] },
  { id: 'A1', regiao: 'fernao', cap: 2, ia: 1, ib: 2, tipos: ['pedagio', 'contrato:livrinho', 'carta', 'posto', 'faturamento', 'balanca', 'cd:amazonia', 'carta', 'contrato:totalx', 'faturamento', 'pedagio', 'pico'], pts: [[3800, 3400], [4600, 2900], [5400, 2650]], onda: 60, vai: ['M1'] },
  { id: 'B1', regiao: 'triangulo', cap: 2, ia: 1, ib: 2, tipos: ['contrato:coopcafe', 'carta', 'posto', 'faturamento', 'oficina', 'contrato:magaluz', 'carta', 'cd:jadlogo', 'balanca', 'faturamento', 'carta', 'concessionaria'], pts: [[3800, 4100], [4600, 4400], [5400, 4200]], onda: 60, vai: ['M1'] },
  { id: 'M1', regiao: 'campinas', cap: 3, ia: 2, ib: 3, tipos: ['cd:livrinho', 'tecnologia', 'carta', 'faturamento', 'expansao', 'contrato:aliespresso', 'banco', 'carta', 'concessionaria', 'contrato:vacivida', 'avaliacao', 'faturamento', 'rh', 'escolha'], pts: [[5800, 3500], [6400, 3300], [7000, 3600], [7500, 3350]], onda: 50, fork: 'l2', vai: ['A2', 'B2'] },
  { id: 'A2', regiao: 'santos', cap: 4, ia: 3, ib: 4, tipos: ['pedagio', 'contrato:aliespresso', 'carta', 'balanca', 'faturamento', 'cd:shopii', 'carta', 'posto', 'contrato:bahiana', 'pico', 'faturamento', 'oficina'], pts: [[7700, 4100], [8300, 4500], [8900, 4300]], onda: 50, vai: ['M2'] },
  { id: 'B2', regiao: 'rio', cap: 4, ia: 3, ib: 4, tipos: ['contrato:mudafacil', 'carta', 'cd:magaluz', 'faturamento', 'pedagio', 'contrato:logui', 'avaliacao', 'carta', 'tecnologia', 'pico', 'faturamento', 'carta'], pts: [[7700, 2700], [8300, 2300], [8900, 2500]], onda: 50, vai: ['M2'] },
  { id: 'M2', regiao: 'bh', cap: 5, ia: 4, ib: 5, tipos: ['cd:kurreios', 'carta', 'expansao', 'faturamento', 'contrato:amazonia', 'banco', 'carta', 'concessionaria', 'pico', 'avaliacao', 'faturamento', 'carta', 'tecnologia', 'final'], pts: [[9300, 3300], [8600, 1500], [7000, 1100], [5000, 1300], [3000, 1100], [1400, 1500]], onda: 60, vai: [] },
];
export const TAB_LOG = construirTabuleiro({ id: 'log', nome: 'Logística', estilo: 'estrada', W: 10000, H: 5000, CASA_TAM: 170, TIPOS: TIPOS_LOG, CAPITULOS: CAPITULOS_LOG, BIFURCACOES: BIFURCACOES_LOG, REGIOES: REGIOES_LOG, SEGS, MARCAS: MARCAS_LOG });
