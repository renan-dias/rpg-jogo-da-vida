// Tabuleiro v4: a estrada da vida em Vice Varginha, maior e sinuosa (estilo Jogo da Vida), com 4 bifurcações.
// A idade é presa à casa (18 na largada, 65 na chegada). Coordenadas em décimos de mm:
// mapa impresso de 1108 x 570 mm = 12 folhas A4 deitadas (4 x 3), mesma numeração do app.
export const MAPA_W = 11080, MAPA_H = 5700, CASA_TAM = 190;

export const TIPOS4 = {
  inicio: { nome: 'Largada', rot: 'LARGADA', cor: '#202124', ic: '⚑' },
  final: { nome: 'Aposentadoria', rot: '65 ANOS', cor: '#b06000', ic: '★' },
  escolha: { nome: 'Encruzilhada', rot: 'ESCOLHA', cor: '#3c4043', ic: '⇆' },
  pagamento: { nome: 'Dia do pagamento', rot: 'PAGAMENTO', cor: '#188038', ic: '$' },
  carreira: { nome: 'Trabalho', rot: 'TRABALHO', cor: '#1967d2', ic: '▣' },
  vaga: { nome: 'Vaga de emprego', rot: 'VAGA', cor: '#4285f4', ic: '✚' },
  concurso: { nome: 'Concurso público', rot: 'CONCURSO', cor: '#174ea6', ic: '§' },
  empresa: { nome: 'Sua empresa', rot: 'EMPRESA', cor: '#b06000', ic: '⌂' },
  oportunidade: { nome: 'Oportunidade', rot: 'CHANCE', cor: '#129eaf', ic: '▲' },
  sorte: { nome: 'Sorte', rot: 'SORTE', cor: '#34a853', ic: '☘' },
  reves: { nome: 'Revés', rot: 'REVÉS', cor: '#d93025', ic: '↯' },
  crise: { nome: 'Crise', rot: 'CRISE', cor: '#a50e0e', ic: '▼' },
  imprevisto: { nome: 'Imprevisto', rot: 'IMPREVISTO', cor: '#e8710a', ic: '!' },
  hospital: { nome: 'Hospital', rot: 'HOSPITAL', cor: '#d01884', ic: '+' },
  prisao: { nome: 'Blitz', rot: 'BLITZ', cor: '#5f6368', ic: '!' },
  imposto: { nome: 'Leão', rot: 'IMPOSTO', cor: '#7f4f24', ic: '%' },
  banco: { nome: 'Banco', rot: 'BANCO', cor: '#00796b', ic: '₿' },
  golpe: { nome: 'Golpe', rot: 'GOLPE', cor: '#9c166b', ic: '☠' },
  loja: { nome: 'Compras', rot: 'COMPRAS', cor: '#f29900', ic: '🛍' },
  festa: { nome: 'Festa', rot: 'FESTA', cor: '#a142f4', ic: '♪' },
  aniversario: { nome: 'Aniversário', rot: 'ANIVERSÁRIO', cor: '#e52592', ic: '🎂' },
  casamento: { nome: 'Casamento', rot: 'CASAMENTO', cor: '#c2185b', ic: '♥' },
  filho: { nome: 'Bebê a caminho', rot: 'BEBÊ', cor: '#f06292', ic: '✿' },
  familia: { nome: 'Família', rot: 'FAMÍLIA', cor: '#ad1457', ic: '❤' },
  formatura: { nome: 'Formatura', rot: 'FORMATURA', cor: '#3949ab', ic: '✎' },
  vida: { nome: 'Vida e amigos', rot: 'VIDA', cor: '#8430ce', ic: '☺' },
  social: { nome: 'Redes sociais', rot: 'REDES', cor: '#7b1fa2', ic: '#' },
  moradia: { nome: 'Moradia', rot: 'MORADIA', cor: '#689f38', ic: '⌂' },
  educacao: { nome: 'Estudos', rot: 'ESTUDOS', cor: '#1a73e8', ic: '✎' },
  enem: { nome: 'Enem', rot: 'ENEM', cor: '#0d47a1', ic: '✎' },
  faculdade: { nome: 'SiSU / ProUni / FIES', rot: 'FACULDADE', cor: '#283593', ic: '🎓' },
  pergunta: { nome: 'Pergunta', rot: 'PERGUNTA', cor: '#70757a', ic: '?' },
  viagem: { nome: 'Viagem', rot: 'VIAGEM', cor: '#0288d1', ic: '✈' },
  // novos da v4: bens
  cnh: { nome: 'Autoescola', rot: 'CNH', cor: '#455a64', ic: '🚦' },
  concessionaria: { nome: 'Concessionária', rot: 'CARRO', cor: '#ef6c00', ic: '🚗' },
  oficina: { nome: 'Oficina', rot: 'OFICINA', cor: '#6d4c41', ic: '🔧' },
  lojacel: { nome: 'Loja de celular', rot: 'CELULAR', cor: '#00897b', ic: '📱' },
  imobiliaria: { nome: 'Imobiliária', rot: 'IMÓVEL', cor: '#2e7d32', ic: '🏠' },
  pedagio: { nome: 'Pedágio', rot: 'PEDÁGIO', cor: '#827717', ic: '⛔' },
  presente: { nome: 'Todos dão presente', rot: 'PRESENTE', cor: '#d81b60', ic: '🎁' },
};

export const CAPITULOS = [
  { n: 1, id: 'dezoito', nome: 'Dezoito', sub: '18 e 19 anos', cor: '#e8710a' },
  { n: 2, id: 'primeiros', nome: 'Primeiros passos', sub: '19 a 23 anos', cor: '#1a73e8' },
  { n: 3, id: 'adulto', nome: 'Gente grande', sub: '23 a 32 anos', cor: '#00897b' },
  { n: 4, id: 'coracao', nome: 'Coração e conta bancária', sub: '32 a 42 anos', cor: '#c2185b' },
  { n: 5, id: 'meio', nome: 'Meio do caminho', sub: '42 a 53 anos', cor: '#b06000' },
  { n: 6, id: 'reta', nome: 'A reta final', sub: '53 a 65 anos', cor: '#3c4043' },
];

export const BIFURCACOES = {
  f1: { tit: 'Faculdade ou trabalho?', txt: 'Terminou o ensino médio. Dá para estudar mais alguns anos ou cair no mercado agora. Os dois caminhos chegam no mesmo lugar, por estradas diferentes.', op: ['Faculdade / curso', 'Trabalhar já'] },
  f2: { tit: 'Cidade grande ou interior?', txt: 'Apareceu a chance de morar no Centro Financeiro: salário maior, aluguel maior, trânsito, golpe. Ou ir para a zona rural e o interior: tudo mais barato, menos vaga boa.', op: ['Cidade grande', 'Interior'] },
  f3: { tit: 'Família ou estrada solo?', txt: 'Na estrada do Jardim tem casamento, bebê, escola e carro de 7 lugares. Na estrada da Orla do Lago tem viagem, liberdade e ninguém para dividir a conta.', op: ['Estrada da família', 'Estrada solo'] },
  f4: { tit: 'Empresa própria ou carreira?', txt: 'Com a experiência que você tem, dá para abrir o próprio negócio no Polo Criativo. Ou continuar subindo onde está, nas torres do Financeiro.', op: ['Abrir empresa', 'Seguir carreira'] },
};

// regiões da cidade (para o mapa e para os imóveis)
export const REGIOES = {
  cafezal: { nome: 'Bairro Cafezal', cor: '#fce8b2', tipo: 'bairro' },
  campus: { nome: 'Cidade Universitária', cor: '#e8eaf6', tipo: 'campus' },
  industrial: { nome: 'Distrito Industrial', cor: '#eceff1', tipo: 'industria' },
  centro: { nome: 'Centro', cor: '#fde7e9', tipo: 'centro' },
  financeiro: { nome: 'Centro Financeiro', cor: '#e3e7ee', tipo: 'torres' },
  rural: { nome: 'Zona Rural', cor: '#dcedc8', tipo: 'rural' },
  bairros: { nome: 'Bairros Novos', cor: '#fff3e0', tipo: 'bairro' },
  jardim: { nome: 'Jardim das Flores', cor: '#f1f8e9', tipo: 'bairro' },
  orla: { nome: 'Orla do Lago', cor: '#e1f5fe', tipo: 'praia' },
  criativo: { nome: 'Polo Criativo', cor: '#f3e5f5', tipo: 'centro' },
  serra: { nome: 'Serra da Aposentadoria', cor: '#e8f5e9', tipo: 'serra' },
};

// trechos: tipos das casas em ordem, caminho (pontos), ondulação, bifurcação no fim e para onde vai
const SEGS = [
  { id: 'S0', regiao: 'cafezal', cap: 1, ia: 18, ib: 19, tipos: ['inicio', 'pergunta', 'cnh', 'vaga', 'lojacel', 'banco', 'enem', 'vida', 'moradia', 'escolha'], pts: [[520, 700], [2300, 700], [3500, 1050], [4700, 650]], onda: 70, fork: 'f1', vai: ['A1', 'B1'] },
  { id: 'A1', regiao: 'campus', cap: 2, ia: 19, ib: 23, tipos: ['faculdade', 'educacao', 'festa', 'pagamento', 'social', 'golpe', 'educacao', 'concessionaria', 'vida', 'imprevisto', 'vaga', 'pagamento', 'presente', 'formatura', 'lojacel', 'moradia'], pts: [[5250, 330], [10350, 330]], onda: 90, vai: ['M1'] },
  { id: 'B1', regiao: 'industrial', cap: 2, ia: 19, ib: 23, tipos: ['vaga', 'pagamento', 'carreira', 'concessionaria', 'imprevisto', 'loja', 'pagamento', 'oficina', 'social', 'carreira', 'pagamento', 'presente', 'moradia', 'carreira'], pts: [[5250, 1020], [10350, 1020]], onda: 90, vai: ['M1'] },
  { id: 'M1', regiao: 'centro', cap: 3, ia: 23, ib: 27, tipos: ['vida', 'pagamento', 'imposto', 'carreira', 'imobiliaria', 'sorte', 'banco', 'aniversario', 'concessionaria', 'crise', 'pagamento', 'lojacel', 'moradia', 'oportunidade', 'pedagio', 'escolha'], pts: [[10500, 1950], [8800, 1700], [7200, 2100], [5600, 1900]], onda: 60, fork: 'f2', vai: ['A2', 'B2'] },
  { id: 'A2', regiao: 'financeiro', cap: 3, ia: 27, ib: 32, tipos: ['pagamento', 'golpe', 'carreira', 'imobiliaria', 'loja', 'festa', 'prisao', 'pagamento', 'banco', 'concessionaria', 'oportunidade', 'presente', 'imposto', 'pagamento'], pts: [[5100, 1640], [600, 1640]], onda: 80, vai: ['M2'] },
  { id: 'B2', regiao: 'rural', cap: 3, ia: 27, ib: 32, tipos: ['vida', 'pagamento', 'imobiliaria', 'sorte', 'oficina', 'familia', 'carreira', 'pedagio', 'festa', 'pagamento', 'reves', 'presente', 'concessionaria', 'vida'], pts: [[5100, 2250], [600, 2250]], onda: 80, vai: ['M2'] },
  { id: 'M2', regiao: 'bairros', cap: 4, ia: 32, ib: 34, tipos: ['pagamento', 'imposto', 'carreira', 'aniversario', 'imobiliaria', 'banco', 'lojacel', 'reves', 'concessionaria', 'pagamento', 'presente', 'escolha'], pts: [[560, 3150], [2200, 3400], [3500, 2950], [4650, 3150]], onda: 50, fork: 'f3', vai: ['A3', 'B3'] },
  { id: 'A3', regiao: 'jardim', cap: 4, ia: 34, ib: 42, tipos: ['casamento', 'pagamento', 'imobiliaria', 'filho', 'concessionaria', 'hospital', 'pagamento', 'presente', 'familia', 'filho', 'oficina', 'sorte', 'aniversario', 'pagamento', 'moradia', 'familia'], pts: [[5200, 2900], [10350, 2900]], onda: 80, vai: ['M3'] },
  { id: 'B3', regiao: 'orla', cap: 4, ia: 34, ib: 42, tipos: ['viagem', 'pagamento', 'oportunidade', 'imobiliaria', 'carreira', 'festa', 'concessionaria', 'reves', 'pagamento', 'presente', 'sorte', 'viagem', 'social', 'lojacel', 'pagamento', 'vida'], pts: [[5200, 3420], [10350, 3420]], onda: 80, vai: ['M3'] },
  { id: 'M3', regiao: 'centro', cap: 5, ia: 42, ib: 47, tipos: ['pagamento', 'crise', 'carreira', 'imposto', 'hospital', 'imobiliaria', 'aniversario', 'pagamento', 'concessionaria', 'familia', 'presente', 'oportunidade', 'pedagio', 'escolha'], pts: [[10500, 4380], [8900, 4600], [7300, 4200], [6000, 4400]], onda: 50, fork: 'f4', vai: ['A4', 'B4'] },
  { id: 'A4', regiao: 'criativo', cap: 5, ia: 47, ib: 53, tipos: ['empresa', 'pagamento', 'crise', 'oportunidade', 'imposto', 'presente', 'pagamento', 'reves', 'concessionaria', 'sorte', 'pagamento', 'imobiliaria'], pts: [[5500, 4130], [2300, 4130]], onda: 70, vai: ['M4'] },
  { id: 'B4', regiao: 'financeiro', cap: 5, ia: 47, ib: 53, tipos: ['carreira', 'pagamento', 'concurso', 'hospital', 'imobiliaria', 'pagamento', 'carreira', 'presente', 'sorte', 'concessionaria', 'imposto', 'pagamento'], pts: [[5500, 4660], [2300, 4660]], onda: 70, vai: ['M4'] },
  { id: 'M4', regiao: 'serra', cap: 6, ia: 53, ib: 65, tipos: ['pagamento', 'familia', 'hospital', 'aniversario', 'imobiliaria', 'crise', 'pagamento', 'presente', 'sorte', 'oficina', 'imposto', 'festa', 'reves', 'pagamento', 'viagem', 'familia', 'presente', 'final'], pts: [[1700, 5250], [4200, 5380], [6800, 5100], [9000, 5350], [10500, 5200]], onda: 40, vai: [] },
];

// ponto ao longo de uma polilinha suavizada (Catmull-Rom) com ondulação perpendicular
function curva(pts) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const amostras = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 40; k++) { const t = k / 40, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    amostras.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); }
  amostras.push(pts[pts.length - 1]);
  const dist = [0]; for (let i = 1; i < amostras.length; i++) dist.push(dist[i - 1] + Math.hypot(amostras[i][0] - amostras[i - 1][0], amostras[i][1] - amostras[i - 1][1]));
  return { amostras, dist, L: dist[dist.length - 1] };
}
function noPonto(cv, s, onda) {
  const { amostras, dist } = cv; let i = 1; while (i < dist.length - 1 && dist[i] < s) i++;
  const a = amostras[i - 1], b = amostras[i], t = (s - dist[i - 1]) / ((dist[i] - dist[i - 1]) || 1);
  const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
  const w = Math.sin(s / 520) * onda; return [Math.round(x - dy / n * w), Math.round(y + dx / n * w)];
}

const casas = []; const inicioSeg = {};
export const TRACOS = {}; // pontos finos de cada trecho (estrada desenhada)
for (const s of SEGS) {
  inicioSeg[s.id] = casas.length; const n = s.tipos.length; const cv = curva(s.pts);
  const fino = []; for (let d = 0; d <= cv.L; d += 60) fino.push(noPonto(cv, d, s.onda)); fino.push(noPonto(cv, cv.L, s.onda)); TRACOS[s.id] = fino;
  s.tipos.forEach((tipo, i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    const [x, y] = noPonto(cv, cv.L * t, s.onda);
    const idade = s.ia + (s.ib - s.ia) * (s.id === 'S0' ? t : (i + 1) / n);
    casas.push({ n: casas.length, x, y, tipo, seg: s.id, bairro: s.regiao, regiao: s.regiao, cap: s.cap, idade: Math.round(idade * 100) / 100, fork: i === n - 1 ? s.fork || null : null });
  });
}
for (const s of SEGS) { const a = inicioSeg[s.id], n = s.tipos.length;
  for (let i = 0; i < n; i++) { const c = casas[a + i]; c.prox = i < n - 1 ? [a + i + 1] : s.vai.map(v => inicioSeg[v]); } }
export const CASAS4 = casas;
export const SEGMENTOS = SEGS.map(s => ({ id: s.id, cap: s.cap, regiao: s.regiao, ini: inicioSeg[s.id], fim: inicioSeg[s.id] + s.tipos.length - 1, fork: s.fork || null, vai: s.vai.map(v => inicioSeg[v]) }));
export const FINAL = casas.length - 1;
export const capDe = (n) => CAPITULOS[(CASAS4[+n] || CASAS4[0]).cap - 1];
export function proxima(n, rota = {}) { const c = CASAS4[+n]; if (!c || !c.prox.length) return null; if (c.prox.length === 1) return c.prox[0]; return c.prox[rota[c.fork] ?? 0]; }
export function caminhar(de, passos, rota = {}) {
  const cam = []; let n = +de;
  for (let k = 0; k < passos; k++) { const c = CASAS4[n]; if (c.fork && rota[c.fork] == null) break; const p = proxima(n, rota); if (p == null) break; n = p; cam.push(n); if (CASAS4[n].fork || CASAS4[n].tipo === 'final') break; }
  return cam;
}
// próximas casas pela rota (para o painel do Maps) e distância até a próxima encruzilhada
export function adiante(de, rota = {}, max = 8) { const out = []; let n = +de; for (let k = 0; k < max; k++) { const c = CASAS4[n]; if (c.fork && rota[c.fork] == null) break; const p = proxima(n, rota); if (p == null) break; n = p; out.push(n); } return out; }
export function ateBifurcacao(de, rota = {}) { let n = +de, k = 0; while (k < 200) { const c = CASAS4[n]; if (c.fork && rota[c.fork] == null) return { casa: n, passos: k, fork: c.fork }; const p = proxima(n, rota); if (p == null) return null; n = p; k++; } return null; }
// tabuleiro como objeto (o motor escolhe pela versão da sala)
export const TAB4 = { CASAS: CASAS4, BIFURCACOES, CAPITULOS, caminhar, proxima, FINAL };
