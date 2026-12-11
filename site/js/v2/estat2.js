// Estatísticas da turma (painel do mestre, relatório e CSV). Funções puras sobre a lista de jogadores.
import { CATS, patrimonio, dividaTotal, investido, perfilDominante, idade, porques, brl } from './regras.js';
import { PERFIS, PERGUNTAS, MORADIAS } from './dados/conteudo2.js';
import { ARQUETIPOS } from '../dados/personagens.js';

const soma = (a) => a.reduce((s, x) => s + x, 0);
const mediana = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const conta = (a) => a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
const L = (j, k) => Math.round((j.livro || {})[k] || 0);
export const RELACAO = { solteiro: 'Solteiro(a)', namorando: 'Namorando', casado: 'Casado(a)', separado: 'Separado(a)' };
export const TIPO_EMPREGO = { clt: 'CLT', aprendiz: 'Jovem aprendiz', estagio: 'Estágio', pj: 'PJ', autonomo: 'Autônomo', freela: 'Freela', mei: 'MEI', nenhum: 'Sem emprego fixo' };
export const VIA = { sisu: 'SiSU (pública)', prouni: 'ProUni (bolsa)', fies: 'FIES (financiado)', paga: 'Particular paga', tecnico: 'Curso técnico' };
export const nomeArq = (id) => (ARQUETIPOS.find(a => a.id === id) || {}).titulo || id;

export function jogadoresValidos(lista) { return (lista || []).filter(j => j && j.status === 'ok' && !j.removido && j.v >= 2); }

export function resumoJogador(j) {
  const p = perfilDominante(j);
  return { id: j.id, nome: j.nome, cor: j.cor, arq: nomeArq(j.arquetipo), casa: +j.pos || 0, idade: idade(j), mes: j.mes || 0, pl: patrimonio(j), din: Math.round(j.dinheiro || 0),
    inv: investido(j), div: dividaTotal(j), score: j.score || 0, neg: !!j.negativado, emprego: j.emprego ? j.emprego.cargo : '—', tipoEmp: j.emprego ? j.emprego.tipo : 'nenhum',
    sal: j.emprego ? j.emprego.salario : 0, moradia: (MORADIAS[j.moradia] || {}).nome || j.moradia, relacao: RELACAO[j.relacao] || j.relacao, filhos: j.filhos || 0,
    enem: (j.educ || {}).enem, curso: (j.educ || {}).curso ? j.educ.curso.nome + ' (' + (VIA[j.educ.curso.via] || j.educ.curso.via) + ')' : '—', formado: ((j.educ || {}).formado || []).join(', '),
    perfil: p.nome, perfilId: p.id, perfil2: p.seg ? p.seg.nome : '', juros: -L(j, 'juros'), rend: L(j, 'rendimentos'), golpesCaiu: (j.golpes || {}).caiu || 0, golpesEvitou: (j.golpes || {}).evitou || 0,
    apostas: L(j, 'apostas'), compras: -(L(j, 'compras') + L(j, 'delivery')), chegou: !!j.chegou, attr: j.attr || {}, seg: j.seguidores || 0, conceitos: (j.conceitos || []).length };
}

const opCurta = (t) => String(t || '').replace(/\([^)]*\)/g, '').replace(/R\$ ?[\d.,]+/g, '').split(/[:·]/)[0].replace(/\s+/g, ' ').trim() || String(t);
export function estatisticas(lista) {
  const js = jogadoresValidos(lista); const R = js.map(resumoJogador); const n = js.length;
  const pls = R.map(r => r.pl);
  const livro = {}; for (const j of js) for (const [k, v] of Object.entries(j.livro || {})) livro[k] = (livro[k] || 0) + v;
  const perfis = conta(R.map(r => r.perfilId));
  const perguntas = [];
  for (const grupo of ['inicio', 'meio', 'fim']) for (const q of PERGUNTAS[grupo]) {
    const cont = q.op.map(() => 0); let tot = 0; for (const j of js) { const r = (j.respostas || {})[q.id]; if (r != null && cont[r] != null) { cont[r]++; tot++; } }
    perguntas.push({ id: q.id, grupo, t: q.t, op: q.op.map((o, i) => ({ t: o.t, n: cont[i] })), tot });
  }
  // decisões que mais dividiram a turma (mesmo título, respostas diferentes)
  const porTit = {}; for (const j of js) for (const d of j.decisoes || []) { if (!d.tit || ['pergunta', 'mestre'].includes(d.tipo) || /vagas/i.test(d.tit)) continue; const tt = String(d.tit).split(' · ')[0]; const x = porTit[tt] ||= { tit: tt, ops: {}, tot: 0, saldo: 0 }; const op = opCurta(d.t); x.ops[op] = (x.ops[op] || 0) + 1; x.tot++; x.saldo += d.d || 0; }
  const decisoes = Object.values(porTit).map(x => ({ ...x, div: Object.keys(x.ops).length })).filter(x => x.tot >= 2 && x.div >= 2 && x.div <= 5).sort((a, b) => b.tot - a.tot).slice(0, 12);
  const educ = { fizeramEnem: R.filter(r => r.enem != null).length, enemMedia: Math.round(soma(R.filter(r => r.enem != null).map(r => r.enem)) / Math.max(1, R.filter(r => r.enem != null).length)),
    vias: conta(js.filter(j => j.educ && j.educ.curso).map(j => j.educ.curso.via)), formados: R.filter(r => r.formado).length };
  return {
    n, chegaram: R.filter(r => r.chegou).length, R,
    pl: { media: Math.round(soma(pls) / Math.max(1, n)), mediana: Math.round(mediana(pls)), min: n ? Math.min(...pls) : 0, max: n ? Math.max(...pls) : 0, negativos: pls.filter(v => v < 0).length },
    juros: soma(R.map(r => r.juros)), rend: soma(R.map(r => r.rend)), comDivida: R.filter(r => r.div > 0).length, negativados: R.filter(r => r.neg).length,
    comReserva: js.filter(j => investido(j) >= (j.custoMes || 2000) * 3).length,
    golpes: { caiu: soma(R.map(r => r.golpesCaiu)), evitou: soma(R.map(r => r.golpesEvitou)), valor: -Math.round(livro.golpes || 0) },
    apostas: { apostadores: js.filter(j => (j.apostasN || 0) > 0 || L(j, 'apostas') !== 0).length, saldo: Math.round(livro.apostas || 0) },
    compras: soma(R.map(r => r.compras)), livro, perfis, emprego: conta(R.map(r => r.tipoEmp)), moradia: conta(R.map(r => r.moradia)), relacao: conta(R.map(r => r.relacao)),
    filhos: soma(R.map(r => r.filhos)), educ, perguntas, decisoes,
    ranking: [...R].sort((a, b) => b.pl - a.pl), bemEstar: [...R].sort((a, b) => ((b.attr.fel || 0) + (b.attr.sau || 0)) - ((a.attr.fel || 0) + (a.attr.sau || 0))),
  };
}

export function porquesDe(j) { return porques(j); }
export { CATS, PERFIS, brl };

// CSV (separador ; e BOM para abrir certo no Excel em português)
export function csvTurma(lista) {
  const js = jogadoresValidos(lista);
  const qs = [...PERGUNTAS.inicio, ...PERGUNTAS.meio, ...PERGUNTAS.fim];
  const cab = ['Nome', 'Personagem', 'Casa', 'Idade', 'Meses jogados', 'Chegou ao fim', 'Patrimônio', 'Dinheiro', 'Investido', 'Dívidas', 'Score', 'Negativado', 'Trabalho', 'Tipo', 'Salário',
    'Moradia', 'Relacionamento', 'Filhos', 'Nota Enem', 'Curso', 'Formado em', 'Perfil', 'Perfil secundário', 'Juros pagos', 'Rendimentos', 'Golpes (caiu)', 'Golpes (evitou)', 'Saldo apostas',
    'Compras+delivery', 'Felicidade', 'Saúde', 'Estudo', 'Reputação', 'Network', 'Seguidores', 'Conceitos vistos', ...Object.values(CATS).map(c => 'Livro: ' + c), ...qs.map(q => q.t), 'Por quê (resumo)'];
  const linhas = js.map(j => { const r = resumoJogador(j);
    return [r.nome, r.arq, r.casa, r.idade, r.mes, r.chegou ? 'sim' : 'não', r.pl, r.din, r.inv, r.div, r.score, r.neg ? 'sim' : 'não', r.emprego, TIPO_EMPREGO[r.tipoEmp] || r.tipoEmp, r.sal,
      r.moradia, r.relacao, r.filhos, r.enem ?? '', r.curso, r.formado, r.perfil, r.perfil2, r.juros, r.rend, r.golpesCaiu, r.golpesEvitou, r.apostas, r.compras,
      r.attr.fel, r.attr.sau, r.attr.est, r.attr.rep, r.attr.net, r.seg, r.conceitos, ...Object.keys(CATS).map(k => L(j, k)),
      ...qs.map(q => { const i = (j.respostas || {})[q.id]; return i != null && q.op[i] ? q.op[i].t : ''; }), porques(j).join(' ')]; });
  const cel = (v) => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return '\ufeff' + [cab, ...linhas].map(l => l.map(cel).join(';')).join('\r\n');
}
