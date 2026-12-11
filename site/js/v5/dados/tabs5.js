// Registro dos tabuleiros da v5 por modo de jogo (usado pelo motor e pelos mapas).
import { TAB_VIDA } from './vida5.js';
import { TAB_PRIMEIRO } from './primeiro5.js';
import { TAB_DEV } from './dev5.js';
import { TAB_LOG } from './log5.js';
export const TABS5 = { vida: TAB_VIDA, primeiro: TAB_PRIMEIRO, dev: TAB_DEV, log: TAB_LOG };
export const MODOS = {
  vida: { nome: 'Vida clássica', sub: 'Dos 18 aos 65 anos: carro, casa, família, carreira e dinheiro.', cor: '#1a73e8', ic: '🚗' },
  primeiro: { nome: '1º ano', sub: 'Dos 15 aos 25: mapa menor, mais eventos e o app Vice Jobs com arte, mídia e programação.', cor: '#e8710a', ic: '✦' },
  log: { nome: 'Logística', sub: 'Cada um é uma transportadora: caminhões, contratos, CDs e cartas da estrada.', cor: '#0b8043', ic: '🚚' },
  dev: { nome: 'Dev Life', sub: 'Volta ao mundo tech: de estagiário a melhor dev ou fundador de uma big tech.', cor: '#00bcd4', ic: '>_' },
};
export const tabDe = (modo) => TABS5[modo] || TAB_VIDA;
