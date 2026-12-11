// Regras puras compartilhadas (servidor, celular e relatório).
import { PERFIS } from './dados/conteudo2.js';
export const MESES_POR_JOGADA = 3;
export const CATS = {
  salario: 'Salário e bolsa', extra: 'Renda extra (freela, negócio, redes)', familia: 'Renda do(a) parceiro(a)', seguro: 'Seguro-desemprego e FGTS',
  rendimentos: 'Rendimento de investimentos', moradia: 'Moradia', contas: 'Contas da casa', mercado: 'Mercado', transporte: 'Transporte', filhos: 'Filhos',
  educacao: 'Estudos', juros: 'Juros e multas', compras: 'Compras', delivery: 'Delivery', assinaturas: 'Assinaturas', impostos: 'Impostos', golpes: 'Golpes',
  apostas: 'Apostas', saude: 'Saúde', social: 'Amigos, família e presentes', imprevistos: 'Imprevistos', negocio: 'Investimento em negócio', mestre: 'Ajustes do mestre', presentes: 'Presentes (dados e recebidos)', amigos: 'Empréstimos entre amigos', empresa: 'Sua empresa (folha, sócios, lucro)', outros: 'Outros',
};
export const parcelaPrice = (P, i, n) => i <= 0 ? P / n : P * i / (1 - Math.pow(1 + i, -n));
export function dividaTotal(j) {
  const c = j.cartao || {}; let t = (c.fatura || 0) + (c.rotativo || 0) + (j.cheque || 0) + (j.atrasado || 0);
  for (const p of c.parcelas || []) t += p.saldo != null ? p.saldo : (p.v || p.parcela || 0) * (p.rest || 0);
  for (const d of j.dividas || []) t += d.saldo != null ? d.saldo : d.parcela * d.rest;
  return Math.round(t);
}
export function investido(j) { const i = j.inv || {}; return Math.round((i.poup || 0) + (i.cdb || 0)); }
export function patrimonio(j) { return Math.round((j.dinheiro || 0) + investido(j) + (j.imovel || 0) + (j.fgts || 0) - dividaTotal(j)); }
export function perfilDominante(j) {
  const p = j.perfil || {}; const ord = Object.entries(p).filter(([k]) => PERFIS[k]).sort((a, b) => b[1] - a[1]);
  if (!ord.length || ord[0][1] <= 0) return { id: 'pla', ...PERFIS.pla, pontos: 0, seg: null };
  return { id: ord[0][0], ...PERFIS[ord[0][0]], pontos: ord[0][1], seg: ord[1] && ord[1][1] > 0 ? { id: ord[1][0], ...PERFIS[ord[1][0]] } : null };
}
export const idade = (j) => 18 + Math.floor(((j.mes || 0)) / 12);
// "Por que deu nisso?": explicações a partir do livro-caixa e das decisões
export function porques(j) {
  const L = j.livro || {}; const out = [];
  const g = (k) => Math.round(L[k] || 0);
  const entradas = Object.entries(L).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const saidas = Object.entries(L).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  if (entradas[0]) out.push(`Sua maior fonte de dinheiro foi ${CATS[entradas[0][0]] || entradas[0][0]}: ${brl(entradas[0][1])}.`);
  if (saidas[0]) out.push(`O que mais pesou foi ${CATS[saidas[0][0]] || saidas[0][0]}: ${brl(-saidas[0][1])}.`);
  if (g('juros') < -300) out.push(`Você pagou ${brl(-g('juros'))} só de juros (cartão, empréstimo, cheque especial). Esse dinheiro não comprou nada.`);
  if (g('rendimentos') > 100) out.push(`Seus investimentos renderam ${brl(g('rendimentos'))} sem você trabalhar a mais: juros compostos a seu favor.`);
  if (g('golpes') < 0) out.push(`Golpes levaram ${brl(-g('golpes'))}.`);
  if (g('apostas') < 0) out.push(`Apostas levaram ${brl(-g('apostas'))}. A casa sempre ganha no longo prazo.`);
  if (g('compras') + g('delivery') < -2000) out.push(`Compras e delivery somaram ${brl(-(g('compras') + g('delivery')))}.`);
  if (g('assinaturas') < -1000) out.push(`Assinaturas mensais somaram ${brl(-g('assinaturas'))}. Pequenas, mas todo mês.`);
  if (g('filhos') < 0) out.push(`Criar filho custou ${brl(-g('filhos'))} no período, e trouxe felicidade que não aparece no extrato.`);
  if (j.negativado) out.push('Seu nome ficou negativado por atrasar contas: crédito fechado e score lá embaixo.');
  if ((j.educ || {}).formado && j.educ.formado.length) out.push(`Você se formou (${j.educ.formado.join(' e ')}). Isso abriu vagas com salário maior.`);
  if (!j.emprego && (j.mes || 0) > 12) out.push('Você terminou sem emprego fixo: a renda ficou instável.');
  const reserva = investido(j); const custo = j.custoMes || 2000;
  out.push(reserva >= custo * 3 ? `Você terminou com reserva de ${Math.floor(reserva / custo)} meses do seu custo de vida.` : 'Você terminou sem uma reserva de emergência de pelo menos 3 meses.');
  return out;
}
export const brl = (v) => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
export const hojeSP = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
