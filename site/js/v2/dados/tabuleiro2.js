// Tabuleiro v2: 100 casas em 8 bairros de Vice Varginha. 1 jogada = 3 meses de vida (18 a ~25 anos).
// Coordenadas em décimos de mm (mapa impresso de 801 x 540 mm = 6 folhas A4, 3 x 2).
export const MAPA_W = 8010, MAPA_H = 5400, CASA_TAM = 290;
export const BAIRROS = [
 { id: 'cafezal', nome: 'Morro do Cafezal', cor: '#c2410c', fundo: '#f6d9c4', resumo: 'Onde você cresceu. Casa da família, vizinhança que se conhece, bico no fim de semana.', aluguel: .8, preco: 1, foco: ['vida', 'carta', 'vaga', 'loja'] },
 { id: 'industrial', nome: 'Distrito Industrial', cor: '#475569', fundo: '#dfe3e8', resumo: 'Fábricas, transportadoras e o primeiro crachá. Muita vaga CLT, pouca folga.', aluguel: .9, preco: 1, foco: ['vaga', 'carta', 'imprevisto', 'banco'] },
 { id: 'centro', nome: 'Centro Velho', cor: '#b91c1c', fundo: '#f4d4d4', resumo: 'Comércio, camelô, loja de celular e muito cartaz de "parcela em 12x".', aluguel: 1, preco: 1, foco: ['loja', 'carta', 'golpe', 'vida'] },
 { id: 'campus', nome: 'Campus Vice Tech', cor: '#1d4ed8', fundo: '#d6e2fb', resumo: 'Faculdade federal, particulares, cursinho, república e estágio.', aluguel: 1, preco: 1, foco: ['educacao', 'carta', 'vaga', 'social'] },
 { id: 'financeiro', nome: 'Centro Financeiro', cor: '#0f766e', fundo: '#d0ece8', resumo: 'Bancos, financeiras e gente vendendo "renda extra garantida".', aluguel: 1.2, preco: 1.05, foco: ['banco', 'carta', 'golpe', 'vaga'] },
 { id: 'jardim', nome: 'Jardim Vice', cor: '#15803d', fundo: '#d6efd9', resumo: 'Bairro residencial. Casamento, filhos, condomínio e escola particular.', aluguel: 1.35, preco: 1.1, foco: ['familia', 'vida', 'carta', 'imprevisto'] },
 { id: 'criativo', nome: 'Vila Café Criativa', cor: '#a16207', fundo: '#f6e7c1', resumo: 'Coworking, food truck, estúdio e criador de conteúdo.', aluguel: 1.1, preco: 1.05, foco: ['social', 'empreender', 'carta', 'loja'] },
 { id: 'orla', nome: 'Orla do Farol', cor: '#0369a1', fundo: '#d3e8f5', resumo: 'Reta final. Quem chega com reserva e sem dívida respira o ar da Ilha da Liberdade.', aluguel: 1.25, preco: 1.1, foco: ['vida', 'banco', 'imprevisto', 'carta'] },
];
export const TIPOS2 = {
 inicio: { nome: 'Início', cor: '#111827' }, final: { nome: 'Ilha da Liberdade', cor: '#ca8a04' },
 carta: { nome: 'Carta do bairro', cor: '#334155' }, vida: { nome: 'Vida e amigos', cor: '#db2777' }, loja: { nome: 'Compras', cor: '#ea580c' },
 vaga: { nome: 'Vaga de emprego', cor: '#2563eb' }, imprevisto: { nome: 'Imprevisto', cor: '#dc2626' }, banco: { nome: 'Banco e crédito', cor: '#0f766e' },
 social: { nome: 'Redes sociais', cor: '#7c3aed' }, golpe: { nome: 'Cuidado: golpe', cor: '#9f1239' }, educacao: { nome: 'Estudos', cor: '#1e40af' },
 familia: { nome: 'Família', cor: '#be185d' }, empreender: { nome: 'Empreender', cor: '#a16207' }, pergunta: { nome: 'Pergunta', cor: '#6b7280' },
 imposto: { nome: 'Leão (imposto)', cor: '#7f1d1d' }, moradia: { nome: 'Moradia', cor: '#65a30d' }, enem: { nome: 'Enem', cor: '#1e3a8a' },
 faculdade: { nome: 'SiSU / ProUni / FIES', cor: '#1e3a8a' }, aposta: { nome: 'Casa de apostas', cor: '#000000' }, descanso: { nome: 'Descanso', cor: '#0891b2' },
};
// casas fixas (mesma numeração no site e no mapa impresso)
const FIXAS = { 0: 'inicio', 3: 'pergunta', 7: 'vaga', 11: 'moradia', 16: 'vaga', 19: 'enem', 21: 'educacao', 23: 'faculdade', 26: 'vaga', 38: 'vaga', 44: 'educacao', 28: 'pergunta', 31: 'imposto', 35: 'golpe', 41: 'moradia', 47: 'aposta', 50: 'pergunta', 54: 'familia', 58: 'imposto', 62: 'familia', 67: 'empreender', 69: 'empreender', 87: 'vaga', 91: 'familia', 72: 'social', 76: 'pergunta', 79: 'imposto', 84: 'familia', 89: 'moradia', 94: 'banco', 97: 'pergunta', 99: 'final' };
const ROTA = [[600, 950], [7400, 950], [7400, 1950], [600, 1950], [600, 2950], [7400, 2950], [7400, 3950], [600, 3950], [600, 4800], [7400, 4800]];
function pontos(n) {
  const seg = []; let tot = 0; for (let i = 1; i < ROTA.length; i++) { const [a, b] = [ROTA[i - 1], ROTA[i]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({ a, b, l, ini: tot }); tot += l; }
  return Array.from({ length: n }, (_, k) => { const d = k * tot / (n - 1); const s = seg.find(s => d <= s.ini + s.l + .01) || seg[seg.length - 1]; const t = (d - s.ini) / s.l; return [Math.round(s.a[0] + (s.b[0] - s.a[0]) * t), Math.round(s.a[1] + (s.b[1] - s.a[1]) * t)]; });
}
const P = pontos(100);
const CICLO = ['carta', 0, 'loja', 1, 'vida', 'imprevisto', 2, 'banco', 3, 'social', 'descanso', 'carta', 'golpe'];
let k = 0;
export const CASAS2 = P.map(([x, y], i) => {
  const b = BAIRROS[Math.min(7, Math.floor(i / 12.5))];
  let tipo = FIXAS[i];
  if (!tipo) { const c = CICLO[k++ % CICLO.length]; tipo = typeof c === 'number' ? b.foco[c] : c; }
  return { n: i, x, y, bairro: b.id, tipo };
});
export const BAIRRO = Object.fromEntries(BAIRROS.map(b => [b.id, b]));
