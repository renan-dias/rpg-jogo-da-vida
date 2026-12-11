// Bens da v4: carros, celulares e imóveis. Valores em reais de hoje (2026), marcas fictícias.
// As contas de financiamento ficam aqui para o celular mostrar a simulação igual ao que o servidor cobra.

// ---------- carros ----------
// cap = lugares (motorista incluído). forma: desenho no mapa.
export const CARROS = {
  bike: { nome: 'Bicicleta urbana', cat: 'Bicicleta', preco: 1800, cap: 1, forma: 'bike', ipva: 0, seguro: 0, manut: 25, comb: 0, depr: .15, cnh: false, txt: 'Não paga IPVA nem gasolina. Chega suado, mas chega.' },
  moto: { nome: 'Honfa Pop 160', cat: 'Moto 0 km', preco: 16900, cap: 2, forma: 'moto', ipva: .02, seguro: .06, manut: 90, comb: 220, depr: .12, cnh: true, txt: 'Econômica e rápida no trânsito. Leva só mais uma pessoa, e na chuva não tem jeito.' },
  usado: { nome: 'Gol Bolinha 2009', cat: 'Usado', preco: 21000, cap: 5, forma: 'hatch', ipva: .04, seguro: .07, manut: 380, comb: 520, depr: .06, cnh: true, txt: 'Barato de comprar, caro de manter. Sempre tem uma peça para trocar.' },
  popular: { nome: 'Vice Uno Way 1.0', cat: 'Popular 0 km', preco: 79900, cap: 5, forma: 'hatch', ipva: .04, seguro: .045, manut: 160, comb: 480, depr: .12, cnh: true, txt: 'Carro zero com garantia de 3 anos. Perde uns 15% só de sair da loja.' },
  seminovo: { nome: 'Chevrô Ônyx 2022', cat: 'Seminovo', preco: 68000, cap: 5, forma: 'sedan', ipva: .04, seguro: .05, manut: 220, comb: 500, depr: .09, cnh: true, txt: 'Alguém já pagou a parte que mais desvaloriza.' },
  minivan: { nome: 'Spin-off 7 lugares', cat: 'Família 0 km', preco: 132000, cap: 7, forma: 'van', ipva: .04, seguro: .045, manut: 230, comb: 650, depr: .11, cnh: true, txt: 'Cabe a família inteira, a avó e o cachorro.' },
  suv: { nome: 'Jipão Kompass', cat: 'SUV 0 km', preco: 189000, cap: 5, forma: 'suv', ipva: .04, seguro: .05, manut: 320, comb: 760, depr: .12, cnh: true, txt: 'Alto, confortável e chamativo. IPVA e seguro acompanham.' },
  picape: { nome: 'Hilúquis Cabine Dupla', cat: 'Picape 0 km', preco: 289000, cap: 5, forma: 'picape', ipva: .04, seguro: .055, manut: 420, comb: 900, depr: .1, cnh: true, txt: 'Status no estacionamento. O diesel não é de graça.' },
};
export const TAXA_CDC = .0189;       // financiamento de veículo: 1,89% ao mês
export const TAXA_ADM_CONSORCIO = .16; // consórcio: 16% de taxa de administração no total, sem juros
export const CNH = { paga: 3200, txt: 'Aulas teóricas, práticas, exame médico, prova. Dá para tentar a CNH Social (gratuita, por sorteio, para quem tem renda baixa).' };

// ---------- celulares (mesmos aparelhos do jogo, com ficha técnica) ----------
// des = desempenho 1-5, cam = câmera 1-5, ap = id do visual do aparelho
export const CELULARES = [
  { ap: 'positivinho', preco: 649, des: 1, cam: 1, faixa: 'Entrada' },
  { ap: 'nokya', preco: 799, des: 1, cam: 2, faixa: 'Entrada' },
  { ap: 'galaxiaa15', preco: 1199, des: 2, cam: 3, faixa: 'Intermediário' },
  { ap: 'motoroca', preco: 1399, des: 3, cam: 3, faixa: 'Intermediário' },
  { ap: 'xiaumi', preco: 1599, des: 3, cam: 4, faixa: 'Intermediário' },
  { ap: 'ifonese', preco: 2799, des: 3, cam: 3, faixa: 'Premium compacto' },
  { ap: 'ifone11', preco: 2999, des: 3, cam: 4, faixa: 'Premium (geração passada)' },
  { ap: 'ifone13', preco: 3999, des: 4, cam: 4, faixa: 'Premium' },
  { ap: 'galaxias23', preco: 4299, des: 5, cam: 5, faixa: 'Top de linha' },
  { ap: 'raptor', preco: 5499, des: 5, cam: 3, faixa: 'Gamer' },
  { ap: 'ifone15', preco: 8999, des: 5, cam: 5, faixa: 'Top de linha' },
];
export const TAXA_CREDIARIO = .049; // crediário de loja: 4,9% ao mês
export const CONSERTO = { tela: 480, bateria: 260, linhas: 520, pixel: 480 };

// ---------- imóveis ----------
export const IMOVEIS = [
  { id: 'kit-centro', nome: 'Kitnet no Centro', regiao: 'centro', preco: 145000, aluguel: 950, cond: 280, quartos: 0, txt: 'Perto de tudo, 28 m². Boa para morar sozinho(a) ou para alugar.' },
  { id: 'apto-campus', nome: 'Apto 1 quarto perto da faculdade', regiao: 'campus', preco: 175000, aluguel: 1100, cond: 320, quartos: 1, txt: 'Estudante sempre procura. Aluga fácil.' },
  { id: 'casa-cafezal', nome: 'Casa 2 quartos no Cafezal', regiao: 'cafezal', preco: 210000, aluguel: 1200, cond: 0, quartos: 2, txt: 'Bairro onde você cresceu. Quintal pequeno, vizinho que te conhece desde criança.' },
  { id: 'casa-rural', nome: 'Chácara na Zona Rural', regiao: 'rural', preco: 240000, aluguel: 1100, cond: 0, quartos: 3, txt: 'Muito espaço, pé de manga, 20 minutos de estrada de terra.' },
  { id: 'apto-bairros', nome: 'Apto 2 quartos nos Bairros Novos', regiao: 'bairros', preco: 265000, aluguel: 1500, cond: 420, quartos: 2, txt: 'Prédio novo com elevador e garagem.' },
  { id: 'casa-jardim', nome: 'Casa 3 quartos no Jardim das Flores', regiao: 'jardim', preco: 390000, aluguel: 2100, cond: 0, quartos: 3, txt: 'Escola e pracinha na esquina. Cabe família grande.' },
  { id: 'apto-financeiro', nome: 'Studio no Centro Financeiro', regiao: 'financeiro', preco: 420000, aluguel: 2600, cond: 750, quartos: 1, txt: 'Varanda gourmet, academia e um condomínio de assustar.' },
  { id: 'apto-orla', nome: 'Apto com vista para o Lago', regiao: 'orla', preco: 640000, aluguel: 3400, cond: 980, quartos: 3, txt: 'Pôr do sol na varanda. Preço de pôr do sol na varanda.' },
  { id: 'casa-serra', nome: 'Casa no Condomínio da Serra', regiao: 'serra', preco: 880000, aluguel: 4200, cond: 1300, quartos: 4, txt: 'Segurança 24 h, ar puro e uma piscina para limpar.' },
];
export const TAXA_IMOB = .0095;   // financiamento imobiliário: 0,95% ao mês (cerca de 12% ao ano)
export const IPTU_ANO = .008;     // IPTU: 0,8% do valor por ano
export const CORRETAGEM = .06;    // venda: 6% para a imobiliária
export const ADM_ALUGUEL = .1;    // administração quando você aluga para alguém

// ---------- contas ----------
export function parcelaPrice(v, i, n) { return i ? v * i / (1 - Math.pow(1 + i, -n)) : v / n; }
// tabela resumida: primeira e última parcela, total pago e juros
export function simular(valor, taxa, n, sistema = 'price') {
  valor = Math.max(0, valor);
  if (sistema === 'sac') { const amort = valor / n; const p1 = amort + valor * taxa, pn = amort + amort * taxa; const juros = taxa * amort * n * (n + 1) / 2; return { sistema, n, taxa, p1, pn, total: valor + juros, juros }; }
  const p = parcelaPrice(valor, taxa, n); return { sistema, n, taxa, p1: p, pn: p, total: p * n, juros: p * n - valor };
}
export const custoMensalCarro = (c, comSeguro = true) => c ? Math.round(c.manut + c.comb + (comSeguro ? c.preco * c.seguro / 12 : 0) + c.preco * c.ipva / 12) : 0;
export const brl0 = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
