// Tabuleiro v3: estrada da vida com bifurcações (estilo Jogo da Vida). 129 casas, de 18 a 65 anos.
// A idade é presa à casa: cada jogada passa os meses entre a casa de saída e a de chegada.
// Coordenadas em décimos de mm (mapa impresso de 801 x 540 mm = 9 folhas A4, 3 x 3).
export const MAPA_W = 8010, MAPA_H = 5400, CASA_TAM = 230;

export const TIPOS3 = {
  inicio: { nome: 'Largada', rot: 'LARGADA', cor: '#14171c' },
  final: { nome: 'Aposentadoria', rot: '65 ANOS', cor: '#a16207' },
  escolha: { nome: 'Encruzilhada', rot: 'ESCOLHA', cor: '#111827' },
  pagamento: { nome: 'Dia do pagamento', rot: 'PAGAMENTO', cor: '#15803d' },
  carreira: { nome: 'Trabalho', rot: 'TRABALHO', cor: '#1d4ed8' },
  vaga: { nome: 'Vaga de emprego', rot: 'VAGA', cor: '#2563eb' },
  concurso: { nome: 'Concurso público', rot: 'CONCURSO', cor: '#1e3a8a' },
  empresa: { nome: 'Sua empresa', rot: 'EMPRESA', cor: '#a16207' },
  oportunidade: { nome: 'Oportunidade', rot: 'CHANCE', cor: '#0d9488' },
  sorte: { nome: 'Sorte', rot: 'SORTE', cor: '#16a34a' },
  reves: { nome: 'Revés', rot: 'REVÉS', cor: '#dc2626' },
  crise: { nome: 'Crise', rot: 'CRISE', cor: '#7f1d1d' },
  imprevisto: { nome: 'Imprevisto', rot: 'IMPREVISTO', cor: '#ea580c' },
  hospital: { nome: 'Hospital', rot: 'HOSPITAL', cor: '#e11d48' },
  prisao: { nome: 'Blitz', rot: 'BLITZ', cor: '#334155' },
  imposto: { nome: 'Leão', rot: 'IMPOSTO', cor: '#78350f' },
  banco: { nome: 'Banco', rot: 'BANCO', cor: '#0f766e' },
  golpe: { nome: 'Golpe', rot: 'GOLPE', cor: '#9f1239' },
  loja: { nome: 'Compras', rot: 'COMPRAS', cor: '#f97316' },
  festa: { nome: 'Festa', rot: 'FESTA', cor: '#c026d3' },
  aniversario: { nome: 'Aniversário', rot: 'ANIVERSÁRIO', cor: '#db2777' },
  casamento: { nome: 'Casamento', rot: 'CASAMENTO', cor: '#be185d' },
  filho: { nome: 'Bebê a caminho', rot: 'BEBÊ', cor: '#ec4899' },
  familia: { nome: 'Família', rot: 'FAMÍLIA', cor: '#9d174d' },
  formatura: { nome: 'Formatura', rot: 'FORMATURA', cor: '#4338ca' },
  vida: { nome: 'Vida e amigos', rot: 'VIDA', cor: '#7c3aed' },
  social: { nome: 'Redes sociais', rot: 'REDES', cor: '#6d28d9' },
  moradia: { nome: 'Moradia', rot: 'CASA', cor: '#65a30d' },
  educacao: { nome: 'Estudos', rot: 'ESTUDOS', cor: '#1e40af' },
  enem: { nome: 'Enem', rot: 'ENEM', cor: '#1e3a8a' },
  faculdade: { nome: 'SiSU / ProUni / FIES', rot: 'FACULDADE', cor: '#312e81' },
  pergunta: { nome: 'Pergunta', rot: 'PERGUNTA', cor: '#6b7280' },
  viagem: { nome: 'Viagem', rot: 'VIAGEM', cor: '#0284c7' },
};

export const CAPITULOS = [
  { n: 1, id: 'dezoito', nome: 'Dezoito', sub: '18 e 19 anos', cor: '#c2410c' },
  { n: 2, id: 'primeiros', nome: 'Primeiros passos', sub: '19 a 22 anos', cor: '#1d4ed8' },
  { n: 3, id: 'adulto', nome: 'Gente grande', sub: '22 a 33 anos', cor: '#0f766e' },
  { n: 4, id: 'coracao', nome: 'Coração e conta bancária', sub: '33 a 42 anos', cor: '#be185d' },
  { n: 5, id: 'meio', nome: 'Meio do caminho', sub: '42 a 54 anos', cor: '#a16207' },
  { n: 6, id: 'reta', nome: 'A reta final', sub: '54 a 65 anos', cor: '#334155' },
];

// bifurcações: a casa da escolha é parada obrigatória
export const BIFURCACOES = {
  f1: { tit: 'Faculdade ou trabalho?', txt: 'Terminou o ensino médio. Dá para estudar mais alguns anos ou cair no mercado agora. Os dois caminhos chegam no mesmo lugar, por estradas diferentes.', op: ['Faculdade / curso', 'Trabalhar já'] },
  f2: { tit: 'Cidade grande ou interior?', txt: 'Apareceu a chance de morar no Centro Financeiro: salário maior, aluguel maior, trânsito, golpe. Ou ficar no interior: tudo mais barato, menos vaga boa.', op: ['Cidade grande', 'Interior'] },
  f3: { tit: 'Casar ou seguir solo?', txt: 'Na estrada da família tem casamento, bebê e escola. Na estrada solo tem viagem, liberdade e ninguém para dividir a conta.', op: ['Estrada da família', 'Estrada solo'] },
  f4: { tit: 'Empresa própria ou carreira?', txt: 'Com a experiência que você tem, dá para abrir o próprio negócio. Ou continuar subindo onde está.', op: ['Abrir empresa', 'Seguir carreira'] },
};

const SEGS = [
  // id, capítulo, idade inicial, idade final, tipos, pontos [x0,y0,x1,y1], bifurcação no fim (ou próximo segmento)
  { id: 'S0', bairro: 'cafezal', cap: 1, ia: 18, ib: 19, tipos: ['inicio', 'pergunta', 'vida', 'loja', 'enem', 'vaga', 'social', 'festa', 'imprevisto', 'escolha'], de: [500, 800], ate: [3350, 800], fork: 'f1', vai: ['A1', 'B1'] },
  { id: 'A1', bairro: 'campus', cap: 2, ia: 19, ib: 22, tipos: ['faculdade', 'educacao', 'vida', 'festa', 'pagamento', 'golpe', 'social', 'educacao', 'imprevisto', 'vaga', 'formatura', 'moradia'], de: [3750, 520], ate: [7450, 520], vai: ['M1'] },
  { id: 'B1', bairro: 'industrial', cap: 2, ia: 19, ib: 22, tipos: ['vaga', 'pagamento', 'carreira', 'imprevisto', 'loja', 'pagamento', 'social', 'moradia', 'carreira'], de: [3750, 1080], ate: [7100, 1080], vai: ['M1'] },
  { id: 'M1', bairro: 'centro', cap: 3, ia: 22, ib: 28, tipos: ['vida', 'pagamento', 'imposto', 'carreira', 'sorte', 'banco', 'aniversario', 'crise', 'pagamento', 'moradia', 'oportunidade', 'escolha'], de: [7450, 1900], ate: [3700, 1900], fork: 'f2', vai: ['A2', 'B2'] },
  { id: 'A2', bairro: 'financeiro', cap: 3, ia: 28, ib: 33, tipos: ['pagamento', 'golpe', 'carreira', 'loja', 'festa', 'prisao', 'pagamento', 'banco', 'oportunidade', 'imposto'], de: [3300, 1620], ate: [550, 1620], vai: ['M2'] },
  { id: 'B2', bairro: 'jardim', cap: 3, ia: 28, ib: 33, tipos: ['vida', 'pagamento', 'moradia', 'sorte', 'familia', 'carreira', 'festa', 'pagamento', 'reves', 'vida'], de: [3300, 2180], ate: [800, 2180], vai: ['M2'] },
  { id: 'M2', bairro: 'centro', cap: 4, ia: 33, ib: 35, tipos: ['pagamento', 'imposto', 'carreira', 'aniversario', 'banco', 'reves', 'pagamento', 'escolha'], de: [550, 3000], ate: [3200, 3000], fork: 'f3', vai: ['A3', 'B3'] },
  { id: 'A3', bairro: 'jardim', cap: 4, ia: 35, ib: 42, tipos: ['casamento', 'pagamento', 'moradia', 'filho', 'hospital', 'pagamento', 'familia', 'filho', 'sorte', 'aniversario'], de: [3600, 2720], ate: [7450, 2720], vai: ['M3'] },
  { id: 'B3', bairro: 'criativo', cap: 4, ia: 35, ib: 42, tipos: ['viagem', 'pagamento', 'oportunidade', 'carreira', 'festa', 'reves', 'pagamento', 'sorte', 'social', 'vida'], de: [3600, 3280], ate: [7100, 3280], vai: ['M3'] },
  { id: 'M3', bairro: 'centro', cap: 5, ia: 42, ib: 48, tipos: ['pagamento', 'crise', 'carreira', 'imposto', 'hospital', 'aniversario', 'pagamento', 'familia', 'oportunidade', 'escolha'], de: [7450, 4100], ate: [4250, 4100], fork: 'f4', vai: ['A4', 'B4'] },
  { id: 'A4', bairro: 'criativo', cap: 5, ia: 48, ib: 54, tipos: ['empresa', 'pagamento', 'crise', 'oportunidade', 'imposto', 'pagamento', 'reves', 'sorte'], de: [3850, 3840], ate: [700, 3840], vai: ['M4'] },
  { id: 'B4', bairro: 'financeiro', cap: 5, ia: 48, ib: 54, tipos: ['carreira', 'pagamento', 'concurso', 'hospital', 'pagamento', 'carreira', 'sorte', 'imposto'], de: [3850, 4360], ate: [1050, 4360], vai: ['M4'] },
  { id: 'M4', bairro: 'orla', cap: 6, ia: 54, ib: 65, tipos: ['pagamento', 'familia', 'hospital', 'aniversario', 'crise', 'pagamento', 'sorte', 'imposto', 'festa', 'reves', 'pagamento', 'final'], de: [500, 5000], ate: [7450, 5000], vai: [] },
];

// gera as casas com numeração contínua
const casas = []; const inicioSeg = {};
for (const s of SEGS) {
  inicioSeg[s.id] = casas.length; const n = s.tipos.length;
  s.tipos.forEach((tipo, i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    const idade = s.ia + (s.ib - s.ia) * (s.id === 'S0' ? t : (i + 1) / n);
    casas.push({ n: casas.length, x: Math.round(s.de[0] + (s.ate[0] - s.de[0]) * t), y: Math.round(s.de[1] + (s.ate[1] - s.de[1]) * t), tipo, seg: s.id, bairro: s.bairro, cap: s.cap, idade: Math.round(idade * 100) / 100,
      fork: i === n - 1 ? s.fork || null : null });
  });
}
for (const s of SEGS) { const a = inicioSeg[s.id], n = s.tipos.length;
  for (let i = 0; i < n; i++) { const c = casas[a + i]; c.prox = i < n - 1 ? [a + i + 1] : s.vai.map(v => inicioSeg[v]); } }
export const CASAS3 = casas;
export const SEGMENTOS = SEGS.map(s => ({ id: s.id, cap: s.cap, ini: inicioSeg[s.id], fim: inicioSeg[s.id] + s.tipos.length - 1, fork: s.fork || null, vai: s.vai.map(v => inicioSeg[v]) }));
export const FINAL = casas.length - 1;
export const capDe = (n) => CAPITULOS[(CASAS3[+n] || CASAS3[0]).cap - 1];
// próxima casa seguindo as escolhas feitas nas bifurcações (rota[f] = 0 ou 1)
export function proxima(n, rota = {}) { const c = CASAS3[+n]; if (!c || !c.prox.length) return null; if (c.prox.length === 1) return c.prox[0]; return c.prox[rota[c.fork] ?? 0]; }
export function caminhar(de, passos, rota = {}) {
  const cam = []; let n = +de;
  for (let k = 0; k < passos; k++) { const c = CASAS3[n]; if (c.fork && rota[c.fork] == null) break; const p = proxima(n, rota); if (p == null) break; n = p; cam.push(n); if (CASAS3[n].fork || CASAS3[n].tipo === 'final') break; }
  return cam;
}
