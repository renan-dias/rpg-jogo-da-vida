// Gera site/js/dados/tabuleiro.js — MESMAS casas no site e no mapa impresso.
import fs from 'fs';
import { distribuir } from './caminho.mjs';
const C = (tipo, nome, extra = {}) => ({ tipo, nome, ...extra });
const PRINC = [
 C('inicio','Horizonte Tech'), C('carta','Celular vibrou'), C('ligacao','Telefone toca'), C('dinamica','Dinâmica'),
 C('bifurcacao','Encruzilhada',{pergunta:'Faculdade ou mercado?',opcoes:['Mercado de trabalho','Faculdade Vice Tech']}),
 C('entrevista','Entrevista'), C('carta','Celular vibrou'), C('conta','Aluguel',{valor:600}), C('dinamica','Dinâmica'),
 C('salario','Pagamento'), C('carta','Celular vibrou'), C('descanso','Praia do Farol'), C('ligacao','Telefone toca'),
 C('volta','Engarrafamento',{volta:2}), C('dilema','Custo de vida'), C('salario','Pagamento'), C('carta','Celular vibrou'),
 C('dinamica','Dinâmica'), C('prisao','Blitz! Presídio'), C('social','Viralizou'), C('entrevista','Promoção?'),
 C('imposto','Leão'), C('carta','Celular vibrou'), C('atalho','Metrô Linha ET',{destino:'31'}), C('familia','Família'),
 C('dinamica','Dinâmica'), C('conta','Contas do mês',{valor:450}), C('salario','Pagamento'), C('carta','Celular vibrou'),
 C('bifurcacao','Empreender?',{pergunta:'Abrir seu negócio ou seguir CLT?',opcoes:['Seguir CLT','Empreender']}),
 C('dinamica','Dinâmica'), C('ligacao','Estação Porto'), C('carta','Celular vibrou'), C('shopping','Vice Mall'),
 C('dilema','Filhos?'), C('salario','Pagamento'), C('hospital','Hospital'), C('carta','Celular vibrou'), C('imposto','Leão'),
 C('dinamica','Dinâmica'), C('ligacao','Telefone toca'), C('salario','Pagamento'), C('prisao','Sonegação! Presídio'),
 C('carta','Celular vibrou'), C('familia','Família'), C('dinamica','Dinâmica'), C('conta','Contas do mês',{valor:500}),
 C('descanso','Lagoa do ET'), C('entrevista','Headhunter'), C('carta','Celular vibrou'), C('volta','Crise!',{volta:3}),
 C('dilema','Investir?'), C('salario','Pagamento'), C('dinamica','Dinâmica'), C('imposto','Leão'), C('carta','Celular vibrou'),
 C('ligacao','Telefone toca'), C('social','Viralizou'), C('dilema','Legado'), C('final','Ilha da Liberdade'),
];
const FAC = [C('faculdade','Matrícula',{valor:400}), C('dinamica','Seminário'), C('carta','Celular vibrou'), C('dilema','Estágio ou bico?'), C('dinamica','TCC'), C('formatura','Formatura')];
const EMP = [C('empreender','Abrir MEI',{valor:300}), C('dinamica','Pitch investidor'), C('carta','Celular vibrou'), C('ligacao','Cliente liga'), C('dilema','Expandir?'), C('dinamica','Fornecedor'), C('lucro','Negócio decola')];

// geometria (unidade = 0,1 mm; mapa 8010 x 3600)
const ring = distribuir([[600,3150],[600,430],[6650,430],[6650,3150],[1700,3150]], 48).out;
const inner = distribuir([[1700,3150],[1700,2400],[3550,2400],[3550,1750],[4600,1750]], 13).out.slice(1);
const pf = distribuir([[600,1751],[1050,1500],[2450,1500],[2450,850],[3127,430]], 8).out.slice(1, 7);
const pe = distribuir([[6650,1804],[5350,1804],[5350,2700],[4200,2700],[3799,3150]], 9).out.slice(1, 8);
const casas = [];
PRINC.forEach((c, i) => casas.push({ id: String(i), rot: String(i), ...c, x: (i < 48 ? ring[i] : inner[i-48])[0], y: (i < 48 ? ring[i] : inner[i-48])[1], prox: i < 59 ? [String(i+1)] : [] }));
FAC.forEach((c, i) => casas.push({ id: 'F'+(i+1), rot: 'F'+(i+1), ...c, x: pf[i][0], y: pf[i][1], prox: [i < 5 ? 'F'+(i+2) : '15'] }));
EMP.forEach((c, i) => casas.push({ id: 'E'+(i+1), rot: 'E'+(i+1), ...c, x: pe[i][0], y: pe[i][1], prox: [i < 6 ? 'E'+(i+2) : '41'] }));
casas.find(c => c.id === '4').prox = ['5', 'F1'];
casas.find(c => c.id === '29').prox = ['30', 'E1'];
casas.push({ id: 'P', rot: 'P', tipo: 'presidio', nome: 'Presídio Ilha Grande', x: 7420, y: 2620, prox: [] });
const out = `// GERADO por mapa/gerar-tabuleiro.mjs — não editar à mão
export const MAPA_W = 8010, MAPA_H = 3600, CASA_TAM = 290;
export const CASAS = ${JSON.stringify(casas)};
export const CASA = Object.fromEntries(CASAS.map(c => [c.id, c]));
export const TIPOS = {
 inicio:{cor:'#ff2e88',rotulo:'Início'}, final:{cor:'#ffd400',rotulo:'Final'}, carta:{cor:'#7b5cff',rotulo:'Carta: celular vibrou'},
 dinamica:{cor:'#00c2ff',rotulo:'Dinâmica real'}, ligacao:{cor:'#22d3a6',rotulo:'Ligação'}, salario:{cor:'#16a34a',rotulo:'Salário'},
 conta:{cor:'#f97316',rotulo:'Contas / aluguel'}, imposto:{cor:'#b91c1c',rotulo:'Imposto (Leão)'}, dilema:{cor:'#eab308',rotulo:'Dilema'},
 entrevista:{cor:'#0ea5e9',rotulo:'Entrevista'}, familia:{cor:'#ec4899',rotulo:'Família'}, descanso:{cor:'#06b6d4',rotulo:'Descanso'},
 shopping:{cor:'#a855f7',rotulo:'Shopping'}, hospital:{cor:'#ef4444',rotulo:'Hospital'}, prisao:{cor:'#111827',rotulo:'Vá para o presídio'},
 presidio:{cor:'#374151',rotulo:'Presídio'}, volta:{cor:'#78716c',rotulo:'Volte casas'}, atalho:{cor:'#2563eb',rotulo:'Atalho'},
 social:{cor:'#f43f5e',rotulo:'Rede social'}, bifurcacao:{cor:'#ffffff',rotulo:'Bifurcação'}, faculdade:{cor:'#4f46e5',rotulo:'Faculdade'},
 formatura:{cor:'#4338ca',rotulo:'Formatura'}, empreender:{cor:'#d97706',rotulo:'Empreender'}, lucro:{cor:'#ca8a04',rotulo:'Lucro'},
};
`;
fs.writeFileSync('../site/js/dados/tabuleiro.js', out);
console.log(casas.length, 'casas');
