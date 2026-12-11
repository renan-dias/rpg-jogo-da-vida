// Estatísticas da v4: tudo da v3 (com o tabuleiro novo) + bens: carro, celular, casa e quanto de juros ficou contratado.
import { estat3 } from '../v3/estat3.js';
import { CAPITULOS, BIFURCACOES } from './dados/tabuleiro4.js';
import { CARROS, CELULARES } from './dados/bens4.js';

const DE_BEM = /^(Financiamento|Consórcio|Crediário|Cartão 10x|Parcelado)/i;
// juros que ainda faltam pagar: Price = parcelas − saldo; SAC = saldo cai em linha reta, juros sobre o saldo de cada mês
const jurosRestantes = (d) => { const n = d.rest || 0, S = d.saldo || 0; if (!n || !S) return 0; if (d.sac) return (d.taxa || 0) * (S / n) * n * (n + 1) / 2; return Math.max(0, (d.parcela || 0) * n - S); };
export const NOME_MODO = { vista: 'À vista', fin: 'Financiado', consorcio: 'Consórcio', presente: 'Presente / herança' };
export const NOME_MORADA = { pais: 'Com a família', aluguel: 'Aluguel', propria: 'Casa própria' };

export function bensDe(j) {
  const c = j.carro; const cel = CELULARES.find(x => x.ap === j.aparelho);
  const divs = (j.dividas || []).filter(d => DE_BEM.test(d.nome || ''));
  const jurosAFrente = Math.round(divs.reduce((s, d) => s + jurosRestantes(d), 0));
  const parcelas = Math.round(divs.reduce((s, d) => s + (d.parcela || 0), 0));
  const modo = !c ? null : (j.consorcio && j.consorcio.contemplado) ? 'consorcio' : c.fin ? 'fin' : c.compra ? 'vista' : 'presente';
  const imoveis = j.imoveis || [];
  return {
    carro: c ? { nome: c.nome, cat: (CARROS[c.m] || {}).cat || '', cap: c.cap, valor: c.valor || 0, compra: c.compra || 0, modo } : null,
    consorcio: j.consorcio && !j.consorcio.contemplado ? j.consorcio.nome : null,
    celular: cel ? { ap: cel.ap, faixa: cel.faixa, preco: cel.preco } : null, defeitos: (j.defeitos || []).length,
    morada: j.morada ? j.morada.tipo : 'pais', moradaNome: j.morada ? j.morada.nome : 'Casa dos pais',
    imoveis: imoveis.length, imoveisValor: Math.round(imoveis.reduce((s, i) => s + (i.valor || 0), 0)), alugando: imoveis.filter(i => i.alugado).length,
    jurosAFrente, parcelas, cnh: !!j.cnh, dado: j.dadoTipo === 'd6' ? 'D6' : '0 ou 1', d20: j.d20 ?? null,
  };
}

export function estat4(jogs, estado = {}) {
  const js = jogs.filter(j => j.status === 'ok' && !j.removido);
  const X = estat3(jogs, estado);
  // capítulos e encruzilhadas do tabuleiro da v4
  X.caps = CAPITULOS.map(() => 0); X.forks = {}; for (const f of Object.keys(BIFURCACOES)) X.forks[f] = [0, 0, 0];
  for (const j of js) { X.caps[Math.min(CAPITULOS.length, j.cap || 1) - 1]++; for (const f of Object.keys(BIFURCACOES)) { const v = (j.rota || {})[f]; X.forks[f][v == null ? 2 : v]++; } }
  const B = { n: js.length, semCarro: 0, carros: {}, modos: {}, celFaixa: {}, morada: { pais: 0, aluguel: 0, propria: 0 }, imoveis: 0, imoveisValor: 0, alugando: 0, consorcios: 0,
    jurosAFrente: 0, cnh: 0, d6: 0, lista: [] };
  for (const j of js) { const b = bensDe(j);
    if (b.carro) { B.carros[b.carro.cat || b.carro.nome] = (B.carros[b.carro.cat || b.carro.nome] || 0) + 1; B.modos[b.carro.modo] = (B.modos[b.carro.modo] || 0) + 1; } else B.semCarro++;
    if (b.consorcio) B.consorcios++;
    if (b.celular) B.celFaixa[b.celular.faixa] = (B.celFaixa[b.celular.faixa] || 0) + 1;
    B.morada[b.morada] = (B.morada[b.morada] || 0) + 1; B.imoveis += b.imoveis; B.imoveisValor += b.imoveisValor; B.alugando += b.alugando;
    B.jurosAFrente += b.jurosAFrente; if (b.cnh) B.cnh++; if (b.dado === 'D6') B.d6++;
    B.lista.push({ id: j.id, nome: j.nome, ...b }); }
  B.lista.sort((a, b) => b.jurosAFrente - a.jurosAFrente);
  X.bens = B; return X;
}
