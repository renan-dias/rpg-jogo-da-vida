// Modo 1º ano: tabuleiro menor (dos 15 aos 25), cheio de eventos, com casas JOBS que abrem o app Vice Jobs.
// O carro continua: autoescola, concessionária e oficina aparecem a partir da maioridade.
import { TIPOS4, REGIOES as REG4 } from '../../v4/dados/tabuleiro4.js';
import { construirTabuleiro } from './construir5.js';

export const TIPOS_PRIMEIRO = { ...TIPOS4,
  final: { nome: 'Chegada: 25 anos', rot: '25 ANOS', cor: '#b06000', ic: '★' },
  evento: { nome: 'Evento', rot: 'EVENTO', cor: '#ea4335', ic: '⚡' },
  jobs: { nome: 'Vice Jobs', rot: 'JOBS', cor: '#0b57d0', ic: '✦' },
  escola: { nome: 'Escola', rot: 'ESCOLA', cor: '#3949ab', ic: '✎' },
};
export const CAPITULOS_PRIMEIRO = [
  { n: 1, id: 'primeiro', nome: 'Primeiro ano', sub: '15 e 16 anos', cor: '#e8710a' },
  { n: 2, id: 'bicos', nome: 'Primeiros trampos', sub: '16 a 18 anos', cor: '#1a73e8' },
  { n: 3, id: 'maior', nome: 'Maioridade', sub: '18 a 21 anos', cor: '#00897b' },
  { n: 4, id: 'voo', nome: 'Primeiros voos', sub: '21 a 25 anos', cor: '#c2185b' },
];
export const BIFURCACOES_PRIMEIRO = {
  p1: { tit: 'Curso técnico ou Jovem Aprendiz?', txt: 'Na escola apareceram duas portas: o curso técnico à tarde (mais estudo, mais chances depois) ou o programa Jovem Aprendiz (dinheiro agora, carteira assinada, menos tempo livre).', op: ['Curso técnico', 'Jovem Aprendiz'] },
  p2: { tit: 'Faculdade ou mercado?', txt: 'Terminou o ensino médio. Enem, SiSU e ProUni de um lado; emprego, freelas e um carro do outro.', op: ['Faculdade', 'Mercado de trabalho'] },
};
export const REGIOES_PRIMEIRO = {
  escola: { nome: 'Bairro da Escola', cor: '#fce8b2', tipo: 'bairro' },
  tecnico: { nome: 'Escola Técnica', cor: '#e8eaf6', tipo: 'campus' },
  distrito: { nome: 'Distrito Industrial', cor: '#eceff1', tipo: 'industria' },
  centro: { nome: 'Centro', cor: '#fde7e9', tipo: 'centro' },
  campus: { nome: 'Cidade Universitária', cor: '#e3f2fd', tipo: 'campus' },
  criativo: { nome: 'Polo Criativo', cor: '#f3e5f5', tipo: 'centro' },
  jardim: { nome: 'Jardim das Flores', cor: '#f1f8e9', tipo: 'bairro' },
};
const SEGS = [
  { id: 'P0', regiao: 'escola', cap: 1, ia: 15, ib: 16.2, tipos: ['inicio', 'pergunta', 'evento', 'jobs', 'escola', 'social', 'evento', 'loja', 'jobs', 'sorte', 'evento', 'presente', 'jobs', 'escolha'], pts: [[420, 520], [2200, 600], [4200, 440], [5900, 560]], onda: 60, fork: 'p1', vai: ['T1', 'A1'] },
  { id: 'T1', regiao: 'tecnico', cap: 2, ia: 16.2, ib: 18, tipos: ['escola', 'jobs', 'evento', 'educacao', 'festa', 'jobs', 'reves', 'evento', 'lojacel', 'jobs', 'aniversario', 'evento'], pts: [[6000, 1080], [3300, 1180], [600, 1080]], onda: 50, vai: ['M1'] },
  { id: 'A1', regiao: 'distrito', cap: 2, ia: 16.2, ib: 18, tipos: ['vaga', 'pagamento', 'jobs', 'evento', 'imprevisto', 'pagamento', 'jobs', 'loja', 'evento', 'banco', 'jobs', 'pagamento'], pts: [[6000, 1560], [3300, 1460], [600, 1560]], onda: 50, vai: ['M1'] },
  { id: 'M1', regiao: 'centro', cap: 3, ia: 18, ib: 21, tipos: ['enem', 'cnh', 'evento', 'jobs', 'concessionaria', 'pagamento', 'golpe', 'jobs', 'evento', 'vida', 'oficina', 'presente', 'jobs', 'sorte', 'escolha'], pts: [[420, 2140], [2400, 2060], [4300, 2220], [5900, 2120]], onda: 50, fork: 'p2', vai: ['C2', 'B2'] },
  { id: 'C2', regiao: 'campus', cap: 4, ia: 21, ib: 24.6, tipos: ['faculdade', 'jobs', 'evento', 'festa', 'pagamento', 'jobs', 'lojacel', 'evento', 'formatura', 'jobs', 'aniversario'], pts: [[6000, 2700], [3300, 2780], [700, 2700]], onda: 50, vai: ['F'] },
  { id: 'B2', regiao: 'criativo', cap: 4, ia: 21, ib: 24.6, tipos: ['vaga', 'jobs', 'pagamento', 'evento', 'concessionaria', 'jobs', 'imobiliaria', 'evento', 'pagamento', 'jobs', 'reves'], pts: [[6000, 3150], [3300, 3070], [700, 3150]], onda: 50, vai: ['F'] },
  { id: 'F', regiao: 'jardim', cap: 4, ia: 24.6, ib: 25, tipos: ['evento', 'presente', 'final'], pts: [[260, 2780], [240, 3400]], onda: 0, vai: [] },
];
export const TAB_PRIMEIRO = construirTabuleiro({ id: 'primeiro', nome: '1º ano', estilo: 'cidade', W: 6400, H: 3700, CASA_TAM: 170, TIPOS: TIPOS_PRIMEIRO, CAPITULOS: CAPITULOS_PRIMEIRO, BIFURCACOES: BIFURCACOES_PRIMEIRO, REGIOES: { ...REG4, ...REGIOES_PRIMEIRO }, SEGS,
  cen: { pois: [[1300, 300, 'escola', 'E. E. Industrial'], [3000, 820, 'mercado', 'Mercado do Zé'], [4600, 1320, 'fabrica', 'Usina Café Vice'], [2200, 1800, 'banco', 'Banco Central Vice'], [3600, 2450, 'escola', 'Univ. Federal de Vice'], [5000, 3420, 'shopping', 'Vice Shopping'], [1200, 3420, 'hospital', 'Santa Casa']],
    parques: [[2600, 1280, 500, 130], [1200, 2380, 600, 180], [4300, 2900, 500, 120]], lago: null, rio: null } });
